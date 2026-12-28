# Pages du site et données partagées (réalisations, objets des premiers écrans) pour gen.py.
# Dans les gabarits, {{ROOT}} mène à la racine du site du studio et {{BASE}} à la racine du dépôt
# (images, sites des réalisations) : les deux sont identiques, sauf dans l’aperçu (/apercu/).
import re, os, html as H

O = 'https://mtx-developpement.fr/'
HERE = os.path.dirname(os.path.abspath(__file__))
POLE_NOMS = {'web': 'Web', 'app': 'App', 'ia': 'IA'}

# dossier, image, nom, catégorie, phrase, technologies, pôles, appel
WORKS = {
    'foulee': ('gorun', 'GoRun', 'App iPhone et Apple Watch · Course à pied', 'GoRun, l’app de course à pied qui vous fait courir contre votre record.', 'SwiftUI, HealthKit, watchOS, Live Activities', ['app'], 'Essayer la démo'),
    'space': ('space', 'Space', 'Jeu iPhone · Arcade à un doigt', 'Space, le jeu d’arcade à un doigt où chaque tap envoie la bille d’une orbite à l’autre.', 'SwiftUI, SpriteKit, AVFoundation', ['app'], 'Jouer dans la page'),
    'viewer': ('viewer', 'MTX Viewer', 'App iPhone et iPad · Développement web', 'MTX Viewer vérifie qu’un site web s’affiche bien partout, depuis un iPhone.', 'SwiftUI, WebKit', ['app', 'web'], 'Essayer la démo'),
    'volta': ('volta', 'Volta', 'Logiciel Mac sur mesure · Gestion de stock', 'Volta tient le stock, les devis et le budget d’un service électricité, sur un Mac.', 'SwiftUI, Swift Charts, SQLite (GRDB)', ['app'], 'Visiter l’app'),
    'triade': ('triade', 'Triade', 'App iPhone et iPad · Bureautique', 'Triade réunit texte, tableur et présentation dans une seule app, même sans Internet.', 'SwiftUI, UIKit, Foundation Models, App Intents', ['app', 'ia'], 'Essayer la démo'),
    'knowledge-ai': ('knowledge-ai', 'Knowledge AI', 'Application web · IA locale', 'Knowledge AI répond avec une IA qui tourne sur le Mac, et cite chacune de ses sources.', 'Python, FastAPI, Next.js, Ollama, SQLite', ['web', 'ia'], 'Suivre une recherche'),
    'steno': ('steno', 'Sténo', 'App iPhone et iPad · Prise de notes', 'Sténo transforme vos mémos vocaux en notes claires et en tâches à faire.', 'SwiftUI, Foundation Models, SpeechAnalyzer, App Intents, WidgetKit', ['app', 'ia'], 'Essayer la démo'),
    'mue': ('mue', 'Mue', 'Utilitaire Mac · Conversion de fichiers', 'Mue convertit, retouche et range vos fichiers d’un seul geste, sans quitter le Mac.', 'Swift, SwiftUI, AppKit, AVFoundation, PDFKit', ['app'], 'Essayer le geste'),
    'kompagnion': ('kompagnion', 'Kompagnion', 'App iPhone · Gestion d’entreprise', 'Kompagnion réunit clients, projets, demandes et factures dans votre iPhone.', 'SwiftUI, SwiftData, PDFKit, Liquid Glass', ['app'], 'Essayer la démo'),
    'startup3d': ('startup3d', 'Startup3D', 'Application web · 3D temps réel', 'Startup3D met l’entreprise en volume&#8239;: on la gère en traversant son agence.', 'React, TypeScript, Three.js, React Three Fiber', ['web', 'ia'], 'Entrer dans l’agence'),
}
ORDRE = ['foulee', 'space', 'viewer', 'volta', 'triade', 'knowledge-ai', 'steno', 'mue', 'kompagnion', 'startup3d']
IMG = '{{BASE}}assets/img/realisations/'
REA = '{{BASE}}realisations/'

