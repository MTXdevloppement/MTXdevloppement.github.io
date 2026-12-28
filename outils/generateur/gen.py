# Assemble les pages du site de MTX Développement (version 4, décembre 2026) : en-tête, menu mobile,
# section de contact, pied de page et données structurées communs ; le corps de chaque page vient de pages/*.html.
# Écrit aussi les pages de redirection des anciennes adresses (tarifs, refonte, IA, réalisations…).
# Les sites rangés dans /realisations/ ne sont jamais touchés.
#
# Usage (depuis la racine du dépôt) :
#   python3 outils/generateur/gen.py .            le site, à sa place
#   python3 outils/generateur/gen.py . --apercu   le même site dans /apercu/, non indexé, pour validation
# Puis : python3 outils/generateur/apps.py . (assistance des apps), python3 outils/generateur/plan.py . (plan du site),
# et npm run check.
import json, re, html, sys, os, hashlib, base64
from urllib.parse import quote
from appareils import developper, SYMBOLES

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
ASSETS = os.path.join(REPO, 'assets')
SITE = REPO
APERCU = '--apercu' in sys.argv
O = 'https://mtx-developpement.fr/'
EMAIL = 'mtxdeveloppement@gmail.com'
MARQUE = 'MTX Développement'

def mailto(subject, body):
    q = lambda s: quote(s, safe='')
    return f'mailto:{EMAIL}?subject={q(subject)}&amp;body={q(body)}'

# Liens e-mail restants : l’adresse affichée (objet préparé), les questions et l’exercice des droits RGPD.
# Les boutons d’action mènent, eux, au formulaire de la section contact (voir plus bas).
MAILS = {
    'MAIL_PROJET': mailto('Un projet pour MTX Développement', 'Bonjour,\n\nMon projet en quelques lignes :\n\n\nMon activité et ma ville :\n\nCe dont j’ai besoin (site internet, fidélité, application) :\n\nÉchéance souhaitée :\n\n'),
    'MAIL_QUESTION': mailto('Une question pour MTX Développement', 'Bonjour,\n\nJ’ai une question :\n\n'),
    'MAIL_DONNEES': mailto('Mes données personnelles', 'Bonjour,\n\nJe souhaite exercer mon droit d’accès, de rectification ou d’effacement sur mes données personnelles.\n\nPrécisions :\n\n'),
}

# ---------- Formulaire de demande ---------------------------------------------------------------------
# Les boutons « Demander un devis », « Nous écrire »… mènent au formulaire (#demande) et y présélectionnent le
# besoin : dans les pages, href="{{MAIL_SITE}}" devient href="#demande" data-besoin="site", et
# href="{{METIER:Restauration}}" pré-remplit le message avec le métier.
#
# Envoi : Web3Forms (web3forms.com), qui transmet chaque demande par e-mail à EMAIL. La clé d’accès est publique
# par conception (elle ne permet que d’envoyer vers cette adresse) ; on l’obtient en saisissant EMAIL sur
# web3forms.com. Tant qu’elle est vide, le formulaire prépare un e-mail dans la messagerie du visiteur :
# rien n’est perdu, mais le vrai envoi n’est actif qu’avec la clé.
WEB3FORMS_KEY = ''
FORM_ENDPOINT = 'https://api.web3forms.com/submit'
FORM_ACTIF = bool(WEB3FORMS_KEY)

BESOINS = [('site', 'Site internet'), ('fidelite', 'Fidélité'), ('app', 'Application'), ('plusieurs', 'Plusieurs'), ('autre', 'Autre ou question')]
# jeton du bouton → besoin présélectionné, et éventuel début de message
VERS_FORMULAIRE = {
    'MAIL_DEVIS': (None, None), 'MAIL_SITE': ('site', None),
    'MAIL_AUDIT': ('site', 'Je souhaite l’audit gratuit de mon site actuel. Adresse du site : '),
    'MAIL_FIDELITE': ('fidelite', None), 'MAIL_APP': ('app', None), 'MAIL_ENSEMBLE': ('plusieurs', None),
    'MAIL_AUTRE': ('autre', None),
}

