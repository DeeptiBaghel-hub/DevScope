const test = require('node:test');
const assert = require('node:assert/strict');
const TtlCache = require('../src/utils/TtlCache');
const { createProfileService } = require('../src/services/profileService');
const { createFakeGithub } = require('./fakeGithub');

test('serves stale data when GitHub starts failing (stale-while-error)', async () => {
  let t = 0;
  const cache = new TtlCache({ ttlMs: 1000, now: () => t });
  const good = createFakeGithub();
  const service = createProfileService({ github: good, cache });
  await service.getProfile('octo'); // warms the cache

  t = 5000; // entry expired
  good.getUser = async () => { const e = new Error('down'); e.status = 502; throw e; };
  const { data, cache: state } = await service.getProfile('octo');
  assert.equal(state, 'STALE');
  assert.equal(data.user.login, 'octo');
});

test('a 404 is never masked by stale data', async () => {
  let t = 0;
  const cache = new TtlCache({ ttlMs: 1000, now: () => t });
  const github = createFakeGithub();
  const service = createProfileService({ github, cache });
  await service.getProfile('ghostwriter');
  t = 5000;
  github.getUser = async () => { const e = new Error('gone'); e.status = 404; throw e; };
  await assert.rejects(service.getProfile('ghostwriter'), { status: 404 });
});
