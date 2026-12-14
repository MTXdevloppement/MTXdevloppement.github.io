// Sections réutilisées par plusieurs pages (avec des mises en page différentes selon la page).
import { site, services } from '../site.mjs';
import { esc, em, picture, wipe, arrow, btn } from '../layout.mjs';

// ---------- Carte schématique de la côte (projection équirectangulaire de vraies coordonnées) ----------
const LON0 = 7.18, LAT0 = 43.80, K = 3846, COS = Math.cos((43.72 * Math.PI) / 180);
const pt = (lon, lat) => [Math.round((lon - LON0) * K * COS * 10) / 10, Math.round((LAT0 - lat) * K * 10) / 10];
// Trait de côte simplifié, de l'embouchure du Var à la frontière italienne.
const COAST = [
  [7.196, 43.652], [7.215, 43.668], [7.238, 43.684], [7.262, 43.694], [7.281, 43.695], [7.293, 43.690],
  [7.303, 43.693], [7.309, 43.703], [7.318, 43.696], [7.322, 43.684], [7.331, 43.674], [7.341, 43.683],
  [7.336, 43.697], [7.333, 43.706], [7.347, 43.711], [7.362, 43.718], [7.381, 43.722], [7.398, 43.721],
  [7.414, 43.727], [7.423, 43.734], [7.433, 43.741], [7.445, 43.748], [7.462, 43.757], [7.477, 43.754],
  [7.487, 43.750], [7.491, 43.762], [7.501, 43.774], [7.515, 43.782], [7.531, 43.787],
];
function smoothPath(points) {
  const p = points.map(([lo, la]) => pt(lo, la));
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
    d += ` Q${p[i][0]} ${p[i][1]} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = p[p.length - 1];
  return `${d} L${last[0]} ${last[1]}`;
}
const PLACES = [
  { name: 'Saint-André-de-la-Roche', lon: 7.2889, lat: 43.7333, base: true, dx: -10, dy: -22, anchor: 'end' },
  { name: 'Nice', lon: 7.262, lat: 43.703, dx: -14, dy: 6, anchor: 'end' },
  { name: 'Beausoleil', lon: 7.4231, lat: 43.7429, dx: -6, dy: -20, anchor: 'end' },
  { name: 'Monaco*', lon: 7.4246, lat: 43.7384, dx: 10, dy: 26, anchor: 'start', star: true },
  { name: 'Menton', lon: 7.4975, lat: 43.7747, dx: 14, dy: -12, anchor: 'start' },
];
export function coastMap({ cls = '' } = {}) {
  const base = pt(7.2889, 43.7333);
  const coast = smoothPath(COAST);
  const sea = `${coast} L${pt(7.531, 43.787)[0]} 600 L0 600 L0 ${pt(7.196, 43.652)[1]} Z`;
  const places = PLACES.map((p) => {
    const [x, y] = pt(p.lon, p.lat);
    const ray = p.base ? '' : `<path class="map__ray" d="M${base[0]} ${base[1]} Q${((base[0] + x) / 2).toFixed(1)} ${(Math.min(base[1], y) - 40).toFixed(1)} ${x} ${y}" pathLength="1"/>`;
    return `${ray}<g class="map__place${p.base ? ' map__place--base' : ''}${p.star ? ' map__place--star' : ''}" transform="translate(${x} ${y})">${p.base ? '<circle class="map__pulse" r="9"/>' : ''}<circle class="map__dot" r="${p.base ? 6 : 4.5}"/><text x="${p.dx}" y="${p.dy}" text-anchor="${p.anchor}">${p.name}</text></g>`;
  }).join('');
  return `<figure class="map ${cls}" data-map>
  <svg viewBox="0 0 1000 600" role="img" aria-labelledby="map-t map-d">
    <title id="map-t">Zones d’intervention de RIVELIA PROPRETÉ</title>
    <desc id="map-d">Représentation schématique du littoral entre Nice et Menton : base à Saint-André-de-la-Roche, interventions à Nice et alentours, Menton, Beausoleil, et Monaco sur confirmation préalable.</desc>
    <defs><pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><line x1="0" y1="0" x2="0" y2="9" class="map__hatch"/></pattern></defs>
    <path class="map__sea" d="${sea}"/>
    <path class="map__coast" d="${coast}" pathLength="1"/>
    ${places}
    <text class="map__sea-label" x="${pt(7.33, 43.66)[0]}" y="${pt(7.33, 43.66)[1] + 40}">Mer Méditerranée</text>
  </svg>
  <figcaption class="map__cap">Représentation schématique · * ${esc(site.monacoNote)}</figcaption>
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

export const marquee = (items, cls = '') => {
  const row = items.map((t) => `<span class="marquee__item">${t}</span><span class="marquee__sep" aria-hidden="true">✦</span>`).join('');
  return `<div class="marquee ${cls}" data-marquee aria-hidden="true"><div class="marquee__track"><div class="marquee__row">${row}</div><div class="marquee__row">${row}</div></div></div>`;
};

export { btn, wipe, picture, em, esc };
