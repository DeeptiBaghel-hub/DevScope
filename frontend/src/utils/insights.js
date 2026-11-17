const sum = (arr, key) => arr.reduce((t, r) => t + (r[key] || 0), 0);

export function computeInsights(repos, user = {}) {
  const own = repos.filter((r) => !r.fork);
  const langCounts = repos.reduce((a, r) => (r.language ? { ...a, [r.language]: (a[r.language] || 0) + 1 } : a), {});
  const topLanguage = Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0];
  const topRepo = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
  const lastPush = repos.reduce((latest, r) => (r.pushed_at && (!latest || r.pushed_at > latest) ? r.pushed_at : latest), null);
  const created = user.created_at ? new Date(user.created_at) : null;
  const years = created ? (Date.now() - created.getTime()) / (365.25 * 24 * 3600 * 1000) : null;

  return {
    topLanguage: topLanguage ? topLanguage[0] : null,
    languageCount: Object.keys(langCounts).length,
    topRepo: topRepo && topRepo.stargazers_count > 0 ? topRepo : null,
    avgStars: repos.length ? Math.round((sum(repos, 'stargazers_count') / repos.length) * 10) / 10 : 0,
    originalRepos: own.length,
    forkedRepos: repos.length - own.length,
    lastPush,
    accountAgeYears: years === null ? null : Math.max(0, Math.round(years * 10) / 10),
  };
}

export const timeAgo = (iso) => {
  if (!iso) return '—';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const units = [['year', 31557600], ['month', 2629800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, secs] of units) {
    const v = Math.floor(s / secs);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

export const formatNumber = (n) =>
  typeof n === 'number' ? new Intl.NumberFormat('en', { notation: n >= 10000 ? 'compact' : 'standard' }).format(n) : n;

export function topTopics(repos, n = 12) {
  const counts = repos.reduce((acc, r) => {
    (r.topics || []).forEach((t) => { acc[t] = (acc[t] || 0) + 1; });
    return acc;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
}
