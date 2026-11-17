import { buildHeatmap, heatLevel, describeEvent } from './activity';

const now = new Date('2025-06-10T12:00:00Z');

test('buildHeatmap returns one cell per day and counts events', () => {
  const events = [
    { created_at: '2025-06-10T01:00:00Z' },
    { created_at: '2025-06-10T09:00:00Z' },
    { created_at: '2025-06-08T09:00:00Z' },
  ];
  const map = buildHeatmap(events, 7, now);
  expect(map).toHaveLength(7);
  expect(map[6]).toEqual({ date: '2025-06-10', count: 2 });
  expect(map[4]).toEqual({ date: '2025-06-08', count: 1 });
  expect(map[0].count).toBe(0);
});

test('heatLevel scales between 0 and 4', () => {
  expect(heatLevel(0, 5)).toBe(0);
  expect(heatLevel(5, 5)).toBe(4);
  expect(heatLevel(1, 1)).toBe(4);
  expect(heatLevel(1, 8)).toBe(1);
});

test('describeEvent produces readable text', () => {
  expect(describeEvent({ type: 'PushEvent', repo: { name: 'me/app' }, payload: { size: 3 } }).text).toBe('Pushed 3 commits to app');
  expect(describeEvent({ type: 'WatchEvent', repo: { name: 'me/app' } }).kind).toBe('star');
  expect(describeEvent({ type: 'PullRequestEvent', repo: { name: 'me/app' }, payload: { action: 'opened' } }).text).toBe('Opened a pull request in app');
});
