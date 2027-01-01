# Pages de service (version 5.6, décembre 2026 ; textes réécrits en version 6, janvier 2027) : une page par expertise, chacune pensée pour une intention de
# recherche (création de site, app iPhone, app Mac, app web, IA, carte de fidélité). Construites par construire.py.
#
# - Le corps propre à chaque page est dans pages/services/<slug>.html (sections au milieu de la page).
# - Ce module ajoute autour : l'en-tête de la page (fil d'Ariane, titre, accroche, boutons), la méthode, les liens
#   vers les autres expertises, l'appel final, et les données structurées (WebPage, Service, BreadcrumbList,
#   FAQPage tirée des questions réellement affichées dans la page).
# - Jetons utilisables dans un corps : {{ROOT}}, {{HOME}}, {{PRIX:cle}} (prix de départ, PRIX dans gabarit.py),
#   {{TRAVAUX:cle,cle}} (cartes de réalisations, données dans TRAVAUX ci-dessous).
#
# - Chaque page a son propre texte d'accroche, son bouton principal (cta), sa méthode et son appel final : ne pas
#   recopier un argument d'une page à l'autre.
#
# Règle : rien d'inventé. Les faits cités (garanties, prix, réalisations) sont ceux de l'accueil ; pas de délai de
# réponse annoncé, pas de classement Google promis, pas de client ni de chiffre d'usage.
import html as H, json, os, re
from gabarit import EMAIL, FLECHES, NOTE_MARQUES, O, TEL, contact, offre, prix, scene, typo, visuel

HERE = os.path.dirname(os.path.abspath(__file__))
NOM = 'MTX Développement'

ZONES = [{"@type": "City", "name": "Menton"}, {"@type": "City", "name": "Monaco"},
         {"@type": "City", "name": "Nice"}, {"@type": "AdministrativeArea", "name": "Alpes-Maritimes"},
         {"@type": "Country", "name": "France"}]

