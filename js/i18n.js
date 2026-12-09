/* =========================================================
   i18n
   Arabic/English switching (RTL/LTR) via a dictionary-based translator, plus light/dark theme control.
   ========================================================= */

{
  /* ---------- Translation ---------- */
  const DATA = {
    هند: 'Hind',
    عمر: 'Omar',
    يوسف: 'Yousef',
    دانة: 'Dana',
    'م. سلطان': 'Eng. Sultan',
    'قارئ الإدارة': 'Management viewer',
    'منسقة التجهيز': 'Site coordinator',
    'مراجع خطة IT': 'IT plan reviewer',
    'منفذة مهام': 'Task executor',
    'منفذ مهام': 'Task executor',
    'معتمد الجاهزية': 'Readiness approver',
    'قراءة فقط': 'Read only',
    'مكتب موقع مشروع حي النرجس': 'Al-Narjis project site office',
    'مستودع مشروع الخرج': 'Al-Kharj project warehouse',
    'مكتب مشروع شمال جدة': 'North Jeddah project office',
    'موقع مشروع الدمام البحري': 'Dammam Marine project site',
    'مكة المكرمة': 'Makkah',
    الرياض: 'Riyadh',
    جدة: 'Jeddah',
    الدمام: 'Dammam',
    الخرج: 'Al-Kharj',
    'لابتوب لمستخدمي أجهزة العمل': 'Laptops for device users',
    'طابعة شبكية': 'Network printer',
    'خط إنترنت أساسي': 'Primary internet line',
    'معدات الشبكة (سويتش ونقاط وصول)': 'Network equipment (switch & access points)',
    'حسابات المستخدمين والبريد': 'User & email accounts',
    'تهيئة الأجهزة وبرنامج الحماية': 'Device setup & endpoint protection',
    'اختبار الاتصال بالإنترنت': 'Internet connectivity test',
    'اختبار الدخول على الأنظمة والبريد': 'Systems & email sign-in test',
    'اختبار الطباعة': 'Printing test',
    'قالب مكتب موقع مشروع': 'Project site office template',
  };
  const escR = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const TOK = new RegExp(
    '«[^»]*»|' +
      Object.keys(DATA)
        .sort((a, b) => b.length - a.length)
        .map(escR)
        .join('|') +
      '|[A-Z]{2,4}-\\d{3,4}|\\d[\\d.,/:%]*',
    'g',
  );
  const AR = /[؀-ۿ]/;
  function normT(s) {
    const toks = [];
    const k = s
      .replace(/\s+/g, ' ')
      .trim()
      .replace(TOK, (m) => {
        toks.push(m);
        return '{' + String.fromCharCode(65 + toks.length - 1) + '}';
      });
    return { k, toks };
  }
  function trTok(m) {
    if (m[0] === '«') return '“' + tr(m.slice(1, -1)) + '”';
    return DATA[m] || m;
  }
  function tr(s) {
    if (!s || !AR.test(s)) return s;
    const lead = s.match(/^\s*/)[0],
      trail = s.match(/\s*$/)[0];
    const { k, toks } = normT(s);
    let out = AR.test(k) ? EN[k] : k;
    if (out == null) {
      for (const [re, rep] of PAT) {
        if (re.test(k)) {
          out = k.replace(re, rep);
          break;
        }
      }
    }
    if (out == null) return s;
    out = out.replace(/\{([A-Z])\}/g, (m, c) => {
      const t = toks[c.charCodeAt(0) - 65];
      return t == null ? m : trTok(t);
    });
    return lead + out + trail;
  }
  window.__tr = tr;
  window.__normT = normT;
  const EN = (window.__EN = {});
  const PAT = (window.__PAT = []);
  let LANG = 'ar';
  try {
    LANG = localStorage.getItem('masar-lang') || 'ar';
  } catch (e) {}
  window.APP_LANG = () => LANG;
  const orig = new WeakMap(),
    attrOrig = new WeakMap(),
    touched = new Set();
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  function walk(root) {
    if (LANG !== 'en') return;
    if (root.nodeType === 3) {
      doText(root);
      return;
    }
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) =>
        n.nodeType === 1 && (n.tagName === 'SCRIPT' || n.tagName === 'STYLE')
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT,
    });
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else doAttrs(n);
    }
  }
  function doText(n) {
    const v = n.nodeValue;
    if (!AR.test(v)) return;
    const t = tr(v);
    if (t !== v) {
      if (!orig.has(n)) orig.set(n, v);
      touched.add(n);
      n.nodeValue = t;
    }
  }
  function doAttrs(el) {
    ATTRS.forEach((a) => {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && AR.test(v)) {
        const t = tr(v);
        if (t !== v) {
          const o = attrOrig.get(el) || {};
          if (!(a in o)) o[a] = v;
          attrOrig.set(el, o);
          touched.add(el);
          el.setAttribute(a, t);
        }
      }
    });
  }
  const mo = new MutationObserver((ms) => {
    if (LANG !== 'en') return;
    ms.forEach((m) => {
      if (m.type === 'characterData') doText(m.target);
      else m.addedNodes.forEach(walk);
    });
  });
  function applyDir() {
    const ar = LANG === 'ar';
    document.documentElement.lang = LANG;
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.title = ar ? 'مسار — نموذج أولي' : 'Masar — prototype';
    const b = document.getElementById('langBtn');
    if (b) b.textContent = ar ? 'EN' : 'عربي';
  }
  window.setLang = function (l) {
    LANG = l;
    try {
      localStorage.setItem('masar-lang', l);
    } catch (e) {}
    applyDir();
    if (l === 'en') {
      walk(document.body);
    } else {
      touched.forEach((n) => {
        if (!n.isConnected) return;
        if (n.nodeType === 3 && orig.has(n)) n.nodeValue = orig.get(n);
        else if (n.nodeType === 1) {
          const o = attrOrig.get(n) || {};
          for (const a in o) n.setAttribute(a, o[a]);
        }
      });
      touched.clear();
    }
    if (window.__rerender) window.__rerender();
  };
  /* ---------- Theme ---------- */
  let TH = '';
  try {
    TH = localStorage.getItem('masar-theme') || '';
  } catch (e) {}
  function applyTheme() {
    if (TH) document.documentElement.setAttribute('data-theme', TH);
    else document.documentElement.removeAttribute('data-theme');
    const dark = TH ? TH === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const b = document.getElementById('themeBtn');
    if (b) {
      b.textContent = dark ? '☀' : '☾';
      b.setAttribute('aria-label', dark ? 'الوضع الصباحي' : 'الوضع الليلي');
      b.title = b.getAttribute('aria-label');
      if (LANG === 'en') doAttrs(b);
    }
  }
  window.toggleTheme = function () {
    const dark = TH ? TH === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    TH = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('masar-theme', TH);
    } catch (e) {}
    applyTheme();
  };
  window.__i18nInit = function () {
    applyDir();
    applyTheme();
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    if (LANG === 'en') walk(document.body);
  };
}
