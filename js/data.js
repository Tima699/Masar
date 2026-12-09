/* =========================================================
   Data
   Demo seed data and persistence (localStorage).
   ========================================================= */

/* ---------- Seed data ---------- */
let seq = 1;
function mkTasks(site, map) {
  site.tasks = site.plan.items
    .filter((i) => !i.excluded && i.qty > 0)
    .map((i) => ({
      id: 'T' + seq++,
      k: i.k,
      name: i.name,
      qty: i.qty,
      ass: i.ass,
      due: i.due,
      crit: i.crit,
      mand: i.mand,
      evid: i.evid,
      status: (map && map[i.k]) || 'todo',
      evidence: '',
      block: null,
      ver: site.plan.ver,
      accAt: null,
    }));
}
function seed() {
  const L = (by, txt, dt) => ({ t: Date.now() - (dt || 0) * 864e5, by, txt });
  const s1 = {
    id: 's1',
    code: 'MSR-001',
    name: 'مكتب موقع مشروع حي النرجس',
    proj: 'PRJ-2611',
    city: 'الرياض',
    op: plus(18),
    coord: 'u1',
    susp: false,
    needs: { staff: 24, dev: 8, avail: 2, print: 16, conn: true },
    checks: CHECKS.map((n, i) => ({ n, ok: i === 1 })),
    ready: null,
    log: [
      L('u1', 'أنشأت الموقع', 12),
      L('u1', 'ولّدت الخطة من القالب 1.2', 11),
      L('u2', 'اعتمد الخطة الإصدار 1', 9),
    ],
  };
  s1.plan = { ver: 1, status: 'approved', items: generate(s1.needs), by: 'u1', revBy: 'u2', note: '' };
  const p = s1.plan.items;
  p.find((i) => i.k === 'NSW').qty = 3;
  p.find((i) => i.k === 'NSW').survey = false;
  p.find((i) => i.k === 'NSW').why = 'بعد المعاينة: سويتش 1 + نقطتا وصول = 3';
  const ass = { LAP: 'u3', PRN: 'u4', NET: 'u3', NSW: 'u4', ACC: 'u3', SEC: 'u4' },
    due = { LAP: 5, PRN: 8, NET: 3, NSW: 10, ACC: -1, SEC: 6 };
  p.forEach((i) => {
    i.ass = ass[i.k];
    i.due = plus(due[i.k]);
  });
  mkTasks(s1, { LAP: 'acc', PRN: 'acc', ACC: 'acc', SEC: 'acc', NET: 'blocked', NSW: 'prog' });
  const net = s1.tasks.find((t) => t.k === 'NET');
  net.block = { reason: 'بانتظار تفعيل الخط من مزود الخدمة', owner: 'u1', next: plus(2) };
  net.due = plus(-2);
  s1.log.push(L('u3', 'سجّل عائق على خط الإنترنت: بانتظار تفعيل الخط من مزود الخدمة', 2));

  const s2 = {
    id: 's2',
    code: 'MSR-002',
    name: 'مستودع مشروع الخرج',
    proj: 'PRJ-2640',
    city: 'الخرج',
    op: plus(35),
    coord: 'u1',
    susp: false,
    needs: { staff: 10, dev: 4, avail: 1, print: 5, conn: true },
    checks: CHECKS.map((n) => ({ n, ok: false })),
    ready: null,
    log: [L('u1', 'أنشأت الموقع', 3), L('u1', 'أرسلت الخطة للمراجعة', 1)],
  };
  s2.plan = { ver: 1, status: 'review', items: generate(s2.needs), by: 'u1', note: '' };
  s2.plan.items.forEach((i, x) => {
    i.ass = x % 2 ? 'u4' : 'u3';
    i.due = plus(12 + x);
  });
  const n2 = s2.plan.items.find((i) => i.k === 'NSW');
  n2.qty = 2;
  n2.survey = false;
  n2.why = 'بعد المعاينة: سويتش 1 + نقطة وصول = 2';

  const s3 = {
    id: 's3',
    code: 'MSR-003',
    name: 'مكتب مشروع شمال جدة',
    proj: 'PRJ-2588',
    city: 'جدة',
    op: plus(-4),
    coord: 'u1',
    susp: false,
    needs: { staff: 15, dev: 6, avail: 6, print: 9, conn: true },
    checks: CHECKS.map((n) => ({ n, ok: true })),
    log: [
      L('u1', 'أنشأت الموقع', 30),
      L('u2', 'اعتمد الخطة الإصدار 1', 26),
      L('u5', 'اعتمد جاهزية تقنية المعلومات', 6),
    ],
  };
  s3.plan = { ver: 1, status: 'approved', items: generate(s3.needs), by: 'u1', revBy: 'u2', note: '' };
  s3.plan.items.forEach((i, x) => {
    i.ass = x % 2 ? 'u4' : 'u3';
    i.due = plus(-10 + x);
  });
  const n3 = s3.plan.items.find((i) => i.k === 'NSW');
  n3.qty = 2;
  n3.survey = false;
  n3.why = 'بعد المعاينة = 2';
  const l3 = s3.plan.items.find((i) => i.k === 'LAP');
  l3.excluded = true;
  l3.reason = 'الأجهزة المتاحة تغطي الحاجة (الكمية 0)';
  mkTasks(s3);
  s3.tasks.forEach((t) => {
    t.status = 'acc';
    t.accAt = Date.now() - 8 * 864e5;
  });
  s3.ready = { state: 'ok', by: 'u5', at: Date.now() - 6 * 864e5, ver: 1 };

  const s4 = {
    id: 's4',
    code: 'MSR-004',
    name: 'موقع مشروع الدمام البحري',
    proj: '',
    city: 'الدمام',
    op: plus(50),
    coord: 'u1',
    susp: false,
    needs: { staff: 30, dev: '', avail: '', print: '', conn: true },
    checks: CHECKS.map((n) => ({ n, ok: false })),
    ready: null,
    plan: null,
    tasks: [],
    log: [L('u1', 'أنشأت مسودة الموقع', 1)],
  };
  [s2, s4].forEach((s) => (s.tasks = s.tasks || []));
  return {
    sites: [s1, s2, s3, s4],
    notifs: [
      { to: 'u2', txt: 'خطة MSR-002 بانتظار مراجعتك', site: 's2', t: Date.now() - 864e5, read: false },
      {
        to: 'u1',
        txt: 'عائق حرج على خط الإنترنت في MSR-001',
        site: 's1',
        t: Date.now() - 2 * 864e5,
        read: false,
      },
    ],
    seq,
    audit: [],
  };
}
let DB;
try {
  DB = JSON.parse(localStorage.getItem(KEY));
} catch (e) {}
if (!DB || !Array.isArray(DB.sites)) DB = seed();
seq = DB.seq || seq;
let me = 'u1';
try {
  me = localStorage.getItem(KEY + '-me') || 'u1';
} catch (e) {}
const save = () => {
  DB.seq = seq;
  try {
    localStorage.setItem(KEY, JSON.stringify(DB));
    localStorage.setItem(KEY + '-me', me);
  } catch (e) {}
};
const ME = () => U(me);
const role = () => ME().role;
