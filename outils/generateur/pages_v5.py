# Pages de texte de la version 5 (décembre 2026) : mentions légales, confidentialité et page 404.
# Même en-tête, même menu et même pied de page que l’accueil (index.html, écrit à la main), même feuille de style
# (assets/css/site.css). Le corps de chaque page vient de pages/<nom>.html.
#
# Usage (depuis la racine du dépôt) : python3 outils/generateur/pages_v5.py .
# Puis : python3 outils/generateur/plan.py . et npm run check.
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(HERE))
O = 'https://mtx-developpement.fr/'
EMAIL = 'mtxstudio@proton.me'

PAGES = [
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

CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "media-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; "
       "form-action 'self'")

LOGO = ('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6.5" fill="#f5f5f7"/>'
        '<path d="M6 16.5V8l3.5 4.6L13 8v8.5M15.5 8l3.5 8.5M19 8l-3.5 8.5" fill="none" stroke="#000" stroke-width="1.9" '
        'stroke-linecap="round" stroke-linejoin="round"/></svg>')

def page(p):
    r = '/' if p.get('absolu') else ''          # racine des fichiers (assets/…)
    h = '/' if p.get('absolu') else './'        # accueil
    url = O + p['out']
    robots = 'noindex' if p.get('noindex') else 'index, follow, max-image-preview:large, max-snippet:-1'
    canon = '' if p.get('noindex') else f'<link rel="canonical" href="{url}">\n'
    body = open(os.path.join(HERE, 'pages', p['body']), encoding='utf8').read()
    body = body.replace('{{ROOT}}', r).replace('{{HOME}}', h).replace('{{EMAIL}}', EMAIL)
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{p['title']}</title>
<meta name="description" content="{p['desc']}">
<meta name="robots" content="{robots}">
{canon}<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="MTX Studio">
<meta property="og:title" content="{p['title']}">
<meta property="og:description" content="{p['desc']}">
<meta property="og:image" content="{O}assets/img/og-accueil.png">
<meta name="theme-color" content="#000000">
<link rel="icon" href="{r}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{r}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{r}site.webmanifest">
<link rel="stylesheet" href="{r}assets/css/site.css">
<script src="{r}assets/js/doc.js" defer></script>
</head>
<body class="doc-page">
<header class="nav" id="nav">
  <div class="wide nav-in">
    <a href="{h}" class="logo" aria-label="MTX Studio, accueil">
      {LOGO}
      MTX Studio
    </a>
    <nav aria-label="Navigation principale">
      <ul class="nav-links">
        <li><a href="{h}#services">Services</a></li>
        <li><a href="{h}#fidelite">Fidélité</a></li>
        <li><a href="{h}#realisations">Réalisations</a></li>
        <li><a href="{h}#formules">Formules</a></li>
        <li><a href="{h}#methode">Méthode</a></li>
        <li><a href="{h}#studio">Studio</a></li>
      </ul>
    </nav>
    <div class="nav-r">
      <a href="{h}#contact" class="btn btn-blue btn-sm">Démarrer un projet</a>
      <button class="burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="mmenu"><i></i><i></i></button>
    </div>
  </div>
</header>
<nav class="mmenu" id="mmenu" aria-label="Menu">
  <a href="{h}#services">Services</a><a href="{h}#fidelite">Fidélité</a><a href="{h}#realisations">Réalisations</a><a href="{h}#formules">Formules</a><a href="{h}#methode">Méthode</a><a href="{h}#studio">Studio</a><a href="{h}#contact">Contact</a>
</nav>

<main class="doc" id="top">
{body.rstrip()}
</main>

<footer>
  <div class="wide">
    <div class="fcols">
      <div><h2>Services</h2><a href="{h}#sites-web">Sites web</a><a href="{h}#fidelite">Fidélité</a><a href="{h}#applications">Applications</a><a href="{h}#ia">Solutions IA</a></div>
      <div><h2>Studio</h2><a href="{h}#realisations">Réalisations</a><a href="{h}#methode">Méthode</a><a href="{h}#studio">Le studio</a><a href="{r}assistance/">Assistance des apps</a></div>
      <div><h2>Pour vous</h2><a href="{h}#formules">Professionnels</a><a href="{h}#formules">Particuliers</a></div>
      <div><h2>Contact</h2><a href="{h}#contact">Démarrer un projet</a><a href="mailto:{EMAIL}">{EMAIL}</a></div>
    </div>
    <div class="fbot"><span>© 2026 MTX Studio · mtx-developpement.fr</span><span><a href="{r}mentions-legales.html">Mentions légales</a> · <a href="{r}confidentialite.html">Confidentialité</a></span></div>
  </div>
</footer>
</body>
</html>
'''

if __name__ == '__main__':
    for p in PAGES:
        out = page(p)
        open(os.path.join(SITE, p['out']), 'w', encoding='utf8').write(out)
        print(f"{p['out']:28s} {len(out) // 1024:3d} Ko")
