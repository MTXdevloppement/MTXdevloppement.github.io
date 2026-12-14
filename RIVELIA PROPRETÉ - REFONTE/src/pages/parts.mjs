// Sections réutilisées par plusieurs pages (avec des mises en page différentes selon la page).
import { site, services } from '../site.mjs';
import { esc, em, picture, wipe, arrow, btn } from '../layout.mjs';
import { MAP } from './map-data.mjs';

// ---------- Carte des zones : vraie géographie (OpenStreetMap via Overture Maps), générée par scripts/map_build.py ----------
// Le SVG porte la géographie ; les textes sont en HTML superposé (positions en %), pour garder une taille
// de lecture constante quelle que soit la largeur de la carte.
const pct = (x, y) => `left:${((x / MAP.w) * 100).toFixed(2)}%;top:${((y / MAP.h) * 100).toFixed(2)}%`;
const ZONE_KEYS = { Nice: 'nice', Menton: 'menton', Beausoleil: 'beausoleil', Monaco: 'monaco' };
export const zoneKey = (z) => ZONE_KEYS[z.short] || '';
let mapCount = 0;
export function coastMap({ cls = '' } = {}) {
  const id = `m${++mapCount}`;
  const P = MAP.points;
  const [bx, by] = P.base;
  // Arcs de déplacement depuis la base vers chaque zone (courbe tendue vers le haut).
  const arc = (key, lift) => {
    const [x, y] = P[key];
    const cx = (bx + x) / 2, cy = Math.min(by, y) - lift;
    return `<path class="map__ray${key === 'monaco' ? ' map__ray--soft' : ''}" data-zone="${key}" d="M${bx} ${by}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}"/>`;
  };
  const communes = MAP.communes.map((c) => `<path class="map__commune map__commune--${c.role}"${c.key ? ` data-zone="${c.key}"` : ''} d="${c.d}"><title>${esc(c.name)}</title></path>`).join('');
  const pin = (key, mod = '') => { const [x, y] = P[key]; return `<g class="map__pin${mod}" data-zone="${key}" transform="translate(${x} ${y})">${key === 'base' ? '<circle class="map__pulse" r="10"/>' : ''}<circle class="map__halo" r="${key === 'base' ? 12 : 9}"/><circle class="map__dot" r="${key === 'base' ? 6 : 4.6}"/></g>`; };
  const lbl = (key, html, mod, x, y) => `<span class="map__lbl ${mod}"${key ? ` data-zone="${key}"` : ''} style="${pct(x, y)}">${html}</span>`;
  const L = MAP.labels;
  // Échelle : 5 km, en tronçons de 1 km.
  const sx = 800, sy = 628, k = MAP.km;
  const scale = [0, 1, 2, 3, 4].map((i) => `<rect x="${(sx + i * k).toFixed(1)}" y="${sy}" width="${k.toFixed(1)}" height="5" class="${i % 2 ? 'map__sc-b' : 'map__sc-a'}"/>`).join('');
  const ticks = MAP.ticksX.map((t) => `<path class="map__tick" d="M${t.x} 0v10M${t.x} ${MAP.h}v-10"/>`).join('') + MAP.ticksY.map((t) => `<path class="map__tick" d="M0 ${t.y}h10M${MAP.w} ${t.y}h-10"/>`).join('');
  return `<figure class="map ${cls}" data-map>
  <div class="map__frame">
  <div class="map__stage">
  <svg viewBox="0 0 ${MAP.w} ${MAP.h}" role="img" aria-labelledby="${id}-t ${id}-d" preserveAspectRatio="xMidYMid meet">
    <title id="${id}-t">Carte des zones d’intervention de RIVELIA PROPRETÉ</title>
    <desc id="${id}-d">Littoral des Alpes-Maritimes, de l’embouchure du Var à la frontière italienne. Base à Saint-André-de-la-Roche ; interventions à Nice et alentours, Menton et Beausoleil ; Monaco sur confirmation préalable.</desc>
    <defs>
      <pattern id="${id}-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="7" class="map__hatch"/></pattern>
      <pattern id="${id}-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" class="map__dotfill"/></pattern>
      <clipPath id="${id}-clip"><rect width="${MAP.w}" height="${MAP.h}"/></clipPath>
    </defs>
    <g clip-path="url(#${id}-clip)">
      <rect class="map__sea" width="${MAP.w}" height="${MAP.h}"/>
      <g class="map__water">${MAP.water.map((d, i) => `<path d="${d}" style="--o:${(0.55 - i * 0.09).toFixed(2)}"/>`).join('')}</g>
      <g class="map__bathy">${MAP.bathy.map((b) => `<path d="${b.d}"/>`).join('')}</g>
      <path class="map__land" d="${MAP.land}"/>
      <path class="map__italy" d="${MAP.italy}" fill="url(#${id}-dots)"/>
      <g class="map__communes">${communes}</g>
      <path class="map__monaco" data-zone="monaco" d="${MAP.monaco}" fill="url(#${id}-hatch)"><title>Monaco</title></path>
      <path class="map__river-a" d="${MAP.riverAreas}"/>
      <path class="map__river" d="${MAP.rivers}"/>
      <path class="map__coast" d="${MAP.coast}"/>
      <path class="map__border" d="${MAP.border}"/>
      <g class="map__rays">${arc('nice', 26)}${arc('beausoleil', 70)}${arc('monaco', 40)}${arc('menton', 120)}</g>
      ${pin('nice')}${pin('beausoleil')}${pin('menton')}${pin('monaco', ' map__pin--soft')}${pin('base', ' map__pin--base')}
      <g class="map__ticks">${ticks}</g>
      <g class="map__scale">${scale}<path d="M${sx} ${sy - 4}v13M${(sx + 5 * k).toFixed(1)} ${sy - 4}v13"/></g>
      <g class="map__north" transform="translate(1112 560)"><path d="M0 -26L7 8L0 2L-7 8Z"/></g>
    </g>
  </svg>
  <div class="map__labels" aria-hidden="true">
    ${lbl('nice', 'Nice', 'map__lbl--zone map__lbl--l map__lbl--mr', ...P.nice)}
    ${lbl('beausoleil', 'Beausoleil', 'map__lbl--zone map__lbl--l', ...P.beausoleil)}
    ${lbl('menton', 'Menton', 'map__lbl--zone map__lbl--l', ...P.menton)}
    ${lbl('monaco', 'Monaco<sup>*</sup><small>sur demande</small>', 'map__lbl--zone map__lbl--soft map__lbl--r', ...P.monaco)}
    ${lbl('base', 'Saint-André-de-la-Roche<small>Notre base</small>', 'map__lbl--base map__lbl--l map__lbl--mr', ...P.base)}
    ${lbl('', 'Villefranche-sur-Mer', 'map__lbl--ctx map__lbl--end', 492, 452)}
    ${lbl('', 'Saint-Jean-<br>Cap-Ferrat', 'map__lbl--ctx map__lbl--sea-ctx map__lbl--minor map__lbl--start', 584, 548)}
    ${lbl('', 'Èze', 'map__lbl--ctx', ...L.eze)}
    ${lbl('', 'Cap-d’Ail', 'map__lbl--ctx map__lbl--sea-ctx map__lbl--minor map__lbl--start', 752, 432)}
    ${lbl('', 'Roquebrune-<br>Cap-Martin', 'map__lbl--ctx map__lbl--end', 958, 206)}
    ${lbl('', 'Italie', 'map__lbl--country', 1166, 58)}
    ${lbl('', 'Mer Méditerranée', 'map__lbl--sea', 780, 590)}
    ${lbl('', '0', 'map__lbl--scale', sx, sy + 20)}
    ${lbl('', '5&nbsp;km', 'map__lbl--scale', sx + 5 * k, sy + 20)}
    ${lbl('', 'N', 'map__lbl--north', 1112, 524)}
    ${MAP.ticksX.map((t) => lbl('', t.t, 'map__lbl--tick map__lbl--tx', t.x, 0)).join('')}
    ${MAP.ticksY.map((t) => lbl('', t.t, 'map__lbl--tick map__lbl--ty', 0, t.y)).join('')}
  </div>
  </div>
  </div>
  <div class="map__foot">
    <ul class="map__legend">
      <li><i class="map__key map__key--zone"></i>Zone d’intervention</li>
      <li><i class="map__key map__key--base"></i>Notre base</li>
      <li><i class="map__key map__key--soft"></i>Sur confirmation préalable</li>
    </ul>
    <figcaption class="map__cap">* ${esc(site.monacoNote)} Fond de carte : © contributeurs <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a>, via Overture Maps Foundation.</figcaption>
  </div>
</figure>`;
}

