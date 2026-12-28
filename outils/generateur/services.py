# Pages de service (version 5.6, décembre 2026) : une page par expertise, chacune pensée pour une intention de
# recherche (création de site, app iPhone, app Mac, app web, IA, carte de fidélité). Construites par construire.py.
#
# - Le corps propre à chaque page est dans pages/services/<slug>.html (sections au milieu de la page).
# - Ce module ajoute autour : l'en-tête de la page (fil d'Ariane, titre, accroche, boutons), la méthode, les liens
#   vers les autres expertises, l'appel final, et les données structurées (WebPage, Service, BreadcrumbList,
#   FAQPage tirée des questions réellement affichées dans la page).
# - Jetons utilisables dans un corps : {{ROOT}}, {{HOME}}, {{DEVIS}} (e-mail de demande de devis prérempli),
#   {{TRAVAUX:cle,cle}} (cartes de réalisations, données dans TRAVAUX ci-dessous).
#
# Règle : rien d'inventé. Les faits cités (garanties, délais de réponse, réalisations) sont ceux de l'accueil.
import html as H, json, os, re
from gabarit import O, mailto

HERE = os.path.dirname(os.path.abspath(__file__))
NOM = 'MTX Développement'

ZONES = [{"@type": "City", "name": "Menton"}, {"@type": "City", "name": "Monaco"},
         {"@type": "City", "name": "Nice"}, {"@type": "AdministrativeArea", "name": "Alpes-Maritimes"},
         {"@type": "Country", "name": "France"}]

# Réalisations réelles (mêmes textes et mêmes captures que les cartes de l'accueil, #p-<cle>).
# shots : (fichier dans assets/img/ecrans, largeur, hauteur, légende)
TRAVAUX = {
    'kompagnion': ('Kompagnion', 'App iPhone · Gestion d’entreprise',
                   'Clients, projets, demandes, devis et factures en PDF pour les indépendants et les petites entreprises, sans compte ni serveur.',
                   [('kompagnion-1.webp', 640, 1392, 'Accueil, avec ses widgets'), ('kompagnion-3.webp', 640, 1392, 'Documents : devis, factures, notes')]),
    'gorun': ('GoRun', 'Course à pied · iPhone et Apple Watch',
              'Courir contre son meilleur temps sur son parcours habituel : avance en vert, retard en rouge, une voix à chaque kilomètre. Relié à Apple Santé.',
              [('gorun-1.webp', 640, 1392, 'Course en direct'), ('gorun-3.webp', 640, 1392, 'Détail d’une course')]),
    'steno': ('Sténo', 'Mémos vocaux en notes · iPhone et iPad',
              'Transcrit les mémos vocaux et en tire les tâches, les personnes, les décisions et les dates. Rien ne quitte l’iPhone.',
              [('steno-2.webp', 640, 1392, 'La transcription en direct'), ('steno-3.webp', 640, 1392, 'Un mémo rangé, avec ses tâches et ses dates')]),
    'tirelire': ('Tirelire', 'Épargne par objectifs · iPhone',
                 'Un objectif par projet : date d’arrivée, effort par mois, budget réparti par priorité, quatre widgets. Tout reste sur l’iPhone.',
                 [('tirelire-1.webp', 640, 1392, 'Synthèse'), ('tirelire-2.webp', 640, 1392, 'Objectifs')]),
    'space': ('Space', 'Jeu iPhone · Arcade à un doigt',
              'La bille tourne autour d’une planète ; un toucher, elle part tout droit et s’accroche à la suivante, ou tombe dans le vide. Parties de 30 s à 3 min, sans compte.',
              [('space-1.webp', 460, 1000, 'Écran d’accueil'), ('space-2.webp', 460, 1000, 'Partie en cours')]),
    'escale': ('Escale', 'Carnet de voyage · iPhone',
               'Réservations, programme jour par jour, valise, budget et comptes entre voyageurs, au même endroit, sans compte ni serveur.',
               [('escale-1.webp', 640, 1392, 'Accueil, voyage à venir'), ('escale-3.webp', 640, 1392, 'Programme jour par jour')]),
    'triade': ('Triade', 'Texte, tableur, présentation · iPhone, iPad et Mac',
               'Trois outils de bureau dans une seule app. Les fichiers Word, Excel et PowerPoint s’y ouvrent, et tout fonctionne sans Internet, l’assistant aussi.',
               [('triade-1.webp', 1600, 1058, 'Tableur sur Mac')]),
    'volta': ('Volta', 'Logiciel Mac sur mesure · Service électricité',
              'Le magasin d’un service électricité : ce qui sort, ce qui manque, ce qui est commandé et ce qu’il reste à dépenser. Sans tableur, sans serveur.',
              [('volta-1.webp', 1600, 1026, 'Tableau de bord')]),
    'mue': ('Mue', 'Utilitaire Mac · Conversion de fichiers',
            'On commence à glisser un fichier, on touche une touche : une roue s’ouvre sous le pointeur et la copie convertie arrive à côté de l’original, sans rien envoyer en ligne.',
            [('mue-3.webp', 1600, 1120, 'Roue de conversion')]),
    'gestion': ('Gestion', 'Logiciel de gestion · Mac, relié à Startup3D',
                'Clients, devis, factures, temps passé et trésorerie à venir. Devis et factures en PDF, une sauvegarde par jour, exports CSV.',
                [('gestion-1.webp', 1600, 1000, 'Tableau de bord')]),
    'startup3d': ('Startup3D', 'Application web · Gestion d’entreprise en 3D',
                  'On clique sur l’ordinateur pour les projets, sur la porte pour clore la journée : chaque geste écrit dans de vraies données (projets, planning, finances).',
                  [('startup3d-1.webp', 1600, 1000, 'L’agence, de jour')]),
    'knowledge-ai': ('Knowledge AI', 'IA locale · Recherche documentaire',
                     'Lit Wikipédia et Wikidata, rédige une réponse où chaque affirmation porte son numéro de source, puis vérifie elle-même ses citations. Le modèle tourne sur le Mac.',
                     [('knowledge-ai-1.webp', 800, 500, 'Réponse avec ses sources')]),
}