# ---------- Tarifs ------------------------------------------------------------------------------------
# Prix de départ hors taxes, affichés « à partir de » ; le devis fixe le prix exact. Positionnés juste sous les
# prix publics relevés en décembre 2026 (freelances et petites agences de la Côte d’Azur, éditeurs de cartes de
# fidélité Wallet, développeurs iOS indépendants). Un seul endroit à modifier : les pages utilisent {{PRIX:clé}}.
PRIX = {
    'site-page': 490, 'site-vitrine': 990, 'site-reservation': 1490, 'boutique': 1900,
    'fidelite-mois': 19, 'fidelite-installation': 149, 'app': 7900,
}
# « HT » tant que le studio facture la TVA ou s’adresse surtout à des professionnels. En franchise de TVA
# (micro-entreprise), mettre 'TTC' ou '' et ajouter « TVA non applicable, art. 293 B du CGI » aux mentions légales.
TAXE = 'HT'
def euros(n):
    s = f'{n:,}'.replace(',', '&#8239;')
    return f'{s}&nbsp;€' + (f'&nbsp;{TAXE}' if TAXE else '')
def prix(texte):
    return re.sub(r'\{\{PRIX:([a-z-]+)\}\}', lambda m: euros(PRIX[m.group(1)]), texte)

def selon_formulaire(texte):
    # Passages propres à chaque mode (page Confidentialité) : <!--si-formulaire-->…<!--fin--> et <!--sans-formulaire-->…<!--fin-->.
    garde, retire = ('si', 'sans') if FORM_ACTIF else ('sans', 'si')
    texte = re.sub(rf'<!--{retire}-formulaire-->.*?<!--fin-->', '', texte, flags=re.S)
    return re.sub(rf'<!--{garde}-formulaire-->(.*?)<!--fin-->', r'\1', texte, flags=re.S)

# ---------- Icônes et marque -------------------------------------------------------------------------
SUN = ('<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/>'
       '<path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55"/></svg>')
MOON = ('<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">'
        '<path d="M20.2 14.3A8.4 8.4 0 0 1 9.7 3.8a8.4 8.4 0 1 0 10.5 10.5Z"/></svg>')
# Logo : le X en dégradé de l’ancien site (versions 2 et 3), dessiné une fois dans le sprite ci-dessous.
MARK = '<svg class="logo-x" viewBox="0 0 56 70" aria-hidden="true"><use href="#x-glyph"/></svg>'
SPRITE = ('<svg class="sprite" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'
          '<defs><linearGradient id="g-x" x1="30" x2="70" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2997ff"/>'
          '<stop offset=".4" stop-color="#a78bfa"/><stop offset=".75" stop-color="#ff6ec7"/><stop offset="1" stop-color="#ffb86b"/></linearGradient>'
          '<symbol id="x-glyph" viewBox="22 15 56 70"><path d="M33 26l34 48M67 26L33 74" fill="none" stroke="url(#g-x)" stroke-width="16" stroke-linecap="round"/></symbol>'
          '</defs></svg>\n')
ARROW = '<span class="arrow" aria-hidden="true">→</span>'

# Les trois offres : nom, adresse, phrase courte (menu, pied de page).
OFFRES = [
    ('sites', 'Sites internet', 'sites-internet/', 'Création, refonte, boutique'),
    ('fidelite', 'Fidélité', 'fidelite/', 'Carte digitale, tampons, points'),
    ('apps', 'Applications', 'applications/', 'iPhone, iPad et Mac'),
]

def roots(p):
    if p.get('absolu'):
        # La page 404 est servie à n’importe quelle profondeur : ses liens partent de la racine.
        return ('/apercu/' if APERCU else '/'), '/'
    depth = p['out'].count('/')
    root = '../' * depth
    return root, ('../' + root if APERCU else root)

# ---------- En-tête et menu mobile -----------------------------------------------------------------

def lien_contact(p, ancre='contact'):
    # Les pages sans section contact (textes légaux, assistance, 404) renvoient à celle de l’accueil.
    return f'#{ancre}' if p.get('contact', True) else (p['root'] or './') + f'#{ancre}'

def lien_demande(p):
    # Les boutons d’action mènent directement au formulaire (#demande), les liens « Contact » au haut de la section.
    return lien_contact(p, 'demande')

