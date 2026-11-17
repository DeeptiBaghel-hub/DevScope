import { computeInsights, timeAgo, formatNumber, topTopics } from './insights';

const repos = [
  { name: 'a', language: 'JavaScript', stargazers_count: 10, fork: false, pushed_at: '2025-01-02T00:00:00Z' },
  { name: 'b', language: 'JavaScript', stargazers_count: 2, fork: true, pushed_at: '2025-03-01T00:00:00Z' },
  { name: 'c', language: 'Python', stargazers_count: 0, fork: false, pushed_at: '2024-01-01T00:00:00Z' },
];

test('computeInsights summarises repositories', () => {
  const i = computeInsights(repos, {});
  expect(i.topLanguage).toBe('JavaScript');
  expect(i.languageCount).toBe(2);
  expect(i.topRepo.name).toBe('a');
  expect(i.avgStars).toBe(4);
  expect(i.originalRepos).toBe(2);
  expect(i.forkedRepos).toBe(1);
  expect(i.lastPush).toBe('2025-03-01T00:00:00Z');
});

test('computeInsights handles empty input', () => {
  const i = computeInsights([], {});
  expect(i.topLanguage).toBeNull();
  expect(i.topRepo).toBeNull();
  expect(i.avgStars).toBe(0);
});

test('timeAgo and formatNumber', () => {
  expect(timeAgo(null)).toBe('—');
  expect(timeAgo(new Date(Date.now() - 2 * 86400 * 1000).toISOString())).toBe('2 days ago');
  expect(formatNumber(1234)).toBe('1,234');
});

test('topTopics counts and sorts topics', () => {
  const r = [{ topics: ['react', 'aws'] }, { topics: ['react'] }, { topics: [] }, {}];
  expect(topTopics(r)).toEqual([['react', 2], ['aws', 1]]);
});
