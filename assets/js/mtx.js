/* MTX Développement · version 6 — un seul script pour tout le site. Aucune dépendance, aucune requête tierce.
   Chaque bloc ne s'active que si la page contient l'élément concerné. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  root.classList.add('js');

  /* ── Textes posés par ce script, dans la langue de la page (les pages it/ et en/ sont traduites par outils/generateur/langues.py) ── */
  const T = {
    fr: {
      ouvrir: 'Ouvrir le menu', fermer: 'Fermer le menu', pause: 'Mettre en pause les exemples', lire: 'Faire défiler les exemples',
      exemple: (i, n, m, r) => `Exemple ${i} sur ${n} : votre ${m}, ${r}`,
      equation: [['boutique', 'ventes en ligne.', 'Site internet'], ['café', 'clients fidèles.', 'Fidélité'], ['cabinet', 'agenda en ligne.', 'Application'], ['atelier', 'devis préparés.', 'IA'], ['équipe', 'un outil commun.', 'Application web']],
      projet: 'Parler d’un projet similaire', film: 'Voir le film', ecrans: 'Voir les écrans', essayer: 'Essayer', son: 'Avec le son', filmDe: 'Film de présentation : ', ecransDe: 'Écrans : ',
      nom: 'Il manque votre nom.', joignable: 'Laissez un e-mail ou un numéro de téléphone, pour que nous puissions vous répondre.', email: 'Cette adresse e-mail semble incomplète. Pouvez-vous la vérifier\u00a0?', telephone: 'Ce numéro semble incomplet. Pouvez-vous le vérifier\u00a0?',
      envoi: 'Envoi en cours…', trop: 'Nous avons déjà reçu plusieurs demandes depuis votre connexion. Votre texte est conservé : appelez-nous, ou ', echec: 'Votre demande n’est pas partie. Votre texte est conservé : réessayez, ou ', mail: 'envoyez-le par e-mail',
      objet: 'Demande de projet : ', copier: 'Copier', copie: 'Copié', choisi: 'Sélectionné', avis: n => `sur Google, ${n} avis`, decimale: ',',
    },
    it: {
      ouvrir: 'Apri il menu', fermer: 'Chiudi il menu', pause: 'Metti in pausa gli esempi', lire: 'Fai scorrere gli esempi',
      exemple: (i, n, m, r) => `Esempio ${i} di ${n}: il tuo ${m}, ${r}`,
      equation: [['negozio', 'vendite online.', 'Sito web'], ['bar', 'clienti fedeli.', 'Fedeltà'], ['studio', 'agenda online.', 'App'], ['atelier', 'preventivi pronti.', 'IA'], ['team', 'un solo strumento.', 'App web']],
      projet: 'Parla di un progetto simile', film: 'Guarda il video', ecrans: 'Vedi le schermate', essayer: 'Prova', son: 'Con l’audio', filmDe: 'Video di presentazione: ', ecransDe: 'Schermate: ',
      nom: 'Manca il tuo nome.', joignable: 'Lascia un’e-mail o un numero di telefono, così possiamo risponderti.', email: 'Questo indirizzo e-mail sembra incompleto. Puoi controllarlo?', telephone: 'Questo numero sembra incompleto. Puoi controllarlo?',
      envoi: 'Invio in corso…', trop: 'Abbiamo già ricevuto diverse richieste dalla tua connessione. Il tuo testo è ancora qui: chiamaci, oppure ', echec: 'La richiesta non è partita. Il tuo testo è ancora qui: riprova, oppure ', mail: 'mandalo per e-mail',
      objet: 'Richiesta di progetto: ', copier: 'Copia', copie: 'Copiato', choisi: 'Selezionato', avis: n => `su Google, ${n} recensioni`, decimale: ',',
    },
    en: {
      ouvrir: 'Open the menu', fermer: 'Close the menu', pause: 'Pause the examples', lire: 'Play the examples',
      exemple: (i, n, m, r) => `Example ${i} of ${n}: your ${m}, ${r}`,
      equation: [['shop', 'online sales.', 'Website'], ['café', 'loyal customers.', 'Loyalty'], ['practice', 'online booking.', 'App'], ['workshop', 'drafted quotes.', 'AI'], ['team', 'one shared tool.', 'Web app']],
      projet: 'Talk about a similar project', film: 'Watch the film', ecrans: 'See the screens', essayer: 'Try it', son: 'With sound', filmDe: 'Presentation film: ', ecransDe: 'Screens: ',
      nom: 'Your name is missing.', joignable: 'Leave an email address or a phone number so we can reply.', email: 'This email address looks incomplete. Could you check it?', telephone: 'This number looks incomplete. Could you check it?',
      envoi: 'Sending…', trop: 'We’ve already received several requests from your connection. Your text is still here: call us, or ', echec: 'Your request wasn’t sent. Your text is still here: try again, or ', mail: 'send it by email',
      objet: 'Project enquiry: ', copier: 'Copy', copie: 'Copied', choisi: 'Selected', avis: n => `on Google, ${n} reviews`, decimale: '.',
    },
  }[root.lang];

  /* ── Démos cliquables : assets/js/demos.js et sa feuille, chargés quand un appareil approche ou au premier clic ── */
  const moi = document.currentScript, IMG = moi.src.replace(/js\/mtx\.js.*$/, 'img/');
  let promesse;
  const demos = () => promesse || (promesse = Promise.all([['link', { rel: 'stylesheet', href: moi.dataset.demosCss }], ['script', { src: moi.dataset.demosJs }]].map(([t, o]) => new Promise((ok, non) => {
    const e = Object.assign(document.createElement(t), o); e.onload = ok; e.onerror = non; document.head.append(e);
  }))).then(() => window.MTX));
  const appareils = $$('.cq').filter(e => !e.closest('a,[aria-hidden="true"]'));
  if (appareils.length) {
    const guet = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { guet.disconnect(); demos().catch(() => {}); } }, { rootMargin: '500px 0px' });
    const lancer = () => setTimeout(() => appareils.forEach(e => guet.observe(e)), 300);
    if (document.readyState === 'complete') lancer(); else addEventListener('load', lancer);
  }
  $$('[data-essai]').forEach(b => b.addEventListener('click', () => demos().then(M => M.ouvrir(b.dataset.essai)).catch(() => {})));

  /* ── Menu (téléphone et tablette) ── */
  const burger = $('#burger'), menu = $('#menu');
  const ouvrir = on => { root.classList.toggle('menu', on); burger.setAttribute('aria-expanded', on); burger.setAttribute('aria-label', on ? T.fermer : T.ouvrir); };
  burger.addEventListener('click', () => ouvrir(!root.classList.contains('menu')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu')) { ouvrir(false); burger.focus(); } });
  matchMedia('(min-width:921px)').addEventListener('change', () => ouvrir(false));

  /* ═══ Équation de l'accueil : « Votre [métier] × MTX = [résultat] » (reprise du site actuel) ═══
     Un curseur, étiqueté par l'offre, sélectionne le métier : ses lettres roulent vers un nouveau mot, puis le résultat
     change à son tour. ▸ Modifier les exemples : « equation », dans les textes en haut de ce fichier (métier, résultat, offre). Pause automatique hors de l'écran, bouton pause pour
     le visiteur, pas de défilement automatique si le système demande moins d'animations. */
  const EXEMPLES = T.equation.map(([metier, resultat, etiquette], i) => ({ metier, resultat, etiquette, couleur: ['#2997ff', '#ffb86b', '#30d158', '#a78bfa', '#2997ff'][i] }));
  const CYCLE = 6200;   // durée d'un exemple, animation comprise (ms)

  const eqn = (() => {
    const root = $('#eqn');
    if (!root) return null;
    if (!root.animate) { root.querySelector('.eq-ctrl').remove(); return null; } // très vieux navigateur : titre fixe
    const slots = { metier: root.querySelector('[data-slot="metier"]'), resultat: root.querySelector('[data-slot="resultat"]') };
    const sel = $('#eqnSel'), cur = $('#eqnCur'), who = $('#eqnName');
    const opX = root.querySelector('.eq-x'), mtx = root.querySelector('.eq-mtx'), ctrl = root.querySelector('.eq-ctrl');
    const playBtn = $('#eqnPlay'), dotsBox = $('#eqnDots');
    const api = { onLayout: null };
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
      const l = [...word.querySelectorAll('.ch')];
      if (!l.length) return;
      const x0 = l[0].offsetLeft, w = word.offsetWidth + 2 * parseFloat(getComputedStyle(l[0]).paddingLeft); // marges des lettres comprises
      l.forEach(c => { c.style.backgroundSize = `${w}px 100%`; c.style.backgroundPosition = `${x0 - c.offsetLeft}px 0`; });
    }
    function setWord(slot, text) { slot.innerHTML = `<span class="eq-word">${chars(text)}</span>`; paint(slot.firstChild); }
    Object.values(slots).forEach(s => setWord(s, s.textContent.trim()));

    /* Taille et largeur du bloc, calculées sur l'exemple le plus long : rien ne bouge ensuite */
    const meas = document.createElement('div');
    meas.className = 'eq eq-meas';
    meas.setAttribute('aria-hidden', 'true');
    root.appendChild(meas);
    const votre = esc(root.querySelector('.eq-row>span').textContent);
    function widest() {
      return Math.max(...EXEMPLES.map(ex => {
        meas.innerHTML = `<p class="eq-row">${votre} <span class="eq-slot"><span class="eq-word">${chars(ex.metier)}</span></span></p>`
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

    /* Le mot entrant est préparé à l'avance (transparent) : on connaît sa largeur */
    function prepare(slot, text) {
      const neu = document.createElement('span');
      neu.className = 'eq-word eq-new';
      neu.innerHTML = chars(text);
      slot.appendChild(neu);
      paint(neu);
      return { slot, neu, w: neu.offsetWidth + parseFloat(getComputedStyle(slot).paddingRight) }; // largeur finale du slot
    }
    /* Les lettres de l'ancien mot montent et s'effacent ; celles du nouveau arrivent par le bas, chacune quand sa place est
       libre. Aucun cadre ne les masque : un mot n'est jamais coupé, même pendant le changement. */
    function roll(t, pr, at) {
      t.at(at, now => {
        const old = pr.slot.querySelector('.eq-word:not(.eq-new)');
        t.anim(pr.slot, [{ width: pr.slot.offsetWidth + 'px' }, { width: pr.w + 'px' }], { duration: 800, delay: 50, easing: E.io4 }, now);
        if (old) old.querySelectorAll('.ch').forEach((c, k) => t.anim(c, { opacity: 0, transform: 'translateY(-40%)' }, { duration: 260, delay: k * 16, easing: 'ease-in' }, now));
        pr.neu.querySelectorAll('.ch').forEach((c, k) => t.anim(c, [{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 270 + k * 18, easing: E.out }, now));
      }).at(at + 1300, () => { // nettoyage : l'ancien mot disparaît, le nouveau reprend sa place normale
        pr.slot.querySelectorAll('.eq-word:not(.eq-new)').forEach(o => o.remove());
        pr.neu.classList.remove('eq-new');
        [pr.slot, ...pr.neu.querySelectorAll('.ch')].forEach(el => el.getAnimations().forEach(a => a.cancel()));
      });
    }

    /* Un changement complet (≈ 4,7 s), mêmes temps que la V3 */
    function change(next) {
      const ex = EXEMPLES[next];
      setDots(next);
      if (reduce) { swap(next); return; }
      cur.style.setProperty('--c', ex.couleur);
      who.textContent = ex.etiquette;
      const b1 = box(slots.metier), b3 = box(slots.resultat);
      const p1 = prepare(slots.metier, ex.metier), p3 = prepare(slots.resultat, ex.resultat);
      // La sélection épouse les lettres : du haut des capitales au bas des jambages
      const fs = parseFloat(getComputedStyle(root).fontSize), px = Math.max(6, fs * .08);
      const zone = (b, w) => ({ x: b.x - px, y: b.y + fs * .16, w: w + px, h: fs * 1.08 }); // w : largeur du slot (marge droite comprise)
      const z1 = zone(b1, b1.w), z3 = zone(b3, b3.w);
      const tip = (z, w) => `translate(${z.x + w + px - 4}px, ${z.y + z.h * .55}px)`; // pointe du curseur : fin du mot
      const on1 = w => tip(z1, w), on3 = w => tip(z3, w);
      // L'étiquette reste entière dans l'écran : près du bord, elle se décale à gauche et passe sous le mot
      const bord = document.documentElement.clientWidth - root.getBoundingClientRect().left - 8, etq = 17 + who.offsetWidth;
      const fin3 = z3.x + p3.w + px - 4, recul = Math.max(0, Math.min(40, bord - 24 - fin3));
      const ranger = (z, w) => {
        const dx = Math.min(0, bord - etq - (z.x + w + px - 4));
        who.style.transform = dx ? `translate(${dx}px, ${Math.max(0, z.h * .45 - 15)}px)` : '';
      };
      who.style.opacity = '0';   // elle apparaît une fois le curseur en place
      ranger(z1, Math.max(b1.w, p1.w));
      const away = `translate(${fin3 + recul}px, ${z3.y + z3.h * .55 + 28}px)`;
      // Mot plus long : le cadre s'ouvre avant l'arrivée des lettres ; plus court : il se referme après leur départ
      const suivi = (b, p) => (p.w > b.w ? { duration: 340, easing: E.out } : { duration: 800, easing: E.io4 });
      const t = tl = timeline(() => { index = next; tl = null; schedule(); });

      // 1. Le curseur arrive et sélectionne le métier
      t.at(0, now => {
        t.anim(cur, { opacity: 1 }, { duration: 300 }, now);
        t.anim(cur, { transform: on1(b1.w) }, { duration: 850, easing: E.io }, now);
      }).at(600, now => {
        Object.assign(sel.style, { transform: `translate(${z1.x}px, ${z1.y}px)`, width: `${z1.w}px`, height: `${z1.h}px` });
        t.anim(sel, [{ opacity: 0, scale: .97 }, { opacity: 1, scale: 1 }], { duration: 350, easing: E.out }, now);
      });
      t.at(700, () => { who.style.opacity = ''; });
      // 2. Les lettres roulent ; la sélection et le curseur suivent la nouvelle largeur
      roll(t, p1, 1000);
      t.at(1050, now => {
        t.anim(sel, { width: `${p1.w + px}px` }, suivi(b1, p1), now);
        t.anim(cur, { transform: on1(p1.w) }, suivi(b1, p1), now);
      })
      // 3. Même chose pour le résultat
        .at(1900, now => {
          who.style.opacity = '0';   // en route, l'étiquette ne passe pas sur le texte
          t.anim(sel, { transform: `translate(${z3.x}px, ${z3.y}px)`, width: `${z3.w}px`, height: `${z3.h}px` }, { duration: 600, easing: E.io }, now);
          t.anim(cur, { transform: on3(b3.w) }, { duration: 650, easing: E.io }, now);
        });
      t.at(2300, () => { ranger(z3, Math.max(b3.w, p3.w + recul)); who.style.opacity = ''; });
      roll(t, p3, 2500);
      t.at(2550, now => {
        t.anim(sel, { width: `${p3.w + px}px` }, suivi(b3, p3), now);
        t.anim(cur, { transform: on3(p3.w) }, suivi(b3, p3), now);
      })
      // 5. On relâche la sélection, le curseur s'éloigne
        .at(3750, now => t.anim(sel, { opacity: 0 }, { duration: 350 }, now))
        .at(3850, now => t.anim(cur, { opacity: 0, transform: away }, { duration: 800, easing: E.io }, now))
        .at(4700, () => { // état final posé : des styles simples remplacent les animations terminées
          sel.style.opacity = who.style.opacity = '0';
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
      schedule();
    }

    /* Pastilles : accès direct à chaque exemple ; celle en cours se remplit pendant l'attente */
    const dots = EXEMPLES.map((ex, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', T.exemple(i + 1, EXEMPLES.length, ex.metier, ex.resultat.replace(/\.$/, '')));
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
      pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>',
      play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5z"/></svg>',
    };
    function setPlaying(v) {
      playing = v;
      playBtn.innerHTML = v ? ICO.pause : ICO.play;
      playBtn.setAttribute('aria-label', v ? T.pause : T.lire);
      if (v) schedule(); else clearHold();
    }
    playBtn.addEventListener('click', () => setPlaying(!playing));
    document.addEventListener('visibilitychange', () => (document.hidden ? clearHold() : schedule()));

    /* Appelé par le scroll du hero : active tant que le titre est lisible ; le × pivote en + */
    api.setActive = v => {
      if (v === active) return;
      active = v;
      if (v) schedule(); else clearHold();
    };
    api.tilt = k => { if (!reduce) opX.style.transform = k > 0 ? `rotate(${(k * 45).toFixed(2)}deg)` : ''; };

    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fit, 150); });
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
    setDots(0);
    setPlaying(playing);
    // Premier exemple mis en scène après l'apparition du titre
    setTimeout(() => { started = true; schedule(); }, reduce ? 0 : 1200);
    return api;
  })();

  /* ═══ Mouvement au défilement ═══ */
  const hero = $('#hero');
  const defile = reduce ? [] : $$('.cq[data-cq="defile"]').map(el => ({ el, p: -1, vis: false }));
  const phrases = reduce ? [] : $$('[data-mots]').map(el => {
    // chaque mot dans son <span>, sans toucher aux <br>
    [...el.childNodes].forEach(n => { if (n.nodeType === 3) n.replaceWith(...n.textContent.split(/(\s+)/).map(t => { if (!t.trim()) return document.createTextNode(t); const s = document.createElement('span'); s.className = 'mot'; s.textContent = t; return s; })); });
    return { el, mots: $$('.mot', el) };
  });
  let img = 0;
  const pas = () => {
    img = 0;
    const vh = innerHeight; let encore = false;
    defile.forEach(s => {
      if (!s.vis && s.p >= 0) return;
      const r = s.el.getBoundingClientRect(), debut = vh * .98, fin = vh * .54 - r.height / 2;   // replié à l'entrée, déployé au milieu de l'écran
      const but = clamp((debut - r.top) / (debut - fin));
      const p = s.p < 0 ? but : s.p + (but - s.p) * .16;   // amorti : le mouvement rattrape le défilement en douceur
      s.p = Math.abs(but - p) < .002 ? but : p;
      if (s.p !== but) encore = true;
      s.el.style.setProperty('--p', (s.p * s.p * (3 - 2 * s.p)).toFixed(4));
    });
    phrases.forEach(({ el, mots }) => { const r = el.getBoundingClientRect(), n = Math.round(clamp((vh * .86 - r.top) / (vh * .4)) * mots.length); mots.forEach((m, i) => m.classList.toggle('on', i < n)); });
    if (eqn && hero) eqn.tilt(clamp(-hero.getBoundingClientRect().top / (hero.offsetHeight * .6)));
    if (encore) demander();
  };
  const demander = () => { if (!img) img = requestAnimationFrame(pas); };
  const proche = new IntersectionObserver(es => { es.forEach(e => { defile.find(s => s.el === e.target).vis = e.isIntersecting; }); demander(); }, { rootMargin: '10% 0px' });
  defile.forEach(s => proche.observe(s.el));
  addEventListener('scroll', demander, { passive: true }); addEventListener('resize', demander); pas();
  if (eqn && hero) new IntersectionObserver(([e]) => eqn.setActive(e.intersectionRatio > .35), { threshold: [0, .35, .6] }).observe(hero);

  /* Scènes jouées une fois (pages de service, réalisations) : quand un bon tiers est visible */
  const joue = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); joue.unobserve(e.target); } }), { threshold: .35 });
  $$('.cq[data-cq="vu"]').forEach(e => joue.observe(e));

  /* Titres, textes et cartes : cascade à l'arrivée, seulement pour ce qui est encore sous l'écran */
  if (!reduce) {
    const suivre = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('vu'); suivre.unobserve(e.target);
      setTimeout(() => e.target.classList.remove('m', 'vu'), 1700);
    }), { rootMargin: '0px 0px -7% 0px' });
    $$('.sec :is(.hd,.sec-head)>*,.sec :is(.cards,.steps,.svc-grid)>*,.std dl>div,.autres>a,.faq>*,.fin>*,.ct .top>*,.tile>:is(h2,.acts)').forEach(e => {
      if (e.closest('.heros') || e.matches('[data-mots]') || e.getBoundingClientRect().top < innerHeight) return;
      const rang = e.parentElement.matches('.cards,.steps,.svc-grid,dl,.autres') ? [...e.parentElement.children].indexOf(e) % 5 : 0;
      e.style.setProperty('--d', rang * .08 + 's'); e.classList.add('m'); suivre.observe(e);
    });
  }

  /* ── Méthode : les cartes s'inclinent vers la souris, d'autant plus qu'elle est proche (ordinateur seulement) ── */
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) $$('#methode .steps').forEach(liste => {
    const PORTEE = 140, ANGLE = 7, zone = liste.closest('section'), cartes = $$('.step', liste).map(el => ({ el, x: 0, y: 0, f: 0 }));
    let sx = 0, sy = 0, dedans = false, trame = 0, avant = 0;
    const image = t => {
      const k = 1 - Math.exp(-clamp(t - avant, 0, 50) / 110), r = liste.getBoundingClientRect(); avant = t;   // même douceur à 60 ou 120 images par seconde
      // Position lue hors inclinaison (offsetLeft, offsetTop) : sinon la carte se mesurerait penchée et tremblerait
      const vises = cartes.map(({ el }) => {
        const l = el.offsetWidth / 2, h = el.offsetHeight / 2, dx = sx - r.left - el.offsetLeft - l, dy = sy - r.top - el.offsetTop - h;
        const loin = Math.hypot(Math.max(0, Math.abs(dx) - l), Math.max(0, Math.abs(dy) - h));
        const f = dedans && !el.classList.contains('m') ? clamp(1 - loin / PORTEE) ** 2 : 0;   // au carré : les voisines bougent à peine
        return { f, x: clamp(dx / l, -1) * f, y: clamp(dy / h, -1) * f, hx: dx + l, hy: dy + h };
      });
      let bouge = false;
      cartes.forEach((c, i) => {
        const v = vises[i], s = c.el.style, ecart = Math.max(Math.abs(v.x - c.x), Math.abs(v.y - c.y), Math.abs(v.f - c.f)), fini = ecart < .002;
        if (!fini) bouge = true;
        ['x', 'y', 'f'].forEach(a => { c[a] = fini ? v[a] : c[a] + (v[a] - c[a]) * k; });
        c.el.classList.toggle('penche', c.f > 0);
        s.setProperty('--rx', (-c.y * ANGLE).toFixed(2) + 'deg'); s.setProperty('--ry', (c.x * ANGLE).toFixed(2) + 'deg'); s.setProperty('--f', c.f.toFixed(3));
        if (dedans) { s.setProperty('--hx', v.hx.toFixed() + 'px'); s.setProperty('--hy', v.hy.toFixed() + 'px'); }
      });
      trame = bouge ? requestAnimationFrame(image) : 0;
    };
    const suivre = (e, ici) => {
      if (e.pointerType === 'touch') return;
      sx = e.clientX; sy = e.clientY; dedans = ici;
      if (!trame) { avant = performance.now(); trame = requestAnimationFrame(image); }
    };
    zone.addEventListener('pointermove', e => suivre(e, true)); zone.addEventListener('pointerleave', e => suivre(e, false));
  });

  /* ── Les visuels montent à leur place quand ils arrivent à l'écran ── */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => io.observe(e));

  /* ── Rangées qui défilent : flèches précédent et suivant ── */
  $$('.rail').forEach(rail => {
    const nav = rail.nextElementSibling;
    if (!nav || !nav.classList.contains('rail-n')) return;
    const [av, ap] = $$('button', nav);
    const pas = () => rail.children.length > 1 ? rail.children[1].offsetLeft - rail.children[0].offsetLeft : rail.clientWidth;
    const etat = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      av.disabled = rail.scrollLeft < 8; ap.disabled = rail.scrollLeft > max - 8; nav.hidden = max < 8;
    };
    const aller = s => { const n = Math.max(1, Math.floor((rail.clientWidth * .92) / pas())); rail.scrollBy({ left: s * n * pas(), behavior: reduce ? 'auto' : 'smooth' }); };
    av.addEventListener('click', () => aller(-1)); ap.addEventListener('click', () => aller(1));
    rail.addEventListener('scroll', etat, { passive: true }); addEventListener('resize', etat); etat();
  });

  /* ── Fiche d'une réalisation : film et écrans ── */
  const dlg = $('#dlg');
  let besoin = () => {};
  if (dlg) {
    const dm = $('#dlgM'), da = $('#dlgA');
    let retour = null;
    const bouton = (cls, t, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; b.addEventListener('click', f); return b; };
    const nomDe = w => $('h3', w).textContent;
    const devis = w => { const a = document.createElement('a'); a.className = 'lk'; a.href = '#contact'; a.textContent = T.projet; a.addEventListener('click', () => { besoin(w.dataset.need); retour = null; dlg.close(); }); return a; };
    let fin = null;
    const vider = () => { if (fin) fin(); fin = null; };
    function essai(w, cle = w.dataset.key, n = 1) {
      vider(); dm.replaceChildren();
      demos().then(M => { if (dlg.open) { vider(); fin = M.grand(dm, cle, n); } }).catch(() => film(w));
      da.replaceChildren(bouton('btn', `${T.film} (${w.dataset.dur})`, () => film(w)), bouton('btn b2', T.ecrans, () => ecrans(w)), devis(w));
    }
    function film(w) {
      vider();
      const v = document.createElement('video');
      v.muted = v.defaultMuted = true;
      Object.assign(v, { src: w.dataset.film, controls: true, playsInline: true, preload: 'auto' });
      v.setAttribute('aria-label', T.filmDe + nomDe(w));
      const son = bouton('btn', T.son, () => { v.currentTime = 0; v.muted = false; v.play().catch(() => {}); son.hidden = true; });
      v.addEventListener('volumechange', () => { if (!v.muted) son.hidden = true; });
      dm.replaceChildren(v); if (!reduce) v.play().catch(() => {});
      da.replaceChildren(son, bouton('btn b2', T.essayer, () => essai(w)), bouton('btn b2', T.ecrans, () => ecrans(w)), devis(w));
    }
    function ecrans(w) {
      vider();
      const strip = document.createElement('div');
      strip.className = 'strip'; strip.tabIndex = 0; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', T.ecransDe + nomDe(w));
      w.dataset.shots.split(';').forEach((s, i) => {
        const [t, leg] = s.split('|'), f = document.createElement('figure'), im = new Image(), c = document.createElement('figcaption');
        f.className = t; im.src = `${IMG}ecrans/${w.dataset.key}-${i + 1}.webp`; im.alt = `${nomDe(w)}, ${leg}`; c.textContent = leg; f.append(im, c); strip.append(f);
      });
      dm.replaceChildren(strip);
      da.replaceChildren(bouton('btn', T.essayer, () => essai(w)), bouton('btn b2', `${T.film} (${w.dataset.dur})`, () => film(w)), devis(w));
    }
    function fiche(w, vue, cle, n) {
      if (!dlg.open) retour = document.activeElement;
      const t = $('template', w).content.cloneNode(true);
      $('#dlgC').replaceChildren(t);
      if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; root.style.overflow = 'hidden';
      ({ shots: ecrans, essai, film })[vue](w, cle, n); $('#dlgX').focus({ preventScroll: true });
    }
    dlg.addEventListener('close', () => { const v = $('video', dm); if (v) v.pause(); vider(); dm.replaceChildren(); root.style.overflow = ''; if (retour && retour !== document.body) retour.focus({ preventScroll: true }); });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    $('#dlgX').addEventListener('click', () => dlg.close());
    $$('.work [data-open]').forEach(b => b.addEventListener('click', () => fiche(b.closest('.work'), b.dataset.open)));

    window.MTX = Object.assign(window.MTX || {}, { fiche: (p, cle, n) => fiche(document.getElementById('p-' + p), 'essai', cle, n) });

    /* Liens directs /#p-<app> (anciennes pages des réalisations, pages de service) */
    const depuisLien = () => {
      const w = /^#p-[a-z0-9-]+$/.test(location.hash) && $(location.hash);
      if (!w) return;
      const rail = w.parentElement;
      if (w.hidden) $('#filtre button').click();
      $('#realisations').scrollIntoView({ behavior: 'auto' });
      rail.scrollTo({ left: w.offsetLeft - rail.firstElementChild.offsetLeft, behavior: 'auto' });
      fiche(w, 'film');
    };
    depuisLien(); addEventListener('hashchange', depuisLien);
  }

  /* ── Filtre des réalisations : iPhone, Mac, web et IA ── */
  const filtre = $$('#filtre button');
  filtre.forEach(b => b.addEventListener('click', () => {
    const rail = $('#realisations .rail'), f = b.dataset.f; let rang = 0;
    filtre.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.work', rail).forEach(w => {
      w.hidden = !!f && !w.dataset.f.split(' ').includes(f);
      if (w.hidden || reduce) return;
      if (rang < 5) w.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 550, delay: rang * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      rang++;
    });
    rail.scrollTo({ left: 0, behavior: 'auto' }); dispatchEvent(new Event('resize'));
  }));

  /* ── Professionnels ou particuliers ── */
  const seg = $$('#seg button');
  if (seg.length) {
    const profil = k => { seg.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); $$('#rows [data-k]').forEach(e => { e.hidden = e.dataset.k !== k; }); $(k === 'pro' ? '#c-pro' : '#c-part').checked = true; };
    seg.forEach(b => b.addEventListener('click', () => profil(b.dataset.k)));
  }

  /* ── Formulaire : la demande part au studio (fonction « contact », outils/supabase). Si l'envoi échoue, rien n'est perdu :
     le texte reste en place et un lien l'ouvre, déjà rédigé, dans la messagerie du visiteur. ── */
  const form = $('#form');
  if (form) {
    let touche = false;
    const cases = $$('[name=b]', form), DEST = $('#mail').textContent;
    cases.forEach(i => i.addEventListener('change', () => { touche = true; }));
    besoin = id => { const b = document.getElementById(id); if (!b) return; if (!touche) cases.forEach(i => { i.checked = false; }); b.checked = true; };
    $$('a[data-need]').forEach(a => a.addEventListener('click', () => besoin(a.dataset.need)));
    const etat = $('#status'), fn = $('#f-name'), fm = $('#f-mail'), ft = $('#f-tel'), v = f => f.value.trim();
    const dire = (cls, ...x) => { etat.className = cls; etat.replaceChildren(...x); };
    const erreur = (f, t) => { dire('err', t); f.setAttribute('aria-invalid', true); f.focus(); };
    const secours = debut => {
      const lab = i => i.nextElementSibling.textContent, bes = cases.filter(i => i.checked).map(lab).join(', ');
      const a = document.createElement('a');
      a.href = `mailto:${DEST}?subject=${encodeURIComponent(T.objet + bes)}&body=${encodeURIComponent([v($('#f-msg')), [v(fn), v(fm), v(ft)].filter(Boolean).join('\n')].join('\n\n'))}`;
      a.textContent = T.mail; dire('err', debut, a, '.');
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.hasAttribute('aria-busy')) return;
      [fn, fm, ft].forEach(f => f.removeAttribute('aria-invalid'));
      if (!v(fn)) return erreur(fn, T.nom);
      if (!v(fm) && !v(ft)) return erreur(fm, T.joignable);
      if (v(fm) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v(fm))) return erreur(fm, T.email);
      if (v(ft) && v(ft).replace(/\D/g, '').length < 6) return erreur(ft, T.telephone);
      form.setAttribute('aria-busy', true); dire('', T.envoi);
      const stop = new AbortController(), garde = setTimeout(() => stop.abort(), 15000);
      try {
        const rep = await fetch(form.dataset.envoi, {
          method: 'POST', headers: { 'content-type': 'application/json' }, signal: stop.signal,
          body: JSON.stringify({
            nom: v(fn), email: v(fm), telephone: v(ft), message: v($('#f-msg')), ref: v($('#f-ref')), langue: root.lang, page: location.pathname,
            profil: $('[name=profil]:checked', form).value, besoins: cases.filter(i => i.checked).map(i => i.value),
          }),
        });
        if (rep.status === 429) { secours(T.trop); return; }
        if (!rep.ok || !(await rep.json()).ok) throw new Error(rep.status);
        dire(''); form.hidden = true; const recu = $('#recu'); recu.hidden = false; recu.focus({ preventScroll: true });
        recu.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      } catch { secours(T.echec); } finally { clearTimeout(garde); form.removeAttribute('aria-busy'); }
    });
    const cp = $('#copy');
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(DEST); cp.textContent = T.copie; setTimeout(() => { cp.textContent = T.copier; }, 1600); }
      catch { getSelection().selectAllChildren($('#mail')); cp.textContent = T.choisi; }
    });
  }

  /* ── Note Google : la page affiche 5,0 d'office, puis la note et le nombre d'avis du moment (fonction « avis », outils/supabase).
     Sans réponse, la mention écrite dans la page reste. ── */
  const avis = $('#avis');
  if (avis) fetch(avis.dataset.source).then(r => r.json()).then(({ note, nombre, lien }) => {
    if (!(note >= 1 && note <= 5) || !(nombre > 0)) return;
    $('#avisN').textContent = note.toFixed(1).replace('.', T.decimale);
    $('#avisE').style.setProperty('--n', note);
    $('#avisT').textContent = T.avis(nombre);
    if (/^https:\/\/(maps\.google\.com|www\.google\.com|maps\.app\.goo\.gl)\//.test(lien)) avis.href = lien;
  }).catch(() => {});

  /* ── Site d'exemple : téléphone, tablette, ordinateur (page Création de site) ── */
  const bench = $('#bench');
  if (bench) {
    const f = $('#benchF'), demo = $('#demo'), bs = $$('.seg button', bench);
    let v = 0;
    const poser = n => {
      v = n;
      const vu = Math.min(n, bench.clientWidth), k = vu / n;   // sur petit écran, les grandes tailles sont montrées en réduction
      const h = n < 600 ? 592 : 600;
      f.style.setProperty('--w', vu + 'px'); f.style.height = h * k + 'px';
      demo.style.width = k < 1 ? n + 'px' : '100%'; demo.style.height = h + 'px'; demo.style.transform = k < 1 ? `scale(${k})` : '';
      bs.forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n));
    };
    bs.forEach(b => b.addEventListener('click', () => poser(+b.dataset.v)));
    const large = innerWidth >= 735;
    poser(large && !reduce ? 390 : large ? 1100 : 390);
    addEventListener('resize', () => poser(v));
    /* Le site d'exemple répond aux clics : un gîte s'annonce en grand, le menu change la phrase, « Réserver » confirme */
    const ph = $('.d-hero p', demo), gites = $$('.d-list>div', demo), menuD = $$('.d-nav span', demo), res = $('.d-nav i', demo), base = ph.innerHTML;
    const PHRASES = ['', 'À pied, à vélo,<br>au fil de l’eau.', 'Une route,<br>puis le silence.'];
    const montrer = (html, actif) => { ph.innerHTML = html; [...gites, ...menuD].forEach(e => e.setAttribute('aria-pressed', e === actif)); if (!reduce) ph.animate([{ opacity: .2 }, { opacity: 1 }], 350); };
    const bouton = (e, f) => { e.tabIndex = 0; e.setAttribute('role', 'button'); e.addEventListener('click', f); e.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); f(); } }); };
    ph.setAttribute('aria-live', 'polite');
    gites.forEach(g => bouton(g, () => montrer(`${$('b', g).textContent}<br><small style="font-size:.5em">${$('p', g).lastChild.textContent}</small>`, g)));
    menuD.forEach((m, i) => bouton(m, () => montrer(PHRASES[i] || base, m)));
    bouton(res, () => { const on = res.textContent === 'Réserver'; res.textContent = on ? 'Demande envoyée' : 'Réserver'; });
    /* À l'arrivée, le site passe tout seul du téléphone à l'ordinateur ; un clic du visiteur prend la main */
    if (large && !reduce) {
      const t = [];
      bs.forEach(b => b.addEventListener('click', () => t.forEach(clearTimeout)));
      const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); t.push(setTimeout(() => poser(768), 700), setTimeout(() => poser(1100), 2100)); } }, { threshold: .55 });
      o.observe(f);
    }
  }

  /* ── Film de la fidélité : muet, lancé à l'écran ; « Avec le son » le reprend au début ── */
  const fv = $('.film video');
  if (fv) {
    const b = $('#filmBtn'), eco = navigator.connection && navigator.connection.saveData;
    let stop = false, auto = false;
    fv.muted = true;
    b.addEventListener('click', () => { fv.currentTime = 0; fv.muted = false; fv.play().catch(() => {}); b.hidden = true; });
    fv.addEventListener('volumechange', () => { if (!fv.muted) b.hidden = true; });
    if (!reduce && !eco) {
      fv.addEventListener('pause', () => { if (!auto && !fv.ended) stop = true; auto = false; });
      fv.addEventListener('play', () => { stop = false; });
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { if (!stop && !fv.ended) fv.play().catch(() => {}); } else if (!fv.paused) { auto = true; fv.pause(); }
      }, { threshold: .5 }).observe(fv);
    }
  }

  /* ── Carte de fidélité à essayer (enseignes fictives) ── */
  const pass = $('#pass');
  if (pass) {
    const METIERS = {
      boulangerie: { nom: 'Fournil Aurore', c: ['#3b2412', '#fbe9cf', '#d9a86c'], mode: 'stamps', n: 7, lbl: 'Baguettes', rec: 'La 11e baguette offerte.', meca: 'Tampons : un par passage, au rythme du pain quotidien.', moment: 'Un petit mot après 7 jours sans passage.' },
      coiffeur: { nom: 'Atelier Sillage', c: ['#1f2433', '#e9ecf5', '#9aa6c7'], mode: 'tiers', n: 6, seuils: [1, 4, 8], tiers: ['Membre', 'Habitué', 'Fidèle'], u: 'visites', lbl: 'Visites', rec: 'Un soin offert au palier Fidèle.', meca: 'Paliers : les visites sont espacées, chaque palier ouvre un avantage.', moment: 'Une invitation six semaines après la dernière coupe.' },
      pizzeria: { nom: 'Pizzeria Brace', c: ['#3a0f0c', '#fde8d8', '#f08a5d'], mode: 'points', n: 60, max: 100, pas: 20, lbl: 'Points', rec: 'Une pizza offerte à 100 points.', meca: 'Points : un par euro, les grandes tablées comptent davantage.', moment: 'Le vendredi, juste avant le service du soir.' },
      fleuriste: { nom: 'Atelier Pétale', c: ['#24182a', '#f8ecf4', '#e39ac0'], mode: 'points', n: 90, max: 150, pas: 30, lbl: 'Points', rec: 'Un bouquet offert à 150 points.', meca: 'Points : du brin de muguet au bouquet de mariage, chaque euro compte.', moment: 'Quelques jours avant la fête des mères.' },
      epicerie: { nom: 'Maison Zeste', c: ['#2e2a0e', '#fff6c9', '#e3c84a'], mode: 'stamps', n: 4, lbl: 'Passages', rec: 'Un pot de confiture offert.', meca: 'Tampons : un dès 15 € d’achat, pour les paniers gourmands.', moment: 'À l’arrivée des agrumes de saison.' },
      sport: { nom: 'Club Élan', c: ['#0c2233', '#e3f2fb', '#5fb4e5'], mode: 'tiers', n: 28, seuils: [1, 12, 30], tiers: ['Débutant', 'Régulier', 'Assidu'], u: 'séances', lbl: 'Séances', rec: 'Une séance de coaching au palier Assidu.', meca: 'Paliers : la régularité récompensée, séance après séance.', moment: 'Un encouragement après 10 jours sans séance.' },
    };
    const box = $('#essayer'), z = $('.ps-z', pass), msg = $('#passMsg'), btn = $('#tampon'), chips = $$('#metiers button');
    const put = (k, v) => $$(`[data-f="${k}"]`, box).forEach(e => { e.textContent = v.replace(/ ([:;?!€])/g, '\u00a0$1'); });
    let m, n;
    const fin = () => m.mode === 'stamps' ? 10 : m.mode === 'points' ? m.max : m.seuils[2];
    const peindre = neuf => {
      if (m.mode === 'stamps') z.innerHTML = '<div class="st">' + Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}${neuf && i === n - 1 ? ' new' : ''}"><svg class="ic"><use href="#ic-check"/></svg></i>`).join('') + '</div>';
      if (m.mode === 'points') {
        if (!$('.pts-c', z) || !neuf) z.innerHTML = '<div class="pts-c"><b></b> points<u><i></i></u></div>';
        $('.pts-c b', z).textContent = n; $('.pts-c u i', z).style.setProperty('--k', n / m.max);
      }
      if (m.mode === 'tiers') z.innerHTML = '<div class="trs">' + m.tiers.map((t, i) => `<span class="${n >= m.seuils[i] ? 'on' : ''}">${t}<small>${m.seuils[i]} ${i ? m.u : m.u.slice(0, -1)}</small></span>`).join('') + '</div>';
      put('val', m.mode === 'stamps' ? `${n}/10` : `${n}`);
      btn.textContent = n >= fin() ? 'Recommencer' : 'Valider un passage';
    };
    const choisir = k => {
      m = METIERS[k]; n = m.n;
      ['--pc', '--pf', '--pl'].forEach((v, i) => pass.style.setProperty(v, m.c[i]));
      $('.ps-a', pass).style.backgroundImage = `url("${IMG}cartes/${k}.webp")`;
      ['nom', 'lbl', 'rec', 'meca', 'moment'].forEach(f => put(f, m[f])); put('rec2', m.rec.replace(/\.$/, ''));
      msg.textContent = 'Carte d’exemple, commerce fictif.'; peindre();
    };
    btn.addEventListener('click', () => {
      if (n >= fin()) { n = 0; msg.textContent = 'Nouvelle carte.'; peindre(); return; }
      n = Math.min(fin(), n + (m.pas || 1)); peindre(true);
      msg.textContent = n >= fin() ? 'Récompense débloquée. Le client la montre au comptoir.' : 'Passage validé. La carte se met à jour dans le téléphone.';
    });
    chips.forEach(b => b.addEventListener('click', () => { chips.forEach(x => x.setAttribute('aria-pressed', x === b)); choisir(b.dataset.m); }));
    choisir('boulangerie');
    /* À l'arrivée, les tampons déjà gagnés se posent un par un */
    if (!reduce) { const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const s = $('.st', z); if (s) { [...s.children].forEach((i, k) => i.style.setProperty('--i', k)); s.classList.add('pose'); } }, { threshold: .5 }); o.observe(pass); }
  }
})();
