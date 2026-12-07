# Gabarit commun des pages de texte (version 5, décembre 2026) : même en-tête, même menu et même pied de page que
# l’accueil (index.html, écrit à la main), même feuille de style (assets/css/site.css). Sert à construire.py.
import os
from urllib.parse import quote

O = 'https://mtx-developpement.fr/'
EMAIL = 'mtxstudio@proton.me'
MARQUE = 'MTX Studio'

CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "media-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; "
       "form-action 'self'")

LOGO = ('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6.5" fill="#f5f5f7"/>'
        '<path d="M6 16.5V8l3.5 4.6L13 8v8.5M15.5 8l3.5 8.5M19 8l-3.5 8.5" fill="none" stroke="#000" stroke-width="1.9" '
        'stroke-linecap="round" stroke-linejoin="round"/></svg>')


def mailto(objet, corps=''):
    q = lambda s: quote(s, safe='')
    return f'mailto:{EMAIL}?subject={q(objet)}' + (f'&amp;body={q(corps)}' if corps else '')


def racines(out, absolu=False):
    """Chemin vers la racine du site (fichiers) et vers l’accueil, depuis la page `out`."""
    if absolu:
        return '/', '/'
    r = '../' * out.count('/')
    return r, (r or './')


def url(out):
    return O + (out[:-len('index.html')] if out.endswith('index.html') else out)


def page(out, title, desc, body, noindex=False, absolu=False):
    """Page complète : tête (CSP, référencement), menu, contenu, pied de page. Jetons du corps : {{ROOT}}, {{HOME}},
    {{EMAIL}}."""
    r, h = racines(out, absolu)
    robots = 'noindex' if noindex else 'index, follow, max-image-preview:large, max-snippet:-1'
    canon = '' if noindex else f'<link rel="canonical" href="{url(out)}">\n'
    body = body.replace('{{ROOT}}', r).replace('{{HOME}}', h).replace('{{EMAIL}}', EMAIL)
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="{robots}">
{canon}<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="{MARQUE}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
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
    <a href="{h}" class="logo" aria-label="{MARQUE}, accueil">
      {LOGO}
      {MARQUE}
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
    <div class="fbot"><span>© 2026 {MARQUE} · mtx-developpement.fr</span><span><a href="{r}mentions-legales.html">Mentions légales</a> · <a href="{r}confidentialite.html">Confidentialité</a></span></div>
  </div>
</footer>
</body>
</html>
'''


def redirection(out, cible, phrase):
    """Ancienne adresse : GitHub Pages ne fait pas de redirection serveur, la page renvoie donc vers `cible`
    (une section ou une carte de l’accueil)."""
    rel = racines(out)[1] + cible if cible.startswith('#') else '../' * out.count('/') + cible
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{MARQUE}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{O}{cible}">
<meta http-equiv="refresh" content="0; url={rel}">
</head>
<body>
<p>{phrase}&#8239;: <a href="{rel}">continuer vers {MARQUE}</a>.</p>
</body>
</html>
'''


def ecrire(site, out, contenu):
    dest = os.path.join(site, out)
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(contenu)
    print(f'{out:48s} {len(contenu) // 1024:3d} Ko')
