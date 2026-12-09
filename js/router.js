/* =========================================================
   Router
   Hash-based routing (#dash, #site-<id>, #new, #tasks, #approvals, #audit) and role-based navigation.
   ========================================================= */

/* ---------- Navigation ---------- */
function navItems() {
  const r = role(),
    a = [['dash', 'لوحة المواقع']];
  if (r === 'coord') a.push(['new', 'موقع جديد']);
  if (r === 'exec' || r === 'rev') a.push(['tasks', r === 'exec' ? 'مهامي' : 'بانتظار قبولي']);
  if (r === 'rev' || r === 'appr') a.push(['approvals', 'طلبات الاعتماد']);
  a.push(['audit', 'سجل التدقيق']);
  return a;
}
function route() {
  return location.hash.slice(1) || 'dash';
}
let tab = 'tasks',
  wiz = null,
  fSite = { st: '', city: '' };

function labelStacks() {
  document.querySelectorAll('table.stack').forEach((t) => {
    const hs = [...t.querySelectorAll('thead th')].map((h) => h.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((r) =>
      [...r.children].forEach((c, i) => {
        if (c.colSpan > 1) c.dataset.l = '';
        else c.dataset.l = hs[i] || '';
      }),
    );
  });
}
function render() {
  setTimeout(labelStacks, 0);
  $('userSel').innerHTML = USERS.map(
    (u) => `<option value="${u.id}" ${u.id === me ? 'selected' : ''}>${esc(u.name)} — ${esc(u.rl)}</option>`,
  ).join('');
  const r = route();
  $('nav').innerHTML = navItems()
    .map(
      (n) =>
        `<a href="#${n[0]}" class="${r === n[0] || (r.startsWith('site-') && n[0] === 'dash') ? 'on' : ''}">${n[1]}</a>`,
    )
    .join('');
  const un = DB.notifs.filter((n) => n.to === me && !n.read).length;
  $('bellN').hidden = !un;
  $('bellN').textContent = un;
  const app = $('app');
  if (r.startsWith('site-')) app.innerHTML = vSite(DB.sites.find((s) => s.id === r.slice(5)));
  else if (r === 'new') app.innerHTML = vNew();
  else if (r === 'tasks') app.innerHTML = vTasks();
  else if (r === 'approvals') app.innerHTML = vApprovals();
  else if (r === 'audit') app.innerHTML = vAudit();
  else app.innerHTML = vDash();
}
