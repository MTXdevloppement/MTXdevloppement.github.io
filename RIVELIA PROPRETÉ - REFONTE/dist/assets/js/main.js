/* =========================================================================
   RIVELIA PROPRETÉ — interactions et motion design
   Bibliothèques (chargées avant ce module, en local) : GSAP + ScrollTrigger + SplitText, Lenis.
   Principe : le contenu est toujours accessible sans script ; le script ajoute le mouvement.
   Langage de mouvement :
     - « le geste » (power4.inOut) pour les balayages d'images, rideaux et menus ;
     - « l'arrivée » (expo.out) pour les textes et éléments qui se posent.
   ========================================================================= */

const root = document.documentElement;
const { gsap, ScrollTrigger, SplitText, Lenis } = window;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const GESTE = 'power4.inOut';
const ARRIVE = 'expo.out';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

let lenis = null;

/* ---------- Fonctions indépendantes du mouvement ---------- */

function year() {
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
}

/** En-tête : fond au défilement, masquage en descendant, couleur selon la section sous l'en-tête. */
function header() {
  const hdr = $('[data-hdr]');
  if (!hdr) return;
  let lastY = window.scrollY;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    hdr.classList.toggle('is-scrolled', y > 12);
    const busy = root.classList.contains('menu-open') || hdr.querySelector('.mega.is-open') || hdr.contains(document.activeElement);
    if (!busy && y > 400 && y > lastY + 4) hdr.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= 400) hdr.classList.remove('is-hidden');
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  // Sections sombres : on observe ce qui passe sous la ligne médiane de l'en-tête.
  const dark = $$('[data-theme="forest"], [data-theme="ink"]');
  if (!dark.length || !('IntersectionObserver' in window)) return;
  const active = new Set();
  const make = () => {
    const h = hdr.offsetHeight;
    return new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? active.add(e.target) : active.delete(e.target)));
      hdr.classList.toggle('is-dark', active.size > 0);
    }, { rootMargin: `-${Math.round(h / 2)}px 0px -${Math.max(0, window.innerHeight - Math.round(h / 2) - 1)}px 0px` });
  };
  let io = make();
  dark.forEach((s) => io.observe(s));
  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { io.disconnect(); active.clear(); io = make(); dark.forEach((s) => io.observe(s)); }, 200);
  });
}

/** Méga-menu des services (bureau) : clic, survol, clavier, aperçu d'image. */
function megaMenu() {
  const toggle = $('[data-mega-toggle]');
  const mega = $('[data-mega]');
  if (!toggle || !mega) return;
  const item = toggle.parentElement;
  let closeTimer;
  const set = (open) => {
    clearTimeout(closeTimer);
    mega.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => set(!mega.classList.contains('is-open')));
  if (FINE) {
    item.addEventListener('mouseenter', () => set(true));
    item.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => set(false), 180); });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mega.classList.contains('is-open')) { set(false); toggle.focus(); }
  });
  item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) set(false); });
  document.addEventListener('click', (e) => { if (!item.contains(e.target)) set(false); });
  const imgs = $$('[data-preview-img]', mega);
  $$('[data-preview]', mega).forEach((a) => {
    const show = () => imgs.forEach((im) => im.classList.toggle('is-on', im.dataset.previewImg === a.dataset.preview));
    a.addEventListener('mouseenter', show);
    a.addEventListener('focus', show);
  });
}