// ---------- Méthode (3 étapes) ----------
export function methodPinned() {
  const steps = site.steps.map((s, i) => `<li class="steps__item" data-step="${i}"><span class="steps__num">0${i + 1}</span><div><h3 class="steps__title">${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join('');
  return `<section class="method" id="methode" aria-labelledby="method-title" data-method>
  <div class="wrap method__in">
    <div class="method__text">
      <p class="label" data-reveal>03 — Notre méthode</p>
      <h2 class="method__title h2" id="method-title" data-split><span class="line">Simple, du premier contact</span> <span class="line">au <em>premier passage.</em></span></h2>
      <div class="method__counter" aria-hidden="true"><span class="method__counter-track"><span>01</span><span>02</span><span>03</span></span><span class="method__counter-total">/ 03</span></div>
      <ol class="steps">${steps}</ol>
      <div class="method__progress" aria-hidden="true"><span></span></div>
    </div>
    <div class="method__visual" aria-hidden="true">
      <div class="clean">
        <div class="clean__layer clean__layer--hazy">${picture('lumiere', { sizes: '(min-width: 900px) 45vw, 100vw', alt: '' })}</div>
        <div class="clean__layer clean__layer--clear" data-clean>${picture('lumiere', { sizes: '(min-width: 900px) 45vw, 100vw', alt: '' })}<span class="clean__blade"></span></div>
        <p class="clean__tag"><span data-clean-pct>0</span>&thinsp;%</p>
      </div>
    </div>
  </div>
</section>`;
}

export function methodCompact() {
  return `<section class="steps-c" aria-labelledby="steps-c-title">
  <div class="wrap">
    <div class="steps-c__head"><p class="label" data-reveal>Comment ça se passe</p><h2 class="h3" id="steps-c-title" data-split><span class="line">Du premier contact au <em>premier passage.</em></span></h2></div>
    <ol class="steps-c__list">${site.steps.map((s, i) => `<li data-reveal><span class="steps-c__num">0${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></li>`).join('')}</ol>
  </div>
</section>`;
}

// ---------- Engagements écrits (tirés des CGV) ----------
export function clarity() {
  return `<section class="clarity" aria-labelledby="clarity-title">
  <div class="wrap clarity__in">
    <div class="clarity__head">
      <p class="label" data-reveal>Des conditions claires</p>
      <h2 class="h2" id="clarity-title" data-split><span class="line">Tout est posé</span> <span class="line"><em>par écrit.</em></span></h2>
      <p class="clarity__text" data-reveal>Votre demande sur le site est une demande de devis. La prestation n’est engagée qu’une fois le devis accepté par écrit, et toute prestation supplémentaire fait l’objet d’un accord écrit préalable sur son périmètre et son prix.</p>
      <a class="link" href="/cgv/" data-reveal>Lire nos conditions générales ${arrow}</a>
    </div>
    <div class="clarity__sheet">
      <p class="clarity__sheet-label label">Chaque devis précise</p>
      <ul class="spec">${site.quoteIncludes.map((q, i) => `<li class="spec__row" data-reveal><span class="spec__i">0${i + 1}</span><span class="spec__t">${esc(q)}</span><svg class="spec__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/></svg></li>`).join('')}</ul>
    </div>
  </div>
</section>`;
}

// ---------- FAQ ----------
export function faq(items, title = 'Questions fréquentes') {
  return `<section class="faq" aria-labelledby="faq-title">
  <div class="wrap faq__in">
    <div class="faq__head"><p class="label" data-reveal>Bon à savoir</p><h2 class="h3" id="faq-title" data-split><span class="line">${esc(title)}</span></h2></div>
    <div class="faq__list">${items.map(([q, a]) => `<details class="faq__item" data-reveal><summary><span>${esc(q)}</span><span class="faq__plus" aria-hidden="true"></span></summary><div class="faq__a"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </div>
</section>`;
}

// ---------- Index des services (liste éditoriale avec aperçu flottant) ----------
export function servicesIndex({ exclude = '', headingLevel = 3 } = {}) {
  const list = services.filter((s) => s.slug !== exclude);
  const h = `h${headingLevel}`;
  return `<div class="sindex" data-sindex>
  <ul class="sindex__list">${list.map((s) => `<li class="sindex__row" data-reveal-row>
    <a class="sindex__link" href="/services/${s.slug}/" data-cursor="Découvrir" data-sindex-img="${s.image}">
      <span class="sindex__num">${s.num}</span>
      <span class="sindex__thumb" aria-hidden="true">${picture(s.image, { sizes: '30vw', alt: '' })}</span>
      <${h} class="sindex__name"><span>${esc(s.name)}</span></${h}>
      <span class="sindex__short">${esc(s.short)}</span>
      <span class="sindex__go" aria-hidden="true">${arrow}</span>
    </a>
  </li>`).join('')}</ul>
  <div class="sindex__float" aria-hidden="true">${list.map((s) => `<div class="sindex__float-img" data-float="${s.image}">${picture(s.image, { sizes: '28vw', alt: '' })}</div>`).join('')}</div>
</div>`;
}


export { btn, wipe, picture, em, esc };
