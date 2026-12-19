# Pages exigées pour publier les apps sur l'App Store : une politique de confidentialité par app
# (realisations/<app>/confidentialite/) et une page d'assistance commune (assistance/).
# Les données décrites ici viennent du code des apps (autorisations Info.plist, frameworks, absence de réseau
# et de SDK tiers), relu le 26 novembre 2026. Si une app change (pub, compte, serveur, statistiques), mettre
# à jour sa fiche AVANT de publier la nouvelle version.
# Les politiques de confidentialité gardent leur adresse historique (/realisations/<app>/confidentialite/), déclarée
# dans App Store Connect : ne pas la changer. Depuis la version 5 elles suivent le gabarit des pages de texte
# (gabarit.py), comme la page d’assistance. Construites par construire.py.
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gabarit import mailto, EMAIL as MAIL, MARQUE

MAJ = '26 novembre 2026'          # contenu des politiques (données traitées par les apps) ; clé maj= pour une app relue plus tard
MAJ_ASSISTANCE = '14 décembre 2026'
EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'

def mail(app, objet):
    return mailto(f'{objet} · {app}', f'Bonjour,\n\nApp : {app}\nAppareil et version du système :\n\nMa question ou le problème rencontré :\n\n')

# Chaque app : nom, dossier du site, appareils, ce qu'elle fait, autorisations (nom affiché par le système,
# usage, où restent les données), données stockées, services Apple concernés, suppression.
APPS = [
    dict(slug='foulee', nom='GoRun', appareils='iPhone et Apple Watch', systeme='iOS 27 et watchOS 27 ou plus récents',
         resume='GoRun enregistre vos courses (tracé, distance, allure, fréquence cardiaque) et vous fait courir contre votre record.',
         autorisations=[
             ('Position', 'Tracer la course, mesurer la distance et l’allure, y compris écran verrouillé pendant une course en cours.', 'Sur l’appareil'),
             ('Santé (lecture)', 'Afficher vos pas, votre activité, votre fréquence cardiaque, vos calories et les courses enregistrées par d’autres apps.', 'Dans l’app Santé d’Apple'),
             ('Santé (écriture)', 'Enregistrer vos courses et leur tracé dans l’app Santé, si vous l’acceptez.', 'Dans l’app Santé d’Apple'),
             ('Mouvements et forme', 'Mesurer vos pas et votre cadence pendant la course.', 'Sur l’appareil'),
             ('Photos (ajout seulement)', 'Enregistrer l’image d’une course dans Photos, quand vous le demandez. L’app ne lit pas votre photothèque.', 'Dans votre photothèque'),
         ],
         stockage='Vos courses, records et réglages sont enregistrés sur l’iPhone et l’Apple Watch, qui se les échangent directement. Un export GPX n’est créé que si vous le demandez, et vous choisissez où l’envoyer.',
         apple='Les données de Santé sont gérées par Apple dans l’app Santé, chiffrées sur l’appareil. Vous pouvez à tout moment retirer l’accès de GoRun dans Réglages > Santé > Accès aux données et appareils.',
         suppression='Supprimez une course depuis l’app, ou supprimez l’app pour effacer toutes ses données. Les courses déjà écrites dans Santé se suppriment depuis l’app Santé.'),
    dict(slug='space', nom='Space', appareils='iPhone', systeme='iOS 18 ou plus récent',
         resume='Space est un jeu d’arcade à un doigt, sans compte.',
         autorisations=[],
         stockage='Votre progression (meilleur score, gemmes, missions, réglages) est enregistrée sur l’iPhone.',
         apple=None,
         note='La version actuelle n’affiche aucune publicité réelle et ne contient aucun outil publicitaire, de mesure d’audience ou de suivi. Si une version future intègre de la publicité, cette page sera mise à jour avant sa publication et l’app vous demandera votre accord quand la loi l’exige.',
         suppression='Supprimez l’app pour effacer votre progression.'),
    dict(slug='viewer', nom='MTX Viewer', appareils='iPhone et iPad', systeme='iOS 27 ou plus récent',
         resume='MTX Viewer ouvre un site web, un dossier de site ou un serveur de développement pour l’inspecter sur un vrai appareil.',
         autorisations=[
             ('Réseau local', 'Afficher les sites servis depuis votre ordinateur (serveur de développement) sur le même réseau.', 'Rien n’est conservé par le studio'),
             ('Photos (ajout seulement)', 'Enregistrer les captures d’écran de vos sites dans Photos, quand vous le demandez.', 'Dans votre photothèque'),
         ],
         stockage='Votre bibliothèque de sites (adresses, dossiers importés, réglages) reste sur l’appareil.',
         apple=None,
         note='Quand vous ouvrez un site, votre appareil se connecte directement à ce site, comme dans un navigateur : ce site reçoit les informations techniques habituelles (adresse IP, type d’appareil) et applique sa propre politique de confidentialité.',
         suppression='Retirez un site de la bibliothèque depuis l’app, ou supprimez l’app pour tout effacer.'),
    # Version Mac (dépôt triade-macos, relu le 9 décembre 2026) : seules autorisations = accès aux dossiers
    # (Info.plist de scripts/compiler.sh). Ni appareil photo, ni Touch ID, ni Photos, ni réseau, ni assistant IA.
    dict(slug='triade', nom='Triade', appareils='iPhone, iPad et Mac', systeme='iOS 27 et macOS 27 ou plus récents',
         maj='9 décembre 2026',
         resume='Triade réunit traitement de texte, tableur et présentation, hors ligne, sur iPhone, iPad et Mac. Sur iPhone et iPad, un assistant de rédaction fonctionne sur l’appareil.',
         autorisations=[
             ('Appareil photo (iPhone et iPad)', 'Numériser un document papier pour le transformer en texte modifiable. La reconnaissance du texte se fait sur l’appareil.', 'Sur l’appareil'),
             ('Face ID (iPhone et iPad)', 'Verrouiller Triade si vous activez cette option. Votre visage est vérifié par iOS : l’app ne reçoit qu’une réponse « oui » ou « non ».', 'Géré par iOS'),
             ('Photos (sélection, iPhone et iPad)', 'Insérer une image que vous choisissez. L’app ne voit que les images sélectionnées. Sur Mac, l’image se choisit dans la fenêtre d’ouverture de fichiers.', 'Dans vos documents'),
             ('Dossiers (Mac)', 'Ouvrir et enregistrer les documents que vous choisissez, dans le Bureau, Documents, Téléchargements ou sur un volume externe ou réseau. Sur Mac, Triade n’utilise ni l’appareil photo, ni Touch ID, ni la photothèque.', 'Sur le Mac'),
         ],
         stockage='Vos documents restent sur votre appareil, à l’emplacement où vous les enregistrez, tout comme vos réglages et vos signatures. Sur iPhone et iPad, l’assistant de rédaction utilise le modèle d’Apple Intelligence qui tourne sur l’appareil : vos textes ne sont envoyés à aucun serveur du studio ni à un service d’IA en ligne. La version Mac ne contient pas d’assistant et ne se connecte à rien.',
         apple=None,
         suppression='Supprimez vos documents depuis l’app, l’app Fichiers ou le Finder. Sur iPhone et iPad, supprimer l’app efface aussi ses réglages et ses signatures. Sur Mac, vos signatures sont rangées dans le dossier Bibliothèque › Application Support › Triade de votre compte : supprimez-le pour les effacer.'),
    dict(slug='kompagnion', nom='Kompagnion', appareils='iPhone', systeme='iOS 27 ou plus récent',
         resume='Kompagnion réunit clients, projets, demandes et documents d’une petite entreprise dans l’iPhone.',
         autorisations=[
             ('Photos (sélection)', 'Joindre une image que vous choisissez (logo, pièce jointe). L’app ne voit que les images sélectionnées.', 'Sur l’appareil'),
         ],
         stockage='Les fiches clients, projets, demandes et documents que vous saisissez sont enregistrés uniquement sur l’iPhone. Ces informations peuvent concerner vos propres clients : vous en restez responsable, et le studio n’y a jamais accès.',
         apple=None,
         suppression='Supprimez une fiche depuis l’app, ou supprimez l’app pour tout effacer.'),
    # Apps ajoutées le 14 décembre 2026. Leurs pages ont été écrites avec des tournures propres à chaque app :
    # les clés optionnelles (voici, bref, autorisations_html, achats) les reproduisent mot pour mot.
    dict(slug='tirelire', nom='Tirelire', appareils='iPhone', systeme='iOS 27.2 ou plus récent', maj='14 décembre 2026',
         resume='Tirelire vous aide à planifier et atteindre vos objectifs d’épargne, sans compte.',
         bref=['Tirelire ne collecte aucune donnée pour MTX Studio&#8239;: pas de compte, pas de serveur, pas de statistiques, pas de publicité.',
               'L’app ne se connecte pas à votre banque et n’accède pas à Internet.',
               'Rien n’est vendu, loué ni partagé avec des tiers.'],
         autorisations=[],
         autorisations_html='<p>Seulement les <strong>notifications</strong>, si vous les activez, pour vous rappeler vos versements prévus. Les rappels sont programmés sur l’iPhone, sans serveur de notifications.</p>',
         stockage='Vos objectifs, montants, versements, catégories et réglages sont enregistrés sur l’iPhone, dans l’espace de l’app et de ses widgets. Les montants sont ceux que vous saisissez vous-même.',
         apple=None,
         suppression='Supprimez l’app pour effacer vos objectifs et vos versements.'),
    dict(slug='escale', nom='Escale', appareils='iPhone', systeme='iOS 27 ou plus récent', maj='14 décembre 2026',
         resume='Escale est un carnet de voyage privé, sans compte ni serveur.',
         bref=['Escale ne collecte aucune donnée pour MTX Studio&#8239;: pas de compte, pas de serveur, pas de statistiques, pas de publicité.',
               'Vos réservations, votre programme, vos dépenses, vos parcours et vos souvenirs restent sur votre appareil.',
               'Les achats Escale+ passent par l’App Store&#8239;: le paiement est traité par Apple.'],
         autorisations=[],
         autorisations_html='''<ul>
        <li><strong>Position</strong>&#8239;: tracer votre parcours quand vous démarrez le suivi, y compris écran verrouillé. Le tracé est enregistré sur l’appareil.</li>
        <li><strong>Photos</strong>&#8239;: retrouver les photos prises pendant vos voyages pour les ranger par jour. Elles ne quittent pas l’appareil.</li>
        <li><strong>Face ID ou Touch ID</strong>&#8239;: verrouiller votre carnet si vous activez le verrouillage. La vérification est faite par iOS&#8239;: Escale n’a jamais accès à vos données biométriques.</li>
      </ul>
      <p>Vous pouvez refuser ou retirer chaque autorisation à tout moment dans les Réglages de l’iPhone.</p>''',
         stockage='Vos voyages, réservations, programme jour par jour, valise, budget, comptes entre amis, parcours GPS et souvenirs sont enregistrés sur l’iPhone, dans l’espace de l’app.',
         achats='Les abonnements et l’achat à vie Escale+ sont gérés par l’App Store. MTX Studio ne reçoit ni votre identité ni vos informations de paiement&#8239;: seulement, de manière anonyme, les rapports de ventes fournis par Apple.',
         apple=None,
         suppression='Supprimez l’app pour effacer vos voyages. Vos abonnements se gèrent dans les Réglages de l’iPhone, rubrique Apple ID.'),
    dict(slug='tiroir', nom='Tiroir', appareils='iPhone', systeme='iOS 27 ou plus récent', maj='14 décembre 2026',
         resume='Tiroir range vos papiers et vous rappelle vos échéances, sans compte ni serveur.',
         bref=['Tiroir ne collecte aucune donnée pour MTX Studio&#8239;: pas de compte, pas de serveur, pas de SDK tiers, pas de publicité, pas de suivi.',
               'Vos papiers, le texte lu dessus, vos échéances et vos dossiers restent sur votre appareil, protégés par le chiffrement d’iOS.',
               'Les achats Tiroir+ passent par l’App Store&#8239;: le paiement est traité par Apple.'],
         autorisations=[],
         autorisations_html='''<ul>
        <li><strong>Caméra</strong>&#8239;: scanner vos papiers. Les images restent sur l’appareil.</li>
        <li><strong>Photos</strong>&#8239;: importer la photo d’un papier (le sélecteur d’iOS ne donne accès qu’aux photos choisies) et enregistrer dans Photos les pages que vous exportez.</li>
        <li><strong>Face ID ou Touch ID</strong>&#8239;: verrouiller Tiroir. La vérification est faite par iOS&#8239;: Tiroir n’a jamais accès à vos données biométriques.</li>
        <li><strong>Notifications</strong>&#8239;: vous rappeler vos échéances. Les rappels sont programmés sur l’appareil, sans serveur.</li>
      </ul>
      <p>Vous pouvez refuser ou retirer chaque autorisation à tout moment dans les Réglages.</p>''',
         stockage='Les pages de vos papiers (images et PDF), le texte lu sur ces pages, les informations que vous validez (titre, catégorie, émetteur, dates, montant, notes), vos échéances, contrats, dossiers et la liste des personnes du foyer sont enregistrés dans l’espace de l’app. Certains papiers contiennent des données sensibles (pièce d’identité, IBAN, santé)&#8239;: Tiroir les masque à l’écran par défaut, et elles ne quittent l’appareil que si vous les partagez vous-même.',
         achats='Les abonnements, l’achat à vie Tiroir+ et l’option de sauvegarde sont gérés par l’App Store. MTX Studio ne reçoit ni votre identité ni vos informations de paiement. Une sauvegarde n’est créée que si vous la demandez, à l’endroit que vous choisissez.',
         apple=None,
         suppression='Supprimez l’app pour effacer vos papiers. Vos abonnements se gèrent dans les Réglages de l’iPhone, rubrique Apple ID.'),
    dict(slug='elan', nom='Élan', appareils='iPhone', systeme='iOS 27 ou plus récent', maj='14 décembre 2026',
         resume='Élan affiche une phrase de motivation par jour dans vos widgets, sans compte.',
         voici='Voici ce que l’app utilise et où vont vos données.',
         bref=['Élan ne collecte aucune donnée pour MTX Studio&#8239;: pas de compte, pas de serveur, pas de statistiques, pas de publicité.',
               'Vos phrases et vos réglages restent sur votre iPhone.',
               'Rien n’est vendu, loué ni partagé avec des tiers.'],
         autorisations=[],
         stockage='Les phrases que vous écrivez, vos catégories préférées, l’historique des phrases déjà affichées et vos réglages sont enregistrés sur l’iPhone, dans l’espace de l’app et de ses widgets.',
         apple=None,
         suppression='Supprimez l’app et ses widgets pour effacer vos phrases et vos réglages.'),
    dict(slug='steno', nom='Sténo', appareils='iPhone et iPad', systeme='iOS 27 ou plus récent', maj='19 décembre 2026',
         resume='Sténo transcrit vos mémos vocaux et en tire l’essentiel, directement sur votre iPhone.',
         bref=['Sténo ne collecte aucune donnée pour MTX Studio&#8239;: pas de compte, pas de serveur, pas de statistiques, pas de publicité.',
               'La transcription et l’analyse de vos mémos se font sur l’appareil&#8239;: Sténo n’envoie rien sur Internet.',
               'Rien n’est vendu, loué ni partagé avec des tiers. Un mémo ou une tâche ne part vers une autre app (Rappels, Calendrier, Notes, Mail…) que si vous le demandez.'],
         autorisations=[],
         autorisations_html='''<ul>
        <li><strong>Micro</strong>&#8239;: enregistrer vos mémos vocaux, uniquement quand vous lancez un enregistrement.</li>
        <li><strong>Rappels</strong>&#8239;: demandé seulement si vous envoyez une tâche vers Rappels, pour la créer dans la liste de votre choix et garder son état coché à jour.</li>
      </ul>
      <p>Pour ajouter un rendez-vous au Calendrier, Sténo ouvre l’éditeur d’iOS&#8239;: aucun accès à votre calendrier n’est demandé, et rien n’y est ajouté sans votre validation. Sténo ne demande pas l’autorisation «&#8239;Reconnaissance vocale&#8239;»&#8239;: la transcription sur l’appareil s’en passe.</p>
      <p>Vous pouvez refuser ou retirer chaque autorisation à tout moment dans les Réglages.</p>''',
         stockage='Vos enregistrements audio, leurs transcriptions et les informations repérées (résumé, tâches, personnes, dates, lieux, montants…) sont enregistrés sur l’iPhone ou l’iPad, dans l’espace de l’app, sans synchronisation iCloud. Par défaut, ils sont aussi exclus de la sauvegarde iCloud de l’appareil&#8239;; une option des réglages de Sténo les y ajoute si vous voulez les retrouver après une restauration.',
         apple='Quand Apple Intelligence est activée, Sténo s’en sert pour analyser vos mémos avec le modèle installé sur l’appareil, jamais avec les serveurs d’Apple (Private Cloud Compute). Pour la transcription, iOS télécharge une fois les ressources vocales du français, sans rien de vos mémos. Les tâches envoyées vers Rappels et les rendez-vous ajoutés au Calendrier sont ensuite gérés par Apple dans ces apps, selon vos réglages iCloud.',
         note='Rien ne sort de Sténo sans un geste de votre part&#8239;: partage, export vers Notes, envoi vers Rappels, ajout au Calendrier, ouverture de Plans, Téléphone, Messages ou Mail. Sur l’écran verrouillé, les widgets masquent le contenu de vos mémos, et l’Activité en direct n’affiche que la durée de l’enregistrement. Pour protéger l’app par Face ID, maintenez son icône puis touchez «&#8239;Exiger Face ID&#8239;»&#8239;: c’est iOS qui s’en charge.',
         suppression='Supprimez un mémo pour effacer son audio, sa transcription et ce qui en a été tiré, ou effacez tout d’un coup depuis les réglages de Sténo. Supprimer l’app efface aussi tout.'),
    dict(slug='mue', nom='Mue', appareils='Mac', systeme='macOS 27 ou plus récent',
         resume='Mue convertit, retouche et range vos fichiers en les glissant, sans quitter le Mac.',
         autorisations=[
             ('Accès aux dossiers (Bureau, Documents, Téléchargements, volumes externes et réseau)', 'Lire le fichier que vous glissez et enregistrer le fichier converti à côté.', 'Sur le Mac'),
         ],
         stockage='Les conversions se font sur le Mac. Aucun fichier n’est envoyé en ligne.',
         apple=None,
         suppression='Supprimez l’app : elle ne garde que ses réglages.'),
]

