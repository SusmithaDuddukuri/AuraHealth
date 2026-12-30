/* Demo sign-in and roles. Runs in the browser only, so it is NOT real security. */
window.AuraAuth = (() => {
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const hash = s => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7).toString(36);
  const users = () => read('aura_users', []);
  const save = list => localStorage.setItem('aura_users', JSON.stringify(list));
  if (!users().length) save([
    { name: 'Admin', email: 'admin@aura.test', pass: hash('admin123'), role: 'admin', active: true },
    { name: 'Demo User', email: 'user@aura.test', pass: hash('user123'), role: 'user', active: true }
  ]);
  const current = () => users().find(u => u.email === localStorage.getItem('aura_session') && u.active);
  const inPages = location.pathname.includes('/pages/');
  const root = inPages ? '../' : '';
  const home = u => root + 'pages/' + (u.role === 'admin' ? 'admin' : 'dashboard') + '.html';
  const file = location.pathname.split('/').pop().replace('.html', '');
  const me = current();

  function add(name, email, password, role) {
    name = name.trim(); email = email.trim().toLowerCase();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return 'Enter a name and a valid email.';
    if (password.length < 6) return 'Password needs at least 6 characters.';
    if (users().some(u => u.email === email)) return 'That email is already registered.';
    save([...users(), { name, email, pass: hash(password), role, active: true }]);
    return '';
  }
  function signIn(email, password) {
    const u = users().find(x => x.email === email.trim().toLowerCase() && x.pass === hash(password));
    if (!u) return 'Wrong email or password.';
    if (!u.active) return 'This account is disabled. Contact an admin.';
    localStorage.setItem('aura_session', u.email);
    location.replace(home(u));
    return '';
  }
  function signOut() {
    localStorage.removeItem('aura_session');
    location.replace(root + 'login.html');
  }

  // Page guard
  if (file !== 'login') {
    if (!me) location.replace(root + 'login.html#denied');
    else if (file === 'admin' && me.role !== 'admin') location.replace(home(me));
  }
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

  document.addEventListener('DOMContentLoaded', () => {
    if (!me || file === 'login') return;
    const avatar = document.querySelector('#userMenuBtn span');
    if (avatar) avatar.textContent = me.name[0].toUpperCase();
    const who = document.createElement('div');
    who.style.padding = '.5rem 1rem';
    who.textContent = `${me.name} (${me.role})`;
    document.getElementById('userDropdown')?.prepend(who);
    if (me.role === 'admin' && file !== 'admin') {
      const a = document.createElement('a');
      a.className = 'nav-item'; a.href = root + 'pages/admin.html'; a.textContent = '🛡️ Admin Panel';
      document.querySelector('.sidebar .nav-item')?.before(a);
    }
  });

  return { home: () => me && home(me), users, save, add, signIn, signOut, me, key: (k, email = me?.email) => `${k}:${email}` };
})();
