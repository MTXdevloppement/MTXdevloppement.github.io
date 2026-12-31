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
from gabarit import FLECHES, NOTE_MARQUES, O, mailto, scene, typo, visuel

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
    'epure': ('Épure', 'Tri de photos et de mails · iPhone',
              'Un geste pour garder, supprimer ou classer, photo par photo, puis mail par mail. Doublons et photos floues repérés sur l’iPhone.',
              [('epure-1.webp', 640, 1392, 'Le tri, photo par photo'), ('epure-4.webp', 640, 1392, 'Les photos similaires')]),
    'tiroir': ('Tiroir', 'Papiers du foyer · iPhone',
               'Lit les papiers scannés, propose leur type, leurs dates et leur montant, puis prévient avant l’échéance. Sans compte ni serveur.',
               [('tiroir-1.webp', 640, 1392, 'L’accueil'), ('tiroir-2.webp', 640, 1392, 'Les échéances')]),
    'memora': ('Memora', 'Carnet de lieux · iPhone',
               'Une carte de vos lieux préférés, avec photos, notes et étoiles, et une alerte quand vous repassez tout près.',
               [('memora-1.webp', 640, 1392, 'La carte'), ('memora-2.webp', 640, 1392, 'La fiche d’un lieu')]),
    'loyalty': ('MTX Loyalty', 'Fidélité au comptoir · iPhone',
                'L’app du commerçant : retrouver un client par son prénom, ajouter un tampon, fixer la récompense et suivre la semaine.',
                [('loyalty-1.webp', 640, 1392, 'L’accueil du commerce'), ('loyalty-2.webp', 640, 1392, 'Un tampon à ajouter')]),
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
         lien='Créer mon site internet', lien2=('Voir un exemple', '#exemple')),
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
         lien='Créer ma carte de fidélité', lien2=('Essayer la carte', '#essayer')),
]

# Visuels (assets/img/produits, images de synthèse faites avec les vraies captures) : (fichier, description)
VISUELS = {
    'creation-site-internet': ('web', 'Le site d’exemple Atelier Lune, sur un ordinateur portable et un téléphone'),
    'application-ios': ('ios', 'Trois apps du studio sur iPhone : Tirelire, GoRun et Space'),
    'application-macos': ('mac', 'Volta, logiciel Mac du studio, sur un ordinateur portable'),
    'application-web': ('webapp', 'Startup3D, application web du studio, sur une tablette'),
    'solutions-ia': ('ia', 'Knowledge AI sur une tablette et Sténo sur un téléphone'),
    'carte-fidelite-digitale': ('fid', 'Des cartes de fidélité d’exemple, dans le portefeuille d’un téléphone et autour'),
}
# Visuel et légende de chaque réalisation ; NOIRES : celles qui se présentent sur fond noir.
PROJETS = {
    'kompagnion': ('p-kompagnion', 'Kompagnion sur iPhone : documents, accueil et demandes'),
    'triade': ('p-triade', 'Triade : tableur sur Mac et accueil sur iPhone'),
    'gorun': ('p-gorun', 'GoRun sur iPhone : détail d’une course, course en direct et carte'),
    'space': ('p-space', 'Space sur iPhone : écran d’accueil et partie en cours'),
    'steno': ('p-steno', 'Sténo sur iPhone : mémos du jour, transcription en direct et mémo rangé'),
    'viewer': ('p-viewer', 'MTX Viewer sur iPhone : bibliothèque de sites et inspecteur réseau'),
    'escale': ('p-escale', 'Escale sur iPhone : fiche du voyage, accueil et programme'),
    'tirelire': ('p-tirelire', 'Tirelire sur iPhone : objectifs, synthèse et détail d’un objectif'),
    'epure': ('p-epure', 'Épure sur iPhone : tri des mails, tri des photos et photos similaires'),
    'synapse': ('p-synapse', 'Synapse sur iPhone : une carte, les paquets du jour et les statistiques'),
    'tiroir': ('p-tiroir', 'Tiroir sur iPhone : échéances, accueil et dossier de location'),
    'elan': ('p-elan', 'Élan sur iPhone : widget de l’écran d’accueil, phrase du jour et bibliothèque'),
    'memora': ('p-memora', 'Memora sur iPhone : fiche d’un lieu, carte et statistiques'),
    'maillon': ('p-maillon', 'Maillon sur iPhone : un chantier, les entreprises et les gains'),
    'loyalty': ('p-loyalty', 'MTX Loyalty sur iPhone : clients, tampons d’un client et accueil du commerce'),
    'mue': ('p-mue', 'Mue sur Mac : la fenêtre d’accueil'),
    'volta': ('p-volta', 'Volta sur Mac : le budget'),
    'knowledge-ai': ('p-knowledge-ai', 'Knowledge AI sur Mac et sur téléphone'),
    'startup3d': ('webapp', 'Startup3D sur tablette : l’agence, de jour'),
    'gestion': ('p-gestion', 'Gestion sur Mac : le tableau de bord'),
}
NOIRES = {'gorun', 'space', 'knowledge-ai', 'synapse', 'elan'}
NOTE_VISUELS = 'Appareils en images de synthèse, avec les vraies interfaces du studio et des données de démonstration.'
NOTES = {'creation-site-internet': 'Les Aubiers et Atelier Lune sont des entreprises fictives. <a href="../mentions-legales.html">Crédits des photos d’exemple</a>.',
         'carte-fidelite-digitale': 'Les commerces des cartes d’exemple et le Café Lumen sont fictifs.'}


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
    """Réalisations réelles, avec un lien vers leur fiche sur l'accueil (/#p-<cle>)."""
    out = ''
    for c in cles:
        nom, sous, texte = TRAVAUX[c][:3]
        out += f'''
      <article class="work{' noir' if c in NOIRES else ''}">
        <div class="work-t"><div><h3>{nom}</h3><p class="sub">{sous}</p><p class="txt">{texte}</p></div>
        <p class="acts"><button type="button" class="btn" data-essai="{c}">Essayer<span class="vh"> {nom}</span></button><a class="lk" href="{r}#p-{c}">Film et écrans<span class="vh"> de {nom}</span></a></p></div>
        <div class="work-v">{scene(*PROJETS[c], r, 800, mode='vu')}</div>
      </article>'''
    return f'<div class="rail" tabindex="0" role="group" aria-label="Réalisations">{out}\n    </div>\n    {FLECHES}'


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
    return ''.join(f'<a href="{r}{o["slug"]}/"><span class="im">{scene('fid', '', r, 200, mode='fixe').replace(' role="img" aria-label=""', ' aria-hidden="true"') if o['slug'] == 'carte-fidelite-digitale' else visuel(VISUELS[o['slug']][0], '', r, '200px')}</span>{o["court"]}</a>'
                   for o in SERVICES if o is not s)


