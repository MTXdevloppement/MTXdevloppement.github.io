# Pages de service (version 5.7, décembre 2026) : une vraie page par expertise, pour que chacune puisse être trouvée
# sur Google avec sa propre requête (« création site internet Menton », « carte de fidélité Apple Wallet »…).
# L’accueil reste la vitrine interactive ; ces pages en sont le texte complet, au gabarit des pages de texte.
# Tout ce qui est affirmé ici figure déjà sur l’accueil (index.html) ou dans llms.txt : garder les deux cohérents.
# Construites par construire.py. Les questions fréquentes sont reprises à l’identique dans le JSON-LD FAQPage.
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gabarit import O, MARQUE, jsonld, fil

STUDIO = {'@id': O + '#studio'}
ZONE = [{'@type': 'City', 'name': 'Menton'}, {'@type': 'AdministrativeArea', 'name': 'Alpes-Maritimes'},
        {'@type': 'Country', 'name': 'France'}]


def cartes(items):
    return '<div class="svc-grid">' + ''.join(f'<div class="svc-card"><h3>{t}</h3><p>{p}</p></div>' for t, p in items) + '</div>'


def etapes(items):
    return '<ol class="svc-steps">' + ''.join(f'<li><b>{t}</b>{p}</li>' for t, p in items) + '</ol>'


def faq(items):
    return '<div class="faq-list">' + ''.join(
        f'<details class="faq-it"><summary>{q}</summary><p>{a}</p></details>' for q, a in items) + '</div>'


def liens(items):
    return '<ul class="svc-links">' + ''.join(f'<li><a href="{u}">{t}</a></li>' for t, u in items) + '</ul>'


def texte(h):
    return re.sub(r'<[^>]+>', '', h)


METHODE = [
    ('Échange', 'Réponse sous 24 h ouvrées, puis une heure pour comprendre votre besoin. Gratuit.'),
    ('Devis', 'Gratuit, à prix fixe, avec la date de livraison écrite.'),
    ('Maquette et réalisation', 'Une maquette interactive d’abord. Rien n’avance sans votre accord.'),
    ('Lancement', 'Mise en ligne, prise en main, puis suivi et évolutions.'),
]

AUTRES = {
    'sites-internet': ('Création de site internet', 'sites-internet/'),
    'fidelite': ('Carte de fidélité digitale', 'fidelite/'),
    'applications': ('Applications iPhone, iPad et Mac', 'applications/'),
    'intelligence-artificielle': ('Solutions IA', 'intelligence-artificielle/'),
}


def gabarit_service(s):
    """Corps d’une page de service : en-tête, sections, questions, autres services, appel à l’action."""
    autres = [(t, '{{ROOT}}' + u) for k, (t, u) in AUTRES.items() if k != s['cle']]
    corps = ''.join(f'\n      <h2{(" id=" + chr(34) + i + chr(34)) if i else ""}>{t}</h2>\n      {h}' for i, t, h in s['sections'])
    return f"""  <div class="doc-in svc">
    <p class="eyebrow"><a href="{{{{HOME}}}}">{MARQUE}</a> · {s['rubrique']}</p>
    <h1 class="h-l">{s['h1']}</h1>
    <p class="lead">{s['chapo']}</p>
    <div class="doc-actions">
      <a class="btn btn-blue" href="{{{{HOME}}}}#contact">Demander un devis gratuit</a>
      <a class="more" href="{s['demo'][1]}">{s['demo'][0]}</a>
    </div>

    <div class="doc-body">{corps}

      <h2 id="questions">Questions fréquentes</h2>
      {faq(s['faq'])}

      <h2>Les autres expertises du studio</h2>
      <p>Un seul interlocuteur pour le site, la carte de fidélité, l’application et l’IA : ils sont pensés pour fonctionner ensemble.</p>
      {liens(autres + [('Toutes les réalisations', '{{HOME}}#realisations')])}

      <div class="svc-end">
        <h2>{s['fin'][0]}</h2>
        <p>{s['fin'][1]}</p>
        <div class="doc-actions"><a class="btn btn-blue" href="{{{{HOME}}}}#contact">Démarrer un projet</a><a class="more" href="mailto:{{{{EMAIL}}}}">{{{{EMAIL}}}}</a></div>
      </div>
    </div>
  </div>"""


