# Gabarit commun des pages de texte (version 5, décembre 2026) : même en-tête, même menu et même pied de page que
# l’accueil (index.html, écrit à la main), même feuille de style (assets/css/site.css). Sert à construire.py.
import hashlib, os, re
from urllib.parse import quote

O = 'https://mtx-developpement.fr/'
EMAIL = 'mtxstudio@proton.me'
MARQUE = 'MTX Studio'
INSTAGRAM = 'https://www.instagram.com/mtxsutdiodev/'   # identifiant réel du compte (« sutdio », tel qu’il existe sur Instagram)

# Bascule du thème clair / sombre (v5.1) : même bouton que dans index.html, piloté par assets/js/theme.js.
TOGGLE = ('<button class="theme-tg" type="button" data-theme-toggle aria-label="Passer au thème clair" title="Passer au thème clair"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><mask id="tg-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle class="tg-cut" cx="15.5" cy="8.5" r="7" fill="#000"/></mask><g mask="url(#tg-m)"><circle class="tg-core" cx="12" cy="12" r="5" fill="currentColor"/></g><path class="tg-rays" d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.28 5.28l1.42 1.42M17.3 17.3l1.42 1.42M5.28 18.72l1.42-1.42M17.3 6.7l1.42-1.42" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>')

CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "media-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; "
       "form-action 'self'")

# Logo : le X en dégradé du studio (même dessin que l’icône des apps et assets/img/favicon.svg), recopié dans index.html.
LOGO = ('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="g-logo" x1="30" x2="70" y1="0" y2="0" gradientUnits="userSpaceOnUse">'
        '<stop offset="0" stop-color="#2997ff"/><stop offset=".4" stop-color="#a78bfa"/><stop offset=".75" stop-color="#ff6ec7"/><stop offset="1" stop-color="#ffb86b"/></linearGradient></defs>'
        '<rect x="1" y="1" width="98" height="98" rx="22" fill="#000" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>'
        '<path d="M33 26l34 48M67 26L33 74" fill="none" stroke="url(#g-logo)" stroke-width="16" stroke-linecap="round"/></svg>')


# Version des feuilles de style et des scripts : les 8 premiers caractères du SHA-1 de leur contenu, ajoutés en ?v=
# à chaque lien. Un fichier modifié change donc d’adresse, et les navigateurs (Safari sur iPhone compris) chargent
# la nouvelle version au lieu de garder l’ancienne en cache. npm run check vérifie que les ?v= sont à jour.
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VERSIONNES = ('assets/css/site.css', 'assets/js/site.js', 'assets/js/theme.js', 'assets/js/doc.js')


def version(rel):
    return hashlib.sha1(open(os.path.join(RACINE, rel), 'rb').read()).hexdigest()[:8]


def versionner(html):
    """Met à jour les ?v= des fichiers de VERSIONNES dans une page écrite à la main (index.html)."""
    for rel in VERSIONNES:
        html = re.sub(re.escape(rel) + r'(\?v=[0-9a-f]*)?"', f'{rel}?v={version(rel)}"', html)
    return html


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


def page(out, title, desc, body, noindex=False, absolu=False, head=''):
    """Page complète : tête (CSP, référencement), menu, contenu, pied de page. Jetons du corps : {{ROOT}}, {{HOME}},
    {{EMAIL}}. `head` : balises ajoutées à la fin du <head> (données structurées JSON-LD des pages de service)."""
    r, h = racines(out, absolu)
    robots = 'noindex' if noindex else 'index, follow, max-image-preview:large, max-snippet:-1'
    canon = '' if noindex else f'<link rel="canonical" href="{url(out)}">\n'
    og_url = '' if noindex else f'<meta property="og:url" content="{url(out)}">\n'
    head = head.replace('{{ROOT}}', r).replace('{{HOME}}', h)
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
{og_url}<meta property="og:image" content="{O}assets/img/og-accueil.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="{r}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{r}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{r}site.webmanifest">
<script src="{r}assets/js/theme.js?v={version('assets/js/theme.js')}"></script>
<link rel="stylesheet" href="{r}assets/css/site.css?v={version('assets/css/site.css')}">
<script src="{r}assets/js/doc.js?v={version('assets/js/doc.js')}" defer></script>
{head}</head>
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
      {TOGGLE}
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
      <div><h2>Services</h2><a href="{r}sites-internet/">Sites web</a><a href="{r}fidelite/">Fidélité</a><a href="{r}applications/">Applications</a><a href="{r}intelligence-artificielle/">Solutions IA</a></div>
      <div><h2>Studio</h2><a href="{h}#realisations">Réalisations</a><a href="{h}#methode">Méthode</a><a href="{h}#studio">Le studio</a><a href="{r}assistance/">Assistance des apps</a></div>
      <div><h2>Pour vous</h2><a href="{h}#formules">Professionnels</a><a href="{h}#formules">Particuliers</a></div>
      <div><h2>Contact</h2><a href="{h}#contact">Démarrer un projet</a><a href="mailto:{EMAIL}">{EMAIL}</a><a href="{INSTAGRAM}" rel="me noopener">Instagram</a></div>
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


def jsonld(*noeuds):
    """Bloc <script type="application/ld+json"> (un @graph). La CSP ne le bloque pas : ce n’est pas un script exécuté."""
    import json
    return ('<script type="application/ld+json">'
            + json.dumps({'@context': 'https://schema.org', '@graph': list(noeuds)}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
            + '</script>\n')


def fil(*etapes):
    """Fil d’Ariane (BreadcrumbList) : (nom, adresse absolue) du plus général au plus précis."""
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(etapes)]}


def ecrire(site, out, contenu):
    dest = os.path.join(site, out)
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(contenu)
    print(f'{out:48s} {len(contenu) // 1024:3d} Ko')
