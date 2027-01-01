/* MTX Développement · démos cliquables des appareils (décembre 2026). Chargé par mtx.js quand un visuel approche de l'écran.
   Principe : les vraies captures des projets, reliées entre elles par leurs vrais boutons, plus quelques fonctions
   rejouées en direct (chrono, tampons, tri, jeu). Rien n'est enregistré, aucune requête tierce.
   ▸ Ajouter un écran ou un bouton : objet P plus bas. Une zone = [x, y, largeur, hauteur, 'nom lu à voix haute', action].
     Action : un numéro (écran suivant), 'retour', ou une fonction. Repère : 400 × 870 pour un téléphone, 700 × 437,5 pour un Mac. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IMG = document.currentScript.src.replace(/js\/demos\.js.*$/, 'img/');
  const FR = document.documentElement.lang === 'fr';
  /* Textes autour des démos, en italien et en anglais (les interfaces, elles, restent celles des vraies apps, en français) */
  const trad = (d => x => (d && d[x]) || x)({
    it: { 'Cartes de fidélité': 'Carte fedeltà', 'Ouvrez les onglets, filtrez les demandes.': 'Apri le schede, filtra le richieste.', 'La course est lancée. Mettez en pause, ouvrez la carte, revoyez la course.': 'La corsa è partita. Metti in pausa, apri la mappa, rivedi la corsa.', 'Un seul doigt\u00a0: touchez l’écran pour sauter d’une planète à l’autre.': 'Un solo dito: tocca lo schermo per saltare da un pianeta all’altro.', 'Lancez un nouveau mémo\u00a0: le texte s’écrit pendant que l’on parle.': 'Avvia un nuovo memo: il testo si scrive mentre parli.', 'Ouvrez le site Triade, puis filtrez ses fichiers dans l’inspecteur.': 'Apri il sito Triade, poi filtra i suoi file nell’ispettore.', 'Parcourez les voyages, le programme et les souvenirs.': 'Sfoglia i viaggi, il programma e i ricordi.', 'Ouvrez l’objectif Japon et ajoutez un versement.': 'Apri l’obiettivo Giappone e aggiungi un versamento.', 'Glissez la photo\u00a0: à gauche elle part, à droite elle reste.': 'Trascina la foto: a sinistra va via, a destra resta.', 'Révisez quelques capitales, puis notez votre réponse.': 'Ripassa qualche capitale, poi valuta la tua risposta.', 'Retrouvez le passeport, surveillez les échéances, créez le PDF du dossier.': 'Ritrova il passaporto, controlla le scadenze, crea il PDF della pratica.', 'Demandez une autre phrase, puis gardez vos préférées.': 'Chiedi un’altra frase, poi conserva le tue preferite.', 'Touchez l’épingle bleue pour ouvrir le belvédère, ou ajoutez un lieu.': 'Tocca la puntina blu per aprire il belvedere, o aggiungi un luogo.', 'Ouvrez un chantier et validez le jalon pour libérer les fonds.': 'Apri un cantiere e conferma la tappa per sbloccare i fondi.', 'Scannez la carte de Camille et posez le dernier tampon.': 'Scansiona la carta di Camille e metti l’ultimo timbro.', 'Naviguez dans la barre latérale, puis choisissez un article du stock.': 'Naviga nella barra laterale, poi scegli un articolo del magazzino.', 'Passez des devis aux factures, puis lancez le chronomètre.': 'Passa dai preventivi alle fatture, poi avvia il cronometro.', 'Entrez dans l’agence, ouvrez les panneaux, éteignez la lumière.': 'Entra nell’agenzia, apri i pannelli, spegni la luce.', 'Posez une question\u00a0: la réponse s’ouvre avec ses sources.': 'Fai una domanda: la risposta si apre con le sue fonti.', 'La même réponse, sur le téléphone.': 'La stessa risposta, sul telefono.', 'Sélectionnez une cellule, changez une quantité\u00a0: le total suit.': 'Seleziona una cella, cambia una quantità: il totale si aggiorna.', 'Créez un texte, un tableau ou une présentation.': 'Crea un testo, una tabella o una presentazione.', 'Choisissez un format sur la roue\u00a0: le fichier change de peau.': 'Scegli un formato sulla ruota: il file cambia pelle.', 'Un site d’exemple\u00a0: faites défiler, ouvrez une création, réservez un atelier.': 'Un sito di esempio: scorri, apri una creazione, prenota un laboratorio.', 'Le même site, sur le téléphone.': 'Lo stesso sito, sul telefono.', 'Touchez une carte pour la présenter, puis son code pour valider un passage.': 'Tocca una carta per mostrarla, poi il suo codice per convalidare un passaggio.', 'Essayer ': 'Prova ', 'Fermer': 'Chiudi', 'La carte de fidélité': 'Prezzi e preventivo', 'La création de site': 'Prezzi e preventivo', 'Film et écrans': 'Video e schermate', 'Six commerces fictifs, six mécaniques. La carte se met à jour à chaque passage.': 'Sei negozi fittizi, sei meccaniche. La carta si aggiorna a ogni passaggio.', 'Site d’exemple, commerce fictif.': 'Sito di esempio, negozio fittizio.', 'Les vraies interfaces du projet, avec des données de démonstration.': 'Le vere interfacce del progetto, con dati dimostrativi.' },
    en: { 'Cartes de fidélité': 'Loyalty cards', 'Ouvrez les onglets, filtrez les demandes.': 'Open the tabs, filter the requests.', 'La course est lancée. Mettez en pause, ouvrez la carte, revoyez la course.': 'The run has started. Pause it, open the map, look back at the run.', 'Un seul doigt\u00a0: touchez l’écran pour sauter d’une planète à l’autre.': 'One finger only: tap the screen to jump from planet to planet.', 'Lancez un nouveau mémo\u00a0: le texte s’écrit pendant que l’on parle.': 'Start a new memo: the text appears as you speak.', 'Ouvrez le site Triade, puis filtrez ses fichiers dans l’inspecteur.': 'Open the Triade site, then filter its files in the inspector.', 'Parcourez les voyages, le programme et les souvenirs.': 'Browse the trips, the schedule and the memories.', 'Ouvrez l’objectif Japon et ajoutez un versement.': 'Open the Japan goal and add a deposit.', 'Glissez la photo\u00a0: à gauche elle part, à droite elle reste.': 'Swipe the photo: left and it goes, right and it stays.', 'Révisez quelques capitales, puis notez votre réponse.': 'Review a few capitals, then rate your answer.', 'Retrouvez le passeport, surveillez les échéances, créez le PDF du dossier.': 'Find the passport, watch the deadlines, create the PDF of the file.', 'Demandez une autre phrase, puis gardez vos préférées.': 'Ask for another quote, then keep your favourites.', 'Touchez l’épingle bleue pour ouvrir le belvédère, ou ajoutez un lieu.': 'Tap the blue pin to open the viewpoint, or add a place.', 'Ouvrez un chantier et validez le jalon pour libérer les fonds.': 'Open a job and approve the milestone to release the funds.', 'Scannez la carte de Camille et posez le dernier tampon.': 'Scan Camille’s card and add the last stamp.', 'Naviguez dans la barre latérale, puis choisissez un article du stock.': 'Move around the sidebar, then pick an item from the stock.', 'Passez des devis aux factures, puis lancez le chronomètre.': 'Go from quotes to invoices, then start the timer.', 'Entrez dans l’agence, ouvrez les panneaux, éteignez la lumière.': 'Walk into the office, open the panels, turn off the light.', 'Posez une question\u00a0: la réponse s’ouvre avec ses sources.': 'Ask a question: the answer opens with its sources.', 'La même réponse, sur le téléphone.': 'The same answer, on the phone.', 'Sélectionnez une cellule, changez une quantité\u00a0: le total suit.': 'Select a cell, change a quantity: the total follows.', 'Créez un texte, un tableau ou une présentation.': 'Create a text, a table or a presentation.', 'Choisissez un format sur la roue\u00a0: le fichier change de peau.': 'Pick a format on the wheel: the file changes its skin.', 'Un site d’exemple\u00a0: faites défiler, ouvrez une création, réservez un atelier.': 'A sample site: scroll, open a piece, book a workshop.', 'Le même site, sur le téléphone.': 'The same site, on the phone.', 'Touchez une carte pour la présenter, puis son code pour valider un passage.': 'Tap a card to present it, then its code to validate a visit.', 'Essayer ': 'Try ', 'Fermer': 'Close', 'La carte de fidélité': 'Prices and quote', 'La création de site': 'Prices and quote', 'Film et écrans': 'Film and screens', 'Six commerces fictifs, six mécaniques. La carte se met à jour à chaque passage.': 'Six fictional shops, six reward schemes. The card updates at every visit.', 'Site d’exemple, commerce fictif.': 'Sample site, fictional shop.', 'Les vraies interfaces du projet, avec des données de démonstration.': 'The project’s real interfaces, with demonstration data.' },
  }[document.documentElement.lang]);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, souris = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), eur = v => v.toLocaleString('fr-FR').replace(/\s/g, '\u202f') + '\u00a0€';
  const eur2 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\s/g, '\u202f') + '\u00a0€';
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const svg = (d, t = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.6), COEUR = svg('<path fill="currentColor" d="M12 20S4 15 4 9.3C4 6.6 6 5 8.1 5 9.800 5 11.200 5.900 12 7.300 12.800 5.900 14.200 5 15.900 5 18 5 20 6.600 20 9.300 20 15 12 20 12 20z"/>');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.500v15l12.500-7.500z"/></svg>';

  /* ═══ Moteur ═══ */
  function creer(hote, cle, n, quand = () => {}) {
    const p = P[cle], [L, H] = p.dim || (p.mac ? [800, 500] : [400, 865]), U = p.mac ? [700, 437.5] : [400, 870];
    const dm = document.createElement('div');
    if (!FR) dm.lang = 'fr';
    dm.className = 'dm' + (p.mac ? ' dm-m' : p.dim && L > 700 ? ' dm-m' : ' dm-p');
    dm.style.width = L + 'px'; dm.style.height = H + 'px'; dm.tabIndex = -1;
    dm.setAttribute('role', 'group');
    const dit = document.createElement('p'); dit.className = 'vh'; dit.setAttribute('aria-live', 'polite'); dm.append(dit);
    hote.append(dm);
    const etat = {}, pile = []; let page = null, ici = 0, arrets = [], touche = false;
    const nettoyer = () => { arrets.forEach(f => f()); arrets = []; };

    function aller(k, sens = 1) {
      if (k === 'retour') { k = pile.pop() || 1; sens = -1; } else if (ici && ici !== k) { pile.push(ici); if (pile.length > 20) pile.shift(); }
      nettoyer();
      const vieux = page, clavier = dm.contains(document.activeElement) && document.activeElement !== dm && document.activeElement.matches(':focus-visible');
      ici = k; page = document.createElement('div'); page.className = 'pg';
      const h = p.mac && p.h ? p.h[k - 1] : p.mac ? 500 : p.dim ? H : 870;
      const bx = document.createElement('div'); bx.className = 'bx'; bx.style.height = h + 'px'; page.append(bx);
      const X = x => x * L / U[0], Y = y => y * h / U[1];
      const a = {
        cle, etat, el: bx, page, dm, k, aller, L, H,
        /* zone cliquable, invisible tant qu'on ne la cherche pas */
        zone(x, y, w, hh, nom, f, cls = '') {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'zn ' + cls; b.setAttribute('aria-label', nom);
          b.style.cssText = `left:${X(x)}px;top:${Y(y)}px;width:${X(w)}px;height:${Y(hh)}px`;
          b.addEventListener('click', e => { if (Array.isArray(f)) { f[0](a); aller(f[1]); } else if (typeof f === 'function') f(b, e); else aller(f, f === 'retour' ? -1 : 1); });
          bx.append(b); return b;
        },
        /* petit morceau d'écran redessiné par-dessus la capture */
        bloc(x, y, w, hh, css = '', html = '', cls = '') {
          const d = document.createElement('div'); d.className = 'bl ' + cls; d.innerHTML = html;
          d.style.cssText = `left:${X(x)}px;top:${Y(y)}px;width:${X(w)}px;height:${Y(hh)}px;${css}`;
          bx.append(d); return d;
        },
        /* bande recopiée de la capture (listes filtrées) */
        tranche(y, hh, x = 0, w = U[0]) {
          const d = document.createElement('div'); d.className = 'tr';
          d.style.cssText = `width:${X(w)}px;height:${Y(hh)}px;background:url("${src(k)}") ${-X(x)}px ${-Y(y)}px/${L}px ${h}px no-repeat`; return d;
        },
        toutes(ms, f) { const t = setInterval(f, ms); arrets.push(() => clearInterval(t)); },
        dans(ms, f) { const t = setTimeout(f, ms); arrets.push(() => clearTimeout(t)); },
        image(f) { let r, t0 = 0, on = true; const g = t => { if (!on) return; r = requestAnimationFrame(g); f(Math.min(.04, (t - (t0 || t)) / 1000), t); t0 = t; }; r = requestAnimationFrame(g); arrets.push(() => { on = false; cancelAnimationFrame(r); }); },
        dire(t) { dit.textContent = t; },
        largeur(el, w) { const v = el.scrollWidth; if (v) el.style.transform = `scaleX(${(w / v).toFixed(3)})`; },
        toast(t, cls = '') { $$('.toast', dm).forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast ' + cls; d.innerHTML = t; dm.append(d); dit.textContent = d.textContent; setTimeout(() => d.remove(), 2800); },
      };
      const src = i => `${IMG}ecrans/${p.img || cle}-${i}.webp`;
      if (!p.html && !(p.virtuel && p.virtuel[k])) { const im = new Image(); im.src = src(k); im.alt = ''; im.draggable = false; bx.append(im); }
      const z = p.z && p.z[k]; (typeof z === 'function' ? z(a) : z || []).forEach(t => a.zone(...t));
      dm.append(page);
      if (p.vue && p.vue[k]) p.vue[k](a);
      if (p.html) p.html(a);
      const nom = p.ecrans && p.ecrans[k - 1];
      dm.setAttribute('aria-label', `Démo de ${p.nom}${nom ? '\u00a0: ' + nom : ''}`);
      if (vieux) {
        if (nom) dit.textContent = nom;
        if (!calme) page.animate(p.mac ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: .2, transform: `translateX(${sens * 26}%)` }, { opacity: 1, transform: 'none' }], { duration: p.mac ? 180 : 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
        setTimeout(() => vieux.remove(), calme ? 0 : p.mac ? 180 : 320);
        vieux.inert = true;
        if (clavier) { const f = $('button', page); (f || dm).focus({ preventScroll: true }); }
      }
      if (!touche && !p.html) guide();
      quand(k);
    }
    /* Point qui pulse sur le premier bouton utile, jusqu'au premier geste */
    function guide() {
      const l = $$('.zn', page), z = l.find(b => !/^(Retour|Fermer)/.test(b.getAttribute('aria-label')) && b.offsetTop < H * .86) || l[0]; if (!z) return;
      const i = document.createElement('i'), w = z.offsetWidth; i.className = 'pt'; i.style.left = z.offsetLeft + (w > 110 ? w - 28 : w / 2) + 'px'; i.style.top = z.offsetTop + z.offsetHeight / 2 + 'px'; z.after(i);
    }
    dm.addEventListener('pointerdown', () => { if (!touche) { touche = true; $$('.pt', dm).forEach(x => x.remove()); dm.classList.add('actif'); } });
    /* Un clic à côté montre où l'on peut cliquer */
    let t; dm.addEventListener('click', e => { if (e.target.closest('button,input,textarea,a,canvas,.jeu,.libre')) return; dm.classList.add('montre'); clearTimeout(t); t = setTimeout(() => dm.classList.remove('montre'), 900); });
    aller(n);
    return { dm, L, H, aller: k => { touche = true; dm.classList.add('actif'); aller(k); }, fin() { nettoyer(); dm.remove(); }, get ici() { return ici; } };
  }
  const onglets = (y, h, l) => l.map(([x, w, nom, f]) => [x, y, w, h, nom, f]);

  /* Case à cocher ronde des listes de tâches */
  const cases = (a, ys, x, coul, voile) => ys.forEach((y, i) => {
    const c = 'c' + a.k + '-' + i, b = a.zone(x - 22, y - 22, 44, 44, 'Cocher la tâche', () => { a.etat[c] = !a.etat[c]; peindre(); a.dire(a.etat[c] ? 'Tâche terminée' : 'Tâche à faire'); }, 'coche');
    const v = a.bloc(x + 24, y - 15, 230, 50, `background:${voile};opacity:0;transition:opacity .25s;pointer-events:none`);
    const peindre = () => { b.setAttribute('aria-pressed', !!a.etat[c]); b.innerHTML = a.etat[c] ? `<i style="background:${coul}">${CHECK}</i>` : ''; v.style.opacity = a.etat[c] ? .62 : 0; };
    peindre();
  });
  /* Pastilles de filtre : la liste est recomposée avec les bandes de la capture */
  const filtre = (a, { zone: [x, y, w, h], fond, carte = '#fff', rayon = 18, actif, repos, chips }) => {
    const bs = chips.map(([cx, cy, cw, ch, nom, bandes], i) => { const b = a.zone(cx, cy, cw, ch, 'Filtrer\u00a0: ' + nom, () => choisir(i), 'pastille'); b.dataset.t = nom; b.dataset.b = JSON.stringify(bandes); return b; });
    const liste = a.bloc(x, y, w, h, `background:${fond};display:none`);
    const choisir = i => {
      bs.forEach((b, k) => { const on = k === i; b.setAttribute('aria-pressed', on); b.textContent = i && (on || !k) ? b.dataset.t : ''; b.style.background = i && (on || !k) ? (on ? actif : repos) : ''; b.style.color = on ? '#fff' : a.etat.encre || '#3d36c9'; });
      liste.style.display = i ? '' : 'none'; if (!i) return;
      const c = document.createElement('div'); c.style.cssText = `background:${carte};border-radius:${rayon}px;overflow:hidden`;
      JSON.parse(bs[i].dataset.b).forEach(([ty, th]) => c.append(a.tranche(ty, th, x, w))); liste.replaceChildren(c);
      a.dire(`${bs[i].dataset.t}\u00a0: ${JSON.parse(bs[i].dataset.b).length} résultats`);
    };
  };
  const coeur = (a, x, y, r, on, coul = '#ff2d55', fond = '#fff', vide = '#8e8e93') => {
    const c = 'h' + a.k + x + y; if (!(c in a.etat)) a.etat[c] = on;
    const b = a.zone(x - r, y - r, 2 * r, 2 * r, 'Favori', () => { a.etat[c] = !a.etat[c]; peindre(true); a.dire(a.etat[c] ? 'Ajouté aux favoris' : 'Retiré des favoris'); }, 'coeur');
    const peindre = anim => { const v = a.etat[c]; b.setAttribute('aria-pressed', v); b.innerHTML = v === on ? '' : `<i style="background:${fond};color:${v ? coul : vide}">${v ? COEUR : COEUR.replace('fill="currentColor"', '')}</i>`; if (anim && !calme) b.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 320); };
    peindre();
  };

  /* ═══ Projets ═══ */
  const T = {   // barres d'onglets : positions relevées sur les captures
    kompagnion: onglets(790, 58, [[28, 76, 'Accueil', 1], [92, 66, 'Clients', 5], [156, 60, 'Projets', 4], [218, 70, 'Demandes', 2], [290, 88, 'Documents', 3]]),
    gorun: onglets(790, 58, [[96, 70, 'Activités', 4], [28, 68, 'Courir', 1], [236, 64, 'Santé', 6]]),
    steno: onglets(790, 58, [[24, 94, 'Mémos', 1], [124, 66, 'Tâches', 4]]),
    tirelire: onglets(790, 58, [[100, 62, 'Objectifs', 2], [166, 70, 'Statistiques', 4], [240, 62, 'Planning', 5], [24, 76, 'Synthèse', 1]]),
    escale: onglets(788, 60, [[198, 88, 'Souvenirs', 4], [24, 94, 'Voyages', 1]]),
    epure: onglets(788, 60, [[28, 60, 'Accueil', 4], [88, 84, 'Trier', 1]]),
    synapse: onglets(790, 58, [[196, 92, 'Statistiques', 3], [24, 98, 'Paquets', 1]]),
    tiroir: onglets(788, 60, [[98, 72, 'Documents', 5], [170, 72, 'Échéances', 2], [242, 60, 'Dossiers', 3], [24, 74, 'Accueil', 1]]),
    elan: onglets(790, 58, [[128, 84, 'Bibliothèque', 3], [212, 80, 'Mes phrases', 4], [292, 78, 'Widgets', 5], [24, 104, 'Aujourd’hui', 1]]),
    memora: onglets(788, 60, [[96, 62, 'Spots', 4], [158, 78, 'Statistiques', 3], [26, 70, 'Carte', 1]]),
    maillon: onglets(790, 58, [[100, 68, 'Chantiers', 2], [170, 66, 'Apporter une affaire', 5], [238, 60, 'Gains', 3], [24, 76, 'Explorer', 1], [300, 68, 'Profil\u00a0: passer côté artisan', 4]]),
    loyalty: onglets(788, 60, [[98, 60, 'Scanner', 2], [160, 62, 'Clients', 3], [224, 72, 'Programme', 5], [24, 74, 'Accueil', 1]]),
    volta: onglets(0, 14, [[33, 'Tableau de bord', 1], [48, 'Stock', 2], [63, 'Fournisseurs', 5], [78, 'Devis', 3], [93, 'Budget', 4]].map(([y, n, f]) => [y, 0, n, f])).map(([y, , , , n, f]) => [6, y, 90, 14, n, f]),
    gestion: [[161, 'Devis', 3], [178, 'Factures', 2], [213, 'Projets', 6], [230, 'Temps', 5], [299, 'Trésorerie', 4], [57, 'Tableau de bord', 1]].map(([y, n, f]) => [6, y, 112, 16, n, f]),
    ka: [[235, 'Recherche\u00a0: origines de l’IA', 1], [115, 'Bibliothèque', 5], [134, 'Exploration', 4], [32, 'Nouvelle recherche', 2]].map(([y, n, f]) => [7, y, 132, 16, n, f]),
  };
  const NEUF = [20, 734, 360, 46, 'Nouveau mémo', [a => { a.dm.dataset.neuf = 1; }, 2]];
  const sauf = (l, k) => l.filter(z => z[5] !== k);

  /* Course en direct : une seule horloge pour les écrans Stats et Carte */
  const course = a => {
    const e = a.etat; e.s = e.s || 2004; if (e.on === undefined) e.on = true;
    const vit = 298, dist = () => 6.42 + (e.s - 2004) / vit, bouton = a.zone(154, 733, 92, 92, 'Pause', () => { e.on = !e.on; peindre(); a.dire(e.on ? 'Course reprise' : 'Course en pause'); }, 'rond');
    const peindre = () => { bouton.setAttribute('aria-label', e.on ? 'Pause' : 'Reprendre'); bouton.innerHTML = e.on ? '' : `<i style="background:#fff;color:#000">${PLAY}</i>`; };
    peindre();
    let maj = () => {};
    if (a.k === 1) {
      const noir = 'background:#000;color:#fff;font-weight:900;text-align:center;white-space:nowrap;line-height:1;font-variant-numeric:tabular-nums;display:grid;place-items:center';
      const n = t => `<span style="display:inline-block">${t}</span>`;
      const d = a.bloc(70, 178, 260, 108, noir + ';font-size:120px;letter-spacing:-.02em', n('6,42')), t = a.bloc(50, 338, 116, 42, noir + ';font-size:41px', n('33:24')),
        r = a.bloc(28, 624, 180, 22, 'background:#1b1a1d;color:#fff;font-weight:600;font-size:14.500px;line-height:22px', 'Reste 1,74 km'), b = a.bloc(30, 651, 340, 8, 'border-radius:9px;background:#39393d;overflow:hidden', '<i style="display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ff5a1f,#ff2d55)"></i>');
      a.largeur(d.firstChild, 212); a.largeur(t.firstChild, 93);
      maj = () => { const k = dist(); d.firstChild.textContent = k.toFixed(2).replace('.', ','); t.firstChild.textContent = mmss(e.s); r.textContent = `Reste ${Math.max(0, 8.16 - k).toFixed(2).replace('.', ',')} km`; b.firstChild.style.width = clamp(k / 8.16 * 100, 0, 100) + '%'; };
    }
    maj(); a.toutes(1000, () => { if (e.on) { e.s++; maj(); } });
  };

  const P = {
    kompagnion: { nom: 'Kompagnion', phrase: trad('Ouvrez les onglets, filtrez les demandes.'), ecrans: ['Accueil', 'Demandes', 'Documents', 'Projets', 'Clients'],
      z: { 1: [[206, 252, 178, 122, 'Demandes ouvertes', 2], [16, 252, 178, 122, 'Projets en cours', 4], [16, 388, 178, 120, 'À encaisser\u00a0: documents', 3], [206, 388, 178, 120, 'Encaissé cette année\u00a0: documents', 3], [16, 522, 368, 70, 'Facture en retard', 3], [296, 616, 88, 32, 'Tout voir', 2], ...sauf(T.kompagnion, 1)],
        2: sauf(T.kompagnion, 2), 3: sauf(T.kompagnion, 3), 4: sauf(T.kompagnion, 4), 5: sauf(T.kompagnion, 5) },
      vue: { 2(a) { filtre(a, { zone: [16, 217, 368, 520], fond: '#f2f1f6', actif: '#5750eb', repos: '#fff', chips: [[15, 176, 82, 32, 'À traiter', []], [105, 176, 70, 32, 'Toutes', [[217, 108], [326, 108], [437, 108], [548, 92], [640, 94]]], [183, 176, 114, 32, 'Nouvelle', [[217, 108], [326, 108], [437, 108]]], [305, 176, 95, 32, 'En cours', [[548, 92]]]] }); } } },

    gorun: { nom: 'GoRun', phrase: trad('La course est lancée. Mettez en pause, ouvrez la carte, revoyez la course.'), ecrans: ['Course en direct', 'Carte', 'Détail', 'Activités', 'Graphiques', 'Santé'],
      z: { 1: [[200, 70, 78, 38, 'Carte', 2], [342, 68, 44, 44, 'Terminer la course', 4]], 2: [[124, 70, 76, 38, 'Stats', 1], [342, 68, 44, 44, 'Terminer la course', 4]],
        3: [[16, 538, 368, 240, 'Voir les graphiques', 5], [16, 62, 44, 44, 'Retour', 4], ...sauf(T.gorun, 4)], 4: [[16, 482, 368, 84, 'Course du lundi matin', 3], ...sauf(T.gorun, 4)],
        5: [[16, 62, 44, 44, 'Retour', 4], [16, 116, 368, 150, 'Revenir au résumé', 3], [26, 792, 50, 50, 'Activités', 4]], 6: sauf(T.gorun, 6) }, vue: { 1: course, 2: course } },

    space: { nom: 'Space', phrase: trad('Un seul doigt\u00a0: touchez l’écran pour sauter d’une planète à l’autre.'), ecrans: ['Accueil', 'Partie', 'Missions', 'Skins', 'Continuer\u00a0?'], virtuel: { 2: 1 },
      z: { 1: [[20, 350, 360, 380, 'Jouer', 2], [132, 750, 56, 56, 'Skins', 4]], 3: [[64, 684, 272, 56, 'Rejouer', 2], [102, 764, 50, 50, 'Accueil', 1], [248, 764, 50, 50, 'Skins', 4], [322, 232, 42, 42, 'Fermer', 1]],
        4: [[20, 74, 44, 44, 'Fermer', 1]], 5: [[50, 502, 300, 62, 'Continuer', 2], [130, 592, 140, 42, 'Non merci', 1]] },
      vue: {
        1(a) { const e = a.etat; e.niv = e.niv ?? 1; const noms = ['Facile', 'Normal', 'Difficile'], xs = [[74, 76], [152, 82], [236, 90]];
          const f = a.bloc(72, 297, 256, 43, 'background:#1c1240;border-radius:22px;box-shadow:inset 0 0 0 1px #3a2f66;pointer-events:none'); const bs = noms.map((n, i) => a.zone(xs[i][0], 300, xs[i][1], 37, n, () => { e.niv = i; p(); }, 'niv'));
          const p = () => bs.forEach((b, i) => { b.textContent = noms[i]; b.setAttribute('aria-pressed', i === e.niv); b.style.cssText += `;color:${i === e.niv ? '#0b0b1e' : '#a9a3c9'};background:${i === e.niv ? '#4fd9e6' : 'none'}`; }); p(); f.after(...bs);
          if (e.record > 9) a.bloc(168, 252, 100, 24, 'background:#120b30;color:#fff;font:800 17px/24px ui-rounded,system-ui', 'RECORD ' + e.record); },
        2: a => jeu(a),
        3(a) { [[278, 312, 20], [278, 405, 30], [278, 498, 50]].forEach(([x, y, g], i) => { const c = 'm' + i, b = a.zone(x, y, 74, 38, `Récupérer ${g} cristaux`, () => { a.etat[c] = 1; p(); a.dire(`${g} cristaux gagnés`); }, 'pris'); const p = () => { b.innerHTML = a.etat[c] ? `<i>${CHECK}</i>` : ''; b.disabled = !!a.etat[c]; }; p(); }); },
        4(a) { const e = a.etat; e.skin = e.skin || '#ff8c3a'; [[20, '#ffffff', 'Moon'], [144, '#ff8c3a', 'Orange']].forEach(([x, c, n]) => { const b = a.zone(x, 138, 112, 126, 'Skin ' + n, () => { e.skin = c; p(); a.dire('Skin équipé'); }, 'skin'); b.dataset.c = c; });
          const p = () => $$('.skin', a.el).forEach(b => { const on = b.dataset.c === e.skin; b.setAttribute('aria-pressed', on); b.innerHTML = `<span style="background:#2a1e4c;color:${on ? '#6fe08a' : '#fff'}">${on ? 'Équipé' : 'Choisir'}</span>`; b.style.boxShadow = `inset 0 0 0 2.500px ${on ? '#6fe08a' : '#3c3068'}`; }); p(); },
      } },

    steno: { nom: 'Sténo', phrase: trad('Lancez un nouveau mémo\u00a0: le texte s’écrit pendant que l’on parle.'), ecrans: ['Mémos', 'Enregistrement', 'Mémo rangé', 'Tâches', 'Projet Atlas'],
      z: { 1: [NEUF, [0, 170, 400, 66, 'Tâches ouvertes', 4], [0, 306, 400, 108, 'Appeler Julie et envoyer le planning', 3], [0, 428, 400, 100, 'Projet Atlas', 5], ...sauf(T.steno, 1)],
        2: [[112, 750, 260, 68, 'Terminer', 5], [12, 64, 40, 40, 'Réduire', 1]], 3: [[14, 62, 46, 44, 'Retour', 1], NEUF, ...T.steno], 4: [NEUF, ...sauf(T.steno, 4)], 5: [[14, 62, 46, 44, 'Retour', 1], NEUF, ...T.steno] },
      vue: { 3(a) { cases(a, [466, 567], 47, '#e0433a', '#fff'); }, 4(a) { cases(a, [240, 359, 455, 551, 648], 47, '#e0433a', '#fff'); }, 5(a) { cases(a, [485], 47, '#ff5d52', '#1c1c1e'); },
        2(a) {
          const mots = 'Réunion avec Sophie et Thomas sur le projet Atlas. On a décidé de lancer la campagne en janvier. Le budget est de deux mille cinq cents euros. Thomas doit préparer les visuels pour vendredi.'.split(' ');
          const neuf = a.dm.dataset.neuf; delete a.dm.dataset.neuf; let s = neuf ? 0 : 90, i = neuf ? 0 : 29, on = true;
          const h = a.bloc(110, 126, 180, 76, 'background:#fff;color:#1c1c1e;font-size:64px;font-weight:200;line-height:76px;text-align:center;font-variant-numeric:tabular-nums'), t = a.bloc(20, 308, 364, 230, 'background:#fff;color:#1c1c1e;font-size:20px;line-height:29px;padding:4px');
          const o = a.bloc(20, 222, 362, 66, 'background:#fff;display:flex;align-items:center;justify-content:space-between', '<i></i>'.repeat(60), 'onde'), b = $$('i', o);
          const p = () => { h.textContent = mmss(s); t.innerHTML = mots.slice(0, Math.max(0, i - 3)).join(' ') + ` <span style="color:#a5a5aa">${mots.slice(Math.max(0, i - 3), i).join(' ')}</span>`; };
          const q = a.zone(27, 750, 68, 68, 'Pause', () => { on = !on; q.innerHTML = on ? '' : `<i style="background:#d5d5da;color:#000">${PLAY}</i>`; q.setAttribute('aria-label', on ? 'Pause' : 'Reprendre'); }, 'rond');
          let v = 0; const onde = () => b.forEach((x, k) => { x.style.height = 8 + (on ? 44 : 10) * Math.abs(Math.sin(k * .42 + v) * Math.sin(k * .13 + v * .4)) + 'px'; x.style.opacity = .4 + k / 100; });
          p(); onde(); a.toutes(1000, () => { if (on) { s++; p(); } }); a.toutes(260, () => { if (on && i < mots.length) { i++; p(); } }); if (!calme) a.toutes(90, () => { if (on) { v += .22; onde(); } });
        } } },

    viewer: { nom: 'MTX Viewer', phrase: trad('Ouvrez le site Triade, puis filtrez ses fichiers dans l’inspecteur.'), ecrans: ['Bibliothèque', 'Inspecteur réseau'],
      z: { 1: [[207, 812, 177, 52, 'Ouvrir le site Triade', 2]], 2: [[10, 58, 38, 38, 'Fermer le site', 1]] },
      vue: { 2(a) { a.etat.encre = '#1c1c1e'; filtre(a, { zone: [0, 578, 400, 290], fond: '#e9e9e9', carte: '#e9e9e9', rayon: 0, actif: '#007cff', repos: '#dcdcde', chips: [[12, 505, 47, 28, 'Tout', []], [136, 505, 62, 28, 'Doc', [[578, 45]]], [207, 505, 66, 28, 'CSS', [[623, 45]]], [281, 505, 58, 28, 'JS', [[668, 45]]], [346, 505, 54, 28, 'Images', [[713, 45], [758, 45], [803, 45]]]] }); } } },

    escale: { nom: 'Escale', phrase: trad('Parcourez les voyages, le programme et les souvenirs.'), ecrans: ['Accueil', 'Fiche voyage', 'Programme', 'Souvenirs', 'Comptes'],
      z: { 1: [[20, 626, 176, 60, 'Souvenirs', 4], ...sauf(T.escale, 1)], 2: [[20, 382, 176, 122, 'Programme', 3], [20, 642, 176, 118, 'Comptes', 5], [206, 642, 174, 118, 'Photos\u00a0: souvenirs', 4], [14, 60, 48, 46, 'Retour', 1], [28, 792, 46, 54, 'Voyages', 1]],
        3: [[14, 60, 48, 46, 'Retour au voyage', 2], [28, 792, 46, 54, 'Voyages', 1]], 4: [[20, 566, 360, 96, 'Le chemin du retour, L’été en Ligurie', 2], [20, 706, 360, 78, 'Une table, tout en haut', 2], ...sauf(T.escale, 4)], 5: [[14, 60, 48, 46, 'Retour au voyage', 2], ...T.escale] },
      vue: { 2(a) { coeur(a, 305, 84, 17, true, '#ff6a4d', '#dfe5ee', '#4a4f57'); } } },

    tirelire: { nom: 'Tirelire', phrase: trad('Ouvrez l’objectif Japon et ajoutez un versement.'), ecrans: ['Synthèse', 'Objectifs', 'Voyage au Japon', 'Statistiques', 'Planning', 'Mode sombre'],
      z: { 1: [[142, 290, 116, 130, 'Objectifs actifs', 2], [16, 135, 368, 135, 'Total épargné\u00a0: statistiques', 4], [16, 622, 368, 110, 'À financer en priorité', 5], ...sauf(T.tirelire, 1)], 2: [[16, 395, 368, 92, 'Voyage au Japon', 3], ...sauf(T.tirelire, 2)],
        3: [[14, 62, 46, 44, 'Retour', 2], ...sauf(T.tirelire, 2)], 4: sauf(T.tirelire, 4), 5: sauf(T.tirelire, 5), 6: sauf(T.tirelire, 1) },
      vue: { 3(a) {
        const e = a.etat; e.jp = e.jp ?? 2150; const R = 52;
        const g = a.bloc(30, 212, 126, 126, 'background:#fff', `<svg viewBox="0 0 126 126"><circle cx="63" cy="63" r="${R}" fill="none" stroke="#e6e9ef" stroke-width="12"/><circle class="an" cx="63" cy="63" r="${R}" fill="none" stroke="#0e8e9d" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="47 100" transform="rotate(-90 63 63)"/></svg><b></b><small>financé</small>`, 'anneau');
        const t = 'background:#fff;color:#1c1c1e;font-weight:600;font-size:18px;line-height:24px;font-variant-numeric:tabular-nums', x = a.bloc(170, 224, 130, 24, t), r = a.bloc(170, 317, 130, 24, t);
        const p = () => { const k = Math.round(e.jp / 45); $('.an', g).style.strokeDasharray = `${e.jp / 45} 100`; $('b', g).textContent = k + '\u00a0%'; x.textContent = eur(e.jp); r.textContent = eur(4500 - e.jp); };
        const v = d => { const avant = e.jp; e.jp = clamp(e.jp + d, 0, 4500); p(); a.toast(e.jp === avant ? (d > 0 ? 'Objectif atteint' : 'Rien à retirer') : `${d > 0 ? 'Versement' : 'Retrait'} de 50\u00a0€ enregistré`); };
        a.zone(16, 374, 178, 48, 'Ajouter 50 €', () => v(50)); a.zone(206, 374, 178, 48, 'Retirer 50 €', () => v(-50)); p();
      } } },

    epure: { nom: 'Épure', phrase: trad('Glissez la photo\u00a0: à gauche elle part, à droite elle reste.'), ecrans: ['Trier les photos', 'Le geste', 'Trier les mails', 'Photos similaires', 'À confirmer'],
      z: { 1: [[202, 121, 182, 29, 'Mails', 3], ...sauf(T.epure, 1)], 2: [[202, 121, 182, 29, 'Mails', 3], ...sauf(T.epure, 1)], 3: [[118, 706, 70, 68, 'Bloquer l’expéditeur', 5], [16, 121, 184, 29, 'Photos', 1], ...sauf(T.epure, 1)], 4: [[14, 62, 46, 44, 'Retour', 1], ...sauf(T.epure, 4)], 5: [[16, 719, 368, 58, 'Tout appliquer', [a => setTimeout(a.toast, 60, 'Deux expéditeurs bloqués'), 1]], [14, 78, 92, 44, 'Fermer', 3]] },
      vue: { 1: a => trier(a, false), 2: a => trier(a, true), 4(a) { [[156, 250, 118, 118], [156, 572, 118, 118], [31, 250, 118, 118], [31, 572, 118, 118]].forEach(([x, y, w, h], i) => { const c = 's' + i, b = a.zone(x, y, w, h, 'Garder ou supprimer cette photo', () => { a.etat[c] = !a.etat[c]; p(); }, 'photo'); const p = () => { b.setAttribute('aria-pressed', !!a.etat[c]); b.innerHTML = a.etat[c] ? `<i>${svg('<path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/>')}</i>` : ''; }; p(); }); [[32, 380], [32, 702]].forEach(([x, y], i) => a.zone(x, y, 163, 54, 'Garder la suggestion', () => { a.etat['s' + i] = false; a.etat['s' + (i + 2)] = false; $$('.photo', a.el)[i].click(); $$('.photo', a.el)[i + 2].getAttribute('aria-pressed') === 'true' && $$('.photo', a.el)[i + 2].click(); a.toast('Une photo de moins à garder'); })); } } },

    synapse: { nom: 'Synapse', phrase: trad('Révisez quelques capitales, puis notez votre réponse.'), ecrans: ['Paquets', 'Révision', 'Statistiques', 'Prévisions', 'Nouvelle carte'],
      z: { 1: [[34, 376, 332, 54, 'Réviser tout', 2], [16, 512, 368, 72, 'Paquet Capitales du monde', 2], [340, 62, 44, 44, 'Nouvelle carte', 5], ...sauf(T.synapse, 1)], 2: [[14, 66, 42, 44, 'Quitter la révision', 1]], 3: [[16, 562, 368, 190, 'Voir la suite', 4], ...sauf(T.synapse, 3)], 4: [[26, 794, 52, 52, 'Haut des statistiques', 3]], 5: [[14, 78, 92, 44, 'Fermer', 1]] },
      vue: {
        2(a) {
          const C = [['Norvège', 'Oslo'], ['Finlande', 'Helsinki'], ['Danemark', 'Copenhague'], ['Grèce', 'Athènes']]; let i = 0, reste = 22;
          const f = a.bloc(20, 192, 360, 520, 'background:#15131f;color:#fff;border-radius:18px;text-align:center;display:none'), n = a.bloc(202, 80, 50, 18, 'background:#1c1631;color:#34d399;font-size:18px;line-height:18px;display:none'), rep = a.bloc(12, 754, 376, 76, 'background:#08070c;display:none');
          const v = a.zone(16, 762, 368, 60, 'Afficher la réponse', () => montrer(true), 'violet'); v.textContent = 'Afficher la réponse'; v.hidden = true;
          const bs = [[16, 'À revoir'], [110, 'Difficile'], [204, 'Correct'], [297, 'Facile']].map(([x, t], k) => a.zone(x, 760, 87, 64, t, () => { if (k) reste--; i = (i + 1) % C.length; f.style.display = n.style.display = ''; n.textContent = reste; montrer(false); if (!calme) f.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], 300); a.dire(`Capitale\u00a0: ${C[i][0]}`); }));
          const montrer = r => { f.innerHTML = `<p style="font-size:21px;margin-top:4px">Capitale\u00a0: <b>${C[i][0]}</b></p>${r ? `<hr><p style="font-size:20px;color:#3cc4e0">${C[i][1]}</p>` : ''}`; v.hidden = r; rep.style.display = r ? 'none' : ''; bs.forEach(b => { b.hidden = !r; }); if (r) a.dire(C[i][1]); };
        },
        5(a) { const champs = [[428, 'Question'], [594, 'Réponse']].map(([y, t]) => { const x = document.createElement('textarea'); x.setAttribute('aria-label', t); x.placeholder = t; x.maxLength = 90; const b = a.bloc(16, y, 368, 107, 'background:#2b2b2d;border-radius:26px;overflow:hidden'); b.append(x); return x; });
          const ok = a.zone(294, 78, 92, 44, 'Ajouter la carte', () => { if (champs.every(c => c.value.trim())) { a.aller(1, -1); a.toast('Carte ajoutée au paquet'); } else champs.find(c => !c.value.trim()).focus(); }, 'violet'); ok.textContent = 'Ajouter'; const p = () => { ok.style.opacity = champs.every(c => c.value.trim()) ? 1 : 0; }; champs.forEach(c => c.addEventListener('input', p)); p(); },
      } },

    tiroir: { nom: 'Tiroir', phrase: trad('Retrouvez le passeport, surveillez les échéances, créez le PDF du dossier.'), ecrans: ['Accueil', 'Échéances', 'Dossier de location', 'Passeport', 'Documents'],
      z: { 1: [[20, 462, 360, 198, 'Échéances', 2], [312, 426, 76, 30, 'Tout voir', 2], [20, 746, 360, 40, 'Derniers papiers', 5], ...sauf(T.tiroir, 1)], 2: sauf(T.tiroir, 2), 3: [[34, 543, 198, 46, 'Passeport', 4], [14, 60, 48, 46, 'Retour', 1], ...sauf(T.tiroir, 3)], 4: [[14, 60, 48, 46, 'Retour', 'retour'], ...T.tiroir], 5: [[16, 526, 368, 76, 'Passeport', 4], ...sauf(T.tiroir, 5)] },
      vue: { 2(a) { const b = a.zone(295, 193, 76, 34, 'Activer les rappels', () => { a.etat.rap = !a.etat.rap; p(); a.toast(a.etat.rap ? 'Rappels activés' : 'Rappels désactivés'); }, 'plein'); const p = () => { b.innerHTML = a.etat.rap ? '<span style="background:#e4e7f3;color:#32448b">Activés</span>' : ''; }; p(); },
        3(a) { const b = a.zone(20, 729, 360, 50, 'Créer le PDF du dossier', () => { b.innerHTML = '<span style="background:#32448b;color:#fff">Création du PDF…</span>'; a.dans(1100, () => { b.innerHTML = `<span style="background:#1f9d63;color:#fff">${CHECK} PDF du dossier prêt</span>`; a.dire('PDF du dossier prêt'); }); }, 'plein grand'); },
        4(a) { coeur2(a); }, 5(a) { filtre(a, { zone: [16, 236, 368, 634], fond: '#f2f1f6', actif: '#32448b', repos: '#fff', chips: [[19, 178, 57, 31, 'Tous', []], [85, 178, 92, 31, 'Favoris', [[526, 76], [664, 78]]]] }); $$('.pastille', a.el).forEach(b => b.style.zIndex = 2); T.tiroir.forEach(t => a.zone(...t)); } } },

    elan: { nom: 'Élan', phrase: trad('Demandez une autre phrase, puis gardez vos préférées.'), ecrans: ['Phrase du jour', 'Écran d’accueil', 'Bibliothèque', 'Mes phrases', 'Widgets'],
      z: { 1: [[16, 700, 368, 88, 'Ajouter un widget', 5], ...sauf(T.elan, 1)], 2: [[26, 90, 348, 162, 'Ouvrir Élan depuis le widget', 1], [302, 386, 72, 88, 'Ouvrir Élan', 1]], 3: sauf(T.elan, 3), 4: sauf(T.elan, 4), 5: [[16, 170, 298, 216, 'Voir le widget sur l’écran d’accueil', 2], ...sauf(T.elan, 5)] },
      vue: { 1(a) {
        const F = [['Persévérance', 'Les racines poussent avant les fleurs.'], ['Discipline', 'Gagne la matinée, et la journée suivra.'], ['Confiance', 'Le doute est normal. Avance quand même.'], ['Persévérance', 'Chaque pas compte, même les plus petits.'], ['Discipline', 'Commence petit, mais commence aujourd’hui.'], ['Confiance', 'Tu es plus capable que tu ne le crois.']];
        const e = a.etat; e.f = e.f || 0; e.fav = e.fav || {}; const c = a.bloc(16, 235, 368, 358, 'background:linear-gradient(135deg,#0f3b2e,#2e7d5b 55%,#71b280);color:#fff;border-radius:22px;padding:16px 18px;display:none', '<small></small><p></p>', 'phrase');
        const p = anim => { c.style.display = e.f || anim ? '' : 'none'; $('small', c).textContent = F[e.f][0]; $('p', c).textContent = F[e.f][1]; h.innerHTML = e.fav[e.f] ? `<span style="background:#1d1d20;color:#ff5d73">${COEUR}</span>` : ''; h.setAttribute('aria-pressed', !!e.fav[e.f]); if (anim && !calme) $('p', c).animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 420); };
        a.zone(16, 612, 84, 68, 'Une autre phrase', () => { e.f = (e.f + 1) % F.length; p(true); a.dire(F[e.f][1]); }); const h = a.zone(110, 612, 84, 68, 'Favori', () => { e.fav[e.f] = !e.fav[e.f]; p(); }, 'coeur-b'); p();
        a.zone(205, 612, 84, 68, 'Copier la phrase', async () => { try { await navigator.clipboard.writeText(F[e.f][1]); a.toast('Phrase copiée'); } catch { a.toast('Copie impossible ici'); } });
      }, 3(a) { [307, 431, 511, 591, 692].forEach(y => coeur(a, 352, y, 17, false, '#ff5d73', '#1c1c1e')); }, 4(a) { [238, 403].forEach(y => coeur(a, 352, y, 17, false, '#ff5d73', '#1c1c1e')); } } },

    memora: { nom: 'Memora', phrase: trad('Touchez l’épingle bleue pour ouvrir le belvédère, ou ajoutez un lieu.'), ecrans: ['Carte', 'Fiche d’un lieu', 'Statistiques', 'Mes spots', 'Lieu ajouté'],
      z: { 1: [[317, 178, 44, 48, 'Belvédère du parc', 2], [338, 730, 50, 50, 'Ajouter un lieu', 5], ...sauf(T.memora, 1)], 2: [[16, 78, 92, 44, 'Fermer', 'retour'], [110, 613, 86, 58, 'Voir sur la carte', 1]], 3: [[16, 668, 368, 48, 'Belvédère du parc', 2], [16, 217, 178, 96, 'Spots', 4], ...sauf(T.memora, 3)], 4: [[340, 60, 46, 46, 'Ajouter un lieu', 5], ...sauf(T.memora, 4)], 5: [[336, 604, 46, 46, 'Fermer', 1], ...sauf(T.memora, 1)] },
      vue: { 2(a) { coeur(a, 362, 485, 19, true, '#ff2d55', '#fcfbfc');
        const ss = [44, 82, 120, 158, 196], e = a.etat; e.et = e.et || 5; const m = ['À éviter', 'Moyen', 'Bien', 'Très bien', 'Incontournable'], l = a.bloc(236, 562, 140, 26, 'background:#fff;color:#1c1c1e;font-size:15px;line-height:26px;text-align:right;padding-right:4px'); const bs = ss.map((x, i) => a.zone(x - 19, 552, 38, 46, `${i + 1} étoile${i ? 's' : ''}`, () => { e.et = i + 1; p(); }, 'etoile')); const p = () => { l.textContent = m[e.et - 1]; bs.forEach((b, i) => { b.innerHTML = i < e.et ? '' : `<i>${svg('<path d="M12 4l2.500 5.200 5.700.700-4.200 3.900 1.100 5.600L12 16.700 6.900 19.400 8 13.800 3.800 9.900l5.700-.700z"/>', 1.6)}</i>`; }); }; p(); } } },

    maillon: { nom: 'Maillon', phrase: trad('Ouvrez un chantier et validez le jalon pour libérer les fonds.'), ecrans: ['Entreprises', 'Chantier', 'Mes gains', 'Côté artisan', 'Confier un chantier'],
      z: { 1: [[16, 415, 368, 205, 'Bois & Lumière', 5], ...sauf(T.maillon, 1)], 2: [[14, 62, 46, 44, 'Retour', 1], ...sauf(T.maillon, 2)], 3: sauf(T.maillon, 3), 4: [[16, 153, 368, 126, 'Revenir côté client', 1]], 5: [[134, 768, 250, 54, 'Continuer', 2], [14, 78, 96, 44, 'Annuler', 1], [16, 768, 108, 54, 'Retour', 1]] },
      vue: { 2(a) {
        const e = a.etat, t = a.bloc(30, 660, 240, 18, 'background:#fdfdfd;color:#1c1c1e;font-size:12.500px;font-weight:500;line-height:18px'), b = a.bloc(32, 680, 336, 5, 'background:#e3e3e8;border-radius:9px;overflow:hidden', '<i style="display:block;height:100%;background:#3bbc87;border-radius:9px;transition:width 1s cubic-bezier(.2,.8,.2,1)"></i>'), c = a.bloc(32, 728, 20, 20, 'background:#3bbc87;color:#fff;border-radius:50%;padding:3px;box-shadow:0 0 0 2px #fdfdfd', CHECK);
        const z = a.zone(34, 440, 332, 50, 'Valider le jalon et libérer les fonds', () => { if (e.ok) return; e.ok = true; p(); a.toast('6\u202f020\u00a0€ libérés du séquestre'); }, 'plein grand');
        const p = () => { t.textContent = `${e.ok ? 100 : 30}\u00a0% libéré du séquestre`; b.firstChild.style.width = e.ok ? '100%' : '30%'; c.style.display = e.ok ? '' : 'none'; z.innerHTML = e.ok ? `<span style="background:#e2f5ec;color:#17724d">${CHECK} Jalon validé</span>` : ''; }; p();
      }, 3(a) { const e = a.etat, m = a.bloc(34, 232, 190, 52, 'background:linear-gradient(90deg,#10111a,#1a3430);color:#fff;font-size:44px;font-weight:800;line-height:52px;letter-spacing:-.02em;font-variant-numeric:tabular-nums'), z = a.zone(36, 327, 328, 52, 'Virer sur mon compte', () => { if (e.vire) return; e.vire = true; let v = 1073; const t0 = performance.now(); a.image((d, t) => { if (v <= 0) return; v = calme ? 0 : Math.max(0, Math.round(1073 * (1 - (t - t0) / 700))); m.textContent = eur(v); }); p(true); a.toast('Virement de 1\u202f073\u00a0€ demandé'); }, 'plein grand');
        const p = n => { m.style.display = e.vire ? '' : 'none'; if (!n) m.textContent = eur(0); z.innerHTML = e.vire ? '<span style="background:#24443d;color:#9fe3c8">Virement en cours</span>' : ''; }; p(); } } },

    loyalty: { nom: 'MTX Loyalty', phrase: trad('Scannez la carte de Camille et posez le dernier tampon.'), ecrans: ['Accueil du commerce', 'Tampons', 'Clients', 'Opérations', 'Programme'],
      z: { 1: [[16, 183, 368, 50, 'Scanner une carte', 2], [16, 450, 176, 114, 'Clients', 3], [16, 744, 368, 40, 'Voir la suite', 4], ...sauf(T.loyalty, 1)], 2: [[280, 78, 106, 44, 'Terminer', 1]], 3: [[16, 222, 368, 64, 'Camille Martin', 2], ...sauf(T.loyalty, 3)], 4: [[16, 62, 368, 48, 'Haut de l’accueil', 1], ...sauf(T.loyalty, 1)], 5: sauf(T.loyalty, 5) },
      vue: { 2(a) {
        const e = a.etat, d = a.bloc(314, 318, 34, 34, 'border-radius:50%;background:#1d3731;color:#fff;padding:8px', CHECK), t = a.bloc(36, 366, 330, 24, 'background:#fdfdfd;color:#1c1c1e;font-size:14.500px;line-height:24px');
        const z = a.zone(24, 427, 352, 49, 'Ajouter un tampon', () => { e.t = !e.t; p(true); a.dire(e.t ? 'Récompense débloquée' : 'Boisson offerte, nouvelle carte'); }, 'plein');
        const p = n => { d.style.display = e.t ? '' : 'none'; t.textContent = e.t ? 'Récompense débloquée\u00a0: une boisson offerte' : 'Encore 1 avant\u00a0: Une boisson offerte'; t.style.fontWeight = e.t ? 600 : 400; z.innerHTML = e.t ? '<span style="background:#c9a24b;color:#1d1503">Offrir la boisson</span>' : ''; if (n && e.t && !calme) d.animate([{ transform: 'scale(1.900)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); if (n && !e.t) a.toast('Boisson offerte. Récompense utilisée.'); }; p();
      }, 5(a) { const e = a.etat; e.d = e.d ?? 2; const v = a.bloc(214, 404, 52, 26, 'background:#fefefe;color:#8a8a8e;font-size:17px;line-height:26px;text-align:right;white-space:nowrap'), s = a.zone(16, 518, 368, 48, 'Enregistrer les règles', () => { if (e.d === (e.dn ?? 2)) return; e.dn = e.d; p(); a.toast('Règles enregistrées'); }, 'plein'); const p = () => { v.textContent = e.d + '\u00a0min'; s.innerHTML = e.d === (e.dn ?? 2) ? '' : '<span style="background:#fefdff;color:#1d6b55;justify-content:flex-start;padding-left:20px;font-weight:400;font-size:17px">Enregistrer les règles</span>'; };
        a.zone(270, 398, 46, 38, 'Diminuer le délai', () => { e.d = Math.max(0, e.d - 1); p(); }); a.zone(318, 398, 46, 38, 'Augmenter le délai', () => { e.d = Math.min(60, e.d + 1); p(); }); p(); } } },
  };
  const coeur2 = a => { const e = a.etat; if (e.pf === undefined) e.pf = true; const b = a.zone(266, 620, 114, 66, 'Favori', () => { e.pf = !e.pf; p(); a.dire(e.pf ? 'Ajouté aux favoris' : 'Retiré des favoris'); }, 'plein'); const p = () => { b.setAttribute('aria-pressed', e.pf); b.innerHTML = e.pf ? '' : `<span style="background:#fff;color:#8e8e93;flex-direction:column;font-size:12px;gap:4px">${svg('<path d="M12 4l2.500 5.200 5.700.700-4.200 3.900 1.100 5.600L12 16.700 6.900 19.400 8 13.800 3.800 9.900l5.700-.700z"/>', 1.8)}Favori</span>`; }; p(); };

  /* ── Projets Mac, web et IA ── */
  const feux = [4, 6, 34, 15, 'Fermer la fenêtre\u00a0: galerie de modèles', 5];
  Object.assign(P, {
    volta: { nom: 'Volta', mac: 1, h: [513, 513, 513, 513, 513], phrase: trad('Naviguez dans la barre latérale, puis choisissez un article du stock.'), ecrans: ['Tableau de bord', 'Stock', 'Devis', 'Budget', 'Fournisseurs'],
      z: { 1: [[258, 42, 135, 80, 'Articles à commander', 2], [112, 372, 284, 62, 'Budget', 4], ...sauf(T.volta, 1)], 2: sauf(T.volta, 2), 3: sauf(T.volta, 3), 4: sauf(T.volta, 4), 5: sauf(T.volta, 5) },
      vue: { 2(a) {
        const L = ['Interrupteur double va-et-vient anthracite|Magasin A', 'Détecteur de présence mural 360°|Atelier, armoire', 'Plaque de finition triple blanche|Magasin A', 'Prise 2P+T anthracite en saillie|Magasin A', 'Interrupteur simple allumage anthracite|Atelier, armoire', 'Prise 2P+T alu encastrée|Magasin B', 'Interrupteur double va-et-vient blanc|Magasin A', 'Plaque de finition simple blanche|Magasin B', 'Plaque de finition double anthracite|Réserve sous-sol', 'Interrupteur va-et-vient anthracite|Magasin A', 'Interrupteur simple allumage blanc|Magasin A'];
        const f = a.bloc(537, 72, 162, 220, 'background:#f6f6f6;color:#1d1d1f;padding:14px;font-size:13px;line-height:1.450;display:none'), s = a.bloc(99, 0, 436, 12.8, 'background:rgba(0,122,255,.2);border-radius:5px;pointer-events:none;display:none');
        L.forEach((t, i) => { const [n, l] = t.split('|'), y = 93 + i * 12.8; a.zone(99, y, 436, 12.8, n, () => { s.style.display = f.style.display = ''; s.style.top = y * 513 / 437.5 + 'px'; f.innerHTML = `<small style="color:#6e6e73">APP-${String(i + 1).padStart(5, '0')}</small><p style="font-size:16px;font-weight:600;line-height:1.250;margin:4px 0 12px">${n}</p><p>Catégorie\u00a0: Appareillage</p><p>Emplacement\u00a0: ${l}</p><p style="margin-top:8px;color:${i === 10 ? '#c4262e' : '#1c7c34'}">${i === 10 ? 'En rupture' : 'En stock'}</p>`; a.dire(n); }, 'ligne'); });
      } } },

    gestion: { nom: 'Gestion', mac: 1, h: [500, 500, 500, 500, 500, 500], phrase: trad('Passez des devis aux factures, puis lancez le chronomètre.'), ecrans: ['Tableau de bord', 'Factures', 'Devis', 'Trésorerie', 'Temps', 'Projets'],
      z: { 1: [[410, 118, 134, 62, 'À encaisser\u00a0: factures', 2], [474, 93, 42, 17, 'Devis', 3], [518, 93, 50, 17, 'Factures', 2], [631, 93, 50, 17, 'Chronomètre', 5], [134, 118, 134, 62, 'Chiffre d’affaires\u00a0: trésorerie', 4], ...sauf(T.gestion, 1)], 2: sauf(T.gestion, 2), 3: sauf(T.gestion, 3), 4: sauf(T.gestion, 4), 5: sauf(T.gestion, 5), 6: sauf(T.gestion, 6) },
      vue: { 5(a) { const e = a.etat; e.t = e.t || 0; const c = a.bloc(256, 92, 380, 15, 'background:#0f0f0f;color:#fff;font-size:13px;line-height:17px;padding-left:4px;font-variant-numeric:tabular-nums;display:none'), b = a.zone(645, 86, 27, 27, 'Lancer le chronomètre', () => { e.on = !e.on; p(); a.dire(e.on ? 'Chronomètre lancé' : 'Chronomètre arrêté'); }, 'rond');
        const p = () => { c.style.display = e.on || e.t ? '' : 'none'; c.textContent = `Refonte du site · 00:${mmss(e.t).padStart(5, '0')}${e.on ? '' : ' enregistré'}`; b.innerHTML = e.on ? '<i style="background:#e5484d;color:#fff"><b class="stop"></b></i>' : ''; b.setAttribute('aria-label', e.on ? 'Arrêter le chronomètre' : 'Lancer le chronomètre'); }; p(); a.toutes(1000, () => { if (e.on) { e.t++; p(); } }); } } },

    startup3d: { nom: 'Startup3D', mac: 1, h: [500, 500, 500, 500, 500], phrase: trad('Entrez dans l’agence, ouvrez les panneaux, éteignez la lumière.'), ecrans: ['L’agence, de jour', 'Projets', 'Planning', 'Finances', 'L’agence, de nuit'],
      z: (() => { const haut = [[240, 10, 47, 17, 'Projets', 2], [342, 10, 51, 17, 'Finances', 4], [395, 10, 50, 17, 'Planning', 3]], pan = [[136, 10, 57, 17, 'Ordinateur', 1], [194, 10, 45, 17, 'Projets', 2], [287, 10, 50, 17, 'Finances', 4], [341, 10, 50, 17, 'Planning', 3]], x = [667, 45, 19, 18, 'Fermer le panneau', 1];
        return { 1: [[653, 9, 19, 19, 'Passer en mode nuit', 5], ...haut], 2: [x, ...sauf(pan, 2)], 3: [x, ...sauf(pan, 3)], 4: [x, ...sauf(pan, 4)], 5: [[653, 9, 19, 19, 'Passer en mode jour', 1], ...haut] }; })(),
      vue: Object.fromEntries([1, 5].map(k => [k, a => { const e = a.etat, b = a.zone(14, 168, 57, 16, 'Lancer 25 minutes de concentration', () => { e.f = e.f ? 0 : Date.now(); p(); a.toast(e.f ? 'Concentration lancée\u00a0: 25 minutes' : 'Concentration arrêtée'); }, 'plein'); const p = () => { b.innerHTML = e.f ? `<span style="background:#0170e1;color:#fff;font-size:11px;border-radius:99px;font-variant-numeric:tabular-nums">${mmss(Math.max(0, 1500 - (Date.now() - e.f) / 1000))}</span>` : ''; }; p(); a.toutes(1000, p); }])) },

    'knowledge-ai': { nom: 'Knowledge AI', mac: 1, h: [500, 500, 500, 500, 500], phrase: trad('Posez une question\u00a0: la réponse s’ouvre avec ses sources.'), ecrans: ['Réponse avec ses sources', 'Accueil', 'Vérification des citations', 'Carte des connaissances', 'Bibliothèque'],
      z: { 1: [[402, 252, 60, 16, 'Indice de fiabilité\u00a0: vérifier les citations', 3], ...sauf(T.ka, 1)], 2: [[423, 283, 176, 24, 'Quelles sont les origines de l’intelligence artificielle\u00a0?', 1], ...sauf(T.ka, 2)], 3: [[146, 48, 346, 18, 'Revenir à la réponse', 1], ...T.ka], 4: [[522, 149, 147, 18, 'Rechercher sur ce sujet', 1], [522, 171, 147, 18, 'Voir le document', 5], ...sauf(T.ka, 4)], 5: sauf(T.ka, 5) },
      vue: { 2(a) {
        const Q = 'Quelles sont les origines de l’intelligence artificielle\u00a0?', b = a.bloc(250, 158, 330, 20, 'background:#151515;color:#eee;font-size:13.500px;line-height:23px;padding-left:3px;display:none');
        const poser = a.zone(244, 152, 352, 32, 'Poser la question', () => { let i = 0; b.style.display = ''; poser.disabled = true; a.toutes(22, () => { b.textContent = Q.slice(0, ++i); if (i === Q.length + 14) a.aller(1); }); }); a.zone(575, 197, 20, 20, 'Envoyer', () => poser.click());
      } } },
    'ka-tel': { nom: 'Knowledge AI', img: 'knowledge-ai', phrase: trad('La même réponse, sur le téléphone.'), virtuel: { 1: 1 },
      vue: { 1(a) { const im = new Image(); im.src = IMG + 'ecrans/knowledge-ai-6.webp'; im.alt = ''; a.el.append(im); coeurE(a); a.zone(20, 210, 348, 46, 'Voir les six articles lus', b => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); d.style.display = o ? '' : 'none'; });
        const d = a.bloc(20, 262, 348, 190, 'background:#1c1c1d;color:#e8e8ea;border-radius:16px;padding:14px 16px;font-size:14px;line-height:1.900;box-shadow:0 14px 40px #000a;display:none', ['Intelligence artificielle', 'Histoire de l’intelligence artificielle', 'Intelligence artificielle générative', 'Réglementation de l’IA', 'Antiquité', 'Intelligence artificielle générale'].map((t, i) => `<b style="color:#6d8bff;font-weight:600">${i + 1}</b>\u2002${t}`).join('<br>')); } } },

    triade: { nom: 'Triade', mac: 1, h: [529, 643, 513, 557, 555], phrase: trad('Sélectionnez une cellule, changez une quantité\u00a0: le total suit.'), ecrans: ['Tableur', 'Texte', 'Présentation', 'Tableur sur iPad', 'Galerie de modèles'],
      z: { 1: [feux], 2: [feux], 3: [feux], 4: [[8, 18, 70, 17, 'Documents\u00a0: galerie', 5]], 5: [[140, 50, 84, 128, 'Document vierge', 2], [281, 50, 82, 128, 'Modèle Lettre', 2], [7, 74, 107, 15, 'Tableur', 1], [7, 91, 107, 15, 'Présentation', 3], [7, 56, 107, 15, 'Texte', 2]] },
      vue: { 1: a => tableur(a) } },
    'triade-tel': { nom: 'Triade', img: 'triade', virtuel: { 1: 1 }, phrase: trad('Créez un texte, un tableau ou une présentation.'), vue: { 1(a) { const im = new Image(); im.src = IMG + 'ecrans/triade-6.webp'; im.alt = ''; a.el.append(im);
      const vers = k => { const m = a.dm.closest('.cq'), v = m && $$('.k', m).map(x => x._demo).find(x => x && x.cle === 'triade'); if (v) { v.ouvrir(); v.demo.aller(k); a.toast('Ouvert sur le Mac'); } else ouvrir('triade', k); };
      a.zone(16, 98, 116, 136, 'Nouveau texte', () => vers(2)); a.zone(142, 98, 116, 136, 'Nouveau tableur', () => vers(1)); a.zone(268, 98, 116, 136, 'Nouvelle présentation', () => vers(3)); a.zone(16, 302, 170, 64, 'Modèle Lettre', () => vers(2)); a.zone(206, 486, 178, 230, 'Budget du foyer', () => vers(4)); a.zone(314, 258, 72, 32, 'Tous les modèles', () => vers(5)); } } },

    mue: { nom: 'Mue', mac: 1, h: [560, 656, 500, 522], phrase: trad('Choisissez un format sur la roue\u00a0: le fichier change de peau.'), ecrans: ['La roue', 'Convertir et outils', null, 'Compresser'],
      z: { 1: [[290, 353, 124, 18, 'Choisir des fichiers', 2]], 2: [[170, 329, 86, 58, 'Compresser', 4], [6, 8, 110, 13, 'Atelier', 1]], 4: [[617, 412, 68, 18, 'Compresser', [a => setTimeout(a.toast, 60, '<b>Compresser</b>photo.jpg, terminé', 'mac'), 2]], [566, 412, 44, 18, 'Annuler', 2]] },
      vue: { 1: a => roue(a), 2(a) { const c = ['PNG', 'JPG', 'WebP', 'HEIC', 'TIFF', 'AVIF', 'BMP', 'GIF', 'PDF', 'ICO', 'ICNS']; c.forEach((f, i) => a.zone(169 + (i % 5) * 102, 119 + Math.floor(i / 5) * 57.5, 88, 50, 'Convertir en ' + f, () => conv(a, f))); },
        4(a) { const r = document.createElement('input'); Object.assign(r, { type: 'range', min: 10, max: 100, value: a.etat.q || 70 }); r.setAttribute('aria-label', 'Qualité'); r.className = 'curseur'; const b = a.bloc(566, 76, 116, 18, 'background:#f7f7f7'); b.append(r);
          const v = a.bloc(630, 65, 50, 11, 'background:#f7f7f7;color:#6e6e73;font-size:13px;line-height:13px;text-align:right'), t = a.bloc(514, 188, 130, 13, 'background:#f7f7f7;color:#1d1d1f;font-size:13px;font-weight:600;line-height:15px;white-space:nowrap');
          const p = () => { const q = a.etat.q = +r.value, m = Math.min(2.1, 2.1 * (.06 + q * .01)); v.textContent = q + '\u00a0%'; t.textContent = `${m.toFixed(1).replace('.', ',')} MB  (−${Math.round((1 - m / 2.1) * 100)}\u00a0%)`; }; r.addEventListener('input', p); p(); } } },

    /* Atelier Lune : un vrai site d'exemple (commerce fictif), en page défilante */
    lune: { nom: 'Atelier Lune', dim: [1280, 800], phrase: trad('Un site d’exemple\u00a0: faites défiler, ouvrez une création, réservez un atelier.'), html: a => lune(a, true) },
    'lune-tel': { nom: 'Atelier Lune', dim: [400, 865], phrase: trad('Le même site, sur le téléphone.'), html: a => lune(a, false) },
    wallet: { nom: trad('Cartes de fidélité'), dim: [400, 865], phrase: trad('Touchez une carte pour la présenter, puis son code pour valider un passage.'), html: a => wallet(a) },
  });
  const coeurE = a => { const b = a.zone(270, 10, 38, 40, 'Favori', () => { const o = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', o); b.innerHTML = o ? `<i style="background:#111;color:#f5c451">${svg('<path fill="currentColor" d="M12 4l2.500 5.200 5.700.700-4.200 3.900 1.100 5.600L12 16.700 6.900 19.400 8 13.800 3.800 9.900l5.700-.700z"/>')}</i>` : ''; }, 'coeur'); };
  const conv = (a, f) => a.toast(`<b>Convertir en ${f}</b>photo.jpg → photo.${f.toLowerCase()}`, 'mac');

  /* Mue : la roue, segment par segment */
  function roue(a) {
    const F = ['PNG', 'WebP', 'HEIC', 'TIFF', 'AVIF', 'BMP', 'GIF', 'PDF', 'ICO', 'ICNS'], R = 91, r = 34, pt = (rr, d) => { const t = (d - 90) * Math.PI / 180; return `${(100 + rr * Math.cos(t)).toFixed(2)} ${(100 + rr * Math.sin(t)).toFixed(2)}`; };
    const b = a.bloc(335.500, 81, 175, 156.250, '', `<svg viewBox="0 0 200 200" class="roue"><circle cx="100" cy="100" r="${R + 1}" fill="#c6d0e3"/>${F.map((f, i) => { const d = i * 36, [x, y] = pt(65, d).split(' '); return `<g role="button" tabindex="0" aria-label="Convertir en ${f}" data-f="${f}"><path d="M${pt(R, d - 18)}A${R} ${R} 0 0 1 ${pt(R, d + 18)}L${pt(r, d + 18)}A${r} ${r} 0 0 0 ${pt(r, d - 18)}Z"/><rect x="${x - 5}" y="${y - 11}" width="10" height="8" rx="1.500"/><text x="${x}" y="${+y + 6}">${f}</text></g>`; }).join('')}<circle cx="100" cy="100" r="${r - 1}" fill="#d8dfec"/><text class="c" x="100" y="103">Convertir en TIFF</text></svg>`, 'libre');
    const g = $$('g', b), c = $('.c', b), viser = x => { g.forEach(y => y.classList.toggle('on', y === x)); c.textContent = 'Convertir en ' + x.dataset.f; };
    viser(g[3]); g.forEach(x => { x.addEventListener('pointerenter', () => viser(x)); x.addEventListener('focus', () => viser(x)); const f = () => { viser(x); conv(a, x.dataset.f); }; x.addEventListener('click', f); x.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
    const i = document.createElement('i'); i.className = 'pt'; i.style.left = '532px'; i.style.top = '168px'; if (!a.dm.classList.contains('actif')) a.dans(10, () => { $$('.pt', a.dm).forEach(x => x.remove()); a.el.append(i); });
  }

  /* Triade : un petit tableur qui recalcule */
  function tableur(a) {
    const cols = { A: [25, 128], B: [153, 54], C: [207, 76], D: [283, 68], E: [351, 75], F: [426, 52], G: [478, 48] }, y0 = l => 58 + 16.050 * (l - 1), e = a.etat;
    e.q = e.q || [1, 3, 2]; const pu = [800, 350, 120], v = () => { const t = e.q.map((q, i) => q * pu[i]), ht = t[0] + t[1] + t[2]; return { E12: t[0], E13: t[1], E14: t[2], E20: ht, E21: ht * .2, E22: ht * 1.2, E23: ht * .36 }; };
    const txt = { A1: 'DEVIS', A3: 'Votre entreprise', A4: 'Adresse, Code postal, Ville', A8: 'Client', A9: 'Nom du client - adresse', A11: 'Désignation', A12: 'Étude et conception', A13: 'Réalisation', A14: 'Formation', B11: 'Quantité', C11: 'Prix unitaire HT', D11: 'TVA', E11: 'Total HT', C12: '800', C13: '350', C14: '120', D12: '20 %', D13: '20 %', D14: '20 %', D20: 'Total HT', D21: 'TVA', D22: 'Total TTC', E3: 'D-2026-001', E12: '=B12*C12', E13: '=B13*C13', E14: '=B14*C14', E20: '=SOMME(E12:E18)', E21: '=E20*20%', E22: '=E20+E21' };
    const pat = {}; ['E12', 'E13', 'E14', 'E20', 'E21', 'E22'].forEach(c => { const [x, w] = cols.E, l = +c.slice(1); pat[c] = a.bloc(x + 2, y0(l) + 1, w - 3, 14, `background:${l === 22 ? '#fbdccb' : '#fff'};color:#1d1d1f;font-size:11.500px;line-height:17px;text-align:right;padding-right:3px;white-space:nowrap;font-weight:${l > 19 ? 700 : 500}`); });
    const qt = [12, 13, 14].map((l, i) => { const [x, w] = cols.B, b = a.bloc(x + 2, y0(l) + 1, w - 3, 14, 'background:#fff;color:#1d1d1f;font-size:11.500px;line-height:17px;text-align:right;padding-right:3px;font-weight:500'); return b; });
    const barre = a.bloc(4, 30, 516, 13, 'background:#fff;color:#1d1d1f;font-size:12px;line-height:16px;padding-left:20px;white-space:pre'), cadre = a.bloc(0, 0, 1, 1, 'border:2px solid #d6283c;pointer-events:none;z-index:3'), cache = a.bloc(349, y0(20) - 2, 79, 19, 'background:#fff'); pat.E20.before(cache);
    const maj = () => { const k = v(); Object.keys(pat).forEach(c => { pat[c].textContent = eur2(k[c]); }); qt.forEach((q, i) => { q.textContent = e.q[i]; }); };
    const choisir = c => { const [x, w] = cols[c[0]], l = +c.slice(1), h = a.H && 529 / 437.5; cadre.style.cssText += `;left:${x * 8 / 7 - 1}px;top:${y0(l) * h}px;width:${w * 8 / 7}px;height:${16.050 * h}px`; barre.textContent = `${c}      f(x)   ${txt[c] || (c[0] === 'B' && l > 11 && l < 15 ? e.q[l - 12] : '')}`; };
    a.zone(25, 58, 501, 16.050 * 22, 'Feuille de calcul\u00a0: choisir une cellule', (b, ev) => {
      const X = ev.offsetX * 7 / 8 + 25, l = clamp(Math.floor(ev.offsetY / (16.050 * 529 / 437.5)) + 1, 1, 22), c = Object.keys(cols).find(k => X >= cols[k][0] && X < cols[k][0] + cols[k][1]) || 'G';
      choisir(c + l); $$('.saisie', a.el).forEach(x => x.remove());
      if (c === 'B' && l > 11 && l < 15) { const i = document.createElement('input'); i.className = 'saisie'; i.type = 'number'; i.min = 0; i.max = 999; i.value = e.q[l - 12]; i.setAttribute('aria-label', 'Quantité, ligne ' + l); const d = a.bloc(153, y0(l), 54, 16, 'z-index:4', '', 'saisie'); d.append(i); i.focus({ preventScroll: true }); i.select(); i.addEventListener('input', () => { e.q[l - 12] = clamp(+i.value || 0, 0, 999); maj(); choisir(c + l); }); i.addEventListener('keydown', k => { if (k.key === 'Enter') { d.remove(); a.dire('Total\u00a0: ' + eur2(v().E22)); } }); }
    }, 'grille');
    /* repère : la quantité est la case à essayer */
    if (!a.dm.classList.contains('actif')) a.dans(10, () => { $$('.pt', a.dm).forEach(x => x.remove()); const i = document.createElement('i'); i.className = 'pt'; i.style.left = '218px'; i.style.top = y0(13.5) * 529 / 437.5 + 'px'; a.el.append(i); });
    maj(); choisir('E20');
  }

  /* Épure : trier en glissant */
  function trier(a, geste) {
    const e = a.etat, N = 5; if (e.i === undefined) Object.assign(e, { i: 0, sup: 0, reste: 42, hist: [] });
    const DATE = ['25 décembre 2026|10:30 · 191 ko', '18 décembre 2026|12:54 · 314 ko', '16 décembre 2026|05:42 · 373 ko', '12 décembre 2026|15:08 · 402 ko', '9 décembre 2026|17:21 · 286 ko'];
    const pile = a.bloc(16, 205, 368, 490, 'z-index:2', '', 'pile libre'), info = 'background:#f2f1f6;color:#8a8a8e;font-size:13px;line-height:18px;', r = a.bloc(14, 173, 200, 18, info), pc = a.bloc(290, 173, 96, 18, info + 'text-align:right'), jauge = a.bloc(16, 163, 368, 6, 'background:#e0e0e6;border-radius:9px;overflow:hidden', '<i style="display:block;height:100%;background:#3a62f5;border-radius:9px;transition:width .3s"></i>'), c = a.bloc(322, 66, 60, 36, 'border-radius:99px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:16px;line-height:1', '', 'corbeille');
    const maj = () => { r.textContent = `${e.reste} éléments restants`; const k = 2 + (42 - e.reste) * 2; pc.textContent = `${k}\u00a0% trié`; jauge.firstChild.style.width = k + '%'; c.style.background = e.sup ? '#fbdcdc' : '#ececef'; c.style.color = e.sup ? '#e0393e' : '#8a8a8e'; c.innerHTML = `${svg('<path d="M4 7h16M10 7V4.500h4V7M6 7l1 13h10l1-13M10 11v5M14 11v5"/>', 1.8)}${e.sup}`; };
    const carte = i => { const d = document.createElement('div'), [t, s] = DATE[i % N].split('|'); d.className = 'photo-c'; d.innerHTML = `<img src="${IMG}essai/epure-${i % N + 1}.webp" alt="" draggable="false"><b class="ok">${CHECK} CONSERVER</b><b class="no">SUPPRIMER</b><p><strong>${t}</strong>${s}</p>`; return d; };
    let haut; const poser = () => { const dessous = carte(e.i + 1); haut = carte(e.i); pile.replaceChildren(dessous, haut); saisir(haut); maj(); };
    const bouge = (d, x) => { d.style.transform = `translateX(${x}px) rotate(${x * .035}deg)`; $('.ok', d).style.opacity = clamp(x / 90, 0, 1); $('.no', d).style.opacity = clamp(-x / 90, 0, 1); };
    let occupe = false;
    const partir = (sens, x = 0) => { if (occupe) return; occupe = true; const d = haut; bouge(d, sens * 100); const fin = () => { e.hist.push(sens); e.i++; e.reste = Math.max(0, e.reste - 1); if (sens < 0) e.sup++; occupe = false; poser(); a.dire(sens < 0 ? 'Mise à la corbeille' : 'Conservée'); }; if (calme) fin(); else d.animate([{ transform: `translateX(${x}px) rotate(${x * .035}deg)` }, { transform: `translateX(${sens * 520}px) rotate(${sens * 18}deg)` }], { duration: 380, easing: 'cubic-bezier(.4,.1,.8,.6)' }).onfinish = fin; };
    const saisir = d => { let x0 = null, x = 0, y0 = 0, k = 1; d.addEventListener('pointerdown', ev => { if (occupe) return; x0 = ev.clientX; k = d.getBoundingClientRect().width / d.offsetWidth || 1; d.setPointerCapture(ev.pointerId); d.style.transition = 'none'; });
      d.addEventListener('pointermove', ev => { if (x0 === null) return; x = (ev.clientX - x0) / k; bouge(d, x); });
      const lache = () => { if (x0 === null) return; x0 = null; if (Math.abs(x) > 80) partir(Math.sign(x), x); else { d.style.transition = 'transform .35s cubic-bezier(.2,1.300,.4,1)'; bouge(d, 0); } x = 0; }; d.addEventListener('pointerup', lache); d.addEventListener('pointercancel', lache); };
    a.zone(118, 706, 70, 68, 'Supprimer', () => partir(-1)); a.zone(282, 706, 70, 68, 'Conserver', () => partir(1));
    a.zone(47, 712, 56, 56, 'Annuler', () => { if (occupe || !e.hist.length) return; if (e.hist.pop() < 0) e.sup--; e.i--; e.reste++; poser(); });
    poser();
    if (geste && !calme) a.dans(500, () => haut.animate([{ transform: 'none' }, { transform: 'translateX(120px) rotate(5deg)', offset: .4 }, { transform: 'translateX(120px) rotate(5deg)', offset: .6 }, { transform: 'none' }], { duration: 1700, easing: 'ease-in-out' }));
  }

  /* Space : une partie, à un doigt. Le vaisseau tourne autour d'une planète ; toucher l'envoie vers la suivante. */
  function jeu(a) {
    const W = 400, H = 865, dpr = 2, e = a.etat, cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; cv.className = 'jeu'; cv.tabIndex = 0; cv.setAttribute('role', 'button'); cv.setAttribute('aria-label', 'Partie en cours\u00a0: touchez ou appuyez sur Espace pour sauter');
    a.el.append(cv); const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const COUL = ['#ff9a5c', '#ffd84a', '#ff8fd0', '#6fdc7c', '#58a6ff'], niv = e.niv ?? 1, vr = [1.9, 2.5, 3.2][niv], marge = [26, 18, 12][niv], et = Array.from({ length: 60 }, (_, i) => [(i * 97) % W, (i * 211) % (H * 1.5), .5 + (i % 3) * .5]);
    let pl, v, score, cam, etat = 'vole', eclats, msg;
    const planete = i => ({ x: i ? 200 + Math.sin(i * 2.4) * 95 : 200, y: 640 - i * 205, r: 40 - Math.min(14, i * .8) + (i % 3) * 3, c: COUL[i % 5], o: 24 });
    const neuf = () => { pl = Array.from({ length: 5 }, (_, i) => planete(i)); v = { p: 0, a: Math.PI, s: 1, x: 0, y: 0, vx: 0, vy: 0, tr: [] }; score = 0; cam = 0; eclats = []; msg = null; etat = 'orbite'; };
    const saute = () => { if (etat === 'fini') return; if (etat !== 'orbite') return; const k = v.s; v.vx = -Math.sin(v.a) * k * 470; v.vy = Math.cos(v.a) * k * 470; etat = 'vole'; };
    const perdu = () => { etat = 'fini'; const rec = Math.max(9, e.record || 0, score); e.record = rec; const d = document.createElement('div'); d.className = 'fin-jeu'; d.innerHTML = `<b>${score}</b><p>${score >= rec && score > 9 ? 'Nouveau record' : 'Record ' + rec}</p>`; const b = document.createElement('button'); b.type = 'button'; b.className = 'rejouer'; b.textContent = 'REJOUER'; b.addEventListener('click', () => { d.remove(); neuf(); cv.focus({ preventScroll: true }); }); const l = document.createElement('p'); [['Accueil', 1], ['Missions', 3], ['Skins', 4]].forEach(([t, k]) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.addEventListener('click', () => a.aller(k, k === 1 ? -1 : 1)); l.append(x); }); d.append(b, l); a.el.append(d); a.dire(`Partie terminée, score ${score}`); if (document.activeElement === cv) b.focus({ preventScroll: true }); };
    cv.addEventListener('pointerdown', ev => { ev.preventDefault(); cv.focus({ preventScroll: true }); saute(); }); cv.addEventListener('keydown', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); saute(); } });
    neuf();
    a.image((dt, t) => {
      while (pl.length < v.p + 6) pl.push(planete(pl.length));
      if (etat === 'orbite') { const p = pl[v.p]; v.a += v.s * vr * dt; v.x = p.x + Math.cos(v.a) * (p.r + p.o); v.y = p.y + Math.sin(v.a) * (p.r + p.o); }
      if (etat === 'vole') {
        v.x += v.vx * dt; v.y += v.vy * dt;
        for (let i = v.p; i < v.p + 3; i++) { const p = pl[i]; if (!p || i === v.p) continue; const dx = v.x - p.x, dy = v.y - p.y, d = Math.hypot(dx, dy); if (d < p.r + p.o + marge * .5) {
          const an = Math.atan2(dy, dx), cr = dx * v.vy - dy * v.vx, parfait = Math.abs(cr) / 470 > (p.r + p.o) * .62; score += (i - v.p) * (parfait ? 2 : 1); v.p = i; v.a = an; v.s = cr >= 0 ? 1 : -1; etat = 'orbite'; msg = { t: parfait ? 'PERFECT' : '+' + 1, x: p.x, y: p.y - p.r - 48, v: 1, or: parfait }; for (let k = 0; k < 14; k++) eclats.push({ x: v.x, y: v.y, vx: (Math.random() - .5) * 240, vy: (Math.random() - .5) * 240, v: 1 }); break; } }
        if (v.x < -40 || v.x > W + 40 || v.y + cam < -60 || v.y + cam > H + 60) perdu();
      }
      const but = 640 - pl[v.p].y; cam += (but - cam) * Math.min(1, dt * 4);
      v.tr.push([v.x, v.y]); if (v.tr.length > 16) v.tr.shift();
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#140d33'); g.addColorStop(1, '#3a1d72'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      et.forEach(([x, y, r], i) => { c.globalAlpha = .35 + .3 * Math.sin(t / 700 + i); c.fillStyle = '#fff'; c.fillRect(x, (y + cam * .3) % H, r, r); }); c.globalAlpha = 1;
      pl.forEach((p, i) => { const y = p.y + cam; if (y < -90 || y > H + 90) return; c.beginPath(); c.arc(p.x, y, p.r + p.o, 0, 7); c.strokeStyle = i === v.p + 1 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.2)'; c.lineWidth = 1.5; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(p.x, y, p.r, 0, 7); c.fillStyle = p.c; c.fill(); c.fillStyle = 'rgba(0,0,0,.14)'; [[-.35, -.3, .2], [.35, .1, .26], [-.1, .5, .16]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(p.x + dx * p.r, y + dy * p.r, r * p.r, 0, 7); c.fill(); }); });
      v.tr.forEach(([x, y], i) => { c.globalAlpha = i / 26; c.fillStyle = e.skin || '#ff8c3a'; c.beginPath(); c.arc(x, y + cam, 2 + i * .3, 0, 7); c.fill(); }); c.globalAlpha = 1;
      if (etat !== 'fini') { c.beginPath(); c.arc(v.x, v.y + cam, 11, 0, 7); c.fillStyle = e.skin || '#ff8c3a'; c.shadowColor = c.fillStyle; c.shadowBlur = 18; c.fill(); c.shadowBlur = 0; }
      eclats = eclats.filter(k => (k.v -= dt * 1.8) > 0); eclats.forEach(k => { k.x += k.vx * dt; k.y += k.vy * dt; c.globalAlpha = k.v; c.fillStyle = '#9fd8ff'; c.fillRect(k.x, k.y + cam, 4, 4); }); c.globalAlpha = 1;
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 68px ui-rounded, system-ui'; c.fillText(score, 200, 160);
      if (msg) { msg.v -= dt; c.globalAlpha = Math.max(0, msg.v); c.font = '900 24px ui-rounded, system-ui'; c.fillStyle = msg.or ? '#ffd84a' : '#fff'; c.fillText(msg.t, clamp(msg.x, 70, 330), msg.y + cam - (1 - msg.v) * 30); c.globalAlpha = 1; if (msg.v <= 0) msg = null; }
      if (!score && etat === 'orbite') { c.font = '800 20px ui-rounded, system-ui'; c.fillText('TOUCHE POUR SAUTER', 200, 780); }
    });
  }

  /* Portefeuille : les cartes d'exemple du site (commerces fictifs) */
  const CARTES = {
    boulangerie: ['Fournil Aurore', '#3b2412', '#fbe9cf', '#d9a86c', '#A8652B', '<path d="M3.500 15.500c0-4.400 3.800-8 8.500-8s8.500 3.600 8.500 8v1.500h-17z"/><path d="M8 10.800l1.400 2.400M11.600 9.600l1.400 2.600M15.200 10.600l1.300 2.300"/>', 's', 7, 10, 1, 'Baguettes', 'La 11e baguette offerte'],
    sport: ['Club Élan', '#0c2233', '#e3f2fb', '#5fb4e5', '#1F6A9A', '<path d="M6.500 7v10M17.500 7v10M3.500 9.500v5M20.500 9.500v5M6.500 12h11"/>', 't', 28, 30, 1, 'Séances', 'Une séance de coaching au palier Assidu', ['Débutant', 'Régulier', 'Assidu'], [1, 12, 30]],
    pizzeria: ['Pizzeria Brace', '#3a0f0c', '#fde8d8', '#f08a5d', '#B03C20', '<path d="M12 21 3.200 5.600a17 17 0 0 1 17.600 0z"/><path d="M4.900 8.600a14 14 0 0 1 14.200 0"/><circle cx="10.600" cy="11.600" r="1.100"/><circle cx="13.600" cy="15" r="1.100"/>', 'p', 60, 100, 20, 'Points', 'Une pizza offerte à 100 points'],
    fleuriste: ['Atelier Pétale', '#24182a', '#f8ecf4', '#e39ac0', '#96527A', '<circle cx="12" cy="8.500" r="2"/><path d="M12 6.500c-1.600-3.600 3.600-3.600 2 0M14 8.500c3.600-1.600 3.600 3.600 0 2M12 10.500c1.600 3.600-3.600 3.600-2 0M10 8.500c-3.600 1.600-3.600-3.600 0-2"/><path d="M12 12.500V21M12 17.500c-2.600 0-4.200-1.400-4.600-3.400 2.400 0 4.200 1.200 4.600 3.400z"/>', 'p', 90, 150, 30, 'Points', 'Un bouquet offert à 150 points'],
    epicerie: ['Maison Zeste', '#2e2a0e', '#fff6c9', '#e3c84a', '#A88A12', '<ellipse cx="12" cy="12.500" rx="8" ry="5.600" transform="rotate(-35 12 12.500)"/><path d="M5.200 18.600 3.600 20.200M18.800 6.400l1.600-1.600"/>', 's', 4, 10, 1, 'Passages', 'Un pot de confiture offert'],
    coiffeur: ['Atelier Sillage', '#1f2433', '#e9ecf5', '#9aa6c7', '#4F5B86', '<circle cx="6.500" cy="17.500" r="3"/><circle cx="17.500" cy="17.500" r="3"/><path d="M8.600 15.400 19 4M15.400 15.400 5 4"/>', 't', 6, 8, 1, 'Visites', 'Un soin offert au palier Fidèle', ['Membre', 'Habitué', 'Fidèle'], [1, 4, 8]],
  };
  function wallet(a) {
    const ordre = ['fleuriste', 'pizzeria', 'sport', 'boulangerie'], n = {}; Object.keys(CARTES).forEach(k => { n[k] = CARTES[k][7]; });
    a.el.className = 'bx wal'; a.el.innerHTML = `<div class="barre-t"><span>9:41</span><i></i></div><h4>Cartes</h4><div class="cs"></div>`; const cs = $('.cs', a.el);
    const corps = (k, neuf) => { const m = CARTES[k], v = n[k]; if (m[6] === 's') return '<div class="s">' + Array.from({ length: 10 }, (_, i) => `<i class="${i < v ? 'on' : ''}${neuf && i === v - 1 ? ' new' : ''}">${i < v ? CHECK : ''}</i>`).join('') + '</div>'; if (m[6] === 'p') return `<div class="n">${v} <em>points</em></div><div class="g"><u style="width:${v / m[8] * 100}%"></u></div>`; return '<div class="t">' + m[12].map((t, i) => `<span class="${v >= m[13][i] ? 'on' : ''}">${t}<em>${m[13][i]} ${m[13][i] > 1 ? m[10].toLowerCase() : m[10].toLowerCase().slice(0, -1)}</em></span>`).join('') + '</div>'; };
    const rendre = (neuf, anim) => { cs.replaceChildren(...ordre.map((k, i) => { const m = CARTES[k], d = document.createElement('div'), der = i === ordre.length - 1; d.className = 'cp'; d.style.cssText = `--b:${m[1]};--f:${m[2]};--l:${m[3]};--a:${m[4]}`;
      const val = n[k] + (m[6] === 's' ? '/10' : ''); d.innerHTML = `<button type="button" class="hd"${der ? ' aria-current="true"' : ''} aria-label="${m[0]}, ${m[10].toLowerCase()}\u00a0: ${val}"><b>${m[0]}</b><span><small>${m[10]}</small><b>${val}</b></span></button><div class="ar" style="background-image:url('${IMG}cartes/${k}.webp')"></div><div class="z">${corps(k, neuf && der)}</div><div class="ft2"><div><small>Récompense</small>${m[11]}</div><button type="button" aria-label="Présenter le code\u00a0: valider un passage"><img src="${IMG}qr.svg" alt=""></button></div>`;
      if (!der) $('.ft2 button', d).tabIndex = -1;
      $('.hd', d).addEventListener('click', () => devant(k)); $('.ft2 button', d).addEventListener('click', () => { const M = CARTES[k]; if (n[k] >= M[8]) { n[k] = 0; rendre(); a.toast('Récompense utilisée. Nouvelle carte.'); } else { n[k] = Math.min(M[8], n[k] + M[9]); rendre(true); a.toast(`<b>${M[0]}</b>${n[k] >= M[8] ? 'Récompense débloquée' : `Passage validé\u00a0: ${n[k]}${M[6] === 's' ? '/10' : ''} ${M[10].toLowerCase()}`}`, 'haut'); } $('.cp:last-child .ft2 button', cs).focus({ preventScroll: true }); }); return d; }));
      if (anim && !calme) cs.lastChild.animate([{ transform: 'translateY(360px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.2,1)' }); };
    const devant = k => { if (ordre[ordre.length - 1] === k) return; const i = ordre.indexOf(k); if (i >= 0) ordre.splice(i, 1); else ordre.shift(); ordre.push(k); rendre(false, true); a.dire(CARTES[k][0]); const h = $('.cp:last-child .hd', cs); if (a.dm.contains(document.activeElement) || document.activeElement === document.body) h.focus({ preventScroll: true }); };
    rendre(); a.dm.carte = devant; if (a.dm.dataset.carte) devant(a.dm.dataset.carte);
    const i = document.createElement('i'); i.className = 'pt'; i.style.cssText = 'left:330px;top:708px'; a.el.append(i);
  }

  /* Atelier Lune : la page d'exemple, avec ses créations et ses réservations */
  function lune(a, grand) {
    const C = [['bol-lune', 'Bol Lune'], ['vase-sauge', 'Vase Sauge'], ['tasse-brume', 'Tasse Brume'], ['pichet-ble', 'Pichet Blé']], J = [['Sam. 14', 'Initiation tournage', '3 h', 4], ['Sam. 21', 'Émaillage', '2 h', 6], ['Sam. 28', 'Bols à thé', '3 h', 2]];
    a.el.className = 'bx lune ' + (grand ? 'g' : 'p');
    a.el.innerHTML = `${grand ? '' : '<div class="barre-t n"><span>9:41</span><i></i></div>'}<div class="lu"><header><button type="button" class="lg" data-v="haut">Atelier Lune</button>${grand ? '<nav><button type="button" data-v="crea">Créations</button><button type="button" data-v="ate">Ateliers</button><button type="button" data-v="crea">Boutique</button><button type="button" data-v="bas">Contact</button></nav>' : '<button type="button" class="bg" aria-label="Menu" aria-expanded="false"></button>'}</header>${grand ? '' : '<nav class="mn" hidden><button type="button" data-v="crea">Créations</button><button type="button" data-v="ate">Ateliers</button><button type="button" data-v="crea">Boutique</button><button type="button" data-v="bas">Contact</button></nav>'}
      <div class="lh"><div><p class="ki">Céramique · grès émaillé</p><h4>Des pièces tournées à la main.</h4><p class="ld">Bols, tasses et vases façonnés à l’atelier, en petites séries.</p><button type="button" class="bt" data-v="ate">Réserver un atelier</button></div><img src="${IMG}essai/lune-atelier-1.webp" alt=""></div>
      <section data-s="crea"><h5>Les créations</h5><div class="gr">${C.map(([f, t]) => `<button type="button" data-c="${f}"><img src="${IMG}essai/lune-${f}.webp" alt="">${t}</button>`).join('')}</div></section>
      <section data-s="ate"><h5>Prochains ateliers</h5><ul>${J.map(([d, t, h, p], i) => `<li><b>${d}</b><span>${t}<small>${h}</small></span><em data-p="${p}">${p} places</em><button type="button" class="bt" data-r="${i}" aria-label="Réserver\u00a0: ${t}, ${d}">Réserver</button></li>`).join('')}</ul></section><footer data-s="bas">Atelier Lune est un site d’exemple.</footer></div><div class="vu-c" hidden></div>`;
    const lu = $('.lu', a.el), vc = $('.vu-c', a.el);
    lu.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v) { const s = $(`[data-s="${b.dataset.v}"]`, lu); lu.scrollTo({ top: s ? s.offsetTop - 10 : 0, behavior: calme ? 'auto' : 'smooth' }); const m = $('.mn', lu); if (m) { m.hidden = true; $('.bg', lu).setAttribute('aria-expanded', false); } }
      if (b.className === 'bg') { const m = $('.mn', lu); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); }
      if (b.dataset.r) { const on = b.classList.toggle('ok'), p = b.previousElementSibling; p.textContent = `${p.dataset.p - on} places`; b.textContent = on ? 'Réservé' : 'Réserver'; a.dire(on ? 'Place réservée' : 'Réservation annulée'); }
      if (b.dataset.c) { const t = b.textContent; vc.hidden = false; vc.innerHTML = `<img src="${IMG}essai/lune-${b.dataset.c}.webp" alt=""><div><p class="ki">Pièce unique</p><h4>${t}</h4><p class="ld">Tourné à la main, en petite série.</p><button type="button" class="bt">Fermer</button></div>`; const f = $('button', vc); f.focus({ preventScroll: true }); if (!calme) vc.animate([{ opacity: 0 }, { opacity: 1 }], 220); vc.onclick = () => { vc.hidden = true; b.focus({ preventScroll: true }); }; }
    });
  }

  /* ═══ Mise en place dans les pages ═══ */
  const PROJET = { 'ka-tel': 'knowledge-ai', 'triade-tel': 'triade' }, RACINE = IMG.replace('assets/img/', '');
  const taille = cle => P[cle].dim || (P[cle].mac ? [800, 500] : [400, 865]);
  const matrice = (w, h, [x0, y0, x1, y1, x2, y2, x3, y3]) => {   // rectangle w × h posé sur quatre coins quelconques
    const ax = x1 - x2, bx = x3 - x2, cx = x0 - x1 + x2 - x3, ay = y1 - y2, by = y3 - y2, cy = y0 - y1 + y2 - y3, d = ax * by - bx * ay;
    const g = (cx * by - bx * cy) / d, k = (ax * cy - cx * ay) / d;
    return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(8)).join(',')})`;
  };

  /* Un écran de la scène : l'image du rendu reste dessous, la démo se pose exactement sur l'écran de l'appareil */
  function ecran(im, principal) {
    const [, cle, no] = /^(.+):(\d+)$/.exec(im.dataset.e), n = +no, p = P[cle], [L, H] = taille(cle), q = im.dataset.q.split(',').map(Number), tel = L < 700;
    const d = document.createElement('div'), ec = document.createElement('div'), b = document.createElement('button');
    d.className = im.className + ' ap'; d.style.cssText = im.style.cssText; im.removeAttribute('style'); im.className = ''; im.before(d); d.append(im);
    ec.className = 'ecr' + (tel ? ' tel' : ''); ec.style.width = L + 'px'; ec.style.height = H + 'px';
    b.type = 'button'; b.className = 'ouvre'; b.title = trad('Essayer ') + p.nom; b.setAttribute('aria-label', b.title);
    if (principal) b.innerHTML = '<i class="pt"></i>'; else { b.tabIndex = -1; d.setAttribute('aria-hidden', 'true'); }
    ec.append(b); d.append(ec);
    let large = 0, t;
    new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; if (!w) return; large = (q[2] - q[0]) / 100 * w; ec.style.transform = matrice(L, H, q.map((v, i) => v / 100 * (i % 2 ? h : w))); }).observe(d);
    const o = {
      cle, demo: null, assez: () => large >= (tel ? (souris ? 145 : 300) : souris ? 480 : 600),
      ouvrir(clavier) {
        if (!o.demo) { o.demo = creer(ec, cle, n); b.hidden = true; d.removeAttribute('aria-hidden'); (p.ecrans || []).forEach((e, i) => { if (e && !p.html) new Image().src = `${IMG}ecrans/${p.img || cle}-${i + 1}.webp`; }); }
        if (clavier) { o.demo.dm.classList.add('actif'); ($('button:not([hidden]),[tabindex="0"]', o.demo.dm) || o.demo.dm).focus({ preventScroll: true }); }
      },
      fermer() { if (!o.demo) return; o.demo.fin(); o.demo = null; b.hidden = false; if (!principal) d.setAttribute('aria-hidden', 'true'); },
    };
    d._demo = o;
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && o.assez()) t = setTimeout(() => o.ouvrir(), 70); });
    b.addEventListener('pointerleave', () => clearTimeout(t));
    b.addEventListener('click', e => { clearTimeout(t); if (o.assez()) o.ouvrir(!e.detail); else ouvrir(cle, n); });
    return o;
  }

  function scene(cq) {
    if (cq._pret || cq.closest('a,[aria-hidden="true"]')) return; cq._pret = true;
    const ims = $$('img[data-e]', cq); if (!ims.length) return;
    const chef = cq.classList.contains('cq-trio') ? ims[ims.length - 1] : ims[0], os = ims.map(im => ecran(im, im === chef));
    cq.setAttribute('role', 'group'); cq.classList.add('vive');
    /* Éventail : une carte touchée se soulève et passe devant dans le téléphone */
    const cartes = $$('.k-carte[data-c]', cq), leve = c => cartes.forEach(x => x.classList.toggle('pris', x === c));
    cartes.forEach(c => {
      c.tabIndex = 0; c.setAttribute('role', 'button'); c.alt = 'Carte ' + CARTES[c.dataset.c][0]; c.draggable = false;
      const f = () => { leve(c); if (os[0].assez()) { os[0].ouvrir(); os[0].demo.dm.carte(c.dataset.c); } else ouvrir('wallet', 1, c.dataset.c); };
      c.addEventListener('click', f); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
    });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) { os.forEach(o => o.fermer()); leve(); } }).observe(cq);
  }

  /* La démo en grand, dans une fenêtre : cadre d'appareil mis à l'échelle de la place disponible */
  function grand(hote, cle, n = 1, carte) {
    const p = P[cle], [L, H] = taille(cle), tel = L < 700, m = tel ? 13 : 12, z = document.createElement('div');
    z.className = 'essai'; z.innerHTML = `<div class="es-v"><div class="es-b"><div class="cadre${tel ? ' tel' : ''}"><div class="ecr${tel ? ' tel' : ''}"></div></div></div></div><p class="es-p">${p.phrase || ''}</p>`;
    hote.replaceChildren(z);
    const v = $('.es-v', z), b = $('.es-b', z), c = $('.cadre', z), ec = $('.ecr', z), W = L + 2 * m, T = H + 2 * m;
    c.style.cssText = `width:${W}px;height:${T}px;padding:${m}px`; ec.style.width = L + 'px'; ec.style.height = H + 'px';
    const demo = creer(ec, cle, n); demo.dm.classList.add('actif'); if (carte) demo.dm.carte(carte);
    const ro = new ResizeObserver(() => { const k = Math.max(Math.min((v.clientWidth - 24) / W, (v.clientHeight - 20) / T, tel ? 1.05 : 1.3), tel ? .4 : innerWidth > 899 ? .3 : L > 1000 ? .5 : .74); b.style.width = W * k + 'px'; b.style.height = T * k + 'px'; c.style.transform = `scale(${k})`; });
    ro.observe(v);
    return () => { ro.disconnect(); demo.fin(); z.remove(); };
  }

  /* Fenêtre : celle des réalisations sur l'accueil, sinon une fenêtre simple avec les mêmes styles */
  let boite, finir;
  function ouvrir(cle, n = 1, carte) {
    const pr = PROJET[cle] || cle, p = P[cle], M = window.MTX;
    if (M.fiche && document.getElementById('p-' + pr)) return M.fiche(pr, cle, n);
    if (!boite) {
      boite = document.createElement('dialog'); boite.className = 'dlg-e';
      boite.innerHTML = '<div class="dl-m"></div><div class="dl-t"><h2></h2><p></p><p class="acts"></p></div><button type="button" class="dl-x" aria-label="' + trad('Fermer') + '"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      document.body.append(boite);
      const fermer = () => boite.close();
      $('.dl-x', boite).addEventListener('click', fermer); boite.addEventListener('click', e => { if (e.target === boite) fermer(); });
      boite.addEventListener('close', () => { if (finir) finir(); finir = null; document.documentElement.style.overflow = ''; if (boite._r) boite._r.focus({ preventScroll: true }); });
    }
    if (finir) finir(); else boite._r = document.activeElement;
    const lien = pr === 'wallet' ? ['carte-fidelite-digitale/', 'La carte de fidélité'] : /^lune/.test(pr) ? ['creation-site-internet/', 'La création de site'] : [`./#p-${pr}`, 'Film et écrans'], ici = location.pathname.includes(lien[0]);
    $('h2', boite).textContent = p.nom; boite.setAttribute('aria-label', trad('Essayer ') + p.nom);
    $('.dl-t p', boite).textContent = trad(pr === 'wallet' ? 'Six commerces fictifs, six mécaniques. La carte se met à jour à chaque passage.' : /^lune/.test(pr) ? 'Site d’exemple, commerce fictif.' : 'Les vraies interfaces du projet, avec des données de démonstration.');
    const ac = $('.acts', boite); ac.replaceChildren(); if (!ici) { const a = document.createElement('a'); a.className = 'btn'; a.href = FR || lien[0][0] === '.' ? RACINE + lien[0].replace('./', '') : '#formules'; a.textContent = trad(lien[1]); if (a.hash === '#formules') a.addEventListener('click', () => { boite._r = null; boite.close(); }); ac.append(a); }
    if (!boite.open) boite.showModal(); document.documentElement.style.overflow = 'hidden';
    finir = grand($('.dl-m', boite), cle, n, carte); $('.dl-x', boite).focus({ preventScroll: true });
  }

  window.MTX = Object.assign(window.MTX || {}, { grand, ouvrir, scenes: P });
  $$('.cq').forEach(scene);
})();