def pic(img, theme, sizes, mobile=True, lazy=True, alt=''):
    b = f'{IMG}site-{img}-{theme}'
    m = f'{IMG}mobile-{img}-{theme}'
    lz = ' loading="lazy"' if lazy else ''
    mob = (f'<source media="(max-width: 639px)" type="image/avif" srcset="{m}.avif">'
           f'<source media="(max-width: 639px)" type="image/webp" srcset="{m}.webp">') if mobile else ''
    return (f'<picture class="work-shot work-shot-{theme}">{mob}'
            f'<source type="image/avif" srcset="{b}-720.avif 720w, {b}.avif 1440w, {b}-2160.avif 2160w" sizes="{sizes}">'
            f'<img src="{b}-720.webp" srcset="{b}-720.webp 720w, {b}.webp 1440w" sizes="{sizes}" width="1440" height="900" alt="{alt}"{lz} decoding="async"></picture>')

def work_index(key, i):
    img, nom, cat, phrase, tech, poles, cta = WORKS[key]
    return (f'          <li id="r-{key}"><a class="ix-row" href="{REA}{key}/" data-key="{key}">'
            f'<img class="ix-icon" src="{IMG}icone-{img}.webp" width="160" height="160" alt="" loading="lazy" decoding="async">'
            f'<span class="ix-txt"><span class="ix-name">{nom}</span><span class="ix-cat">{cat}</span></span>'
            f'<span class="ix-go" aria-hidden="true">{cta}</span></a></li>')

def work_preview(key, i):
    img, nom, cat, phrase, tech, poles, cta = WORKS[key]
    sizes = '(min-width: 1440px) 660px, 46vw'
    return (f'          <figure class="ix-p{" is-on" if i == 0 else ""}" data-key="{key}"><div class="ix-frame">{pic(img, "clair", sizes, mobile=False)}{pic(img, "sombre", sizes, mobile=False)}</div>'
            f'<figcaption><span>{phrase}</span><span class="mono">{tech}</span></figcaption></figure>')

def work_fig(key, i, idp='w-', sizes='(min-width: 1440px) 640px, (min-width: 640px) 46vw, 92vw'):
    img, nom, cat, phrase, tech, poles, cta = WORKS[key]
    return f'''<li class="fig" id="{idp}{key}">
  <a href="{REA}{key}/" aria-describedby="{idp}{key}-d">
    <div class="fig-media">{pic(img, 'clair', sizes, alt=f'Aperçu du site de {nom}, en thème clair')}{pic(img, 'sombre', sizes, alt=f'Aperçu du site de {nom}, en thème sombre')}</div>
    <div class="fig-cap"><img class="fig-icon" src="{IMG}icone-{img}.webp" width="160" height="160" alt="" loading="lazy" decoding="async"><h3 class="fig-name">{nom}</h3><span class="fig-cat">{cat}</span><span class="fig-go">{cta}</span><p class="fig-text" id="{idp}{key}-d">{phrase}</p><p class="fig-tech">{tech}</p></div>
  </a>
</li>'''

def works(keys, fn, **kw):
    return '\n'.join(fn(k, i, **kw) for i, k in enumerate(keys))

# ---------- Données structurées ------------------------------------------------

ADRESSE = {"@type": "PostalAddress", "addressLocality": "Menton", "postalCode": "06500", "addressRegion": "Provence-Alpes-Côte d’Azur", "addressCountry": "FR"}
ZONE = [{"@type": "City", "name": "Menton"}, {"@type": "AdministrativeArea", "name": "Alpes-Maritimes"}, {"@type": "Country", "name": "France"}]

