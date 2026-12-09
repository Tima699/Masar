/* =========================================================
   Views
   Screen renderers: vDash, vSite, vPlan, vSiteTasks, vTasks, vReady, vLog, vApprovals, vAudit, vNew.
   ========================================================= */

/* ---------- Sites dashboard (SC02) ---------- */
function vDash() {
  const act = DB.sites.filter((s) => !s.susp);
  const late = act.filter(lateSite).length,
    aw = act.filter((s) => siteStatus(s) === 'await' || (s.plan && s.plan.status === 'review')).length;
  const cb = act.reduce((a, s) => a + blockers(s).filter((t) => t.crit).length, 0),
    ct = act.reduce((a, s) => a + critOpen(s).length, 0);
  const rows = act.filter(
    (s) => (!fSite.st || siteStatus(s) === fSite.st) && (!fSite.city || s.city === fSite.city),
  );
  return `<h1>${late ? `${late} موقع تجاوز تاريخ التشغيل بدون اعتماد جاهزية` : 'لوحة المواقع'}</h1>
  <p class="sub">مرحباً ${esc(ME().name)} — أنت تشوفين النظام بصلاحيات «${esc(ME().rl)}». غيّري الحساب من فوق لتجربة دور ثاني.</p>
  <div class="kpis">
   <button class="kpi" data-act="fst" data-v=""><span>المواقع الفعالة</span><b class="num">${act.length}</b><em>غير موقوفة أو مؤرشفة</em></button>
   <button class="kpi" data-act="fst" data-v="prep"><span>مواقع متأخرة</span><b class="num" style="color:${late ? 'var(--red)' : 'inherit'}">${late}</b><em>مضى تاريخ تشغيلها بلا اعتماد</em></button>
   <button class="kpi" data-act="fst" data-v="plan"><span>بانتظار اعتماد</span><b class="num">${aw}</b><em>خطط أو جاهزية</em></button>
   <button class="kpi" data-act="fst" data-v="prep"><span>العوائق الحرجة</span><b class="num" style="color:${ct ? 'var(--red)' : 'inherit'}">${ct}</b><em>${ct} مهمة حرجة غير مقبولة · ${cb} عائق مسجل</em></button>
  </div>
  <div class="card"><div class="row"><h2 style="margin:0">المواقع</h2><span class="sp"></span>
   <div class="tools" style="margin:0"><select data-act="fsel" data-k="st" aria-label="الحالة"><option value="">كل الحالات</option>${SITE_ST.map((x) => `<option value="${x[0]}" ${fSite.st === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>
   <select data-act="fsel" data-k="city" aria-label="المدينة"><option value="">كل المدن</option>${CITIES.map((c) => `<option ${fSite.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
   <button class="btn" data-act="csv">نسخ CSV</button></div></div>
   <table class="stack" style="margin-top:10px"><thead><tr><th>الكود</th><th>الموقع</th><th>المدينة</th><th>تاريخ التشغيل</th><th>الحالة</th><th>الاكتمال</th><th>عوائق حرجة</th></tr></thead><tbody>
   ${
     rows.length
       ? rows
           .map((s) => {
             const st = siteStatus(s),
               c = completion(s),
               co = critOpen(s).length;
             return `<tr class="click" data-act="open" data-id="${s.id}"><td class="num">${esc(s.code)}</td><td>${esc(s.name)}</td><td>${esc(s.city)}</td><td class="${lateSite(s) ? 'late' : ''}" style="white-space:nowrap">${fdate(s.op)}</td><td>${suspended(s) ? tag('اعتماد معلّق', SITE_C.susp) : tag(SITE_ST.find((x) => x[0] === st)[1], SITE_C[st])}</td><td>${c.p == null ? '<span class="sub">—</span>' : `<div class="row" style="gap:8px;flex-wrap:nowrap"><div class="prog" style="flex:1"><i style="width:${c.p}%"></i></div><span class="num" style="font-size:14px">${c.p.toFixed(1)}%</span></div>`}</td><td>${co ? `<span class="late">${co}</span>` : '0'}</td></tr>`;
           })
           .join('')
       : '<tr><td colspan="7" class="empty">لا توجد مواقع بهذه المرشحات</td></tr>'
   }
   </tbody></table>
   <p class="sub" style="font-size:13px;margin-top:10px">آخر تحديث: ${fts(Date.now())} بتوقيت الرياض · الاكتمال = البنود الإلزامية المقبولة ÷ البنود الإلزامية واجبة التطبيق (BR06)</p>
  </div>`;
}

/* ---------- Site details (SC05) ---------- */
function metro(s) {
  const st = siteStatus(s),
    i = SITE_ST.findIndex((x) => x[0] === st);
  return `<div class="metro"><div class="fill" style="width:${(i / 4) * 80}%"></div>${SITE_ST.map((x, k) => `<div class="stn ${k < i ? 'on' : ''} ${k === i ? 'cur' : ''} ${st === 'ready' && k === 4 ? 'done' : ''}"><i></i>${x[1]}</div>`).join('')}</div>`;
}
function vSite(s) {
  if (!s) return `<div class="empty">الموقع غير موجود أو خارج صلاحيتك</div>`;
  const st = siteStatus(s),
    c = completion(s),
    co = critOpen(s);
  const susp = suspended(s);
  return `<a href="#dash" class="sub" style="text-decoration:none">→ كل المواقع</a>
  <div class="row" style="margin-top:8px"><h1 style="margin:0">${esc(s.name)}</h1></div>
  <p class="sub"><span class="num">${esc(s.code)}</span> · ${esc(s.city)} · مرجع المشروع ${esc(s.proj) || '—'} · المنسقة ${esc(U(s.coord).name)} · تاريخ التشغيل <b class="${lateSite(s) ? 'late' : ''}">${fdate(s.op)}</b></p>
  ${metro(s)}
  ${susp ? `<div class="warn err"><b>اعتماد الجاهزية معلّق:</b> أُعيد فتح بند حرج بعد الاعتماد، ولا يصدر تقرير جاهزية ساري حتى المعالجة وإعادة الاعتماد.</div>` : ''}
  ${st === 'ready' ? `<div class="warn okb">جاهزية تقنية المعلومات معتمدة من ${esc(U(s.ready.by).name)} في ${fts(s.ready.at)} — الإصدار ${s.ready.ver}. <span class="hint">(جاهزية IT فقط، وليست تصريح بدء تشغيل المشروع)</span></div>` : ''}
  <div class="big">
   <div><span class="sub">اكتمال التجهيز</span><b class="num">${c.p == null ? '—' : c.p.toFixed(1) + '%'}</b><span class="hint">${c.n ? `${c.a} من ${c.n} بند إلزامي مقبول` : 'غير قابل للتقييم بعد'}</span></div>
   <div><span class="sub">حالة الجاهزية</span><b class="num" style="font-size:24px;line-height:1.6;color:${st === 'ready' ? 'var(--grn)' : co.length ? 'var(--red)' : 'inherit'}">${st === 'ready' ? 'معتمدة' : co.length ? 'غير جاهز' : '—'}</b><span class="hint">${co.length ? `${co.length} بند حرج مفتوح — النسبة العالية لا تعني جاهزية` : 'منفصلة عن النسبة (BR08)'}</span></div>
   <div><span class="sub">الخطة</span><b class="num" style="font-size:24px;line-height:1.6">${s.plan ? `الإصدار ${s.plan.ver}` : 'لا توجد'}</b><span class="hint">${s.plan ? tag(PLAN_ST[s.plan.status][0], PLAN_ST[s.plan.status][1]) : 'ولّدي الخطة من تبويب الاحتياجات'}</span></div>
  </div>
  <div class="tabs">${[
    ['tasks', 'المهام'],
    ['plan', 'الاحتياجات والخطة'],
    ['ready', 'الجاهزية'],
    ['log', 'تاريخ القرارات'],
  ]
    .map(
      (t) => `<button data-act="tab" data-v="${t[0]}" class="${tab === t[0] ? 'on' : ''}">${t[1]}</button>`,
    )
    .join('')}</div>
  <div class="card" style="border-top-left-radius:0;border-top-right-radius:0;margin-top:0">${tab === 'plan' ? vPlan(s) : tab === 'ready' ? vReady(s) : tab === 'log' ? vLog(s) : vSiteTasks(s)}</div>`;
}

/* ---------- Plan (SC04) ---------- */
function vPlan(s) {
  const r = role(),
    canEdit = r === 'coord' && s.plan && s.plan.status === 'draft',
    n = s.needs;
  const needsBox = `<h3>احتياجات الموقع</h3><div class="row" style="gap:18px;font-size:15px">
   <span>إجمالي العاملين: <b class="num">${n.staff === '' ? '؟' : n.staff}</b></span><span>مستخدمو الأجهزة: <b class="num">${n.dev === '' ? '؟' : n.dev}</b></span><span>أجهزة متاحة: <b class="num">${n.avail === '' ? '؟' : n.avail}</b></span><span>مستخدمو الطباعة: <b class="num">${n.print === '' ? '؟' : n.print}</b></span><span>يحتاج اتصال: <b>${n.conn ? 'نعم' : 'لا'}</b></span>
   ${r === 'coord' && (!s.plan || s.plan.status === 'draft') ? `<button class="btn sm" data-act="editNeeds" data-id="${s.id}">تعديل الاحتياجات</button>` : ''}</div>`;
  if (!s.plan)
    return (
      needsBox +
      `<div class="warn">القالب المعتمد: <b>${TPL.name}</b> — الإصدار ${TPL.ver}، اعتُمد ${fdate(TPL.date)} (FR04).</div>${r === 'coord' ? `<button class="btn pri" data-act="gen" data-id="${s.id}">توليد الاحتياجات</button>` : '<p class="sub">بانتظار المنسقة لتوليد الخطة.</p>'}`
    );
  const p = s.plan,
    pend = p.items.filter((i) => (i.survey || i.pending) && !i.excluded);
  const head = `<div class="row"><h3 style="margin:0">خطة الاحتياجات — الإصدار ${p.ver} ${tag(PLAN_ST[p.status][0], PLAN_ST[p.status][1])}</h3><span class="sp"></span><span class="hint">${TPL.name} v${TPL.ver}</span></div>`;
  const users = USERS.filter((u) => u.role === 'exec');
  const rows = p.items
    .map((i, x) => {
      const changed = i.orig != null && i.qty !== i.orig;
      return `<tr style="${i.excluded ? 'opacity:.55' : ''}"><td><b>${esc(i.name)}</b> <span class="hint num">${i.k}</span><span class="why">${esc(i.why)}</span>
      ${i.crit ? tag('حرج', 'var(--red)') : ''} ${(i.survey || i.pending) && !i.excluded ? tag(i.survey ? 'تحتاج معاينة' : 'قيمة ناقصة', 'var(--amb)') : ''} ${i.excluded ? tag('مستبعد: ' + esc(i.reason), 'var(--mut)') : ''}</td>
     <td>${canEdit && !i.excluded ? `<input class="qty num" type="number" min="0" step="1" value="${i.qty ?? ''}" data-act="qty" data-x="${x}" aria-label="الكمية">` : `<b class="num">${i.qty ?? '—'}</b>`}${changed ? `<span class="why">الأصلية ${i.orig} · السبب: ${esc(i.reason) || '<span class="ferr">مطلوب</span>'}</span>` : ''}</td>
     <td>${canEdit && !i.excluded ? `<select class="in" data-act="ass" data-x="${x}" aria-label="المسؤول"><option value="">— اختاري —</option>${users.map((u) => `<option value="${u.id}" ${i.ass === u.id ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>` : esc(U(i.ass).name)}</td>
     <td>${canEdit && !i.excluded ? `<input class="in" type="date" value="${i.due}" data-act="due" data-x="${x}" aria-label="الموعد">` : `<span style="white-space:nowrap">${fdate(i.due)}</span>`}${i.due && i.due > s.op ? '<span class="why" style="color:var(--amb)">بعد تاريخ التشغيل!</span>' : ''}</td>
     <td>${canEdit ? (i.excluded ? `<button class="btn sm" data-act="incl" data-x="${x}">إرجاع</button>` : `<button class="btn sm" data-act="excl" data-x="${x}">استبعاد</button>`) : ''}</td></tr>`;
    })
    .join('');
  let acts = '';
  if (p.status === 'draft' && r === 'coord') {
    const iss = planIssues(s);
    acts = `${iss.length ? `<div class="warn err"><b>قبل الإرسال للمراجعة:</b><br>${iss.map(esc).join('<br>')}</div>` : '<div class="warn okb">الخطة مكتملة وجاهزة للإرسال.</div>'}
    <div class="row"><button class="btn pri" data-act="submit" data-id="${s.id}" ${iss.length ? 'disabled' : ''}>إرسال للمراجعة</button><button class="btn" data-act="regen" data-id="${s.id}">إعادة التوليد</button></div>`;
  } else if (p.status === 'review') {
    acts =
      r === 'rev'
        ? `<div class="row"><button class="btn ok" data-act="approvePlan" data-id="${s.id}">اعتماد الخطة وإنشاء المهام</button><button class="btn bad" data-act="returnPlan" data-id="${s.id}">إعادة بملاحظات</button></div>`
        : r === 'coord'
          ? `<div class="row"><span class="sub">بانتظار مراجع خطة IT.</span><button class="btn" data-act="withdraw" data-id="${s.id}">سحب الطلب</button></div>`
          : '<p class="sub">الخطة قيد المراجعة.</p>';
  } else if (p.status === 'approved')
    acts = `<p class="sub" style="font-size:14px">اعتمدها ${esc(U(p.revBy).name)}. أي تغيير بعد الاعتماد يكون بطلب تعديل وإصدار جديد (FR12).</p>${r === 'coord' ? `<button class="btn" data-act="changeReq" data-id="${s.id}">طلب تعديل الخطة</button>` : ''}`;
  return (
    needsBox +
    `<hr style="border:0;border-top:1px solid var(--line);margin:16px 0">` +
    head +
    (p.note ? `<div class="warn">ملاحظات المراجع: ${esc(p.note)}</div>` : '') +
    (pend.length && p.status === 'draft'
      ? `<div class="warn">${pend.length} بند معلّق: حددي الكمية بعد المعاينة أو استبعديه بسبب (FR08).</div>`
      : '') +
    `<div class="scroll"><table class="stack" style="margin:10px 0"><thead><tr><th>البند وتفسير الحساب</th><th>الكمية</th><th>المسؤول</th><th>الموعد</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` +
    acts
  );
}
function planIssues(s) {
  const iss = [];
  s.plan.items
    .filter((i) => !i.excluded)
    .forEach((i) => {
      if (i.qty == null || i.qty === '') iss.push(`«${i.name}»: حددي الكمية أو استبعديه`);
      else if (i.orig != null && i.qty !== i.orig && !i.reason)
        iss.push(`«${i.name}»: سبب تعديل الكمية مطلوب`);
      if (!i.ass || !i.due) iss.push(`«${i.name}»: المسؤول والموعد مطلوبين (FR13)`);
    });
  return iss;
}

/* ---------- Tasks ---------- */
function taskRow(s, t, showSite) {
  const r = role(),
    mine = t.ass === me;
  let a = '';
  if (r === 'exec' && mine) {
    if (t.status === 'todo')
      a = `<button class="btn sm pri" data-act="tStart" data-s="${s.id}" data-t="${t.id}">ابدأ</button>`;
    if (t.status === 'prog')
      a = `<button class="btn sm ok" data-act="tDone" data-s="${s.id}" data-t="${t.id}">إبلاغ بالإنجاز</button> <button class="btn sm bad" data-act="tBlock" data-s="${s.id}" data-t="${t.id}">تسجيل عائق</button>`;
    if (t.status === 'blocked')
      a = `<button class="btn sm" data-act="tUnblock" data-s="${s.id}" data-t="${t.id}">رُفع العائق</button>`;
  }
  if (r === 'rev') {
    if (t.status === 'wait')
      a = `<button class="btn sm ok" data-act="tAcc" data-s="${s.id}" data-t="${t.id}">قبول</button> <button class="btn sm bad" data-act="tRet" data-s="${s.id}" data-t="${t.id}">إعادة</button>`;
    if (t.status === 'acc')
      a = `<button class="btn sm" data-act="tReopen" data-s="${s.id}" data-t="${t.id}">إعادة فتح</button>`;
  }
  return `<tr><td>${showSite ? `<span class="hint num">${esc(s.code)}</span><br>` : ''}<b>${esc(t.name)}</b> ${t.crit ? tag('حرج', 'var(--red)') : ''}${t.block && t.status === 'blocked' ? `<span class="why" style="color:var(--red)">العائق: ${esc(t.block.reason)} · متابعة ${esc(U(t.block.owner).name)} · تحديث ${fdate(t.block.next)}</span>` : ''}${t.evidence ? `<span class="why">📎 ${esc(t.evidence)}</span>` : ''}${t.note ? `<span class="why">ملاحظة: ${esc(t.note)}</span>` : ''}</td>
   <td class="num">${t.qty}</td><td>${esc(U(t.ass).name)}</td><td style="white-space:nowrap" class="${isLateT(t) ? 'late' : ''}">${fdate(t.due)}${isLateT(t) ? '<span class="why late">متأخرة</span>' : ''}</td><td>${tag(...TASK_ST[t.status])}</td><td><div class="row" style="gap:6px">${a}</div></td></tr>`;
}
const taskTable = (rows) =>
  `<div class="scroll"><table class="stack"><thead><tr><th>المهمة</th><th>الكمية</th><th>المنفذ</th><th>الموعد</th><th>الحالة</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty">لا توجد مهام</td></tr>'}</tbody></table></div>`;
function vSiteTasks(s) {
  if (!s.tasks.length)
    return `<p class="empty">لا توجد مهام بعد. المهام تُنشأ تلقائياً عند اعتماد الخطة (FR11).</p>`;
  const c = completion(s);
  return (
    `<div class="row"><h3 style="margin:0">مهام التنفيذ</h3><span class="sp"></span><span class="hint">الإبلاغ بالإنجاز لا يرفع النسبة — القبول فقط (AT07)</span></div>` +
    taskTable(s.tasks.map((t) => taskRow(s, t)).join(''))
  );
}
function vTasks() {
  const r = role(),
    rows = [];
  DB.sites.forEach((s) =>
    (s.tasks || []).forEach((t) => {
      if (r === 'exec' ? t.ass === me && t.status !== 'cancel' : t.status === 'wait')
        rows.push(taskRow(s, t, true));
    }),
  );
  return `<h1>${r === 'exec' ? 'مهامي' : 'مهام بانتظار قبولك'}</h1><p class="sub">${r === 'exec' ? 'تشوف فقط المهام المسندة لك داخل المواقع المخولة (FR14).' : 'راجع الدليل ثم اقبل أو أعد المهمة بملاحظة إلزامية.'}</p><div class="card">${taskTable(rows.join(''))}</div>`;
}

/* ---------- Readiness (SC07) ---------- */
function vReady(s) {
  const r = role(),
    st = siteStatus(s),
    rc = readyChecks(s),
    ok = rc.every((x) => x[1]);
  let a = '';
  if (r === 'coord' && st === 'prep')
    a = `<button class="btn pri" data-act="reqReady" data-id="${s.id}" ${ok ? '' : 'disabled'}>طلب اعتماد الجاهزية</button>${ok ? '' : '<p class="hint">يُفعّل الزر عند استيفاء كل الشروط (FR19).</p>'}`;
  if (r === 'appr' && st === 'await')
    a = `<div class="row"><button class="btn ok" data-act="apprReady" data-id="${s.id}">اعتماد جاهزية IT</button><button class="btn bad" data-act="rejReady" data-id="${s.id}">رفض وإرجاع</button></div>`;
  if (st === 'await' && r !== 'appr') a = '<p class="sub">الطلب عند معتمد الجاهزية.</p>';
  return `<h3>شروط الجاهزية (BR08)</h3>${rc.map((x) => `<div class="warn ${x[1] ? 'okb' : 'err'}">${x[1] ? '✓' : '✗'} ${esc(x[0])}</div>`).join('')}
  <h3 style="margin-top:18px">فحوص التشغيل</h3>${s.checks.map((c, i) => `<label class="row" style="min-height:44px;gap:10px"><input type="checkbox" ${c.ok ? 'checked' : ''} ${r === 'coord' && st !== 'ready' ? '' : 'disabled'} data-act="chk" data-id="${s.id}" data-i="${i}" style="width:20px;height:20px">${esc(c.n)} ${c.ok ? tag('ناجح', 'var(--grn)') : tag('لم يُختبر', 'var(--mut)')}</label>`).join('')}
  <div style="margin-top:14px">${a}</div>
  <p class="hint" style="margin-top:14px">لا يوجد زر تجاوز للعوائق الحرجة. أي تغيير في النطاق يمر بطلب تعديل معتمد ثم تُعاد الجاهزية (UC04).</p>`;
}
function vLog(s) {
  return `<div class="log">${[...s.log]
    .reverse()
    .map((l) => `<p><small>${esc(U(l.by).name)} · ${fts(l.t)}</small>${esc(l.txt)}</p>`)
    .join('')}</div>`;
}
function vApprovals() {
  const r = role();
  const list = DB.sites.filter((s) =>
    r === 'rev' ? s.plan && s.plan.status === 'review' : siteStatus(s) === 'await',
  );
  return `<h1>طلبات الاعتماد</h1><p class="sub">${r === 'rev' ? 'خطط مرسلة لمراجعتك.' : 'مواقع طلبت اعتماد جاهزية IT.'}</p><div class="card">${list.length ? list.map((s) => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)"><span class="num">${esc(s.code)}</span><b>${esc(s.name)}</b><span class="sp"></span><button class="btn pri sm" data-act="openTab" data-id="${s.id}" data-v="${r === 'rev' ? 'plan' : 'ready'}">فتح الطلب</button></div>`).join('') : '<p class="empty">ما فيه طلبات بانتظارك</p>'}</div>`;
}
function vAudit() {
  const all = DB.sites.flatMap((s) => s.log.map((l) => ({ ...l, code: s.code }))).sort((a, b) => b.t - a.t);
  return `<h1>سجل التدقيق</h1><p class="sub">كل الاعتمادات وتعديل الكميات وإعادة فتح المهام مسجلة بالفاعل والوقت (OBJ04).</p><div class="card"><table class="stack"><thead><tr><th>الوقت</th><th>الموقع</th><th>المستخدم</th><th>الحدث</th></tr></thead><tbody>${all.map((l) => `<tr><td style="white-space:nowrap">${fts(l.t)}</td><td class="num">${esc(l.code)}</td><td>${esc(U(l.by).name)}</td><td>${esc(l.txt)}</td></tr>`).join('')}</tbody></table>
  <div class="row" style="margin-top:14px"><button class="btn bad" data-act="reset">إعادة البيانات التجريبية</button></div></div>`;
}

/* ---------- New site wizard (SC03) ---------- */
function vNew() {
  if (role() !== 'coord')
    return `<div class="empty">إنشاء المواقع للمنسق فقط. غيّري الحساب إلى «هند — منسقة التجهيز».</div>`;
  wiz = wiz || {
    step: 1,
    d: {
      code: 'MSR-' + String(DB.sites.length + 1).padStart(3, '0'),
      name: '',
      proj: '',
      city: 'الرياض',
      op: plus(30),
      staff: '',
      dev: '',
      avail: '',
      print: '',
      conn: true,
    },
    err: {},
  };
  const d = wiz.d,
    e = wiz.err,
    f = (k, l, t = 'text', h = '') =>
      `<label>${l}<input data-act="wf" data-k="${k}" type="${t}" value="${esc(d[k])}" ${t === 'number' ? 'min="0" step="1" inputmode="numeric"' : ''}>${h ? `<span class="hint">${h}</span>` : ''}${e[k] ? `<span class="ferr">${e[k]}</span>` : ''}</label>`;
  let body = '';
  if (wiz.step === 1)
    body = `<div class="fgrid">${f('code', 'كود الموقع', 'text', 'فريد، حتى 30 حرف')}${f('name', 'اسم الموقع')}${f('proj', 'مرجع المشروع', 'text', 'اختياري في المسودة')}<label>المدينة<select data-act="wf" data-k="city">${CITIES.map((c) => `<option ${d.city === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>${f('op', 'تاريخ التشغيل المستهدف', 'date')}</div>`;
  if (wiz.step === 2)
    body = `<div class="fgrid">${f('staff', 'إجمالي العاملين في الموقع', 'number')}${f('dev', 'مستخدمو أجهزة العمل', 'number', 'لا يتجاوز إجمالي العاملين')}${f('avail', 'أجهزة متاحة صالحة للموقع', 'number', 'تُخصم من الاحتياج — ليست حجز مخزون')}${f('print', 'مستخدمو الطباعة', 'number', 'اتركيه فاضي إذا غير معروف')}<label class="row" style="gap:10px;min-height:46px"><input type="checkbox" data-act="wf" data-k="conn" ${d.conn ? 'checked' : ''} style="width:20px;height:20px">التشغيل يحتاج اتصال إنترنت</label></div><p class="hint">القيمة غير المعروفة ما تُعتبر صفر — البند يبقى معلّق حتى تكتمل (BR05).</p>`;
  if (wiz.step === 3) {
    const it = generate(nn(d));
    body = `<div class="warn">القالب: <b>${TPL.name}</b> — الإصدار ${TPL.ver} · اعتُمد ${fdate(TPL.date)}</div><h3>معاينة الاحتياجات المتوقعة</h3>${it.map((i) => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${esc(i.name)}</b>: <span class="num">${i.qty ?? 'معلّق'}</span><span class="why">${esc(i.why)}</span></div>`).join('')}`;
  }
  return `<div class="wiz"><h1>موقع جديد</h1><p class="sub">ثلاث خطوات، وتقدرين تحفظين مسودة في أي وقت (FR02).</p>
  <div class="steps">${['بيانات الموقع', 'المستخدمون والاحتياجات', 'القالب والتوليد'].map((s, i) => `<span class="${wiz.step > i ? 'on' : ''}">${i + 1}. ${s}</span>`).join('')}</div>
  ${body}<div class="row" style="margin-top:20px">${wiz.step > 1 ? '<button class="btn" data-act="wb">السابق</button>' : ''}<button class="btn" data-act="wsave">حفظ كمسودة</button><span class="sp"></span>${wiz.step < 3 ? '<button class="btn pri" data-act="wn">التالي</button>' : '<button class="btn pri" data-act="wgen">إنشاء الموقع وتوليد الخطة</button>'}</div></div>`;
}
const nn = (d) => ({
  staff: d.staff === '' ? '' : +d.staff,
  dev: d.dev === '' ? '' : +d.dev,
  avail: d.avail === '' ? '' : +d.avail,
  print: d.print === '' ? '' : +d.print,
  conn: !!d.conn,
});
function wValidate(full) {
  const d = wiz.d,
    e = {};
  if (!d.code.trim()) e.code = 'الكود مطلوب';
  else if (d.code.length > 30) e.code = 'حتى 30 حرف';
  else if (DB.sites.some((s) => s.code.toLowerCase() === d.code.trim().toLowerCase()))
    e.code = 'الكود مستخدم — لازم يكون فريد (AT01)';
  if (!d.name.trim()) e.name = 'الاسم مطلوب';
  if (!d.op) e.op = 'تاريخ التشغيل مطلوب';
  else if (d.op < today()) e.op = 'التاريخ في الماضي';
  if (full && wiz.step >= 2) {
    ['staff', 'dev'].forEach((k) => {
      if (d[k] === '') e[k] = 'مطلوب';
    });
    ['staff', 'dev', 'avail', 'print'].forEach((k) => {
      if (d[k] !== '' && (+d[k] < 0 || !Number.isInteger(+d[k]))) e[k] = 'عدد صحيح غير سالب';
    });
    if (d.dev !== '' && d.staff !== '' && +d.dev > +d.staff) e.dev = 'أكثر من إجمالي العاملين (FR03)';
  }
  wiz.err = e;
  return !Object.keys(e).length;
}
function createSite(withPlan) {
  const d = wiz.d,
    s = {
      id: 's' + Date.now(),
      code: d.code.trim(),
      name: d.name.trim(),
      proj: d.proj.trim(),
      city: d.city,
      op: d.op,
      coord: me,
      susp: false,
      needs: nn(d),
      checks: CHECKS.map((n) => ({ n, ok: false })),
      ready: null,
      plan: null,
      tasks: [],
      log: [],
    };
  log(s, 'أنشأت الموقع');
  if (withPlan) {
    s.plan = { ver: 1, status: 'draft', items: generate(s.needs), by: me, note: '' };
    log(s, `ولّدت الخطة من ${TPL.name} v${TPL.ver}`);
  }
  DB.sites.unshift(s);
  wiz = null;
  save();
  tab = 'plan';
  location.hash = 'site-' + s.id;
  toast(withPlan ? 'تم إنشاء الموقع وتوليد الخطة — راجعي البنود' : 'تم حفظ المسودة');
}