def table_autorisations(a):
    if a.get('autorisations_html'):
        return a['autorisations_html']
    if not a['autorisations']:
        return f'<p>Aucune. {a["nom"]} ne demande ni position, ni photos, ni micro, ni contacts.</p>'
    rows = ''.join(f'<div><dt>{n}</dt><dd>{u} <span class="muted">Où restent les données&#8239;: {o if o.startswith("Rien") else o[0].lower() + o[1:]}.</span></dd></div>' for n, u, o in a['autorisations'])
    return f'<dl>{rows}</dl>\n      <p>Chaque autorisation est demandée au moment où la fonction sert, et se retire dans les Réglages de l’appareil. Refuser n’empêche pas d’utiliser le reste de l’app.</p>'

ICONES = {'foulee': 'gorun'}      # nom de l’icône dans assets/img/apps/ quand il diffère du dossier

# Apps dont la politique de confidentialité est une page écrite à la main (realisations/<slug>/confidentialite/index.html,
# ajoutées le 14 décembre 2026 sans passer par ce fichier) : elles figurent sur la page d’assistance, mais leur
# politique n’est pas construite ici. construire.py ne fait que tenir à jour le ?v= de leurs fichiers.
MANUELLES = [
    dict(slug='tirelire', nom='Tirelire', appareils='iPhone', systeme='iOS 27.2 ou plus récent'),
    dict(slug='escale', nom='Escale', appareils='iPhone', systeme='iOS 27 ou plus récent'),
    dict(slug='tiroir', nom='Tiroir', appareils='iPhone', systeme='iOS 27 ou plus récent'),
    dict(slug='elan', nom='Élan', appareils='iPhone', systeme='iOS 27 ou plus récent'),
    dict(slug='steno', nom='Sténo', appareils='iPhone et iPad', systeme='iOS 27 ou plus récent'),
]
# Ordre de la page d’assistance : Mue (seule app Mac) en dernier.
ASSISTANCE = [a for a in APPS if a['slug'] != 'mue'] + MANUELLES + [a for a in APPS if a['slug'] == 'mue']

