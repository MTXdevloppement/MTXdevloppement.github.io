# Construit les pages du site qui ne sont pas écrites à la main (version 5, décembre 2026) :
# - mentions légales, confidentialité et page 404, dont le corps vient de pages/<nom>.html ;
# - la page d’assistance et la politique de confidentialité de chaque app (données dans apps.py) ;
# - une page par service (services.py) et une page par réalisation (realisations.py, d’après les cartes de l’accueil) ;
# - les pages de redirection des anciennes adresses ;
# puis le plan du site (plan.py). L’accueil (index.html) est écrit à la main : seuls les ?v= de ses feuilles de style
# et scripts sont mis à jour ici (voir version() dans gabarit.py).
#
# Usage (depuis la racine du dépôt) : python3 outils/generateur/construire.py .
# Puis : npm run check
import os, re, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from gabarit import page, redirection, ecrire, versionner
import apps, services, realisations

SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(HERE))

TEXTES = [
    dict(out='mentions-legales.html', body='mentions-legales.html',
         title='Mentions légales · MTX Studio',
         desc='Mentions légales du site mtx-developpement.fr : éditeur, directeur de la publication, hébergeur, propriété intellectuelle et crédits des photos d’exemple.'),
    dict(out='confidentialite.html', body='confidentialite.html',
         title='Confidentialité · MTX Studio',
         desc='Ce que le site mtx-developpement.fr collecte (rien), ce que deviennent vos e-mails et comment exercer vos droits sur vos données.'),
    # Servie à n’importe quelle profondeur : liens et fichiers partent de la racine.
    dict(out='404.html', body='404.html', absolu=True, noindex=True,
         title='Page introuvable · MTX Studio',
         desc='Cette adresse n’existe pas ou plus sur mtx-developpement.fr. Retrouvez les sites web, la fidélité, les apps et l’IA du studio depuis l’accueil.'),
]

# Anciennes adresses : la page reste, et renvoie au bon endroit (GitHub Pages ne fait pas de redirection serveur).
# Depuis la version 5.7, les services et les réalisations ont de nouveau leur page (services.py, realisations.py) :
# seules les adresses qui n’ont pas de page à elles restent ici.
REDIRECTIONS = [
    ('sites-internet/tarifs/index.html', 'sites-internet/#formules', 'Les formules de site sont désormais présentées sur la page Sites web, sur devis gratuit'),
    ('sites-internet/refonte/index.html', 'sites-internet/#refonte', 'La refonte est désormais présentée sur la page Sites web'),
    ('realisations.html', '#realisations', 'Les réalisations sont désormais présentées sur l’accueil'),
    ('formules.html', '#formules', 'Les formules sont désormais présentées sur l’accueil'),
    ('contact.html', '#contact', 'Cette page a rejoint l’accueil'),
    ('services.html', '#services', 'Cette page a rejoint l’accueil'),
    ('studio.html', '#studio', 'Cette page a rejoint l’accueil'),
]

if __name__ == '__main__':
    for t in TEXTES:
        body = open(os.path.join(HERE, 'pages', t['body']), encoding='utf8').read()
        ecrire(SITE, t['out'], page(t['out'], t['title'], t['desc'], body, t.get('noindex', False), t.get('absolu', False)))
    for a in apps.pages():
        ecrire(SITE, a['out'], page(a['out'], a['title'], a['desc'], a['body']))
    fiches = realisations.cartes(SITE)
    for a in services.pages(realisations.liste(fiches)) + realisations.pages(SITE):
        ecrire(SITE, a['out'], page(a['out'], a['title'], a['desc'], a['body'], head=a['head']))
    # Politiques de confidentialité écrites à la main (apps.MANUELLES) : seul leur ?v= est tenu à jour.
    for m in apps.MANUELLES:
        f = os.path.join(SITE, 'realisations', m['slug'], 'confidentialite', 'index.html')
        h = open(f, encoding='utf8').read()
        if versionner(h) != h:
            open(f, 'w', encoding='utf8').write(versionner(h))
    for out, cible, phrase in REDIRECTIONS:
        ecrire(SITE, out, redirection(out, cible, phrase))
    # Accueil : ?v= à jour, et un lien vers la page de chaque réalisation (entre les repères <!--pages-realisations-->).
    accueil = os.path.join(SITE, 'index.html')
    html = open(accueil, encoding='utf8').read()
    idx = ''.join(f'<a href="realisations/{c["dossier"]}/">{c["nom"]}</a>' for c in fiches)
    neuf = versionner(re.sub(r'(<!--pages-realisations-->).*?(<!--/pages-realisations-->)', lambda m: m.group(1) + idx + m.group(2), html, flags=re.S))
    if neuf != html:
        open(accueil, 'w', encoding='utf8').write(neuf)
        print('index.html                                       ?v= et liens des réalisations mis à jour')
    subprocess.run([sys.executable, os.path.join(HERE, 'plan.py'), SITE], check=True)