def header(p):
    root = p['root']
    home = root or './'
    ct = lien_contact(p)
    cur = p.get('offre')
    links = ''.join(f'<a href="{root}{h}"{" aria-current=\"page\"" if cur == k else ""}>{n}</a>' for k, n, h, _ in OFFRES)
    big = ''.join(f'  <a class="mnav-big" href="{root}{h}"{" aria-current=\"page\"" if cur == k else ""}><span>{n}</span><small>{d}</small></a>\n' for k, n, h, d in OFFRES)
    return (f'<header class="hd">\n'
            f'  <div class="wrap hd-in">\n'
            f'    <a class="logo" href="{home}" aria-label="{MARQUE}, accueil" translate="no">{MARK}<span>MTX <small>Développement</small></span></a>\n'
            f'    <nav class="nav" aria-label="Navigation principale">\n'
            f'      <div class="nav-links">{links}<a href="{ct}">Contact</a></div>\n'
            f'      <button class="icon-btn" type="button" aria-label="Changer de thème" data-theme-toggle>{SUN}{MOON}</button>\n'
            f'      <a class="btn btn--solid btn--sm hd-cta" href="{lien_demande(p)}">Nous écrire {ARROW}</a>\n'
            f'      <button class="icon-btn menu-btn" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu" data-menu-btn><span></span><span></span><span></span></button>\n'
            f'    </nav>\n'
            f'  </div>\n'
            f'</header>\n'
            f'<nav class="mnav" id="menu" aria-label="Navigation mobile">\n'
            f'  <a class="mnav-big" href="{home}"{" aria-current=\"page\"" if p.get("accueil") else ""}><span>Accueil</span><small>Les trois offres</small></a>\n'
            f'{big}'
            f'  <div class="mnav-small"><a href="{ct}">Contact</a><a href="{root}assistance/">Assistance des apps</a><a href="{root}mentions-legales.html">Mentions légales</a><button class="mnav-theme" type="button" data-theme-toggle>Changer de thème</button></div>\n'
            f'  <a class="btn btn--solid" href="{lien_demande(p)}">Écrire au studio {ARROW}</a>\n'
            f'  <p class="mnav-mail">{EMAIL} · réponse sous 24&nbsp;h ouvrées</p>\n'
            f'</nav>\n')

# ---------- Section de contact (fin de chaque page d’offre) -----------------------------------------

# Besoin présélectionné selon la page : sur « Sites internet », le formulaire coche déjà « Site internet ».
BESOIN_DE_PAGE = {'sites': 'site', 'fidelite': 'fidelite', 'apps': 'app'}

def formulaire(p):
    coche = BESOIN_DE_PAGE.get(p.get('offre'))
    choix = ''.join(f'<label class="pick"><input type="radio" name="besoin" value="{lib}" data-k="{k}"{" checked" if k == coche else ""}><span>{lib}</span></label>'
                    for k, lib in BESOINS)
    mode = 'envoi' if FORM_ACTIF else 'mail'
    action = FORM_ENDPOINT if FORM_ACTIF else '#demande'
    cle = f'<input type="hidden" name="access_key" value="{WEB3FORMS_KEY}">\n        ' if FORM_ACTIF else ''
    bouton = 'Envoyer ma demande' if FORM_ACTIF else 'Préparer mon e-mail'
    sans_js = ('' if FORM_ACTIF else
               f'\n        <p class="cf-nojs">Ce formulaire a besoin de JavaScript pour préparer votre e-mail. Écrivez-nous directement à <a href="{{{{MAIL_PROJET}}}}">{EMAIL}</a>.</p>')
    return f'''<form class="cform" id="demande" action="{action}" method="post" accept-charset="utf-8" data-form data-mode="{mode}" data-email="{EMAIL}" aria-labelledby="demande-title">
        <h3 class="cform-title mono" id="demande-title">Votre demande</h3>
        {cle}<input type="hidden" name="subject" value="Nouvelle demande depuis mtx-developpement.fr">
        <input type="hidden" name="from_name" value="Site {MARQUE}">
        <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
        <fieldset class="cf-besoin"><legend>Votre besoin</legend><div class="picks">{choix}</div></fieldset>
        <div class="cf-grid">
          <p class="cf"><label for="cf-nom">Nom</label><input id="cf-nom" name="name" type="text" autocomplete="name" required maxlength="120"></p>
          <p class="cf"><label for="cf-mail">E-mail</label><input id="cf-mail" name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" required maxlength="200"></p>
          <p class="cf"><label for="cf-tel">Téléphone <small>facultatif</small></label><input id="cf-tel" name="phone" type="tel" autocomplete="tel" maxlength="40"></p>
        </div>
        <p class="cf"><label for="cf-msg">Votre projet</label><textarea id="cf-msg" name="message" rows="5" required minlength="10" maxlength="5000" aria-describedby="cf-msg-aide"></textarea>
          <small class="cf-aide" id="cf-msg-aide">Votre activité, votre ville et ce que vous aimeriez. Quelques lignes suffisent, sans vocabulaire technique.</small></p>
        <div class="cf-send">
          <button class="btn btn--solid" type="submit" data-form-submit>{bouton} {ARROW}</button>
          <p class="cf-rgpd">Vos informations servent uniquement à vous répondre. <a href="{p['root']}confidentialite.html">Confidentialité</a></p>
        </div>{sans_js}
        <p class="cf-status" role="status" aria-live="polite" data-form-status></p>
      </form>'''

