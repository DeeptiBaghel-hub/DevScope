// Repositories created per year, including years with zero (so the chart has no gaps).
export function reposPerYear(repos) {
  const years = repos.map((r) => r.created_at && new Date(r.created_at).getUTCFullYear()).filter(Boolean);
  if (years.length === 0) return [];
  const counts = years.reduce((acc, y) => ({ ...acc, [y]: (acc[y] || 0) + 1 }), {});
  const out = [];
  for (let y = Math.min(...years); y <= Math.max(...years); y++) out.push([y, counts[y] || 0]);
  return out;
}
