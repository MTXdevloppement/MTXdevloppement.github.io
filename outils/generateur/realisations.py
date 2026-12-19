# Pages des réalisations (version 5.7, décembre 2026) : une page par app ou outil, à son adresse historique
# (/realisations/<dossier>/), pour que chacune puisse être trouvée par son nom sur Google.
# Source unique : les cartes de l’accueil (index.html, <article class="card proj" id="p-<clé>">). Le nom, la catégorie,
# l’accroche, le texte, les points clés et les captures d’écran (data-shots) en sont tirés tels quels : modifier la
# carte, puis reconstruire. Seuls le titre et la description de la page (balises de référencement) sont écrits ici.
# Construites par construire.py.
import os, re, struct, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gabarit import O, MARQUE, RACINE, jsonld, fil
import apps

# clé de la carte → dossier, titre, description, service lié, catégorie et système (schema.org)
FICHES = {
    'kompagnion': dict(dossier='kompagnion', service='applications', cat='BusinessApplication', os='iOS',
        title='Kompagnion : clients, projets, devis et factures sur iPhone',
        desc='L’app iPhone des indépendants et petites entreprises : clients, projets, demandes, devis et factures PDF au même endroit, sans compte ni serveur.'),
    'triade': dict(dossier='triade', service='applications', cat='BusinessApplication', os='iOS, iPadOS, macOS',
        title='Triade : texte, tableur et présentation sur iPhone et Mac',
        desc='Triade réunit traitement de texte, tableur et présentation dans une seule app iPhone, iPad et Mac. Ouvre Word, Excel et PowerPoint, sans Internet.'),
    'gorun': dict(dossier='foulee', service='applications', cat='HealthApplication', os='iOS, watchOS',
        title='GoRun : app de course à pied iPhone et Apple Watch',
        desc='GoRun, l’app de course à pied pour iPhone et Apple Watch : courez contre votre record sur votre parcours habituel et voyez en direct votre avance.'),
    'space': dict(dossier='space', service='applications', cat='GameApplication', os='iOS',
        title='Space : jeu d’arcade iPhone à un doigt, d’orbite en orbite',
        desc='Space est un jeu iPhone à un doigt : un tap lance la bille d’une planète à l’autre. Des parties de 30 secondes à 3 minutes, sans compte.'),
    'steno': dict(dossier='steno', service='intelligence-artificielle', cat='ProductivityApplication', os='iOS, iPadOS',
        title='Sténo : transcription de mémos vocaux en notes sur iPhone',
        desc='Sténo transcrit vos mémos vocaux en texte, puis en notes claires : tâches, dates, personnes, décisions. Tout se fait sur l’iPhone, sans compte.'),
    'viewer': dict(dossier='viewer', service='sites-internet', cat='DeveloperApplication', os='iOS, iPadOS',
        title='MTX Viewer : tester un site web sur iPhone et iPad',
        desc='Votre site s’affiche-t-il bien sur mobile ? MTX Viewer l’ouvre sur iPhone et iPad, teste plusieurs tailles d’écran et repère les erreurs.'),
    'escale': dict(dossier='escale', service='applications', cat='TravelApplication', os='iOS',
        title='Escale : carnet de voyage sur iPhone, sans compte',
        desc='Escale réunit réservations, programme jour par jour, valise, budget et comptes entre voyageurs dans un carnet de voyage sur iPhone, sans compte ni serveur.'),
    'tirelire': dict(dossier='tirelire', service='applications', cat='FinanceApplication', os='iOS',
        title='Tirelire : app iPhone d’épargne par objectifs',
        desc='Tirelire suit votre épargne par objectifs sur iPhone : versements, date d’arrivée, budget mensuel réparti par priorité, widgets. Sans compte ni serveur.'),
    'mue': dict(dossier='mue', service='applications', cat='UtilitiesApplication', os='macOS',
        title='Mue : convertir un fichier sur Mac en le glissant',
        desc='Mue convertit vos fichiers sur Mac sans ouvrir d’app : commencez à glisser un fichier, touchez une touche, choisissez dans la roue. 100 % local.'),
    'volta': dict(dossier='volta', service='applications', cat='BusinessApplication', os='macOS',
        title='Volta : gestion de stock, devis et budget sur Mac',
        desc='Volta est un logiciel Mac sur mesure pour le service électricité : stock de matériel, ruptures prévues, demandes de devis et suivi du budget, en local.'),
    'knowledge-ai': dict(dossier='knowledge-ai', service='intelligence-artificielle', cat='ReferenceApplication', os='macOS',
        title='Knowledge AI : l’assistant de recherche qui cite ses sources',
        desc='Knowledge AI répond à vos questions avec un modèle d’IA qui tourne sur le Mac : il lit Wikipédia et Wikidata, cite chaque affirmation et vérifie ses citations.'),
    'startup3d': dict(dossier='startup3d', service='applications', cat='BusinessApplication', os='Web',
        title='Startup3D : gérer son entreprise dans un bureau en 3D',
        desc='Startup3D est une application web de gestion d’entreprise dans un bureau en 3D : projets, planning, pauses chronométrées et finances, en traversant son bureau.'),
    'gestion': dict(dossier='gestion', service='applications', cat='BusinessApplication', os='macOS',
        title='Gestion : clients, devis, factures et trésorerie sur Mac',
        desc='Gestion réunit clients, devis, factures, temps passé et trésorerie à venir dans un logiciel Mac relié à Startup3D. Devis et factures en PDF, en local.'),
}
SERVICES = {
    'applications': ('Applications sur mesure', 'Une application ou un logiciel du même genre pour votre activité ?'),
    'intelligence-artificielle': ('Solutions IA', 'Une IA du même genre pour votre activité ?'),
    'sites-internet': ('Création de site internet', 'Un site à créer ou à refaire ?'),
}


