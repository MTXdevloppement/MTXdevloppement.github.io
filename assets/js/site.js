/* MTX Développement · v5 — script de la page (base : test.html). Aucune dépendance, aucune requête vers un service tiers. */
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

  /* Fidélité · au-delà du tampon (v5.1) : le coupon d'exemple se consomme, les canaux se cochent */
  (() => {
    const cp = $('[data-coupon]'), hint = $('[data-coupon-hint]');
    if (cp) cp.addEventListener('click', () => {
      const used = cp.classList.toggle('used');
      cp.setAttribute('aria-pressed', used);
      if (hint) hint.textContent = used ? 'Offre utilisée · touchez pour la rendre' : 'Touchez l’offre';
    });
    $$('.fx-tg').forEach(t => t.addEventListener('click', () => t.setAttribute('aria-checked', t.getAttribute('aria-checked') !== 'true')));
  })();

  /* Fidélité · une carte pour chaque commerce (v5.2) : le passe Wallet change de métier.
     ▸ Modifier les exemples : tableau METIERS (enseignes fictives). pc, pf, pl : fond, texte et libellés du passe ;
       art : dégradé de la bande ; ic : icône du sprite (#ic-…) ; mode : 'stamps' | 'points' | 'tiers'. */
  (() => {
    const pass = $('#mxPass'), chips = $$('#mxChips button'); if (!pass) return;
    const card = pass.parentElement, vis = $('#mxVis'), art = pass.querySelector('.mx-art'), use = art.querySelector('use');
    const stamps = pass.querySelector('.o-stamps'), bar = pass.querySelector('.o-points .bar i'), tiers = [...pass.querySelectorAll('.o-tiers span')];
    const METIERS = {
      boulangerie: { nom: 'Fournil Aurore', l: 'F', pc: '#3b2412', pf: '#fbe9cf', pl: '#d9a86c', art: 'linear-gradient(135deg,#e7a95e,#9a5420)', g: 'rgba(231,169,94,.3)', ic: 'pain',
        mode: 'stamps', n: 7, lbl: 'Baguettes', val: '7/10', rec: 'La 11<sup>e</sup> baguette offerte.', rec2: 'La 11e baguette offerte',
        meca: 'Tampons : un par passage, au rythme du pain quotidien.', moment: 'Un petit mot après 7 jours sans passage.' },
      coiffeur: { nom: 'Atelier Sillage', l: 'S', pc: '#1f2433', pf: '#e9ecf5', pl: '#9aa6c7', art: 'linear-gradient(135deg,#7b8bc4,#262c45)', g: 'rgba(123,139,196,.32)', ic: 'ciseaux',
        mode: 'tiers', tier: 1, tiers: [['Membre', 'dès 1 visite'], ['Habitué', '4 visites'], ['Fidèle', '8 visites']], lbl: 'Palier', val: 'Habitué',
        rec: 'Un soin offert au palier Fidèle.', rec2: 'Un soin offert',
        meca: 'Paliers : les visites sont espacées, chaque palier ouvre un avantage.', moment: 'Une invitation six semaines après la dernière coupe.' },
      pizzeria: { nom: 'Pizzeria Brace', l: 'B', pc: '#3a0f0c', pf: '#fde8d8', pl: '#f08a5d', art: 'linear-gradient(135deg,#e2552d,#7a1a10)', g: 'rgba(226,85,45,.28)', ic: 'pizza',
        mode: 'points', pts: 80, max: 100, lbl: 'Points', val: '80', rec: 'Une pizza offerte à 100 points.', rec2: 'Une pizza à 100 pts',
        meca: 'Points : un par euro, les grandes tablées comptent davantage.', moment: 'Le vendredi, juste avant le service du soir.' },
      fleuriste: { nom: 'Atelier Pétale', l: 'P', pc: '#1d3326', pf: '#eaf5ec', pl: '#8cc79f', art: 'linear-gradient(135deg,#f29bb8,#3f7a52)', g: 'rgba(242,155,184,.28)', ic: 'fleur',
        mode: 'points', pts: 120, max: 150, lbl: 'Points', val: '120', rec: 'Un bouquet offert à 150 points.', rec2: 'Un bouquet à 150 pts',
        meca: 'Points : du brin de muguet au bouquet de mariage, chaque euro compte.', moment: 'Quelques jours avant la fête des mères.' },
      epicerie: { nom: 'Maison Zeste', l: 'Z', pc: '#2e2a0e', pf: '#fff6c9', pl: '#e3c84a', art: 'linear-gradient(135deg,#ffd84d,#c48a00)', g: 'rgba(255,216,77,.28)', ic: 'citron',
        mode: 'stamps', n: 4, lbl: 'Passages', val: '4/10', rec: 'Un pot de confiture offert.', rec2: 'Une confiture offerte',
        meca: 'Tampons : un dès 15 € d’achat, pour les paniers gourmands.', moment: 'À l’arrivée des agrumes de saison.' },
      sport: { nom: 'Club Élan', l: 'É', pc: '#0c2233', pf: '#e3f2fb', pl: '#5fb4e5', art: 'linear-gradient(135deg,#2fa3e6,#0b3d63)', g: 'rgba(47,163,230,.28)', ic: 'halteres',
        mode: 'tiers', tier: 1, tiers: [['Débutant', '1 séance'], ['Régulier', '12 séances'], ['Assidu', '30 séances']], lbl: 'Palier', val: 'Régulier',
        rec: 'Une séance de coaching au palier Assidu.', rec2: 'Un coaching offert',
        meca: 'Paliers : la régularité récompensée, séance après séance.', moment: 'Un encouragement après 10 jours sans séance.' }
    };
    const put = (k, v, html) => $$(`[data-mx="${k}"]`).forEach(e => { if (html) e.innerHTML = v; else e.textContent = v; });
    function show(key, anim) {
      const m = METIERS[key]; if (!m) return;
      ['pc', 'pf', 'pl'].forEach(k => pass.style.setProperty('--' + k, m[k]));
      pass.dataset.mode = m.mode;
      art.style.setProperty('--art', m.art); use.setAttribute('href', '#ic-' + m.ic);
      vis.style.setProperty('--g', m.g);
      ['l', 'nom', 'lbl', 'val', 'rec2', 'meca', 'moment'].forEach(k => put(k, m[k]));
      put('rec', m.rec, true);   // texte du tableau ci-dessus uniquement (exposant « e »)
      if (m.mode === 'stamps') renderStamps(stamps, m.n);
      if (m.mode === 'points') {
        put('pts', m.pts); bar.style.setProperty('--w', Math.round(m.pts / m.max * 100) + '%');
        put('next', `Encore ${m.max - m.pts} pts avant la récompense`);
      }
      if (m.mode === 'tiers') tiers.forEach((t, i) => { t.innerHTML = `${m.tiers[i][0]}<small>${m.tiers[i][1]}</small>`; t.classList.toggle('on', i <= m.tier); });
      if (anim && !reduce) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
    }
    chips.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      chips.forEach(x => x.setAttribute('aria-pressed', x === b));
      show(b.dataset.metier, true);
    }));
    show('boulangerie', false);
  })();

  /* Fidélité · jeu de bienvenue (v5.2) : roue d'exemple du Café Lumen.
     Les parts du SVG sont proportionnelles aux chances : un angle tiré au hasard désigne donc chaque lot avec sa
     vraie probabilité. Sur une vraie carte, le tirage se fait sur le serveur, une partie par carte.
     ▸ PARTS : mêmes parts, dans le même ordre que le SVG (degrés depuis le haut, sens horaire). */
  (() => {
    const disc = $('#jxDisc'), btn = $('#jxSpin'), res = $('#jxRes'), prize = $('#jxPrize'); if (!disc) return;
    const ptr = $('.jx-ptr'), lotEl = prize.querySelector('[data-jx-lot]');
    const PARTS = [
      { de: 0, a: 72, lot: 'Café offert' }, { de: 72, a: 144, lot: null },
      { de: 144, a: 198, lot: '−10 % sur le comptoir' }, { de: 198, a: 252, lot: 'Cookie offert' },
      { de: 252, a: 324, lot: null }, { de: 324, a: 360, lot: 'Dessert offert' }
    ];
    const DUREE = 5000;   // ms, comme la transition de .jx-disc
    let rot = 0, busy = false;
    btn.addEventListener('click', () => {
      if (busy) return;
      busy = true; btn.setAttribute('aria-disabled', 'true');
      prize.classList.remove('on');
      const tirage = Math.random() * 360, part = PARTS.find(p => tirage >= p.de && tirage < p.a) || PARTS[0];
      const w = part.a - part.de, phi = part.de + w * (.12 + .76 * ((tirage - part.de) / w));   // jamais pile sur une frontière
      rot += 360 * 5 + ((360 - ((rot + phi) % 360)) % 360);
      res.textContent = 'La roue tourne…';
      disc.style.transform = `rotate(${rot}deg)`;
      setTimeout(() => {
        busy = false; btn.removeAttribute('aria-disabled'); btn.textContent = 'Rejouer';
        if (!reduce) { ptr.classList.remove('hit'); void ptr.getBoundingClientRect(); ptr.classList.add('hit'); }
        if (part.lot) {
          lotEl.textContent = part.lot; prize.classList.add('on');
          res.textContent = `Gagné : ${part.lot.toLowerCase()}. Le lot s’ajoute à la carte et se remet en caisse.`;
        } else res.textContent = 'Perdu cette fois. Sur une vraie carte, c’est une partie par client ; ici, rejouez à volonté.';
      }, reduce ? 300 : DUREE);
    });
  })();

  /* Bento · design : couleur et typographie d'exemple */
  (() => {
    const aa = $('[data-aa]'), sw = $$('.sw button'); if (!aa) return;
    sw.forEach(b => b.addEventListener('click', () => {
      sw.forEach(x => x.setAttribute('aria-pressed', x === b));
      aa.style.setProperty('--c', b.style.getPropertyValue('--c'));   // valeur brute : « var(--fg) » suit le thème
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
     FILM DE LA FIDÉLITÉ — assets/video/fidelite.mp4, dans la section Fidélité
     Il se lance sans le son quand la moitié du film est à l'écran, s'arrête quand il en sort ou que l'onglet est
     caché, puis reprend où il en était. Il ne boucle pas : il reste sur son dernier plan. « Avec le son » le reprend
     au début avec sa musique, comme dans les fiches des réalisations. Les commandes sont celles du navigateur : si le
     visiteur met en pause, le film ne repart pas de lui-même ; s'il a mis le son, le film ne reprend pas non plus tout
     seul en revenant à l'écran.
     Pas de lancement automatique en mouvement réduit, en économie de données, ni si le navigateur le refuse (iPhone en
     mode économie d'énergie) : l'affiche devient un bouton « Lire le film », qui lance le film avec le son (c'est un
     geste du visiteur), et les commandes du navigateur apparaissent alors. Le fichier n'est chargé qu'à la première
     lecture (preload="none"). Sans ce script : l'affiche et les commandes du navigateur (attribut controls).
     ═══════════════════════════════════════════════════════════════════════════ */
  (() => {
    const box = $('#fidFilm');
    if (!box) return;
    const v = box.querySelector('video'), son = box.querySelector('.fm-son'), lire = box.querySelector('.fm-play');
    let auto = !reduce && !(navigator.connection && navigator.connection.saveData);
    let inView = false, held = false, ours = false;   // held : arrêté par le visiteur, ou film fini ; ours : pause posée par ce script
    const mute = on => { v.muted = v.defaultMuted = on; v.toggleAttribute('muted', on); };   // Safari sur iPhone lit aussi l'attribut
    function manual() {   // pas de lecture automatique : l'affiche et son bouton, à la place des commandes du navigateur
      auto = false; mute(false); son.hidden = true;
      if (!v.played.length) { v.controls = false; lire.hidden = false; }
    }
    function sync() {
      const shown = inView && !document.hidden;
      if (auto && shown && !held && v.muted && v.paused) {
        v.play().catch(e => { if (e.name === 'NotAllowedError') manual(); });   // AbortError : une pause est arrivée avant la première image
      } else if (!shown && !v.paused) { ours = true; v.pause(); }
    }
    if (auto) { mute(true); son.hidden = false; } else manual();
    v.addEventListener('play', () => { held = false; lire.hidden = true; v.controls = true; });
    v.addEventListener('pause', () => { if (!ours) held = true; ours = false; });
    v.addEventListener('ended', () => { held = true; });
    v.addEventListener('volumechange', () => { if (!v.muted) son.hidden = true; });
    son.addEventListener('click', () => { mute(false); v.currentTime = 0; v.play().catch(() => {}); son.hidden = true; });
    lire.addEventListener('click', () => { lire.hidden = true; v.controls = true; v.play().catch(() => {}); v.focus({ preventScroll: true }); });   // le focus passe au film et à ses commandes
    new IntersectionObserver(es => { inView = es[0].isIntersecting; sync(); }, { threshold: .5 }).observe(v);
    document.addEventListener('visibilitychange', sync);
  })();

  /* ═══════════════════════════════════════════════════════════════════════════
     RÉALISATIONS — filtres, carrousel dont la carte affichée joue son film, fenêtre
     de détail ouverte sur le film de présentation, avec toutes les captures à un clic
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
      b.appendChild(document.createElement('span'));   // le point visible ; le bouton autour fait 24 px (cible tactile)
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
  gal.addEventListener('pointerdown', () => { if (!filmOk) setPlay(false); });   // avec les films, on fait défiler sans tout arrêter
  gal.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  gal.addEventListener('pointerleave', () => { hover = false; });
  let galVisible = false;
  new IntersectionObserver(es => { galVisible = es[0].isIntersecting; }, { threshold: .4 }).observe(gal);
  /* Film dans la carte : la carte affichée joue son film, sans le son, à la place de ses captures, et le carrousel passe
     à la suivante à la fin du film (la pastille se remplit avec lui). Seul le film de la carte affichée est chargé, et
     seulement quand la section est à l'écran. Sur iPhone, Safari lance de lui-même une vidéo muette (muted) lue dans
     la page (playsinline). Les captures restent, et le carrousel avance toutes les 8 s, en économie de données, si le
     navigateur refuse la lecture automatique (iPhone en mode économie d'énergie) ou si le film ne se charge pas. En
     mouvement réduit, rien ne bouge tant qu'on n'appuie pas sur Lire. Pause arrête le film et le défilement. La vidéo
     est décorative (aria-hidden) : le bouton de la carte ouvre la fiche, avec le film, ses commandes et le son. */
  let filmOk = !(navigator.connection && navigator.connection.saveData), filmCard = null;
  const films = new Map();
  function filmOf(card, make) {
    if (films.has(card) || !make) return films.get(card) || null;
    const box = card.querySelector('.shots');
    let v = null;
    if (box.dataset.film) {
      v = document.createElement('video');
      v.muted = v.defaultMuted = true;
      Object.assign(v, { playsInline: true, preload: 'auto', disablePictureInPicture: true, disableRemotePlayback: true, tabIndex: -1, className: 'shot-film' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.addEventListener('playing', () => box.classList.add('film-on'));
      v.addEventListener('ended', () => { if (!hover && vis.length > 1) go((cur + 1) % vis.length); });   // sinon il reprend au début
      v.addEventListener('error', () => { v.broken = true; box.classList.remove('film-on'); });
      v.src = box.dataset.film;
      box.appendChild(v);
    }
    films.set(card, v); return v;
  }
  function syncFilm() {
    const card = vis[cur];
    if (filmCard && filmCard !== card) {   // la carte quittée reprend ses captures, son film repartira du début
      const o = films.get(filmCard); o.pause(); if (o.readyState) o.currentTime = 0;
      filmCard.querySelector('.shots').classList.remove('film-on'); filmCard = null;
    }
    if (!card || !filmOk) return;
    const want = playing && galVisible && !dlgOpen && !document.hidden;
    const v = filmOf(card, want);
    if (!v || v.broken) return;
    filmCard = card;
    if (want && v.paused) v.play().catch(e => {
      if (e.name !== 'NotAllowedError') return;   // lecture automatique refusée : captures et défilement toutes les 8 s
      filmOk = false; card.querySelector('.shots').classList.remove('film-on');
    });
    else if (!want && !v.paused) v.pause();
  }
  (function tick(now) {
    const dt = last ? now - last : 0; last = now;
    syncFilm();
    const v = filmOk && filmCard && films.get(filmCard);
    if (v && !v.broken) t = v.duration ? v.currentTime / v.duration : 0;
    else if (playing && galVisible && !hover && !dlgOpen && !document.hidden) { t += dt / 8000; if (t >= 1) { t = 0; go((cur + 1) % vis.length); } }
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

  /* Fenêtre de détail : le film de l'app d'abord, puis toutes ses captures à un clic */
  const dlg = $('#dlg'), dlgMedia = $('#dlgMedia'), dlgTxt = $('#dlgTxt');
  let lastFocus = null;
  const de = n => (/^[aeiouyhéèêàâîôû]/i.test(n) ? 'd’' : 'de ') + n;   // « d’Escale », « de GoRun »
  function stripOf(card) {
    const box = card.querySelector('.shots'), key = card.dataset.key, name = card.querySelector('.proj-id b').textContent;
    const strip = document.createElement('div'); strip.className = 'dlg-strip';
    strip.setAttribute('aria-label', `Captures d’écran ${de(name)}`); strip.tabIndex = 0;
    box.dataset.shots.split(';').forEach((it, i) => {
      const [k, alt] = it.split('|');
      const fig = document.createElement('figure');
      const im = document.createElement('img');
      Object.assign(im, { src: `assets/img/ecrans/${key}-${i + 1}.webp`, alt: `${name} : ${alt}`, decoding: 'async' });
      im.className = 'shot shot-' + k;
      const cap = document.createElement('figcaption'); cap.textContent = alt;
      fig.append(im, cap); strip.appendChild(fig);
    });
    return strip;
  }
  /* La fiche s'ouvre sur le film, lancé sans le son ; « Avec le son » le reprend au début avec sa musique.
     Sur iPhone, Safari ne lance une vidéo d'elle-même que si elle est muette (attribut muted) et lue dans la page
     (playsinline) ; play() est appelé pendant le toucher qui ouvre la fiche, ce que Safari accepte même en mode
     économie d'énergie. Le film se lance aussi en mouvement réduit : c'est le contenu que l'on vient d'ouvrir, et
     ses commandes permettent de l'arrêter. */
  const NOTE_FILM = 'Film de présentation tiré de l’app, avec des données de démonstration fictives.';
  const NOTE_SHOTS = 'Captures d’écran de l’app, avec des données de démonstration fictives. Faites défiler pour voir les autres écrans.';
  function showFilm(card, btn, note) {
    const box = card.querySelector('.shots'), name = card.querySelector('.proj-id b').textContent;
    const v = document.createElement('video');
    v.muted = v.defaultMuted = true;
    Object.assign(v, { src: box.dataset.film, controls: true, playsInline: true, autoplay: true, preload: 'auto' });
    v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.setAttribute('aria-label', `Film de présentation ${de(name)}`);
    const son = document.createElement('button'); son.type = 'button'; son.className = 'dlg-son';
    son.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11"/></svg>Avec le son';
    son.addEventListener('click', () => { v.currentTime = 0; v.muted = false; v.play().catch(() => {}); son.hidden = true; });
    v.addEventListener('volumechange', () => { if (!v.muted) son.hidden = true; });
    dlgMedia.replaceChildren(v, son); dlgMedia.classList.add('is-film');
    v.play().catch(() => {});   // refus (lien direct sans toucher, en économie d'énergie) : la vidéo attend, avec ses commandes
    note.textContent = NOTE_FILM;
    const n = box.dataset.shots.split(';').length;
    btn.textContent = `Voir les captures d’écran (${n})`;
    btn.onclick = () => { v.pause(); dlgMedia.classList.remove('is-film'); dlgMedia.replaceChildren(stripOf(card)); note.textContent = NOTE_SHOTS; filmBtn(card, btn, note); };
  }
  function filmBtn(card, btn, note) {
    const dur = card.querySelector('.shots').dataset.filmDur;
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-play"/></svg>Revoir le film de présentation (${dur})`;
    btn.onclick = () => showFilm(card, btn, note);
  }
  function openProj(card) {
    lastFocus = document.activeElement;
    const id = card.querySelector('.proj-id').cloneNode(true);
    const h = document.createElement('h3'); h.id = 'dlgTitle'; h.textContent = card.querySelector('h3').textContent;
    const p = document.createElement('p'); p.textContent = card.querySelector('.proj-txt>p').textContent;
    const facts = card.querySelector('.proj-facts').cloneNode(true);
    const note = document.createElement('p'); note.className = 'dlg-small';
    // Avec un film (data-film), la fiche s'ouvre dessus et les captures sont à un clic ; sinon, les captures seules.
    let film = '';
    if (card.querySelector('.shots').dataset.film) {
      film = document.createElement('button'); film.type = 'button'; film.className = 'dlg-film';
    } else {
      dlgMedia.classList.remove('is-film'); dlgMedia.replaceChildren(stripOf(card)); note.textContent = NOTE_SHOTS;
    }
    const need = card.dataset.need || 'c-app';   // le besoin coché dans le formulaire : IA pour les outils d’IA
    const cta = document.createElement('a'); cta.href = '#contact'; cta.className = 'btn btn-blue'; cta.dataset.need = need; cta.textContent = 'Un projet comme celui-ci ?';
    cta.addEventListener('click', () => { needPick(need); dlg.close(); });
    dlgTxt.replaceChildren(id, h, p, facts, note, film, cta);
    dlgOpen = true; document.body.classList.add('dlg-open');
    dlg.showModal();
    if (film) showFilm(card, film, note);
    dlg.querySelector('.dlg-in').scrollTop = 0;
    $('#dlgClose').focus({ preventScroll: true });
  }
  dlg.addEventListener('close', () => {
    dlgOpen = false; document.body.classList.remove('dlg-open');
    const v = dlgMedia.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    dlgMedia.replaceChildren(); dlgMedia.classList.remove('is-film');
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
  const DEST = 'mtxdeveloppement@gmail.com';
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