# Pages de service. h1 : titre visible ; titre : balise <title> (65 caractères au plus) ; desc : 70 à 160.
SERVICES = [
    dict(slug='creation-site-internet', court='Sites web', icone='web',
         titre='Création de site internet sur mesure à Menton · MTX Développement',
         desc='Création de site internet professionnel sur mesure : site vitrine, réservation ou boutique, rapide et pensé pour Google, à votre nom. Devis gratuit.',
         eyebrow='Création de site internet',
         h1='Un site internet sur mesure, <span class="grad">fait pour être trouvé.</span>',
         lead='Site vitrine, réservation, commande ou boutique en ligne : conçu et codé pour votre activité, rapide sur téléphone, prêt pour Google et entièrement à votre nom.',
         objet='Création de site internet',
         service='Création de site internet', type_service='Création de site internet',
         resume='Conception et développement de sites internet sur mesure (vitrine, réservation, commande, boutique en ligne) et refonte de sites existants, rapides, adaptés au téléphone et prêts pour le référencement.',
         points=['Devis gratuit sous 24 h ouvrées', 'Domaine et hébergement compris la 1re année', 'Paiement en 3 fois sans frais'],
         lien='Créer mon site internet', lien2=('Essayer la démonstration', '../#sites-web')),
    dict(slug='application-ios', court='Apps iPhone et iPad', icone='ios',
         titre='Création d’application iPhone et iPad · MTX Développement',
         desc='Développeur d’applications iOS natives pour iPhone et iPad : de la maquette interactive à la publication sur l’App Store, à votre nom. Devis gratuit.',
         eyebrow='Application iPhone et iPad',
         h1='Votre application iPhone, <span class="grad">native et sur mesure.</span>',
         lead='Des apps iOS pensées pour votre activité, de la première maquette interactive à la publication sur l’App Store, au nom de votre entreprise.',
         objet='Création d’application iPhone',
         service='Création d’application iPhone et iPad', type_service='Développement d’application iOS',
         resume='Conception et développement d’applications natives pour iPhone et iPad (et Apple Watch), testées sur TestFlight et publiées sur l’App Store au nom du client.',
         points=['Maquette interactive avant le code', 'Testée sur TestFlight', 'Publiée sur l’App Store à votre nom'],
         lien='Imaginer mon app iPhone'),
    dict(slug='application-macos', court='Apps Mac', icone='mac',
         titre='Application macOS et logiciel Mac sur mesure · MTX Développement',
         desc='Développement d’applications macOS natives : logiciel Mac sur mesure pour votre activité, utilitaire ou outil interne, données gardées sur le Mac.',
         eyebrow='Application macOS',
         h1='Un logiciel Mac <span class="grad">taillé pour votre travail.</span>',
         lead='Des applications macOS natives, rapides et simples, qui remplacent les tableurs bricolés et gardent vos données sur vos Mac.',
         objet='Développement d’application macOS',
         service='Développement d’application macOS', type_service='Développement de logiciel Mac sur mesure',
         resume='Conception et développement d’applications natives pour macOS : logiciels métier sur mesure, outils internes et utilitaires, avec données locales et versions iPhone et iPad possibles.',
         points=['Natif macOS', 'Données gardées sur vos Mac', 'Code source à votre nom'],
         lien='Parler de mon logiciel Mac'),
    dict(slug='application-web', court='Apps web', icone='webapp',
         titre='Application web et logiciel sur mesure · MTX Développement',
         desc='Création d’applications web et de logiciels de gestion sur mesure, utilisables depuis un navigateur sur ordinateur, tablette et téléphone. Devis gratuit.',
         eyebrow='Application web',
         h1='Une application web <span class="grad">pour toute votre équipe.</span>',
         lead='Logiciel de gestion, espace client ou outil interne : une application sur mesure qui s’ouvre dans un navigateur, sur Mac, PC, tablette et téléphone.',
         objet='Développement d’application web',
         service='Développement d’application web', type_service='Création de logiciel sur mesure',
         resume='Conception et développement d’applications web et de logiciels de gestion sur mesure, accessibles depuis un navigateur sur tous les appareils, avec comptes, droits et connexions aux outils du client.',
         points=['Mac, PC, tablette et téléphone', 'Rien à installer', 'Code et données à votre nom'],
         lien='Décrire mon application web'),
    dict(slug='solutions-ia', court='Solutions IA', icone='ia',
         titre='Solutions IA pour entreprises et indépendants · MTX Développement',
         desc='Solutions d’intelligence artificielle sur mesure : assistant qui répond à partir de vos documents et cite ses sources, automatisations, IA locale.',
         eyebrow='Intelligence artificielle',
         h1='L’intelligence artificielle, <span class="grad">enfin utile.</span>',
         lead='Assistants qui s’appuient sur vos documents, automatisations des tâches répétitives, IA qui tourne sur vos appareils : des outils concrets, pensés pour votre activité.',
         objet='Solution d’intelligence artificielle',
         service='Solutions d’intelligence artificielle', type_service='Développement de solutions d’intelligence artificielle',
         resume='Conception d’assistants et d’automatisations par intelligence artificielle : chatbot appuyé sur les documents du client, devis préparés, tri d’e-mails et de documents, IA locale possible.',
         points=['Appuyée sur vos documents', 'IA locale possible', 'Relecture humaine prévue'],
         lien='Découvrir l’IA pour mon activité'),
    dict(slug='carte-fidelite-digitale', court='Fidélité', icone='fid',
         titre='Carte de fidélité digitale Apple Wallet · MTX Développement',
         desc='Carte de fidélité digitale dans Apple Wallet et Google Wallet, sans application à télécharger : tampons, points ou paliers, validation sur iPhone.',
         eyebrow='Carte de fidélité digitale',
         h1='Une carte de fidélité <span class="grad">toujours dans leur poche.</span>',
         lead='Vos clients ajoutent votre carte à Apple Wallet ou Google Wallet en scannant un QR code. Pas d’application à télécharger, pas de caisse à changer.',
         objet='Carte de fidélité digitale',
         service='Carte de fidélité digitale Apple Wallet et Google Wallet', type_service='Programme de fidélité',
         resume='Cartes de fidélité pour Apple Wallet et Google Wallet, sans application à télécharger : tampons, points ou paliers, validation en caisse sur iPhone ou iPad, offres, relances avec l’accord du client, statistiques.',
         points=['Apple Wallet et Google Wallet', 'Aucune app à télécharger', 'Validation sur iPhone ou iPad'],
         lien='Créer ma carte de fidélité', lien2=('Essayer la carte de démonstration', '../#fidelite')),
]

