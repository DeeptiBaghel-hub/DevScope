const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');
const { loadConfig } = require('../src/config');
const { createFakeGithub } = require('./fakeGithub');

// Starts the real Express app on a random port and talks to it over HTTP.
async function withServer(options, run) {
  const { github = createFakeGithub(), env = {} } = options;
  const config = loadConfig({ CORS_ORIGIN: 'http://localhost:3000', ...env });
  const server = createApp({ config, github }).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try { await run(base, github); } finally { server.close(); }
}

test('GET /api/health', async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.status, 200);
    assert.equal((await res.json()).status, 'ok');
  });
});

test('profile endpoint returns aggregated, trimmed data', async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/api/users/octo/profile`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-cache'), 'MISS');
    const body = await res.json();
    assert.equal(body.user.login, 'octo');
    assert.equal(body.repos.length, 2);
    assert.deepEqual(body.repos[1].topics, []); // missing topics normalised to []
    assert.equal(body.followers[0].login, 'fan');
    assert.equal(body.events[0].payload.size, 2);
    assert.equal(body.meta.partial, false);
  });
});

test('the response never leaks fields the UI does not need', async () => {
  await withServer({}, async (base) => {
    const body = await (await fetch(`${base}/api/users/octo/profile`)).json();
    const text = JSON.stringify(body);
    for (const secret of ['should-not-leak@example.com', 'private text', 'node_id', '"owner"']) {
      assert.ok(!text.includes(secret), `leaked: ${secret}`);
    }
  });
});

test('second request is served from cache (one upstream call)', async () => {
  await withServer({}, async (base, github) => {
    await fetch(`${base}/api/users/Octo/profile`);
    const res = await fetch(`${base}/api/users/octo/profile`); // case-insensitive cache key
    assert.equal(res.headers.get('x-cache'), 'HIT');
    assert.equal(github.calls.getUser, 1);
  });
});

test('optional upstream failures degrade gracefully with partial=true', async () => {
  await withServer({ github: createFakeGithub({ failOptional: true }) }, async (base) => {
    const res = await fetch(`${base}/api/users/octo/profile`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.meta.partial, true);
    assert.deepEqual(body.followers, []);
    assert.equal(body.repos.length, 2);
  });
});

test('error responses use one consistent shape', async () => {
  await withServer({}, async (base) => {
    const notFound = await fetch(`${base}/api/users/ghost/profile`);
    assert.equal(notFound.status, 404);
    assert.equal((await notFound.json()).error.code, 'not_found');

    const invalid = await fetch(`${base}/api/users/-bad-/profile`);
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).error.code, 'invalid_username');

    const missing = await fetch(`${base}/api/nope`);
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, 'route_not_found');
  });
});

test('GitHub rate limiting maps to 429', async () => {
  await withServer({ github: createFakeGithub({ rateLimited: true }) }, async (base) => {
    const res = await fetch(`${base}/api/users/octo/profile`);
    assert.equal(res.status, 429);
    assert.equal((await res.json()).error.code, 'rate_limited');
  });
});

test('failure of the essential repos call is an error, not a half-empty page', async () => {
  await withServer({ github: createFakeGithub({ failRepos: true }) }, async (base) => {
    const res = await fetch(`${base}/api/users/octo/profile`);
    assert.equal(res.status, 502);
  });
});

test('CORS: allowed origin passes, unknown origin is blocked', async () => {
  await withServer({}, async (base) => {
    const ok = await fetch(`${base}/api/health`, { headers: { Origin: 'http://localhost:3000' } });
    assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:3000');
    const bad = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(bad.status, 403);
  });
});

test('API rate limiter blocks excess requests per IP', async () => {
  await withServer({ env: { RATE_LIMIT_PER_MIN: '3' } }, async (base) => {
    const statuses = [];
    for (let i = 0; i < 5; i++) statuses.push((await fetch(`${base}/api/health`)).status);
    assert.deepEqual(statuses, [200, 200, 200, 429, 429]);
  });
});

test('security headers are set and x-powered-by is hidden', async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/api/health`);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.ok(res.headers.get('x-content-type-options'));
  });
});

test('GET /api/rate-limit exposes remaining GitHub budget', async () => {
  await withServer({}, async (base) => {
    const body = await (await fetch(`${base}/api/rate-limit`)).json();
    assert.equal(body.remaining, 41);
    assert.equal(body.limit, 60);
  });
});

test('GET /api/search/users returns trimmed suggestions and caches them', async () => {
  await withServer({}, async (base, github) => {
    const res = await fetch(`${base}/api/search/users?q=oct`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-cache'), 'MISS');
    const { items } = await res.json();
    assert.equal(items.length, 2);
    assert.deepEqual(Object.keys(items[0]).sort(), ['avatar_url', 'login', 'type']);
    assert.ok(!JSON.stringify(items).includes('secret'));

    const again = await fetch(`${base}/api/search/users?q=OCT`); // cache key is case-insensitive
    assert.equal(again.headers.get('x-cache'), 'HIT');
    assert.equal(github.calls.searchUsers, 1);
  });
});

test('autocomplete rejects too-short or malformed queries without calling GitHub', async () => {
  await withServer({}, async (base, github) => {
    for (const q of ['', 'a', 'no spaces', '../x', 'a'.repeat(40)]) {
      const res = await fetch(`${base}/api/search/users?q=${encodeURIComponent(q)}`);
      assert.equal(res.status, 400, `q=${q}`);
      assert.equal((await res.json()).error.code, 'invalid_query');
    }
    assert.equal(github.calls.searchUsers, 0);
  });
});

test('GET /api/trending builds the right GitHub query and trims the result', async () => {
  await withServer({}, async (base, github) => {
    const res = await fetch(`${base}/api/trending?language=Jupyter%20Notebook&period=week`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.period, 'week');
    assert.equal(body.items[0].full_name, 'someone/hot');
    assert.equal(body.items[0].owner.login, 'someone');
    assert.ok(!JSON.stringify(body).includes('private_field'));
    assert.match(github.calls.lastRepoQuery.q, /^created:>\d{4}-\d{2}-\d{2} language:"Jupyter Notebook"$/);
    assert.equal(github.calls.lastRepoQuery.sort, 'stars');
  });
});

test('trending is cached per language and period', async () => {
  await withServer({}, async (base, github) => {
    await fetch(`${base}/api/trending?language=Python`);
    const hit = await fetch(`${base}/api/trending?language=python`);
    assert.equal(hit.headers.get('x-cache'), 'HIT');
    await fetch(`${base}/api/trending?language=Python&period=month`); // different key
    assert.equal(github.calls.searchRepos, 2);
  });
});

test('trending validates period and language', async () => {
  await withServer({}, async (base) => {
    const badPeriod = await fetch(`${base}/api/trending?period=year`);
    assert.equal(badPeriod.status, 400);
    assert.equal((await badPeriod.json()).error.code, 'invalid_period');
    const badLang = await fetch(`${base}/api/trending?language=${encodeURIComponent('py;drop')}`);
    assert.equal(badLang.status, 400);
    assert.equal((await badLang.json()).error.code, 'invalid_language');
  });
});

test('search endpoints surface GitHub rate limiting as 429', async () => {
  await withServer({ github: createFakeGithub({ rateLimited: true }) }, async (base) => {
    assert.equal((await fetch(`${base}/api/search/users?q=oct`)).status, 429);
    assert.equal((await fetch(`${base}/api/trending`)).status, 429);
  });
});