# Réalisations réelles : version courte des cartes de l'accueil (#p-<cle>), avec les mêmes captures.
# shots : (fichier dans assets/img/ecrans, largeur, hauteur, légende)
TRAVAUX = {
    'kompagnion': ('Kompagnion', 'App iPhone · Gestion d’entreprise',
                   'Clients, demandes, devis et factures réunis sur l’iPhone d’un indépendant, pour arrêter de jongler entre un carnet et trois applications.',
                   [('kompagnion-1.webp', 640, 1392, 'Accueil, avec ses widgets'), ('kompagnion-3.webp', 640, 1392, 'Documents : devis, factures, notes')]),
    'gorun': ('GoRun', 'Course à pied · iPhone et Apple Watch',
              'Votre parcours habituel, face à votre meilleur temps : vert si vous êtes en avance, rouge si vous prenez du retard, et une voix à chaque kilomètre.',
              [('gorun-1.webp', 640, 1392, 'Course en direct'), ('gorun-3.webp', 640, 1392, 'Détail d’une course')]),
    'epure': ('Épure', 'Tri de photos et de mails · iPhone',
              'Des milliers de photos à trier ? Un geste pour garder, supprimer ou classer. Les e-mails se trient de la même façon, par expéditeur.',
              [('epure-1.webp', 640, 1392, 'Le tri, photo par photo'), ('epure-4.webp', 640, 1392, 'Les photos similaires')]),
    'tiroir': ('Tiroir', 'Papiers du foyer · iPhone',
               'Scannez une facture ou un contrat : l’application propose son type, ses dates et son montant, puis vous prévient avant l’échéance.',
               [('tiroir-1.webp', 640, 1392, 'L’accueil'), ('tiroir-2.webp', 640, 1392, 'Les échéances')]),
    'memora': ('Memora', 'Carnet de lieux · iPhone',
               'Gardez le restaurant ou le point de vue que vous voulez retrouver, avec photos et notes, et recevez une alerte en repassant à côté.',
               [('memora-1.webp', 640, 1392, 'La carte'), ('memora-2.webp', 640, 1392, 'La fiche d’un lieu')]),
    'loyalty': ('MTX Loyalty', 'Fidélité au comptoir · iPhone',
                'L’outil du commerçant derrière son comptoir : retrouver un client par son prénom, ajouter un tampon, suivre la semaine.',
                [('loyalty-1.webp', 640, 1392, 'L’accueil du commerce'), ('loyalty-2.webp', 640, 1392, 'Un tampon à ajouter')]),
    'steno': ('Sténo', 'Mémos vocaux en notes · iPhone et iPad',
              'Vous parlez, l’application écrit, puis relève les tâches, les dates et les décisions. L’enregistrement ne quitte pas votre appareil.',
              [('steno-2.webp', 640, 1392, 'La transcription en direct'), ('steno-3.webp', 640, 1392, 'Un mémo rangé, avec ses tâches et ses dates')]),
    'tirelire': ('Tirelire', 'Épargne par objectifs · iPhone',
                 'Un voyage ou des travaux à financer : l’application calcule quand vous y arriverez et combien mettre de côté chaque mois.',
                 [('tirelire-1.webp', 640, 1392, 'Synthèse'), ('tirelire-2.webp', 640, 1392, 'Objectifs')]),
    'space': ('Space', 'Jeu iPhone · Arcade à un doigt',
              'Une bille, des planètes et un seul doigt. Touchez au bon moment pour passer d’une orbite à l’autre, le temps d’une courte partie.',
              [('space-1.webp', 460, 1000, 'Écran d’accueil'), ('space-2.webp', 460, 1000, 'Partie en cours')]),
    'escale': ('Escale', 'Carnet de voyage · iPhone',
               'Réservations, programme, valise, budget et comptes entre amis : tout le voyage au même endroit, même sans réseau.',
               [('escale-1.webp', 640, 1392, 'Accueil, voyage à venir'), ('escale-3.webp', 640, 1392, 'Programme jour par jour')]),
    'triade': ('Triade', 'Texte, tableur, présentation · iPhone, iPad et Mac',
               'Texte, tableur et présentations dans la même application. Elle ouvre les fichiers Word, Excel et PowerPoint et fonctionne sans connexion.',
               [('triade-1.webp', 1600, 1058, 'Tableur sur Mac')]),
    'volta': ('Volta', 'Logiciel Mac sur mesure · Service électricité',
              'Conçu pour le magasin d’un service électricité : sorties, ruptures à venir, commandes en cours et budget restant.',
              [('volta-1.webp', 1600, 1026, 'Tableau de bord')]),
    'mue': ('Mue', 'Utilitaire Mac · Conversion de fichiers',
            'Glissez un fichier, appuyez sur une touche et choisissez un format : la copie convertie arrive à côté de l’original, sans passer par Internet.',
            [('mue-3.webp', 1600, 1120, 'Roue de conversion')]),
    'gestion': ('Gestion', 'Logiciel de gestion · Mac, relié à Startup3D',
                'Savoir ce qui est facturé, ce qui reste à encaisser et le temps réellement passé. Documents en PDF et export pour le comptable.',
                [('gestion-1.webp', 1600, 1000, 'Tableau de bord')]),
    'startup3d': ('Startup3D', 'Application web · Gestion d’entreprise en 3D',
                  'Un bureau en 3D où chaque objet a son rôle : l’ordinateur ouvre les projets, la porte clôt la journée. Les données derrière sont bien réelles.',
                  [('startup3d-1.webp', 1600, 1000, 'L’agence, de jour')]),
    'knowledge-ai': ('Knowledge AI', 'IA locale · Recherche documentaire',
                     'Une synthèse tirée de Wikipédia et Wikidata, où chaque affirmation renvoie à sa source. Le modèle d’IA fonctionne sur le Mac.',
                     [('knowledge-ai-1.webp', 800, 500, 'Réponse avec ses sources')]),
}

