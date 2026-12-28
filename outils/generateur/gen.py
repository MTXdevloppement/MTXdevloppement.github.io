# Assemble les pages du site de MTX Studio (version 3) : en-tête, barre globale, barre du pôle, menu mobile,
# pied de page et données structurées communs ; le corps de chaque page vient de pages/*.html.
# Les sites des réalisations (/realisations/) ne sont jamais touchés.
#
# Usage (depuis la racine du dépôt) :
#   python3 outils/generateur/gen.py .            le site, à sa place
#   python3 outils/generateur/gen.py . --apercu   le même site dans /apercu/, non indexé, pour validation
import json, re, html, sys, os, hashlib, base64
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
ASSETS = os.path.join(REPO, 'assets')
SITE = REPO
APERCU = '--apercu' in sys.argv
O = 'https://mtx-developpement.fr/'
EMAIL = 'mtxdeveloppement@gmail.com'

def mailto(subject, body):
    q = lambda s: quote(s, safe='')
    return f'mailto:{EMAIL}?subject={q(subject)}&amp;body={q(body)}'

MAILS = {
    'MAIL_PROJET': mailto('Un projet pour MTX Studio', 'Bonjour,\n\nMon projet en quelques lignes :\n\n\nType de projet (site internet, application, IA) et appareils visés :\n\n\nÉchéance souhaitée :\n\n'),
    'MAIL_BONJOUR': mailto('Bonjour MTX Studio', 'Bonjour,\n\n'),
    'MAIL_ORIENTER': mailto('Je ne sais pas par où commencer', 'Bonjour,\n\nVoici ce que j’aimerais faire (même si ce n’est pas encore clair) :\n\n\nMon entreprise et mon secteur :\n\n'),
    'MAIL_DEVIS': mailto('Devis site internet', 'Bonjour,\n\nJe souhaite un devis pour un site internet.\n\nEntreprise et secteur :\n\nCréation ou refonte (adresse du site actuel) :\n\nCe que le site doit permettre (présenter, prendre des rendez-vous, vendre…) :\n\nÉchéance souhaitée :\n\n'),
    'MAIL_AUDIT': mailto('Audit gratuit de mon site', 'Bonjour,\n\nPouvez-vous auditer mon site actuel ?\n\nAdresse du site :\n\nCe qui me gêne aujourd’hui :\n\nMon objectif (plus de contacts, de ventes, de réservations…) :\n\n'),
    'MAIL_APP': mailto('Un projet d’application', 'Bonjour,\n\nMon idée d’application en quelques lignes :\n\n\nPour qui, et sur quels appareils (iPhone, iPad, Apple Watch, Mac, navigateur) :\n\nCe qui existe déjà (maquettes, site, logiciel actuel) :\n\nÉchéance souhaitée :\n\n'),
    'MAIL_IA': mailto('Un projet d’IA', 'Bonjour,\n\nLa tâche que j’aimerais confier à une IA :\n\n\nLes documents ou outils concernés (sans données confidentielles dans ce message) :\n\nMes contraintes (confidentialité, budget, délai) :\n\n'),
    'MAIL_QUESTION': mailto('Une question pour MTX Studio', 'Bonjour,\n\nJ’ai une question :\n\n'),
}

ICONS = {
    'LOCK': '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 4.5V3.4a2.5 2.5 0 0 1 5 0v1.1M2 4.5h6v4.5H2z" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
    'DOTS': '<span class="win-dots" aria-hidden="true"><span></span><span></span><span></span></span>',
}

SUN = ('<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/>'
       '<path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55"/></svg>')
MOON = ('<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">'
        '<path d="M20.2 14.3A8.4 8.4 0 0 1 9.7 3.8a8.4 8.4 0 1 0 10.5 10.5Z"/></svg>')

# Les trois pôles : nom, adresse, phrase courte pour le menu.
POLES = {
    'web': dict(nom='Sites internet', court='Sites internet', home='sites-internet/', desc='Création, refonte et boutiques'),
    'app': dict(nom='Applications', court='Applications', home='applications/', desc='iPhone, iPad, Apple Watch, Mac et web'),
    'ia': dict(nom='Intelligence artificielle', court='IA', home='intelligence-artificielle/', desc='Assistants, automatisations, IA locale'),
}

