/* =========================================================
   Actions
   Event delegation: elements with data-act map to handlers in A. Each handler updates state, persists, and re-renders.
   ========================================================= */

/* ---------- Dialogs ---------- */
function ask(title, fields, ok, cb) {
  $('layer').innerHTML =
    `<div class="scrim" data-act="dlgx"><form class="dlg" id="dlgF" role="dialog" aria-label="${esc(title)}"><h2>${esc(title)}</h2>${fields.map((f, i) => (f.type === 'info' ? `<p class="sub">${f.html}</p>` : `<label class="fl" style="margin-bottom:12px">${esc(f.l)}${f.type === 'select' ? `<select id="dq${i}">${f.opts.map((o) => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select>` : f.type === 'date' ? `<input id="dq${i}" type="date" value="${f.v || ''}">` : f.type === 'file' ? `<input id="dq${i}" type="file" accept=".pdf,.png,.jpg,.jpeg">` : `<textarea id="dq${i}" maxlength="1000" placeholder="${esc(f.ph || '')}"></textarea>`}<span class="ferr" id="de${i}"></span></label>`)).join('')}
   <div class="row"><button class="btn pri" type="submit">${esc(ok)}</button><button class="btn" type="button" data-act="dlgc">إلغاء</button></div></form></div>`;
  $('dlgF').onsubmit = (e) => {
    e.preventDefault();
    const vals = fields.map((f, i) => {
      const el = $('dq' + i);
      return !el ? null : f.type === 'file' ? (el.files[0] ? el.files[0].name : '') : el.value.trim();
    });
    let bad = false;
    fields.forEach((f, i) => {
      const el = $('de' + i);
      if (!el) return;
      el.textContent = '';
      if (f.req && !vals[i]) {
        el.textContent = f.reqMsg || 'هذا الحقل مطلوب';
        bad = true;
      }
      if (f.type === 'file' && vals[i] && !/\.(pdf|png|jpe?g)$/i.test(vals[i])) {
        el.textContent = 'PDF أو PNG أو JPG فقط (NFR05)';
        bad = true;
      }
    });
    if (bad) return;
    closeL();
    cb(vals);
  };
  const first = $('dq0');
  if (first) first.focus();
}
const closeL = () => ($('layer').innerHTML = '');
let tt;
function toast(m, e) {
  const d = document.createElement('div');
  d.className = 'toast' + (e ? ' e' : '');
  d.setAttribute('role', 'status');
  d.textContent = m;
  document.querySelectorAll('.toast').forEach((x) => x.remove());
  document.body.appendChild(d);
  clearTimeout(tt);
  tt = setTimeout(() => d.remove(), 2800);
}
function commit(m, e) {
  save();
  render();
  if (m) toast(m, e);
}
const S = (id) => DB.sites.find((s) => s.id === id);
const T = (s, id) => s.tasks.find((t) => t.id === id);

