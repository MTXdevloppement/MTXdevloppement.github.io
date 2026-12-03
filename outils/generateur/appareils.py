"""Appareils dessinés en HTML (iPhone, fenêtre Safari, MacBook) et pictogrammes partagés.

Les pages écrivent des balises courtes, développées ici au moment de la génération :

    <x-iphone class="…" time="9:41" tone="light" activity="Commande confirmée" data-…>écrans</x-iphone>
    <x-safari class="…" url="maison-lenoir.fr" data-…>contenu du site</x-safari>
    <x-macbook class="…" app="Lenoir Pro" data-…>fenêtres</x-macbook>

Les attributs inconnus (data-*, style, aria-*) sont recopiés sur l’élément extérieur.
Les pictogrammes (<symbol>) rejoignent le sprite placé en tête de chaque page : une page les appelle par
<svg><use href="#id"/></svg>, sans requête supplémentaire.
"""
import re

_ATTR = re.compile(r'([\w:-]+)(?:\s*=\s*"([^"]*)")?')

def _attrs(s):
    return {k: (v if v is not None else '') for k, v in _ATTR.findall(s or '')}

def _rest(a, skip):
    return ''.join(f' {k}="{v}"' if v != '' else f' {k}' for k, v in a.items() if k not in skip)

def _ico(i, cls='', vb='0 0 24 24'):
    c = f' class="{cls}"' if cls else ''
    return f'<svg{c} viewBox="{vb}" aria-hidden="true"><use href="#{i}"/></svg>'

# ---------------------------------------------------------------------------------------------------- iPhone
def iphone(a, inner):
    tone = ' ios--light' if a.get('tone') == 'light' else ''
    time = a.get('time', '9:41')
    act = a.get('activity')
    island = ('<div class="island"><i class="island-cam"></i>'
              + (f'<span class="island-act">{_ico("ios-check", "island-ok")}<b>{act}</b></span>' if act else '')
              + '</div>')
    return (f'<div class="iphone {a.get("class", "")}"{_rest(a, ("class", "time", "tone", "activity"))}>'
            '<div class="iphone-body"><i class="hw hw-act"></i><i class="hw hw-vu"></i><i class="hw hw-vd"></i><i class="hw hw-pow"></i><i class="hw hw-cam"></i>'
            f'<div class="iphone-screen"><div class="ios{tone}">{inner}'
            f'<div class="ios-status"><span class="ios-time">{time}</span><span class="ios-ic">{_ico("ios-sb", "", "0 0 72 13")}</span></div>'
            f'{island}<i class="home-ind"></i></div></div></div></div>')

# ---------------------------------------------------------------------------------------------------- Safari (macOS)
def safari(a, inner):
    url = a.get('url', '')
    return (f'<div class="safari {a.get("class", "")}"{_rest(a, ("class", "url"))}>'
            '<div class="safari-bar"><span class="tl"><i></i><i></i><i></i></span>'
            f'{_ico("sf-side", "sf-i")}<span class="sf-nav">{_ico("i-back", "sf-i")}{_ico("i-fwd", "sf-i sf-off")}</span>'
            f'<span class="sf-url">{_ico("sf-page", "sf-pg")}<span class="sf-host">{url}</span>{_ico("sf-reload", "sf-rl")}<i class="sf-load"></i></span>'
            f'<span class="sf-tools">{_ico("sf-share", "sf-i")}{_ico("sf-plus", "sf-i")}{_ico("sf-tabs", "sf-i")}</span></div>'
            f'<div class="safari-view"><div class="web">{inner}</div></div></div>')

