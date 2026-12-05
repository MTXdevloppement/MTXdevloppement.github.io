/* MTX Développement — comportements du site (version 4.1). Aucune dépendance.
   Tout le contenu est lisible sans ce script : il ajoute le mouvement (titres mot à mot, cartes tamponnées,
   écrans d’iPhone qui s’enchaînent comme dans iOS, profondeur au défilement), le menu mobile, le thème
   la copie de l’adresse e-mail et le formulaire de demande. Avec « réduire les animations », tout s’affiche directement à l’état final. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  if (!reduce && hasIO) root.classList.add('js-anim');
  var anim = root.classList.contains('js-anim');
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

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

  /* ---------- Formulaire de demande ----------
     Deux modes, choisis à la génération du site (data-mode) :
     « envoi » : la demande part vers Web3Forms, qui la transmet par e-mail au studio ;
     « mail »  : sans clé Web3Forms, le formulaire prépare le même message dans la messagerie du visiteur.
     Les boutons d’action (data-besoin, data-metier, data-message) présélectionnent le besoin et amorcent le message.
     En cas d’échec, rien n’est effacé : le visiteur peut réessayer ou envoyer le même texte par e-mail. */
  /* fonction à part : ses variables (status, reset…) ne se mêlent pas à celles des autres blocs du fichier */
  var form = $('[data-form]');
  if (form) (function () {
    var status = $('[data-form-status]', form);
    var submit = $('[data-form-submit]', form);
    var submitHTML = submit ? submit.innerHTML : '';
    var email = form.getAttribute('data-email');
    var field = function (n) { return form.elements[n]; };
    var besoin = function () { var r = $('input[name="besoin"]:checked', form); return r ? r.value : ''; };
    var say = function (html, kind) {
      if (!status) return;
      status.className = 'cf-status' + (kind ? ' is-' + kind : '');
      status.innerHTML = html;
    };
    var sujet = function () {
      var b = besoin(), n = field('name').value.trim();
      return 'Demande' + (b ? ' · ' + b : '') + (n ? ' · ' + n : '');
    };
    var corps = function () {
      var lignes = ['Bonjour,', '', field('message').value.trim(), ''];
      if (besoin()) lignes.push('Besoin : ' + besoin());
      lignes.push('Nom : ' + field('name').value.trim());
      if (field('phone').value.trim()) lignes.push('Téléphone : ' + field('phone').value.trim());
      return lignes.join('\n');
    };
    var mailto = function () {
      return 'mailto:' + email + '?subject=' + encodeURIComponent(sujet()) + '&body=' + encodeURIComponent(corps());
    };
    var esc = function (t) { var d = doc.createElement('div'); d.textContent = t; return d.innerHTML; };

    /* Préremplissage depuis un bouton de la page */
    $$('a[data-besoin], a[data-metier], a[data-message]').forEach(function (a) {
      a.addEventListener('click', function () {
        var k = a.getAttribute('data-besoin'), metier = a.getAttribute('data-metier'), msg = a.getAttribute('data-message');
        if (k) { var r = $('input[name="besoin"][data-k="' + k + '"]', form); if (r) r.checked = true; }
        var t = field('message');
        if (metier && !t.value.trim()) t.value = 'Mon activité : ' + metier + '.\nMa ville : \n\n';
        if (msg && !t.value.trim()) t.value = msg;
        /* le défilement vers #demande se fait normalement ; à la souris, le curseur attend dans le premier champ vide
           (pas sur écran tactile, où le clavier couvrirait le formulaire) */
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        setTimeout(function () {
          var vide = ['name', 'email', 'message'].map(field).filter(function (f) { return !f.value.trim(); })[0];
          try { (vide || field('message')).focus({ preventScroll: true }); } catch (e) {}
        }, reduce ? 0 : 450);
      });
    });

    var reset = function () {
      if (submit) { submit.disabled = false; submit.innerHTML = submitHTML; }
    };
    var reussi = function () {
      var done = doc.createElement('div');
      done.className = 'cf-done';
      done.tabIndex = -1;
      done.innerHTML = '<h3>Merci, c’est bien reçu.</h3><p>Nous vous répondons sous 24&nbsp;h ouvrées à <strong>' + esc(field('email').value.trim()) +
        '</strong>. Pensez à regarder vos courriers indésirables si rien n’arrive.</p><button class="btn btn--sm" type="button">Envoyer une autre demande</button>';
      form.appendChild(done);
      form.classList.add('is-sent');
      say('', '');
      /* le formulaire rétrécit : on ramène la confirmation à l’écran avant d’y placer le focus */
      form.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      try { done.focus({ preventScroll: true }); } catch (e) { done.focus(); }
      $('button', done).addEventListener('click', function () {
        form.reset();
        form.classList.remove('is-sent');
        form.removeChild(done);
        reset();
        field('name').focus();
      });
    };
    var echec = function () {
      reset();
      say('L’envoi n’a pas abouti (connexion ou service indisponible). Votre texte est conservé&#8239;: réessayez, ou <a href="' + esc(mailto()) +
        '">envoyez-le par e-mail</a> à ' + esc(email) + '.', 'error');
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (field('botcheck') && field('botcheck').checked) return;
      if (form.checkValidity && !form.checkValidity()) { form.reportValidity(); return; }
      if (form.getAttribute('data-mode') !== 'envoi') {
        window.location.href = mailto();
        say('Votre messagerie s’ouvre avec la demande déjà rédigée&#8239;: il ne reste qu’à l’envoyer. Rien ne s’ouvre&#8239;? Écrivez à <a href="' +
          esc(mailto()) + '">' + esc(email) + '</a>.', 'info');
        return;
      }
      if (!window.fetch) { form.submit(); return; }
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name || el.disabled || el.name === 'botcheck') return;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) return;
        data[el.name] = el.value;
      });
      data.subject = sujet() + ' (mtx-developpement.fr)';
      data.page = location.pathname;
      if (submit) { submit.disabled = true; submit.textContent = 'Envoi en cours…'; }
      say('', '');
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      fetch(form.action, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data), signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) { if (timer) clearTimeout(timer); if (j && j.success) reussi(); else echec(); },
              function () { if (timer) clearTimeout(timer); echec(); });
    });
  })();

  /* ---------- Titres de section : les mots montent un à un ----------
     Le titre est découpé en mots le temps de l’animation, puis rendu tel quel. Les mots du passage en dégradé
     (<em>) reçoivent chacun la bonne portion du dégradé, mesurée ligne par ligne. */
  function splitTitle(h) {
    var html = h.innerHTML, n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          c.textContent.split(/( +)/).forEach(function (part) {
            if (!part) return;
            if (/^ +$/.test(part)) { frag.appendChild(doc.createTextNode(part)); return; }
            var w = doc.createElement('span'), s = doc.createElement('span');
            w.className = 'w'; s.textContent = part; s.style.setProperty('--i', n++);
            w.appendChild(s); frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(h);
    h.classList.add('is-words');
    return { html: html, n: n };
  }
  function paintGradient(h) {
    $$('em', h).forEach(function (em) {
      var lines = Array.prototype.slice.call(em.getClientRects());
      $$('.w', em).forEach(function (w) {
        var r = w.getBoundingClientRect(), mid = (r.top + r.bottom) / 2, line = lines[0];
        var pad = parseFloat(getComputedStyle(w).paddingLeft) || 0;
        lines.forEach(function (l) { if (mid >= l.top - 1 && mid <= l.bottom + 1) line = l; });
        if (!line) return;
        var s = w.firstChild;
        s.style.setProperty('--bx', (line.left - r.left - pad).toFixed(1) + 'px');
        s.style.setProperty('--bw', line.width.toFixed(1) + 'px');
      });
    });
  }

  /* ---------- Révélations au défilement ---------- */
  if (anim) {
    var titles = new Map();
    $$('.sec-title.wipe').forEach(function (h) { titles.set(h, splitTitle(h)); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, t = titles.get(el);
        io.unobserve(el);
        if (t) {
          paintGradient(el);
          requestAnimationFrame(function () { el.classList.add('in'); });
          setTimeout(function () { el.innerHTML = t.html; el.classList.remove('is-words'); }, t.n * 45 + 1500);
        } else el.classList.add('in');
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.wipe, .rise, .draw').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Titre de l’accueil « inspecté » ----------
     Comme dans un outil de design : un cadre de sélection passe sur les mots qui changent, chaque « projet »
     (restaurant, artisan, santé…) remplace un ou deux mots et leur style (police, graisse, couleur, contour),
     et les coins affichent les valeurs réelles, relues à chaque image. Les lecteurs d’écran et les moteurs
     lisent toujours la phrase d’origine (copie invisible), le titre animé leur est masqué. */
  (function () {
    var title = $('#hero-title'), words = title ? $$('.tw', title) : [];
    if (!anim || words.length < 3) return;
    var grid = title.parentNode;
    /* accessibilité : la phrase d’origine reste lisible, la version animée est décorative */
    var sr = doc.createElement('span');
    sr.className = 'sr-only'; sr.textContent = title.textContent.replace(/\s+/g, ' ').trim();
    var lines = $$('.line', title);
    lines.forEach(function (l) { l.setAttribute('aria-hidden', 'true'); });
    title.insertBefore(sr, title.firstChild);

    var box = doc.createElement('div');
    box.className = 'inspect'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<span class="inspect-box"></span><i class="h-tl"></i><i class="h-tr"></i><i class="h-bl"></i><i class="h-br"></i>' +
      '<b class="l-tl"></b><b class="l-tr"></b><b class="l-bl"></b><b class="l-br"></b>';
    grid.appendChild(box);
    var L = { tl: $('.l-tl', box), tr: $('.l-tr', box), bl: $('.l-bl', box), br: $('.l-br', box) };
    var px = function (v) { return Math.round(parseFloat(v)) + 'px'; };
    var dims = function (r) { return 'W ' + Math.round(r.width) + ' × H ' + Math.round(r.height); };
    var tgt = function (el) { return el.querySelector('em') || el; };
    var TAGS = ['em', 'span.tw', 'span.tw'];
    var BASE = words.map(function (el) { return { text: tgt(el).textContent, look: '' }; });

    /* les projets : quelques mots seulement changent, chacun avec son style.
       look : is-serif (italique à empattements), is-light (graisse 400), is-stamp (couleur de marque),
       is-grad (dégradé du logo), is-fill (contour rempli). Les mots absents reprennent leur forme d’origine. */
    var PROJETS = [
      { nom: 'restaurant', w: { 0: ['réserver.', 'is-serif'], 2: ['régale.', 'is-grad'] } },
      { nom: 'boulangerie', w: { 0: ['goûter.', 'is-stamp'], 1: ['racheter.', 'is-light'] } },
      { nom: 'coiffure', w: { 0: ['craquer.', 'is-serif'], 1: ['sourire.', 'is-grad'] } },
      { nom: 'artisan', w: { 0: ['appeler.', 'is-stamp'], 2: ['planifie.', 'is-fill'] } },
      { nom: 'boutique', w: { 0: ['acheter.', 'is-serif'], 1: ['gagner.', 'is-light'] } },
      { nom: 'sport', w: { 0: ['bouger.', ''], 2: ['motive.', 'is-grad'] } },
      { nom: 'immobilier', w: { 0: ['visiter.', 'is-serif'], 2: ['rassure.', 'is-stamp'] } },
      { nom: 'studio', w: {} }
    ];
    var state = BASE.map(function (b) { return { text: b.text, look: '' }; });
    var projet = 'studio', round = -1, queue = [], cur = null, on = false;
    var timer = 0, raf = 0, visible = true, hoverLock = false, pos = null, last = 0;
    var range = doc.createRange();

    function same(a, b) { return a.text === b.text && a.look === b.look; }
    /* le mot finit sa ligne : il doit tenir dans la place qui reste, sinon on garde le mot d’origine */
    function fits(i, want) {
      if (same(want, BASE[i])) return true;
      var el = words[i], c = el.cloneNode(true);
      c.className = ('tw ' + want.look).trim();
      c.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;white-space:nowrap';
      tgt(c).textContent = want.text;
      el.parentNode.appendChild(c);
      var w = c.getBoundingClientRect().width;
      c.remove();
      return w <= title.getBoundingClientRect().right - el.getBoundingClientRect().left - 2;
    }
    function apply(i, want) {
      var el = words[i];
      el.className = ('tw ' + want.look).trim();
      if (tgt(el).textContent !== want.text) tgt(el).textContent = want.text;
      void el.offsetWidth; el.classList.add('is-swap');
      state[i] = { text: want.text, look: want.look };
    }
    function propOf(i, cs) {
      var lk = state[i].look;
      if (lk === 'is-serif') return 'font-family: serif italic';
      if (lk === 'is-stamp') return 'color: var(--stamp)';
      if (lk === 'is-grad') return 'background-clip: text';
      if (i === 1 || lk === 'is-light') return 'font-weight: ' + Math.round(cs.fontWeight);
      if (i === 2) return '-webkit-text-stroke: ' + (parseFloat(cs.webkitTextStrokeWidth) || 0).toFixed(1) + 'px';
      return 'font-family: Bricolage';
    }
    function rectOf() {
      if (cur.whole) { range.setStartBefore(lines[0]); range.setEndAfter(lines[lines.length - 1]); return range.getBoundingClientRect(); }
      return tgt(words[cur.i]).getBoundingClientRect();
    }
    function measure() {
      var g = grid.getBoundingClientRect(), r = rectOf(), pad = cur.whole ? Math.min(16, Math.max(6, g.left - 2)) : 6;
      return { x: r.left - g.left - pad, y: r.top - g.top - pad * .4, w: r.width + pad * 2, h: r.height + pad * .8, r: r };
    }
    function paint(t) {
      raf = 0;
      if (!cur) return;
      var m = measure(), dt = Math.min(64, t - (last || t)); last = t;
      if (!pos) pos = { x: m.x, y: m.y, w: m.w, h: m.h };
      var k = 1 - Math.pow(.82, dt / 16.7);
      ['x', 'y', 'w', 'h'].forEach(function (q) { pos[q] += (m[q] - pos[q]) * k; });
      box.style.transform = 'translate(' + pos.x.toFixed(1) + 'px,' + pos.y.toFixed(1) + 'px)';
      box.style.width = pos.w.toFixed(1) + 'px'; box.style.height = pos.h.toFixed(1) + 'px';
      box.classList.toggle('flip', pos.x + pos.w / 2 > grid.clientWidth / 2);  /* étiquettes alignées à droite quand le mot est à droite (mobile) */
      var el = cur.whole ? title : tgt(words[cur.i]), cs = getComputedStyle(el);
      L.tl.textContent = (cur.whole ? 'h1#hero-title' : TAGS[cur.i]) + '[data-projet="' + projet + '"]';
      L.tr.textContent = cur.whole ? '' : 'font-size: ' + px(cs.fontSize);
      L.bl.textContent = cur.whole ? 'font-size: ' + px(cs.fontSize) : dims(m.r);
      L.br.textContent = cur.whole ? 'line-height: ' + px(cs.lineHeight) : propOf(cur.i, cs);
      if (visible) raf = requestAnimationFrame(paint);
    }
    function wake() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(paint); } }
    function select(c) {
      cur = c; box.classList.toggle('whole', !!c.whole); box.classList.add('on'); wake();
    }
    /* un projet : le cadre passe sur chaque mot qui change, puis englobe le titre */
    function nextRound() {
      round = (round + 1) % PROJETS.length;
      var p = PROJETS[round];
      projet = p.nom; title.setAttribute('data-projet', projet);
      queue = [];
      for (var i = 0; i < 3; i++) {
        var w = p.w[i], want = w ? { text: w[0], look: w[1] } : BASE[i];
        if (!fits(i, want)) want = BASE[i];
        if (!same(want, state[i])) queue.push({ i: i, want: want });
      }
      queue.push({ whole: true });
    }
    function run() {
      clearTimeout(timer);
      if (!visible || hoverLock) return;
      if (!queue.length) nextRound();
      var c = queue.shift();
      select(c);
      if (c.whole) { timer = setTimeout(run, 2600); return; }
      timer = setTimeout(function () {
        on = true; apply(c.i, c.want); words[c.i].dataset.projet = projet;
        timer = setTimeout(function () { on = false; run(); }, 2200);
      }, 800);
    }
    /* survol (souris) : le cadre saute sur le mot visé et en donne les valeurs ; le cycle reprend ensuite */
    if (window.matchMedia('(hover: hover)').matches) {
      words.forEach(function (el, i) {
        el.addEventListener('mouseenter', function () { hoverLock = true; clearTimeout(timer); select({ i: i }); });
        el.addEventListener('mouseleave', function () { hoverLock = false; clearTimeout(timer); timer = setTimeout(run, 900); });
      });
    }
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting && !doc.hidden;
      if (visible) { wake(); if (!timer) timer = setTimeout(run, 600); }
      else { clearTimeout(timer); timer = 0; }
    }).observe(title);
    doc.addEventListener('visibilitychange', function () {
      visible = !doc.hidden; clearTimeout(timer); timer = 0;
      if (visible) { wake(); timer = setTimeout(run, 600); }
    });
    /* la place disponible change : on revient au titre d’origine et le projet suivant recalcule */
    var rw = innerWidth;
    window.addEventListener('resize', function () {
      if (innerWidth === rw) return; rw = innerWidth;
      pos = null; queue = [];
      words.forEach(function (el, i) { el.className = 'tw'; tgt(el).textContent = BASE[i].text; state[i] = { text: BASE[i].text, look: '' }; });
    });
    clearTimeout(timer); timer = setTimeout(run, 1700);  /* après l’entrée des lignes du titre */
  })();

  /* ---------- Scènes du premier écran : les appareils se posent quand la scène arrive à l’écran ----------
     Sans animation (mouvement réduit ou navigateur ancien), tout est déjà en place et onStage() agit tout de suite. */
  function onStage(el, fn) {
    var st = el.closest('.stage');
    if (!st || !anim) { fn(); return; }
    if (st.classList.contains('in')) fn(); else st.addEventListener('stage-in', fn, { once: true });
  }
  if (anim) {
    var stio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        stio.unobserve(en.target);
        en.target.classList.add('in');
        en.target.dispatchEvent(new CustomEvent('stage-in'));
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('.stage').forEach(function (s) { stio.observe(s); });
  }

  /* ---------- Chiffres qui défilent (tableau de bord du Mac) ---------- */
  function countUp(el, delay) {
    var target = parseFloat(el.textContent) || 0;
    if (!anim || !target) return;
    el.textContent = '0';
    setTimeout(function () {
      var t0 = performance.now(), dur = 1400;
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(2, -10 * k);
        el.textContent = Math.round(target * (k === 1 ? 1 : e));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, delay);
  }
  var cio = hasIO ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { cio.unobserve(en.target); countUp(en.target, 200); } });
  }, { threshold: .4 }) : null;
  $$('[data-countup]').forEach(function (el) {
    if (el.closest('.stage')) onStage(el, function () { countUp(el, 2100); });
    else if (cio) cio.observe(el);
  });

  /* ---------- Cartes de fidélité (Apple Wallet) ---------- */
  var ICON = { pain: 'st-pain', cafe: 'st-cafe', ciseaux: 'st-ciseaux' };
  var INK = ['#2997ff', '#a78bfa', '#ff6ec7', '#ffb86b'];
  function use(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function burst(slot) {
    slot.classList.remove('ink'); void slot.offsetWidth; slot.classList.add('ink');
    for (var j = 0; j < 8; j++) {
      var p = doc.createElement('i');
      p.className = 'p';
      p.style.setProperty('--a', (j * 45 + Math.random() * 25).toFixed(0) + 'deg');
      p.style.setProperty('--c', INK[j % 4]);
      slot.appendChild(p);
    }
    setTimeout(function () { slot.classList.remove('ink'); $$('.p', slot).forEach(function (p) { p.remove(); }); }, 850);
  }
  var cards = {};
  $$('[data-card]').forEach(function (card) {
    var box = $('.stamps', card);
    var n = +box.getAttribute('data-stamps') || 10;
    var icon = ICON[box.getAttribute('data-icon')] || 'st-cafe';
    /* les cases sont déjà dans la page (générateur) ; elles ne sont recréées que si elles manquent */
    if (box.children.length !== n) {
      box.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var s = doc.createElement('span');
        s.className = 'slot' + (i === n - 1 ? ' gift' : '');
        s.innerHTML = '<span class="num">' + (i + 1) + '</span>' + use(i === n - 1 ? 'st-cadeau' : icon);
        box.appendChild(s);
      }
    }
    var slots = Array.prototype.slice.call(box.children), current = -1, counter = $('[data-count]', card);
    function set(k, animate) {
      k = clamp(k, 0, n);
      if (k === current) return;
      var from = current;
      slots.forEach(function (sl, j) { sl.classList.toggle('on', j < k); });
      if (animate && k > from && from >= 0 && !reduce) {
        card.classList.remove('press'); void card.offsetWidth; card.classList.add('press');
        for (var j = Math.max(from, k - 3); j < k; j++) burst(slots[j]);
        if (counter) { counter.classList.remove('tick'); void counter.offsetWidth; counter.classList.add('tick'); }
      }
      current = k;
      if (counter) counter.textContent = k;
      card.classList.toggle('full', k === n);
      card.dispatchEvent(new CustomEvent('stamp', { detail: k }));
    }
    set(+box.getAttribute('data-preset') || 0, false);
    cards[card.id || card.getAttribute('data-card')] = { el: card, set: set, get: function () { return current; }, n: n, manual: false };
  });

  /* Carte du premier écran : un passage s’ajoute une fois la carte posée. */
  $$('[data-autostamp]').forEach(function (el) {
    var c = cards[el.id || el.getAttribute('data-card')];
    if (c && !reduce) onStage(el, function () { setTimeout(function () { c.set(c.get() + 1, true); }, 2600); });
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
          var id = setInterval(function () { if (main.manual || ++k > main.n) { clearInterval(id); return; } main.set(k, true); }, 280);
        });
      }, { threshold: .5 }).observe(main.el);
    }
    main.pinned = pinned;
  }

  /* ---------- Récits au défilement : l’étape visible pilote l’appareil ----------
     Sur l’iPhone, chaque écran entre à la manière d’iOS : la page glisse, l’écran se réveille,
     se déverrouille, puis l’app s’ouvre depuis son icône. */
  $$('[data-story]').forEach(function (story) {
    var steps = $$('.step', story);
    var target = $('[data-story-target]', story);
    var attr = target && target.hasAttribute('data-screens') ? 'data-screens' : 'data-step';
    var screens = target && attr === 'data-screens' ? $$('.scr[data-s]', target) : [];
    var island = target ? $('.island', target) : null, islandTimer = 0;
    var label = $('[data-story-label]', story);
    var meter = $$('.meter i', story);
    function setStep(i) {
      if (target) target.setAttribute(attr, i);
      screens.forEach(function (s) { var k = +s.getAttribute('data-s'); s.classList.toggle('is-cur', k === i); s.classList.toggle('is-past', k < i); });
      if (island && $('.island-act', island)) {
        clearTimeout(islandTimer); island.classList.remove('is-live');
        if (i === 1 && anim) islandTimer = setTimeout(function () { island.classList.add('is-live'); }, 1500);
      }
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

  /* ---------- Défilement : progression, en-tête, profondeur du héros, carte épinglée, bandeau ---------- */
  var bar = $('#progress'), header = $('.hd');
  var stage = anim ? $('.stage') : null;
  var mq = anim ? $('.marquee') : null, mqTrack = mq && $('.marquee-track', mq);
  var mqAnim = mqTrack && mqTrack.getAnimations ? mqTrack.getAnimations()[0] : null;
  var lastY = window.scrollY, vel = 0, queued = false;
  function frame() {
    queued = false;
    var y = window.scrollY, vh = window.innerHeight, h = root.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (stage) {
      var r = stage.getBoundingClientRect();
      if (r.bottom > -200) stage.style.setProperty('--hy', clamp(y / (r.bottom + y), 0, 1).toFixed(4));
    }
    if (main && pin && main.pinned() && !main.manual) {
      var pr = pin.getBoundingClientRect();
      var p = clamp(-pr.top / ((pr.height - vh) * 0.85), 0, 1);
      main.set(Math.round(p * main.n), true);
      main.el.style.setProperty('--sp', p.toFixed(3));
    }
    /* bandeau des métiers : il accélère et s’incline avec la vitesse de défilement */
    vel += ((y - lastY) - vel) * 0.18; lastY = y;
    if (mq) {
      if (Math.abs(vel) < 0.05) vel = 0;
      mq.style.setProperty('--sk', clamp(vel * -0.35, -9, 9).toFixed(2) + 'deg');
      if (mqAnim) mqAnim.playbackRate = 1 + Math.min(Math.abs(vel) / 5, 6);
      if (vel !== 0) request();
    }
  }
  function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  frame();
})();
