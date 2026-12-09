/* =========================================================
   Config & helpers
   Demo users and roles, status labels, template, cities, operational checks, and utility functions.
   ========================================================= */

/* ---------- Constants ---------- */
const USERS = [
  { id: 'u1', name: 'هند', role: 'coord', rl: 'منسقة التجهيز' },
  { id: 'u2', name: 'عمر', role: 'rev', rl: 'مراجع خطة IT' },
  { id: 'u3', name: 'يوسف', role: 'exec', rl: 'منفذ مهام' },
  { id: 'u4', name: 'دانة', role: 'exec', rl: 'منفذة مهام' },
  { id: 'u5', name: 'م. سلطان', role: 'appr', rl: 'معتمد الجاهزية' },
  { id: 'u6', name: 'قارئ الإدارة', role: 'read', rl: 'قراءة فقط' },
];
const SITE_ST = [
  ['draft', 'مسودة'],
  ['plan', 'قيد التخطيط'],
  ['prep', 'قيد التجهيز'],
  ['await', 'بانتظار اعتماد الجاهزية'],
  ['ready', 'جاهز ومعتمد'],
];
const SITE_C = {
  draft: 'var(--mut)',
  plan: 'var(--vio)',
  prep: 'var(--blue)',
  await: 'var(--amb)',
  ready: 'var(--grn)',
  susp: 'var(--red)',
};
const TASK_ST = {
  todo: ['لم تبدأ', 'var(--mut)'],
  prog: ['قيد التنفيذ', 'var(--blue)'],
  blocked: ['معطلة', 'var(--red)'],
  wait: ['بانتظار قبول الإنجاز', 'var(--amb)'],
  acc: ['مقبولة', 'var(--grn)'],
  cancel: ['ملغاة بقرار', 'var(--mut)'],
};
const PLAN_ST = {
  draft: ['مسودة', 'var(--mut)'],
  review: ['قيد المراجعة', 'var(--amb)'],
  approved: ['معتمدة', 'var(--grn)'],
};
const TPL = { name: 'قالب مكتب موقع مشروع', ver: '1.2', date: '2026-10-20', printCap: 15 };
const CITIES = ['الرياض', 'جدة', 'الدمام', 'الخرج', 'مكة المكرمة'];
const CHECKS = ['اختبار الاتصال بالإنترنت', 'اختبار الدخول على الأنظمة والبريد', 'اختبار الطباعة'];
const KEY = 'masar-proto-v1';

/* ---------- Helpers ---------- */
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const pad = (n) => String(n).padStart(2, '0');
const ds = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ds(new Date());
const plus = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return ds(d);
};
const fdate = (s) => {
  if (!s) return '—';
  const [y, m, d] = s.split('-');
  return `${+d}/${+m}/${y}`;
};
const fts = (t) =>
  new Date(t).toLocaleString(window.APP_LANG && APP_LANG() === 'en' ? 'en-GB' : 'ar-SA-u-nu-latn', {
    timeZone: 'Asia/Riyadh',
    day: 'numeric',
    month: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
const U = (id) => USERS.find((u) => u.id === id) || { name: '—', rl: '' };
const tag = (t, c) => `<span class="tag" style="--c:${c}">${t}</span>`;
const $ = (id) => document.getElementById(id);