ORG = {"@type": "Organization", "@id": O + "#studio", "name": "MTX Studio", "url": O,
       "logo": O + "assets/img/apple-touch-icon.png", "image": O + "assets/img/og-mtx-studio.png", "email": "mtxdeveloppement@gmail.com",
       "description": "MTX Studio, studio indépendant basé à Menton, conçoit des sites internet, des applications (iPhone, iPad, Apple Watch, Mac, web) et des solutions d’intelligence artificielle pour les entreprises.",
       "alternateName": ["MTX Développement", "MTX"], "address": ADRESSE, "areaServed": ZONE, "knowsLanguage": "fr",
       "contactPoint": {"@type": "ContactPoint", "email": "mtxdeveloppement@gmail.com", "contactType": "sales", "availableLanguage": ["fr"]},
       "knowsAbout": ["Création de sites internet", "Refonte de sites internet", "Référencement naturel", "Développement d’applications iOS", "Développement d’applications macOS", "Swift", "SwiftUI", "Applications web", "TypeScript", "React", "Python", "Intelligence artificielle", "IA locale", "Assistants documentaires", "Automatisation"],
       "makesOffer": [
           {"@type": "Offer", "itemOffered": {"@id": O + "sites-internet/#service"}},
           {"@type": "Offer", "itemOffered": {"@id": O + "applications/#service"}},
           {"@type": "Offer", "itemOffered": {"@id": O + "intelligence-artificielle/#service"}}]}
SITE_LD = {"@type": "WebSite", "@id": O + "#site", "url": O, "name": "MTX Studio", "inLanguage": "fr-FR", "publisher": {"@id": O + "#studio"}, "alternateName": ["MTX Développement", "mtx-developpement.fr"]}
ITEMS = {"@type": "ItemList", "@id": O + "#realisations", "name": "Réalisations de MTX Studio", "numberOfItems": len(ORDRE),
         "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": WORKS[k][1], "description": H.unescape(WORKS[k][3]).replace(' ', ' '), "url": O + f"realisations/{k}/"} for i, k in enumerate(ORDRE)]}

def service(path, nom, stype, desc, audience, catalog=None):
    s = {"@type": "Service", "@id": O + path + "#service", "name": nom, "serviceType": stype, "url": O + path, "description": desc,
         "provider": {"@id": O + "#studio"}, "areaServed": ZONE, "availableLanguage": "fr",
         "audience": {"@type": "BusinessAudience", "audienceType": audience}}
    if catalog: s["hasOfferCatalog"] = catalog
    return s

def web_catalog(body):
    def t(s): return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', '', s))).replace(' ', ' ').strip()
    offers = []
    for m in re.finditer(r'data-plan="(\w+)" data-nom="([^"]+)".*?<p class="p-plan-for">(.*?)</p>', body, re.S):
        key, nom, d = m.groups()
        offers.append({"@type": "Offer", "name": nom, "description": t(d), "url": O + "sites-internet/tarifs/#formules"})
    return {"@type": "OfferCatalog", "name": "Formules de sites internet", "itemListElement": offers}

WEB_SERVICE_DESC = "Sites vitrines, sites sur mesure et boutiques en ligne pour les entreprises de toutes tailles et de tous secteurs, créés de zéro ou refaits à partir d’un site existant : design sur mesure, rapides, adaptés au mobile et optimisés pour Google."
WEB_AUDIENCE = 'Entreprises, indépendants, commerces, PME, startups et associations'
WEB = dict(pole='web', og='og-sites-internet.png', about=O + 'sites-internet/#service')

# ---------- Objets des premiers écrans -------------------------------------------

# Vitrine du pôle Sites internet : de vrais sites du studio, dans le navigateur et le téléphone.
SHOW = ['volta', 'startup3d', 'knowledge-ai', 'steno', 'kompagnion']

def show_browser():
    out = []
    sizes = '(min-width: 1440px) 960px, (min-width: 640px) 80vw, 86vw'
    for i, k in enumerate(SHOW):
        img, nom = WORKS[k][0], WORKS[k][1]
        b = f'{IMG}site-{img}'
        def p(theme, eager):
            att = ' fetchpriority="high"' if eager else ' loading="lazy"'
            return (f'<picture class="work-shot work-shot-{theme}"><source type="image/avif" srcset="{b}-{theme}-720.avif 720w, {b}-{theme}.avif 1440w" sizes="{sizes}">'
                    f'<img src="{b}-{theme}-720.webp" srcset="{b}-{theme}-720.webp 720w, {b}-{theme}.webp 1440w" sizes="{sizes}" width="1440" height="900" alt="Page d’accueil du site de {nom}, sur ordinateur"{att} decoding="async"></picture>')
        out.append(f'<div class="p-slide" data-slide-key="{k}"{"" if i == 0 else " hidden"}>{p("clair", i == 0)}{p("sombre", False)}</div>')
    return '\n'.join(out)