def roots(p):
    """root : racine du site du studio (aperçu compris) ; base : racine du dépôt (images, réalisations)."""
    if p.get('absolu'):
        return ('/apercu/' if APERCU else '/'), '/'
    depth = p['out'].count('/')
    root = '../' * depth
    return root, ('../' + root if APERCU else root)

def href(p, h):
    if h.startswith(('mailto:', '{{', 'http', '#')): return h
    return p['root'] + h

# ---------- Barre globale et menu mobile --------------------------------------------

def navbar(p):
    root, pole = p['root'], p.get('pole')
    home = root or './'
    local = '' if p.get('hub') else (root or './')   # sur l’accueil, les rubriques sont des ancres de la page
    def poles_links():
        out = []
        for k in ('web', 'app', 'ia'):
            cur = ' aria-current="page"' if pole == k and p.get('pole_home') else (' aria-current="true"' if pole == k else '')
            out.append(f'<a href="{root}{POLES[k]["home"]}"{cur}>{POLES[k]["court"]}</a>')
        return ''.join(out)
    m_poles = ''.join(
        f'    <a href="{root}{POLES[k]["home"]}" data-close-menu><span class="mono">/{POLES[k]["home"]}</span><b>{POLES[k]["nom"]}</b><small>{POLES[k]["desc"]}</small></a>\n'
        for k in ('web', 'app', 'ia'))
    return (f'<header class="bar" data-navbar>\n'
            f'  <div class="wrap bar-in">\n'
            f'    <a class="brand" href="{home}" aria-label="MTX Studio, accueil" translate="no"><svg viewBox="0 0 56 70" aria-hidden="true"><use href="#x-glyph"/></svg><span>MTX Studio</span></a>\n'
            f'    <nav class="bar-nav" aria-label="Navigation principale">{poles_links()}<span class="bar-sep" aria-hidden="true"></span>'
            f'<a href="{local}#realisations">Réalisations</a><a href="{local}#studio">Le studio</a></nav>\n'
            f'    <div class="bar-act">\n'
            f'      <button class="icon-btn" type="button" aria-label="Changer de thème" data-theme-toggle>{SUN}{MOON}</button>\n'
            f'      <a class="btn btn-sm nav-cta" href="{local}#contact">Contact</a>\n'
            f'      <button class="icon-btn menu-toggle" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="menu-mobile" data-menu-toggle><span></span><span></span><span></span></button>\n'
            f'    </div>\n'
            f'  </div>\n'
            f'</header>\n'
            f'<nav class="m-menu" id="menu-mobile" aria-label="Navigation mobile" data-menu>\n'
            f'  <div class="m-poles">\n{m_poles}  </div>\n'
            f'  <div class="m-more">\n'
            f'    <a href="{home}" data-close-menu>Accueil</a>\n'
            f'    <a href="{local}#realisations" data-close-menu>Réalisations</a>\n'
            f'    <a href="{local}#studio" data-close-menu>Le studio</a>\n'
            f'    <a href="{local}#questions" data-close-menu>Questions</a>\n'
            f'    <a href="{local}#contact" data-close-menu>Contact</a>\n'
            f'  </div>\n'
            f'  <div class="m-foot">\n'
            f'    <a class="btn" href="{{{{MAIL_PROJET}}}}" data-close-menu>Écrire au studio</a>\n'
            f'    <p>{EMAIL} · réponse sous 24&nbsp;h ouvrées</p>\n'
            f'  </div>\n'
            f'</nav>\n')

# ---------- Barre du pôle : chemin de la page, rubriques, action ----------------------

def path_html(p):
    root = p['root']
    parts = [f'<li><a href="{root or "./"}" translate="no">mtx-developpement.fr</a></li>']
    for i, (label, h) in enumerate(p.get('chemin', [])):
        last = i == len(p['chemin']) - 1
        parts.append(f'<li aria-current="page">{label}</li>' if last else f'<li><a href="{root}{h}">{label}</a></li>')
    return f'<ol class="path">{"".join(parts)}</ol>'

