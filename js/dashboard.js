/**
 * Dashboard page logic - charts and data rendering
 */

function drawMoodChart() {
  const canvas = document.getElementById('moodChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const moods = AuraApp.getMoods();
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = 240 * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = 240;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  // Generate sample data if not enough real data
  let data = [];
  if (moods.length >= 2) {
    data = moods.slice(0, 14).reverse().map(m => m.score);
  } else {
    // Synthetic pleasant trend for demo
    data = [3, 4, 3, 5, 4, 4, 5, 3, 4, 5, 4, 5, 4, 5];
  }

  const sample = moods.length < 2;
  canvas.closest('.card').querySelector('.card-title').textContent = sample ? 'Mood trend (sample data until you log 2 moods)' : 'Mood trend (last 14 entries)';

  const maxY = 5;
  const minY = 1;
  const stepX = chartW / (data.length - 1 || 1);

  // Clear
  ctx.clearRect(0, 0, width, height);

  // Grid lines
  ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-border').trim() || '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
  }

  // Area fill
  const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
  gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
  gradient.addColorStop(1, 'rgba(99, 102, 241, 0.02)');

  ctx.beginPath();
  data.forEach((val, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + chartH - ((val - minY) / (maxY - minY)) * chartH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.lineTo(padding.left + (data.length - 1) * stepX, height - padding.bottom);
  ctx.lineTo(padding.left, height - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  // Line
  ctx.beginPath();
  data.forEach((val, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + chartH - ((val - minY) / (maxY - minY)) * chartH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Points
  data.forEach((val, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + chartH - ((val - minY) / (maxY - minY)) * chartH;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#6366f1';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  });

  // Y labels
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-muted').trim() || '#94a3b8';
  ctx.font = '11px Inter, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const val = maxY - i;
    const y = padding.top + (chartH / 4) * i;
    ctx.fillText(String(val), padding.left - 8, y + 4);
  }
}

function renderDashHabits() {
  const container = document.getElementById('dashHabits');
  if (!container) return;

  const habits = AuraApp.getHabits().slice(0, 6);
  if (habits.length === 0) {
    container.innerHTML = '<p style="color:var(--color-text-muted);font-size:0.875rem;">No habits yet. <a href="habits.html">Add some</a></p>';
    return;
  }

  container.innerHTML = habits.map(h => `
    <div class="habit-mini-item">
      <div class="habit-check ${h.completed ? 'checked' : ''}" data-id="${h.id}" role="button" tabindex="0"></div>
      <span class="habit-name">${escapeHtml(h.name)}</span>
      <span class="habit-streak">${h.streak}d</span>
    </div>
  `).join('');

  container.querySelectorAll('.habit-check').forEach(el => {
    el.addEventListener('click', () => {
      const id = Number(el.dataset.id);
      AuraApp.toggleHabit(id);
      renderDashHabits();
      updateDashStats();
    });
  });
}

function renderDashMoods() {
  const container = document.getElementById('dashMoods');
  if (!container) return;

  const moods = AuraApp.getMoods().slice(0, 5);
  if (moods.length === 0) {
    container.innerHTML = '<p style="color:var(--color-text-muted);font-size:0.875rem;">No mood entries yet. Use quick actions on Home.</p>';
    return;
  }

  const labels = ['', 'Low', 'Meh', 'Okay', 'Good', 'Great'];
  const icons = ['', '😔', '😐', '🙂', '😊', '🤩'];

  container.innerHTML = moods.map(m => `
    <div class="activity-item" style="padding:0.75rem 0;border:none;border-bottom:1px solid var(--color-border);border-radius:0;">
      <div class="activity-icon" style="width:32px;height:32px;font-size:1rem;">${icons[m.score] || '😊'}</div>
      <div class="activity-content">
        <div class="activity-title">${labels[m.score] || m.score}</div>
        <div class="activity-meta">${escapeHtml(m.note || 'No note')} · ${formatDate(m.date)}</div>
      </div>
    </div>
  `).join('');
}

function renderDashSleep() {
  const container = document.getElementById('dashSleepSummary');
  if (!container) return;

  const sleeps = AuraApp.getSleep();
  if (sleeps.length === 0) {
    container.innerHTML = '<p style="color:var(--color-text-muted);font-size:0.875rem;">No sleep logs yet.</p>';
    return;
  }

  const latest = sleeps[0];
  const avg = (sleeps.slice(0, 7).reduce((s, e) => s + e.hours, 0) / Math.min(sleeps.length, 7)).toFixed(1);

  container.innerHTML = `
    <div style="display:flex;align-items:center;gap:1.5rem;margin-bottom:1rem;">
      <div>
        <div style="font-size:0.8125rem;color:var(--color-text-muted);">Last night</div>
        <div style="font-family:var(--font-display);font-size:1.75rem;font-weight:700;">${latest.hours}h</div>
        <div style="font-size:0.8125rem;color:var(--color-text-secondary);text-transform:capitalize;">${latest.quality} quality</div>
      </div>
      <div>
        <div style="font-size:0.8125rem;color:var(--color-text-muted);">7-day avg</div>
        <div style="font-family:var(--font-display);font-size:1.75rem;font-weight:700;">${avg}h</div>
      </div>
    </div>
    ${latest.note ? `<p style="font-size:0.875rem;color:var(--color-text-secondary);">${escapeHtml(latest.note)}</p>` : ''}
  `;
}

function updateDashStats() {
  const stats = AuraApp.getStats();
  const completed = AuraApp.getHabits().filter(h => h.completed).length;

  const elCompleted = document.getElementById('dashCompleted');
  const elStreak = document.getElementById('dashStreak');
  const elMood = document.getElementById('dashMood');
  const elSleep = document.getElementById('dashSleep');

  if (elCompleted) elCompleted.textContent = `${completed}/${stats.habitCount}`;
  if (elStreak) elStreak.textContent = stats.streak;
  if (elMood) elMood.textContent = stats.avgMood;
  const t = document.getElementById('dashHabitTrend');
  if (t) t.textContent = completed + ' done today';

  const sleeps = AuraApp.getSleep();
  if (elSleep && sleeps.length) {
    elSleep.textContent = sleeps[0].hours + 'h';
  }
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return d.toLocaleDateString();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', () => {
  updateDashStats();
  renderDashHabits();
  renderDashMoods();
  renderDashSleep();
  // Delay chart to ensure layout
  setTimeout(drawMoodChart, 100);
  document.getElementById('themeToggle')?.addEventListener('click', () => setTimeout(drawMoodChart, 0));
  window.addEventListener('resize', () => {
    setTimeout(drawMoodChart, 100);
  });
});

// Dashboard views: Overview, Habits, Mood, Sleep
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.querySelector('.dashboard-grid');
  if (!grid) return;
  const bar = document.createElement('div');
  bar.className = 'filter-bar';
  bar.innerHTML = ['Overview', 'Habits', 'Mood', 'Sleep'].map((v, i) =>
    `<button class="filter-chip${i ? '' : ' active'}">${v} dashboard</button>`).join('');
  const panel = document.createElement('div');
  grid.before(bar, panel);

  const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '—';
  const card = (title, value) => `<div class="card stat-card" style="grid-column:span 4"><div class="card-title">${title}</div><div class="card-value">${value}</div></div>`;
  const chart = (title, rows) => {
    const max = Math.max(1, ...rows.map(r => r[1]));
    return `<div class="card" style="grid-column:span 12"><div class="card-header"><span class="card-title">${title}</span></div>` +
      (rows.length ? rows.map(([l, v]) => `<div class="bar-row"><span>${escapeHtml(l)}</span><div class="bar-track"><div class="bar-fill" style="width:${v / max * 100}%"></div></div><b>${v}</b></div>`).join('') : '<p>Nothing logged yet. Add entries from the sidebar tab.</p>') + '</div>';
  };
  const day = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

  const views = {
    Habits() {
      const h = AuraApp.getHabits(), done = h.filter(x => x.completed).length;
      return card('Total habits', h.length) + card('Done today', done) + card('Longest streak', AuraApp.getStats().streak) +
        chart('Streak by habit (days)', h.map(x => [x.name, x.streak]));
    },
    Mood() {
      const m = AuraApp.getMoods(), s = m.map(x => x.score);
      return card('Entries', m.length) + card('Average score', avg(s)) + card('Latest score', s[0] ?? '—') +
        chart('How often you felt each mood', ['Low', 'Meh', 'Okay', 'Good', 'Great'].map((l, i) => [l, s.filter(x => x === i + 1).length]));
    },
    Sleep() {
      const sl = AuraApp.getSleep(), h = sl.map(x => x.hours);
      return card('Nights logged', sl.length) + card('Average hours', avg(h)) + card('Last night', h[0] ?? '—') +
        chart('Hours slept, last 7 entries', sl.slice(0, 7).reverse().map(x => [day(x.date), x.hours]));
    }
  };

  bar.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
    const view = btn.textContent.split(' ')[0];
    grid.style.display = view === 'Overview' ? '' : 'none';
    panel.className = view === 'Overview' ? '' : 'dashboard-grid';
    panel.innerHTML = views[view] ? views[view]() : '';
    if (view === 'Overview') { updateDashStats(); renderDashHabits(); drawMoodChart(); }
  }));
});
