const test = require('node:test');
const assert = require('node:assert/strict');
const TtlCache = require('../src/utils/TtlCache');
const { cachedFetch } = require('../src/utils/cachedFetch');

test('cachedFetch: MISS then HIT, producer runs once', async () => {
  const cache = new TtlCache({ ttlMs: 1000 });
  let calls = 0;
  const producer = async () => { calls += 1; return { v: 1 }; };
  assert.equal((await cachedFetch(cache, 'k', producer)).cache, 'MISS');
  assert.equal((await cachedFetch(cache, 'k', producer)).cache, 'HIT');
  assert.equal(calls, 1);
});

test('cachedFetch: caches falsy-but-defined values such as an empty list', async () => {
  const cache = new TtlCache({ ttlMs: 1000 });
  let calls = 0;
  const producer = async () => { calls += 1; return []; };
  await cachedFetch(cache, 'k', producer);
  assert.equal((await cachedFetch(cache, 'k', producer)).cache, 'HIT');
  assert.equal(calls, 1);
});

test('cachedFetch: serves stale on upstream errors but never on 404', async () => {
  let t = 0;
  const cache = new TtlCache({ ttlMs: 10, now: () => t });
  await cachedFetch(cache, 'k', async () => 'old');
  t = 100;
  const boom = (status) => async () => { const e = new Error('x'); e.status = status; throw e; };
  assert.deepEqual(await cachedFetch(cache, 'k', boom(502)), { data: 'old', cache: 'STALE' });
  await assert.rejects(cachedFetch(cache, 'k', boom(404)), { status: 404 });
});
