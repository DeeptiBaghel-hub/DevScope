// Cache-aside with stale-while-error, shared by every service that talks to GitHub.
//   1. fresh entry  -> return it            (cache: 'HIT')
//   2. otherwise    -> call `producer()`    (cache: 'MISS')
//   3. producer fails and an expired entry exists -> serve that instead (cache: 'STALE')
// A 404 is never masked by stale data: a deleted user/resource should not be shown.
async function cachedFetch(cache, key, producer) {
  const fresh = cache.get(key);
  if (fresh !== undefined) return { data: fresh, cache: 'HIT' };

  try {
    const data = await producer();
    cache.set(key, data);
    return { data, cache: 'MISS' };
  } catch (err) {
    const stale = cache.getStale(key);
    if (stale !== undefined && err.status !== 404) return { data: stale, cache: 'STALE' };
    throw err;
  }
}

module.exports = { cachedFetch };
