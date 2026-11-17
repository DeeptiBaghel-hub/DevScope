import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { GoStar, GoRepoForked } from 'react-icons/go';
import useChartTheme from '../../hooks/useChartTheme';

function Bar({ data, type }) {
  const canvasRef = useRef(null);
  const theme = useChartTheme();
  const isForked = type === 'forked';

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    gradient.addColorStop(0, '#187f87');
    gradient.addColorStop(1, '#4dbdc4');

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: data.map((p) => p.name),
        datasets: [{ data: data.map((p) => (isForked ? p.forks_count : p.stargazers_count)), backgroundColor: gradient, borderRadius: 8, maxBarThickness: 36 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: isForked ? 'y' : 'x',
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: theme.text }, grid: { color: theme.grid } },
          y: { ticks: { color: theme.text }, grid: { color: theme.grid } },
        },
      },
    });
    return () => chart.destroy();
  }, [data, isForked, theme]);

  return (
    <div className="card">
      <div className="card-title">{isForked ? <GoRepoForked /> : <GoStar />} Most {type} repositories</div>
      <div className="chart-box"><canvas ref={canvasRef} role="img" aria-label={`Most ${type} repositories`} /></div>
    </div>
  );
}

export default Bar;
