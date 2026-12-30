/**
 * Home page specific logic
 */

function renderActivityList() {
  const list = document.getElementById('activityList');
  if (!list) return;

  const activities = AuraApp.getActivities().slice(0, 5);
  if (activities.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <h3>No activity yet</h3>
        <p>Start logging moods, sleep or habits to see them here.</p>
      </div>
    `;
    return;
  }

  list.innerHTML = activities.map(a => `
    <div class="activity-item">
      <div class="activity-icon">${a.icon}</div>
      <div class="activity-content">
        <div class="activity-title">${escapeHtml(a.title)}</div>
        <div class="activity-meta">${escapeHtml(a.meta)}</div>
      </div>
      <div class="activity-time">${escapeHtml(a.time)}</div>
    </div>
  `).join('');
}

function refreshStats() {
  const stats = AuraApp.getStats();
  const habitEl = document.getElementById('habitCount');
  const streakEl = document.getElementById('streakCount');
  const moodEl = document.getElementById('moodAvg');

  if (habitEl) habitEl.textContent = stats.habitCount;
  if (streakEl) streakEl.textContent = stats.streak;
  if (moodEl) moodEl.textContent = stats.avgMood;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

window.refreshActivityList = renderActivityList;
window.refreshStats = refreshStats;

document.addEventListener('DOMContentLoaded', () => {
  renderActivityList();
  refreshStats();
});