def show_phone():
    out = []
    for i, k in enumerate(SHOW):
        img = WORKS[k][0]
        m = f'{IMG}mobile-{img}'
        pics = ''.join(f'<picture class="work-shot work-shot-{t}"><source type="image/avif" srcset="{m}-{t}.avif"><img src="{m}-{t}.webp" width="780" height="1688" alt="" loading="lazy" decoding="async"></picture>' for t in ('clair', 'sombre'))
        out.append(f'<div class="p-slide" data-slide-key="{k}"{"" if i == 0 else " hidden"}>{pics}</div>')
    return '\n'.join(out)

def show_tabs():
    out = []
    for i, k in enumerate(SHOW):
        img, nom = WORKS[k][0], WORKS[k][1]
        out.append(f'<button class="p-tab" type="button" role="tab" id="tab-{k}" aria-selected="{"true" if i == 0 else "false"}" tabindex="{0 if i == 0 else -1}" aria-controls="vitrine" data-slide="{k}" data-nom="{nom}" data-url="mtx-developpement.fr/realisations/{k}/" data-href="{REA}{k}/"><img src="{IMG}icone-{img}.webp" width="160" height="160" alt="" decoding="async">{nom}</button>')
    return '\n'.join(out)

# Scène iPhone et Apple Watch de l’accueil, reprise telle quelle de l’ancien accueil (novembre 2026).
_src = open(os.path.join(HERE, 'ancien-index.html'), encoding='utf8').read()
SCENE = _src[_src.index('  <!-- Scène : l’écran d’accueil du studio'):_src.index('  <div class="sheet">')]
SCENE = SCENE.replace('<!-- Scène : l’écran d’accueil du studio (maquette interactive, fixe derrière la page) -->',
                      '<!-- Scène : l’écran d’accueil du studio (maquette interactive en HTML) -->')
SCENE = SCENE.replace('<div class="scene" data-scene ', '<div class="scene" data-scene data-racine="{{BASE}}" ')
SCENE = SCENE.replace('src="assets/', 'src="{{BASE}}assets/').replace('href="realisations/', 'href="{{BASE}}realisations/')
SCENE = re.sub(r'href="mailto:[^"]*"', 'href="{{MAIL_PROJET}}"', SCENE)
SCENE = SCENE.replace('data-watch aria-label="Apple Watch : ouvrir GoRun">', 'data-watch><span class="sr-only">Apple Watch&#8239;: ouvrir GoRun</span>')
SCENE = SCENE.replace('<b class="wf-time" data-clock>9:41</b>', '<b class="wf-time" data-clock>9:41</b>')
assert 'Apple Watch&#8239;: ouvrir GoRun' in SCENE and 'data-racine' in SCENE and 'src="assets/' not in SCENE

# Montre de l’étagère (pôle Applications) : le même cadran de course que la scène, sans démonstration.
_w = SCENE[SCENE.index('<a class="watch"'):SCENE.index('</a>', SCENE.index('<a class="watch"')) + 4]
WATCH_FACE = _w[_w.index('<span class="watch-band"'):_w.rindex('</a>')]

# ---------- Les pages ---------------------------------------------------------------

def page(**kw):
    kw.setdefault('js', ['studio.js', 'contact.js'])
    return kw

