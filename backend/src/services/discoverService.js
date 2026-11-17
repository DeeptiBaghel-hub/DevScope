const { cachedFetch } = require('../utils/cachedFetch');

const PERIOD_DAYS = { day: 1, week: 7, month: 30 };

const shapeSuggestion = (u) => ({ login: u.login, avatar_url: u.avatar_url, type: u.type });
const shapeTrending = (r) => ({
  name: r.name,
  full_name: r.full_name,
  description: r.description,
  html_url: r.html_url,
  language: r.language,
  topics: r.topics || [],
  stargazers_count: r.stargazers_count,
  forks_count: r.forks_count,
  created_at: r.created_at,
  owner: { login: r.owner && r.owner.login, avatar_url: r.owner && r.owner.avatar_url },
});

// GitHub's search syntax needs quotes around values with spaces (e.g. "Jupyter Notebook").
const quoteIfNeeded = (v) => (/\s/.test(v) ? `"${v}"` : v);

// Username autocomplete and "trending this week" on top of GitHub's Search API.
// Search is the most tightly rate-limited GitHub endpoint, so both features are cached
// (`suggestCache` ~10 min, `trendingCache` ~1 hour) and use stale-while-error.
function createDiscoverService({ github, suggestCache, trendingCache, now = () => Date.now() }) {
  const suggestUsers = (q) =>
    cachedFetch(suggestCache, q.toLowerCase(), async () => {
      const result = await github.searchUsers(q);
      return (result.items || []).map(shapeSuggestion);
    });

  const trending = ({ language = '', period = 'week' }) => {
    const days = PERIOD_DAYS[period];
    const since = new Date(now() - days * 86400000).toISOString().slice(0, 10);
    const key = `${period}|${language.toLowerCase()}|${since}`;
    return cachedFetch(trendingCache, key, async () => {
      const q = [`created:>${since}`, language && `language:${quoteIfNeeded(language)}`].filter(Boolean).join(' ');
      const result = await github.searchRepos({ q, sort: 'stars', order: 'desc', perPage: 12 });
      return (result.items || []).map(shapeTrending);
    });
  };

  return { suggestUsers, trending };
}

module.exports = { createDiscoverService, PERIOD_DAYS };
