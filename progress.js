(() => {
  'use strict';

  const STORAGE_KEY = 'weightLogs';

  function loadLogs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function initChart() {
    const logs = loadLogs();
    const ctx = document.getElementById('progress-chart').getContext('2d');
    const noDataMsg = document.getElementById('no-data-msg');
    const chartContainer = document.querySelector('.chart-container');

    if (!logs || logs.length === 0) {
      chartContainer.style.display = 'none';
      noDataMsg.style.display = 'flex';
      return;
    }

    // Sort ascending by date for chart (chronological order)
    const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

    // Prepare data
    const dates = sortedLogs.map(log => {
      const [y, m, d] = log.date.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      return dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    });
    const weights = sortedLogs.map(log => log.weight);

    // CSS variable values for styling
    const style = getComputedStyle(document.body);
    const accentColor = style.getPropertyValue('--accent-color').trim() || '#3b82f6';
    const textMain = style.getPropertyValue('--text-main').trim() || '#f8fafc';
    const textMuted = style.getPropertyValue('--text-muted').trim() || '#94a3b8';
    const gridColor = 'rgba(255, 255, 255, 0.1)';

    // Create Gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.5)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [{
          label: 'Weight (kg)',
          data: weights,
          borderColor: accentColor,
          backgroundColor: gradient,
          borderWidth: 3,
          pointBackgroundColor: '#0f172a',
          pointBorderColor: accentColor,
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          tension: 0.4 // Smooth curves
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(30, 41, 59, 0.9)',
            titleColor: textMain,
            bodyColor: textMain,
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            padding: 10,
            displayColors: false,
            callbacks: {
              label: function(context) {
                return context.parsed.y + ' kg';
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false,
              drawBorder: false
            },
            ticks: {
              color: textMuted,
              maxRotation: 45,
              minRotation: 0,
              autoSkip: true,
              maxTicksLimit: 6
            }
          },
          y: {
            grid: {
              color: gridColor,
              drawBorder: false
            },
            ticks: {
              color: textMuted,
              padding: 10
            },
            beginAtZero: false
          }
        },
        interaction: {
          intersect: false,
          mode: 'index',
        },
      }
    });
  }

  // Ensure DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChart);
  } else {
    initChart();
  }

})();
