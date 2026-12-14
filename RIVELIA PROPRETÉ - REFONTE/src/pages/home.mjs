import { site, services } from '../site.mjs';
import { page, picture, wipe, btn, arrow, arrowUp, quoteForm, businessLd, esc } from '../layout.mjs';
import { coastMap, methodPinned, clarity, servicesIndex, marquee } from './parts.mjs';

export default function home() {
  const zonesMarquee = marquee(['Nice & alentours', 'Menton', 'Beausoleil', 'Monaco <sup>*</sup> sur demande', 'Saint-André-de-la-Roche']);

  const body = `
<section class="hero" data-hero aria-labelledby="hero-title">
  <div class="wrap hero__grid">
    <div class="hero__meta">
      <p class="label" data-hero-fade style="--i:0"><span class="label__dash" aria-hidden="true"></span>Nettoyage & entretien · Côte d’Azur</p>
      <p class="hero__coords" data-hero-fade style="--i:1" aria-hidden="true">${site.coords}</p>
    </div>
    <h1 class="hero__title display" id="hero-title">
      <span class="line"><span class="line__in">Le soin,</span></span>
      <span class="line line--indent"><span class="line__in">jusqu’au</span></span>
      <span class="line"><span class="line__in"><em>reflet.</em></span></span>
    </h1>
    <div class="hero__copy">
      <p class="hero__lead" data-hero-fade style="--i:2">Bureaux, copropriétés, commerces et locations saisonnières : RIVELIA PROPRETÉ entretient vos espaces à Nice, Menton, Beausoleil et alentours, avec le souci du moindre détail.</p>
      <div class="hero__actions" data-hero-fade style="--i:3">
        ${btn('/contact/', 'Demander un devis', { variant: 'btn--dark' })}
        <a class="link hero__tel" href="tel:${site.phoneIntl}">${site.phone} ${arrowUp}</a>
      </div>
    </div>
    <figure class="hero__media" data-hero-media>
      <div class="hero__frame">
        ${picture('geste', { sizes: '(min-width: 900px) 46vw, 100vw', eager: true, priority: true })}
        <span class="hero__blade" aria-hidden="true"></span>
      </div>
    </figure>
    <figure class="hero__inset" data-hero-inset>
      <div class="hero__inset-frame">${picture('nice-reflet', { sizes: '(min-width: 900px) 22vw, 44vw', eager: true })}</div>
      <figcaption>Nice · Promenade du Paillon</figcaption>
    </figure>
    <a class="hero__scroll" href="#approche" data-hero-fade style="--i:4"><span class="hero__scroll-line" aria-hidden="true"></span>Découvrir</a>
  </div>
</section>

${zonesMarquee}

<section class="manifesto" id="approche" aria-labelledby="manifesto-title">
  <div class="wrap">
    <p class="label" data-reveal>01 — Notre approche</p>
    <h2 class="visually-hidden" id="manifesto-title">Notre approche</h2>
    <p class="manifesto__text" data-scrub-words>Un lieu propre ne se remarque pas&#8239;: il se <em>ressent</em>. Dans la clarté d’une vitre, l’accueil d’un hall, le calme d’un bureau prêt pour la journée. C’est ce soin, discret et constant, que nous apportons à chaque espace.</p>
    <div class="manifesto__row">
      ${wipe('detail', { cls: 'manifesto__img', sizes: '(min-width: 900px) 26vw, 60vw', caption: 'Du premier passage aux finitions.' })}
      <ul class="pillars">
        ${site.pillars.map((p, i) => `<li class="pillars__item" data-reveal><span class="pillars__num">0${i + 1}</span><h3 class="pillars__title">${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`).join('')}
      </ul>
    </div>
  </div>
</section>

<section class="services" id="services" aria-labelledby="services-title">
  <div class="wrap">
    <div class="services__head">
      <p class="label" data-reveal>02 — Nos services</p>
      <h2 class="h2" id="services-title" data-split><span class="line">À chaque espace,</span> <span class="line">la bonne <em>attention.</em></span></h2>
      <p class="services__intro" data-reveal>Pour vos locaux professionnels comme pour vos biens immobiliers, nous définissons une prestation adaptée à votre usage et à votre fréquence d’entretien.</p>
    </div>
    ${servicesIndex()}
  </div>
</section>

<section class="glass" data-theme="forest" aria-labelledby="glass-title" data-glass>
  <div class="glass__stage">
    ${picture('vitres', { sizes: '100vw', cls: 'glass__img' })}
    <canvas class="glass__fog" aria-hidden="true" data-cursor="Essuyer"></canvas>
    <div class="glass__shade" aria-hidden="true"></div>
  </div>
  <div class="wrap glass__in">
    <p class="label label--light" data-reveal>Vitres & surfaces vitrées</p>
    <h2 class="glass__title display" id="glass-title" data-split><span class="line">Toute sa place</span> <span class="line">à la <em>lumière.</em></span></h2>
    <div class="glass__side">
      <p data-reveal>Vitres, baies vitrées et miroirs : des surfaces nettes, pour que la lumière de la Côte d’Azur entre sans détour.</p>
      <p class="glass__hint" data-reveal aria-hidden="true"><span class="glass__hint-ico"></span>Passez la main sur la vitre</p>
      <a class="link link--light" href="/services/nettoyage-vitres/" data-reveal>Le nettoyage des vitres ${arrow}</a>
    </div>
  </div>
</section>

${methodPinned()}

${clarity()}

<section class="zones" id="zones" aria-labelledby="zones-title">
  <div class="wrap zones__in">
    <div class="zones__text">
      <p class="label" data-reveal>04 — Proche de vous</p>
      <h2 class="h2" id="zones-title" data-split><span class="line">La Côte d’Azur,</span> <span class="line"><em>notre terrain.</em></span></h2>
      <p data-reveal>RIVELIA PROPRETÉ est basée à Saint-André-de-la-Roche. Parlez-nous de votre adresse et de vos besoins pour vérifier les possibilités d’intervention.</p>
      <ol class="zlist">${site.zones.map((z, i) => `<li data-reveal><span class="zlist__n">0${i + 1}</span><span class="zlist__name">${z.name}${z.star ? '<sup>*</sup>' : ''}</span>${z.note ? `<span class="zlist__note">${z.note}</span>` : ''}</li>`).join('')}</ol>
      <a class="link" href="/zones-intervention/" data-reveal>Nos zones d’intervention ${arrow}</a>
    </div>
    ${coastMap({ cls: 'zones__map' })}
  </div>
  ${wipe('nice-reflet', { cls: 'zones__photo', sizes: '100vw', caption: 'Nice · le miroir d’eau de la Promenade du Paillon' })}
</section>

<section class="contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap contact__in">
    <div class="contact__side">
      <p class="label" data-reveal>05 — Parlons de votre projet</p>
      <h2 class="contact__title display" id="contact-title" data-split><span class="line">Un espace</span> <span class="line">à soigner&#8239;?</span> <span class="line"><em>Commençons ici.</em></span></h2>
      <p data-reveal>Une prestation régulière ou un besoin ponctuel ? Décrivez-nous votre projet pour demander votre devis.</p>
      <ul class="contact__direct" data-reveal>
        <li><span class="label">Téléphone</span><a href="tel:${site.phoneIntl}" class="contact__big">${site.phone}</a></li>
        <li><span class="label">E-mail</span><a href="mailto:${site.email}" class="contact__mail">${site.email}</a></li>
        <li><span class="label">Basée à</span><span>${site.base}</span></li>
      </ul>
    </div>
    <div class="contact__form" data-reveal>${quoteForm({ id: 'home' })}</div>
  </div>
</section>`;

  return page({
    title: 'Entreprise de nettoyage à Nice, Menton & Beausoleil | RIVELIA PROPRETÉ',
    description: 'RIVELIA PROPRETÉ : nettoyage de bureaux, copropriétés, commerces, locations saisonnières et vitres à Nice, Menton, Beausoleil et alentours. Devis personnalisé.',
    path: '/',
    body,
    bodyClass: 'is-home',
    jsonld: [businessLd(), { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: `${site.url}/`, inLanguage: 'fr-FR', publisher: { '@id': `${site.url}/#entreprise` } }],
  });
}
