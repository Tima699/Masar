/* =========================================================
   Demo tour
   Guided walkthrough of the main workflow.
   ========================================================= */

/* ---------- Tour steps ---------- */
const TOUR = [
  {
    u: 'u1',
    h: 'dash',
    sel: 'h1',
    t: 'وش هو «مسار»؟',
    p: 'منصة لفريق تقنية المعلومات تجهّز المواقع الجديدة: من تسجيل الموقع، إلى حساب الأجهزة المطلوبة، إلى المهام، وتنتهي باعتماد إن الموقع جاهز تقنياً.',
    say: '«جاني فضول أشوف فكرة مسار لو صارت تطبيق كيف بتكون، فسويت نموذج تجريبي من الـBRD.»',
  },
  {
    u: 'u1',
    h: 'dash',
    sel: '.kpis',
    t: 'لوحة المواقع',
    p: 'أول ما يدخل المدير يشوف: كم موقع فعال، وكم متأخر، وكم ينتظر اعتماد، وكم عائق حرج. والأرقام قابلة للضغط.',
    say: '«اللوحة توري المدير وين المشكلة من أول نظرة.»',
  },
  {
    u: 'u1',
    h: 'new',
    sel: '.steps',
    t: 'إنشاء موقع جديد',
    p: 'المنسقة تعبّي بيانات الموقع على 3 خطوات: البيانات، ثم عدد الموظفين والأجهزة، ثم القالب. وتقدر تحفظ مسودة ناقصة وتكمل بعدين.',
    say: '«قسمتها خطوات عشان المستخدم ما يتوه.»',
  },
  {
    u: 'u1',
    h: 'site-s2',
    tab: 'plan',
    sel: '.why',
    t: 'النظام يحسب الأجهزة بنفسه',
    p: 'من عدد المستخدمين يحسب الكميات بقواعد الـBRD، ويكتب تحت كل بند كيف حسبها. مثلاً: 4 مستخدمين − جهاز متاح = 3 لابتوبات.',
    say: '«كل رقم يوضح من وين جا، عشان المراجع يثق فيه.»',
  },
  {
    u: 'u1',
    h: 'site-s2',
    tab: 'plan',
    sel: '[data-act=withdraw]',
    t: 'فصل الصلاحيات',
    p: 'هند (المنسقة) أرسلت الخطة، لكن ما تقدر تعتمدها بنفسها. لازم شخص ثاني يراجعها.',
    say: '«اللي يكتب الخطة ما يعتمدها، نفس اللي في الـBRD.»',
  },
  {
    u: 'u2',
    h: 'site-s2',
    tab: 'plan',
    sel: '[data-act=approvePlan]',
    t: 'المراجع يعتمد',
    p: 'بدّلنا لحساب عمر (المراجع). الحين يظهر له زر الاعتماد. لما يعتمد، النظام ينشئ مهمة لكل بند تلقائياً، ومرة وحدة بس حتى لو انضغط مرتين.',
    say: '«كل دور يشوف بس اللي يخصه.»',
  },
  {
    u: 'u1',
    h: 'site-s1',
    tab: 'tasks',
    sel: '.big',
    t: 'أهم فكرة في المشروع',
    p: 'موقع حي النرجس إنجازه 66.6%، لكن حالته «غير جاهز» لأن فيه بند حرج معطّل، وهو خط الإنترنت.',
    say: '«النسبة العالية ما تعني إن الموقع جاهز، إذا فيه بند حرج ما خلص.»',
  },
  {
    u: 'u1',
    h: 'site-s1',
    tab: 'ready',
    sel: '.card',
    t: 'شروط الجاهزية',
    p: 'قبل ما المنسقة تطلب الاعتماد، النظام يتحقق من 3 شروط: كل البنود الإلزامية مقبولة، وكل الفحوص ناجحة، وما فيه عائق حرج. والزر مقفل لين تتحقق كلها.',
    say: '«ما فيه زر تجاوز، لازم تنحل المشكلة فعلاً.»',
  },
  {
    u: 'u5',
    h: 'site-s3',
    tab: 'tasks',
    sel: '.metro',
    t: 'موقع جاهز ومعتمد',
    p: 'موقع جدة وصل آخر محطة: كل المهام مقبولة، واعتمده م. سلطان (معتمد الجاهزية). وخط المترو يوضح وين وصل كل موقع.',
    say: '«سميته مسار، فخليت الحالة مثل خط مترو.»',
  },
  {
    u: 'u1',
    h: 'audit',
    sel: 'table',
    t: 'سجل التدقيق',
    p: 'كل اعتماد وتعديل وإعادة فتح ينحفظ فيه: مين سوّاه ومتى. يعني أي قرار تقدر ترجع له.',
    say: '«هذا اللي يعطي الإدارة ثقة بالنظام.»',
  },
  {
    u: 'u1',
    h: 'dash',
    sel: '#userSel',
    t: 'جربها بنفسك',
    p: 'تقدر تبدل بين الحسابات من هنا وتجرب كل دور. البيانات صناعية، والنموذج تجريبي سويته عشان أفهم الفكرة قبل البرمجة الفعلية.',
    say: '«الخطوة الجاية أطبّق الفهم هذا في نسخة الفريق الحقيقية بـ Next.js.»',
  },
];
let ti = -1;
function tourShow() {
  document.querySelectorAll('.hl').forEach((e) => e.classList.remove('hl'));
  const host = document.getElementById('tourHost');
  if (ti < 0) {
    host.innerHTML = '';
    return;
  }
  const st = TOUR[ti];
  me = st.u;
  if (st.tab) tab = st.tab;
  wiz = null;
  if (location.hash.slice(1) !== st.h) history.replaceState(null, '', '#' + st.h);
  render();
  host.innerHTML = `<div class="tour" role="dialog" aria-label="جولة العرض"><h3>${ti + 1}. ${esc(st.t)}</h3><p>${esc(st.p)}</p>
   <div class="row"><button class="btn pri" id="tNext">${ti === TOUR.length - 1 ? 'إنهاء' : 'التالي'}</button>${ti ? '<button class="btn" id="tPrev">السابق</button>' : ''}<button class="btn" id="tEnd">إغلاق</button><span class="dots">${TOUR.map((_, k) => `<i class="${k === ti ? 'on' : ''}"></i>`).join('')}</span></div></div>`;
  document.getElementById('tNext').onclick = () => {
    ti = ti === TOUR.length - 1 ? -1 : ti + 1;
    tourShow();
  };
  const pv = document.getElementById('tPrev');
  if (pv)
    pv.onclick = () => {
      ti--;
      tourShow();
    };
  document.getElementById('tEnd').onclick = () => {
    ti = -1;
    tourShow();
  };
  setTimeout(() => {
    const el = document.querySelector('#app ' + st.sel) || document.querySelector(st.sel);
    if (el) {
      el.classList.add('hl');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 60);
}