def contact(p):
    return f'''
<section class="band on-band contact" id="contact" aria-labelledby="contact-title">
  <div class="wrap">
    <p class="eyebrow mono" style="margin-bottom:24px">Contact</p>
    <h2 class="contact-title wipe" id="contact-title">Parlons de <em>votre&nbsp;projet.</em></h2>
    <div class="contact-grid">
      <p class="contact-intro">Décrivez votre activité en quelques lignes, même sans vocabulaire technique. Nous revenons vers vous avec des questions précises, puis un devis gratuit à prix fixe.</p>
      {formulaire(p)}
      <div class="contact-alt">
        <ul class="contact-facts">
          <li><span>Réponse</span><span>Sous 24&nbsp;h ouvrées</span></li>
          <li><span>Devis</span><span>Gratuit, à prix fixe</span></li>
          <li><span>Où</span><span>À Menton, et à distance partout en France</span></li>
        </ul>
        <p class="contact-or">Vous préférez l’e-mail&#8239;?</p>
        <div class="mailrow">
          <a class="mail-addr" href="{{{{MAIL_PROJET}}}}" data-copy-source>{EMAIL}</a>
          <button class="btn btn--sm" type="button" data-copy="{EMAIL}" aria-controls="copy-status">Copier l’adresse</button>
        </div>
        <p class="copied" id="copy-status" aria-live="polite"></p>
      </div>
    </div>
  </div>
</section>
'''

# ---------- Pied de page -------------------------------------------------------------------------------

def footer(p):
    root = p['root']
    home = root or './'
    ct = lien_contact(p)
    offres = ''.join(f'<li><a href="{root}{h}">{n}</a></li>' for _, n, h, _ in OFFRES)
    return f'''<footer class="ft">
  <div class="wrap">
    <div class="ft-grid">
      <div class="ft-id">
        <a class="logo" href="{home}" translate="no">{MARK}<span>MTX <small>Développement</small></span></a>
        <p>Sites internet, systèmes de fidélité et applications iPhone, iPad et Mac, conçus et codés à Menton pour les commerces et les professionnels de toute la France.</p>
      </div>
      <nav class="ft-col" aria-labelledby="ft-offres"><h2 id="ft-offres">Offres</h2><ul>{offres}<li><a href="{root}sites-internet/#refonte">Refonte de site</a></li></ul></nav>
      <nav class="ft-col" aria-labelledby="ft-studio"><h2 id="ft-studio">Studio</h2><ul><li><a href="{home}#methode">Méthode</a></li><li><a href="{home}#engagements">Engagements</a></li><li><a href="{home}#questions">Questions</a></li><li><a href="{ct}">Contact</a></li></ul></nav>
      <nav class="ft-col" aria-labelledby="ft-infos"><h2 id="ft-infos">Informations</h2><ul><li><a href="{root}assistance/">Assistance des apps</a></li><li><a href="{root}mentions-legales.html">Mentions légales</a></li><li><a href="{root}confidentialite.html">Confidentialité</a></li><li><a href="{{{{MAIL_QUESTION}}}}">{EMAIL}</a></li></ul></nav>
    </div>
    <div class="ft-bottom">
      <span>© 2026 {MARQUE} · Menton, Côte d’Azur</span>
      <button class="push" type="button" data-theme-toggle>Changer de thème</button>
      <a href="#contenu">Haut de page ↑</a>
    </div>
  </div>
</footer>
<p class="sr-only" aria-live="polite" data-live></p>
'''

