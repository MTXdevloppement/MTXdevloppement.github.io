import { site, services, commonFaq } from '../site.mjs';
import { page, picture, wipe, btn, arrow, arrowUp, ctaBand, esc, em, breadcrumb, breadcrumbLd, quoteForm, businessLd, imageUrl } from '../layout.mjs';
import { coastMap, zoneKey, methodCompact, faq, clarity } from './parts.mjs';

const simpleHero = ({ crumbs, label, lines, lead }) => `
<section class="phero" data-page-hero>
  <div class="wrap">
    ${breadcrumb(crumbs)}
    <p class="label" data-hero-fade style="--i:0">${label}</p>
    <h1 class="phero__title display">${lines.map((l, i) => `<span class="line${i === 1 ? ' line--indent' : ''}"><span class="line__in">${em(l)}</span></span>`).join('')}</h1>
    ${lead ? `<p class="phero__lead" data-hero-fade style="--i:1">${lead}</p>` : ''}
  </div>
</section>`;

// ---------- /services/ : présentation éditoriale en alternance image / texte ----------
export function servicesHub() {
  const crumbs = [['Accueil', '/'], ['Services', '/services/']];
  const rows = services.map((s, i) => `
  <article class="srow${i % 2 ? ' srow--flip' : ''}" aria-labelledby="srow-${s.key}">
    ${wipe(s.image, { cls: 'srow__img', sizes: '(min-width: 900px) 50vw, 100vw', dir: i % 2 ? 'left' : 'right' })}
    <div class="srow__text">
      <p class="srow__num" data-reveal>${s.num}</p>
      <h2 class="h3" id="srow-${s.key}" data-split><span class="line">${esc(s.name)}</span></h2>
      <p data-reveal>${esc(s.short)}</p>
      <ul class="srow__tags" data-reveal>${s.tasks.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <a class="link" href="/services/${s.slug}/" data-reveal>${esc(s.cta)} ${arrow}</a>
    </div>
  </article>`).join('');
  const body = `${simpleHero({ crumbs, label: 'Nos services', lines: ['Six façons', 'de prendre soin', 'de vos *espaces.*'], lead: 'Pour vos locaux professionnels comme pour vos biens immobiliers, nous définissons une prestation adaptée à votre usage et à votre fréquence d’entretien, ponctuelle ou régulière.' })}
<section class="srows">${rows}</section>
${clarity()}
${ctaBand()}`;
  return page({
    title: `Nos services de nettoyage sur la Côte d’Azur | ${site.name}`,
    description: 'Bureaux, copropriétés, locations saisonnières et Airbnb, commerces, remise en état, vitres : les services de nettoyage de RIVELIA PROPRETÉ à Nice, Menton et Beausoleil.',
    path: '/services/',
    body,
    current: 'services',
    jsonld: [breadcrumbLd(crumbs)],
  });
}

// ---------- /zones-intervention/ ----------
export function zonesPage() {
  const crumbs = [['Accueil', '/'], ['Zones d’intervention', '/zones-intervention/']];
  const zoneText = {
    'Nice & alentours': 'Notre base de Saint-André-de-la-Roche est aux portes de Nice : nous intervenons à Nice et dans ses alentours pour l’entretien de vos bureaux, parties communes, commerces et locations.',
    Menton: 'À Menton, nous prenons en charge l’entretien régulier ou ponctuel de vos espaces, de la location saisonnière au local professionnel.',
    Beausoleil: 'À Beausoleil, nous intervenons pour les copropriétés, les commerces, les bureaux et les logements, sur devis personnalisé.',
    Monaco: 'Une intervention à Monaco est possible sous réserve de confirmation préalable : parlez-nous de votre adresse et de votre besoin, nous vous répondons sur sa faisabilité.',
  };
  const zones = site.zones.map((z, i) => `
  <article class="zone" data-reveal data-zone="${zoneKey(z)}">
    <p class="zone__n">0${i + 1}</p>
    <h2 class="zone__name">${z.name}${z.star ? '<sup>*</sup>' : ''}</h2>
    ${z.note ? `<p class="zone__note label">${z.note}</p>` : ''}
    <p>${zoneText[z.short === 'Nice' ? 'Nice & alentours' : z.short]}</p>
    <ul class="zone__svc">${services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.menu)}</a></li>`).join('')}</ul>
  </article>`).join('');
  const body = `${simpleHero({ crumbs, label: 'Zones d’intervention', lines: ['La Côte d’Azur,', '*notre terrain.*'], lead: 'RIVELIA PROPRETÉ est basée à Saint-André-de-la-Roche. Nous intervenons à Nice et alentours, à Menton et à Beausoleil, et à Monaco sur demande.' })}