def habiller(brut):
    """Corps d'une page : jetons d'icônes retirés (une idée, un titre, une phrase suffisent) et fonds alternés, gris puis blanc."""
    brut = re.sub(r'\{\{IC:[a-z]+\}\}|<span class="n">.*?</span>', '', brut).replace(' style="padding-top:0"', '')
    n = iter(range(99))
    return re.sub(r'<section class="sec', lambda m: m.group(0) + (' alt' if next(n) % 2 == 0 else ''), brut)


def corps(s, r):
    """Corps complet de la page : premier écran, sections propres à la page, méthode, autres expertises, appel final."""
    d = devis(s)
    lien2, ancre2 = s.get('lien2', ('Voir les réalisations', '#realisations'))
    etapes = ''.join(f'<li class="step"><h3>{t}</h3><p>{p}</p></li>' for t, p in ETAPES)
    milieu = open(os.path.join(HERE, 'pages', 'services', s['slug'] + '.html'), encoding='utf8').read()
    suite = habiller(f'''{milieu.strip()}

<section class="sec" id="methode" aria-labelledby="mt">
  <div class="wide">
    <div class="sec-head"><h2 id="mt">Simple, du début à la fin.</h2><p class="lead">Vous parlez directement à la personne qui conçoit et code votre projet, sans sous-traitance.</p></div>
    <ol class="steps">{etapes}</ol>
  </div>
</section>

<section class="sec" aria-labelledby="autres">
  <div class="wide">
    <div class="sec-head"><h2 id="autres">Les autres expertises.</h2></div>
    <div class="rail autres">{autres(s, r)}</div>
    {FLECHES}
  </div>
</section>

<section class="sec fin" aria-labelledby="devis">
  <h2 id="devis">Parlons de votre projet.</h2>
  <p>Réponse sous 24 h ouvrées. Devis gratuit, à prix fixe, sans engagement.</p>
  <p class="acts"><a class="btn" href="{d}">{s['lien']}</a><a class="btn b2" href="{r}#contact">Passer par le formulaire</a></p>
</section>''')
    suite = re.sub(r'\{\{TRAVAUX:([a-z0-9,-]+)\}\}', lambda m: travaux(m.group(1).split(','), r), suite)
    suite = suite.replace('{{DEVIS}}', d).replace('{{ROOT}}', r)
    return f'''<section class="top" aria-labelledby="titre">
  <p class="name">{s['eyebrow']}</p>
  <h1 id="titre">{re.sub(r'<[^>]+>', '', s['h1'])}</h1>
  <p class="lead">{s['lead']}</p>
  <p class="acts"><a class="btn" href="{d}">Demander un devis gratuit</a><a class="btn b2" href="{ancre2}">{lien2}</a></p>
  <div class="vis">{scene(*VISUELS[s['slug']], r, 1000, True, 'vu')}</div>
  <ul class="pts">{''.join(f'<li>{p}</li>' for p in s['points'])}</ul>
</section>

{suite}'''


def pages():
    """Pages à écrire : dict(out, title, desc, body, jsonld, notes, fil)."""
    out = []
    for s in SERVICES:
        b = typo(corps(s, '../'))
        notes = [NOTE_VISUELS] + ([NOTES[s['slug']]] if s['slug'] in NOTES else []) + [NOTE_MARQUES]
        out.append(dict(out=f'{s["slug"]}/index.html', title=s['titre'], desc=s['desc'], body=b, jsonld=jsonld(s, b), notes=notes, fil=s['court']))
    return out