# ---------- Données structurées ------------------------------------------------------------------------

ADRESSE = {"@type": "PostalAddress", "addressLocality": "Menton", "postalCode": "06500", "addressRegion": "Provence-Alpes-Côte d’Azur", "addressCountry": "FR"}
ZONE = [{"@type": "City", "name": "Menton"}, {"@type": "AdministrativeArea", "name": "Alpes-Maritimes"}, {"@type": "Country", "name": "France"}]
ORG = {"@type": "Organization", "@id": O + "#studio", "name": MARQUE, "url": O, "alternateName": ["MTX Studio", "MTX"],
       "logo": O + "assets/img/apple-touch-icon.png", "image": O + "assets/img/og-accueil.png", "email": EMAIL,
       "description": "MTX Développement, studio indépendant basé à Menton, crée des sites internet, des systèmes de fidélité et des applications iPhone, iPad et Mac pour les commerces et les professionnels.",
       "address": ADRESSE, "areaServed": ZONE, "knowsLanguage": "fr",
       "contactPoint": {"@type": "ContactPoint", "email": EMAIL, "contactType": "sales", "availableLanguage": ["fr"]},
       "knowsAbout": ["Création de sites internet", "Refonte de sites internet", "Référencement local", "Programmes de fidélité", "Cartes de fidélité digitales", "Apple Wallet", "Google Wallet", "Développement d’applications iOS", "Développement d’applications macOS", "Swift", "SwiftUI"],
       "makesOffer": [{"@type": "Offer", "itemOffered": {"@id": O + h + "#service"}} for _, _, h, _ in OFFRES]}
SITE_LD = {"@type": "WebSite", "@id": O + "#site", "url": O, "name": MARQUE, "inLanguage": "fr-FR", "publisher": {"@id": O + "#studio"}, "alternateName": ["MTX Studio", "mtx-developpement.fr"]}

def offre_ld(nom, cle, unite=None):
    # Prix de départ : minPrice, et non price, puisque le devis fixe le prix exact.
    spec = {"@type": "UnitPriceSpecification" if unite else "PriceSpecification", "minPrice": PRIX[cle], "priceCurrency": "EUR",
            "valueAddedTaxIncluded": TAXE != 'HT'}
    if unite: spec["unitText"] = unite
    return {"@type": "Offer", "name": nom, "priceSpecification": spec, "seller": {"@id": O + "#studio"}}

def service(path, name, desc, kind, offres=()):
    ld = {"@type": "Service", "@id": O + path + "#service", "name": name, "serviceType": kind, "description": desc,
          "provider": {"@id": O + "#studio"}, "areaServed": ZONE, "url": O + path}
    if offres: ld["offers"] = [offre_ld(*o) for o in offres]
    return ld

