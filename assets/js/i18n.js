// Language switch: shows the matching <… lang="xx" data-i18n> texts
// (see the inline <style> in _layouts/default.html) and translates
// attributes marked with data-i18n-placeholder / data-i18n-aria-label.
(function () {
  var root = document.documentElement;
  var I = window.I18N;

  function apply(lang) {
    root.lang = lang;
    ['placeholder', 'aria-label'].forEach(function (attr) {
      document.querySelectorAll('[data-i18n-' + attr + ']').forEach(function (el) {
        var t = I.ui[el.getAttribute('data-i18n-' + attr)] || {};
        el.setAttribute(attr, t[lang] || t[I.langs[0]] || '');
      });
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on);
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-set-lang]');
    if (!b) return;
    var lang = b.getAttribute('data-set-lang');
    try { localStorage.setItem('lang', lang); } catch (err) {}
    var url = new URL(location.href);
    if (url.searchParams.has('lang')) { url.searchParams.delete('lang'); history.replaceState(null, '', url); }
    apply(lang);
  });

  apply(root.lang);
})();