/* ---------- Event handlers ---------- */
const A = {
  open: (el) => {
    tab = 'tasks';
    location.hash = 'site-' + el.dataset.id;
  },
  openTab: (el) => {
    tab = el.dataset.v;
    location.hash = 'site-' + el.dataset.id;
  },
  tab: (el) => {
    tab = el.dataset.v;
    render();
  },
  fst: (el) => {
    fSite.st = el.dataset.v;
    render();
  },
  csv: () => {
    const rows = [['الكود', 'الموقع', 'المدينة', 'تاريخ التشغيل', 'الحالة', 'الاكتمال', 'عوائق حرجة']].concat(
      DB.sites.map((s) => {
        const c = completion(s);
        return [
          s.code,
          s.name,
          s.city,
          s.op,
          SITE_ST.find((x) => x[0] === siteStatus(s))[1],
          c.p == null ? '' : c.p.toFixed(1) + '%',
          critOpen(s).length,
        ];
      }),
    );
    const safe = (v) => {
      v = String(v);
      if (/^[=+\-@]/.test(v)) v = "'" + v;
      return '"' + v.replace(/"/g, '""') + '"';
    };
    navigator.clipboard.writeText('﻿' + rows.map((r) => r.map(safe).join(',')).join('\n')).then(
      () => toast('تم النسخ — الصقيه في Excel'),
      () => toast('تعذر النسخ', 1),
    );
  },
  gen: (el) => {
    const s = S(el.dataset.id);
    s.plan = { ver: 1, status: 'draft', items: generate(s.needs), by: me, note: '' };
    log(s, `ولّدت الخطة من ${TPL.name} v${TPL.ver}`);
    commit('تم توليد الخطة');
  },
  regen: (el) => {
    const s = S(el.dataset.id);
    ask(
      'إعادة توليد الخطة؟',
      [{ type: 'info', html: 'بتُستبدل الكميات والتعديلات اليدوية الحالية بنتيجة القواعد من جديد (FR06).' }],
      'نعم، أعد التوليد',
      () => {
        s.plan.items = generate(s.needs);
        log(s, 'أعادت توليد الخطة');
        commit('أُعيد التوليد');
      },
    );
  },
  editNeeds: (el) => {
    const s = S(el.dataset.id);
    const n = s.needs;
    ask(
      'تعديل احتياجات الموقع',
      [
        { l: 'مستخدمو أجهزة العمل', ph: String(n.dev) },
        { l: 'أجهزة متاحة صالحة', ph: String(n.avail) },
        { l: 'مستخدمو الطباعة', ph: String(n.print) },
      ],
      'حفظ',
      (v) => {
        const k = ['dev', 'avail', 'print'];
        k.forEach((kk, i) => {
          if (v[i] !== '' && /^\d+$/.test(v[i])) n[kk] = +v[i];
        });
        if (n.dev !== '' && n.staff !== '' && n.dev > n.staff) {
          toast('مستخدمو الأجهزة أكثر من إجمالي العاملين', 1);
          return;
        }
        if (s.plan) s.plan.items = generate(n);
        log(s, 'عدّلت احتياجات الموقع');
        commit(s.plan ? 'حُدّثت الاحتياجات وأُعيد حساب الخطة' : 'حُدّثت الاحتياجات');
      },
    );
    [0, 1, 2].forEach((i) => {
      const t = $('dq' + i);
      t.rows = 1;
      t.style.minHeight = '46px';
      t.value = [n.dev, n.avail, n.print][i];
    });
  },
  excl: (el) => {
    const s = S(location.hash.slice(6)),
      i = s.plan.items[+el.dataset.x];
    ask(
      'استبعاد «' + i.name + '»',
      [{ l: 'سبب الاستبعاد', req: true }].concat(
        i.crit ? [{ type: 'info', html: '⚠ بند حرج — استبعاده يخضع لموافقة المراجع (BR11).' }] : [],
      ),
      'استبعاد',
      (v) => {
        i.excluded = true;
        i.reason = v[0];
        log(s, `استبعدت «${i.name}»: ${v[0]}`);
        commit('تم الاستبعاد');
      },
    );
  },
  incl: (el) => {
    const s = S(location.hash.slice(6)),
      i = s.plan.items[+el.dataset.x];
    i.excluded = false;
    i.reason = '';
    commit();
  },
  submit: (el) => {
    const s = S(el.dataset.id);
    if (planIssues(s).length) return;
    s.plan.status = 'review';
    s.plan.by = me;
    s.plan.note = '';
    log(s, `أرسلت الخطة الإصدار ${s.plan.ver} للمراجعة`);
    USERS.filter((u) => u.role === 'rev').forEach((u) => notify(u.id, `خطة ${s.code} بانتظار مراجعتك`, s.id));
    commit('أُرسلت للمراجع — جرّبي حساب «عمر» لاعتمادها');
  },
  withdraw: (el) => {
    const s = S(el.dataset.id);
    s.plan.status = 'draft';
    log(s, 'سحبت الخطة من المراجعة');
    commit('سُحب الطلب');
  },
  approvePlan: (el) => {
    const s = S(el.dataset.id);
    if (s.plan.by === me) {
      toast('ما يصير تعتمدين خطة أنتِ أرسلتيها (فصل المهام)', 1);
      return;
    }
    if (s.plan.status !== 'review') {
      toast('تغيّرت حالة الخطة — أعيدي التحميل', 1);
      return;
    }
    s.plan.status = 'approved';
    s.plan.revBy = me;
    if (!s.tasks.some((t) => t.ver === s.plan.ver)) mkTasks(s); /* FR11: idempotent task creation */
    log(s, `اعتمد الخطة الإصدار ${s.plan.ver} وأُنشئت ${s.tasks.length} مهمة`);
    notify(s.coord, `اعتُمدت خطة ${s.code}`, s.id);
    [...new Set(s.tasks.map((t) => t.ass))].forEach((a) => notify(a, `أُسندت لك مهام في ${s.code}`, s.id));
    tab = 'tasks';
    commit(`اعتُمدت الخطة وأُنشئت ${s.tasks.length} مهمة`);
  },
  returnPlan: (el) => {
    const s = S(el.dataset.id);
    ask('إعادة الخطة للمنسقة', [{ l: 'الملاحظات (إلزامية)', req: true }], 'إعادة', (v) => {
      s.plan.status = 'draft';
      s.plan.note = v[0];
      log(s, 'أعاد الخطة بملاحظات: ' + v[0]);
      notify(s.coord, `أُعيدت خطة ${s.code} بملاحظات`, s.id);
      commit('أُعيدت الخطة');
    });
  },
  changeReq: (el) => {
    const s = S(el.dataset.id);
    ask('طلب تعديل خطة معتمدة', [{ l: 'سبب التعديل والأثر المتوقع', req: true }], 'إنشاء إصدار جديد', (v) => {
      const old = s.plan;
      s.plan = {
        ...JSON.parse(JSON.stringify(old)),
        ver: old.ver + 1,
        status: 'draft',
        note: '',
        prev: old.ver,
      };
      log(s, `فتحت طلب تعديل (الإصدار ${s.plan.ver}): ${v[0]} — الإصدار ${old.ver} يبقى نافذ حتى الاعتماد`);
      s.plan.items.forEach((i) => (i.orig = i.qty));
      commit('أُنشئ إصدار مسودة جديد — المهام الحالية مستمرة');
    });
  },
  tStart: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    t.status = 'prog';
    log(s, `بدأ مهمة «${t.name}»`);
    commit('بدأت المهمة');
  },
  tBlock: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    ask(
      'تسجيل عائق',
      [
        { l: 'سبب العائق', req: true },
        {
          l: 'مسؤول المتابعة',
          type: 'select',
          opts: USERS.filter((u) => ['coord', 'exec'].includes(u.role)).map((u) => [u.id, u.name]),
        },
        { l: 'موعد التحديث القادم', type: 'date', v: plus(2), req: true },
      ],
      'تسجيل',
      (v) => {
        t.status = 'blocked';
        t.block = { reason: v[0], owner: v[1], next: v[2] };
        log(s, `سجّل عائق على «${t.name}»: ${v[0]}`);
        if (t.crit) notify(s.coord, `عائق حرج في ${s.code}: ${t.name}`, s.id);
        commit('سُجّل العائق');
      },
    );
  },
  tUnblock: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    t.status = 'prog';
    log(s, `رُفع العائق عن «${t.name}»`);
    t.block = null;
    commit('رجعت المهمة قيد التنفيذ');
  },
  tDone: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    ask(
      'إبلاغ بإنجاز «' + t.name + '»',
      [
        {
          l: t.evid ? 'دليل الإنجاز (إلزامي لهذا البند)' : 'دليل الإنجاز (اختياري)',
          type: 'file',
          req: t.evid,
          reqMsg: 'البند يشترط دليل (FR15)',
        },
        { type: 'info', html: `الكمية المطلوبة: ${t.qty}. الإنجاز ما يُحتسب إلا بعد قبول المراجع.` },
      ],
      'إرسال للقبول',
      (v) => {
        t.status = 'wait';
        t.evidence = v[0];
        t.note = '';
        log(s, `أبلغ بإنجاز «${t.name}»` + (v[0] ? ` مع الدليل ${v[0]}` : ''));
        USERS.filter((u) => u.role === 'rev').forEach((u) =>
          notify(u.id, `مهمة بانتظار قبولك في ${s.code}`, s.id),
        );
        commit('أُرسلت للمراجع');
      },
    );
  },
  tAcc: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    if (t.ass === me) {
      toast('ما يصير تقبل إنجازك بنفسك', 1);
      return;
    }
    t.status = 'acc';
    t.accAt = Date.now();
    log(s, `قبل إنجاز «${t.name}»`);
    notify(t.ass, `قُبل إنجازك: ${t.name}`, s.id);
    const c = completion(s);
    commit(`قُبلت — الاكتمال صار ${c.p.toFixed(1)}%`);
  },
  tRet: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    ask('إعادة المهمة للمنفذ', [{ l: 'الملاحظة (إلزامية)', req: true }], 'إعادة', (v) => {
      t.status = 'prog';
      t.note = v[0];
      log(s, `أعاد «${t.name}»: ${v[0]}`);
      notify(t.ass, `أُعيدت مهمة: ${t.name}`, s.id);
      commit('أُعيدت المهمة');
    });
  },
  tReopen: (el) => {
    const s = S(el.dataset.s),
      t = T(s, el.dataset.t);
    ask(
      'إعادة فتح مهمة مقبولة',
      [{ l: 'السبب', req: true }].concat(
        t.crit && siteStatus(s) === 'ready'
          ? [{ type: 'info', html: '⚠ بند حرج والموقع معتمد — بيتعلّق سريان اعتماد الجاهزية (AT11).' }]
          : [],
      ),
      'إعادة فتح',
      (v) => {
        t.status = 'prog';
        t.accAt = null;
        log(s, `أعاد فتح «${t.name}»: ${v[0]}`);
        if (t.crit && s.ready && s.ready.state === 'ok') {
          s.ready.state = 'susp';
          log(s, 'تعليق سريان اعتماد الجاهزية بسبب إعادة فتح بند حرج');
          notify(s.coord, `اعتماد جاهزية ${s.code} معلّق`, s.id);
          USERS.filter((u) => u.role === 'appr').forEach((u) =>
            notify(u.id, `اعتماد جاهزية ${s.code} معلّق`, s.id),
          );
        }
        commit('أُعيد فتح المهمة');
      },
    );
  },
  chk: (el) => {
    const s = S(el.dataset.id),
      c = s.checks[+el.dataset.i];
    c.ok = el.checked;
    log(s, `فحص «${c.n}»: ${c.ok ? 'ناجح' : 'غير ناجح'}`);
    commit();
  },
  reqReady: (el) => {
    const s = S(el.dataset.id);
    if (!canReady(s)) {
      toast('الشروط غير مستوفاة', 1);
      return;
    }
    s.ready = { state: 'req', by: me, at: Date.now() };
    log(s, 'طلبت اعتماد جاهزية IT');
    USERS.filter((u) => u.role === 'appr').forEach((u) => notify(u.id, `طلب اعتماد جاهزية ${s.code}`, s.id));
    commit('أُرسل الطلب لمعتمد الجاهزية');
  },
  apprReady: (el) => {
    const s = S(el.dataset.id);
    if (!canReady(s)) {
      toast('تغيّرت الشروط — لا يمكن الاعتماد الآن', 1);
      s.ready = null;
      commit();
      return;
    }
    s.ready = { state: 'ok', by: me, at: Date.now(), ver: s.plan.ver };
    log(s, `اعتمد جاهزية IT (الإصدار ${s.plan.ver}، ${completion(s).a} بند مقبول، كل الفحوص ناجحة)`);
    notify(s.coord, `اعتُمدت جاهزية ${s.code}`, s.id);
    commit('اعتُمدت الجاهزية ✓');
  },
  rejReady: (el) => {
    const s = S(el.dataset.id);
    ask('رفض طلب الجاهزية', [{ l: 'السبب', req: true }], 'رفض', (v) => {
      s.ready = null;
      log(s, 'رفض طلب الجاهزية: ' + v[0]);
      notify(s.coord, `رُفض طلب جاهزية ${s.code}`, s.id);
      commit('رُفض الطلب');
    });
  },
  reset: () =>
    ask(
      'إعادة البيانات التجريبية؟',
      [{ type: 'info', html: 'بتُحذف كل التغييرات اللي سويتيها وترجع المواقع الأربعة الأصلية.' }],
      'إعادة',
      () => {
        DB = seed();
        seq = DB.seq;
        commit('رجعت البيانات الأصلية');
      },
    ),
  wn: () => {
    if (!wValidate(true)) {
      render();
      return;
    }
    wiz.step++;
    render();
  },
  wb: () => {
    wiz.step--;
    wiz.err = {};
    render();
  },
  wsave: () => {
    const ok = wValidate(false);
    if (!ok && (wiz.err.code || wiz.err.name)) {
      render();
      toast('الكود والاسم مطلوبة حتى للمسودة', 1);
      return;
    }
    createSite(false);
  },
  wgen: () => {
    wiz.step = 2;
    if (!wValidate(true)) {
      render();
      toast('أكملي بيانات الخطوة الثانية', 1);
      return;
    }
    createSite(true);
  },
  dlgc: closeL,
  dlgx: (el, e) => {
    if (e.target === el) closeL();
  },
  notifOpen: (el) => {
    const n = DB.notifs[+el.dataset.i];
    n.read = true;
    closeL();
    save();
    tab = role() === 'rev' || role() === 'appr' ? (role() === 'rev' ? 'plan' : 'ready') : 'tasks';
    location.hash = 'site-' + n.site;
    render();
  },
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const f = A[el.dataset.act];
  if (f) f(el, e);
});
document.addEventListener('change', (e) => {
  const el = e.target,
    a = el.dataset.act;
  if (!a) return;
  if (a === 'chk') return A.chk(el);
  if (a === 'fsel') {
    fSite[el.dataset.k] = el.value;
    return render();
  }
  if (a === 'wf') {
    wiz.d[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
    return;
  }
  const s = S(location.hash.slice(6));
  if (!s || !s.plan) return;
  const i = s.plan.items[+el.dataset.x];
  if (a === 'qty') {
    const v = el.value === '' ? null : +el.value;
    if (v != null && (v < 0 || !Number.isInteger(v))) {
      toast('الكمية عدد صحيح غير سالب (BR01)', 1);
      el.value = i.qty ?? '';
      return;
    }
    if (i.orig != null && v !== i.orig && v != null) {
      ask(
        `سبب تعديل كمية «${i.name}»`,
        [
          { type: 'info', html: `من ${i.orig} إلى ${v}` },
          { l: 'السبب (إلزامي، FR07)', req: true },
        ],
        'حفظ',
        (r) => {
          i.qty = v;
          i.reason = r[1];
          log(s, `عدّلت كمية «${i.name}» من ${i.orig} إلى ${v}: ${r[1]}`);
          commit('حُفظ التعديل');
        },
      );
      el.value = i.qty ?? '';
      return;
    }
    i.qty = v;
    if (i.survey && v != null) {
      i.survey = false;
      i.why = 'حُددت بعد المعاينة = ' + v;
      i.orig = v;
      log(s, `حددت كمية «${i.name}» بعد المعاينة: ${v}`);
    }
    if (i.pending && v != null) {
      i.pending = false;
      i.orig = v;
    }
    commit();
  }
  if (a === 'ass') {
    i.ass = el.value;
    commit();
  }
  if (a === 'due') {
    i.due = el.value;
    if (i.due > s.op) toast('تنبيه: الموعد بعد تاريخ التشغيل (BR13)', 1);
    commit();
  }
});
$('userSel').onchange = (e) => {
  me = e.target.value;
  save();
  wiz = null;
  const r = route();
  if (!navItems().some((n) => n[0] === r) && !r.startsWith('site-')) location.hash = 'dash';
  render();
  toast('أنت الآن: ' + ME().name + ' — ' + ME().rl);
};
$('bellBtn').onclick = () => {
  const ns = DB.notifs
    .map((n, i) => ({ ...n, i }))
    .filter((n) => n.to === me)
    .reverse();
  $('layer').innerHTML =
    `<div class="scrim" data-act="dlgx" style="display:block"><aside class="panel"><div class="row"><h2 style="margin:0">الإشعارات</h2><span class="sp"></span><button class="btn sm" data-act="dlgc">إغلاق</button></div>
  ${ns.length ? ns.map((n) => `<button data-act="notifOpen" data-i="${n.i}" style="display:block;width:100%;text-align:start;background:${n.read ? 'none' : 'var(--bg2)'};border:0;border-bottom:1px solid var(--line);padding:12px;cursor:pointer;min-height:44px"><b style="font-weight:${n.read ? 400 : 700}">${esc(n.txt)}</b><span class="why">${fts(n.t)}</span></button>`).join('') : '<p class="empty">لا توجد إشعارات</p>'}</aside></div>`;
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeL();
});
addEventListener('hashchange', () => {
  closeL();
  render();
  scrollTo(0, 0);
});
