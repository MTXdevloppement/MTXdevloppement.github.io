# Gabarit commun (version 6) : même barre, même pied de page, même feuille de style (assets/css/mtx.css) et même script
# (assets/js/mtx.js) sur toutes les pages, accueil compris. Sert à construire.py.
import hashlib, json, os, re
from urllib.parse import quote

O = 'https://mtx-developpement.fr/'
EMAIL = 'mtxdeveloppement@gmail.com'
MARQUE = 'MTX Studio'

# Bascule du thème clair / sombre (v5.1) : même bouton que dans index.html, piloté par assets/js/theme.js.
TOGGLE = ('<button class="theme-tg" type="button" data-theme-toggle aria-label="Passer au thème clair" title="Passer au thème clair"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><mask id="tg-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle class="tg-cut" cx="15.5" cy="8.5" r="7" fill="#000"/></mask><g mask="url(#tg-m)"><circle class="tg-core" cx="12" cy="12" r="5" fill="currentColor"/></g><path class="tg-rays" d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.28 5.28l1.42 1.42M17.3 17.3l1.42 1.42M5.28 18.72l1.42-1.42M17.3 6.7l1.42-1.42" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>')

CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
       "media-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; "
       "form-action 'self'")

# Logo : le X du studio, d’une seule couleur, celle du texte (même tracé que assets/img/favicon.svg), recopié dans index.html.
RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Le X du studio, avec son dégradé : le même que sur les autres supports (favicon, icône)
LOGO = ('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="g-logo" x1="30" x2="70" y1="0" y2="0" gradientUnits="userSpaceOnUse">'
        '<stop offset="0" stop-color="#2997ff"/><stop offset=".4" stop-color="#a78bfa"/><stop offset=".75" stop-color="#ff6ec7"/><stop offset="1" stop-color="#ffb86b"/></linearGradient></defs>'
        '<rect x="1" y="1" width="98" height="98" rx="22" fill="#000" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>'
        '<path d="M33 26l34 48M67 26L33 74" fill="none" stroke="url(#g-logo)" stroke-width="16" stroke-linecap="round"/></svg>')


def dims(f):
    """Largeur et hauteur d’une image WebP, lues dans son en-tête (VP8, VP8L ou VP8X)."""
    b = open(os.path.join(RACINE, f), 'rb').read(40)
    if b[12:16] == b'VP8X':
        return 1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little')
    if b[12:16] == b'VP8L':
        n = int.from_bytes(b[21:25], 'little')
        return (n & 0x3FFF) + 1, (n >> 14 & 0x3FFF) + 1
    return int.from_bytes(b[26:28], 'little') & 0x3FFF, int.from_bytes(b[28:30], 'little') & 0x3FFF


def visuel(nom, alt, r='', sizes='(max-width:734px) 90vw, 900px', tot=False):
    """Visuel produit (assets/img/produits) en deux définitions. tot : visible dès l’ouverture, donc chargé en premier."""
    f = f'assets/img/produits/{nom}'
    w, h = dims(f + '.webp'); w2, _ = dims(f + '-s.webp')
    charge = 'fetchpriority="high"' if tot else 'loading="lazy" decoding="async"'
    return (f'<img src="{r}{f}-s.webp" srcset="{r}{f}-s.webp {w2}w, {r}{f}.webp {w}w" sizes="{sizes}" '
            f'width="{w}" height="{h}" alt="{alt}" {charge}>')


# Scènes animées : chaque appareil est une image séparée (assets/img/calques), placée en % dans la scène.
# calques.json donne la position de chaque calque ; mtx.css le mouvement selon --p (0 : replié, 1 : déployé).
CALQUES = json.load(open(os.path.join(RACINE, 'outils', 'generateur', 'calques.json'), encoding='utf8'))
ECRANS = json.load(open(os.path.join(RACINE, 'outils', 'generateur', 'ecrans.json'), encoding='utf8'))   # quatre coins de chaque écran, en % du calque
SPECIAUX = {'lune-pc': 'lune:1', 'lune-tel': 'lune-tel:1', 'wallet': 'wallet:1', 'triade-6': 'triade-tel:1', 'knowledge-ai-6': 'ka-tel:1'}


def essai(f):
    """Attributs lus par assets/js/demos.js : la démo à jouer sur cet appareil et la place exacte de son écran."""
    if f not in ECRANS:
        return ''
    e = ECRANS[f]; t = SPECIAUX.get(e['t']) or re.sub(r'-(\d+)$', r':\1', e['t'])
    return f' data-e="{t}" data-q="{",".join(f"{v:g}" for c in e["p"] for v in c)}"'


PAON = [('coiffeur', -58), ('sport', 58), ('fleuriste', -38), ('epicerie', 38), ('pizzeria', -18), ('boulangerie', 18)]   # carte, angle