def subnav(p):
    if not p.get('pole'): return ''
    items = ''.join(f'<li><a href="#{i}">{label}</a></li>' for i, label in p.get('rubriques', []))
    cta = p.get('cta')
    btn = f'\n    <a class="btn btn-sm" href="{href(p, cta[1])}">{cta[0]}</a>' if cta else ''
    return (f'<nav class="sub" aria-label="Chemin et rubriques de la page">\n'
            f'  <div class="wrap sub-in">\n'
            f'    {path_html(p)}\n'
            f'    <ul class="sub-list" data-sub>{items}</ul>{btn}\n'
            f'  </div>\n'
            f'</nav>\n')

# ---------- Pied de page ---------------------------------------------------------------

def footer(p):
    root = p['root']
    home = root or './'
    local = '' if p.get('hub') else (root or './')
    def col(k, links):
        P = POLES[k]
        return (f'<nav class="foot-col" aria-labelledby="pied-{k}"><h2 id="pied-{k}">{P["nom"]}<span class="mono">/{P["home"]}</span></h2><ul>'
                + ''.join(f'<li><a href="{root}{h}">{t}</a></li>' for t, h in links) + '</ul></nav>')
    call = '' if p.get('hub') else (
        '    <div class="foot-call">\n'
        '      <p class="k">Un projet, une question&#8239;? Réponse sous 24&nbsp;h ouvrées.</p>\n'
        f'      <a class="big-mail" href="{{{{MAIL_PROJET}}}}" data-fit><span data-fit-line>{EMAIL}</span></a>\n'
        '    </div>\n')
    cols = '\n      '.join([
        col('web', [('Vue d’ensemble', 'sites-internet/'), ('Refonte', 'sites-internet/refonte/'), ('Formules', 'sites-internet/tarifs/'), ('Demande de devis', 'sites-internet/tarifs/#devis')]),
        col('app', [('Vue d’ensemble', 'applications/'), ('Ce que nous créons', 'applications/#creations'), ('Réalisations', 'applications/#realisations'), ('Devis', 'applications/#budget')]),
        col('ia', [('Vue d’ensemble', 'intelligence-artificielle/'), ('Cas d’usage', 'intelligence-artificielle/#usages'), ('Vos données', 'intelligence-artificielle/#donnees'), ('Devis', 'intelligence-artificielle/#budget')]),
    ])
    return (f'<footer class="foot">\n  <div class="wrap">\n{call}'
            f'    <div class="foot-grid">\n'
            f'      <div class="foot-id"><a class="brand" href="{home}" translate="no"><svg viewBox="0 0 56 70" aria-hidden="true"><use href="#x-glyph"/></svg><span>MTX Studio</span></a>'
            f'<p>Sites internet, applications et IA sur mesure, conçus et codés à Menton, pour des entreprises de toute la France.</p></div>\n'
            f'      {cols}\n'
            f'      <nav class="foot-col" aria-labelledby="pied-studio"><h2 id="pied-studio">Studio<span class="mono">/</span></h2><ul>\n'
            f'        <li><a href="{home}">Accueil</a></li>\n'
            f'        <li><a href="{local}#realisations">Réalisations</a></li>\n'
            f'        <li><a href="{local}#studio">Le studio</a></li>\n'
            f'        <li><a href="{local}#contact">Contact</a></li>\n'
            f'        <li><a href="{root}assistance/">Assistance des apps</a></li>\n'
            f'        <li><a href="{root}mentions-legales.html">Mentions légales</a></li>\n'
            f'        <li><a href="{root}confidentialite.html">Confidentialité</a></li>\n'
            f'      </ul></nav>\n'
            f'    </div>\n'
            f'    <div class="foot-bottom">\n'
            f'      <span>© 2026 MTX Studio (MTX Développement), Menton</span>\n'
            f'      <button class="push" type="button" data-theme-toggle><span data-theme-label>Changer de thème</span></button>\n'
            f'      <a href="#contenu" data-top>Haut de page</a>\n'
            f'    </div>\n  </div>\n</footer>\n')