def dimensions(chemin):
    """Largeur et hauteur d’une image WebP (VP8, VP8L ou VP8X), sans dépendance."""
    d = open(chemin, 'rb').read(40)
    if d[12:16] == b'VP8 ':
        return struct.unpack('<HH', d[26:30])[0] & 0x3fff, struct.unpack('<HH', d[26:30])[1] & 0x3fff
    if d[12:16] == b'VP8L':
        b = struct.unpack('<I', d[21:25])[0]
        return (b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1
    if d[12:16] == b'VP8X':
        return int.from_bytes(d[24:27], 'little') + 1, int.from_bytes(d[27:30], 'little') + 1
    raise ValueError(f'format WebP inconnu : {chemin}')


def cartes(site=RACINE):
    """Les réalisations, dans l’ordre de l’accueil."""
    s = open(os.path.join(site, 'index.html'), encoding='utf8').read()
    res = []
    for m in re.finditer(r'<article class="card proj" id="p-([^"]+)"[^>]*>([\s\S]*?)</article>', s):
        cle, b = m.groups()
        if cle not in FICHES:
            raise SystemExit(f'realisations.py : la carte « {cle} » de l’accueil n’a pas de fiche dans FICHES')
        un = lambda motif: re.search(motif, b, re.S).group(1).strip()
        res.append(dict(cle=cle, **FICHES[cle],
            nom=un(r'<span><b>(.*?)</b>'), genre=un(r'<small>(.*?)</small>'), accroche=un(r'<h3>(.*?)</h3>'),
            texte=un(r'<p>(.*?)</p>'), faits=re.findall(r'<li>(.*?)</li>', un(r'<ul class="proj-facts">(.*?)</ul>')),
            icone=un(r'<img src="(assets/img/apps/[^"]+)"'), duree=un(r'data-film-dur="([^"]+)"'),
            ecrans=[e.split('|', 1) for e in un(r'data-shots="([^"]+)"').split(';')]))
    return res


def liste(toutes, sauf=None):
    return '<ul class="svc-links">' + ''.join(
        f'<li><a href="{{{{ROOT}}}}realisations/{c["dossier"]}/">{c["nom"]}</a></li>' for c in toutes if c['cle'] != sauf) + '</ul>'


def page(c, toutes, site=RACINE):
    nom, publiee = c['nom'], next((a for a in apps.APPS + apps.MANUELLES if a['slug'] == c['dossier']), None)
    figures = ''
    for i, (genre, legende) in enumerate(c['ecrans'], 1):
        rel = f'assets/img/ecrans/{c["cle"]}-{i}.webp'
        w, h = dimensions(os.path.join(site, rel))
        figures += (f'<figure class="{genre}"><img src="{{{{ROOT}}}}{rel}" alt="{nom} : {legende}" width="{w}" height="{h}"'
                    f'{"" if i == 1 else " loading=" + chr(34) + "lazy" + chr(34)} decoding="async"><figcaption>{legende}</figcaption></figure>')
    type_ecrans = 'p' if all(g == 'p' for g, _ in c['ecrans']) else 'm'
    fiche = f'<div><dt>Type</dt><dd>{c["genre"]}</dd></div>'
    if publiee:
        fiche += f'<div><dt>Appareils</dt><dd>{publiee["appareils"]}, {publiee["systeme"]}</dd></div>'
    if os.path.exists(os.path.join(site, 'realisations', c['dossier'], 'confidentialite', 'index.html')):
        fiche += (f'<div><dt>Confidentialité</dt><dd><a href="confidentialite/">Politique de confidentialité de {nom}</a></dd></div>'
                  f'<div><dt>Assistance</dt><dd><a href="{{{{ROOT}}}}assistance/">Page d’assistance des apps</a></dd></div>')
    fiche += f'<div><dt>Conception</dt><dd>Conçu et codé par {MARQUE}, à Menton</dd></div>'
    service, question = SERVICES[c['service']]
    body = f"""  <div class="doc-in svc">
    <p class="eyebrow"><a href="{{{{HOME}}}}#realisations">Réalisations</a> · {c['genre']}</p>
    <h1 class="h-l doc-app"><img src="{{{{ROOT}}}}{c['icone']}" alt="" width="64" height="64">{nom}</h1>
    <p class="lead">{c['accroche']}</p>
    <div class="doc-actions">
      <a class="btn btn-blue" href="{{{{HOME}}}}#p-{c['cle']}">Voir le film ({c['duree']})</a>
      <a class="more" href="{{{{ROOT}}}}{c['service']}/">{service}</a>
    </div>

    <div class="doc-body">
      <h2>{nom} en bref</h2>
      <p>{c['texte']}</p>
      <ul>{''.join(f'<li>{f}</li>' for f in c['faits'])}</ul>

      <h2>Captures d’écran</h2>
      <p>Les écrans de l’app telle qu’elle tourne, avec des données de démonstration fictives.</p>
      <div class="svc-shots {type_ecrans}">{figures}</div>

      <h2>Fiche</h2>
      <dl>{fiche}</dl>

      <h2>Les autres réalisations du studio</h2>
      {liste(toutes, c['cle'])}

      <div class="svc-end">
        <h2>{question}</h2>
        <p>{MARQUE} conçoit et code des sites web, des cartes de fidélité, des applications et des outils IA sur mesure. Devis gratuit, à prix fixe, sous 24 h ouvrées.</p>
        <div class="doc-actions"><a class="btn btn-blue" href="{{{{HOME}}}}#contact">Démarrer un projet</a><a class="more" href="{{{{ROOT}}}}{c['service']}/">{service}</a></div>
      </div>
    </div>
  </div>"""
    adresse = f'{O}realisations/{c["dossier"]}/'
    brut = lambda t: html.unescape(re.sub(r'<[^>]+>', '', t))
    head = jsonld(
        {'@type': 'WebPage', '@id': adresse + '#page', 'url': adresse, 'name': c['title'], 'description': c['desc'],
         'inLanguage': 'fr-FR', 'isPartOf': {'@id': O + '#site'}, 'about': {'@id': adresse + '#app'},
         'primaryImageOfPage': f'{O}assets/img/ecrans/{c["cle"]}-1.webp'},
        {'@type': 'SoftwareApplication', '@id': adresse + '#app', 'name': nom, 'url': adresse,
         'description': brut(c['texte']), 'applicationCategory': c['cat'], 'operatingSystem': c['os'], 'inLanguage': 'fr-FR',
         'image': f'{O}{c["icone"]}',
         'screenshot': [f'{O}assets/img/ecrans/{c["cle"]}-{i}.webp' for i in range(1, len(c['ecrans']) + 1)],
         'author': {'@id': O + '#studio'}, 'publisher': {'@id': O + '#studio'}},
        fil((MARQUE, O), ('Réalisations', O + '#realisations'), (nom, adresse)))
    return dict(out=f'realisations/{c["dossier"]}/index.html', title=c['title'], desc=c['desc'], body=body, head=head)


def pages(site=RACINE):
    toutes = cartes(site)
    return [page(c, toutes, site) for c in toutes]