def scene(nom, alt, r='', large=1100, tot=False, mode='defile'):
    """Visuel produit animé. mode : 'defile' (suit le défilement), 'vu' (se joue une fois à l’écran), 'fixe'.
    large : largeur affichée sur ordinateur, en pixels."""
    if nom not in CALQUES:
        return visuel(nom, alt, r, f'(max-width:734px) 90vw, {large}px', tot)
    c, d = CALQUES[nom], f'{r}assets/img/calques/'
    charge = 'fetchpriority="high"' if tot else 'loading="lazy" decoding="async"'

    def img(f, w, h, part, cls, style):
        return (f'<img class="{cls}" src="{d}{f}-s.webp" srcset="{d}{f}-s.webp {round(w * .5)}w, {d}{f}.webp {w}w" '
                f'sizes="(max-width:734px) {round(part * .95, 1)}vw, {round(part / 100 * large)}px" width="{w}" height="{h}" alt="" style="{style}"{essai(f)} {charge}>')
    if c['type'] == 'paon':
        t = c['tel']
        k = ''.join(f'<img class="k-carte" src="{d}carte-{n}-s.webp" srcset="{d}carte-{n}-s.webp 240w, {d}carte-{n}.webp 440w" sizes="(max-width:734px) 26vw, {round(.236 * large)}px" width="440" height="544" alt="" data-c="{n}" style="--a:{a}deg" {charge if not tot else 'fetchpriority="low" decoding="async"'}>' for n, a in PAON)
        k += img('fid-tel', t['w'], t['h'], 21.2, 'k-tel', '')
        ratio = 1.58   # hauteur de l’éventail ouvert : les cartes ne passent jamais sur les boutons
    else:
        k = ''.join(img(l['f'], l['w'], l['h'], l['l'], f'k k{i}', f'left:{l["x"]}%;top:{l["y"]}%;width:{l["l"]}%' + (f';--dx:{l["dx"]}%' if 'dx' in l else ''))
                    for i, l in enumerate(c['calques']))
        ratio = c['ratio']
    return f'<div class="cq cq-{c["type"]}" data-cq="{mode}" role="img" aria-label="{alt}" style="--ar:{ratio}">{k}</div>'


FLECHES = ('<div class="rail-n"><button type="button" aria-label="Précédent"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button>'
           '<button type="button" aria-label="Suivant"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg></button></div>')

MENU = [('creation-site-internet/', 'Sites web'), ('application-ios/', 'Apps iPhone'), ('application-macos/', 'Apps Mac'),
        ('application-web/', 'Apps web'), ('solutions-ia/', 'IA'), ('carte-fidelite-digitale/', 'Fidélité')]
NB = '\u00a0'


def typo(h):
    """Espaces insécables dans le texte seulement (jamais dans les balises)."""
    parts = re.split(r'(<[^>]+>)', h)
    for i in range(0, len(parts), 2):
        t = parts[i]
        t = re.sub(r'(?<=\S) (?=[:;?!»])', NB, t)
        t = re.sub(r'(?<=\d) (?=\d{3}\b)', NB, t)
        t = re.sub(r'(?<=\d{3}) (?=m\b)', NB, t)
        t = t.replace('« ', '«' + NB)
        t = re.sub(r'(?<=\d) (?=(h|€|s|px|Mo)\b)', NB, t)
        parts[i] = t
    return ''.join(parts)


ACTIF = ' aria-current="page"'


def entete(r, h, ici=''):
    """Barre du haut. r : chemin vers la racine ; h : chemin vers l’accueil ('' sur l’accueil) ; ici : dossier de la page."""
    liens = ''.join(f'<a href="{r}{u}"{ACTIF if u == ici else ""}>{t}</a>' for u, t in MENU)
    return f'''<header class="bar" id="nav"><div class="bar-in">
  <a href="{h or '#top'}" class="logo" aria-label="{MARQUE}, accueil">{LOGO}MTX</a>
  <nav aria-label="Navigation principale" id="menu">{liens}<a href="{h}#realisations">Réalisations</a><a href="{h}#contact">Contact</a></nav>
  <div class="bar-r">
    {TOGGLE}
    <button class="burger" id="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu"><i></i><i></i></button>
  </div>
</div></header>'''


