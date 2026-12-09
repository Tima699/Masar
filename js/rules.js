/* =========================================================
   Business rules (BRD)
   generate(): requirement quantities (BR02, BR04, BR05)
   completion(): completion percentage (BR06, BR07)
   readyChecks(): readiness conditions (BR08, BR10)
   ========================================================= */

/* ---------- Requirement generation (BRD §10) ---------- */
function generate(n) {
  const unk = (v) => v === '' || v == null;
  const it = [];
  const add = (k, name, qty, why, o = {}) =>
    it.push({
      k,
      name,
      orig: qty,
      qty,
      why,
      reason: '',
      mand: true,
      crit: false,
      survey: false,
      excluded: false,
      ass: '',
      due: '',
      evid: true,
      ...o,
    });
  if (unk(n.dev) || unk(n.avail))
    add('LAP', 'لابتوب لمستخدمي أجهزة العمل', null, 'قيمة غير معروفة — لا تُعامل كصفر (BR05)', {
      pending: true,
      crit: true,
    });
  else {
    const q = Math.max(0, n.dev - n.avail);
    add(
      'LAP',
      'لابتوب لمستخدمي أجهزة العمل',
      q,
      `${n.dev} مستخدم أجهزة − ${n.avail} أجهزة متاحة صالحة = ${q}`,
      { crit: true },
    );
  }
  if (unk(n.print))
    add('PRN', 'طابعة شبكية', null, 'عدد مستخدمي الطباعة غير معروف (BR05)', { pending: true });
  else {
    const q = Math.ceil(n.print / TPL.printCap);
    add(
      'PRN',
      'طابعة شبكية',
      q,
      n.print
        ? `⌈${n.print} مستخدم طباعة ÷ ${TPL.printCap}⌉ = ${q} (تقريب لأعلى، BR04)`
        : 'لا توجد حاجة طباعة = 0',
      q ? {} : { excluded: true, reason: 'لا توجد حاجة' },
    );
  }
  add(
    'NET',
    'خط إنترنت أساسي',
    n.conn ? 1 : 0,
    n.conn ? 'التشغيل يحتاج اتصال = خط أساسي واحد' : 'لا يحتاج اتصال',
    { crit: true, ...(n.conn ? {} : { excluded: true, reason: 'لا يحتاج اتصال' }) },
  );
  add('NSW', 'معدات الشبكة (سويتش ونقاط وصول)', null, 'تحتاج معاينة — لا تُحسب من عدد الموظفين (BR02)', {
    crit: true,
    survey: true,
  });
  if (!unk(n.dev)) {
    add('ACC', 'حسابات المستخدمين والبريد', +n.dev, `حساب لكل مستخدم أجهزة = ${n.dev}`, { evid: false });
    add('SEC', 'تهيئة الأجهزة وبرنامج الحماية', +n.dev, `لكل جهاز مستخدم = ${n.dev}`);
  }
  return it;
}

/* ---------- Progress & readiness ---------- */
const mandT = (s) => (s.tasks || []).filter((t) => t.mand && t.status !== 'cancel');
function completion(s) {
  const m = mandT(s),
    a = m.filter((t) => t.status === 'acc').length;
  return { a, n: m.length, p: m.length ? Math.floor((a / m.length) * 1000) / 10 : null };
}
const isLateT = (t) => t.due && t.due < today() && !['acc', 'cancel'].includes(t.status);
const critOpen = (s) => (s.tasks || []).filter((t) => t.crit && t.status !== 'acc' && t.status !== 'cancel');
const blockers = (s) => (s.tasks || []).filter((t) => t.status === 'blocked');
function siteStatus(s) {
  if (s.ready && s.ready.state === 'ok') return 'ready';
  if (s.ready && s.ready.state === 'req') return 'await';
  if (s.plan && s.plan.status === 'approved') return 'prep';
  if (s.plan) return 'plan';
  return 'draft';
}
const suspended = (s) => s.ready && s.ready.state === 'susp';
const lateSite = (s) => s.op < today() && siteStatus(s) !== 'ready';
function readyChecks(s) {
  const c = completion(s),
    r = [];
  if (!c.n) r.push(['غير قابل للتقييم: لا توجد بنود إلزامية (BR10)', false]);
  else r.push([`كل البنود الإلزامية مقبولة (${c.a} من ${c.n})`, c.a === c.n]);
  r.push([
    'نجاح فحوص التشغيل (' + s.checks.filter((x) => x.ok).length + ' من ' + s.checks.length + ')',
    s.checks.every((x) => x.ok),
  ]);
  const co = critOpen(s).length;
  r.push([co ? `${co} بند حرج غير مقبول` : 'لا يوجد عائق حرج مفتوح', !co]);
  return r;
}
const canReady = (s) => readyChecks(s).every((r) => r[1]);
function log(s, txt) {
  s.log.push({ t: Date.now(), by: me, txt });
}
function notify(to, txt, site) {
  if (to && to !== me) DB.notifs.push({ to, txt, site, t: Date.now(), read: false });
}
