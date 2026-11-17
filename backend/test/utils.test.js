const test = require('node:test');
const assert = require('node:assert/strict');
const TtlCache = require('../src/utils/TtlCache');
const { isValidUsername } = require('../src/utils/validateUsername');
const { loadConfig } = require('../src/config');

test('isValidUsername accepts real usernames and rejects bad input', () => {
  for (const ok of ['torvalds', 'DeeptiBaghel-hub', 'a', 'a-b-c', 'x'.repeat(39)]) assert.equal(isValidUsername(ok), true, ok);
  for (const bad of ['', '-lead', 'trail-', 'dou--ble', 'has space', 'x'.repeat(40), '../etc', 'a/b', undefined, 42]) {
    assert.equal(isValidUsername(bad), false, String(bad));
  }
});

test('TtlCache expires entries but can still serve them stale', () => {
  let t = 0;
  const cache = new TtlCache({ ttlMs: 1000, now: () => t });
  cache.set('k', 'v');
  assert.equal(cache.get('k'), 'v');
  t = 1001;
  assert.equal(cache.get('k'), undefined);
  assert.equal(cache.getStale('k'), 'v');
});

test('TtlCache evicts the oldest entry beyond maxEntries', () => {
  const cache = new TtlCache({ ttlMs: 1000, maxEntries: 2 });
  cache.set('a', 1); cache.set('b', 2); cache.set('c', 3);
  assert.equal(cache.size, 2);
  assert.equal(cache.getStale('a'), undefined);
  assert.equal(cache.getStale('c'), 3);
});

test('loadConfig applies defaults and parses env values', () => {
  const d = loadConfig({});
  assert.equal(d.port, 5000);
  assert.deepEqual(d.corsOrigins, ['http://localhost:3000']);
  assert.equal(d.cacheTtlMs, 300000);
  const c = loadConfig({ PORT: '8080', CORS_ORIGIN: 'https://a.app/, https://b.app', CACHE_TTL_SECONDS: '10', GITHUB_TOKEN: 't' });
  assert.equal(c.port, 8080);
  assert.deepEqual(c.corsOrigins, ['https://a.app', 'https://b.app']);
  assert.equal(c.cacheTtlMs, 10000);
  assert.equal(c.githubToken, 't');
});