SPRITE = '''<p class="sr-only" aria-live="polite" data-live></p>
<svg width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g-x" x1="30" x2="70" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2997ff"/><stop offset=".4" stop-color="#a78bfa"/><stop offset=".75" stop-color="#ff6ec7"/><stop offset="1" stop-color="#ffb86b"/></linearGradient>
    <symbol id="x-glyph" viewBox="22 15 56 70"><path d="M33 26l34 48M67 26L33 74" fill="none" stroke="url(#g-x)" stroke-width="16" stroke-linecap="round"/></symbol>
    <symbol id="x-mono" viewBox="22 15 56 70"><path d="M33 26l34 48M67 26L33 74" fill="none" stroke="currentColor" stroke-width="16"/></symbol>
  </defs>
</svg>
'''

# ---------- Données structurées -----------------------------------------------------------

def txt(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = html.unescape(s)
    return re.sub(r'[  ]', ' ', s).strip()

def faq_ld(body, url):
    faq = []
    for q, a in re.findall(r'<summary><h3>(.*?)</h3>.*?</summary>\s*<p class="faq-a">(.*?)</p>', body, re.S):
        faq.append({"@type": "Question", "name": txt(q), "acceptedAnswer": {"@type": "Answer", "text": txt(a)}})
    return {"@type": "FAQPage", "@id": url + "#questions", "mainEntity": faq} if faq else None

def breadcrumbs(p):
    items = [{"@type": "ListItem", "position": 1, "name": "MTX Studio", "item": O}]
    for i, (n, path) in enumerate(p.get('crumbs', []), start=2):
        items.append({"@type": "ListItem", "position": i, "name": n, "item": O + path})
    return {"@type": "BreadcrumbList", "itemListElement": items}

# ---------- Feuilles et scripts ------------------------------------------------------------
# Chaque fichier est appelé avec une empreinte de son contenu (?v=…) : quand il change, l’adresse change.

def empreinte(chemin):
    return hashlib.sha1(open(chemin, 'rb').read()).hexdigest()[:10]

def versionne(dossier, nom):
    nom = nom.split('?')[0]
    return f'{nom}?v={empreinte(os.path.join(ASSETS, dossier, nom))}'

def minifie_css(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\s+', ' ', css)
    css = re.sub(r'\s*([{};>])\s*', r'\1', css)
    css = re.sub(r',\s+', ',', css)
    css = re.sub(r'\s*:\s*(?=[^{}]*;|[^{}]*})', ':', css)
    return css.replace(';}', '}').strip() + '\n'

def assemble_css():
    """studio.css (source lisible) -> studio.min.css. Le bloc « sombre » est écrit une fois avec
    :root[data-theme="dark"] ; il est dupliqué pour les visiteurs dont le système est en sombre."""
    src = open(os.path.join(ASSETS, 'css', 'studio.css'), encoding='utf8').read()
    a = src.index('/* sombre: début */')
    b = src.index('/* sombre: fin */')
    sombre = src[a:b]
    systeme = sombre.replace(':root[data-theme="dark"]', ':root:not([data-theme="light"])')
    src = src[:b] + '@media (prefers-color-scheme: dark) {\n' + systeme + '\n}\n' + src[b:]
    corps = '/* MTX Studio — assemblé par outils/generateur/gen.py depuis studio.css. Ne pas modifier à la main. */\n' + minifie_css(src)
    open(os.path.join(ASSETS, 'css', 'studio.min.css'), 'w', encoding='utf8').write(corps)

# Scripts intégrés et politique de sécurité du contenu (CSP). GitHub Pages n’envoie pas d’en-têtes
# personnalisés : la CSP passe par une balise meta, et les scripts intégrés sont autorisés par leur empreinte.
THEME_JS = "(function(d){try{var t=localStorage.getItem('mtx-theme');if(t==='dark'||t==='light')d.dataset.theme=t}catch(e){}d.classList.add('js')})(document.documentElement)"
SPEC_JS = '{"prefetch":[{"where":{"href_matches":["/sites-internet/*","/applications/","/intelligence-artificielle/","/"]},"eagerness":"moderate"}]}'
def sha(js): return "'sha256-" + base64.b64encode(hashlib.sha256(js.encode('utf8')).digest()).decode() + "'"
CSP = ("default-src 'self'; script-src 'self' " + sha(THEME_JS) + " " + sha(SPEC_JS) + "; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; "
       "base-uri 'self'; form-action 'self'; upgrade-insecure-requests")

def head(p, ld):
    base = p['base']
    url = O + p['path']
    css = f'<link rel="stylesheet" href="{base}assets/css/{versionne("css", "studio.min.css")}">\n'
    js = ''.join(f'<script src="{base}assets/js/{versionne("js", j)}" defer></script>\n' for j in p['js'])
    og = O + 'assets/img/' + p.get('og', 'og-mtx-studio.png')
    robots = 'noindex, nofollow' if (APERCU or p.get('noindex')) else 'index, follow, max-image-preview:large, max-snippet:-1'
    canon = '' if p.get('noindex') else f'<link rel="canonical" href="{url}">\n'
    body_cls = ' class="has-sub"' if p.get('pole') else ''
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{p['title']}</title>
<meta name="description" content="{p['desc']}">
<meta name="author" content="MTX Studio">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="robots" content="{robots}">
{canon}<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="MTX Studio">
<meta property="og:title" content="{p['title']}">
<meta property="og:description" content="{p['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{p.get('og_alt', 'MTX Studio : sites internet, applications et IA')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{p['title']}">
<meta name="twitter:description" content="{p['desc']}">
<meta name="twitter:image" content="{og}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="icon" href="{base}assets/img/mtx-icone.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{base}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{base}site.webmanifest">
<script>{THEME_JS}</script>
<link rel="preload" as="font" type="font/woff2" href="{base}assets/fonts/geist-latin.woff2" crossorigin>
{css}{js}<script type="speculationrules">{SPEC_JS}</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(',', ':'))}</script>
</head>
<body{body_cls}>
<a class="skip-link" href="#contenu">Aller au contenu</a>
'''

def finish(out, p):
    for k, v in p.get('tokens', {}).items(): out = out.replace('{{' + k + '}}', v)
    for k, v in {**MAILS, **ICONS}.items(): out = out.replace('{{' + k + '}}', v)
    out = out.replace('{{ROOT}}', p['root']).replace('{{BASE}}', p['base'])
    left = re.findall(r'\{\{[A-Z_]+\}\}', out)
    assert not left, (p['out'], left)
    return out

def build(p, body=None):
    p['root'], p['base'] = roots(p)
    if body is None:
        body = open(os.path.join(HERE, 'pages', p['body']), encoding='utf8').read()
    url = O + p['path']
    graph = []
    if p.get('crumbs'): graph.append(breadcrumbs(p))
    graph.append({"@type": "WebPage", "@id": url + "#page", "url": url, "name": p['title'], "inLanguage": "fr-FR",
                  "isPartOf": {"@id": O + "#site"}, "description": p['desc'],
                  "primaryImageOfPage": O + 'assets/img/' + p.get('og', 'og-mtx-studio.png'),
                  **({"about": {"@id": p['about']}} if p.get('about') else {})})
    for extra in p.get('ld', []): graph.append(extra(body) if callable(extra) else extra)
    f = faq_ld(body, url)
    if f: graph.append(f)
    ld = {"@context": "https://schema.org", "@graph": graph}
    main_cls = f' class="{p["main"]}"' if p.get('main') else ''
    out = (head(p, ld) + navbar(p) + subnav(p) + f'\n<main id="contenu"{main_cls}>\n' + body + '\n</main>\n\n'
           + footer(p) + '\n' + SPRITE + '</body>\n</html>\n')
    out = finish(out, p)
    dest = os.path.join(SITE, 'apercu' if APERCU else '', p['out'])
    os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'w', encoding='utf8').write(out)
    print(f"{('apercu/' if APERCU else '') + p['out']:46s} {len(out)//1024:4d} Ko  FAQ:{len(f['mainEntity']) if f else 0}")

if __name__ == '__main__':
    sys.path.insert(0, HERE)
    assemble_css()
    from config import PAGES
    for p in PAGES: build(p)