def pied(r, h, notes=(), fil=''):
    """Pied de page : petites lignes, fil d’Ariane des pages internes, colonnes de liens."""
    n = ''.join(f'<p>{x}</p>' for x in notes)
    return f'''<footer class="ft"><div class="ft-in">
  {f'<div class="ft-n">{n}</div>' if n else ''}{f'<nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="{h}">Accueil</a></li><li aria-current="page">{fil}</li></ol></nav>' if fil else ''}
  <div class="ft-c">
    <div><h2>Services</h2><a href="{r}creation-site-internet/">Création de site internet</a><a href="{r}application-ios/">Applications iPhone et iPad</a><a href="{r}application-macos/">Applications Mac</a><a href="{r}application-web/">Applications web</a><a href="{r}solutions-ia/">Solutions IA</a><a href="{r}carte-fidelite-digitale/">Carte de fidélité digitale</a></div>
    <div><h2>Studio</h2><a href="{h}#realisations">Réalisations</a><a href="{h}#methode">Méthode</a><a href="{h}#studio">Le studio</a></div>
    <div><h2>Pour vous</h2><a href="{h}#formules">Professionnels et particuliers</a><a href="{r}assistance/">Assistance des apps</a></div>
    <div><h2>Contact</h2><a href="{h}#contact">Démarrer un projet</a><a href="mailto:{EMAIL}">mtxdeveloppement<wbr>@gmail.com</a><a href="https://www.instagram.com/mtxstudiodev/" rel="me noopener">Instagram</a></div>
  </div>
  <div class="ft-b"><span>© 2026 {MARQUE}, mtx-developpement.fr</span><span><a href="{r}mentions-legales.html">Mentions légales</a><a href="{r}confidentialite.html">Confidentialité</a></span></div>
</div></footer>'''


NOTE_MARQUES = 'Apple, iPhone, iPad, Mac, Apple Watch et App Store sont des marques d’Apple Inc. Google Wallet est une marque de Google LLC. MTX Studio est un studio indépendant.'


# Version des feuilles de style et des scripts : les 8 premiers caractères du SHA-1 de leur contenu, ajoutés en ?v=
# à chaque lien. Un fichier modifié change donc d’adresse, et les navigateurs (Safari sur iPhone compris) chargent
# la nouvelle version au lieu de garder l’ancienne en cache. npm run check vérifie que les ?v= sont à jour.
VERSIONNES = ('assets/css/site.css', 'assets/js/site.js', 'assets/js/theme.js', 'assets/js/doc.js', 'assets/css/mtx.css', 'assets/js/mtx.js',
              'assets/css/demos.css', 'assets/js/demos.js')


def version(rel):
    return hashlib.sha1(open(os.path.join(RACINE, rel), 'rb').read()).hexdigest()[:8]


def script(r):
    """Script commun, avec l’adresse des démos cliquables qu’il charge à la demande."""
    v = lambda f: f'{r}{f}?v={version(f)}'
    return (f'<script src="{v("assets/js/mtx.js")}" data-demos-css="{v("assets/css/demos.css")}" '
            f'data-demos-js="{v("assets/js/demos.js")}" defer></script>')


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


def page(out, title, desc, body, noindex=False, absolu=False, jsonld=None, principal='doc', notes=(), fil=''):
    """Page complète : tête (CSP, référencement), menu, contenu, pied de page. Jetons du corps : {{ROOT}}, {{HOME}},
    {{EMAIL}}. jsonld : données structurées (chaîne JSON) ; principal : classe de <main> (pages de service : 'svc') ;
    notes : petites lignes du pied de page ; fil : nom de la page dans le fil d’Ariane."""
    r, h = racines(out, absolu)
    robots = 'noindex' if noindex else 'index, follow, max-image-preview:large, max-snippet:-1'
    canon = '' if noindex else f'<link rel="canonical" href="{url(out)}">\n<meta property="og:url" content="{url(out)}">\n'
    ld = f'<script type="application/ld+json">{jsonld}</script>\n' if jsonld else ''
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
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="{r}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{r}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{r}site.webmanifest">
<script src="{r}assets/js/theme.js?v={version('assets/js/theme.js')}"></script>
<link rel="stylesheet" href="{r}assets/css/mtx.css?v={version('assets/css/mtx.css')}">
{script(r)}
{ld}</head>
<body>
<a class="skip" href="#top">Aller au contenu</a>
{entete(r, h, out[:-len('index.html')] if principal == 'svc' else '')}

<main class="{principal}" id="top">
{body.rstrip()}
</main>

{pied(r, h, notes, fil)}
</body>
</html>
'''


def redirection(out, cible, phrase):
    """Ancienne adresse : GitHub Pages ne fait pas de redirection serveur, la page renvoie donc vers `cible`
    (une page de service, une section ou une carte de l’accueil).
    Pas de `noindex` ici : Google lit un `refresh` à 0 s comme une redirection permanente et reporte l’ancienne
    adresse (ses liens, son historique) sur la cible. Avec un `noindex`, il classe la page en « Exclue par la balise
    noindex » et s’arrête là, sans rien transmettre."""
    rel = racines(out)[1] + cible if cible.startswith('#') else '../' * out.count('/') + cible
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{MARQUE}</title>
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
