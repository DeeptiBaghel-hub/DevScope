import { reposPerYear } from './timeline';

test('counts repos per year and fills gaps with zero', () => {
  const repos = [
    { created_at: '2022-03-01T00:00:00Z' },
    { created_at: '2022-09-01T00:00:00Z' },
    { created_at: '2024-01-01T00:00:00Z' },
    {},
  ];
  expect(reposPerYear(repos)).toEqual([[2022, 2], [2023, 0], [2024, 1]]);
});

test('returns an empty list when there is nothing to chart', () => {
  expect(reposPerYear([])).toEqual([]);
  expect(reposPerYear([{}])).toEqual([]);
});
