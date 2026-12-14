// Gabarit commun : <head>, en-tête, menu, pied de page, composants partagés (image, formulaire, CTA).
// Les pages sont des fonctions qui renvoient du HTML ; scripts/build.mjs les assemble dans dist/.
import { readFileSync } from 'node:fs';
import { site, services } from './site.mjs';

const images = JSON.parse(readFileSync(new URL('./img/images.json', import.meta.url), 'utf8'));
export const ASSET_VERSION = { css: '', js: '' }; // rempli par build.mjs (empreinte des fichiers)

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// *texte* → <em>texte</em> (italique éditorial de la police de titrage)
export const em = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
export const telLink = (cls = '') => `<a class="${cls}" href="tel:${site.phoneIntl}">${site.phone}</a>`;

/**
 * <picture> AVIF + WebP avec srcset, dimensions explicites (aucun décalage de mise en page) et point focal.
 * sizes : la largeur affichée, pour que le navigateur choisisse le bon fichier.
 */
export function picture(name, { sizes = '100vw', cls = '', eager = false, alt, priority = false } = {}) {
  const im = images[name];
  if (!im) throw new Error(`Image inconnue : ${name}`);
  const set = (ext) => im.widths.map((w) => `/assets/img/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallback = `/assets/img/${name}-${im.widths[Math.min(1, im.widths.length - 1)]}.webp`;
  const h = Math.round((im.h * 1000) / im.w);
  return `<picture class="${cls}"><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${fallback}" width="1000" height="${h}" alt="${esc(alt ?? im.alt)}" style="object-position:${im.focus}" ${eager ? 'loading="eager"' : 'loading="lazy"'} decoding="async"${priority ? ' fetchpriority="high"' : ''}></picture>`;
}
export const imageAlt = (name) => images[name].alt;
export const imageUrl = (name, w = 1600) => {
  const im = images[name];
  const width = im.widths.includes(w) ? w : im.widths[im.widths.length - 1];
  return `${site.url}/assets/img/${name}-${width}.webp`;
};

/** Figure « essuyée » : l'image se dévoile d'un geste, comme une raclette sur une vitre (signature du site). */
export function wipe(name, opts = {}) {
  const { cls = '', caption = '', parallax = true, dir = 'right' } = opts;
  return `<figure class="wipe ${cls}" data-wipe="${dir}"${parallax ? ' data-parallax' : ''}><div class="wipe__frame">${picture(name, { ...opts, cls: "" })}<span class="wipe__blade" aria-hidden="true"></span></div>${caption ? `<figcaption class="wipe__cap">${caption}</figcaption>` : ''}</figure>`;
}

export const arrow = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
export const arrowUp = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

/** Bouton principal : remplissage qui balaie de gauche à droite au survol (même geste que les images). */
export const btn = (href, label, { variant = '', icon = arrow, attrs = '' } = {}) =>
  `<a class="btn ${variant}" href="${href}" ${attrs} data-magnetic><span class="btn__fill" aria-hidden="true"></span><span class="btn__label">${label}</span><span class="btn__ico">${icon}</span></a>`;

const logo = (id = 'h') => `<span class="logo" aria-hidden="true"><svg class="logo__mark" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22.5"/><text x="24" y="33.5" text-anchor="middle">R</text><path class="logo__blade" d="M9 38.5 39 9.5"/></svg><span class="logo__word">Rivelia<small>Propreté</small></span></span>`;

function head({ title, description, path, ogImage, jsonld = [], noindex = false }) {
  const canonical = site.url + path;
  const og = ogImage || `${site.url}/assets/og.jpg`;
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta name="theme-color" content="#F3EFE7">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/instrument-serif-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css?v=${ASSET_VERSION.css}">
<script>document.documentElement.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('rm');setTimeout(function(){document.documentElement.classList.add('motion-fallback')},4000)</script>
<script defer src="/assets/vendor/gsap.min.js"></script>
<script defer src="/assets/vendor/ScrollTrigger.min.js"></script>
<script defer src="/assets/vendor/SplitText.min.js"></script>
<script defer src="/assets/vendor/lenis.min.js"></script>
<script type="module" src="/assets/js/main.js?v=${ASSET_VERSION.js}"></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>`;
}

function header(current) {
  const megaItems = services
    .map((s) => `<li><a class="mega__link" href="/services/${s.slug}/" data-preview="${s.image}"${current === s.slug ? ' aria-current="page"' : ''}><span class="mega__num">${s.num}</span><span class="mega__name">${esc(s.menu)}</span>${arrow}</a></li>`)
    .join('');
  const previews = services.map((s, i) => `<div class="mega__img${i === 0 ? ' is-on' : ''}" data-preview-img="${s.image}">${picture(s.image, { sizes: '22vw', alt: '' })}</div>`).join('');
  const nav = (href, label, key) => `<li><a class="hdr__link" href="${href}"${current === key ? ' aria-current="page"' : ''}><span class="hdr__roll"><span data-roll="${label}">${label}</span></span></a></li>`;
  return `<a class="skip" href="#contenu">Aller au contenu</a>
<header class="hdr" data-hdr>
  <div class="hdr__in">
    <a class="hdr__logo" href="/" aria-label="${site.name}, accueil">${logo()}</a>
    <nav class="hdr__nav" aria-label="Navigation principale">
      <ul>
        <li class="hdr__has-mega"><button class="hdr__link" type="button" aria-expanded="false" aria-controls="mega" data-mega-toggle><span class="hdr__roll"><span data-roll="Services">Services</span></span><svg class="ico ico--chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
          <div class="mega" id="mega" data-mega>
            <div class="mega__in">
              <div class="mega__intro"><p class="label">Le soin de chaque espace</p><p class="mega__title">Vos besoins.<br><em>Notre attention.</em></p><a class="link" href="/services/">Tous les services ${arrow}</a></div>
              <ul class="mega__list">${megaItems}</ul>
              <div class="mega__preview" aria-hidden="true">${previews}</div>
            </div>
          </div>
        </li>
        ${nav('/zones-intervention/', 'Zones', 'zones')}
        ${nav('/#methode', 'Méthode', 'methode')}
        ${nav('/contact/', 'Contact', 'contact')}
      </ul>
    </nav>
    <div class="hdr__actions">
      <a class="hdr__tel" href="tel:${site.phoneIntl}"><span class="hdr__dot" aria-hidden="true"></span>${site.phone}</a>
      ${btn('/contact/', 'Devis', { variant: 'btn--sm' })}
      <button class="hdr__burger" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle><span class="hdr__burger-txt">Menu</span><span class="hdr__burger-lines" aria-hidden="true"><i></i><i></i></span></button>
    </div>
  </div>
</header>
<div class="menu" id="menu" data-menu aria-label="Menu" role="dialog" aria-modal="true" hidden>
  <div class="menu__bg" aria-hidden="true"></div>
  <nav class="menu__in" aria-label="Menu principal">
    <p class="label menu__label">Services</p>
    <ul class="menu__services">${services.map((s) => `<li><a href="/services/${s.slug}/"><span>${s.num}</span>${esc(s.menu)}</a></li>`).join('')}</ul>
    <ul class="menu__main">
      <li><a href="/">Accueil</a></li>
      <li><a href="/zones-intervention/">Zones d’intervention</a></li>
      <li><a href="/#methode">Notre méthode</a></li>
      <li><a href="/contact/">Contact & devis</a></li>
    </ul>
    <div class="menu__foot">
      <a href="tel:${site.phoneIntl}">${site.phone}</a>
      <a href="mailto:${site.email}">${site.email}</a>
    </div>
  </nav>
</div>`;
}

export function quoteForm({ id = 'devis', preset = '' } = {}) {
  const opts = services.map((s) => `<option value="${esc(s.name)}"${preset === s.slug ? ' selected' : ''} data-slug="${s.slug}">${esc(s.name)}</option>`).join('');
  return `<form class="form" id="${id}-form" data-quote-form data-endpoint="${esc(site.formEndpoint)}" novalidate>
  <div class="form__grid">
    <div class="field"><input id="${id}-nom" name="nom" type="text" autocomplete="name" required placeholder=" "><label for="${id}-nom">Votre nom</label><span class="field__err" id="${id}-nom-err"></span></div>
    <div class="field"><input id="${id}-email" name="email" type="email" autocomplete="email" required placeholder=" "><label for="${id}-email">Votre e-mail</label><span class="field__err" id="${id}-email-err"></span></div>
    <div class="field"><input id="${id}-tel" name="telephone" type="tel" autocomplete="tel" placeholder=" "><label for="${id}-tel">Téléphone <i>(facultatif)</i></label></div>
    <div class="field"><input id="${id}-ville" name="ville" type="text" autocomplete="address-level2" required placeholder=" "><label for="${id}-ville">Ville d’intervention</label><span class="field__err" id="${id}-ville-err"></span></div>
    <div class="field field--full field--select"><select id="${id}-service" name="service" required><option value="" disabled${preset ? '' : ' selected'}>Choisir un service</option>${opts}<option value="Autre besoin">Autre besoin</option></select><label for="${id}-service">La prestation souhaitée</label><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><span class="field__err" id="${id}-service-err"></span></div>
    <fieldset class="field field--full chips"><legend>Fréquence</legend>
      <label class="chip"><input type="radio" name="frequence" value="Régulière"><span>Régulière</span></label>
      <label class="chip"><input type="radio" name="frequence" value="Ponctuelle"><span>Ponctuelle</span></label>
      <label class="chip"><input type="radio" name="frequence" value="À définir ensemble" checked><span>À définir ensemble</span></label>
    </fieldset>
    <div class="field field--full"><textarea id="${id}-details" name="details" rows="4" required placeholder=" "></textarea><label for="${id}-details">Le lieu, la surface, vos attentes…</label><span class="field__err" id="${id}-details-err"></span></div>
  </div>
  <div class="form__hp" aria-hidden="true"><label for="${id}-site">Ne pas remplir ce champ</label><input id="${id}-site" name="_gotcha" type="text" tabindex="-1" autocomplete="off"></div>
  <div class="form__foot">
    <button class="btn btn--dark" type="submit" data-magnetic><span class="btn__fill" aria-hidden="true"></span><span class="btn__label">Préparer ma demande</span><span class="btn__ico">${arrow}</span></button>
    <p class="form__note">Le formulaire prépare un e-mail dans votre messagerie : vérifiez-le puis envoyez-le. Aucune donnée n’est enregistrée sur ce site. <a href="/confidentialite/">Utilisation de vos données</a>.</p>
  </div>
  <div class="form__status" role="status" aria-live="polite" tabindex="-1"></div>
</form>`;
}

/** Bloc de conversion final, partagé par les pages (sauf contact). */
export function ctaBand({ title = ['Un espace', 'à *soigner ?*'], href = '/contact/', text = 'Une prestation régulière ou un besoin ponctuel ? Décrivez-nous votre projet : vous recevez une proposition personnalisée.' } = {}) {
  return `<section class="cta" data-theme="forest" aria-labelledby="cta-title">
  <div class="cta__glow" aria-hidden="true"></div>
  <div class="wrap cta__in">
    <p class="label label--light" data-reveal>Parlons de votre projet</p>
    <h2 class="cta__title display" id="cta-title" data-split>${title.map((l) => `<span class="line">${em(l)}</span>`).join('')}</h2>
    <div class="cta__side">
      <p class="cta__text" data-reveal>${text}</p>
      <div class="cta__actions" data-reveal>${btn(href, 'Demander un devis', { variant: 'btn--light' })}<a class="cta__tel link link--light" href="tel:${site.phoneIntl}">${site.phone} ${arrowUp}</a></div>
    </div>
  </div>
</section>`;
}

function footer() {
  const word = 'Rivelia'.split('').map((c) => `<span>${c}</span>`).join('');
  return `<footer class="ftr" data-theme="ink">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__brand">
        <p class="ftr__slogan">${site.slogan}<br><em>${site.slogan2}</em></p>
        ${btn('/contact/', 'Demander un devis', { variant: 'btn--light' })}
      </div>
      <nav class="ftr__cols" aria-label="Pied de page">
        <div><p class="label label--light">Services</p><ul>${services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.menu)}</a></li>`).join('')}</ul></div>
        <div><p class="label label--light">Zones</p><ul>${site.zones.map((z) => `<li><a href="/zones-intervention/">${z.name}${z.star ? '<sup>*</sup>' : ''}</a></li>`).join('')}</ul><p class="ftr__small">* ${site.monacoNote}</p></div>
        <div><p class="label label--light">Contact</p><ul><li><a href="tel:${site.phoneIntl}">${site.phone}</a></li><li><a href="mailto:${site.email}">${site.email}</a></li><li>${site.name}<br>${site.base}</li></ul></div>
      </nav>
    </div>
    <p class="ftr__word" aria-hidden="true" data-footer-word>${word}</p>
    <div class="ftr__bottom">
      <p>© <span data-year>2026</span> ${site.name} · Photographies d’illustration</p>
      <ul><li><a href="/mentions-legales/">Mentions légales</a></li><li><a href="/cgv/">CGV professionnels</a></li><li><a href="/confidentialite/">Confidentialité</a></li></ul>
    </div>
  </div>
</footer>`;
}

