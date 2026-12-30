/**
 * AuraHealth - Core Application Logic
 * Handles theme, navigation, modals, toasts, localStorage persistence
 */

const AuraApp = (function () {
  'use strict';

  // Storage keys
  const STORAGE_KEYS = {
    theme: 'aura_theme',
    habits: AuraAuth.key('aura_habits'),
    moods: AuraAuth.key('aura_moods'),
    sleep: AuraAuth.key('aura_sleep'),
    activities: AuraAuth.key('aura_activities'),
    settings: AuraAuth.key('aura_settings'),
    user: AuraAuth.key('aura_user')
  };

  // Default data
  const DEFAULT_HABITS = [
    { id: 1, name: 'Morning Meditation', streak: 12, completed: false, category: 'mindfulness' },
    { id: 2, name: 'Drink 8 glasses of water', streak: 28, completed: true, category: 'health' },
    { id: 3, name: 'Read for 20 minutes', streak: 7, completed: false, category: 'growth' },
    { id: 4, name: 'Evening walk', streak: 5, completed: false, category: 'exercise' },
    { id: 5, name: 'Gratitude journaling', streak: 15, completed: true, category: 'mindfulness' },
    { id: 6, name: 'No social media after 9pm', streak: 3, completed: false, category: 'digital' }
  ];

  const DEFAULT_ACTIVITIES = [
    { id: 1, type: 'mood', title: 'Logged mood: Happy', meta: 'Feeling productive today', time: '2 hours ago', icon: '😊' },
    { id: 2, type: 'habit', title: 'Completed: Drink water', meta: '28 day streak!', time: '3 hours ago', icon: '✅' },
    { id: 3, type: 'sleep', title: 'Logged sleep: 7.5 hours', meta: 'Quality: Good', time: 'This morning', icon: '😴' },
    { id: 4, type: 'habit', title: 'Completed: Gratitude journal', meta: '15 day streak', time: 'Yesterday', icon: '📝' },
    { id: 5, type: 'mood', title: 'Logged mood: Calm', meta: 'Evening wind-down', time: 'Yesterday', icon: '😌' }
  ];

  // State
  let state = {
    theme: 'light',
    habits: [],
    moods: [],
    sleep: [],
    activities: [],
    settings: {
      reminders: true,
      weeklyReport: true,
      darkModeAuto: false
    }
  };

  // Utilities
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage save failed', e);
    }
  }

  function uid() {
    return Date.now() + Math.floor(Math.random() * 1000);
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) || 'light';
    state.theme = saved;
    document.documentElement.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
    showToast('Theme updated', 'info');
  }

  // Sidebar / Mobile menu
  function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const toggleBtn = document.getElementById('sidebarToggle');

    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar?.classList.add('open');
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        sidebar?.classList.remove('open');
      });
    }

    // Close on outside click (mobile)
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 && sidebar?.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !mobileBtn?.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      }
    });
  }

  // User dropdown
  function initUserMenu() {
    const btn = document.getElementById('userMenuBtn');
    const dropdown = document.getElementById('userDropdown');
    const logout = document.getElementById('logoutBtn');

    if (btn && dropdown) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });

      document.addEventListener('click', () => {
        dropdown.classList.remove('open');
      });
    }

    logout?.addEventListener('click', () => AuraAuth.signOut());
  }

  // Modal system
  function openModal(title, contentHtml) {
    const overlay = document.getElementById('modalOverlay');
    const titleEl = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (!overlay || !titleEl || !body) return;

    titleEl.textContent = title;
    body.innerHTML = contentHtml;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    clearInterval(breatheInterval);
    const overlay = document.getElementById('modalOverlay');
    if (overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function initModal() {
    const overlay = document.getElementById('modalOverlay');
    const closeBtn = document.getElementById('modalClose');

    closeBtn?.addEventListener('click', closeModal);
    overlay?.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  // Toast notifications
  function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // Data initialization
  function initData() {
    state.habits = load(STORAGE_KEYS.habits, DEFAULT_HABITS);
    state.moods = load(STORAGE_KEYS.moods, []);
    state.sleep = load(STORAGE_KEYS.sleep, []);
    state.activities = load(STORAGE_KEYS.activities, DEFAULT_ACTIVITIES);
    state.settings = load(STORAGE_KEYS.settings, state.settings);

    // Persist defaults if empty
    if (!localStorage.getItem(STORAGE_KEYS.habits)) {
      save(STORAGE_KEYS.habits, state.habits);
    }
    if (!localStorage.getItem(STORAGE_KEYS.activities)) {
      save(STORAGE_KEYS.activities, state.activities);
    }
  }

  // Habit helpers
  function getHabits() {
    return state.habits;
  }

  function toggleHabit(id) {
    const habit = state.habits.find(h => h.id === id);
    if (!habit) return;

    habit.completed = !habit.completed;
    if (!habit.completed) habit.streak = Math.max(0, (habit.streak || 0) - 1);
    if (habit.completed) {
      habit.streak = (habit.streak || 0) + 1;
      addActivity({
        type: 'habit',
        title: `Completed: ${habit.name}`,
        meta: `${habit.streak} day streak!`,
        icon: '✅'
      });
      showToast(`Great job! ${habit.name} completed`, 'success');
    } else {
      showToast('Habit unchecked', 'info');
    }
    save(STORAGE_KEYS.habits, state.habits);
    return habit;
  }

  function addHabit(name, category = 'general') {
    const habit = {
      id: uid(),
      name: name.trim(),
      streak: 0,
      completed: false,
      category
    };
    state.habits.unshift(habit);
    save(STORAGE_KEYS.habits, state.habits);
    addActivity({
      type: 'habit',
      title: `New habit: ${habit.name}`,
      meta: 'Start building your streak',
      icon: '🌱'
    });
    showToast('Habit added successfully', 'success');
    return habit;
  }

  function deleteHabit(id) {
    state.habits = state.habits.filter(h => h.id !== id);
    save(STORAGE_KEYS.habits, state.habits);
    showToast('Habit removed', 'info');
  }

  // Mood helpers
  function logMood(score, note = '', tags = []) {
    const entry = {
      id: uid(),
      score: Number(score),
      note,
      tags,
      date: new Date().toISOString()
    };
    state.moods.unshift(entry);
    save(STORAGE_KEYS.moods, state.moods);

    const labels = ['', 'Very Low', 'Low', 'Okay', 'Good', 'Great'];
    addActivity({
      type: 'mood',
      title: `Logged mood: ${labels[score] || score}`,
      meta: note || 'No note',
      icon: ['', '😔', '😐', '🙂', '😊', '🤩'][score] || '😊'
    });
    showToast('Mood logged successfully', 'success');
    return entry;
  }

  function getMoods() {
    return state.moods;
  }

  // Sleep helpers
  function logSleep(hours, quality = 'good', note = '') {
    const entry = {
      id: uid(),
      hours: Number(hours),
      quality,
      note,
      date: new Date().toISOString()
    };
    state.sleep.unshift(entry);
    save(STORAGE_KEYS.sleep, state.sleep);
    addActivity({
      type: 'sleep',
      title: `Logged sleep: ${hours} hours`,
      meta: `Quality: ${quality}`,
      icon: '😴'
    });
    showToast('Sleep logged successfully', 'success');
    return entry;
  }

  function getSleep() {
    return state.sleep;
  }

  // Activity feed
  function addActivity({ type, title, meta, icon }) {
    const activity = {
      id: uid(),
      type,
      title,
      meta,
      icon,
      time: 'Just now'
    };
    state.activities.unshift(activity);
    if (state.activities.length > 50) {
      state.activities = state.activities.slice(0, 50);
    }
    save(STORAGE_KEYS.activities, state.activities);
    return activity;
  }

  function getActivities() {
    return state.activities;
  }

  // Stats helpers
  function getStats() {
    const completedToday = state.habits.filter(h => h.completed).length;
    const totalHabits = state.habits.length;
    const maxStreak = Math.max(0, ...state.habits.map(h => h.streak || 0));
    const recentMoods = state.moods.slice(0, 7);
    const avgMood = recentMoods.length
      ? (recentMoods.reduce((s, m) => s + m.score, 0) / recentMoods.length).toFixed(1)
      : '—';

    return {
      habitCount: totalHabits,
      completedToday,
      streak: maxStreak,
      avgMood
    };
  }

  // Mood modal content
  function getMoodModalContent() {
    return `
      <div class="form-group">
        <label>How are you feeling?</label>
        <div class="mood-selector" id="moodSelector">
          <button type="button" class="mood-option" data-score="1"><span>😔</span><span>Low</span></button>
          <button type="button" class="mood-option" data-score="2"><span>😐</span><span>Meh</span></button>
          <button type="button" class="mood-option" data-score="3"><span>🙂</span><span>Okay</span></button>
          <button type="button" class="mood-option" data-score="4"><span>😊</span><span>Good</span></button>
          <button type="button" class="mood-option" data-score="5"><span>🤩</span><span>Great</span></button>
        </div>
      </div>
      <div class="form-group">
        <label for="moodNote">Note (optional)</label>
        <textarea id="moodNote" rows="3" placeholder="What's on your mind?"></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" onclick="AuraApp.closeModal()">Cancel</button>
        <button class="btn btn-primary" id="saveMoodBtn">Save Mood</button>
      </div>
    `;
  }

  function getSleepModalContent() {
    return `
      <div class="form-group">
        <label for="sleepHours">Hours of sleep</label>
        <input type="number" id="sleepHours" min="0" max="24" step="0.5" value="7.5" placeholder="e.g. 7.5">
      </div>
      <div class="form-group">
        <label for="sleepQuality">Quality</label>
        <select id="sleepQuality">
          <option value="poor">Poor</option>
          <option value="fair">Fair</option>
          <option value="good" selected>Good</option>
          <option value="excellent">Excellent</option>
        </select>
      </div>
      <div class="form-group">
        <label for="sleepNote">Note (optional)</label>
        <textarea id="sleepNote" rows="2" placeholder="Any observations?"></textarea>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" onclick="AuraApp.closeModal()">Cancel</button>
        <button class="btn btn-primary" id="saveSleepBtn">Save Sleep</button>
      </div>
    `;
  }

  function getBreatheModalContent() {
    return `
      <div class="breathe-container">
        <div class="breathe-circle" id="breatheCircle">Breathe</div>
        <p class="breathe-instruction" id="breatheInstruction">Get ready...</p>
        <p class="breathe-timer" id="breatheTimer">4</p>
        <div class="modal-actions" style="justify-content:center;margin-top:1.5rem;">
          <button class="btn btn-primary" id="startBreatheBtn">Start</button>
          <button class="btn btn-secondary" onclick="AuraApp.closeModal()">Close</button>
        </div>
      </div>
    `;
  }

  // Breathing exercise logic
  let breatheInterval = null;

  function startBreathing() {
    const circle = document.getElementById('breatheCircle');
    const instruction = document.getElementById('breatheInstruction');
    const timer = document.getElementById('breatheTimer');
    const startBtn = document.getElementById('startBreatheBtn');

    if (!circle || !instruction || !timer) return;

    startBtn && (startBtn.disabled = true);
    let phase = 'inhale';
    let count = 4;

    instruction.textContent = 'Inhale deeply...';
    circle.classList.add('inhale');
    circle.classList.remove('exhale');
    timer.textContent = count;

    if (breatheInterval) clearInterval(breatheInterval);

    breatheInterval = setInterval(() => {
      count--;
      timer.textContent = count;

      if (count <= 0) {
        if (phase === 'inhale') {
          phase = 'hold';
          count = 4;
          instruction.textContent = 'Hold...';
          timer.textContent = count;
        } else if (phase === 'hold') {
          phase = 'exhale';
          count = 4;
          instruction.textContent = 'Exhale slowly...';
          circle.classList.remove('inhale');
          circle.classList.add('exhale');
          timer.textContent = count;
        } else {
          phase = 'inhale';
          count = 4;
          instruction.textContent = 'Inhale deeply...';
          circle.classList.add('inhale');
          circle.classList.remove('exhale');
          timer.textContent = count;
        }
      }
    }, 1000);
  }

  function logMoodDialog(onSave) {
      openModal('Log Mood', getMoodModalContent());
      setTimeout(() => {
        const selector = document.getElementById('moodSelector');
        let selectedScore = 4;
        selector?.querySelectorAll('.mood-option').forEach(btn => {
          btn.addEventListener('click', () => {
            selector.querySelectorAll('.mood-option').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedScore = Number(btn.dataset.score);
          });
        });
        // Pre-select good
        selector?.querySelector('[data-score="4"]')?.classList.add('selected');

        document.getElementById('saveMoodBtn')?.addEventListener('click', () => {
          const note = document.getElementById('moodNote')?.value || '';
          logMood(selectedScore, note);
          closeModal();
          onSave?.();
          // Refresh activity list if present
          if (typeof window.refreshActivityList === 'function') {
            window.refreshActivityList();
          }
          if (typeof window.refreshStats === 'function') {
            window.refreshStats();
          }
        });
      }, 50);
    
  }

  function logSleepDialog(onSave) {
      openModal('Log Sleep', getSleepModalContent());
      setTimeout(() => {
        document.getElementById('saveSleepBtn')?.addEventListener('click', () => {
          const hours = document.getElementById('sleepHours')?.value || 7;
          const quality = document.getElementById('sleepQuality')?.value || 'good';
          const note = document.getElementById('sleepNote')?.value || '';
          logSleep(hours, quality, note);
          closeModal();
          onSave?.();
          if (typeof window.refreshActivityList === 'function') {
            window.refreshActivityList();
          }
        });
      }, 50);
    
  }

  // Quick action handlers
  function bindQuickActions() {
    const logMoodBtn = document.getElementById('logMoodBtn');
    const logSleepBtn = document.getElementById('logSleepBtn');
    const checkHabitBtn = document.getElementById('checkHabitBtn');
    const breatheBtn = document.getElementById('breatheBtn');

    logMoodBtn?.addEventListener('click', () => logMoodDialog());
    logSleepBtn?.addEventListener('click', () => logSleepDialog());

    checkHabitBtn?.addEventListener('click', () => {
      window.location.href = 'pages/habits.html';
    });

    breatheBtn?.addEventListener('click', () => {
      openModal('Breathing Exercise', getBreatheModalContent());
      setTimeout(() => {
        document.getElementById('startBreatheBtn')?.addEventListener('click', startBreathing);
      }, 50);
    });
  }

  // Theme toggle binding
  function bindThemeToggle() {
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
  }

  // Notification button (demo)
  function bindNotif() {
    document.getElementById('notifBtn')?.addEventListener('click', () => {
      openModal('Notifications', '<p>Log today\'s mood.</p><p>Log last night\'s sleep.</p><p>Check off your habits.</p>');
      document.querySelector('#notifBtn .badge')?.remove();
    });
  }

  // Public API
  return {
    init() {
      initTheme();
      initData();
      initSidebar();
      initUserMenu();
      initModal();
      bindThemeToggle();
      bindQuickActions();
      bindNotif();
      document.getElementById('globalSearch')?.addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('.habit-item,.habit-mini-item,.activity-item,.resource-card,.feature-card').forEach(el => {
          el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
      });
    },
    openModal,
    closeModal,
    logMoodDialog,
    logSleepDialog,
    showToast,
    getHabits,
    toggleHabit,
    addHabit,
    deleteHabit,
    logMood,
    getMoods,
    logSleep,
    getSleep,
    getActivities,
    getStats,
    addActivity,
    startBreathing
  };
})();

// Boot
document.addEventListener('DOMContentLoaded', () => {
  AuraApp.init();
});
