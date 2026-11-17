import { computeHealth } from './health';

const NOW = new Date('2025-06-10T00:00:00Z').getTime();
const ago = (d) => new Date(NOW - d * 86400000).toISOString();

const strongUser = { login: 'dev', name: 'Dev', bio: 'Builder', location: 'India', blog: 'dev.me', followers: 20 };
const strongRepos = [
  { name: 'dev', description: 'profile', topics: ['x'], fork: false, language: 'JavaScript', homepage: 'https://x.dev', stargazers_count: 4, forks_count: 1, pushed_at: ago(2) },
  { name: 'b', description: 'B', topics: ['y'], fork: false, language: 'Python', stargazers_count: 3, forks_count: 0, pushed_at: ago(10) },
  { name: 'c', description: 'C', topics: [], fork: false, language: 'Python', stargazers_count: 0, forks_count: 0, pushed_at: ago(50) },
];
const events = Array.from({ length: 6 }, (_, i) => ({ created_at: ago(i + 1) }));

test('check points always add up to 100', () => {
  const { checks } = computeHealth({}, [], [], NOW);
  expect(checks.reduce((t, c) => t + c.points, 0)).toBe(100);
});

test('a complete, active profile scores 100', () => {
  const h = computeHealth(strongUser, strongRepos, events, NOW);
  expect(h.score).toBe(100);
  expect(h.grade).toBe('Excellent');
  expect(h.tips).toEqual([]);
});

test('an empty profile scores 0 and returns the highest-value tips first', () => {
  const h = computeHealth({ login: 'new' }, [], [], NOW);
  expect(h.score).toBe(0);
  expect(h.grade).toBe('Just starting');
  expect(h.tips).toHaveLength(3);
  expect(h.tips[0].points).toBe(10);
});

test('forks do not count as original work or toward description ratios', () => {
  const repos = [
    { name: 'f1', description: null, fork: true, topics: [] },
    { name: 'f2', description: null, fork: true, topics: [] },
    { name: 'f3', description: null, fork: true, topics: [] },
  ];
  const h = computeHealth({ login: 'x' }, repos, [], NOW);
  const byId = Object.fromEntries(h.checks.map((c) => [c.id, c.earned]));
  expect(byId.originals).toBe(false);
  expect(byId.descriptions).toBe(false);
});

test('old activity does not count as recent', () => {
  const old = [{ name: 'a', fork: false, pushed_at: ago(90) }];
  const h = computeHealth({ login: 'x' }, old, [{ created_at: ago(60) }], NOW);
  const byId = Object.fromEntries(h.checks.map((c) => [c.id, c.earned]));
  expect(byId.recentPush).toBe(false);
  expect(byId.recentEvents).toBe(false);
});