<section class="zmap">
  <div class="wrap">${coastMap({ cls: 'zmap__map' })}</div>
</section>
<section class="zgrid" aria-label="Nos zones">
  <div class="wrap zgrid__in">${zones}</div>
  <p class="wrap zgrid__foot">* ${esc(site.monacoNote)} Pour toute autre adresse, contactez-nous pour vérifier les possibilités d’intervention.</p>
</section>
${wipe('nice-reflet', { cls: 'zones__photo', sizes: '100vw', caption: 'Nice · le miroir d’eau de la Promenade du Paillon' })}
${ctaBand({ title: ['Votre adresse', 'est-elle *couverte ?*'], text: 'Indiquez-nous la ville et la nature de votre besoin : nous vérifions les possibilités d’intervention et revenons vers vous avec une proposition.' })}`;
  return page({
    title: `Zones d’intervention : Nice, Menton, Beausoleil | ${site.name}`,
    description: 'Entreprise de nettoyage basée à Saint-André-de-la-Roche : interventions à Nice et alentours, Menton, Beausoleil, et Monaco sur confirmation préalable.',
    path: '/zones-intervention/',
    body,
    current: 'zones',
    ogImage: imageUrl('nice-reflet'),
    jsonld: [breadcrumbLd(crumbs)],
  });
}

// ---------- /contact/ ----------
export function contactPage() {
  const crumbs = [['Accueil', '/'], ['Contact & devis', '/contact/']];
  const body = `
<section class="chero" data-page-hero aria-labelledby="c-title">
  <div class="wrap chero__in">
    <div class="chero__side">
      ${breadcrumb(crumbs)}
      <p class="label" data-hero-fade style="--i:0">Contact & devis</p>
      <h1 class="chero__title display" id="c-title"><span class="line"><span class="line__in">Commençons</span></span><span class="line"><span class="line__in"><em>ici.</em></span></span></h1>
      <p class="chero__lead" data-hero-fade style="--i:1">Une prestation régulière ou un besoin ponctuel ? Expliquez-nous le lieu, la surface, la prestation et la fréquence souhaitée : nous revenons vers vous pour préciser vos attentes, puis vous recevez une proposition personnalisée.</p>
      <ul class="contact__direct" data-hero-fade style="--i:2">
        <li><span class="label">Téléphone</span><a href="tel:${site.phoneIntl}" class="contact__big">${site.phone}</a></li>
        <li><span class="label">E-mail</span><a href="mailto:${site.email}" class="contact__mail">${site.email}</a></li>
        <li><span class="label">Basée à</span><span>${site.base} · Nice, Menton, Beausoleil, Monaco<sup>*</sup></span></li>
      </ul>
      <p class="chero__small">* ${esc(site.monacoNote)}</p>
    </div>
    <div class="chero__form" data-hero-fade style="--i:3">${quoteForm({ id: 'contact' })}</div>
  </div>
</section>
${methodCompact()}
${faq(commonFaq)}`;
  return page({
    title: `Demander un devis de nettoyage | ${site.name}`,
    description: 'Demandez votre devis de nettoyage à Nice, Menton ou Beausoleil : téléphone 07 89 60 09 37, e-mail ou formulaire. Proposition personnalisée avant tout premier passage.',
    path: '/contact/',
    body,
    current: 'contact',
    bodyClass: 'is-contact',
    jsonld: [breadcrumbLd(crumbs), businessLd()],
  });
}

// ---------- Pages légales (contenu repris du site actuel) ----------
const legalShell = ({ path, title, h1, html, description }) =>
  page({
    title: `${title} | ${site.name}`,
    description,
    path,
    current: 'legal',
    bodyClass: 'is-legal',
    body: `${simpleHero({ crumbs: [['Accueil', '/'], [title, path]], label: site.name, lines: h1 })}
