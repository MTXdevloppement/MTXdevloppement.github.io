/* MTX Studio · v5 — script de la page (base : test.html). Aucune dépendance, aucune requête vers un service tiers. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* menu */
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const o = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  $$('.mmenu a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false); }));

  /* mots du manifeste */
  const wordsEl = $('#words');
  wordsEl.innerHTML = wordsEl.textContent.trim().split(/\s+/).map(w => {
    const hl = w.startsWith('*'); w = w.replace(/\*/g, '');
    return `<span${hl ? ' class="hl"' : ''}>${w}</span>`;
  }).join(' ');
  const words = [...wordsEl.children];

  /* ═══════════════════════════════════════════════════════════════════════════
     CARTE WALLET — un seul composant (.pass), réutilisé dans le hero, le bento,
     le panneau des services et la démonstration fidélité.
     ═══════════════════════════════════════════════════════════════════════════ */
  function renderStamps(box, n, max = 10) {
    if (!box) return;
    if (box.children.length !== max) box.innerHTML = '<i></i>'.repeat(max);
    [...box.children].forEach((s, i) => s.classList.toggle('on', i < n));
    box.dataset.stamps = n;
  }
  function stampPop(pass) {
    if (!pass || reduce) return;
    const box = pass.querySelector('.o-stamps'), n = +box.dataset.stamps, s = box.children[n - 1];
    if (!s) return;
    s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop');
  }
  $$('.o-stamps').forEach(b => renderStamps(b, +b.dataset.stamps || 0));

  /* ═══════════════════════════════════════════════════════════════════════════
     ÉQUATION DU HERO (V4) — « Votre [métier] × MTX = [résultat] »
     À chaque exemple, un curseur (étiqueté par l'offre : site, fidélité, app, IA) sélectionne le
     métier : ses lettres roulent vers un nouveau mot, puis le résultat change
     à son tour. L'écran du hero suit : la partie concernée (site, app ou IA)
     reste en avant et une notification s'affiche.

     ▸ Modifier les exemples : tableau EXEMPLES ci-dessous.
         ecran     : 'site' | 'app' | 'ai'  → partie de l'écran mise en avant
         variante  : site : 'arlette' | 'sarah' ; app : 'agenda' | 'wallet'
         etiquette : texte du curseur (l'offre qui transforme le métier), sa couleur dans COULEURS
         Notification (facultative) : un élément [data-toast="n"] dans l'écran,
         n = position de l'exemple dans le tableau (à partir de 0).
     ▸ Pause automatique quand le titre n'est plus visible ou l'onglet caché,
       et bouton pause pour l'utilisateur (WCAG 2.2.2).
     ▸ Animations réduites : pas de défilement automatique, changement instantané.
     ═══════════════════════════════════════════════════════════════════════════ */
  const EXEMPLES = [
    { metier: 'boutique', resultat: 'ventes 24 h/24.',   etiquette: 'Site web',    ecran: 'site', variante: 'arlette' },
    { metier: 'café',     resultat: 'clients fidèles.',  etiquette: 'Fidélité',    ecran: 'app',  variante: 'wallet' },
    { metier: 'cabinet',  resultat: 'agenda en ligne.',  etiquette: 'Application', ecran: 'app',  variante: 'agenda' },
    { metier: 'atelier',  resultat: 'devis en un clic.', etiquette: 'IA',          ecran: 'ai' },
    { metier: 'talent',   resultat: 'vous, en ligne.',   etiquette: 'Site web',    ecran: 'site', variante: 'sarah' },
  ];
  const COULEURS = { 'Site web': '#2997ff', 'Fidélité': '#ffb86b', 'Application': '#30d158', 'IA': '#a78bfa' }; // couleur du curseur
  const CYCLE = 6200; // durée d'un exemple, animation comprise (ms)

  const eqn = (() => {
    const root = $('#eqn');
    if (!root) return null;
    if (!root.animate) { root.querySelector('.eq-ctrl').remove(); return null; } // très vieux navigateur : titre fixe
    const slots = { metier: root.querySelector('[data-slot="metier"]'), resultat: root.querySelector('[data-slot="resultat"]') };
    const sel = $('#eqnSel'), cur = $('#eqnCur'), who = $('#eqnName');
    const opX = root.querySelector('.eq-x'), mtx = root.querySelector('.eq-mtx'), ctrl = root.querySelector('.eq-ctrl');
    const playBtn = $('#eqnPlay'), dotsBox = $('#eqnDots');
    const dev = $('#device'), panes = { site: $('.p-site'), app: $('.p-app'), ai: $('.p-ai') };
    const toasts = $$('[data-toast]'), variants = $$('.ps-v'), appVariants = $$('.pa-v');
    const api = { onLayout: null };
    let forced = 0; // un clic sur l'écran l'affiche même quand le titre n'est plus lisible
    root.classList.add('is-live'); // sans JavaScript, les commandes (vides) restent masquées
    let index = 0, playing = !reduce, active = true, started = false, tl = null, hold = null;

    const E = { out: 'cubic-bezier(.16,1,.3,1)', in: 'cubic-bezier(.55,0,.75,.2)', io: 'cubic-bezier(.65,0,.35,1)', io4: 'cubic-bezier(.87,0,.13,1)' };
    const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const chars = t => [...t].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    // Position dans le bloc de l'équation. offset* : insensible au zoom appliqué pendant le scroll ;
    // on remonte la chaîne des parents de référence jusqu'au bloc.
    const box = el => {
      let x = 0, y = 0, n = el;
      while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { x, y, w: el.offsetWidth, h: el.offsetHeight };
    };

    /* Le dégradé du résultat, lettre par lettre : chacune en reçoit sa portion */
    function paint(word) {
      if (!word.parentNode || !word.parentNode.classList.contains('eq-res')) return;
      const w = word.offsetWidth;
      word.querySelectorAll('.ch').forEach(c => { c.style.backgroundSize = `${w}px 100%`; c.style.backgroundPosition = `${-c.offsetLeft}px 0`; });
    }
    function setWord(slot, text) { slot.innerHTML = `<span class="eq-word">${chars(text)}</span>`; paint(slot.firstChild); }
    Object.values(slots).forEach(s => setWord(s, s.textContent.trim()));

    /* Taille et largeur du bloc, calculées sur l'exemple le plus long : rien ne bouge ensuite */
    const meas = document.createElement('div');
    meas.className = 'eq eq-meas';
    meas.setAttribute('aria-hidden', 'true');
    root.appendChild(meas);
    function widest() {
      return Math.max(...EXEMPLES.map(ex => {
        meas.innerHTML = `<p class="eq-row">Votre <span class="eq-slot"><span class="eq-word">${chars(ex.metier)}</span></span></p>`
          + '<p class="eq-row eq-brand"><span class="eq-op">×</span><span class="eq-mtx">MTX</span></p>'
          + `<p class="eq-row"><span class="eq-op">=</span> <span class="eq-slot"><span class="eq-word">${chars(ex.resultat)}</span></span></p>`;
        return meas.offsetWidth;
      }));
    }
    function fit() {
      root.style.removeProperty('--eq-fs');
      root.style.width = '';
      const host = root.parentElement, cs = getComputedStyle(host);
      const avail = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let fs = parseFloat(getComputedStyle(root).fontSize), w = widest();
      if (w > avail) { fs = Math.floor(fs * avail / w * 2) / 2; root.style.setProperty('--eq-fs', fs + 'px'); w = widest(); }
      root.style.setProperty('--eq-fs', fs + 'px');
      root.style.width = Math.ceil(w + 2) + 'px';
      // Les commandes passent sous l'équation si elles ne tiennent pas à côté de « × MTX »
      // (toujours dessous sur téléphone : le curseur nommé passerait dessus)
      root.classList.toggle('eq-ctrl-below', innerWidth <= 560 || mtx.offsetLeft + mtx.offsetWidth + 24 + ctrl.offsetWidth > w);
      Object.values(slots).forEach(s => s.querySelectorAll('.eq-word').forEach(paint));
      if (api.onLayout) api.onLayout();
    }

    /* Mini-chronologie : étapes planifiées en ms. skip() termine tout instantanément
       (quand on choisit un autre exemple au milieu d'une animation). */
    function timeline(onEnd) {
      const steps = [], anims = [], timers = [];
      let over = false;
      const end = () => { if (!over) { over = true; onEnd(); } };
      const run = (st, now) => { if (st.done) return; st.done = true; st.fn(now); if (!now && steps.every(x => x.done)) end(); };
      return {
        at(ms, fn) { const st = { ms, fn, done: false }; steps.push(st); timers.push(setTimeout(() => run(st, false), ms)); return this; },
        anim(el, kf, o, now) { const a = el.animate(kf, Object.assign({ fill: 'forwards' }, o, now ? { duration: 0, delay: 0 } : null)); anims.push(a); return a; },
        skip() {
          timers.forEach(clearTimeout);
          anims.forEach(a => { try { a.finish(); } catch (e) { /* déjà annulée */ } });
          steps.slice().sort((a, b) => a.ms - b.ms).forEach(st => run(st, true));
          end();
        },
      };
    }

    /* Le mot entrant est préparé à l'avance (caché sous la ligne) : on connaît sa largeur */
    function prepare(slot, text) {
      const neu = document.createElement('span');
      neu.className = 'eq-word eq-new';
      neu.innerHTML = chars(text);
      slot.appendChild(neu);
      paint(neu);
      return { slot, neu, w: neu.offsetWidth + parseFloat(getComputedStyle(slot).paddingRight) }; // largeur finale du slot
    }
    /* Les lettres de l'ancien mot montent et sortent ; celles du nouveau arrivent par le bas */
    function roll(t, pr, at) {
      t.at(at, now => {
        const old = pr.slot.querySelector('.eq-word:not(.eq-new)');
        t.anim(pr.slot, [{ width: pr.slot.offsetWidth + 'px' }, { width: pr.w + 'px' }], { duration: 800, delay: 50, easing: E.io4 }, now);
        if (old) old.querySelectorAll('.ch').forEach((c, k) => t.anim(c, { transform: 'translateY(-120%)' }, { duration: 450, delay: k * 16, easing: E.in }, now));
        pr.neu.querySelectorAll('.ch').forEach((c, k) => t.anim(c, [{ transform: 'translateY(120%)' }, { transform: 'none' }], { duration: 750, delay: 250 + k * 20, easing: E.out }, now));
      }).at(at + 1300, () => { // nettoyage : l'ancien mot disparaît, le nouveau reprend sa place normale
        pr.slot.querySelectorAll('.eq-word:not(.eq-new)').forEach(o => o.remove());
        pr.neu.classList.remove('eq-new');
        [pr.slot, ...pr.neu.querySelectorAll('.ch')].forEach(el => el.getAnimations().forEach(a => a.cancel()));
      });
    }

    /* L'écran suit : partie concernée en avant, bonne version du site, notification */
    function sync(i) {
      const ex = EXEMPLES[i], pane = panes[ex.ecran];
      if (ex.ecran === 'site') variants.forEach(v => v.classList.toggle('on', v.dataset.v === (ex.variante || 'arlette')));
      if (ex.ecran === 'app') appVariants.forEach(v => v.classList.toggle('on', v.dataset.v === (ex.variante || 'agenda')));
      if (ex.variante === 'wallet') stampPop($('[data-pass="hero"]'));
      const shown = (active || performance.now() < forced) && started && !!pane && pane.offsetParent !== null; // l'app est masquée sur petit écran
      Object.values(panes).forEach(p => p && p.classList.toggle('is-focus', shown && p === pane));
      dev.toggleAttribute('data-focus', shown);
      toasts.forEach(el => el.classList.toggle('on', shown && +el.dataset.toast === i));
    }

    /* Un changement complet (≈ 4,7 s), mêmes temps que la V3 */
    function change(next) {
      const ex = EXEMPLES[next];
      setDots(next);
      if (reduce) { swap(next); return; }
      cur.style.setProperty('--c', COULEURS[ex.etiquette] || '#2997ff');
      who.textContent = ex.etiquette;
      const b1 = box(slots.metier), b3 = box(slots.resultat);
      const p1 = prepare(slots.metier, ex.metier), p3 = prepare(slots.resultat, ex.resultat);
      // La sélection épouse les lettres : du haut des capitales au bas des jambages
      const fs = parseFloat(getComputedStyle(root).fontSize), px = Math.max(6, fs * .08);
      const zone = (b, w) => ({ x: b.x - px, y: b.y + fs * .16, w: w + px, h: fs * 1.08 }); // w : largeur du slot (marge droite comprise)
      const z1 = zone(b1, b1.w), z3 = zone(b3, b3.w);
      const tip = (z, w) => `translate(${z.x + w + px - 4}px, ${z.y + z.h * .55}px)`; // pointe du curseur : fin du mot
      const on1 = w => tip(z1, w), on3 = w => tip(z3, w);
      const away = `translate(${z3.x + p3.w + px + 36}px, ${z3.y + z3.h * .55 + 28}px)`;
      const t = tl = timeline(() => { index = next; tl = null; schedule(); });

      // 1. Le curseur arrive et sélectionne le métier
      t.at(0, now => {
        t.anim(cur, { opacity: 1 }, { duration: 300 }, now);
        t.anim(cur, { transform: on1(b1.w) }, { duration: 850, easing: E.io }, now);
      }).at(600, now => {
        Object.assign(sel.style, { transform: `translate(${z1.x}px, ${z1.y}px)`, width: `${z1.w}px`, height: `${z1.h}px` });
        t.anim(sel, [{ opacity: 0, scale: .97 }, { opacity: 1, scale: 1 }], { duration: 350, easing: E.out }, now);
      });
      // 2. Les lettres roulent ; la sélection et le curseur suivent la nouvelle largeur
      roll(t, p1, 1000);
      t.at(1050, now => {
        t.anim(sel, { width: `${p1.w + px}px` }, { duration: 800, easing: E.io4 }, now);
        t.anim(cur, { transform: on1(p1.w) }, { duration: 800, easing: E.io4 }, now);
      })
      // 3. Même chose pour le résultat
        .at(1900, now => {
          t.anim(sel, { transform: `translate(${z3.x}px, ${z3.y}px)`, width: `${z3.w}px`, height: `${z3.h}px` }, { duration: 600, easing: E.io }, now);
          t.anim(cur, { transform: on3(b3.w) }, { duration: 650, easing: E.io }, now);
        });
      roll(t, p3, 2500);
      t.at(2550, now => {
        t.anim(sel, { width: `${p3.w + px}px` }, { duration: 800, easing: E.io4 }, now);
        t.anim(cur, { transform: on3(p3.w) }, { duration: 800, easing: E.io4 }, now);
      })
      // 4. L'écran montre le résultat
        .at(2600, () => sync(next))
      // 5. On relâche la sélection, le curseur s'éloigne
        .at(3750, now => t.anim(sel, { opacity: 0 }, { duration: 350 }, now))
        .at(3850, now => t.anim(cur, { opacity: 0, transform: away }, { duration: 800, easing: E.io }, now))
        .at(4700, () => { // état final posé : des styles simples remplacent les animations terminées
          sel.style.opacity = '0';
          Object.assign(cur.style, { opacity: '0', transform: away });
          [sel, cur].forEach(el => el.getAnimations().forEach(a => a.cancel()));
        });
    }

    /* Remplacement instantané (animations réduites) */
    function swap(i) {
      const ex = EXEMPLES[i];
      setWord(slots.metier, ex.metier);
      setWord(slots.resultat, ex.resultat);
      index = i;
      sync(i);
      schedule();
    }

    /* Pastilles : accès direct à chaque exemple ; celle en cours se remplit pendant l'attente */
    const dots = EXEMPLES.map((ex, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Exemple ${i + 1} sur ${EXEMPLES.length} : votre ${ex.metier}, ${ex.resultat.replace(/\.$/, '')}`);
      b.addEventListener('click', () => go(i));
      dotsBox.appendChild(b);
      return b;
    });
    function setDots(i) { dots.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); }
    function clearHold() {
      if (hold) cancelAnimationFrame(hold);
      hold = null;
      dots.forEach(b => b.style.removeProperty('--p'));
    }
    function schedule() {
      clearHold();
      if (!playing || !active || !started || tl || document.hidden) return;
      const wait = reduce ? CYCLE : Math.max(1500, CYCLE - 4300), dot = dots[index], t0 = performance.now();
      const step = now => {
        const k = clamp((now - t0) / wait);
        dot.style.setProperty('--p', k.toFixed(3));
        if (k < 1) hold = requestAnimationFrame(step);
        else { hold = null; go((index + 1) % EXEMPLES.length); }
      };
      hold = requestAnimationFrame(step);
    }
    function go(i) {
      if (tl) tl.skip(); // termine net l'animation en cours
      clearHold();
      if (i === index) { schedule(); return; }
      change(i);
    }

    /* Pause / lecture */
    const ICO = {
      pause: '<svg viewBox="0 0 16 16" fill="#f5f5f7" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>',
      play: '<svg viewBox="0 0 16 16" fill="#f5f5f7" aria-hidden="true"><path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5z"/></svg>',
    };
    function setPlaying(v) {
      playing = v;
      playBtn.innerHTML = v ? ICO.pause : ICO.play;
      playBtn.setAttribute('aria-label', v ? 'Mettre en pause les exemples' : 'Faire défiler les exemples');
      if (v) schedule(); else clearHold();
    }
    playBtn.addEventListener('click', () => setPlaying(!playing));
    document.addEventListener('visibilitychange', () => (document.hidden ? clearHold() : schedule()));

    /* Appelé par le scroll du hero : active tant que le titre est lisible ; le × pivote en + */
    api.setActive = v => {
      if (v === active) return;
      active = v;
      sync(index);
      if (v) schedule(); else clearHold();
    };
    api.tilt = k => { if (!reduce) opX.style.transform = k > 0 ? `rotate(${(k * 45).toFixed(2)}deg)` : ''; };

    /* L'écran se touche : chaque partie passe à son exemple suivant (site : boutique ↔ talent, app : carte ↔ agenda) */
    Object.entries(panes).forEach(([k, pane]) => pane && pane.addEventListener('click', () => {
      const ids = EXEMPLES.map((ex, i) => (ex.ecran === k ? i : -1)).filter(i => i >= 0);
      const shownNow = ids.includes(index) && dev.hasAttribute('data-focus');
      const next = shownNow ? ids[(ids.indexOf(index) + 1) % ids.length] : (ids.includes(index) ? index : ids[0]);
      forced = performance.now() + 5000;
      if (next === index) { if (tl) tl.skip(); sync(index); schedule(); } else go(next);
      setTimeout(() => sync(index), 5100);
    }));

    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 150); });
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
    setDots(0);
    setPlaying(playing);
    // Premier exemple mis en scène après l'apparition du titre
    setTimeout(() => { started = true; sync(index); schedule(); }, reduce ? 0 : 1200);
    return api;
  })();

  /* hero + manifeste au scroll */
  const hero = $('#hero'), copy = $('#heroCopy'), stage = $('#stage'), device = $('#device'), cap = $('#stageCap'), nav = $('#nav');
  let ticking = false;
  function frame() {
    ticking = false;
    const vh = innerHeight, vw = innerWidth;
    nav.classList.toggle('scrolled', scrollY > 10);

    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh));
    const copyH = copy.offsetHeight + copy.offsetTop;
    const s0 = vw < 560 ? .86 : vw < 900 ? .74 : .62;
    const e = reduce ? (p > .5 ? 1 : 0) : 1 - Math.pow(1 - clamp(p / .75), 3);
    const s = s0 + (1 - s0) * e;
    const top0 = copyH + 36;
    stage.style.transform = `translate(-50%, ${(1 - e) * top0}px) scale(${s})`;
    device.style.setProperty('--r', `${(1 - e) * 32 / s}px`);
    const cp = clamp(p / .45);
    copy.style.opacity = 1 - cp;
    copy.style.transform = `translateY(${-cp * 60}px) scale(${1 - cp * .06})`;
    copy.style.pointerEvents = cp > .5 ? 'none' : '';
    if (eqn) { eqn.setActive(cp < .55); eqn.tilt(cp); } // l'équation tourne tant que le titre est lisible
    const k = clamp((p - .7) / .2);
    cap.style.opacity = k;
    cap.style.transform = `translateY(${(1 - k) * 30}px)`;

    const wr = wordsEl.getBoundingClientRect();
    const wp = clamp((vh * .85 - wr.top) / (wr.height + vh * .35));
    const n = Math.round(wp * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  if (eqn) eqn.onLayout = onScroll; // la hauteur du titre peut changer (polices, redimensionnement)
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  /* apparitions : seulement ce qui est sous la ligne de flottaison au chargement */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.remove('pre'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
  if (!reduce) $$('.fade').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('pre'); io.observe(el); } });
  const stepIO = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { $$('.step').forEach(s => s.classList.add('in')); stepIO.disconnect(); } }), { threshold: .4 });
  stepIO.observe($('#steps'));

  /* services épinglés */
  const fvs = $$('.fv'), fss = $$('.fs');  // quatre panneaux : site, fidélité, app, IA
  const fio = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { const i = +en.target.dataset.i; fss.forEach((f, j) => f.classList.toggle('on', j === i)); fvs.forEach((f, j) => { f.classList.toggle('on', j === i); f.inert = j !== i; f.setAttribute('aria-hidden', j !== i); }); }
  }), { rootMargin: '-45% 0px -45% 0px' });
  fss.forEach(f => fio.observe(f));

  /* ═══════════════════════════════════════════════════════════════════════════
     BENTO — chaque tuile répond au toucher
     ═══════════════════════════════════════════════════════════════════════════ */
  const orderBtn = $('[data-order]'), bag = $('[data-bag]');
  let bagN = 0, orderT;
  if (orderBtn) orderBtn.addEventListener('click', () => {
    bagN += 1; bag.textContent = bagN; bag.classList.add('on');
    orderBtn.textContent = 'Ajouté au panier'; orderBtn.classList.add('done');
    clearTimeout(orderT); orderT = setTimeout(() => { orderBtn.textContent = 'Commander'; orderBtn.classList.remove('done'); }, 1400);
  });
  const tileBtn = $('[data-stamp-target="tile"]'), tileHint = $('[data-tile-hint]');
  if (tileBtn) tileBtn.addEventListener('click', () => {
    const pass = tileBtn.querySelector('.pass'), box = pass.querySelector('.o-stamps');
    let n = +box.dataset.stamps;
    n = n >= 10 ? 0 : n + 1;
    renderStamps(box, n); stampPop(pass);
    pass.querySelector('[data-pass-n]').textContent = n;
    tileHint.textContent = n === 10 ? 'Dix tampons : boisson offerte !' : n === 0 ? 'Nouvelle carte, on recommence' : `Tampon ajouté · ${n}/10`;
  });

  /* Services : seul le panneau visible est accessible au clavier */
  fvs.forEach((f, j) => { f.inert = !f.classList.contains('on'); f.setAttribute('aria-hidden', !f.classList.contains('on')); });
  const ping = el => { if (!el || reduce) return; el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); };

  /* Services · fidélité : la carte du panneau se touche */
  const ffBtn = $('[data-ff-pass]');
  if (ffBtn) ffBtn.addEventListener('click', () => {
    const pass = ffBtn.querySelector('.pass'), box = pass.querySelector('.o-stamps');
    let n = +box.dataset.stamps; n = n >= 10 ? 0 : n + 1;
    renderStamps(box, n); stampPop(pass);
    pass.querySelector('[data-pass-n]').textContent = n;
    const left = 10 - n;
    $('[data-ff-note]').textContent = n === 10 ? 'Votre boisson est offerte. Montrez votre carte au comptoir.' : n === 0 ? 'Bienvenue ! Votre nouvelle carte est prête.' : `Plus que ${left} tampon${left > 1 ? 's' : ''} avant votre boisson offerte.`;
    ping($('[data-ff-scan]'));
  });

  /* Services · application : le créneau libre se réserve */
  const slot = $('[data-book]');
  if (slot) slot.addEventListener('click', () => {
    const on = slot.getAttribute('aria-pressed') !== 'true';
    slot.setAttribute('aria-pressed', on); slot.classList.toggle('booked', on);
    $('[data-slot-name]').textContent = on ? 'M. Lefèvre' : 'Créneau libre';
    $('[data-slot-sub]').textContent = on ? '1re séance' : 'Touchez pour simuler une réservation';
    $('[data-slot-tag]').hidden = !on;
    $('[data-ap-n]').textContent = on ? 7 : 6;
    $('[data-ap-free]').textContent = on ? 0 : 1;
    $('[data-ap-stat-t]').textContent = on ? 'Nouvelle réservation' : 'Rappel SMS envoyé';
    $('[data-ap-stat-s]').textContent = on ? 'M. Lefèvre · 15 h 30, confirmée par SMS' : 'Mme Petit · séance de 14 h';
    ping($('[data-ap-stat]'));
  });

  /* Bento · assistant IA d'exemple : on pose une question, il répond */
  (() => {
    const log = $('[data-bot-log]'); if (!log) return;
    const QA = [
      ['Vous êtes ouverts dimanche ?', 'Oui, de 7 h à 13 h. Vous pouvez aussi commander la veille sur le site.'],
      ['Je peux commander un gâteau pour samedi ?', 'Bien sûr : les gâteaux se commandent 48 h à l’avance. Je vous ouvre le formulaire ?'],
      ['Un devis pour 40 personnes ?', 'Je prépare le devis pour 40 parts. Maison Arlette le relit avant de vous l’envoyer.'],
    ];
    const btns = $$('.bot-q [data-q]'); let tm = [], touched = false;
    const bubble = (cls, text) => { const d = document.createElement('div'); d.className = 'msg ' + cls; if (text) d.textContent = text; log.appendChild(d); return d; };
    function ask(i) {
      tm.forEach(clearTimeout); tm = [];
      btns.forEach(b => b.setAttribute('aria-pressed', +b.dataset.q === i));
      log.replaceChildren();
      const [q, a] = QA[i];
      bubble('me', q);
      if (reduce) { bubble('ai', a); return; }
      tm.push(setTimeout(() => {
        const t = bubble('ai'); t.innerHTML = '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>';
        tm.push(setTimeout(() => { t.textContent = a; }, 1100));
      }, 350));
    }
    btns.forEach(b => b.addEventListener('click', () => { touched = true; ask(+b.dataset.q); }));
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      ask(0);
      if (!reduce) [5200, 10400].forEach((ms, k) => setTimeout(() => { if (!touched) ask(k + 1); }, ms));
    }, { threshold: .5 });
    io.observe(log.closest('.tile'));
  })();

  /* Bento · design : couleur et typographie d'exemple */
  (() => {
    const aa = $('[data-aa]'), sw = $$('.sw button'); if (!aa) return;
    sw.forEach(b => b.addEventListener('click', () => {
      sw.forEach(x => x.setAttribute('aria-pressed', x === b));
      aa.style.setProperty('--c', getComputedStyle(b).getPropertyValue('--c'));
      aa.dataset.font = b.dataset.font;
    }));
  })();

  /* Services · site d'exemple : les gîtes se touchent */
  const wbImgs = $$('[data-wb-img]'), wbTitles = $$('[data-wb-title]'), wbBtns = $$('[data-gite]');
  const WB0 = { src: wbImgs.length ? wbImgs[0].getAttribute('src') : '', title: wbTitles.length ? wbTitles[0].innerHTML : '' };
  wbBtns.forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    wbBtns.forEach(x => x.setAttribute('aria-pressed', x === b && on));
    const src = on ? b.querySelector('img').getAttribute('src') : WB0.src;
    wbImgs.forEach(img => { img.style.opacity = 0; setTimeout(() => { img.src = src; img.style.opacity = 1; }, reduce ? 0 : 250); });
    wbTitles.forEach(t => (t.innerHTML = on ? b.dataset.title : WB0.title));
  }));

  /* ═══════════════════════════════════════════════════════════════════════════
     FIDÉLITÉ — démonstration : mécanique au choix, quatre scènes, passages en caisse
     ═══════════════════════════════════════════════════════════════════════════ */
  const fid = (() => {
    const stage = $('#fidStage');
    if (!stage) return null;
    const scenes = $$('#fidStage .sc'), steps = $$('#fidSteps button'), live = $('#fidLive');
    const passes = $$('#fidStage .pass'), seg = $('#fidSeg'), segBtns = [...seg.querySelectorAll('button')], thumb = seg.querySelector('.thumb');
    const MODES = {
      stamps: { lbl: 'Tampons', max: '/10', reward: 'Boisson offerte', intro: 'Tampons : un tampon par passage, la dixième boisson est offerte.',
        done: 'Votre boisson est offerte. Montrez votre carte au comptoir.' },
      points: { lbl: 'Points', max: '', reward: '100 pts : boisson offerte', intro: 'Points : 25 points par passage, une boisson offerte à 100 points.',
        done: '100 points : votre boisson est offerte. Montrez votre carte au comptoir.' },
      tiers: { lbl: 'Visites', max: '', reward: 'Avantages par palier', intro: 'Paliers : plus le client revient, plus il monte. Habitué à 5 visites, Ami à 10.',
        done: 'Vous passez au palier Habitué. Une attention vous attend au comptoir.' },
    };
    let mode = 'stamps', n = 0, scene = 0, rewarded = false, touched = false, timer = null;

    function show(i) {
      scene = i;
      scenes.forEach((s, j) => s.classList.toggle('on', j === i));
      steps.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    }
    function value() { return mode === 'points' ? n * 25 : n; }
    function paint(pop) {
      const m = MODES[mode];
      passes.forEach(p => {
        p.dataset.mode = mode;
        p.querySelectorAll('[data-pass-lbl]').forEach(e => (e.textContent = m.lbl));
        p.querySelectorAll('[data-pass-max]').forEach(e => (e.textContent = m.max));
        p.querySelectorAll('[data-pass-n]').forEach(e => (e.textContent = value()));
        p.querySelectorAll('[data-reward]').forEach(e => (e.textContent = m.reward));
        renderStamps(p.querySelector('.o-stamps'), Math.min(n, 10));
        const pts = n * 25;
        p.querySelectorAll('[data-pts]').forEach(e => (e.textContent = pts));
        p.querySelectorAll('.o-points .bar i').forEach(e => e.style.setProperty('--w', Math.min(100, pts) + '%'));
        p.querySelectorAll('[data-pts-next]').forEach(e => (e.textContent = pts >= 100 ? 'Récompense débloquée' : `Encore ${100 - pts} pts avant la récompense`));
        const tier = n >= 10 ? 2 : n >= 5 ? 1 : 0;
        p.querySelectorAll('[data-tier]').forEach(e => e.classList.toggle('on', +e.dataset.tier === tier));
      });
      if (pop) { const main = $('[data-pass="main"]'); stampPop(main); main.classList.remove('bump'); void main.offsetWidth; main.classList.add('bump'); }
    }
    function say(t) { live.textContent = t; }
    function reachedNow() { return mode === 'stamps' ? n === 10 : mode === 'points' ? n * 25 === 100 : n === 5; }
    function scan() {
      clearTimeout(timer);
      if (rewarded) { n = 0; rewarded = false; }
      if (scene !== 1) { show(1); timer = setTimeout(scan, reduce ? 0 : 420); return; }
      n += 1; paint(true);
      const v = value();
      if (reachedNow()) {
        rewarded = true;
        say(mode === 'tiers' ? 'Cinquième visite : palier Habitué atteint.' : 'Récompense débloquée : la notification arrive.');
        $('[data-notif]').textContent = MODES[mode].done;
        timer = setTimeout(() => show(2), reduce ? 0 : 900);
      } else {
        say(mode === 'stamps' ? `Passage validé : ${v} tampon${v > 1 ? 's' : ''} sur 10.` : mode === 'points' ? `Passage validé : ${v} points.` : `Passage validé : ${v} visite${v > 1 ? 's' : ''}.`);
      }
    }
    function reset(msg) { clearTimeout(timer); n = 0; rewarded = false; paint(); show(0); say(msg || 'Carte remise à zéro. Le client scanne le QR code pour l’ajouter.'); }
    function moveThumb(b) { thumb.style.width = b.offsetWidth + 'px'; thumb.style.transform = `translateX(${b.offsetLeft - 4}px)`; }
    segBtns.forEach(b => b.addEventListener('click', () => {
      touched = true;
      segBtns.forEach(x => x.setAttribute('aria-pressed', x === b)); moveThumb(b);
      mode = b.dataset.mode; n = 0; rewarded = false; paint(); if (scene !== 1) show(1);
      say(MODES[mode].intro);
    }));
    steps.forEach((b, i) => b.addEventListener('click', () => { touched = true; clearTimeout(timer); show(i); }));
    $('#fidScan').addEventListener('click', () => { touched = true; scan(); });
    $('[data-fid-scan]').addEventListener('click', () => { touched = true; scan(); });
    $('[data-fid-add]').addEventListener('click', () => { touched = true; show(1); say('Carte ajoutée au Wallet. Validez un passage.'); });
    $('#fidReset').addEventListener('click', () => { touched = true; reset(); });
    paint(); show(0);
    requestAnimationFrame(() => moveThumb(segBtns[0]));
    addEventListener('resize', () => moveThumb(segBtns.find(b => b.getAttribute('aria-pressed') === 'true')));
    if (document.fonts) document.fonts.ready.then(() => moveThumb(segBtns.find(b => b.getAttribute('aria-pressed') === 'true')));

    /* À la première apparition, la démonstration se lance seule (une fois, sans boucle) tant qu'on n'y a pas touché */
    if (!reduce) {
      const auto = [[900, () => { show(1); say('Carte ajoutée au Wallet.'); }], [2200, scan], [3300, scan], [4400, scan]];
      const io = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        auto.forEach(([ms, fn]) => setTimeout(() => { if (!touched) fn(); }, ms));
      }, { threshold: .55 });
      io.observe(stage);
    }
    return { scan, reset };
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
     RÉALISATIONS — filtres, carrousel, films joués quand ils sont visibles,
     diaporamas de captures, fenêtre de détail avec le son
     ═══════════════════════════════════════════════════════════════════════════ */
  const gal = $('#gallery'), allCards = $$('#gallery .proj'), dotsEl = $('#dots'), playBtn = $('#play'), playIc = $('#playIc');
  let vis = allCards.slice(), cur = 0, playing = !reduce, t = 0, last = 0, dots = [], hover = false, dlgOpen = false;
  function setDot(i) { cur = i; dots.forEach((d, j) => { d.classList.toggle('on', j === i); d.setAttribute('aria-selected', j === i); if (j !== i) d.style.setProperty('--p', 0); }); }
  function buildDots() {
    dotsEl.replaceChildren();
    dots = vis.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', c.querySelector('.proj-id b').textContent);
      b.addEventListener('click', () => { go(i); t = 0; });
      dotsEl.appendChild(b); return b;
    });
    setDot(0);
  }
  function go(i) { if (!vis[i]) return; gal.scrollTo({ left: vis[i].offsetLeft - vis[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); setDot(i); }
  buildDots();
  let st; gal.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => {
    const x = gal.scrollLeft; let best = 0, bd = 1e9; vis.forEach((c, i) => { const d = Math.abs(c.offsetLeft - vis[0].offsetLeft - x); if (d < bd) { bd = d; best = i; } });
    if (best !== cur) { setDot(best); t = 0; }
  }, 80); }, { passive: true });
  const setPlay = v => {
    playing = v; playBtn.setAttribute('aria-label', v ? 'Mettre en pause' : 'Lire');
    playIc.innerHTML = v ? '<rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/>' : '<path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5z"/>';
  };
  setPlay(playing);
  playBtn.addEventListener('click', () => setPlay(!playing));
  gal.addEventListener('pointerdown', () => setPlay(false));
  gal.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  gal.addEventListener('pointerleave', () => { hover = false; });
  let galVisible = false;
  new IntersectionObserver(es => { galVisible = es[0].isIntersecting; }, { threshold: .4 }).observe(gal);
  (function tick(now) {
    const dt = last ? now - last : 0; last = now;
    if (playing && galVisible && !hover && !dlgOpen && !document.hidden) { t += dt / 8000; if (t >= 1) { t = 0; go((cur + 1) % vis.length); } }
    if (dots[cur]) dots[cur].style.setProperty('--p', t);
    requestAnimationFrame(tick);
  })(0);

  /* Filtres */
  const chips = $$('#chips button');
  chips.forEach(b => b.addEventListener('click', () => {
    chips.forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    allCards.forEach(c => { c.hidden = f !== 'tout' && !c.dataset.cat.split(' ').includes(f); });
    vis = allCards.filter(c => !c.hidden);
    gal.scrollTo({ left: 0 }); t = 0; buildDots();
  }));

  /* Films : chargés et joués seulement quand la carte est à l'écran (sans le son) */
  const vids = $$('#gallery video');
  const vio = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && !reduce && !dlgOpen) {
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      const p = v.play(); if (p) p.catch(() => {});
    } else v.pause();
  }), { threshold: .6 });
  vids.forEach(v => vio.observe(v));

  /* Diaporamas de captures (GoRun, Sténo) */
  function slideshow(box, ms = 2600) {
    const imgs = [...box.querySelectorAll('img')];
    let k = 0, id = null;
    const stepIt = d => { imgs[k].classList.remove('on'); k = (k + d + imgs.length) % imgs.length; imgs[k].classList.add('on'); };
    return { start() { if (!id && !reduce) id = setInterval(() => stepIt(1), ms); }, stop() { clearInterval(id); id = null; }, step: stepIt };
  }
  const sio = new IntersectionObserver(es => es.forEach(en => { const s = en.target._show; if (en.isIntersecting && !dlgOpen) s.start(); else s.stop(); }), { threshold: .6 });
  $$('#gallery [data-slides]').forEach(box => { box._show = slideshow(box); sio.observe(box); });

  /* Fenêtre de détail */
  const dlg = $('#dlg'), dlgMedia = $('#dlgMedia'), dlgTxt = $('#dlgTxt');
  let dlgShow = null, lastFocus = null;
  function openProj(card) {
    lastFocus = document.activeElement;
    vids.forEach(v => v.pause());
    $$('#gallery [data-slides]').forEach(b => b._show.stop());
    const media = card.querySelector('.proj-media'), v = media.querySelector('video');
    dlgMedia.replaceChildren();
    if (v) {
      const nv = document.createElement('video');
      Object.assign(nv, { src: v.dataset.src, poster: v.getAttribute('poster'), controls: true, playsInline: true, preload: 'auto' });
      dlgMedia.appendChild(nv);
      const p = nv.play(); if (p) p.catch(() => {});
    } else {
      const box = document.createElement('div');
      box.className = 'slides';
      media.querySelectorAll('img').forEach((im, i) => { const c = im.cloneNode(); c.className = i ? '' : 'on'; c.loading = 'eager'; box.appendChild(c); });
      const nav = document.createElement('div');
      nav.className = 'dlg-nav';
      nav.innerHTML = '<button type="button" aria-label="Écran précédent">‹</button><button type="button" aria-label="Écran suivant">›</button>';
      dlgMedia.append(box, nav);
      dlgShow = slideshow(box, 3200);
      const [prev, next] = nav.querySelectorAll('button');
      prev.addEventListener('click', () => { dlgShow.stop(); dlgShow.step(-1); });
      next.addEventListener('click', () => { dlgShow.stop(); dlgShow.step(1); });
      dlgShow.start();
    }
    const id = card.querySelector('.proj-id').cloneNode(true);
    const h = document.createElement('h3'); h.id = 'dlgTitle'; h.textContent = card.querySelector('h3').textContent;
    const p = document.createElement('p'); p.textContent = card.querySelector('.proj-txt>p').textContent;
    const facts = card.querySelector('.proj-facts').cloneNode(true);
    const note = document.createElement('p'); note.className = 'dlg-small';
    note.textContent = !v ? 'Captures des vraies interfaces, avec des données de démonstration fictives.'
      : 'Film tiré des vraies interfaces, avec des données de démonstration fictives.' + (v.hasAttribute('data-muet') ? '' : ' Réglez le son avec les commandes du lecteur.');
    const cta = document.createElement('a'); cta.href = '#contact'; cta.className = 'btn btn-blue'; cta.dataset.need = 'c-app'; cta.textContent = 'Un projet comme celui-ci ?';
    cta.addEventListener('click', () => { needPick('c-app'); dlg.close(); });
    dlgTxt.replaceChildren(id, h, p, facts, note, cta);
    dlgOpen = true; document.body.classList.add('dlg-open');
    dlg.showModal();
  }
  dlg.addEventListener('close', () => {
    dlgOpen = false; document.body.classList.remove('dlg-open');
    const v = dlgMedia.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    if (dlgShow) { dlgShow.stop(); dlgShow = null; }
    dlgMedia.replaceChildren();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('#dlgClose').addEventListener('click', () => dlg.close());
  $$('#gallery .card-open').forEach(b => b.addEventListener('click', () => openProj(b.closest('.proj'))));
  $$('[data-open]').forEach(b => b.addEventListener('click', () => { const c = $('#p-' + b.dataset.open); if (c) openProj(c); }));

  /* Lien direct vers une réalisation (/#p-gorun, anciennes pages /realisations/<app>/) : la carte s'affiche et s'ouvre */
  function fromHash() {
    const m = /^#p-[a-z0-9-]+$/.test(location.hash) && $(location.hash);
    if (!m || !m.classList.contains('proj')) return;
    $('#realisations').scrollIntoView({ block: 'start' });
    const i = vis.indexOf(m); if (i >= 0) { gal.scrollTo({ left: m.offsetLeft - vis[0].offsetLeft }); setDot(i); }
    setPlay(false); openProj(m);
  }
  fromHash();
  addEventListener('hashchange', fromHash);


  /* comparateur pros / particuliers */
  const seg = $('#seg'), thumb = seg.querySelector('.thumb'), segBtns = [...seg.querySelectorAll('button')], cmp = $('#cmp');
  function fill(k) {
    cmp.querySelectorAll('[data-pro]').forEach(el => {
      const v = el.dataset[k];
      if (el.tagName === 'UL') el.innerHTML = v.split('|').map(x => `<li>${x}</li>`).join(''); else el.textContent = v;
    });
  }
  function moveThumb(b) { thumb.style.width = b.offsetWidth + 'px'; thumb.style.transform = `translateX(${b.offsetLeft - 4}px)`; }
  function pick(b) {
    if (b.getAttribute('aria-pressed') === 'true') return;
    segBtns.forEach(x => x.setAttribute('aria-pressed', x === b)); moveThumb(b);
    cmp.classList.add('swap'); setTimeout(() => { fill(b.dataset.k); cmp.classList.toggle('part', b.dataset.k === 'part'); cmp.classList.remove('swap'); }, 250);
  }
  segBtns.forEach(b => b.addEventListener('click', () => pick(b)));
  $$('[data-seg]').forEach(a => a.addEventListener('click', () => pick(segBtns.find(b => b.dataset.k === a.dataset.seg))));
  fill('pro'); moveThumb(segBtns[0]);
  addEventListener('resize', () => moveThumb(segBtns.find(b => b.getAttribute('aria-pressed') === 'true')));
  document.fonts && document.fonts.ready.then(() => moveThumb(segBtns.find(b => b.getAttribute('aria-pressed') === 'true')));

  /* Liens « Demander un devis » : le besoin est coché d'avance dans le formulaire */
  let needTouched = false;
  $$('#form [name=b]').forEach(i => i.addEventListener('change', () => { needTouched = true; }));
  function needPick(id) {
    const box = document.getElementById(id);
    if (!box) return;
    if (!needTouched) $$('#form [name=b]').forEach(i => { i.checked = false; });
    box.checked = true;
  }
  $$('a[data-need]').forEach(a => a.addEventListener('click', () => needPick(a.dataset.need)));

  /* ═══════════════════════════════════════════════════════════════════════════
     FORMULAIRE — rien ne passe par le site : il prépare l'e-mail dans la
     messagerie du visiteur (comme le promet la page Confidentialité).
     ═══════════════════════════════════════════════════════════════════════════ */
  const DEST = 'mtxstudio@proton.me';
  const form = $('#form'), status = $('#status');
  const fName = $('#f-name'), fMail = $('#f-mail'), fMsg = $('#f-msg');
  const say = (cls, ...parts) => { status.className = `status ${cls}`; status.replaceChildren(...parts); };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = fName.value.trim(), mail = fMail.value.trim(), msg = fMsg.value.trim();
    if (!name) { say('err', 'Indiquez votre nom.'); fName.focus(); return; }
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { say('err', 'Vérifiez votre adresse e-mail.'); fMail.focus(); return; }
    const labelOf = i => i.nextElementSibling.textContent;
    const profil = labelOf(form.querySelector('[name=profil]:checked'));
    const besoin = $$('#form [name=b]:checked').map(labelOf).join(', ') || 'Non précisé';
    const subject = `Demande de projet : ${besoin}`;
    const body = `Bonjour,\n\n${msg || 'Je voudrais parler de mon projet.'}\n\nProfil : ${profil}\nBesoin : ${besoin}\n\n${name}${mail ? `\n${mail}` : ''}\n`;
    const href = `mailto:${DEST}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const a = document.createElement('a'); a.href = href; a.textContent = 'ouvrez-la ici';
    say('ok', 'Votre messagerie s’ouvre avec la demande rédigée : il ne reste qu’à l’envoyer. Rien ne s’ouvre ? ', a, '.');
    location.href = href;
  });

  /* copier l'e-mail */
  const cb = $('#copy');
  cb.addEventListener('click', () => {
    const sel = () => { const r = document.createRange(); r.selectNodeContents($('#mail')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); cb.textContent = 'Sélectionné'; };
    try { navigator.clipboard.writeText($('#mail').textContent).then(() => { cb.textContent = 'Copié'; setTimeout(() => cb.textContent = 'Copier', 1600); }, sel); } catch (e) { sel(); }
  });

  /* Navigation : la section en cours est mise en avant */
  const navLinks = $$('.nav-links a');
  const secIO = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['services', 'fidelite', 'realisations', 'formules', 'methode', 'studio', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) secIO.observe(s); });
})();
