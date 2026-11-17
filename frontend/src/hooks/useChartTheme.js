import { useEffect, useState } from 'react';

const read = () => {
  const css = getComputedStyle(document.documentElement);
  return { text: css.getPropertyValue('--muted').trim() || '#666', grid: css.getPropertyValue('--border').trim() || '#ddd' };
};

// Re-reads chart colours whenever <html data-theme> changes.
export default function useChartTheme() {
  const [colors, setColors] = useState(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setColors(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);
  return colors;
}