def icone(a, taille=40):
    return f'<img src="{{{{ROOT}}}}assets/img/apps/icone-{ICONES.get(a["slug"], a["slug"])}.webp" alt="" width="{taille}" height="{taille}">'

def de(nom):
    return ('d’' if nom[0] in 'AEIOUYÉÈÊÂÎÔaeiouy' else 'de ') + nom

def page_confidentialite(a):
    nom = a['nom']
    voici = a.get('voici', 'Voici, autorisation par autorisation, ce que l’app utilise et où vont vos données.')
    bref = a.get('bref', [f'{nom} ne collecte aucune donnée pour {MARQUE}&#8239;: pas de compte, pas de serveur, pas de statistiques, pas de publicité.',
                          'Ce que vous enregistrez dans l’app reste sur votre appareil.',
                          'Rien n’est vendu, loué ni partagé avec des tiers.'])
    achats = f'\n\n      <h2>Achats intégrés</h2>\n      <p>{a["achats"]}</p>' if a.get('achats') else ''
    extra = f'\n\n      <h2>Bon à savoir</h2>\n      <p>{a["note"]}</p>' if a.get('note') else ''
    apple = f'\n\n      <h2>Services d’Apple</h2>\n      <p>{a["apple"]}</p>' if a.get('apple') else ''
    body = f"""  <div class="doc-in">
    <p class="eyebrow doc-app">{icone(a, 28)}<a href="{{{{ROOT}}}}assistance/#{a["slug"]}">Assistance des apps</a></p>
    <h1 class="h-l">Confidentialité {de(nom)}.</h1>
    <p class="lead">{a["resume"]} {voici}</p>

    <div class="doc-body">
      <h2>En bref</h2>
      <ul>
{''.join(f'        <li>{b}</li>{chr(10)}' for b in bref)}      </ul>

      <h2>Autorisations demandées</h2>
      {table_autorisations(a)}

      <h2>Données enregistrées sur l’appareil</h2>
      <p>{a["stockage"]}</p>{apple}{extra}{achats}

      <h2>Compte et suppression des données</h2>
      <p>{nom} ne propose pas de compte&#8239;: il n’y a donc aucun compte à supprimer. {a["suppression"]}</p>
      <p>Les sauvegardes de votre appareil (iCloud ou ordinateur) sont gérées par Apple selon vos réglages.</p>

      <h2>Éditeur et contact</h2>
      <dl>
        <div><dt>Éditeur</dt><dd>{MARQUE} (identité complète dans les <a href="{{{{ROOT}}}}mentions-legales.html">mentions légales</a>)</dd></div>
        <div><dt>Contact</dt><dd><a href="{mail(nom, 'Confidentialité')}">{MAIL}</a>, réponse sous un mois au plus</dd></div>
        <div><dt>Assistance</dt><dd><a href="{{{{ROOT}}}}assistance/#{a["slug"]}">Page d’assistance</a></dd></div>
      </dl>
      <p>Vous disposez des droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité prévus par le RGPD. Comme l’app ne transmet rien au studio, vos données sont entre vos mains&#8239;: écrivez-nous pour toute question. Vous pouvez aussi adresser une réclamation à la CNIL (<a href="https://www.cnil.fr/" rel="noopener">cnil.fr</a>).</p>

      <h2>Modifications</h2>
      <p>Si une nouvelle version {de(nom)} change la façon dont elle traite vos données, cette page est mise à jour avant sa publication.</p>

      <p class="doc-note">Mise à jour le {a.get('maj', MAJ)}.</p>
    </div>
  </div>"""
    return dict(out=f'realisations/{a["slug"]}/confidentialite/index.html',
                title=f'Confidentialité {de(nom)} · {MARQUE}',
                desc=f'Politique de confidentialité de l’app {nom} : autorisations demandées, données conservées sur l’appareil, aucun compte ni collecte par le studio.',
                body=body)

