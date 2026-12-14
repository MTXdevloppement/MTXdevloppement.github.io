import { site, services, commonFaq } from '../site.mjs';
import { page, picture, wipe, btn, arrow, arrowUp, ctaBand, esc, em, breadcrumb, breadcrumbLd, orgId, imageUrl } from '../layout.mjs';
import { methodCompact, faq, servicesIndex } from './parts.mjs';

export default function servicePage(s) {
  const idx = services.indexOf(s);
  const next = services[(idx + 1) % services.length];
  const crumbs = [['Accueil', '/'], ['Services', '/services/'], [s.name, `/services/${s.slug}/`]];

  const body = `
<section class="shero" data-page-hero aria-labelledby="s-title">
  <div class="wrap shero__grid">
    ${breadcrumb(crumbs)}
    <p class="shero__count label" data-hero-fade style="--i:0">Service <b>${s.num}</b> / 06</p>
    <h1 class="shero__title display" id="s-title">${s.h1.map((l, i) => `<span class="line${i === 1 ? ' line--indent' : ''}"><span class="line__in">${em(l)}</span></span>`).join('')}<span class="visually-hidden"> — ${esc(s.name)}</span></h1>
    <div class="shero__copy">
      <p class="shero__kicker" data-hero-fade style="--i:1">${esc(s.name)}</p>
      <p class="shero__lead" data-hero-fade style="--i:2">${esc(s.intro)}</p>
      <div class="hero__actions" data-hero-fade style="--i:3">${btn(`/contact/?service=${s.slug}`, 'Demander un devis', { variant: 'btn--dark' })}<a class="link" href="tel:${site.phoneIntl}">${site.phone} ${arrowUp}</a></div>
    </div>
    <figure class="shero__media" data-hero-media>
      <div class="hero__frame">${picture(s.image, { sizes: '(min-width: 900px) 52vw, 100vw', eager: true, priority: true })}<span class="hero__blade" aria-hidden="true"></span></div>
    </figure>
  </div>
</section>

<section class="scope" aria-labelledby="scope-title">
  <div class="wrap scope__in">
    <div class="scope__media">${wipe(s.image2, { sizes: '(min-width: 900px) 36vw, 100vw', cls: 'scope__img' })}</div>
    <div class="scope__text">
      <p class="label" data-reveal>Ce que nous prenons en charge</p>
      <h2 class="h3" id="scope-title" data-split><span class="line">${esc(s.scopeTitle)}</span></h2>
      <ol class="tasks">${s.tasks.map((t, i) => `<li class="tasks__item" data-reveal-row><span class="tasks__n">0${i + 1}</span><span class="tasks__t">${esc(t)}</span></li>`).join('')}</ol>
      <p class="scope__note" data-reveal>Le détail des tâches et leur fréquence sont précisés dans votre devis, selon votre lieu et votre usage.</p>
    </div>
  </div>
</section>

<section class="facts" aria-label="En bref">
  <div class="wrap facts__in">
    <div class="facts__item" data-reveal><p class="label">Fréquence</p><p class="facts__v">${esc(s.rhythm)}</p></div>
    <div class="facts__item" data-reveal><p class="label">Pour qui</p><p class="facts__v facts__v--sm">${esc(s.audience)}</p></div>
    <div class="facts__item" data-reveal><p class="label">Où</p><p class="facts__v facts__v--sm">Nice & alentours, Menton, Beausoleil · Monaco sur demande*</p></div>
  </div>
  <p class="wrap facts__foot">* ${esc(site.monacoNote)}</p>
</section>

${methodCompact()}

${faq([...s.faq, ...commonFaq])}

<section class="others" aria-labelledby="others-title">
  <div class="wrap">
    <div class="others__head">
      <p class="label" data-reveal>Nos autres services</p>
      <h2 class="h3" id="others-title" data-split><span class="line">À chaque espace, <em>la bonne attention.</em></span></h2>
    </div>
    ${servicesIndex({ exclude: s.slug })}
    <a class="nextsvc" href="/services/${next.slug}/" data-cursor="Suivant">
      <span class="label">Service suivant · ${next.num}</span>
      <span class="nextsvc__name">${esc(next.name)}</span>
      <span class="nextsvc__go">${arrow}</span>
    </a>
  </div>
</section>

${ctaBand({ title: ['Parlons de', `*${s.ctaWord}.*`], href: `/contact/?service=${s.slug}` })}`;

  return page({
    title: `${s.title} | ${site.name}`,
    description: s.description,
    path: `/services/${s.slug}/`,
    body,
    current: s.slug,
    bodyClass: 'is-service',
    ogImage: imageUrl(s.image, 1600),
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: s.name,
        serviceType: s.name,
        description: s.description,
        url: `${site.url}/services/${s.slug}/`,
        image: imageUrl(s.image, 1600),
        provider: { '@type': 'HousekeepingService', '@id': orgId, name: site.name, telephone: site.phoneIntl, url: `${site.url}/` },
        areaServed: ['Nice', 'Menton', 'Beausoleil'].map((n) => ({ '@type': 'City', name: n })),
      },
      breadcrumbLd(crumbs),
    ],
  });
}
