document.addEventListener('DOMContentLoaded', () => {
  const content = document.getElementById('pageContent');
  const esc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const stats=list=>'<div class="dashboard-grid" style="margin-bottom:1.25rem">'+list.map(([l,v])=>`<div class="card stat-card" style="grid-column:span ${12/list.length}"><div class="card-title">${l}</div><div class="card-value">${v}</div></div>`).join('')+'</div>';
  const bars=(title,rows)=>{const max=Math.max(1,...rows.map(r=>r[1]));return `<div class="card" style="margin-bottom:1.25rem"><div class="card-header"><span class="card-title">${title}</span></div>`+(rows.length?rows.map(([l,v])=>`<div class="bar-row"><span>${esc(l)}</span><div class="bar-track"><div class="bar-fill" style="width:${v/max*100}%"></div></div><b>${v}</b></div>`).join(''):'<p>No entries yet.</p>')+'</div>';};
  const day=d=>new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short'});
  if (!content) return;
  const page = document.body.dataset.page;
  
  const titles = {
    habits: 'Habits',
    mood: 'Mood Journal',
    sleep: 'Sleep Tracker',
    insights: 'Insights',
    resources: 'Resources',
    community: 'Community',
    settings: 'Settings'
  };
  
  let html = `<div class="page-header"><h1>${titles[page] || page}</h1><p>Manage your ${page} data and track progress.</p></div>`;
  
  if (page === 'habits') {
    html += `
      <div style="margin-bottom:1.5rem;display:flex;gap:0.75rem;flex-wrap:wrap;">
        <button class="btn btn-primary" id="addHabitBtn">+ Add Habit</button>
        <button class="btn btn-secondary" id="resetHabitsBtn">Reset Today</button>
      </div>
      <div id="habitSummary"></div>
      <div class="habit-list" id="habitList"></div>
    `;
    content.innerHTML = html;
    
    function render() {
      const list = document.getElementById('habitList');
      const habits = AuraApp.getHabits();
      const done=habits.filter(h=>h.completed).length;
      document.getElementById('habitSummary').innerHTML=stats([['Total habits',habits.length],['Done today',done],['Completion',habits.length?Math.round(done/habits.length*100)+'%':'0%']]);
      if (!habits.length) {
        list.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🌱</div><h3>No habits yet</h3><p>Add your first habit to start building streaks.</p></div>';
        return;
      }
      list.innerHTML = habits.map(h => `
        <div class="habit-item ${h.completed ? 'completed' : ''}">
          <div class="habit-check ${h.completed ? 'checked' : ''}" data-id="${h.id}"></div>
          <div class="habit-name">${esc(h.name)}</div>
          <span class="habit-streak">${h.streak} day streak</span>
          <div class="habit-actions">
            <button class="btn-icon danger" data-delete="${h.id}" title="Delete">🗑</button>
          </div>
        </div>
      `).join('');
      
      list.querySelectorAll('.habit-check').forEach(el => {
        el.addEventListener('click', () => {
          AuraApp.toggleHabit(Number(el.dataset.id));
          render();
        });
      });
      list.querySelectorAll('[data-delete]').forEach(el => {
        el.addEventListener('click', () => {
          if (confirm('Delete this habit?')) {
            AuraApp.deleteHabit(Number(el.dataset.delete));
            render();
          }
        });
      });
    }
    render();
    
    document.getElementById('addHabitBtn').addEventListener('click', () => {
      AuraApp.openModal('Add New Habit', `
        <div class="form-group"><label>Habit name</label><input type="text" id="newHabitName" placeholder="e.g. Meditate 10 min"></div>
        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="AuraApp.closeModal()">Cancel</button>
          <button class="btn btn-primary" id="saveNewHabit">Add</button>
        </div>
      `);
      setTimeout(() => {
        document.getElementById('saveNewHabit').addEventListener('click', () => {
          const name = document.getElementById('newHabitName').value;
          if (name.trim()) {
            AuraApp.addHabit(name);
            AuraApp.closeModal();
            render();
          }
        });
      }, 50);
    });
    
    document.getElementById('resetHabitsBtn').addEventListener('click', () => {
      const habits = AuraApp.getHabits();
      habits.forEach(h => h.completed = false);
      localStorage.setItem(AuraAuth.key('aura_habits'), JSON.stringify(habits));
      AuraApp.showToast('Habits reset for today', 'info');
      render();
    });
  } else if (page === 'mood') {
    html += `
      <button class="btn btn-primary" id="logMoodPageBtn" style="margin-bottom:1.5rem;">+ Log Mood</button>
      <div id="moodSummary"></div><div id="moodHistory"></div>
    `;
    content.innerHTML = html;
    function renderMoods() {
      const moods = AuraApp.getMoods();
      const el = document.getElementById('moodHistory');
      const n=['Low','Meh','Okay','Good','Great'];
      document.getElementById('moodSummary').innerHTML=stats([['Entries',moods.length],['Average score',moods.length?(moods.reduce((a,x)=>a+x.score,0)/moods.length).toFixed(1):'—']])+bars('How often you felt each mood',n.map((l,i)=>[l,moods.filter(x=>x.score===i+1).length]));
      if (!moods.length) {
        el.innerHTML = '<div class="empty-state"><div class="empty-state-icon">😊</div><h3>No mood entries</h3><p>Start logging how you feel.</p></div>';
        return;
      }
      const labels = ['','Low','Meh','Okay','Good','Great'];
      const icons = ['','😔','😐','🙂','😊','🤩'];
      el.innerHTML = moods.map(m => `
        <div class="activity-item">
          <div class="activity-icon">${icons[m.score]||'😊'}</div>
          <div class="activity-content">
            <div class="activity-title">${labels[m.score]||m.score}</div>
            <div class="activity-meta">${esc(m.note || 'No note')} · ${new Date(m.date).toLocaleString()}</div>
          </div>
        </div>
      `).join('');
    }
    renderMoods();
    document.getElementById('logMoodPageBtn').addEventListener('click', () => {
      AuraApp.logMoodDialog(renderMoods);
    });
  } else if (page === 'sleep') {
    html += `
      <button class="btn btn-primary" id="logSleepPageBtn" style="margin-bottom:1.5rem;">+ Log Sleep</button>
      <div id="sleepHistory"></div>
    `;
    content.innerHTML = html;
    function renderSleep(){
      const sl=AuraApp.getSleep(), el=document.getElementById('sleepHistory');
      el.innerHTML=stats([['Nights logged',sl.length],['Average (h)',sl.length?(sl.reduce((a,x)=>a+x.hours,0)/sl.length).toFixed(1):'—'],['Last night (h)',sl[0]?.hours??'—']])
        +bars('Hours slept, last 7 entries',sl.slice(0,7).reverse().map(x=>[day(x.date),x.hours]))
        +sl.map(x=>`<div class="activity-item"><div class="activity-icon">😴</div><div class="activity-content"><div class="activity-title">${x.hours} hours, ${esc(x.quality)}</div><div class="activity-meta">${esc(x.note)} ${day(x.date)}</div></div></div>`).join('');
    }
    renderSleep();
    document.getElementById('logSleepPageBtn').addEventListener('click',()=>AuraApp.logSleepDialog(renderSleep));
  } else if (page === 'insights') {
    const h=AuraApp.getHabits(), m=AuraApp.getMoods(), sl=AuraApp.getSleep();
    const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'—';
    const done=h.filter(x=>x.completed).length;
    content.innerHTML=html+stats([['Habits done today',done+'/'+h.length],['Average mood',avg(m.slice(0,7).map(x=>x.score))],['Average sleep (h)',avg(sl.slice(0,7).map(x=>x.hours))]])
      +bars('Streak by habit (days)',h.map(x=>[x.name,x.streak]));
  } else if (page === 'resources') {
    html += `
      <div class="filter-bar">
        <button class="filter-chip active">All</button>
        <button class="filter-chip">Mindfulness</button>
        <button class="filter-chip">Sleep</button>
        <button class="filter-chip">Habits</button>
        <button class="filter-chip">Mood</button>
        <button class="filter-chip">Exercise</button>
        <button class="filter-chip">Nutrition</button>
      </div>
      <div class="resource-grid" id="resourceGrid"></div>
    `;
    content.innerHTML = html;
    const sample = [
      {emoji:'🧘',tag:'Mindfulness',title:'5-Minute Morning Meditation',excerpt:'A simple guided practice to start your day with clarity and calm.',meta:'6 min read'},
      {emoji:'😴',tag:'Sleep',title:'Sleep Hygiene Essentials',excerpt:'Science-backed habits that improve sleep quality and duration.',meta:'8 min read'},
      {emoji:'✅',tag:'Habits',title:'Atomic Habits Principles',excerpt:'How tiny changes lead to remarkable results over time.',meta:'10 min read'},
      {emoji:'😊',tag:'Mood',title:'Understanding Emotions',excerpt:'A practical framework for naming and working with feelings.',meta:'7 min read'},
      {emoji:'🏃',tag:'Exercise',title:'Movement for Mental Health',excerpt:'Why walking and gentle exercise support emotional regulation.',meta:'5 min read'},
      {emoji:'🥗',tag:'Nutrition',title:'Brain Food Basics',excerpt:'Nutrients that support mood, focus and energy levels.',meta:'9 min read'}
    ];
    document.getElementById('resourceGrid').innerHTML = sample.map(r => `
      <article class="resource-card">
        <div class="resource-image">${r.emoji}</div>
        <div class="resource-body">
          <span class="resource-tag">${r.tag}</span>
          <h3>${r.title}</h3>
          <p>${r.excerpt}</p>
          <div class="resource-meta">${r.meta}</div>
          <button class="btn btn-secondary read-btn" data-title="${r.title}" data-text="${r.excerpt}">Read summary</button>
        </div>
      </article>
    `).join('');
    
    document.querySelectorAll('.read-btn').forEach(b=>b.addEventListener('click',()=>AuraApp.openModal(b.dataset.title,'<p>'+b.dataset.text+'</p>')));
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        document.querySelectorAll('.resource-card').forEach(c=>c.style.display=chip.textContent==='All'||c.querySelector('.resource-tag').textContent===chip.textContent?'':'none');
      });
    });
  } else if (page === 'community') {
    content.innerHTML=html+'<div class="card"><textarea id="postText" rows="3" style="width:100%" placeholder="Share a win"></textarea><button class="btn btn-primary" id="postBtn">Post</button><p>Posts are saved in this browser only.</p></div><div id="posts"></div>';
    let posts=[]; try{posts=JSON.parse(localStorage.getItem('aura_posts'))||[]}catch{}
    const draw=()=>{document.getElementById('posts').innerHTML=posts.map((p,i)=>`<div class="activity-item"><div class="activity-content"><div class="activity-title">${esc(p.text)}</div><button class="btn btn-secondary" data-like="${i}">👍 ${p.likes}</button></div></div>`).join('')};
    const keep=()=>{localStorage.setItem(JSON.stringify(posts));draw()};
    document.getElementById('postBtn').addEventListener('click',()=>{const t=document.getElementById('postText');if(!t.value.trim())return AuraApp.showToast('Write something first','info');posts.unshift({text:t.value.trim(),likes:0});t.value='';keep()});
    document.getElementById('posts').addEventListener('click',e=>{const i=e.target.dataset.like;if(i!==undefined){posts[i].likes++;keep()}});
    draw();
  } else if (page === 'settings') {
    html += `
      <div class="settings-section">
        <h2>Preferences</h2>
        <div class="settings-row">
          <div><div class="settings-label">Daily Reminders</div><div class="settings-desc">Get gentle prompts to log mood and habits</div></div>
          <div class="toggle active" id="toggleReminders"></div>
        </div>
        <div class="settings-row">
          <div><div class="settings-label">Weekly Report</div><div class="settings-desc">Receive a summary of your progress every Monday</div></div>
          <div class="toggle active" id="toggleReport"></div>
        </div>
        <div class="settings-row">
          <div><div class="settings-label">Dark Mode</div><div class="settings-desc">Use the theme toggle in the sidebar</div></div>
          <div class="toggle" id="toggleDark"></div>
        </div>
      </div>
      <div class="settings-section">
        <h2>Data</h2>
        <div class="settings-row">
          <div><div class="settings-label">Export Data</div><div class="settings-desc">Download your habits, moods and sleep logs</div></div>
          <button class="btn btn-secondary" id="exportBtn">Export</button>
        </div>
        <div class="settings-row">
          <div><div class="settings-label">Clear All Data</div><div class="settings-desc">This cannot be undone</div></div>
          <button class="btn btn-secondary" id="clearBtn" style="color:var(--color-danger);">Clear</button>
        </div>
      </div>
    `;
    content.innerHTML = html;
    
    let prefs={}; try{prefs=JSON.parse(localStorage.getItem(AuraAuth.key('aura_settings')))||{}}catch{}
    const keys={toggleReminders:'reminders',toggleReport:'weeklyReport'};
    document.querySelectorAll('.toggle').forEach(t => {
      const k=keys[t.id], dark=()=>document.documentElement.getAttribute('data-theme')==='dark';
      t.classList.toggle('active', k ? prefs[k]!==false : dark());
      t.addEventListener('click', () => {
        if(k){prefs[k]=!t.classList.contains('active');localStorage.setItem(AuraAuth.key('aura_settings'),JSON.stringify(prefs));t.classList.toggle('active');AuraApp.showToast('Setting saved','success')}
        else {document.getElementById('themeToggle').click();t.classList.toggle('active',dark())}
      });
    });
    
    document.getElementById('exportBtn').addEventListener('click', () => {
      const data = {
        habits: AuraApp.getHabits(),
        moods: AuraApp.getMoods(),
        sleep: AuraApp.getSleep()
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'aurahealth-export.json';
      a.click();
      AuraApp.showToast('Data exported', 'success');
    });
    
    document.getElementById('clearBtn').addEventListener('click', () => {
      if (confirm('Clear all local data? This cannot be undone.')) {
        [AuraAuth.key('aura_habits'),AuraAuth.key('aura_moods'),AuraAuth.key('aura_sleep'),AuraAuth.key('aura_activities'),AuraAuth.key('aura_settings')].forEach(k => localStorage.removeItem(k));
        location.reload();
      }
    });
  }
});

document.addEventListener('DOMContentLoaded',()=>document.getElementById('themeToggle')?.addEventListener('click',()=>document.getElementById('toggleDark')?.classList.toggle('active',document.documentElement.getAttribute('data-theme')==='dark')));
