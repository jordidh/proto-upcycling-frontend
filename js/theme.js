/* ==========================================================================
   Selector d'estil visual (temes)

   Com afegir un estil nou:
     1. Crea css/themes/<id>.css amb un bloc [data-theme="<id>"] { ... }
        (copia css/themes/nadal.css com a punt de partida).
     2. Afegeix-lo a THEMES d'aquest fitxer.
     3. Afegeix <link rel="stylesheet" href="css/themes/<id>.css"> a les
        pàgines (index.html i landing/index.html, amb ../ a la landing).

   Les pàgines que tinguin un <select id="theme-select"> el omplen automàticament.
   L'elecció es guarda a localStorage. També es pot forçar amb ?theme=<id>.
   ========================================================================== */
(function () {
  'use strict';

  var THEMES = [
    { id: 'reviu', label: 'Reviu' },
    { id: 'nadal', label: 'Nadal' }
  ];
  var DEFAULT_THEME = 'reviu';
  var STORAGE_KEY = 'reviu-theme';

  function isKnown(id) {
    return THEMES.some(function (t) { return t.id === id; });
  }

  function readStored() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function writeStored(id) {
    try { localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* mode privat: ignorar */ }
  }

  function fromUrl() {
    try { return new URLSearchParams(window.location.search).get('theme'); } catch (e) { return null; }
  }

  function apply(id) {
    if (!isKnown(id)) id = DEFAULT_THEME;
    document.documentElement.setAttribute('data-theme', id);
    return id;
  }

  // S'aplica en carregar l'script (a <head>), abans del primer pintat.
  var current = apply(fromUrl() || readStored() || DEFAULT_THEME);

  function populate() {
    var selects = document.querySelectorAll('select#theme-select');
    Array.prototype.forEach.call(selects, function (select) {
      select.innerHTML = '';
      THEMES.forEach(function (t) {
        var opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.label;
        select.appendChild(opt);
      });
      select.value = current;
      select.addEventListener('change', function () {
        current = apply(select.value);
        writeStored(current);
        Array.prototype.forEach.call(selects, function (other) { other.value = current; });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', populate);
  } else {
    populate();
  }

  window.ReviuTheme = {
    themes: THEMES.slice(),
    current: function () { return current; },
    set: function (id) { current = apply(id); writeStored(current); }
  };
})();