# ---------------------------------------------------------------------------------------------------- MacBook Pro
def macbook(a, inner):
    app = a.get('app', 'Finder')
    menus = ''.join(f'<span>{m}</span>' for m in ('Fichier', 'Édition', 'Présentation', 'Fenêtre', 'Aide'))
    return (f'<div class="macbook {a.get("class", "")}"{_rest(a, ("class", "app"))}>'
            '<div class="mb-lid"><div class="mb-screen"><div class="mb-display"><div class="macos">'
            f'<div class="mac-menubar"><span class="mm-l"><b>{app}</b>{menus}</span>'
            f'<span class="mm-r">{_ico("m-batt", "", "0 0 28 14")}{_ico("m-wifi")}{_ico("m-search")}{_ico("m-cc")}<span>jeu. 4 déc.&nbsp; 9:41</span></span></div>'
            f'{inner}<i class="mb-notch"></i></div></div></div></div>'
            '<div class="mb-base"><i class="mb-groove"></i></div></div>')

TAGS = {'x-iphone': iphone, 'x-safari': safari, 'x-macbook': macbook}
_TAG = re.compile(r'<(x-iphone|x-safari|x-macbook)\b([^>]*)>(.*?)</\1>', re.S)

def developper(html_text):
    """Remplace les balises d’appareils par leur balisage complet."""
    return _TAG.sub(lambda m: TAGS[m.group(1)](_attrs(m.group(2)), m.group(3)), html_text)