ICONES = {  # pictogrammes des cartes « Autres expertises » (même style que les colonnes « Quelle solution pour vous ? »)
    'web': ('linear-gradient(180deg,#0a84ff,#0040dd)', '<rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M3 8h18M8 21h8"/>'),
    'ios': ('linear-gradient(180deg,#30d158,#248a3d)', '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    'mac': ('linear-gradient(180deg,#8e8e93,#48484a)', '<rect x="3.5" y="4" width="17" height="11.5" rx="2"/><path d="M2 19.5h20M9.5 17.5h5"/>'),
    'webapp': ('linear-gradient(180deg,#64d2ff,#0a84ff)', '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18M7.5 13h4M7.5 16h7"/>'),
    'ia': ('var(--glow)', '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
    'fid': ('linear-gradient(180deg,#ffb86b,#c2410c)', '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>'),
}

# Pictogrammes des tuiles ({{IC:nom}} dans un corps) : tracés repris du sprite de l'accueil (index.html).
PICTOS = {
    'lock': '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    'cal': '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    'doc': '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    'up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
    'search': '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
    'msg': '<path d="M5 4.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/>',
    'folder': '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    'user': '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/>',
    'gear': '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    'spark': '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
    'wallet': '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
    'phone': '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    'screen': '<rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M3 8h18M8 21h8"/>',
    'code': '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>',
    'pin': '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    'bolt': '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
}


def picto(nom):
    return f'<span class="sym-ic" aria-hidden="true"><svg viewBox="0 0 24 24">{PICTOS[nom]}</svg></span>'


ETAPES = [
    ('Échange', 'Réponse sous 24 h ouvrées, puis une heure pour comprendre votre besoin. Gratuit.'),
    ('Devis', 'Gratuit, à prix fixe, avec la date de livraison écrite.'),
    ('Maquette et réalisation', 'Une maquette interactive d’abord. Rien n’avance sans votre accord.'),
    ('Lancement', 'Mise en ligne, prise en main, puis suivi et évolutions.'),
]


def devis(s):
    return mailto(f'Demande de devis · {s["objet"]}',
                  f'Bonjour,\n\nJe souhaite un devis pour : {s["objet"].lower()}.\n\nVous êtes : professionnel ou particulier\nVotre activité :\nVotre projet en quelques lignes :\nDélai souhaité :\n\nMerci !')


def travaux(cles, r):
    """Cartes des réalisations réelles, avec un lien vers leur fiche sur l'accueil (/#p-<cle>)."""
    out = []
    telephones = [c for c in cles if TRAVAUX[c][3][0][1] < TRAVAUX[c][3][0][2]]
    seul = telephones[-1] if len(telephones) % 2 else None  # carte téléphone sans voisine : pleine largeur
    for c in cles:
        nom, sous, texte, shots = TRAVAUX[c]
        large = shots[0][1] > shots[0][2]
        imgs = ''.join(f'<img src="{r}assets/img/ecrans/{f}" alt="{H.escape(nom)} : {H.escape(leg)}" width="{w}" height="{h}" loading="lazy" decoding="async">'
                       for f, w, h, leg in shots)
        out.append(f'''<article class="work fade{' work-m' if large else ''}{' work-solo' if c == seul else ''}">
  <div class="work-txt">
    <div class="proj-id"><img src="{r}assets/img/apps/icone-{c}.webp" alt="" width="48" height="48" loading="lazy"><span><b>{nom}</b><small>{sous}</small></span></div>
    <p>{texte}</p>
    <a class="more" href="{r}#p-{c}">Voir le film et les écrans<span class="sr-only"> de {nom}</span></a>
  </div>
  <div class="work-shots">{imgs}</div>
</article>''')
    return '<div class="works">\n' + '\n'.join(out) + '\n</div>'


def faq_jsonld(body):
    """Questions et réponses de la FAQ visible de la page (balises details/summary)."""
    qa = []
    for q, a in re.findall(r'<details class="faq-it"><summary>(.*?)</summary>(.*?)</details>', body, re.S):
        txt = lambda s: re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', '', s))).strip()
        qa.append({"@type": "Question", "name": txt(q), "acceptedAnswer": {"@type": "Answer", "text": txt(a)}})
    return qa


def jsonld(s, body):
    url = f'{O}{s["slug"]}/'
    graph = [
        {"@type": "Organization", "@id": f"{O}#studio", "name": NOM, "alternateName": ["MTX Studio", "MTX"], "url": O,
         "logo": f"{O}assets/img/apple-touch-icon.png", "email": "mtxdeveloppement@gmail.com",
         "address": {"@type": "PostalAddress", "addressLocality": "Menton", "postalCode": "06500", "addressCountry": "FR"}},
        {"@type": "WebPage", "@id": f"{url}#page", "url": url, "name": s['titre'], "description": s['desc'], "inLanguage": "fr-FR",
         "isPartOf": {"@type": "WebSite", "@id": f"{O}#site", "url": O, "name": NOM},
         "breadcrumb": {"@id": f"{url}#ariane"}, "about": {"@id": f"{url}#service"},
         "primaryImageOfPage": f"{O}assets/img/og-accueil.png"},
        {"@type": "Service", "@id": f"{url}#service", "name": s['service'], "serviceType": s['type_service'],
         "description": s['resume'], "url": url, "provider": {"@id": f"{O}#studio"}, "areaServed": ZONES,
         "availableLanguage": "fr"},
        {"@type": "BreadcrumbList", "@id": f"{url}#ariane", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Accueil", "item": O},
            {"@type": "ListItem", "position": 2, "name": s['court'], "item": url}]},
    ]
    qa = faq_jsonld(body)
    if qa:
        graph.append({"@type": "FAQPage", "@id": f"{url}#faq", "isPartOf": {"@id": f"{url}#page"}, "inLanguage": "fr-FR", "mainEntity": qa})
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(',', ':'))


def autres(s, r):
    cartes = []
    for o in SERVICES:
        if o is s: continue
        fond, trace = ICONES[o['icone']]
        cartes.append(f'<a class="col svc-link fade" href="{r}{o["slug"]}/"><span class="ic" style="background:{fond}"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{trace}</svg></span>'
                      f'<h3>{o["court"]}</h3><p class="tag">{H.escape(o["eyebrow"])}</p><span class="more">Découvrir</span></a>')
    return '\n'.join(cartes)


def corps(s, r):
    """Corps complet de la page : en-tête, sections propres à la page, méthode, autres expertises, appel final."""
    brut = open(os.path.join(HERE, 'pages', 'services', s['slug'] + '.html'), encoding='utf8').read()
    brut = re.sub(r'\{\{TRAVAUX:([a-z0-9,-]+)\}\}', lambda m: travaux(m.group(1).split(','), r), brut)
    d = devis(s)
    brut = brut.replace('{{DEVIS}}', d).replace('{{ROOT}}', r)
    brut = re.sub(r'\{\{IC:([a-z]+)\}\}', lambda m: picto(m.group(1)), brut)
    lien2, ancre2 = s.get('lien2', ('Voir des réalisations', '#realisations'))
    points = ''.join(f'<li>{p}</li>' for p in s['points'])
    etapes = ''.join(f'<div class="step"><span class="n">Étape {i}</span><h3>{t}</h3><p>{p}</p></div>' for i, (t, p) in enumerate(ETAPES, 1))
    return f'''<section class="svc-hero" aria-labelledby="titre">
  <div class="w">
    <nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="{r or './'}">Accueil</a></li><li aria-current="page">{s['court']}</li></ol></nav>
    <p class="eyebrow">{s['eyebrow']}</p>
    <h1 class="h-l" id="titre">{s['h1']}</h1>
    <p class="lead">{s['lead']}</p>
    <div class="cta"><a class="btn btn-blue" href="{d}">Demander un devis gratuit</a><a class="more" href="{ancre2}">{lien2}</a></div>
    <ul class="proj-facts svc-points">{points}</ul>
  </div>
</section>

{brut.strip()}

<section class="sec svc-sec" aria-labelledby="methode">
  <div class="wide">
    <div class="sec-head fade"><h2 class="h-l" id="methode">Simple, du début à la fin.</h2><p class="lead">Vous parlez directement à la personne qui conçoit et code votre projet, sans sous-traitance.</p></div>
    <div class="steps">{etapes}</div>
  </div>
</section>

<section class="sec svc-sec" aria-labelledby="autres">
  <div class="wide">
    <div class="sec-head fade"><h2 class="h-m" id="autres">Les autres expertises du studio.</h2></div>
    <div class="svc-links">
{autres(s, r)}
    </div>
  </div>
</section>

<section class="svc-final" aria-labelledby="devis">
  <div class="w final fade">
    <h2 class="h-xl" id="devis">Votre projet.<br><span class="grad">Notre passion.</span></h2>
    <p class="lead">Décrivez votre idée : réponse sous 24 h ouvrées, devis gratuit et à prix fixe, sans engagement.</p>
    <div class="cta"><a class="btn btn-blue" href="{d}">{s['lien']}</a><a class="more" href="{r or './'}#contact">Ou passer par le formulaire</a></div>
  </div>
</section>'''


def pages():
    """Pages à écrire : dict(out, title, desc, body, jsonld)."""
    out = []
    for s in SERVICES:
        r = '../'
        b = corps(s, r)
        out.append(dict(out=f'{s["slug"]}/index.html', title=s['titre'], desc=s['desc'], body=b, jsonld=jsonld(s, b)))
    return out