# Pages de service. h1 : titre visible ; titre : balise <title> (65 caractères au plus) ; desc : 70 à 160.
# cta : bouton principal ; methode : (titre, accroche, quatre étapes) ; contact : (titre, texte) de l'appel final.
SERVICES = [
    dict(slug='creation-site-internet', court='Sites web', icone='web',
         titre='Création de site internet à Menton et Nice · MTX Développement',
         desc='Création de site internet professionnel pour commerçants, artisans et entreprises : vitrine, réservation, boutique ou refonte. Dès {{PRIX:vitrine}}, devis gratuit.',
         eyebrow='Création de site internet',
         h1='Votre site internet doit vous amener des clients.',
         lead='Être joli ne suffit pas. En quelques secondes, un visiteur doit comprendre ce que vous faites, où vous travaillez et comment vous joindre. Nous concevons votre site autour de ces réponses.',
         besoin='web', prix='vitrine',
         service='Création de site internet', type_service='Création de site internet',
         resume='Conception et développement de sites internet professionnels (vitrine, réservation, commande, boutique en ligne) et refonte de sites existants, adaptés au téléphone et préparés pour le référencement.',
         points=['À partir de {{PRIX:vitrine}}', 'Domaine et hébergement compris la 1re année', 'Paiement en 3 fois sans frais'],
         cta='Obtenir mon devis', lien2=('Manipuler un exemple', '#exemple'),
         methode=('De vos idées à un site en ligne.', 'Pas besoin d’arriver avec un cahier des charges. Quelques photos, vos prestations et les questions de vos clients suffisent pour démarrer.', [
             ('Premier échange', 'Vous nous présentez votre activité et vos clients. Nous regardons votre site actuel, si vous en avez un.'),
             ('Proposition', 'Le devis liste les pages et les fonctions prévues, avec un prix fixe et une date de livraison.'),
             ('Maquette, puis création', 'Vous voyez l’apparence du site avant qu’il soit développé, et vous demandez vos corrections.'),
             ('Mise en ligne', 'Nous publions le site, le déclarons à Google et vous montrons comment il fonctionne.')]),
         contact=('Parlons de votre site internet.', 'Dites-nous ce que vous faites, à qui vous vous adressez et ce que votre site doit changer. Un premier message de trois lignes suffit.')),
    dict(slug='application-ios', court='Apps iPhone et iPad', icone='ios',
         titre='Application iPhone et iPad sur mesure · MTX Développement',
         desc='Développement d’application iOS native pour vos clients ou votre équipe, de la maquette à la publication sur l’App Store. Dès {{PRIX:ios}}, devis gratuit.',
         eyebrow='Application iPhone et iPad',
         h1='Et si votre activité avait sa propre application ?',
         lead='Une réservation en deux gestes, un rapport rempli sur place, un dossier suivi sans appeler : nous développons des applications iPhone et iPad pour vos clients ou pour votre équipe.',
         besoin='app', prix='ios',
         service='Développement d’application iPhone et iPad', type_service='Développement d’application iOS',
         resume='Conception et développement d’applications natives pour iPhone et iPad (et Apple Watch), testées avec TestFlight et publiées sur l’App Store au nom du client.',
         points=['À partir de {{PRIX:ios}}', 'Une maquette à essayer avant le développement', 'Publication au nom de votre entreprise'],
         cta='Discuter de mon application', lien2=('Découvrir les applications', '#realisations'),
         methode=('Du croquis à l’écran d’accueil.', 'Vous n’avez pas à connaître le fonctionnement de l’App Store. Racontez-nous la situation à améliorer, nous nous occupons du reste.', [
             ('Votre idée, à plat', 'Qui utilisera l’application, à quel moment, et pour éviter quoi ? Ce premier échange est gratuit.'),
             ('Un périmètre clair', 'Nous séparons l’essentiel de ce qui peut attendre. Le devis fixe le prix et la date de livraison.'),
             ('Une maquette, puis des essais', 'Vous testez les écrans sur votre téléphone, puis les versions provisoires de l’application.'),
             ('La sortie', 'Nous préparons la publication et répondons aux demandes d’Apple, puis nous suivons les premiers retours.')]),
         contact=('Parlons de votre application.', 'Même si l’idée est encore floue, racontez-la simplement. Nous vous dirons si une application est la bonne réponse, et par quoi commencer.')),
    dict(slug='application-macos', court='Apps Mac', icone='mac',
         titre='Logiciel Mac sur mesure, application macOS · MTX Développement',
         desc='Un logiciel Mac conçu pour votre façon de travailler : stock, devis, suivi, documents. Développement d’application macOS dès {{PRIX:mac}}, devis gratuit.',
         eyebrow='Application macOS',
         h1='Un logiciel conçu pour votre façon de travailler.',
         lead='Vous avez un tableur que plus personne n’ose modifier ? Nous pouvons en faire un vrai logiciel pour Mac, avec vos mots, vos étapes et vos documents.',
         besoin='app', prix='mac',
         service='Développement d’application macOS', type_service='Développement de logiciel Mac sur mesure',
         resume='Conception et développement d’applications natives pour macOS : logiciels métiers, outils internes et utilitaires, avec données gardées sur le Mac et versions iPhone et iPad possibles.',
         points=['À partir de {{PRIX:mac}}', 'Vos données peuvent rester sur vos Mac', 'Peut fonctionner hors connexion'],
         cta='Décrire mon besoin', lien2=('Parcourir les logiciels', '#realisations'),
         methode=('On part de vos fichiers actuels.', 'Le meilleur point de départ, c’est votre méthode d’aujourd’hui, avec ses détours et ses exceptions.', [
             ('Observer', 'Vous nous montrez vos tableurs, vos documents et ce qui vous fait perdre du temps.'),
             ('Chiffrer', 'Nous décrivons le logiciel et ses règles de calcul dans un devis, à prix fixe et daté.'),
             ('Dessiner et développer', 'Vous validez les écrans, puis vous essayez le logiciel avec des données proches des vôtres.'),
             ('Installer', 'Nous l’installons sur vos postes, reprenons les données prévues et formons ceux qui l’utiliseront.')]),
         contact=('Parlons de votre logiciel.', 'Décrivez la tâche qui vous prend trop de temps et la façon dont vous la faites aujourd’hui. C’est le meilleur des cahiers des charges.')),
    dict(slug='application-web', court='Apps web', icone='webapp',
         titre='Application web sur mesure, logiciel métier · MTX Développement',
         desc='Développement d’application web sur mesure : gestion, espace client, outil interne, sur PC, Mac, tablette et téléphone. Dès {{PRIX:web}}, devis gratuit.',
         eyebrow='Application web',
         h1='Vos outils de travail, accessibles depuis un navigateur.',
         lead='Au bureau, chez un client ou en déplacement, votre équipe ouvre la même adresse et retrouve les mêmes informations, à jour.',
         besoin='app', prix='web',
         service='Développement d’application web', type_service='Développement de logiciel métier',
         resume='Conception et développement d’applications web et de logiciels métiers, accessibles depuis un navigateur sur tous les appareils, avec comptes, droits d’accès et liaisons avec les outils du client.',
         points=['À partir de {{PRIX:web}}', 'Aucune installation', 'PC, Mac, tablette et téléphone'],
         cta='Présenter mon projet', lien2=('Explorer les exemples', '#realisations'),
         methode=('Une première version utile, puis la suite.', 'Un outil d’équipe se construit avec ceux qui s’en serviront. Nous commençons par un besoin principal et nous ajoutons ce que l’usage réclame.', [
             ('Comprendre le travail', 'Qui saisit quoi, qui valide, qui consulte ? Nous suivons le trajet d’une information dans votre équipe.'),
             ('Fixer la première version', 'Le devis décrit les écrans, les droits d’accès, l’hébergement, le prix et la date de livraison.'),
             ('Montrer, corriger, développer', 'Vos collègues donnent leur avis sur une maquette avant le développement.'),
             ('Ouvrir les accès', 'Nous mettons l’outil en service, accompagnons l’équipe et préparons les évolutions utiles.')]),
         contact=('Parlons de votre outil de travail.', 'Combien de personnes l’utiliseront, sur quels appareils, et pour remplacer quoi ? Avec ces trois réponses, nous pouvons déjà vous orienter.')),
    dict(slug='solutions-ia', court='Solutions IA', icone='ia',
         titre='Automatisation et IA pour les entreprises · MTX Développement',
         desc='Intelligence artificielle pour TPE, PME et indépendants : réponses tirées de vos documents, brouillons de devis, tri des e-mails. Dès {{PRIX:ia}}, devis gratuit.',
         eyebrow='Intelligence artificielle',
         h1='Faites travailler l’IA pour votre activité.',
         lead='Répondre aux mêmes questions, classer des documents, préparer des devis : nous confions à l’intelligence artificielle la partie répétitive, et vous gardez la décision.',
         besoin='ia', prix='ia',
         service='Automatisation et intelligence artificielle pour les entreprises', type_service='Développement de solutions d’intelligence artificielle',
         resume='Conception d’assistants et d’automatisations par intelligence artificielle : réponses tirées des documents du client, brouillons de devis, tri d’e-mails et de documents, avec validation humaine et fonctionnement local possible.',
         points=['À partir de {{PRIX:ia}}', 'Des réponses tirées de vos documents', 'Peut fonctionner sur vos appareils'],
         cta='Automatiser une tâche', lien2=('Voir des exemples', '#realisations'),
         methode=('Une tâche, un essai, puis on décide.', 'Avant d’investir, mieux vaut vérifier que l’IA vous fait réellement gagner du temps. Nous avançons dans cet ordre.', [
             ('Repérer la bonne tâche', 'Nous cherchons ensemble ce qui revient souvent, prend du temps et supporte une relecture.'),
             ('Cadrer l’essai', 'Le devis précise les documents utilisés, le prix, les éventuels coûts d’usage et la date de livraison.'),
             ('Tester sur vos cas réels', 'Vous jugez les réponses. Nous corrigeons les consignes et les sources avant d’aller plus loin.'),
             ('Mettre en service', 'Votre équipe apprend à s’en servir, à contrôler les résultats et à reprendre la main.')]),
         contact=('Parlons de la tâche à automatiser.', 'Quelle est celle que vous refaites chaque semaine sans plaisir ? Décrivez-la : nous vous dirons franchement si l’IA peut aider.')),
    dict(slug='carte-fidelite-digitale', court='Fidélité', icone='fid',
         titre='Carte de fidélité digitale Apple Wallet · MTX Développement',
         desc='Carte de fidélité digitale pour commerces, dans Apple Wallet ou Google Wallet, sans application à télécharger. Dès {{PRIX:fidelite}}, devis gratuit.',
         eyebrow='Carte de fidélité digitale',
         h1='Donnez à vos clients une bonne raison de revenir.',
         lead='La carte en carton finit souvent au fond d’un sac. Celle-ci s’ajoute au téléphone avec un QR code, se tamponne au comptoir et reste à portée de main jusqu’à la récompense.',
         besoin='fid', prix='fidelite',
         service='Carte de fidélité digitale Apple Wallet et Google Wallet', type_service='Programme de fidélité',
         resume='Cartes de fidélité pour Apple Wallet et Google Wallet, sans application à télécharger : tampons, points ou paliers, passages validés sur iPhone ou iPad. Offres, relances avec l’accord du client et statistiques selon les options choisies.',
         points=['À partir de {{PRIX:fidelite}}', 'Aucune application à télécharger', 'Votre caisse ne change pas'],
         cta='Obtenir mon devis', lien2=('Tester la carte', '#essayer'),
         methode=('De la récompense au premier tampon.', 'Vous connaissez vos clients, nous connaissons la technique. Le programme se construit avec les deux.', [
             ('Parler de vos habitués', 'À quel rythme viennent-ils, que dépensent-ils, qu’est-ce qui leur ferait plaisir ?'),
             ('Choisir la règle', 'Nous comparons tampons, points et paliers. Le devis liste les options, le prix et les frais annuels éventuels.'),
             ('Essayer la carte', 'Vous l’ajoutez sur votre propre téléphone et vous validez de faux passages avec votre équipe.'),
             ('Lancer au comptoir', 'Le QR code est en place, chacun a son code, et nous restons joignables pour les premiers jours.')]),
         contact=('Parlons de vos habitués.', 'Dites-nous quel commerce vous tenez et ce que vous aimeriez offrir à vos clients fidèles. Nous vous proposerons une règle facile à expliquer au comptoir.')),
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
NOTE_VISUELS = 'Les appareils sont des images de synthèse. Les interfaces affichées sont celles des vraies applications, avec des données de démonstration.'
NOTES = {'creation-site-internet': 'Les Aubiers et Atelier Lune sont des exemples fictifs, pas des clients. <a href="../mentions-legales.html">Crédits des photos d’exemple</a>.',
         'carte-fidelite-digitale': 'Les commerces des cartes d’exemple et le Café Lumen sont fictifs.'}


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
         "logo": f"{O}assets/img/apple-touch-icon.png", "email": EMAIL, "telephone": TEL,
         "address": {"@type": "PostalAddress", "addressLocality": "Menton", "postalCode": "06500", "addressCountry": "FR"}},
        {"@type": "WebPage", "@id": f"{url}#page", "url": url, "name": s['titre'], "description": s['desc'], "inLanguage": "fr-FR",
         "isPartOf": {"@type": "WebSite", "@id": f"{O}#site", "url": O, "name": NOM},
         "breadcrumb": {"@id": f"{url}#ariane"}, "about": {"@id": f"{url}#service"},
         "primaryImageOfPage": f"{O}assets/img/og-accueil.png"},
        {"@type": "Service", "@id": f"{url}#service", "name": s['service'], "serviceType": s['type_service'],
         "description": s['resume'], "url": url, "provider": {"@id": f"{O}#studio"}, "areaServed": ZONES,
         "availableLanguage": "fr", "offers": {**offre(s['prix']), "url": f"{url}#contact"}},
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