# ---------------------------------------------------------------------------------------------------- pictogrammes
_S = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
SYMBOLES = ''.join([
    # barre d’état iOS : réseau, Wi-Fi, batterie
    '<symbol id="ios-sb" viewBox="0 0 72 13"><g fill="currentColor"><rect x="0" y="8.2" width="3.2" height="4.3" rx=".9"/><rect x="4.6" y="5.9" width="3.2" height="6.6" rx=".9"/>'
    '<rect x="9.2" y="3.5" width="3.2" height="9" rx=".9"/><rect x="13.8" y="1" width="3.2" height="11.5" rx=".9"/>'
    '<path d="M30.2 3.1a9.6 9.6 0 0 1 6.9 2.9l1.2-1.3a11.4 11.4 0 0 0-16.2 0l1.2 1.3a9.6 9.6 0 0 1 6.9-2.9zm0 3.6a6 6 0 0 1 4.3 1.8l1.2-1.3a7.7 7.7 0 0 0-11 0l1.2 1.3a6 6 0 0 1 4.3-1.8zm0 3.6a2.4 2.4 0 0 1 1.7.7l-1.7 1.8-1.7-1.8a2.4 2.4 0 0 1 1.7-.7z"/>'
    '<rect x="44.5" y=".7" width="24" height="11.6" rx="3.6" fill="none" stroke="currentColor" stroke-opacity=".38"/><rect x="46.6" y="2.8" width="17.6" height="7.4" rx="2"/>'
    '<path d="M70 4.6v3.8a2 2 0 0 0 0-3.8z" fill-opacity=".45"/></g></symbol>',
    '<symbol id="ios-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7.2 12.4l3.1 3.1 6.5-6.7" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>',
    # navigation
    f'<symbol id="i-back" viewBox="0 0 24 24"><path {_S} d="M15 4.5 7.5 12l7.5 7.5"/></symbol>',
    f'<symbol id="i-fwd" viewBox="0 0 24 24"><path {_S} d="M9 4.5l7.5 7.5L9 19.5"/></symbol>',
    f'<symbol id="i-search" viewBox="0 0 24 24"><g {_S}><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></g></symbol>',
    f'<symbol id="i-x" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".35"/><path d="m8.5 8.5 7 7m0-7-7 7" stroke="#fff" stroke-width="2" stroke-linecap="round"/></symbol>',
    '<symbol id="i-loc" viewBox="0 0 24 24"><path fill="currentColor" d="M20.6 3.4 3.8 10.6c-.8.4-.7 1.5.2 1.7l6.6 1.1 1.1 6.6c.2.9 1.3 1 1.7.2z"/></symbol>',
    f'<symbol id="i-car" viewBox="0 0 24 24"><g {_S}><path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5"/><circle cx="8" cy="13" r=".6" fill="currentColor"/><circle cx="16" cy="13" r=".6" fill="currentColor"/></g></symbol>',
    f'<symbol id="i-phone" viewBox="0 0 24 24"><path {_S} d="M6.5 3.5h3l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/></symbol>',
    f'<symbol id="i-globe" viewBox="0 0 24 24"><g {_S}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></g></symbol>',
    # barre d’onglets
    f'<symbol id="i-house" viewBox="0 0 24 24"><path {_S} d="M3.5 11 12 4l8.5 7M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5"/></symbol>',
    f'<symbol id="i-bag" viewBox="0 0 24 24"><g {_S}><path d="M5 8h14l-1 12.5H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></g></symbol>',
    f'<symbol id="i-card" viewBox="0 0 24 24"><g {_S}><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 14.5h4"/></g></symbol>',
    f'<symbol id="i-user" viewBox="0 0 24 24"><g {_S}><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/></g></symbol>',
    f'<symbol id="i-flash" viewBox="0 0 24 24"><g {_S}><path d="M8 3h8v3l-2 3v11.5h-4V9L8 6z"/><path d="M12 13v2"/></g></symbol>',
    f'<symbol id="i-cam" viewBox="0 0 24 24"><g {_S}><path d="M3.5 8.5h3.5l1.5-2.5h7l1.5 2.5h3.5v11h-17z"/><circle cx="12" cy="13.5" r="3.5"/></g></symbol>',
    f'<symbol id="i-bell" viewBox="0 0 24 24"><path {_S} d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></symbol>',
    f'<symbol id="i-clock" viewBox="0 0 24 24"><g {_S}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g></symbol>',
    # Safari (macOS et iOS)
    f'<symbol id="sf-side" viewBox="0 0 24 24"><g {_S} stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M9.5 5v14M5.5 9h2M5.5 12h2"/></g></symbol>',
    f'<symbol id="sf-share" viewBox="0 0 24 24"><g {_S} stroke-width="1.6"><path d="M8.5 9H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1.5"/><path d="M12 14V3M8.5 6.5 12 3l3.5 3.5"/></g></symbol>',
    f'<symbol id="sf-plus" viewBox="0 0 24 24"><path {_S} stroke-width="1.6" d="M12 5v14M5 12h14"/></symbol>',
    f'<symbol id="sf-tabs" viewBox="0 0 24 24"><g {_S} stroke-width="1.6"><rect x="7.5" y="3.5" width="13" height="13" rx="2.5"/><path d="M16.5 20.5h-11a2 2 0 0 1-2-2v-11"/></g></symbol>',
    f'<symbol id="sf-page" viewBox="0 0 24 24"><g {_S} stroke-width="1.6"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 12.5h8M8 16h5"/></g></symbol>',
    f'<symbol id="sf-reload" viewBox="0 0 24 24"><g {_S} stroke-width="1.7"><path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M17.5 3.5v4h-4"/></g></symbol>',
    f'<symbol id="sf-book" viewBox="0 0 24 24"><g {_S}><path d="M12 6.5c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V19.5"/></g></symbol>',
    # barre des menus macOS
    '<symbol id="m-batt" viewBox="0 0 28 14"><g fill="currentColor"><rect x=".7" y="1.2" width="23" height="11.6" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="2.7" y="3.2" width="16" height="7.6" rx="1.8"/><path d="M25.4 5v4a2 2 0 0 0 0-4z" fill-opacity=".5"/></g></symbol>',
    '<symbol id="m-wifi" viewBox="0 0 24 24"><path fill="currentColor" d="M12 5.5a12.6 12.6 0 0 1 9 3.7l-1.5 1.6a10.4 10.4 0 0 0-15 0L3 9.2a12.6 12.6 0 0 1 9-3.7zm0 4.6a8 8 0 0 1 5.7 2.4l-1.5 1.6a5.9 5.9 0 0 0-8.4 0l-1.5-1.6A8 8 0 0 1 12 10.1zm0 4.6a3.4 3.4 0 0 1 2.4 1l-2.4 2.6-2.4-2.6a3.4 3.4 0 0 1 2.4-1z"/></symbol>',
    f'<symbol id="m-search" viewBox="0 0 24 24"><g {_S} stroke-width="2"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m14.5 14.5 4.5 4.5"/></g></symbol>',
    f'<symbol id="m-cc" viewBox="0 0 24 24"><g {_S} stroke-width="1.7"><rect x="3.5" y="5" width="17" height="6" rx="3"/><rect x="3.5" y="13" width="17" height="6" rx="3"/><circle cx="17.5" cy="8" r="1.6" fill="currentColor"/><circle cx="6.5" cy="16" r="1.6" fill="currentColor"/></g></symbol>',
    # barre latérale de l’app Mac
    f'<symbol id="i-sun" viewBox="0 0 24 24"><g {_S}><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M6.6 6.6 5.2 5.2M18.8 18.8l-1.4-1.4M6.6 17.4l-1.4 1.4M18.8 5.2l-1.4 1.4"/></g></symbol>',
    f'<symbol id="i-list" viewBox="0 0 24 24"><g {_S}><path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r=".9" fill="currentColor"/><circle cx="4.8" cy="12" r=".9" fill="currentColor"/><circle cx="4.8" cy="17.5" r=".9" fill="currentColor"/></g></symbol>',
    f'<symbol id="i-box" viewBox="0 0 24 24"><g {_S}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></g></symbol>',
    f'<symbol id="i-heart" viewBox="0 0 24 24"><path {_S} d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></symbol>',
    f'<symbol id="i-chart" viewBox="0 0 24 24"><path {_S} d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></symbol>',
    f'<symbol id="i-gear" viewBox="0 0 24 24"><g {_S}><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/></g></symbol>',
    # tampons et logos des cartes (pleins, pour l’effet d’encre)
    '<symbol id="st-cafe" viewBox="0 0 24 24"><g fill="currentColor"><path d="M4 9.5h12.5V14a5.5 5.5 0 0 1-5.5 5.5H9.5A5.5 5.5 0 0 1 4 14z"/><path d="M16.5 10.5h1.2a3 3 0 0 1 0 6h-1.6v-1.9h1.6a1.1 1.1 0 0 0 0-2.2h-1.2z"/>'
    '<rect x="2.5" y="20.6" width="16" height="1.7" rx=".85"/></g><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 2.8c-1 1.2 1 2.2 0 3.6M12 2.8c-1 1.2 1 2.2 0 3.6"/></g></symbol>',
    '<symbol id="st-pain" viewBox="0 0 24 24"><g fill="currentColor"><path d="M11.2 22.5h1.6V8.5h-1.6z"/><path d="M12 9.2C9.4 8.9 8 6.9 8.3 4.3 10.9 4.6 12.3 6.6 12 9.2zM12 9.2c2.6-.3 4-2.3 3.7-4.9-2.6.3-4 2.3-3.7 4.9z"/>'
    '<path d="M12 13.3c-2.6-.3-4-2.3-3.7-4.9 2.6.3 4 2.3 3.7 4.9zM12 13.3c2.6-.3 4-2.3 3.7-4.9-2.6.3-4 2.3-3.7 4.9z"/><path d="M12 17.4c-2.6-.3-4-2.3-3.7-4.9 2.6.3 4 2.3 3.7 4.9zM12 17.4c2.6-.3 4-2.3 3.7-4.9-2.6.3-4 2.3-3.7 4.9z"/>'
    '<path d="M12 5.1c-.9-.9-.9-2.6 0-3.6.9 1 .9 2.7 0 3.6z"/></g></symbol>',
    '<symbol id="st-ciseaux" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="6.5" cy="17.5" r="3.2"/><circle cx="17.5" cy="17.5" r="3.2"/><path d="M8.6 15.2 18.5 2.5M15.4 15.2 5.5 2.5"/></g><circle cx="12" cy="11.2" r="1.1" fill="currentColor"/></symbol>',
    '<symbol id="st-cadeau" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v9.5H4zM3 7h18v4H3zM12 7v13.5M12 7C10 3 7 4 7.5 6S12 7 12 7zm0 0c2-4 5-3 4.5-1S12 7 12 7z"/></g></symbol>',
])
