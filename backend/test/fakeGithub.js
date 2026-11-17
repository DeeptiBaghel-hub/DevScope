// A fake GitHub client with deterministic data. Used by tests (and for offline end-to-end checks).
const HttpError = require('../src/utils/HttpError');

const day = 86400000;
const iso = (daysAgo) => new Date(Date.now() - daysAgo * day).toISOString();

function createFakeGithub({ failOptional = false, failRepos = false, rateLimited = false } = {}) {
  const calls = { getUser: 0, searchUsers: 0, searchRepos: 0, lastRepoQuery: null };
  return {
    calls,
    async getUser(username) {
      calls.getUser += 1;
      if (rateLimited) throw new HttpError(429, 'rate_limited', 'GitHub API rate limit reached. Try again later.');
      if (username.toLowerCase() === 'ghost') throw new HttpError(404, 'not_found', 'No such GitHub user.');
      return {
        login: username, name: 'Test User', bio: 'hello', avatar_url: 'a.png', html_url: `https://github.com/${username}`,
        followers: 5, following: 2, public_repos: 2, public_gists: 1, type: 'User', created_at: iso(800),
        email: 'should-not-leak@example.com', // raw GitHub field that must NOT be forwarded
      };
    },
    async getRepos() {
      if (failRepos) throw new HttpError(502, 'upstream_error', 'GitHub responded with status 500.');
      return [
        { name: 'alpha', description: 'First', html_url: 'u', language: 'JavaScript', topics: ['react'], fork: false, stargazers_count: 7, forks_count: 2, created_at: iso(400), updated_at: iso(2), pushed_at: iso(2), owner: { secret: 1 } },
        { name: 'beta', description: null, html_url: 'u', language: 'Python', fork: true, stargazers_count: 1, forks_count: 0, updated_at: iso(9), pushed_at: iso(9) },
      ];
    },
    async getFollowers() {
      if (failOptional) throw new Error('boom');
      return [{ login: 'fan', avatar_url: 'f.png', node_id: 'x' }];
    },
    async getFollowing() { if (failOptional) throw new Error('boom'); return []; },
    async getEvents() {
      if (failOptional) throw new Error('boom');
      return [{ id: '1', type: 'PushEvent', created_at: iso(1), repo: { name: 'me/alpha', id: 9 }, payload: { size: 2, commits: [{ message: 'private text' }] } }];
    },
    async searchUsers(q) {
      calls.searchUsers += 1;
      if (rateLimited) throw new HttpError(429, 'rate_limited', 'GitHub API rate limit reached. Try again later.');
      return { items: [
        { login: `${q}cat`, avatar_url: 'a.png', type: 'User', score: 1, node_id: 'secret' },
        { login: `${q}-org`, avatar_url: 'b.png', type: 'Organization', score: 1 },
      ] };
    },
    async searchRepos(opts) {
      calls.searchRepos += 1;
      calls.lastRepoQuery = opts;
      if (rateLimited) throw new HttpError(429, 'rate_limited', 'GitHub API rate limit reached. Try again later.');
      return { items: [{
        name: 'hot', full_name: 'someone/hot', description: 'Trending', html_url: 'h', language: 'Python', topics: ['ai'],
        stargazers_count: 900, forks_count: 40, created_at: iso(3), owner: { login: 'someone', avatar_url: 'o.png', site_admin: false }, private_field: 'x',
      }] };
    },
    async getRateLimit() { return { rate: { limit: 60, remaining: 41, reset: 1700000000 } }; },
  };
}

module.exports = { createFakeGithub };
