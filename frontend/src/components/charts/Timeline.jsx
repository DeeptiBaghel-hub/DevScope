import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { FiCalendar } from 'react-icons/fi';
import useChartTheme from '../../hooks/useChartTheme';

function Timeline({ data }) {
  const canvasRef = useRef(null);
  const theme = useChartTheme();

  useEffect(() => {
    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: { labels: data.map(([y]) => String(y)), datasets: [{ data: data.map(([, n]) => n), backgroundColor: '#4dbdc4', borderRadius: 8, maxBarThickness: 40 }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: theme.text }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: theme.text, precision: 0 }, grid: { color: theme.grid } },
        },
      },
    });
    return () => chart.destroy();
  }, [data, theme]);

  return (
    <div className="card">
      <div className="card-title"><FiCalendar /> Repositories created per year</div>
      <div className="chart-box"><canvas ref={canvasRef} role="img" aria-label="Repositories created per year" /></div>
    </div>
  );
}

export default Timeline;
