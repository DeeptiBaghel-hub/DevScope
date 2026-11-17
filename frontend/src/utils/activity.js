const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

// Builds a day-by-day count array (oldest -> newest) for the last `days` days.
export function buildHeatmap(events, days = 84, now = new Date()) {
  const counts = events.reduce((acc, e) => {
    const k = dayKey(e.created_at);
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = dayKey(d);
    out.push({ date: key, count: counts[key] || 0 });
  }
  return out;
}

export const heatLevel = (count, max) => {
  if (!count) return 0;
  if (max <= 1) return 4;
  return Math.min(4, Math.ceil((count / max) * 4));
};

const short = (name = '') => name.split('/').pop();

export function describeEvent(e) {
  const repo = short(e.repo && e.repo.name);
  const p = e.payload || {};
  switch (e.type) {
    case 'PushEvent': {
      const n = p.size || (p.commits && p.commits.length) || 1;
      return { kind: 'push', text: `Pushed ${n} commit${n > 1 ? 's' : ''} to ${repo}` };
    }
    case 'WatchEvent': return { kind: 'star', text: `Starred ${repo}` };
    case 'ForkEvent': return { kind: 'fork', text: `Forked ${repo}` };
    case 'PullRequestEvent': return { kind: 'pr', text: `${cap(p.action)} a pull request in ${repo}` };
    case 'IssuesEvent': return { kind: 'issue', text: `${cap(p.action)} an issue in ${repo}` };
    case 'CreateEvent': return { kind: 'create', text: `Created ${p.ref_type || 'repository'}${p.ref ? ` ${p.ref}` : ''} in ${repo}` };
    case 'ReleaseEvent': return { kind: 'create', text: `Published a release in ${repo}` };
    default: return { kind: 'other', text: `${e.type.replace('Event', '')} in ${repo}` };
  }
}

function cap(s = 'updated') { return s.charAt(0).toUpperCase() + s.slice(1); }
