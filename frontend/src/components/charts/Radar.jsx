import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import useChartTheme from '../../hooks/useChartTheme';

// Radar chart of two developers. Axes are scaled so the leader of each metric = 100%;
// tooltips still show the real numbers.
function Radar({ data, names }) {
  const canvasRef = useRef(null);
  const theme = useChartTheme();

  useEffect(() => {
    const raws = [data.rawA, data.rawB];
    const chart = new Chart(canvasRef.current, {
      type: 'radar',
      data: {
        labels: data.labels,
        datasets: [
          { label: names[0], data: data.pctA, borderColor: '#187f87', backgroundColor: 'rgba(24,127,135,.2)', pointBackgroundColor: '#187f87' },
          { label: names[1], data: data.pctB, borderColor: '#4dbdc4', backgroundColor: 'rgba(77,189,196,.2)', pointBackgroundColor: '#4dbdc4' },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: theme.text, usePointStyle: true } },
          tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${raws[ctx.datasetIndex][ctx.dataIndex]}` } },
        },
        scales: {
          r: {
            min: 0, max: 100,
            ticks: { display: false, stepSize: 25 },
            grid: { color: theme.grid },
            angleLines: { color: theme.grid },
            pointLabels: { color: theme.text, font: { size: 12 } },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [data, names, theme]);

  return <div className="chart-box"><canvas ref={canvasRef} role="img" aria-label={`Radar chart comparing ${names[0]} and ${names[1]}`} /></div>;
}

export default Radar;
