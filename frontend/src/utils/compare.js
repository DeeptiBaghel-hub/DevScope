// Turns two developers into radar-chart data. Raw numbers differ hugely (followers vs repos),
// so each metric is scaled to the leader of that metric = 100%.
export function toRadarData(metrics, a, b) {
  const rawA = metrics.map((m) => m.get(a) || 0);
  const rawB = metrics.map((m) => m.get(b) || 0);
  const pct = (v, other) => {
    const max = Math.max(v, other);
    return max === 0 ? 0 : Math.round((v / max) * 100);
  };
  return {
    labels: metrics.map((m) => m.label),
    rawA,
    rawB,
    pctA: rawA.map((v, i) => pct(v, rawB[i])),
    pctB: rawB.map((v, i) => pct(v, rawA[i])),
  };
}