PAGES = [
    page(out='index.html', path='', body='accueil.html', js=['studio.js', 'scene.js', 'contact.js'], hub=True,
         title='MTX Studio, Menton · Sites internet, apps et IA sur mesure',
         desc='Studio à Menton : sites internet, applications iPhone, Mac et web et outils d’IA sur mesure, codés sans sous-traitance. Prix fixe, devis gratuit sous 24 h.',
         about=O + '#studio', ld=[ORG, SITE_LD, ITEMS],
         tokens={'SCENE': SCENE, 'WORKS_HUB': works(ORDRE, work_index), 'WORKS_PREVIEW': works(ORDRE, work_preview)}),

    page(out='sites-internet/index.html', path='sites-internet/', body='web.html', js=['studio.js', 'pole.js', 'contact.js'], pole_home=True, **WEB,
         title='Création de site internet et site vitrine à Menton · MTX Studio',
         desc='Création de site vitrine, sur mesure ou boutique à Menton, sur la Côte d’Azur et partout en France : rapide, pensé pour Google. Devis gratuit sous 24 h.',
         og_alt='MTX Studio, création de sites internet pour les entreprises',
         crumbs=[('Sites internet', 'sites-internet/')], chemin=[('sites-internet', 'sites-internet/')],
         rubriques=[('pour-qui', 'Pour qui'), ('creation', 'Création ou refonte'), ('inclus', 'Compris'), ('tarifs', 'Formules'), ('realisations', 'Réalisations'), ('methode', 'Méthode'), ('questions', 'Questions')],
         cta=('Devis gratuit', 'sites-internet/tarifs/#devis'),
         ld=[lambda b: service('sites-internet/', 'Création et refonte de sites internet pour entreprises', 'Création de site internet', WEB_SERVICE_DESC, WEB_AUDIENCE)],
         tokens={'WORKS_WEB': works(['volta', 'startup3d', 'knowledge-ai', 'steno', 'kompagnion', 'mue'], work_fig, idp='w-'),
                 'SHOW_BROWSER': show_browser(), 'SHOW_PHONE': show_phone(), 'SHOW_TABS': show_tabs()}),

    page(out='sites-internet/tarifs/index.html', path='sites-internet/tarifs/', body='web-tarifs.html', js=['studio.js', 'pole.js', 'contact.js'], **WEB,
         title='Formules de site vitrine, sur mesure ou boutique · MTX Studio',
         desc='Site d’une page, vitrine, sur mesure ou boutique : ce que comprend chaque formule, les frais annexes, et une demande de devis gratuite, chiffrée sous 24 h.',
         og_alt='Formules de création de site internet, MTX Studio',
         crumbs=[('Sites internet', 'sites-internet/'), ('Tarifs', 'sites-internet/tarifs/')], chemin=[('sites-internet', 'sites-internet/'), ('tarifs', 'sites-internet/tarifs/')],
         rubriques=[('formules', 'Formules'), ('options', 'Options'), ('annexes', 'Frais annexes'), ('maintenance', 'Maintenance'), ('paiement', 'Paiement'), ('devis', 'Demande de devis'), ('questions', 'Questions')],
         cta=('Préparer ma demande', '#devis'),
         ld=[lambda b: service('sites-internet/', 'Création et refonte de sites internet pour entreprises', 'Création de site internet', WEB_SERVICE_DESC, WEB_AUDIENCE, web_catalog(b))]),

    page(out='sites-internet/refonte/index.html', path='sites-internet/refonte/', body='web-refonte.html', js=['studio.js', 'pole.js', 'contact.js'],
         pole='web', og='og-sites-internet.png', about=O + 'sites-internet/refonte/#service',
         title='Refonte de site internet sans perdre son SEO · MTX Studio',
         desc='Refonte de site internet sans perdre votre référencement : audit gratuit, redirections, site plus rapide et adapté au mobile. Devis gratuit sous 24 h.',
         og_alt='Refonte de site internet, MTX Studio',
         crumbs=[('Sites internet', 'sites-internet/'), ('Refonte', 'sites-internet/refonte/')], chemin=[('sites-internet', 'sites-internet/'), ('refonte', 'sites-internet/refonte/')],
         rubriques=[('signes', 'Quand refaire'), ('audit', 'Audit gratuit'), ('conserve', 'Sans rien perdre'), ('methode', 'Déroulé'), ('prix', 'Prix'), ('questions', 'Questions')],
         cta=('Audit gratuit', '{{MAIL_AUDIT}}'),
         ld=[service('sites-internet/refonte/', 'Refonte de site internet', 'Refonte de site internet', 'Refonte complète d’un site existant : audit gratuit, reprise des contenus, nouveau design, performances, plan de redirections pour conserver le référencement, suivi après la bascule.', 'Entreprises qui ont déjà un site')]),

    page(out='applications/index.html', path='applications/', body='apps.html', js=['studio.js', 'pole.js', 'contact.js'], pole='app', pole_home=True,
         og='og-applications.png', og_alt='MTX Studio, création d’applications iPhone, Mac et web', about=O + 'applications/#service',
         title='Applications iPhone, Mac et logiciels sur mesure · MTX Studio',
         desc='Création d’applications iPhone, iPad, Apple Watch et Mac, de logiciels métier sur mesure et d’applications web, jusqu’à l’App Store. Devis gratuit.',
         crumbs=[('Applications', 'applications/')], chemin=[('applications', 'applications/')],
         rubriques=[('creations', 'Ce que nous créons'), ('realisations', 'Réalisations'), ('methode', 'Méthode'), ('budget', 'Devis'), ('questions', 'Questions')],
         cta=('Parler de mon app', '{{MAIL_APP}}'),
         ld=[service('applications/', 'Création d’applications iPhone, iPad, Apple Watch, Mac et web', 'Développement d’applications', 'Conception et développement d’apps natives en Swift et SwiftUI pour iPhone, iPad, Apple Watch et Mac, de logiciels métier et d’applications web, du cadrage à la publication sur l’App Store.', 'Entreprises, startups et indépendants')],
         tokens={'WORKS_APP': works(['foulee', 'space', 'viewer', 'volta', 'triade', 'steno', 'mue', 'kompagnion'], work_fig, idp='a-'), 'WATCH_FACE': WATCH_FACE}),

    page(out='intelligence-artificielle/index.html', path='intelligence-artificielle/', body='ia.html', js=['studio.js', 'pole.js', 'contact.js'], pole='ia', pole_home=True,
         og='og-ia.png', og_alt='MTX Studio, intelligence artificielle pour les entreprises', about=O + 'intelligence-artificielle/#service',
         title='IA pour entreprise : assistants et automatisations · MTX Studio',
         desc='Intelligence artificielle pour entreprise : assistant qui répond à partir de vos documents et cite ses sources, automatisations, IA locale. Devis gratuit.',
         crumbs=[('Intelligence artificielle', 'intelligence-artificielle/')], chemin=[('intelligence-artificielle', 'intelligence-artificielle/')],
         rubriques=[('usages', 'Cas d’usage'), ('donnees', 'Vos données'), ('realisations', 'Réalisations'), ('methode', 'Méthode'), ('budget', 'Devis'), ('questions', 'Questions')],
         cta=('Parler de mon projet', '{{MAIL_IA}}'),
         ld=[service('intelligence-artificielle/', 'Solutions d’intelligence artificielle pour les entreprises', 'Intégration d’intelligence artificielle', 'Assistants qui répondent à partir de vos documents en citant leurs sources, automatisation de tâches répétitives, IA intégrée à un site, une app ou un logiciel, et IA locale quand les données doivent rester dans l’entreprise.', 'Entreprises, PME et indépendants')],
         tokens={'WORKS_IA': works(['knowledge-ai', 'steno', 'triade', 'startup3d'], work_fig, idp='i-')}),

    page(out='mentions-legales.html', path='mentions-legales.html', body='mentions-legales.html', main='text-page',
         title='Mentions légales · MTX Studio',
         desc='Mentions légales de MTX Studio : éditeur, directeur de la publication, hébergeur et propriété intellectuelle.',
         crumbs=[('Mentions légales', 'mentions-legales.html')]),

    page(out='confidentialite.html', path='confidentialite.html', body='confidentialite.html', main='text-page',
         title='Confidentialité · MTX Studio',
         desc='Ce que fait MTX Studio des messages reçus, ce que le site ne collecte pas, et comment exercer vos droits.',
         crumbs=[('Confidentialité', 'confidentialite.html')]),

    page(out='404.html', path='404.html', body='404.html', main='text-page', absolu=True, noindex=True,
         title='Page introuvable · MTX Studio',
         desc='Cette page n’existe pas ou a changé d’adresse. Retrouvez les réalisations de MTX Studio et le contact du studio depuis l’accueil.'),
]