/** Menu plein écran (mobile/tablette) avec piège de focus. */
function mobileMenu() {
  const btn = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  if (!btn || !menu) return;
  const label = $('.hdr__burger-txt', btn);
  let open = false;
  let tl;
  const focusables = () => [btn, ...$$('a', menu)];
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key !== 'Tab') return;
    const f = focusables();
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };
  function openMenu() {
    open = true;
    menu.hidden = false;
    root.classList.add('menu-open');
    btn.setAttribute('aria-expanded', 'true');
    label.textContent = 'Fermer';
    lenis?.stop();
    document.addEventListener('keydown', onKey);
    if (gsap && !RM) {
      tl?.kill();
      tl = gsap.timeline()
        .fromTo($('.menu__bg', menu), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: GESTE })
        .fromTo($$('.menu__label, .menu__services li, .menu__main li, .menu__foot', menu), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.04, ease: ARRIVE }, 0.35);
    }
    setTimeout(() => $('a', menu)?.focus({ preventScroll: true }), 50);
  }
  function close() {
    if (!open) return;
    open = false;
    btn.setAttribute('aria-expanded', 'false');
    label.textContent = 'Menu';
    document.removeEventListener('keydown', onKey);
    const done = () => { menu.hidden = true; root.classList.remove('menu-open'); lenis?.start(); };
    if (gsap && !RM) {
      tl?.kill();
      tl = gsap.timeline({ onComplete: done })
        .to($$('.menu__label, .menu__services li, .menu__main li, .menu__foot', menu), { opacity: 0, y: -20, duration: 0.3, stagger: 0.01 })
        .to($('.menu__bg', menu), { clipPath: 'inset(100% 0 0% 0)', duration: 0.7, ease: GESTE }, 0.1);
    } else done();
    btn.focus({ preventScroll: true });
  }
  btn.addEventListener('click', () => (open ? close() : openMenu()));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => { if (open) close(); }));
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches) close(); });
}