def donnees(s):
    adresse = O + s['out'][:-len('index.html')]
    return jsonld(
        {'@type': 'WebPage', '@id': adresse + '#page', 'url': adresse, 'name': s['title'], 'description': s['desc'],
         'inLanguage': 'fr-FR', 'isPartOf': {'@id': O + '#site'}, 'about': {'@id': adresse + '#service'}},
        {'@type': 'Service', '@id': adresse + '#service', 'name': s['service'][0], 'serviceType': s['service'][1],
         'description': s['desc'], 'url': adresse, 'provider': STUDIO, 'areaServed': ZONE},
        fil((MARQUE, O), (s['rubrique'], adresse)),
        {'@type': 'FAQPage', '@id': adresse + '#faq', 'inLanguage': 'fr-FR', 'mainEntity': [
            {'@type': 'Question', 'name': texte(q), 'acceptedAnswer': {'@type': 'Answer', 'text': texte(a)}}
            for q, a in s['faq']]})


SERVICES = [
    # ------------------------------------------------------------------ Sites internet
    dict(cle='sites-internet', out='sites-internet/index.html', rubrique='Sites web',
         title='Création de site internet à Menton · MTX Studio',
         desc='Création de site vitrine, de réservation ou de boutique en ligne à Menton, sur la Côte d’Azur et partout en France. Sur mesure. Devis gratuit sous 24 h.',
         service=('Création de sites web', 'Création de site internet'),
         h1='Création de site internet à Menton.',
         chapo='Site vitrine, site avec réservation ou commande, boutique en ligne : dessiné et codé sur mesure, rapide sur téléphone et prêt pour Google. À Menton, sur la Côte d’Azur et partout en France.',
         demo=('Voir l’exemple interactif', '{{HOME}}#sites-web'),
         sections=[
             ('formules', 'Le site qu’il faut, à la taille de votre activité.',
              '<p>Chaque site part de votre activité : ce que vos clients cherchent, ce qu’ils doivent pouvoir faire en trente secondes, et ce qui vous distingue de la vitrine d’à côté. Aucun modèle acheté : le design est dessiné pour vous.</p>'
              + cartes([
                  ('Site d’une page', 'Pour être trouvé et contacté : qui vous êtes, ce que vous faites, où et quand. L’essentiel, bien fait. Souvent le bon choix pour un artisan ou un indépendant.'),
                  ('Site vitrine', 'Toute votre activité sur quelques pages : services, carte ou catalogue, équipe, accès. Le format le plus courant pour un commerce, un restaurant ou un cabinet.'),
                  ('Site avec réservation ou commande', 'Prise de rendez-vous, réservation de table ou commande à retirer : vos clients agissent à toute heure, vous recevez une demande claire.'),
                  ('Boutique en ligne', 'Paiement, stocks, commandes et livraisons. Vous gérez vos produits vous-même, sans dépendre du studio.'),
                  ('Pour les particuliers', 'Portfolio, site d’événement, blog : un design à votre image, avec galerie photo ou vidéo.'),
                  ('Refonte d’un site existant', 'Votre site actuel est lent, daté ou illisible sur téléphone ? Il est refait <a href="#refonte">sans perdre sa place sur Google</a>.'),
              ])),
             ('', 'Compris dans chaque site.',
              '<p>Quel que soit le site, ces points font partie du travail. Ce ne sont pas des options.</p>'
              + cartes([
                  ('Design sur mesure', 'Chaque écran est dessiné pour votre marque : votre site ne ressemble à aucun autre.'),
                  ('Pensé pour le téléphone', 'Lisible et utilisable au pouce, sur mobile, tablette et ordinateur.'),
                  ('Rapide', 'Des pages légères et des images optimisées, qui se chargent vite même avec une connexion moyenne.'),
                  ('Référencement de base', 'Titres, descriptions, plan du site, données structurées, et votre fiche Google reliée au site.'),
                  ('Mise en ligne', 'Faite par le studio. Pour un site professionnel, le nom de domaine et l’hébergement sont compris la première année.'),
                  ('À vous, pour de bon', 'Nom de domaine, code source, comptes et contenus à votre nom. Aucun abonnement imposé.'),
                  ('Prise en main', 'Au lancement, vous apprenez à vous servir de votre site. Ensuite, suivi et évolutions si vous le souhaitez.'),
                  ('Garantie', 'Pour un site professionnel, trois mois de garantie après la mise en ligne.'),
              ])),
             ('refonte', 'Refonte : votre site, refait sans perdre votre place sur Google.',
              '<p>Un site qui ne rapporte plus de contacts se refait en gardant ce qui marche : vos contenus, les adresses de vos pages, votre position dans les résultats.</p>'
              + etapes([
                  ('Revue de l’existant', 'Vitesse sur mobile, lisibilité au pouce, pages connues de Google, sécurité, accessibilité, nombre de gestes jusqu’à l’appel : le point est fait avant le devis.'),
                  ('Inventaire', 'Toutes vos pages sont listées, avec un plan de redirection page par page.'),
                  ('Construction à côté', 'Le nouveau site se construit sur une adresse de test. L’ancien reste en ligne jusqu’au bout.'),
                  ('Bascule', 'Mise en ligne, redirections actives, plan du site transmis à Google. Vos e-mails ne sont pas touchés.'),
              ])),
             ('menton', 'Un studio à Menton, pour la Côte d’Azur et toute la France.',
              '<p>MTX Studio est un studio indépendant installé à Menton, dans les Alpes-Maritimes. Que vous soyez à Menton, à Roquebrune-Cap-Martin, à Beausoleil, à Monaco, à Nice ou ailleurs en France, le projet se déroule de la même façon : en visio et par e-mail, avec un seul interlocuteur, la personne qui conçoit et code votre site.</p>'
              '<p>Pour un commerce de proximité, le site est construit pour la recherche locale : votre métier et votre ville dans les titres, vos horaires et votre adresse lisibles par Google, et votre fiche Google reliée au site. C’est ce qui fait apparaître un commerce quand un voisin cherche « boulangerie Menton » ou « coiffeur près de moi ».</p>'),
             ('methode', 'Simple, du début à la fin.', etapes(METHODE)),
         ],
         faq=[
             ('Combien coûte un site internet ?', 'Le prix dépend du nombre de pages, des fonctions (réservation, boutique) et des contenus à produire. Le devis est gratuit, à prix fixe, envoyé sous 24 h ouvrées. Le paiement peut se faire en trois fois sans frais.'),
             ('Le nom de domaine et l’hébergement sont-ils compris ?', 'Pour un site professionnel, oui, la première année. Le nom de domaine est à votre nom et le reste : aucun abonnement n’est imposé.'),
             ('Mon site sera-t-il bien référencé sur Google ?', 'Chaque site est livré avec un référencement de base soigné : titres, descriptions, données structurées, plan du site et fiche Google reliée au site. Personne ne peut honnêtement promettre une première place, mais un site rapide et bien construit part avec un vrai avantage.'),
             ('Pourrai-je modifier mon site moi-même ?', 'Oui, pour l’essentiel : la prise en main fait partie du lancement. Si vous préférez confier les mises à jour au studio, c’est possible, sans obligation.'),
             ('Que devient mon ancien site pendant une refonte ?', 'Il reste en ligne jusqu’au bout. Le nouveau site se construit sur une adresse de test, puis prend sa place, avec des redirections page par page pour garder votre référencement.'),
             ('Travaillez-vous seulement à Menton ?', 'Non. Le studio est installé à Menton et travaille avec des clients de toute la France, en visio et par e-mail.'),
         ],
         fin=('Parlons de votre site.', 'Décrivez votre activité en quelques lignes, même sans vocabulaire technique. Réponse sous 24 h ouvrées, sans engagement.')),

    # ------------------------------------------------------------------ Fidélité
    dict(cle='fidelite', out='fidelite/index.html', rubrique='Fidélité',
         title='Carte de fidélité digitale Apple et Google Wallet · MTX Studio',
         desc='Carte de fidélité digitale dans Apple Wallet et Google Wallet, sans application à télécharger : tampons, points ou paliers, validation en caisse. Devis gratuit.',
         service=('Cartes de fidélité digitales', 'Programme de fidélité'),
         h1='Carte de fidélité digitale, dans Apple Wallet et Google Wallet.',
         chapo='Vos clients scannent un QR code, la carte rejoint leur téléphone. Sans application à télécharger, sans changer de caisse.',
         demo=('Essayer la carte', '{{HOME}}#fidelite'),
         sections=[
             ('fonctionnement', 'Comment ça marche.', etapes([
                 ('Le client scanne un QR code', 'La carte s’ajoute à Apple Wallet (iPhone) ou à Google Wallet (Android). Aucune app à télécharger.'),
                 ('Vous validez en caisse', 'Un iPhone ou un iPad scanne la carte : tampon, points ou palier, sans changer de caisse.'),
                 ('La récompense arrive', 'Une notification prévient le client, seulement s’il l’a acceptée.'),
                 ('Vous suivez vos visites', 'Un tableau de bord des passages, des récompenses et du taux de retour.'),
             ])),
             ('mecaniques', 'Tampons, points ou paliers : une carte pour chaque commerce.',
              '<p>Logo, couleurs, mécanique et récompense : la carte prend l’allure de votre enseigne et le rythme de vos clients. Boulangerie, coiffeur, pizzeria, fleuriste, épicerie fine, salle de sport : chaque métier a la sienne.</p>'
              + cartes([
                  ('Tampons', 'Un tampon par passage, une récompense au bout : la formule des achats fréquents, comme le café ou le pain du jour.'),
                  ('Points', 'Des points qui s’accumulent jusqu’à la récompense, pour les paniers variables.'),
                  ('Paliers', 'Des statuts qui montent avec les visites, pour une clientèle d’habitués.'),
                  ('Plusieurs boutiques', 'Une carte commune à tous vos établissements, ou une carte par boutique. Un seul tableau de bord les suit et les compare.'),
              ])),
             ('options', 'Plus qu’une carte à tampons.',
              '<p>Offres, parrainage, relances, avis Google : la carte fait revenir vos clients, et ne prévient que ceux qui l’ont accepté.</p>'
              + cartes([
                  ('Offres et coupons', 'L’offre de la semaine ou un dessert offert apparaît dans la carte, avec sa date de fin. Elle s’efface une fois utilisée.'),
                  ('Jeu de bienvenue', 'Dès l’ajout de la carte, une roue ou un ticket à gratter : une partie par carte, gratuite et sans obligation d’achat. Vous fixez les lots et leurs chances.'),
                  ('Parrainage', 'Un client fait découvrir la carte à un proche : chacun reçoit un bonus à la première visite du filleul.'),
                  ('Anniversaires', 'Le jour J, une attention part toute seule vers les clients qui ont donné leur date de naissance.'),
                  ('Relances ciblées', 'Les clients qui ne sont pas revenus depuis un mois reçoivent une invitation. Vous choisissez qui, quand et quoi.'),
                  ('Rappel à proximité', 'Quand un client passe près de votre commerce, son téléphone peut afficher la carte sur l’écran verrouillé. Sa position n’est envoyée à personne.'),
                  ('Avis Google', 'Juste après l’ajout de la carte, le client est invité à laisser un avis. Jamais contre une récompense : Google l’interdit.'),
                  ('Le kit du comptoir', 'Affiche, chevalet et autocollant de vitrine, dessinés à vos couleurs par le studio : le QR code se repère d’un coup d’œil.'),
                  ('Des chiffres utiles', 'Taux de retour, récompenses utilisées, clients à relancer, effet de chaque offre : vous voyez ce qui marche, semaine après semaine.'),
                  ('Le bon canal', 'Notification Wallet, e-mail ou SMS : chaque client choisit comment être prévenu, et peut changer d’avis à tout moment.'),
              ])),
             ('donnees', 'Vos clients, vos données.',
              '<p>Les données sont limitées au nécessaire et servent à votre seul commerce, conformément au RGPD. Aucun message ne part sans l’accord du client. Votre fichier clients vous appartient : vous l’exportez à tout moment.</p>'
              '<p>La carte fonctionne seule, ou reliée à <a href="{{ROOT}}sites-internet/">votre site</a> et à <a href="{{ROOT}}applications/">votre application</a> : inscription en ligne, solde de points, offres.</p>'),
             ('methode', 'Simple, du début à la fin.', etapes(METHODE)),
         ],
         faq=[
             ('Mes clients doivent-ils télécharger une application ?', 'Non. La carte s’ajoute à Apple Wallet sur iPhone ou à Google Wallet sur Android, en scannant un QR code au comptoir ou depuis votre site.'),
             ('Faut-il changer de caisse ou acheter du matériel ?', 'Non. Un iPhone ou un iPad suffit pour scanner la carte et valider un passage. Votre caisse reste la même.'),
             ('Mes employés peuvent-ils valider les passages ?', 'Oui. Chaque personne de l’équipe valide avec son propre code, et chaque passage est enregistré à son nom. Un second passage juste après le premier demande une confirmation : pas de tampon en double.'),
             ('Tampons, points ou paliers : comment choisir ?', 'Les tampons conviennent aux achats fréquents (café, boulangerie), les points aux paniers variables, les paliers aux clientèles d’habitués. On choisit ensemble lors du premier échange.'),
             ('Comment envoyer une offre à mes clients ?', 'Depuis le tableau de bord : l’offre apparaît dans la carte, et une notification, un e-mail ou un SMS prévient les clients qui l’ont accepté.'),
             ('Comment fonctionne le rappel à proximité ?', 'La carte connaît l’adresse de votre commerce. Quand le client passe à proximité, son téléphone peut afficher la carte sur l’écran verrouillé, avec votre message. C’est le téléphone qui le détecte : sa position n’est envoyée ni à vous, ni au studio.'),
             ('Puis-je modifier ma carte après son lancement ?', 'Oui. Couleurs, récompense ou message : les cartes déjà installées chez vos clients se mettent à jour d’elles-mêmes.'),
             ('Que deviennent les données de mes clients ?', 'Elles sont limitées au nécessaire et servent à votre seul commerce, conformément au RGPD. Aucun message ne part sans l’accord du client. Votre fichier clients vous appartient : vous l’exportez à tout moment.'),
             ('Combien coûte une carte de fidélité ?', 'Le prix dépend de la mécanique et des options choisies. Le devis est gratuit, à prix fixe, envoyé sous 24 h ouvrées.'),
         ],
         fin=('Une carte pour votre commerce ?', 'Dites quel est votre commerce et ce que vous aimeriez offrir à vos habitués. Réponse sous 24 h ouvrées, sans engagement.')),

    # ------------------------------------------------------------------ Applications
    dict(cle='applications', out='applications/index.html', rubrique='Applications',
         title='Création d’application iPhone, iPad et Mac · MTX Studio',
         desc='Création d’applications iPhone, iPad et Mac et d’applications web sur mesure, de la maquette interactive à la publication sur l’App Store. Devis gratuit.',
         service=('Applications iPhone, iPad et Mac', 'Développement d’applications'),
         h1='Applications iPhone, iPad et Mac sur mesure.',
         chapo='Une app pour vos clients, l’outil de votre équipe ou votre propre idée : conçue et codée au studio, de la maquette interactive à la publication sur l’App Store.',
         demo=('Voir les réalisations', '{{HOME}}#realisations'),
         sections=[
             ('types', 'Une app pour chaque usage.',
              '<p>Des applications construites autour de votre façon de travailler, sur les appareils Apple et sur le web.</p>'
              + cartes([
                  ('Une app pour vos clients', 'Commande ou réservation en deux gestes, espace client, carte de fidélité intégrée : votre commerce sur l’écran d’accueil de vos meilleurs clients.'),
                  ('Un outil pour votre équipe', 'Planning, stock, devis, interventions : l’application interne taillée pour votre façon de travailler.'),
                  ('Un logiciel Mac sur mesure', 'Le logiciel métier qui remplace les tableurs et les outils mal ajustés, comme <a href="{{ROOT}}realisations/volta/">Volta</a> pour un service électricité.'),
                  ('Une application web', 'Accessible depuis un navigateur, sur ordinateur comme sur téléphone, pour vos équipes ou vos clients.'),
                  ('Pour les particuliers', 'Suivi personnel, organisation, premier MVP : une interface simple et claire, et un accompagnement au lancement.'),
                  ('Au poignet, sur Apple Watch', 'En complément d’une app iPhone, comme <a href="{{ROOT}}realisations/foulee/">GoRun</a> : l’information utile d’un coup d’œil.'),
              ])),
             ('natif', 'Tout ce que l’iPhone et le Mac savent faire.',
              '<p>Une app native est écrite pour l’iPhone, l’iPad et le Mac avec les outils d’Apple. Elle profite directement des fonctions du système :</p>'
              + cartes([
                  ('Widgets et notifications', 'Une information utile sur l’écran d’accueil ou l’écran verrouillé, au bon moment.'),
                  ('Hors ligne', 'L’app reste utilisable sans réseau. Plusieurs apps du studio fonctionnent sans compte ni serveur.'),
                  ('iCloud', 'Les mêmes données sur l’iPhone, l’iPad et le Mac.'),
                  ('Confidentialité', 'Des données qui restent sur l’appareil, et rien de collecté qui ne serve à l’app.'),
                  ('Siri et Raccourcis', 'Les actions courantes accessibles à la voix ou depuis un raccourci.'),
                  ('IA sur l’appareil', 'Résumer, rédiger, classer : des fonctions d’IA qui tournent sur l’appareil, sans envoyer vos données ailleurs. Voir les <a href="{{ROOT}}intelligence-artificielle/">solutions IA</a>.'),
              ])),
             ('etapes', 'De l’idée à l’App Store.',
              '<p>Vous essayez l’app à chaque étape, sur votre propre téléphone.</p>'
              + etapes([
                  ('Échange', 'Une heure, gratuite, pour comprendre ce que l’app doit faire, pour qui, et sur quels appareils.'),
                  ('Devis', 'Gratuit, à prix fixe, avec la date de livraison écrite.'),
                  ('Maquette interactive', 'Les écrans principaux, cliquables, à essayer et à valider avant le développement.'),
                  ('Développement', 'Des versions de test installées sur votre iPhone avec TestFlight. Rien n’avance sans votre accord.'),
                  ('Publication', 'L’app est publiée à votre nom sur l’App Store, puis suivie et mise à jour.'),
              ])),
             ('realisations', 'Treize apps et outils conçus au studio.',
              '<p>Chacun est montré par son film et par des captures d’écran de l’app réelle.</p>{{REALISATIONS}}'),
         ],
         faq=[
             ('Combien coûte une application ?', 'Le prix dépend du nombre d’écrans, des appareils visés et des données à gérer (comptes, synchronisation, paiements). Chaque app est chiffrée après un premier échange gratuit : le devis est gratuit, à prix fixe, envoyé sous 24 h ouvrées.'),
             ('Développez-vous des applications Android ?', 'Non. Le studio développe des apps natives pour iPhone, iPad et Mac. Pour toucher aussi les téléphones Android, une application web est possible : elle s’ouvre dans le navigateur de n’importe quel appareil.'),
             ('L’application sera-t-elle à mon nom ?', 'Oui. L’app est publiée à votre nom, et le code source, les comptes et les contenus vous appartiennent. Aucun abonnement n’est imposé.'),
             ('Puis-je tester l’application avant sa sortie ?', 'Oui. Une maquette interactive est validée avant le développement, puis les versions de test s’installent sur votre iPhone avec TestFlight.'),
             ('Et après la publication ?', 'Le studio assure le suivi et les évolutions : corrections, nouvelles fonctions, compatibilité avec les nouvelles versions du système.'),
         ],
         fin=('Une idée d’application ?', 'Racontez ce qu’elle doit faire et pour qui. Réponse sous 24 h ouvrées, sans engagement.')),

    # ------------------------------------------------------------------ IA
    dict(cle='intelligence-artificielle', out='intelligence-artificielle/index.html', rubrique='Solutions IA',
         title='IA pour entreprise : assistants et automatisations · MTX Studio',
         desc='Intelligence artificielle sur mesure : assistant qui connaît vos documents, chatbot client, devis préparés, tri des e-mails. IA locale possible. Devis gratuit.',
         service=('Solutions IA', 'Intelligence artificielle'),
         h1='Une IA utile pour votre activité.',
         chapo='Des assistants qui connaissent votre activité et automatisent ce qui vous fait perdre du temps. Sous votre contrôle, et vos données peuvent rester chez vous.',
         demo=('Voir l’exemple interactif', '{{HOME}}#ia'),
         sections=[
             ('usages', 'Des tâches précises, pas de promesse magique.',
              '<p>Ce qui vous prend du temps aujourd’hui et qu’une IA fait bien, pour les professionnels comme pour les particuliers.</p>'
              + cartes([
                  ('Un assistant qui connaît vos documents', 'Procédures, contrats, fiches produits : posez une question, obtenez la réponse et le passage d’où elle vient, comme dans <a href="{{ROOT}}realisations/knowledge-ai/">Knowledge AI</a>.'),
                  ('Un chatbot pour vos clients', 'Horaires, disponibilités, questions courantes : vos clients ont une réponse à toute heure, à partir de vos propres informations.'),
                  ('Des devis préparés', 'L’IA lit la demande et vos tarifs, prépare le devis. Vous relisez, vous envoyez.'),
                  ('E-mails et documents triés', 'Les messages entrants classés, les factures rangées, l’administratif allégé.'),
                  ('La parole transformée en notes', 'Mémos vocaux transcrits, puis tâches, dates, personnes et décisions relevées, comme dans <a href="{{ROOT}}realisations/steno/">Sténo</a>.'),
                  ('Pour les particuliers', 'Assistant personnel, tâches administratives simplifiées, prise en main guidée.'),
              ])),
             ('donnees', 'Où vont vos données ?',
              '<p>La question est réglée au début du projet, avant toute réalisation.</p>'
              + cartes([
                  ('IA sur l’appareil', 'Quand il le faut, le modèle tourne sur votre ordinateur ou votre téléphone : vos données restent chez vous.'),
                  ('Appuyée sur vos documents', 'L’assistant répond à partir de vos informations, pas de généralités trouvées ailleurs.'),
                  ('Branchée à vos outils', 'L’IA s’intègre à votre site, à votre application ou à vos logiciels, au lieu d’ajouter un outil de plus.'),
                  ('Vous gardez la main', 'Pour ce qui engage votre activité, comme un devis ou une réponse à un client, l’IA prépare et vous validez.'),
              ])),
             ('realisations', 'De l’IA déjà au travail.',
              '<p>Trois réalisations du studio où l’IA fait une tâche précise :</p>'
              + cartes([
                  ('Knowledge AI', 'Une recherche documentaire où chaque affirmation porte le numéro de sa source, avec un modèle d’IA qui tourne sur le Mac. <a href="{{ROOT}}realisations/knowledge-ai/">Voir Knowledge AI</a>'),
                  ('Sténo', 'Des mémos vocaux transformés en notes sur l’iPhone, sans que rien ne le quitte. <a href="{{ROOT}}realisations/steno/">Voir Sténo</a>'),
                  ('Triade', 'Traitement de texte, tableur et présentation, avec un assistant de rédaction qui fonctionne sur l’appareil. <a href="{{ROOT}}realisations/triade/">Voir Triade</a>'),
              ])),
             ('methode', 'Simple, du début à la fin.', etapes(METHODE)),
         ],
         faq=[
             ('À quoi peut servir l’IA dans une petite entreprise ?', 'À répondre aux questions courantes des clients, à préparer des devis, à trier les e-mails et les documents, à retrouver une information dans vos fichiers. Le premier échange, gratuit, sert à repérer les tâches où elle vous ferait vraiment gagner du temps.'),
             ('Mes données restent-elles confidentielles ?', 'Le choix se fait au début du projet. Une IA sur l’appareil est possible : le modèle tourne alors sur votre ordinateur ou votre téléphone, et vos données restent chez vous.'),
             ('L’IA peut-elle se tromper ?', 'Oui, et il faut le prévoir. C’est pourquoi l’assistant s’appuie sur vos documents, et que vous relisez ce qui engage votre activité, comme un devis, avant tout envoi.'),
             ('Combien coûte une solution IA ?', 'Le prix dépend de la tâche à confier à l’IA, des documents et des outils à relier. Le devis est gratuit, à prix fixe, envoyé sous 24 h ouvrées.'),
             ('Faut-il des connaissances techniques ?', 'Non. La solution est installée et branchée à vos outils par le studio, avec une prise en main guidée.'),
         ],
         fin=('Une tâche à confier à l’IA ?', 'Décrivez ce qui vous fait perdre du temps aujourd’hui. Réponse sous 24 h ouvrées, sans engagement.')),
]


def pages(liste_realisations=''):
    """Pages de service prêtes pour gabarit.page(). `liste_realisations` : liens vers les pages des réalisations."""
    res = []
    for s in SERVICES:
        body = gabarit_service(s).replace('{{REALISATIONS}}', liste_realisations)
        res.append(dict(out=s['out'], title=s['title'], desc=s['desc'], body=body, head=donnees(s)))
    return res
