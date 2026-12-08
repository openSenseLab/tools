(function () {
  var q = document.getElementById('q');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var empty = document.getElementById('empty');
  var active = 'all';

  function apply() {
    var terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var shown = 0;
    cards.forEach(function (card) {
      var hay = card.getAttribute('data-search');
      var ok = (active === 'all' || card.getAttribute('data-category') === active) &&
        terms.every(function (t) { return hay.indexOf(t) !== -1; });
      card.hidden = !ok;
      if (ok) shown++;
    });
    empty.hidden = shown !== 0;
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      active = b.getAttribute('data-filter');
      buttons.forEach(function (x) { x.classList.toggle('is-active', x === b); });
      history.replaceState(null, '', active === 'all' ? location.pathname : '#' + active);
      apply();
    });
  });

  q.addEventListener('input', apply);
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
    if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; apply(); q.blur(); }
  });

  // Allow deep links like …/tools/#laser
  var hash = location.hash.slice(1);
  var initial = buttons.filter(function (b) { return b.getAttribute('data-filter') === hash; })[0];
  if (initial) initial.click(); else apply();
})();