def txt(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = html.unescape(s)
    return re.sub(r'[  ]', ' ', s).strip()

def faq_ld(body, url):
    faq = [{"@type": "Question", "name": txt(q), "acceptedAnswer": {"@type": "Answer", "text": txt(a)}}
           for q, a in re.findall(r'<summary><h3>(.*?)</h3>.*?</summary>\s*<div class="faq-a">(.*?)</div>', body, re.S)]
    return {"@type": "FAQPage", "@id": url + "#questions", "mainEntity": faq} if faq else None

def breadcrumbs(p):
    items = [{"@type": "ListItem", "position": 1, "name": MARQUE, "item": O}]
    for i, (n, path) in enumerate(p.get('crumbs', []), start=2):
        items.append({"@type": "ListItem", "position": i, "name": n, "item": O + path})
    return {"@type": "BreadcrumbList", "itemListElement": items}

# ---------- Feuilles, scripts et en-tête HTML ------------------------------------------------------------
# Chaque fichier est appelé avec une empreinte de son contenu (?v=…) : quand il change, l’adresse change.

def empreinte(chemin):
    return hashlib.sha1(open(chemin, 'rb').read()).hexdigest()[:10]

def versionne(dossier, nom):
    nom = nom.split('?')[0]
    return f'{nom}?v={empreinte(os.path.join(ASSETS, dossier, nom))}'

# GitHub Pages n’envoie pas d’en-têtes personnalisés : la politique de sécurité (CSP) passe par une balise meta,
# et le seul script intégré (le thème, posé avant l’affichage) est autorisé par son empreinte.
THEME_JS = "(function(d){try{var t=localStorage.getItem('mtx-theme');if(t==='dark'||t==='light')d.dataset.theme=t}catch(e){}d.classList.add('js')})(document.documentElement)"
SPEC_JS = '{"prefetch":[{"where":{"href_matches":["/sites-internet/","/fidelite/","/applications/","/"]},"eagerness":"moderate"}]}'
# Le formulaire n’ouvre que l’adresse de Web3Forms, et seulement quand la clé est renseignée.
FORM_ORIGINE = ' https://api.web3forms.com' if FORM_ACTIF else ''
def sha(js): return "'sha256-" + base64.b64encode(hashlib.sha256(js.encode('utf8')).digest()).decode() + "'"
CSP = ("default-src 'self'; script-src 'self' " + sha(THEME_JS) + " " + sha(SPEC_JS) + "; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'" + FORM_ORIGINE + "; frame-src 'none'; object-src 'none'; "
       "base-uri 'self'; form-action 'self'" + FORM_ORIGINE + "; upgrade-insecure-requests")

def head(p, ld):
    base = p['base']
    url = O + p['path']
    og = O + 'assets/img/' + p.get('og', 'og-accueil.png')
    robots = 'noindex, nofollow' if (APERCU or p.get('noindex')) else 'index, follow, max-image-preview:large, max-snippet:-1'
    canon = '' if p.get('noindex') else f'<link rel="canonical" href="{url}">\n'
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{p['title']}</title>
<meta name="description" content="{p['desc']}">
<meta name="author" content="{MARQUE}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="robots" content="{robots}">
{canon}<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="{MARQUE}">
<meta property="og:title" content="{p['title']}">
<meta property="og:description" content="{p['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{p.get('og_alt', MARQUE + ' : sites internet, fidélité et applications')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{p['title']}">
<meta name="twitter:description" content="{p['desc']}">
<meta name="twitter:image" content="{og}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#F1F2F4" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0C0E12" media="(prefers-color-scheme: dark)">
<link rel="icon" href="{base}assets/img/mtx-icone.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{base}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{base}site.webmanifest">
<script>{THEME_JS}</script>
<link rel="preload" as="font" type="font/woff2" href="{base}assets/fonts/bricolage-latin.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="{base}assets/fonts/geist-latin.woff2" crossorigin>
<link rel="stylesheet" href="{base}assets/css/{versionne("css", "vitrine.css")}">
<script src="{base}assets/js/{versionne("js", "vitrine.js")}" defer></script>
<script type="speculationrules">{SPEC_JS}</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
</head>
<body>
{SPRITE}<a class="skip" href="#contenu">Aller au contenu</a>
<div class="progress" aria-hidden="true"><span id="progress"></span></div>
'''

def vers_formulaire(p, besoin=None, message=None, metier=None):
    attrs = f'href="{lien_demande(p)}"'
    if besoin: attrs += f' data-besoin="{besoin}"'
    if metier: attrs += f' data-metier="{html.escape(metier)}"'
    if message: attrs += f' data-message="{html.escape(message)}"'
    return attrs

def finish(out, p):
    out = prix(out)
    # Boutons d’action (« Demander un devis », métiers…) : vers le formulaire, besoin présélectionné.
    # Un même jeton placé ailleurs qu’en lien (rare) garde son e-mail préparé.
    out = re.sub(r'href="\{\{(MAIL_[A-Z]+)\}\}"', lambda m: vers_formulaire(p, *VERS_FORMULAIRE[m.group(1)]) if m.group(1) in VERS_FORMULAIRE else m.group(0), out)
    out = re.sub(r'href="\{\{METIER:([^}]+)\}\}"', lambda m: vers_formulaire(p, metier=m.group(1)), out)
    for k, v in MAILS.items(): out = out.replace('{{' + k + '}}', v)
    out = out.replace('{{ROOT}}', p['root']).replace('{{BASE}}', p['base']).replace('{{EMAIL}}', EMAIL).replace('{{ARROW}}', ARROW)
    left = re.findall(r'\{\{[A-Z_:]+[^}]*\}\}', out)
    assert not left, (p['out'], left)
    return out

def build(p, body=None):
    p['root'], p['base'] = roots(p)
    if body is None:
        body = open(os.path.join(HERE, 'pages', p['body']), encoding='utf8').read()
    body = selon_formulaire(prix(developper(body)))   # les prix avant la FAQ en données structurées, qui les cite
    url = O + p['path']
    graph = []
    if p.get('accueil'): graph += [ORG, SITE_LD]
    if p.get('crumbs'): graph.append(breadcrumbs(p))
    graph.append({"@type": "WebPage", "@id": url + "#page", "url": url, "name": p['title'], "inLanguage": "fr-FR",
                  "isPartOf": {"@id": O + "#site"}, "description": p['desc'],
                  "primaryImageOfPage": O + 'assets/img/' + p.get('og', 'og-accueil.png'),
                  **({"about": {"@id": p['about']}} if p.get('about') else {})})
    if p.get('service'): graph.append(service(p['path'], *p['service'], offres=p.get('offres', ())))
    f = faq_ld(body, url)
    if f: graph.append(f)
    ld = {"@context": "https://schema.org", "@graph": graph}
    main_cls = f' class="{p["main"]}"' if p.get('main') else ''
    out = (head(p, ld) + header(p) + f'\n<main id="contenu"{main_cls}>\n' + body + (contact(p) if p.get('contact', True) else '')
           + '</main>\n\n' + footer(p) + '</body>\n</html>\n')
    out = finish(out, p)
    # pictogrammes des appareils (iPhone, Safari, Mac, cartes) : seulement sur les pages qui les dessinent
    if re.search(r'href="#(?:ios|i|sf|m|st)-|data-card', out):
        out = out.replace(SPRITE, SPRITE + '<svg class="sprite" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">' + SYMBOLES + '</svg>\n', 1)
    dest = os.path.join(SITE, 'apercu' if APERCU else '', p['out'])
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(out)
    print(f"{('apercu/' if APERCU else '') + p['out']:40s} {len(out)//1024:4d} Ko  FAQ:{len(f['mainEntity']) if f else 0}")

# ---------- Pages ------------------------------------------------------------------------------------------

PAGES = [
    dict(out='index.html', path='', body='accueil.html', accueil=True, og='og-accueil.png',
         title='Création de sites internet et d’apps à Menton · MTX Développement',
         desc='Sites internet, cartes de fidélité digitales et apps iPhone et Mac pour commerces et professionnels, à Menton et partout en France. Devis gratuit sous 24 h.'),
    dict(out='sites-internet/index.html', path='sites-internet/', body='sites.html', offre='sites', og='og-sites-internet.png',
         title='Création de site internet à Menton · MTX Développement',
         desc='Création et refonte de sites vitrines, de réservation et de boutiques en ligne, codés sur mesure à Menton. Devis gratuit sous 24 h, en ligne en 1 à 2 semaines.',
         crumbs=[('Sites internet', 'sites-internet/')],
         service=('Création et refonte de sites internet', 'Sites vitrines, sites avec réservation et boutiques en ligne, conçus et codés sur mesure, rapides sur téléphone et bien référencés.', 'Création de site internet'),
         offres=[('Site d’une page', 'site-page'), ('Site vitrine', 'site-vitrine'), ('Site avec réservation ou commande', 'site-reservation'), ('Boutique en ligne', 'boutique')]),
    dict(out='fidelite/index.html', path='fidelite/', body='fidelite.html', offre='fidelite', og='og-fidelite.png',
         title='Carte de fidélité digitale pour commerces · MTX Développement',
         desc='Carte de fidélité digitale pour votre commerce, dans Apple Wallet et Google Wallet, sans app à télécharger : tampons ou points, validation en caisse, relances.',
         crumbs=[('Fidélité', 'fidelite/')],
         service=('Systèmes de fidélité pour commerces', 'Cartes de fidélité digitales pour Apple Wallet et Google Wallet, tampons ou points, validation en caisse et tableau de bord, intégrables au site ou à l’app.', 'Programme de fidélité'),
         offres=[('Mise en place de la carte de fidélité', 'fidelite-installation'), ('Fonctionnement de la carte de fidélité', 'fidelite-mois', 'par mois')]),
    dict(out='applications/index.html', path='applications/', body='applications.html', offre='apps', og='og-applications.png',
         title='Développeur d’apps iPhone, iPad et Mac · MTX Développement',
         desc='Apps natives iPhone, iPad et Mac en Swift et SwiftUI, pour vos clients ou votre équipe : de la maquette interactive à la publication sur l’App Store.',
         crumbs=[('Applications', 'applications/')],
         service=('Développement d’applications iPhone, iPad et Mac', 'Applications natives en Swift et SwiftUI pour iPhone, iPad, Mac et Apple Watch, de la maquette interactive à la publication sur l’App Store.', 'Développement d’applications mobiles'),
         offres=[('Application iPhone, iPad ou Mac', 'app')]),
    dict(out='mentions-legales.html', path='mentions-legales.html', body='mentions-legales.html', main='text-page', contact=False,
         title='Mentions légales · MTX Développement',
         desc='Mentions légales du site mtx-developpement.fr : éditeur, directeur de la publication, hébergeur et propriété intellectuelle.',
         crumbs=[('Mentions légales', 'mentions-legales.html')]),
    dict(out='confidentialite.html', path='confidentialite.html', body='confidentialite.html', main='text-page', contact=False,
         title='Confidentialité · MTX Développement',
         desc='Ce que le site mtx-developpement.fr collecte, ce que deviennent vos messages et comment exercer vos droits sur vos données.',
         crumbs=[('Confidentialité', 'confidentialite.html')]),
    dict(out='404.html', path='404.html', body='404.html', main='text-page', contact=False, noindex=True, absolu=True,
         title='Page introuvable · MTX Développement',
         desc='Cette adresse n’existe pas ou plus sur mtx-developpement.fr. Repartez de l’accueil ou de l’une des trois offres du studio.'),
]

# Anciennes adresses : la page reste, et renvoie au bon endroit (GitHub Pages ne fait pas de redirection serveur).
REDIRECTIONS = [
    ('sites-internet/tarifs/index.html', 'sites-internet/#creations', 'Les tarifs sont présentés avec chaque type de site'),
    ('sites-internet/refonte/index.html', 'sites-internet/#refonte', 'La refonte est désormais présentée sur la page Sites internet'),
    ('intelligence-artificielle/index.html', 'applications/#ia', 'L’intelligence artificielle est désormais présentée avec les applications'),
    ('realisations.html', '', 'Cette page a rejoint l’accueil'),
    ('formules.html', 'sites-internet/', 'Les formules ont rejoint la page Sites internet'),
    ('contact.html', '#contact', 'Cette page a rejoint l’accueil'),
    ('services.html', '', 'Cette page a rejoint l’accueil'),
    ('studio.html', '#engagements', 'Cette page a rejoint l’accueil'),
]

def redirection(out, cible, phrase):
    rel = ('../' * out.count('/')) + cible
    if not rel or rel.startswith('#'): rel = './' + rel
    s = f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{MARQUE}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{O}{cible}">
<meta http-equiv="refresh" content="0; url={rel}">
</head>
<body>
<p>{phrase}&#8239;: <a href="{rel}">continuer vers {MARQUE}</a>.</p>
</body>
</html>
'''
    dest = os.path.join(SITE, 'apercu' if APERCU else '', out)
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(s)
    print(f"{out:40s} → /{cible}")

if __name__ == '__main__':
    for p in PAGES: build(p)
    for r in REDIRECTIONS: redirection(*r)
