/* MTX Développement — comportements du site (version 4). Aucune dépendance.
   Tout le contenu est lisible sans ce script : il ajoute le mouvement (révélations, cartes tamponnées,
   récits au défilement), le menu mobile, le thème et la copie de l’adresse e-mail. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  if (!reduce && hasIO) root.classList.add('js-anim');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };

  /* ---------- Thème clair / sombre (choix partagé avec les autres pages du domaine) ---------- */
  function currentTheme() {
    var t = root.dataset.theme;
    if (t === 'dark' || t === 'light') return t;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  $$('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('mtx-theme', next); } catch (e) {}
      var live = $('[data-live]');
      if (live) live.textContent = next === 'dark' ? 'Thème sombre activé' : 'Thème clair activé';
    });
  });

  /* ---------- Menu mobile ---------- */
  var menuBtn = $('[data-menu-btn]'), menu = $('#menu');
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    doc.body.classList.toggle('menu-open', open);
  }
  if (menuBtn && menu) {
    menu.inert = true;
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } });
    window.matchMedia('(min-width: 981px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* ---------- Copier l’adresse e-mail ---------- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var status = $('#' + btn.getAttribute('aria-controls'));
      var source = $('[data-copy-source]', btn.closest('.mailrow') || doc);
      var say = function (m) { if (status) status.textContent = m; };
      var fallback = function () {
        if (source) { var r = doc.createRange(); r.selectNodeContents(source); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
        say('Adresse sélectionnée : copiez-la avec Ctrl+C ou ⌘C.');
      };
      try { navigator.clipboard.writeText(text).then(function () { say('Adresse copiée.'); }, fallback); } catch (e) { fallback(); }
    });
  });

  /* ---------- Révélations au défilement ---------- */
  if (root.classList.contains('js-anim')) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.wipe, .rise, .draw').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Cartes de fidélité ---------- */
  var STAMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke-width="1.4"/><path d="M8 12.5l2.6 2.6L16.5 9"/></svg>';
  var GIFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10 3 7 4 7.5 6S12 7 12 7zm0 0c2-4 5-3 4.5-1S12 7 12 7z"/></svg>';
  var cards = {};
  $$('[data-card]').forEach(function (card) {
    var box = $('.stamps', card);
    var n = +box.getAttribute('data-stamps') || 10;
    box.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var s = doc.createElement('span');
      s.className = 'slot' + (i === n - 1 ? ' gift' : '');
      s.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (i === n - 1 ? GIFT : STAMP);
      box.appendChild(s);
    }
    var slots = Array.prototype.slice.call(box.children), current = -1, counter = $('[data-count]', card);
    function set(k, animate) {
      k = Math.max(0, Math.min(n, k));
      if (k === current) return;
      slots.forEach(function (sl, j) { sl.classList.toggle('on', j < k); });
      if (animate && k > current && current >= 0 && !reduce) { card.classList.remove('press'); void card.offsetWidth; card.classList.add('press'); }
      current = k;
      if (counter) counter.textContent = k;
      card.classList.toggle('full', k === n);
      card.dispatchEvent(new CustomEvent('stamp', { detail: k }));
    }
    set(+box.getAttribute('data-preset') || 0, false);
    cards[card.id || card.getAttribute('data-card')] = { el: card, set: set, get: function () { return current; }, n: n, manual: false };
  });

  /* Carte du premier écran : un tampon s’ajoute peu après l’arrivée. */
  $$('[data-autostamp]').forEach(function (el) {
    var c = cards[el.id || el.getAttribute('data-card')];
    if (c && !reduce) setTimeout(function () { c.set(c.get() + 1, true); }, 2000);
  });

  /* Carte principale de la page Fidélité : pilotée par le défilement, ou par les boutons. */
  var pin = $('[data-pin]');
  var main = pin ? cards[pin.getAttribute('data-pin')] : null;
  if (main) {
    var feats = $$('[data-feat] li', pin);
    var status = $('[data-stamp-status]', pin);
    main.el.addEventListener('stamp', function (e) {
      var k = e.detail;
      if (status) status.textContent = k === main.n ? 'Carte complète : récompense débloquée' : k + (k > 1 ? ' passages' : ' passage') + ' sur ' + main.n;
      var lit = Math.max(1, Math.ceil((k / main.n) * feats.length));
      feats.forEach(function (li, i) { li.classList.toggle('on', i < lit); });
    });
    if (feats[0]) feats[0].classList.add('on');
    var add = $('[data-stamp-add]', pin), reset = $('[data-stamp-reset]', pin);
    if (add) add.addEventListener('click', function () { main.manual = true; main.set(main.get() >= main.n ? 1 : main.get() + 1, true); });
    if (reset) reset.addEventListener('click', function () { main.manual = true; main.set(0, false); });
    var pinned = function () { return !reduce && window.matchMedia('(min-width: 901px)').matches; };
    if (hasIO) {
      var filled = false;
      new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (!en.isIntersecting || pinned() || filled || main.manual) return;
          filled = true;
          if (reduce) { main.set(main.n, false); return; }
          var k = main.get();
          var id = setInterval(function () { if (main.manual || ++k > main.n) { clearInterval(id); return; } main.set(k, true); }, 260);
        });
      }, { threshold: .5 }).observe(main.el);
    }
    main.pinned = pinned;
  }

  /* ---------- Récits au défilement : l’étape visible pilote l’objet dessiné ---------- */
  $$('[data-story]').forEach(function (story) {
    var steps = $$('.step', story);
    var target = $('[data-story-target]', story);
    var attr = target && target.hasAttribute('data-screens') ? 'data-screens' : 'data-step';
    var label = $('[data-story-label]', story);
    var meter = $$('.meter i', story);
    function setStep(i) {
      if (target) target.setAttribute(attr, i);
      if (label && steps[i]) label.textContent = steps[i].getAttribute('data-label') || '';
      meter.forEach(function (m, j) { m.classList.toggle('on', j <= i); });
      steps.forEach(function (s, j) { s.classList.toggle('active', j === i); });
    }
    if (reduce || !hasIO) { setStep(steps.length - 1); return; }
    setStep(0);
    /* Sur mobile, l’objet dessiné reste collé en haut de l’écran : la ligne qui
       déclenche l’étape descend dans la zone de lecture, sous l’objet. */
    var narrow = window.matchMedia('(max-width: 860px)');
    var sio;
    function watch() {
      if (sio) sio.disconnect();
      sio = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) setStep(steps.indexOf(en.target)); });
      }, { rootMargin: narrow.matches ? '-74% 0px -24% 0px' : '-45% 0px -45% 0px' });
      steps.forEach(function (s) { sio.observe(s); });
    }
    watch();
    if (narrow.addEventListener) narrow.addEventListener('change', watch);
  });

  /* ---------- Défilement : barre de progression, en-tête, parallaxe, carte épinglée ---------- */
  var bar = $('#progress'), header = $('.hd');
  var layers = reduce ? [] : $$('[data-parallax]');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, h = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (y < window.innerHeight * 1.6) layers.forEach(function (l) { l.style.setProperty('--py', (y * -(+l.getAttribute('data-parallax'))).toFixed(1) + 'px'); });
    if (main && pin && main.pinned() && !main.manual) {
      var r = pin.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / (total * 0.85)));
      main.set(Math.round(p * main.n), true);
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