<section class="legal"><div class="wrap legal__in"><nav class="legal__nav" aria-label="Pages légales"><a href="/mentions-legales/"${path === '/mentions-legales/' ? ' aria-current="page"' : ''}>Mentions légales</a><a href="/cgv/"${path === '/cgv/' ? ' aria-current="page"' : ''}>CGV professionnels</a><a href="/confidentialite/"${path === '/confidentialite/' ? ' aria-current="page"' : ''}>Confidentialité</a></nav><div class="legal__body prose">${html}</div></div></section>`,
  });

export function mentionsPage() {
  const l = site.legal;
  return legalShell({
    path: '/mentions-legales/',
    title: 'Mentions légales',
    h1: ['Mentions', '*légales.*'],
    description: 'Mentions légales du site de RIVELIA PROPRETÉ, entreprise de nettoyage à Saint-André-de-la-Roche.',
    html: `<h2>Éditeur et responsable de la publication</h2>
<p>${site.name} est le nom commercial d’${l.owner}, ${l.form}.</p>
<p>${l.street}<br>${l.postalCode} ${l.city}, ${l.country}</p>
<p><a href="tel:${site.phoneIntl}">${site.phone}</a><br><a href="mailto:${site.email}">${site.email}</a></p>
<p>SIREN ${l.siren} · SIRET ${l.siret}</p>
<h2>Hébergement</h2>
<!-- À METTRE À JOUR si le site change d'hébergeur : texte repris du site actuel (décembre 2026). -->
<p>Site publié avec ChatGPT Sites, service fourni dans l’Espace économique européen par OpenAI Ireland Ltd, 1st Floor, The Liffey Trust Centre, 117–126 Sheriff Street Upper, Dublin 1, D01 YC43, Irlande.</p>
<p>Infrastructure d’hébergement Cloudflare, Inc.<br>101 Townsend Street, San Francisco, CA 94107, États-Unis<br>+1 888 993 5273</p>
<h2>Photographies</h2>
<p>Les photographies du site sont des visuels d’illustration issus de la banque d’images Unsplash, utilisés selon la licence Unsplash. Elles ne représentent pas des interventions réalisées par ${site.name}.</p>
<h2>Polices et bibliothèques</h2>
<p>Polices Funnel Display et Funnel Sans (licence SIL Open Font License), hébergées sur ce site. Animations réalisées avec GSAP (licence standard sans frais de GreenSock) et Lenis (licence MIT). Fond de carte des zones d’intervention : © contributeurs <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a> (licence ODbL), via Overture Maps Foundation.</p>`,
  });
}

export function cgvPage() {
  return legalShell({
    path: '/cgv/',
    title: 'Conditions générales de vente',
    h1: ['Conditions', 'générales *de vente.*'],
    description: 'Conditions générales de vente de RIVELIA PROPRETÉ pour les prestations de nettoyage commandées par des clients professionnels.',
    html: `<p>Ces conditions concernent les prestations de nettoyage commandées à ${site.name} par des clients agissant pour les besoins de leur activité professionnelle, sous réserve des dispositions impératives applicables. L’identité et les coordonnées du prestataire figurent dans les <a href="/mentions-legales/">mentions légales</a>.</p>
