import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { GoFlame } from 'react-icons/go';
import { colorFor } from '../../utils/languageColors';
import useChartTheme from '../../hooks/useChartTheme';

function Doughnut({ data, title }) {
  const canvasRef = useRef(null);
  const theme = useChartTheme();

  useEffect(() => {
    const labels = Object.keys(data);
    const chart = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: { labels, datasets: [{ data: Object.values(data), backgroundColor: labels.map((l, i) => colorFor(l, i)), borderWidth: 0, hoverOffset: 12 }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { color: theme.text, boxWidth: 10, usePointStyle: true } } },
      },
    });
    return () => chart.destroy();
  }, [data, theme]);

  return (
    <div className="card">
      <div className="card-title"><GoFlame /> {title}</div>
      <div className="chart-box"><canvas ref={canvasRef} role="img" aria-label={title} /></div>
    </div>
  );
}

export default Doughnut;