def description_assistance():
    # Suit APPS : une app ajoutée y apparaît d’elle-même. Au-delà de 160 caractères (coupé par Google, signalé par
    # npm run check), la liste des noms laisse place au nombre d’apps.
    noms = f'Assistance des apps de MTX Studio ({", ".join(a["nom"] for a in APPS)}) : contact, confidentialité, données.'
    return noms if len(noms) <= 160 else f'Assistance des {len(APPS)} apps de MTX Studio : contact, confidentialité, suppression des données, conditions d’utilisation.'

def page_assistance():
    mail_assistance = mailto('Assistance', 'Bonjour,\n\nApp :\nAppareil et version du système :\n\nMa question ou le problème rencontré :\n\n')
    mail_securite = mailto('Signalement de sécurité', 'Bonjour,\n\nApp ou page concernée :\nDescription :\n\n')
    blocs = ''.join(f"""
      <h3 class="doc-app" id="{a["slug"]}">{icone(a)}{a["nom"]}</h3>
      <dl>
        <div><dt>Appareils</dt><dd>{a["appareils"]}, {re.sub(r'(OS) (\d)', r'\1&nbsp;\2', a["systeme"])}</dd></div>
        <div><dt>Liens</dt><dd><a href="{{{{ROOT}}}}realisations/{a["slug"]}/confidentialite/">Politique de confidentialité</a> · <a href="{mail(a["nom"], "Assistance")}">Écrire à l’assistance</a></dd></div>
      </dl>""" for a in ASSISTANCE)
    body = f"""  <div class="doc-in">
    <p class="eyebrow">Assistance</p>
    <h1 class="h-l">Assistance des apps.</h1>
    <p class="lead">Une question, un problème, une idée pour l’une des apps publiées par le studio&#8239;? Écrivez directement au studio qui les développe&#8239;: réponse sous 24&nbsp;h ouvrées.</p>

    <div class="doc-body">
      <h2>Nous écrire</h2>
      <p>Écrivez à <a href="{mail_assistance}">{MAIL}</a> en précisant&#8239;:</p>
      <ul>
        <li>le nom de l’app et sa version (visible dans l’App Store ou les réglages de l’app)&#8239;;</li>
        <li>votre appareil et la version d’iOS, d’iPadOS, de watchOS ou de macOS&#8239;;</li>
        <li>ce que vous faisiez quand le problème est apparu, avec une capture d’écran si possible.</li>
      </ul>
      <p>N’envoyez pas de données personnelles sensibles ni de document confidentiel&#8239;: elles ne sont pas nécessaires pour vous aider.</p>

      <h2>Vos données et votre compte</h2>
      <p>Aucune des apps ci-dessous ne demande de créer un compte, et aucune n’envoie vos données au studio&#8239;: elles restent sur votre appareil. Il n’y a donc pas de compte à supprimer. Pour effacer vos données, supprimez-les depuis l’app ou supprimez l’app&#8239;; le détail figure dans la page de confidentialité de chaque app.</p>

      <h2>Les apps</h2>{blocs}

      <h2>Conditions d’utilisation</h2>
      <p>Les apps distribuées sur l’App Store sont soumises au <a href="{EULA}" rel="noopener">contrat de licence standard d’Apple pour les apps (EULA)</a>, sauf mention contraire sur leur fiche. Elles sont fournies par {MARQUE} (<a href="{{{{ROOT}}}}mentions-legales.html">mentions légales</a>).</p>

      <h2>Signaler un problème de sécurité</h2>
      <p>Si vous pensez avoir trouvé une faille dans une app ou sur ce site, écrivez à <a href="{mail_securite}">{MAIL}</a> avec l’objet «&#8239;Signalement de sécurité&#8239;». Merci de ne pas la rendre publique avant notre réponse.</p>

      <p class="doc-note">Mise à jour le {MAJ_ASSISTANCE}.</p>
    </div>
  </div>"""
    return dict(out='assistance/index.html',
                title=f'Assistance des apps · {MARQUE}',
                desc=description_assistance(),
                body=body)

def pages():
    return [page_assistance()] + [page_confidentialite(a) for a in APPS]