<h2>Prestations, devis et commande</h2>
<p>${site.name} propose notamment l’entretien régulier ou ponctuel de locaux, le nettoyage de vitrages et la remise en état. Le devis précise le lieu, les tâches, la fréquence ou la date d’intervention, les fournitures comprises et le prix en euros. Il précise également, le cas échéant, la durée de l’engagement et les conditions propres à la prestation.</p>
<p>Une demande formulée depuis le site constitue une demande de devis. La commande est conclue lorsque le client accepte par écrit le devis accompagné des présentes conditions, qui lui sont communiquées avant son acceptation. Toute prestation supplémentaire fait l’objet d’un accord écrit préalable sur son périmètre et son prix.</p>
<h2>Prix et règlement</h2>
<p>Le prix est fixé au devis selon le périmètre, la fréquence et les conditions d’intervention. La TVA est non applicable au titre de la franchise en base (article L. 223-3 du Code des impositions sur les biens et services).</p>
<p>Sauf échéance convenue au devis dans les limites légales, le règlement est dû à réception de la facture. Aucun escompte n’est accordé pour paiement anticipé.</p>
<p>Dès le lendemain de la date d’échéance, les sommes impayées donnent lieu, sans rappel préalable, à des pénalités calculées au taux de refinancement de la Banque centrale européenne applicable majoré de 10 points de pourcentage. Une indemnité forfaitaire de 40 € pour frais de recouvrement est due par facture payée en retard. Une indemnisation complémentaire peut être demandée sur justificatifs lorsque les frais de recouvrement engagés dépassent ce forfait.</p>
<h2>Accès aux locaux et interventions</h2>
<p>Le client communique les informations nécessaires à l’intervention, dont les consignes d’accès et de sécurité. En cas d’empêchement, chaque partie informe l’autre dès que possible pour convenir d’un report. Les modalités de report, d’annulation et de résiliation figurent, le cas échéant, au devis ou au contrat d’entretien.</p>
<h2>Réclamations</h2>
<p>Toute réclamation peut être envoyée à <a href="mailto:${site.email}">${site.email}</a> en indiquant le devis ou la facture et le lieu d’intervention. Les parties peuvent chercher une solution amiable avant de saisir la juridiction compétente selon les règles applicables.</p>`,
  });
}

export function privacyPage() {
  return legalShell({
    path: '/confidentialite/',
    title: 'Politique de confidentialité',
    h1: ['Politique de', '*confidentialité.*'],
    description: 'Politique de confidentialité de RIVELIA PROPRETÉ : traitement des demandes de contact et de devis, absence de traceurs, vos droits.',
    html: `<h2>Demandes de contact et de devis</h2>
<p>${site.legal.owner}, entrepreneur individuel exerçant sous le nom ${site.name}, traite les renseignements qui lui sont transmis pour répondre aux demandes, établir des devis et assurer leur suivi. Selon la demande, le traitement repose sur les mesures précontractuelles sollicitées, l’exécution du contrat ou l’intérêt légitime de répondre aux demandes de contact.</p>
<p>Le formulaire prépare un message dans votre application de messagerie. Le site n’enregistre pas les champs saisis. RIVELIA reçoit ces renseignements lorsque vous envoyez le message. Le nom, l’adresse e-mail, la ville, le service souhaité, la fréquence souhaitée et la description permettent de traiter la demande. Le téléphone est facultatif.</p>
<p>Les renseignements sont accessibles aux personnes chargées du suivi chez RIVELIA et aux prestataires techniques nécessaires à la réception du message. Ils sont conservés pendant le traitement et le suivi de la demande, puis, si un contrat est conclu, pendant la relation commerciale et les délais légaux applicables aux documents concernés.</p>
<h2>Navigation</h2>
<p>Le site de RIVELIA n’intègre ni outil de mesure d’audience ni traceur publicitaire. Les polices et scripts sont hébergés sur le site lui-même : aucune ressource n’est chargée depuis un service tiers. L’hébergeur peut traiter des données techniques, comme l’adresse IP, pour assurer le fonctionnement et la sécurité du site.</p>
<h2>Vos droits</h2>
<p>Selon la situation, vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation du traitement ou leur portabilité, ou vous opposer à un traitement reposant sur l’intérêt légitime. Contactez <a href="mailto:${site.email}">${site.email}</a>. Vous pouvez également adresser une réclamation à la <a href="https://www.cnil.fr/fr/plaintes" rel="noopener">CNIL</a>.</p>`,
  });
}

export function notFoundPage() {
  const body = `
<section class="nf" data-page-hero>
  <div class="wrap nf__in">
    <p class="label" data-hero-fade style="--i:0">Erreur 404</p>
    <h1 class="nf__title display"><span class="line"><span class="line__in">Tout est rangé,</span></span><span class="line"><span class="line__in"><em>sauf cette page.</em></span></span></h1>
    <p class="nf__lead" data-hero-fade style="--i:1">L’adresse demandée n’existe pas ou plus. Reprenons depuis l’accueil, ou parlons directement de votre besoin.</p>
    <div class="hero__actions" data-hero-fade style="--i:2">${btn('/', 'Retour à l’accueil', { variant: 'btn--dark' })}<a class="link" href="/contact/">Demander un devis ${arrow}</a></div>
  </div>
</section>`;
  return page({ title: `Page introuvable | ${site.name}`, description: 'Cette page n’existe pas.', path: '/404.html', body, noindex: true, bodyClass: 'is-404' });
}
