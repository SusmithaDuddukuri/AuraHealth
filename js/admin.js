document.addEventListener('DOMContentLoaded', () => {
  if (AuraAuth.me?.role !== 'admin') return;
  const el = document.getElementById('pageContent');
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const count = (k, email) => { try { return (JSON.parse(localStorage.getItem(AuraAuth.key(k, email))) || []).length; } catch { return 0; } };
  el.innerHTML = `<div class="page-header"><h1>Admin Dashboard</h1><p>Manage accounts and roles</p></div>
    <div id="adminStats" class="dashboard-grid"></div>
    <div class="card" style="overflow-x:auto;margin:1.25rem 0"><table style="width:100%;text-align:left"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Habits / Moods / Sleep</th><th>Actions</th></tr></thead><tbody id="rows"></tbody></table></div>
    <form class="card" id="addForm"><div class="card-title">Add account</div>
      <input id="aName" placeholder="Name"> <input id="aEmail" placeholder="Email"> <input id="aPass" type="password" placeholder="Password">
      <select id="aRole"><option value="user">User</option><option value="admin">Admin</option></select> <button class="btn btn-primary">Add</button></form>`;
  function draw() {
    const list = AuraAuth.users();
    document.getElementById('adminStats').innerHTML = [['Accounts', list.length], ['Admins', list.filter(u => u.role === 'admin').length], ['Active', list.filter(u => u.active).length]]
      .map(([l, v]) => `<div class="card stat-card" style="grid-column:span 4"><div class="card-title">${l}</div><div class="card-value">${v}</div></div>`).join('');
    document.getElementById('rows').innerHTML = list.map((u, i) => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td>
      <td>${count('aura_habits', u.email)} / ${count('aura_moods', u.email)} / ${count('aura_sleep', u.email)}</td><td>${u.email === AuraAuth.me.email ? 'You' :
      [['role', u.role === 'admin' ? 'Make user' : 'Make admin'], ['active', u.active ? 'Disable' : 'Enable'], ['del', 'Delete']]
        .map(([a, t]) => `<button class="btn btn-secondary" data-a="${a}" data-i="${i}">${t}</button>`).join(' ')}</td></tr>`).join('');
  }
  document.getElementById('rows').addEventListener('click', e => {
    const { a, i } = e.target.dataset;
    if (!a) return;
    const list = AuraAuth.users(), u = list[i];
    if (a === 'role') u.role = u.role === 'admin' ? 'user' : 'admin';
    if (a === 'active') u.active = !u.active;
    if (a === 'del') {
      if (!confirm(`Delete ${u.email} and their data?`)) return;
      ['habits', 'moods', 'sleep', 'activities', 'settings', 'user'].forEach(k => localStorage.removeItem(AuraAuth.key('aura_' + k, u.email)));
      list.splice(i, 1);
    }
    AuraAuth.save(list); draw();
  });
  document.getElementById('addForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value;
    const err = AuraAuth.add(v('aName'), v('aEmail'), v('aPass'), v('aRole'));
    AuraApp.showToast(err || 'Account added', err ? 'info' : 'success');
    if (!err) { e.target.reset(); draw(); }
  });
  draw();
});
