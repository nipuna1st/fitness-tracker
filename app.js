(() => {
  'use strict';

  // ─── Constants ──────────────────────────────────────────────────────────────
  const STORAGE_KEY = 'weightLogs';
  const MAX_HISTORY = 360; // max entries to keep

  // ─── DOM refs ───────────────────────────────────────────────────────────────
  const form = document.getElementById('weight-form');
  const weightInput = document.getElementById('weight-input');
  const dateInput = document.getElementById('date-input');
  const historyList = document.getElementById('history-list');
  const weeklyAvg = document.getElementById('weekly-avg');
  const overallAvg = document.getElementById('overall-avg');

  // ─── Data layer ─────────────────────────────────────────────────────────────
  function loadLogs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveLogs(logs) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }

  // ─── Stats ──────────────────────────────────────────────────────────────────
  function computeStats(logs) {
    if (!logs.length) return { weekly: null, overall: null };

    const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const sevenKey = sevenDaysAgo.toISOString().slice(0, 10);

    const weeklyLogs = sorted.filter(l => l.date >= sevenKey);
    const weeklySum = weeklyLogs.reduce((s, l) => s + l.weight, 0);
    const overallSum = logs.reduce((s, l) => s + l.weight, 0);

    return {
      weekly: weeklyLogs.length ? (weeklySum / weeklyLogs.length) : null,
      overall: logs.length ? (overallSum / logs.length) : null,
    };
  }

  // ─── Rendering ──────────────────────────────────────────────────────────────
  function formatDate(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function renderStats(logs) {
    const { weekly, overall } = computeStats(logs);
    weeklyAvg.textContent = weekly != null ? `${Math.round(weekly * 100) / 100} kg` : '-- kg';
    overallAvg.textContent = overall != null ? `${Math.round(overall * 100) / 100} kg` : '-- kg';
  }

  function renderHistory(logs) {
    const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));

    if (!sorted.length) {
      historyList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">⚖️</div>
          <p>No logs yet. Add your first weight entry above!</p>
        </div>`;
      return;
    }

    historyList.innerHTML = sorted.map((entry, idx) => {
      // Calculate delta from previous entry
      const next = sorted[idx + 1];
      let deltaHtml = '';
      if (next) {
        const delta = entry.weight - next.weight;
        const sign = delta >= 0 ? '+' : '';
        const cls = delta > 0 ? 'delta-up' : delta < 0 ? 'delta-down' : 'delta-neutral';
        const roundedDelta = Math.round(delta * 100) / 100;
        deltaHtml = `<span class="delta ${cls}">${sign}${roundedDelta}</span>`;
      }

      return `
        <div class="history-item" data-date="${entry.date}" style="animation: fadeInUp 0.3s ease-out both;">
          <div class="history-left">
            <span class="history-date">${formatDate(entry.date)}</span>
            ${deltaHtml}
          </div>
          <div class="history-right">
            <span class="history-weight">${entry.weight} kg</span>
            <button class="delete-btn" aria-label="Delete entry" data-date="${entry.date}">×</button>
          </div>
        </div>`;
    }).join('');
  }

  function render() {
    const logs = loadLogs();
    renderStats(logs);
    renderHistory(logs);
  }

  // ─── Event: submit ──────────────────────────────────────────────────────────
  form.addEventListener('submit', e => {
    e.preventDefault();

    const weight = parseFloat(weightInput.value);
    const date = dateInput.value;

    if (!weight || weight <= 0 || weight > 500) return;
    if (!date) return;

    const logs = loadLogs();

    // Upsert: if same date exists, overwrite
    const existingIdx = logs.findIndex(l => l.date === date);
    if (existingIdx >= 0) {
      logs[existingIdx].weight = weight;
    } else {
      logs.push({ date, weight });
    }

    // Keep only MAX_HISTORY most recent
    logs.sort((a, b) => b.date.localeCompare(a.date));
    const trimmed = logs.slice(0, MAX_HISTORY);

    saveLogs(trimmed);
    render();

    // Visual feedback
    const btn = form.querySelector('.btn-primary');
    btn.textContent = '✓ Saved!';
    btn.style.background = '#22c55e';
    setTimeout(() => {
      btn.textContent = 'Log Weight';
      btn.style.background = '';
    }, 1500);

    weightInput.value = '';
  });

  // ─── Event: delete (event delegation) ───────────────────────────────────────
  historyList.addEventListener('click', e => {
    const btn = e.target.closest('.delete-btn');
    if (!btn) return;

    const date = btn.dataset.date;
    const logs = loadLogs().filter(l => l.date !== date);
    saveLogs(logs);

    // Animate out
    const item = btn.closest('.history-item');
    if (item) {
      item.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      item.style.opacity = '0';
      item.style.transform = 'translateX(20px)';
      setTimeout(render, 260);
    } else {
      render();
    }
  });

  // ─── Init ────────────────────────────────────────────────────────────────────
  // Set today's date as default
  dateInput.valueAsDate = new Date();

  // Register service worker for PWA offline support
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {/* silent */ });
  }

  render();
})();
