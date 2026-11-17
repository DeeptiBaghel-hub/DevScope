const HttpError = require('../utils/HttpError');

const BASE_URL = 'https://api.github.com';

// Thin wrapper around the GitHub REST API. The token lives only here, on the server.
// `fetchImpl` is injectable so tests never hit the real network.
function createGithubClient({ token = '', fetchImpl = fetch, timeoutMs = 8000 } = {}) {
  async function request(path, params = {}) {
    const url = new URL(path, BASE_URL);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    let res;
    try {
      res = await fetchImpl(url, {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'devscope-backend',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new HttpError(502, 'upstream_unreachable', 'Could not reach GitHub. Please try again.');
    }

    if (res.ok) return res.json();
    if (res.status === 404) throw new HttpError(404, 'not_found', 'No such GitHub user.');
    if (res.status === 422) throw new HttpError(400, 'invalid_query', 'GitHub rejected that search query.');
    const exhausted = res.headers && res.headers.get && res.headers.get('x-ratelimit-remaining') === '0';
    if (res.status === 429 || (res.status === 403 && exhausted)) {
      throw new HttpError(429, 'rate_limited', 'GitHub API rate limit reached. Try again later.');
    }
    throw new HttpError(502, 'upstream_error', `GitHub responded with status ${res.status}.`);
  }

  const enc = encodeURIComponent;
  return {
    getUser: (u) => request(`/users/${enc(u)}`),
    getRepos: (u) => request(`/users/${enc(u)}/repos`, { per_page: 100, sort: 'updated' }),
    getFollowers: (u) => request(`/users/${enc(u)}/followers`, { per_page: 100 }),
    getFollowing: (u) => request(`/users/${enc(u)}/following`, { per_page: 100 }),
    getEvents: (u) => request(`/users/${enc(u)}/events/public`, { per_page: 100 }),
    searchUsers: (q, perPage = 6) => request('/search/users', { q: `${q} in:login`, per_page: perPage }),
    searchRepos: ({ q, sort = 'stars', order = 'desc', perPage = 12 }) =>
      request('/search/repositories', { q, sort, order, per_page: perPage }),
    getRateLimit: () => request('/rate_limit'),
  };
}

module.exports = { createGithubClient };