export function page({ title, description, path, body, current = '', jsonld = [], bodyClass = '', ogImage, noindex = false }) {
  return `${head({ title, description, path, jsonld, ogImage, noindex })}
<body class="${bodyClass}">
<div class="cursor" aria-hidden="true"><span class="cursor__dot"></span><span class="cursor__label"></span></div>
<div class="grain" aria-hidden="true"></div>
${header(current)}
<main id="contenu">
${body}
</main>
${footer()}
<div class="mbar" data-mbar><a class="mbar__tel" href="tel:${site.phoneIntl}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"/></svg>Appeler</a><a class="mbar__cta" href="/contact/">Demander un devis ${arrow}</a></div>
</body>
</html>
`;
}

// ---------- Données structurées (schema.org) ----------
export const orgId = `${site.url}/#entreprise`;
export function businessLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HousekeepingService',
    '@id': orgId,
    name: site.name,
    url: `${site.url}/`,
    image: `${site.url}/assets/og.jpg`,
    logo: `${site.url}/apple-touch-icon.png`,
    telephone: site.phoneIntl,
    email: site.email,
    slogan: `${site.slogan} ${site.slogan2}`,
    // Adresse limitée à la commune : l'adresse complète reste dans les mentions légales (entreprise individuelle).
    address: { '@type': 'PostalAddress', addressLocality: site.legal.city, postalCode: site.legal.postalCode, addressRegion: 'Alpes-Maritimes', addressCountry: 'FR' },
    areaServed: ['Nice', 'Menton', 'Beausoleil'].map((n) => ({ '@type': 'City', name: n })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Services de nettoyage et d’entretien',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${site.url}/services/${s.slug}/` } })),
    },
  };
}
export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + path })),
  };
}
export function breadcrumb(items) {
  return `<nav class="crumbs" aria-label="Fil d’Ariane"><ol>${items.map(([name, path], i) => (i === items.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${path}">${esc(name)}</a></li>`)).join('')}</ol></nav>`;
}
