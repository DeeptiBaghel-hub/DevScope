const test = require('node:test');
const assert = require('node:assert/strict');
const { createGithubClient } = require('../src/services/githubClient');

const response = (status, body = {}, headers = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: (k) => headers[k.toLowerCase()] },
  json: async () => body,
});

test('sends the token only as an Authorization header, never in the URL', async () => {
  let seen;
  const client = createGithubClient({ token: 'secret', fetchImpl: async (url, opts) => { seen = { url: String(url), opts }; return response(200, {}); } });
  await client.getUser('octo');
  assert.equal(seen.opts.headers.Authorization, 'Bearer secret');
  assert.ok(!seen.url.includes('secret'));
  assert.equal(seen.url, 'https://api.github.com/users/octo');
});

test('maps GitHub statuses to our own error codes', async () => {
  const make = (res) => createGithubClient({ fetchImpl: async () => res });
  await assert.rejects(make(response(404)).getUser('x'), { status: 404, code: 'not_found' });
  await assert.rejects(make(response(403, {}, { 'x-ratelimit-remaining': '0' })).getUser('x'), { status: 429, code: 'rate_limited' });
  await assert.rejects(make(response(429)).getUser('x'), { status: 429, code: 'rate_limited' });
  await assert.rejects(make(response(500)).getUser('x'), { status: 502, code: 'upstream_error' });
});

test('network failures become a 502 upstream_unreachable', async () => {
  const client = createGithubClient({ fetchImpl: async () => { throw new Error('ECONNRESET'); } });
  await assert.rejects(client.getUser('x'), { status: 502, code: 'upstream_unreachable' });
});

test('usernames are URL-encoded', async () => {
  let url;
  const client = createGithubClient({ fetchImpl: async (u) => { url = String(u); return response(200, {}); } });
  await client.getRepos('a b');
  assert.ok(url.includes('/users/a%20b/repos'));
});

test('search helpers send the expected query parameters', async () => {
  const urls = [];
  const client = createGithubClient({ fetchImpl: async (u) => { urls.push(new URL(String(u))); return response(200, { items: [] }); } });
  await client.searchUsers('oct');
  await client.searchRepos({ q: 'created:>2025-01-01 language:Go' });
  assert.equal(urls[0].pathname, '/search/users');
  assert.equal(urls[0].searchParams.get('q'), 'oct in:login');
  assert.equal(urls[1].pathname, '/search/repositories');
  assert.equal(urls[1].searchParams.get('sort'), 'stars');
});

test('a 422 from GitHub search becomes a 400 invalid_query', async () => {
  const client = createGithubClient({ fetchImpl: async () => response(422) });
  await assert.rejects(client.searchUsers('x'), { status: 400, code: 'invalid_query' });
});
