// "Profile health": a friendly 0-100 heuristic that tells a developer what to improve.
// It is NOT an official GitHub metric; it rewards a complete profile, well-documented repos,
// recent activity and community impact.
const DAY = 86400000;

export function computeHealth(user = {}, repos = [], events = [], now = Date.now()) {
  const own = repos.filter((r) => !r.fork);
  const ratio = (arr, pred) => (arr.length ? arr.filter(pred).length / arr.length : 0);
  const daysSince = (iso) => (now - new Date(iso).getTime()) / DAY;

  const lastPush = repos.reduce((latest, r) => (r.pushed_at && (!latest || r.pushed_at > latest) ? r.pushed_at : latest), null);
  const recentEvents = events.filter((e) => daysSince(e.created_at) <= 30).length;
  const sum = (key) => repos.reduce((t, r) => t + (r[key] || 0), 0);
  const languages = new Set(repos.map((r) => r.language).filter(Boolean)).size;
  const hasProfileReadme = repos.some((r) => r.name.toLowerCase() === String(user.login || '').toLowerCase());

  const checks = [
    { id: 'name', group: 'Profile', label: 'Display name', points: 5, earned: Boolean(user.name), tip: 'Add your real name in your GitHub profile settings.' },
    { id: 'bio', group: 'Profile', label: 'Bio', points: 10, earned: Boolean(user.bio), tip: 'Write a one-line bio: your role, stack and what you are learning or building.' },
    { id: 'location', group: 'Profile', label: 'Location', points: 5, earned: Boolean(user.location), tip: 'Add your city or country so recruiters can see where you are.' },
    { id: 'website', group: 'Profile', label: 'Website or LinkedIn link', points: 5, earned: Boolean(user.blog), tip: 'Add your portfolio or LinkedIn URL to the website field.' },
    { id: 'readme', group: 'Profile', label: 'Profile README', points: 5, earned: hasProfileReadme, tip: `Create a public repository named "${user.login || 'your-username'}" with a README. It appears on your profile page.` },
    { id: 'descriptions', group: 'Repositories', label: 'Repos have descriptions (70%+)', points: 10, earned: ratio(own, (r) => r.description) >= 0.7, tip: 'Give each repository a short, clear description.' },
    { id: 'topics', group: 'Repositories', label: 'Repos have topics (50%+)', points: 10, earned: ratio(own, (r) => r.topics && r.topics.length > 0) >= 0.5, tip: 'Add topics such as react, nodejs or mern so people can discover your projects.' },
    { id: 'demo', group: 'Repositories', label: 'A project with a live demo link', points: 5, earned: own.some((r) => r.homepage), tip: 'Deploy your best project and put the link in its Website field.' },
    { id: 'originals', group: 'Repositories', label: '3+ original (non-fork) repos', points: 5, earned: own.length >= 3, tip: 'Build and publish at least three projects of your own.' },
    { id: 'languages', group: 'Repositories', label: '2+ languages used', points: 5, earned: languages >= 2, tip: 'Show range: build something in a second language.' },
    { id: 'recentPush', group: 'Activity', label: 'Pushed code in the last 30 days', points: 10, earned: Boolean(lastPush) && daysSince(lastPush) <= 30, tip: 'Push code regularly. Recent commits show you are actively building.' },
    { id: 'recentEvents', group: 'Activity', label: '5+ public actions in the last 30 days', points: 10, earned: recentEvents >= 5, tip: 'Keep contributing: commits, pull requests and issues all count as activity.' },
    { id: 'stars', group: 'Impact', label: '5+ total stars', points: 5, earned: sum('stargazers_count') >= 5, tip: 'Share your projects (LinkedIn, communities) and write good READMEs to earn stars.' },
    { id: 'followers', group: 'Impact', label: '10+ followers', points: 5, earned: (user.followers || 0) >= 10, tip: 'Follow and engage with other developers; contribute to open source.' },
    { id: 'forks', group: 'Impact', label: 'Someone has forked a repo', points: 5, earned: sum('forks_count') >= 1, tip: 'Make a project useful and well documented so others want to reuse it.' },
  ];

  const score = checks.reduce((t, c) => t + (c.earned ? c.points : 0), 0);
  const grade = score >= 85 ? 'Excellent' : score >= 70 ? 'Strong' : score >= 50 ? 'Good' : score >= 30 ? 'Getting started' : 'Just starting';
  const tips = checks.filter((c) => !c.earned).sort((a, b) => b.points - a.points).slice(0, 3);

  return { score, grade, checks, tips };
}
