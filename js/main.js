/* =========================================================
   Bootstrap
   Header controls and app start-up.
   ========================================================= */

$('langBtn').onclick = () => setLang(APP_LANG() === 'ar' ? 'en' : 'ar');
$('themeBtn').onclick = () => toggleTheme();
window.__rerender = () => {
  if (ti >= 0) tourShow();
  else render();
};
$('tourBtn').onclick = () => {
  DB = seed();
  seq = DB.seq;
  save();
  ti = 0;
  tourShow();
};

__i18nInit();
render();