def chiffrer(t):
    return re.sub(r'\{\{PRIX:(\w+)\}\}', lambda m: prix(m[1]), t)


def corps(s, r):
    """Corps complet de la page : premier écran, sections propres à la page, méthode, autres expertises, appel final."""
    lien2, ancre2 = s['lien2']
    titre_m, accroche_m, liste = s['methode']
    etapes = ''.join(f'<li class="step"><h3>{t}</h3><p>{p}</p></li>' for t, p in liste)
    milieu = open(os.path.join(HERE, 'pages', 'services', s['slug'] + '.html'), encoding='utf8').read()
    suite = habiller(f'''{milieu.strip()}

<section class="sec" id="methode" aria-labelledby="mt">
  <div class="wide">
    <div class="sec-head"><h2 id="mt">{titre_m}</h2><p class="lead">{accroche_m}</p></div>
    <ol class="steps">{etapes}</ol>
  </div>
</section>

<section class="sec" aria-labelledby="autres">
  <div class="wide">
    <div class="sec-head"><h2 id="autres">Nos autres services.</h2></div>
    <div class="rail autres">{autres(s, r)}</div>
    {FLECHES}
  </div>
</section>

<section class="sec ct" id="contact" aria-labelledby="ct">
    {contact(r, s['besoin'], *s['contact'])}
</section>''')
    suite = re.sub(r'\{\{TRAVAUX:([a-z0-9,-]+)\}\}', lambda m: travaux(m.group(1).split(','), r), suite)
    suite = suite.replace('{{ROOT}}', r)
    return f'''<section class="top" aria-labelledby="titre">
  <p class="name">{s['eyebrow']}</p>
  <h1 id="titre">{s['h1']}</h1>
  <p class="lead">{s['lead']}</p>
  <p class="acts"><a class="btn" href="#contact">{s['cta']}</a><a class="btn b2" href="{ancre2}">{lien2}</a></p>
  <div class="vis">{scene(*VISUELS[s['slug']], r, 1000, True, 'vu')}</div>
  <ul class="pts">{''.join(f'<li>{p}</li>' for p in s['points'])}</ul>
</section>

{suite}'''


def pages():
    """Pages à écrire : dict(out, title, desc, body, jsonld, notes, fil)."""
    out = []
    for s in SERVICES:
        s = {**s, 'desc': chiffrer(s['desc']), 'points': [chiffrer(p) for p in s['points']]}
        b = typo(chiffrer(corps(s, '../')))
        notes = [NOTE_VISUELS] + ([NOTES[s['slug']]] if s['slug'] in NOTES else []) + [NOTE_MARQUES]
        out.append(dict(out=f'{s["slug"]}/index.html', title=s['titre'], desc=s['desc'], body=b, jsonld=jsonld(s, b), notes=notes, fil=s['court']))
    return out
