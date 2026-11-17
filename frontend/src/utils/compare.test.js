import { toRadarData } from './compare';

const metrics = [
  { label: 'Followers', get: (p) => p.f },
  { label: 'Repos', get: (p) => p.r },
];

test('scales each metric so the leader is 100%', () => {
  const d = toRadarData(metrics, { f: 50, r: 10 }, { f: 100, r: 10 });
  expect(d.labels).toEqual(['Followers', 'Repos']);
  expect(d.pctA).toEqual([50, 100]);
  expect(d.pctB).toEqual([100, 100]);
  expect(d.rawB).toEqual([100, 10]);
});

test('handles zeros without dividing by zero', () => {
  const d = toRadarData(metrics, { f: 0, r: 0 }, { f: 0, r: 4 });
  expect(d.pctA).toEqual([0, 0]);
  expect(d.pctB).toEqual([0, 100]);
});