/** FAQ : ouverture animée des <details> (comportement natif conservé sans mouvement). */
function faq() {
  $$('.faq__item').forEach((d) => {
    const s = $('summary', d);
    const a = $('.faq__a', d);
    s.addEventListener('click', (e) => {
      if (!gsap || RM) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(a, { height: 0, duration: 0.55, ease: GESTE, onComplete: () => { d.open = false; gsap.set(a, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
      } else {
        d.open = true;
        gsap.fromTo(a, { height: 0 }, { height: 'auto', duration: 0.7, ease: GESTE, onComplete: () => { gsap.set(a, { clearProps: 'height' }); ScrollTrigger.refresh(); } });
      }
    });
  });
}

/** Formulaire de devis : validation accessible, préparation d'un e-mail (ou envoi si un service est configuré). */
function forms() {
  const EMAIL = 'rivelia.proprete@outlook.fr';
  const PHONE = '07 89 60 09 37';
  $$('[data-quote-form]').forEach((form) => {
    // Pré-sélection du service depuis l'adresse (?service=nettoyage-vitres)
    const wanted = new URLSearchParams(location.search).get('service');
    if (wanted) {
      const opt = $(`option[data-slug="${CSS.escape(wanted)}"]`, form);
      if (opt) opt.selected = true;
    }
    const status = $('.form__status', form);
    const messages = {
      nom: 'Indiquez votre nom.',
      email: 'Indiquez une adresse e-mail valide.',
      ville: 'Indiquez la ville où intervenir.',
      service: 'Choisissez une prestation.',
      details: 'Décrivez votre besoin en quelques mots.',
    };
    const check = (el) => {
      const field = el.closest('.field');
      const err = field && $('.field__err', field);
      let ok = el.checkValidity();
      if (el.name === 'email' && ok) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
      if (el.required && !el.value.trim()) ok = false;
      field?.classList.toggle('is-invalid', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      if (err) {
        err.textContent = ok ? '' : messages[el.name] || 'Champ requis.';
        el.setAttribute('aria-describedby', err.id);
      }
      return ok;
    };
    $$('input[required], textarea[required], select[required]', form).forEach((el) => {
      el.addEventListener('blur', () => { if (el.value) check(el); });
      el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-invalid')) check(el); });
      el.addEventListener('change', () => check(el));
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const required = $$('input[required], textarea[required], select[required]', form);
      const bad = required.filter((el) => !check(el));
      if (bad.length) { bad[0].focus(); return; }
      // Champ piège invisible : seul un robot le remplit. On ignore alors l'envoi, sans message.
      if (form.elements._gotcha && form.elements._gotcha.value) return;
      const d = new FormData(form);
      const body = [
        'Bonjour,', '',
        `Je souhaite un devis pour : ${d.get('service')}`,
        `Fréquence : ${d.get('frequence') || 'À définir ensemble'}`, '',
        `Nom : ${d.get('nom')}`,
        `E-mail : ${d.get('email')}`,
        `Téléphone : ${d.get('telephone') || 'Non renseigné'}`,
        `Ville : ${d.get('ville')}`, '',
        'Ma demande :', d.get('details'), '',
        'Merci et à bientôt.',
      ].join('\n');
      const subject = `Demande de devis — ${d.get('service')}`;
      const endpoint = form.dataset.endpoint;
      const say = (html) => { status.innerHTML = html; status.focus({ preventScroll: true }); if (gsap && !RM) gsap.fromTo(status, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: ARRIVE }); };
      if (endpoint) {
        try {
          const r = await fetch(endpoint, { method: 'POST', body: d, headers: { Accept: 'application/json' } });
          if (!r.ok) throw new Error(String(r.status));
          form.reset();
          say(`<p><strong>Merci, votre demande est bien envoyée.</strong></p><p>Nous revenons vers vous pour préciser vos attentes. Pour toute urgence : <a href="tel:+33789600937">${PHONE}</a>.</p>`);
          return;
        } catch (err) { /* repli sur l'e-mail ci-dessous */ }
      }
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      say(`<p><strong>Votre demande est prête dans votre messagerie.</strong> Vérifiez-la, puis cliquez sur « Envoyer ».</p><p>Rien ne s’est ouvert ? <button type="button" data-copy>Copier le texte de la demande</button> et envoyez-le à <a href="mailto:${EMAIL}">${EMAIL}</a>, ou appelez le <a href="tel:+33789600937">${PHONE}</a>.</p>`);
      $('[data-copy]', status)?.addEventListener('click', async (ev) => {
        try { await navigator.clipboard.writeText(`${subject}\n\n${body}`); ev.target.textContent = 'Texte copié ✓'; } catch { ev.target.textContent = 'Copie impossible : sélectionnez le texte à la main'; }
      });
    });
  });
}

/** Barre d'action mobile : visible après le premier écran, masquée quand un formulaire est à l'écran. */
function mobileBar() {
  const bar = $('[data-mbar]');
  if (!bar) return;
  if (document.body.classList.contains('is-contact')) { bar.hidden = true; return; }
  let formVisible = false;
  const update = () => bar.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.7 && !formVisible);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { es.forEach((e) => { e.target._vis = e.isIntersecting; }); formVisible = $$('[data-quote-form], .ftr').some((f) => f._vis); update(); });
    $$('[data-quote-form], .ftr').forEach((f) => io.observe(f));
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------- Motion ---------- */

function smoothScroll() {
  if (!Lenis || RM) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: { offset: -90 }, allowNestedScroll: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Entrée de page : titres ligne à ligne, image « essuyée », puis le reste en fondu. */
/** Largeur à parcourir par une « lame » : animée en transform (x) et non en left, pour ne provoquer
 *  aucun recalcul de mise en page ni décalage (CLS). Fonction : recalculée à chaque rafraîchissement. */
const span = (blade) => () => (blade.offsetParent ? blade.offsetParent.offsetWidth : 0);

function heroIntro() {
  const hero = $('[data-hero], [data-page-hero]');
  if (!hero) return;
  const lines = $$('.line__in', hero);
  const frame = $('.hero__frame', hero);
  const blade = frame && $('.hero__blade', frame);
  const img = frame && $('img', frame);
  const inset = $('.hero__inset-frame', hero);
  const tl = gsap.timeline({ delay: 0.1 });
  if (frame) {
    tl.fromTo(frame, { clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', duration: 1.7, ease: GESTE }, 0)
      .fromTo(blade, { x: span(blade), opacity: 1 }, { x: 0, duration: 1.7, ease: GESTE }, 0)
      .to(blade, { opacity: 0, duration: 0.4 }, 1.5);
    // Pas de zoom sur l'image principale : Chrome ne la compterait dans le LCP qu'à la fin du zoom
    // (mesuré : LCP mobile 3,8 s → 4,7 s). Le balayage suffit à porter l'entrée.
  }
  tl.fromTo(lines, { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.4, stagger: 0.09, ease: ARRIVE }, 0.25);
  if (inset) tl.fromTo(inset, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: GESTE }, 1.0)
    .fromTo($('img', inset), { scale: 1.3 }, { scale: 1, duration: 2, ease: ARRIVE }, 1.0);
  // Les textes secondaires du héros ([data-hero-fade]) apparaissent en CSS pur, dès le premier affichage,
  // sans attendre le JavaScript : le paragraphe d'introduction est souvent l'élément LCP.

  // Au défilement : l'image glisse plus lentement que la page, les lignes du titre s'écartent.
  if (frame && hero.matches('[data-hero]')) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      gsap.to($('picture', frame), { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      const ls = $$('.hero__title .line', hero);
      gsap.to(ls[0], { xPercent: -6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(ls[2], { xPercent: 8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to($('[data-hero-inset]', hero), { yPercent: -40, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
  }
}

/** Apparitions génériques au défilement. */
function reveals() {
  // Mot mis en valeur : le trait laiton se trace (transition CSS) quand le titre entre à l'écran.
  ScrollTrigger.batch(':is(.display, .h2, .h3, .manifesto__text, .ftr__slogan) em', {
    start: 'top 86%', once: true,
    onEnter: (els) => els.forEach((el, i) => setTimeout(() => el.classList.add('is-drawn'), i * 120)),
  });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, ease: ARRIVE, overwrite: true }),
  });
  // Lignes de liste : balayage horizontal, comme une raclette.
  ScrollTrigger.batch('[data-reveal-row]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.fromTo(els, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.3, stagger: 0.09, ease: GESTE, onComplete() { gsap.set(this.targets(), { clearProps: 'clipPath' }); } }),
  });
  // Titres : chaque ligne (définie à la main) monte depuis un masque.
  $$('[data-split]').forEach((el) => {
    const inners = $$('.line', el).map((line) => {
      const inner = document.createElement('span');
      inner.className = 'line__in';
      while (line.firstChild) inner.appendChild(line.firstChild);
      line.appendChild(inner);
      return inner;
    });
    gsap.set(el, { visibility: 'visible' });
    gsap.fromTo(inners, { yPercent: 108 }, { yPercent: 0, duration: 1.3, stagger: 0.09, ease: ARRIVE, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

/** Images « essuyées » + parallaxe douce. */
function wipes() {
  $$('[data-wipe]').forEach((fig) => {
    const frame = $('.wipe__frame', fig);
    const blade = $('.wipe__blade', fig);
    const img = $('img', fig);
    const fromRight = fig.dataset.wipe === 'left';
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 84%', once: true } });
    tl.fromTo(frame, { clipPath: fromRight ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.6, ease: GESTE }, 0)
      .fromTo(blade, { x: fromRight ? span(blade) : 0, opacity: 1 }, { x: fromRight ? 0 : span(blade), duration: 1.6, ease: GESTE }, 0)
      .to(blade, { opacity: 0, duration: 0.35 }, 1.4)
      .fromTo(img, { scale: 1.22 }, { scale: 1, duration: 2.4, ease: ARRIVE }, 0.1);
    if (fig.hasAttribute('data-parallax')) {
      gsap.fromTo($('picture', fig), { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  });
}

/** Manifeste : les mots s'allument au rythme de la lecture. */
function manifesto() {
  const el = $('[data-scrub-words]');
  if (!el || !SplitText) return;
  const split = new SplitText(el, { type: 'words', wordsClass: 'w' });
  gsap.fromTo(split.words, { opacity: 0.14 }, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: 0.6 } });
}

/** Index des services : aperçu photo qui suit le pointeur (souris uniquement). */
function servicesHover() {
  if (!FINE) return;
  $$('[data-sindex]').forEach((wrap) => {
    const float = $('.sindex__float', wrap);
    if (!float) return;
    const imgs = $$('[data-float]', float);
    const xTo = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3' });
    const rTo = gsap.quickTo(float, 'rotation', { duration: 0.9, ease: 'power3' });
    gsap.set(float, { scale: 0, xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' });
    let lastX = 0;
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      xTo(x); yTo(e.clientY - r.top);
      rTo(gsap.utils.clamp(-7, 7, (x - lastX) * 0.6));
      lastX = x;
    });
    let current = null;
    $$('[data-sindex-img]', wrap).forEach((a) => {
      a.addEventListener('mouseenter', () => {
        gsap.to(float, { scale: 1, duration: 0.6, ease: ARRIVE });
        const next = imgs.find((im) => im.dataset.float === a.dataset.sindexImg);
        if (next === current) return;
        imgs.forEach((im) => im.classList.remove('is-on'));
        next.classList.add('is-on');
        gsap.fromTo(next, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: GESTE });
        gsap.fromTo($('img', next), { scale: 1.3 }, { scale: 1.12, duration: 1, ease: ARRIVE });
        current = next;
      });
    });
    wrap.addEventListener('mouseleave', () => { gsap.to(float, { scale: 0, duration: 0.5, ease: 'power3.in' }); current = null; });
  });
}

/** Vitre embuée : le visiteur essuie la buée au pointeur (souris ou doigt). */
function glass() {
  const sec = $('[data-glass]');
  if (!sec) return;
  const canvas = $('.glass__fog', sec);
  const img = $('.glass__img img', sec);
  if (RM || !canvas.getContext) { root.classList.add('no-fog'); canvas.remove(); return; }
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, ready = false, last = null, lastW = 0;
  const source = new Image();

  function paintFog() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    w = canvas.width = Math.round(r.width * dpr);
    h = canvas.height = Math.round(r.height * dpr);
    lastW = r.width;
    ctx.globalCompositeOperation = 'source-over';
    // Flou naturel : l'image réduite à 1/28 puis agrandie (compatible tous navigateurs, sans filtre CSS).
    const sw = Math.max(16, Math.round(w / 28)), sh = Math.max(10, Math.round(h / 28));
    const off = document.createElement('canvas');
    off.width = sw; off.height = sh;
    const o = off.getContext('2d');
    const ir = source.naturalWidth / source.naturalHeight, cr = w / h;
    let dw = sw, dh = sh, dx = 0, dy = 0;
    if (ir > cr) { dw = sh * ir; dx = (sw - dw) / 2; } else { dh = sw / ir; dy = (sh - dh) / 2; }
    o.drawImage(source, dx, dy, dw, dh);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, 0, 0, w, h);
    // Voile de condensation + gouttelettes.
    ctx.fillStyle = 'rgba(226, 232, 228, 0.5)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < (w * h) / 2600; i++) {
      const x = Math.random() * w, y = Math.random() * h, rr = (Math.random() * 1.6 + 0.4) * dpr;
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.22})`;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
    }
    ready = true;
  }
  const radius = () => Math.max(46, Math.min(w, h) * 0.085);
  function dab(x, y) {
    const r = radius();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.55, 'rgba(0,0,0,.9)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function stroke(x, y) {
    if (!ready) return;
    if (last) {
      const dx = x - last.x, dy = y - last.y, dist = Math.hypot(dx, dy), step = radius() / 4;
      for (let s = step; s < dist; s += step) dab(last.x + (dx * s) / dist, last.y + (dy * s) / dist);
    }
    dab(x, y);
    last = { x, y };
  }
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
  canvas.addEventListener('pointermove', (e) => stroke(...pos(e)));
  canvas.addEventListener('pointerdown', (e) => { last = null; stroke(...pos(e)); });
  canvas.addEventListener('pointerleave', () => (last = null));

  // Un premier coup de raclette automatique montre le geste (et dégage la vue sur mobile).
  function sweep() {
    const p = { t: 0 };
    last = null;
    gsap.to(p, {
      t: 1, duration: 1.8, ease: 'power2.inOut',
      onUpdate: () => stroke(w * (-0.05 + p.t * 1.1), h * (0.32 + Math.sin(p.t * Math.PI) * 0.06)),
      onComplete: () => {
        last = null;
        const q = { t: 0 };
        gsap.to(q, { t: 1, duration: 1.6, ease: 'power2.inOut', delay: 0.15, onUpdate: () => stroke(w * (1.05 - q.t * 1.1), h * (0.5 - Math.sin(q.t * Math.PI) * 0.05)), onComplete: () => (last = null) });
      },
    });
  }
  source.onload = () => {
    paintFog();
    ScrollTrigger.create({ trigger: sec, start: 'top 55%', once: true, onEnter: sweep });
  };
  const load = () => { source.src = img.currentSrc || img.src; };
  if (img.complete && img.currentSrc) load(); else img.addEventListener('load', load, { once: true });
  img.loading = 'eager';
  // Ne repeindre la buée que si la largeur change (pas lors du masquage de la barre d'adresse mobile).
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(canvas.getBoundingClientRect().width - lastW) > 40 && source.complete) paintFog(); }, 250); });
}

/** Méthode : section épinglée, le même lieu « se nettoie » à mesure des étapes. */
function method() {
  const sec = $('[data-method]');
  if (!sec) return;
  const clear = $('[data-clean]', sec);
  const blade = $('.clean__blade', sec);
  const items = $$('.steps__item', sec);
  const track = $('.method__counter-track', sec);
  const bar = $('.method__progress span', sec);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    sec.classList.add('is-pinned');
    let idx = -1;
    const setStep = (i) => {
      if (i === idx) return;
      idx = i;
      items.forEach((it, k) => it.classList.toggle('is-active', k === i));
      gsap.to(track, { yPercent: (-100 / 3) * i, duration: 0.8, ease: GESTE });
    };
    setStep(0);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec, start: 'top top', end: '+=230%', pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3.0001))),
      },
    });
    tl.fromTo(clear, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none' }, 0)
      .fromTo(blade, { x: 0, opacity: 1 }, { x: span(blade), ease: 'none' }, 0)
      .fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
      .to(blade, { opacity: 0, duration: 0.05 }, 0.97);
    return () => { sec.classList.remove('is-pinned'); items.forEach((it) => it.classList.remove('is-active')); gsap.set([clear, blade, bar, track], { clearProps: 'all' }); };
  });
  mm.add('(max-width: 899px)', () => {
    gsap.fromTo(clear, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: GESTE, scrollTrigger: { trigger: clear, start: 'top 75%', once: true } });
  });
}

/** Carte : le trait de côte se dessine, puis les liaisons depuis Saint-André-de-la-Roche. */
function maps() {
  $$('[data-map]').forEach((map) => {
    const frame = $('.map__frame', map);
    const rays = $$('.map__ray', map);
    const fills = $$('.map__commune--served, .map__commune--base, .map__monaco', map);
    const dots = $$('.map__pin circle:not(.map__pulse)', map);
    const labels = $$('.map__lbl', map);
    rays.forEach((r) => { const l = r.getTotalLength(); gsap.set(r, { strokeDasharray: `${l} ${l}`, strokeDashoffset: l }); });
    gsap.timeline({ scrollTrigger: { trigger: map, start: 'top 80%', once: true } })
      // « Le geste » : la carte se découvre comme une vitre qu'on essuie, de gauche à droite.
      .fromTo(frame, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: GESTE, clearProps: 'clipPath' })
      .from(fills, { opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power2.out' }, 0.9)
      .to(rays, { strokeDashoffset: 0, duration: 1.1, stagger: 0.1, ease: 'power2.inOut', onComplete() { gsap.set(this.targets(), { clearProps: 'strokeDasharray,strokeDashoffset' }); } }, 1.2)
      .from(dots, { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: 0.8, stagger: 0.05, ease: 'back.out(2.2)' }, 1.3)
      .from(labels, { opacity: 0, duration: 0.8, stagger: 0.03, ease: 'power2.out' }, 1.5);
  });
}

/** Survol d'une zone (liste ou carte) : la commune, son arc et son repère s'allument ensemble. */
function mapLinks() {
  const maps = $$('[data-map]');
  if (!maps.length) return;
  let current = '';
  const light = (key) => {
    if (key === current) return;
    current = key;
    $$('[data-zone].is-on').forEach((el) => el.classList.remove('is-on'));
    maps.forEach((m) => m.classList.toggle('is-hl', !!key));
    if (key) $$(`[data-zone="${key}"]`).forEach((el) => el.classList.add('is-on'));
  };
  const keyOf = (e) => (e.target.closest && e.target.closest('[data-zone]')?.dataset.zone) || '';
  $$('[data-zone]').filter((el) => !el.closest('[data-map]')).forEach((el) => {
    el.addEventListener('pointerenter', () => light(el.dataset.zone));
    el.addEventListener('pointerleave', () => light(''));
    el.addEventListener('focusin', () => light(el.dataset.zone));
    el.addEventListener('focusout', () => light(''));
  });
  maps.forEach((m) => {
    m.addEventListener('pointerover', (e) => light(keyOf(e)));
    m.addEventListener('pointerleave', () => light(''));
  });
}

/** Pied de page : le nom se lève, lettre par lettre. */
function footerWord() {
  const word = $('[data-footer-word]');
  if (!word) return;
  gsap.fromTo($$('span', word), { yPercent: 100 }, { yPercent: 0, duration: 1.4, stagger: 0.06, ease: ARRIVE, scrollTrigger: { trigger: word, start: 'top 95%', once: true } });
}

/** Halo doré qui suit le pointeur dans les bandeaux d'appel à l'action. */
function ctaGlow() {
  if (!FINE) return;
  $$('.cta').forEach((cta) => {
    const glow = $('.cta__glow', cta);
    const xTo = gsap.quickTo(glow, 'left', { duration: 1.6, ease: 'power3' });
    const yTo = gsap.quickTo(glow, 'top', { duration: 1.6, ease: 'power3' });
    cta.addEventListener('mousemove', (e) => { const r = cta.getBoundingClientRect(); xTo(e.clientX - r.left); yTo(e.clientY - r.top); });
  });
}

/** Curseur : un point discret, qui devient une pastille légendée sur les zones interactives clés. */
function cursor() {
  if (!FINE) return;
  const c = $('.cursor');
  if (!c) return;
  root.classList.add('has-cursor');
  const label = $('.cursor__label', c);
  const xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { xTo(e.clientX); yTo(e.clientY); } }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('[data-cursor]');
    c.classList.toggle('is-label', !!t);
    if (t) label.textContent = t.dataset.cursor;
    c.classList.toggle('is-hidden', !t && !!e.target.closest('a, button, input, textarea, select, label, summary'));
  });
  document.addEventListener('mouseleave', () => c.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => c.classList.remove('is-hidden'));
}

/** Boutons magnétiques : ils se laissent légèrement attirer par le pointeur. */
function magnetic() {
  if (!FINE) return;
  $$('[data-magnetic]').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
    b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.22); yTo((e.clientY - r.top - r.height / 2) * 0.32); });
    b.addEventListener('mouseleave', () => { gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' }); });
  });
}

/** Arrivée sur /#ancre depuis une autre page : position recalculée après l'épinglage. */
function hashOnLoad() {
  if (!location.hash) return;
  let target;
  try { target = $(decodeURIComponent(location.hash)); } catch { return; }
  if (!target) return;
  requestAnimationFrame(() => {
    if (lenis) lenis.scrollTo(target, { offset: -90, immediate: true, force: true });
    else target.scrollIntoView();
  });
}

/* ---------- Démarrage ---------- */
function start() {
  year();
  header();
  megaMenu();
  mobileMenu();
  faq();
  forms();
  mobileBar();
  mapLinks();
  if (!gsap || !ScrollTrigger) { root.classList.add('motion-fallback'); return; }
  gsap.registerPlugin(ScrollTrigger, ...(SplitText ? [SplitText] : []));
  root.classList.add('motion-ready');
  if (RM) {
    glass(); // sans buée
    $$('[data-split]').forEach((el) => (el.style.visibility = 'visible'));
    return;
  }
  smoothScroll();
  heroIntro();
  reveals();
  wipes();
  manifesto();
  servicesHover();
  glass();
  method();
  maps();
  footerWord();
  ctaGlow();
  cursor();
  magnetic();
  ScrollTrigger.refresh();
  hashOnLoad();
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

// On attend les polices (au plus 1,2 s) pour que les lignes de titre soient mesurées avec la bonne police.
const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
fontsReady.then(start);
