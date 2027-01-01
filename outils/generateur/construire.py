# Construit les pages du site qui ne sont pas écrites à la main (version 5, décembre 2026) :
# - mentions légales, confidentialité et page 404, dont le corps vient de pages/<nom>.html ;
# - la page d’assistance et la politique de confidentialité de chaque app (données dans apps.py) ;
# - les pages de service, une par expertise (services.py, corps dans pages/services/) ;
# - les pages de redirection des anciennes adresses ;
# puis le plan du site (plan.py). L’accueil (index.html) est écrit à la main : seuls les ?v= de ses feuilles de style
# et scripts sont mis à jour ici (voir version() dans gabarit.py).
#
# Usage (depuis la racine du dépôt) : python3 outils/generateur/construire.py .
# Puis : npm run check
import os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from gabarit import accorder, page, redirection, ecrire, versionner
import apps, langues, services

SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(HERE))

TEXTES = [
    dict(out='mentions-legales.html', body='mentions-legales.html',
         title='Mentions légales · MTX Développement',
         desc='Mentions légales du site mtx-developpement.fr : éditeur, directeur de la publication, hébergeur, propriété intellectuelle et crédits des photos d’exemple.'),
    dict(out='confidentialite.html', body='confidentialite.html',
         title='Confidentialité · MTX Développement',
         desc='Ce que deviennent les demandes envoyées depuis mtx-developpement.fr, combien de temps elles sont gardées et comment exercer vos droits sur vos données.'),
    # Servie à n’importe quelle profondeur : liens et fichiers partent de la racine.
    dict(out='404.html', body='404.html', absolu=True, noindex=True,
         title='Page introuvable · MTX Développement',
         desc='Cette adresse n’existe pas ou plus sur mtx-developpement.fr. Retrouvez les sites web, la fidélité, les apps et l’IA du studio depuis l’accueil.'),
]

# Anciennes adresses : la page reste, et renvoie au bon endroit (GitHub Pages ne fait pas de redirection serveur).
# Les anciennes pages des réalisations ouvrent la carte de l’app sur l’accueil (#p-<app>).
REDIRECTIONS = [
    # v5.6 : les anciennes pages d'expertise, déjà connues de Google, renvoient vers leur nouvelle page de service.
    ('sites-internet/index.html', 'creation-site-internet/', 'La page Sites internet a une nouvelle adresse'),
    ('sites-internet/tarifs/index.html', 'creation-site-internet/', 'Les prix sont sur la page Création de site'),
    ('sites-internet/refonte/index.html', 'creation-site-internet/', 'La refonte est présentée avec la création de site'),
    ('fidelite/index.html', 'carte-fidelite-digitale/', 'La page Fidélité a une nouvelle adresse'),
    ('applications/index.html', 'application-ios/', 'La page Applications a une nouvelle adresse'),
    ('intelligence-artificielle/index.html', 'solutions-ia/', 'Les solutions IA ont une nouvelle adresse'),
    ('realisations.html', '#realisations', 'Les réalisations sont désormais présentées sur l’accueil'),
    ('formules.html', '#formules', 'Les formules sont désormais présentées sur l’accueil'),
    ('contact.html', '#contact', 'Cette page a rejoint l’accueil'),
    ('services.html', '#services', 'Cette page a rejoint l’accueil'),
    ('studio.html', '#studio', 'Cette page a rejoint l’accueil'),
] + [(f'realisations/{dossier}/index.html', f'#p-{carte}', f'{nom} est désormais présentée avec les réalisations, sur l’accueil')
     for dossier, carte, nom in [
         ('foulee', 'gorun', 'GoRun'), ('kompagnion', 'kompagnion', 'Kompagnion'), ('triade', 'triade', 'Triade'),
         ('space', 'space', 'Space'), ('steno', 'steno', 'Sténo'), ('viewer', 'viewer', 'MTX Viewer'),
         ('mue', 'mue', 'Mue'), ('volta', 'volta', 'Volta'), ('knowledge-ai', 'knowledge-ai', 'Knowledge AI'),
         ('startup3d', 'startup3d', 'Startup3D')]]

if __name__ == '__main__':
    for t in TEXTES:
        body = open(os.path.join(HERE, 'pages', t['body']), encoding='utf8').read()
        ecrire(SITE, t['out'], page(t['out'], t['title'], t['desc'], body, t.get('noindex', False), t.get('absolu', False)))
    for a in apps.pages():
        ecrire(SITE, a['out'], page(a['out'], a['title'], a['desc'], a['body']))
    for sv in services.pages():
        ecrire(SITE, sv['out'], page(sv['out'], sv['title'], sv['desc'], sv['body'], jsonld=sv['jsonld'], principal='svc',
                                     notes=sv['notes'], fil=sv['fil']))
    for out, cible, phrase in REDIRECTIONS:
        ecrire(SITE, out, redirection(out, cible, phrase))
    accueil = os.path.join(SITE, 'index.html')
    html = open(accueil, encoding='utf8').read()
    neuf = versionner(accorder(html))
    if neuf != html:
        open(accueil, 'w', encoding='utf8').write(neuf)
        print('index.html                                       parties communes mises à jour')
    for out, contenu in langues.pages(SITE):
        ecrire(SITE, out, contenu)
    subprocess.run([sys.executable, os.path.join(HERE, 'plan.py'), SITE], check=True)
