// A tiny in-memory cache with per-entry expiry and a size cap (oldest entry evicted first).
// `getStale` lets callers serve expired data when the upstream API is failing.
class TtlCache {
  constructor({ ttlMs, maxEntries = 200, now = () => Date.now() } = {}) {
    this.ttlMs = ttlMs;
    this.maxEntries = maxEntries;
    this.now = now;
    this.store = new Map();
  }

  get(key) {
    const hit = this.store.get(key);
    return hit && hit.expiresAt > this.now() ? hit.value : undefined;
  }

  getStale(key) {
    const hit = this.store.get(key);
    return hit ? hit.value : undefined;
  }

  set(key, value) {
    this.store.delete(key); // re-insert so the key becomes the newest
    this.store.set(key, { value, expiresAt: this.now() + this.ttlMs });
    if (this.store.size > this.maxEntries) {
      this.store.delete(this.store.keys().next().value);
    }
  }

  get size() {
    return this.store.size;
  }
}

module.exports = TtlCache;
