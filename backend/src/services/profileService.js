const { cachedFetch } = require('../utils/cachedFetch');

const pick = (obj, keys) => keys.reduce((out, k) => ({ ...out, [k]: obj[k] }), {});

const USER_FIELDS = ['login', 'name', 'bio', 'avatar_url', 'html_url', 'location', 'company', 'blog',
  'followers', 'following', 'public_repos', 'public_gists', 'type', 'created_at'];
const REPO_FIELDS = ['name', 'description', 'html_url', 'homepage', 'language', 'fork',
  'stargazers_count', 'forks_count', 'created_at', 'updated_at', 'pushed_at'];

// Trim GitHub's huge payloads to just what the UI needs (smaller responses, no accidental data leaks).
const shapeUser = (u) => pick(u, USER_FIELDS);
const shapeRepo = (r) => ({ ...pick(r, REPO_FIELDS), topics: r.topics || [] });
const shapePerson = (p) => pick(p, ['login', 'avatar_url']);
const shapeEvent = (e) => ({
  id: e.id,
  type: e.type,
  created_at: e.created_at,
  repo: { name: e.repo && e.repo.name },
  payload: {
    action: e.payload && e.payload.action,
    size: e.payload && e.payload.size,
    ref_type: e.payload && e.payload.ref_type,
    ref: e.payload && e.payload.ref,
  },
});

// Combines 5 GitHub calls into one profile object and caches the result.
function createProfileService({ github, cache }) {
  async function build(username) {
    const user = await github.getUser(username); // 404 / rate-limit errors surface here, fast

    const [repos, followers, following, events] = await Promise.allSettled([
      github.getRepos(username),
      github.getFollowers(username),
      github.getFollowing(username),
      github.getEvents(username),
    ]);

    // Repositories are essential: without them the dashboard is meaningless.
    if (repos.status === 'rejected') throw repos.reason;

    // Everything else is optional: degrade gracefully and flag the response as partial.
    const optional = (r) => (r.status === 'fulfilled' ? r.value : []);
    return {
      user: shapeUser(user),
      repos: repos.value.map(shapeRepo),
      followers: optional(followers).map(shapePerson),
      following: optional(following).map(shapePerson),
      events: optional(events).map(shapeEvent),
      meta: {
        fetchedAt: new Date().toISOString(),
        partial: [followers, following, events].some((r) => r.status === 'rejected'),
      },
    };
  }

  const getProfile = (username) => cachedFetch(cache, username.toLowerCase(), () => build(username));

  return { getProfile };
}

module.exports = { createProfileService };
