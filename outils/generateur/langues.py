# Pages en italien et en anglais (janvier 2027) : it/, en/ et leur page de confidentialité.
#
# Elles sont fabriquées à partir des pages françaises : même structure, mêmes images, mêmes prix. Seuls les textes
# changent, pris dans langues.json (une ligne par texte : français, italien, anglais). Modifier un texte français sans
# compléter langues.json arrête la construction et affiche la ligne à ajouter : aucune page ne reste à moitié traduite.
#
# - {€} dans langues.json : un prix, écrit à la façon de la langue (390 €, €390). Les prix viennent de PRIX (gabarit.py).
# - Les pages de service n'existent qu'en français : leurs liens mènent à la partie correspondante de l'accueil traduit.
# - Les autres pages françaises (mentions légales, assistance) restent liées, avec hreflang="fr".
import html as H, json, os, posixpath, re
from gabarit import O, TEL_LU, TRADUITES, alternances, langues, url

HERE = os.path.dirname(os.path.abspath(__file__))
TEXTES = {l: {} for l in ('it', 'en')}
for fr, it, en in json.load(open(os.path.join(HERE, 'langues.json'), encoding='utf8')):
    TEXTES['it'][fr], TEXTES['en'][fr] = it, en

LOCALE = {'it': 'it_IT', 'en': 'en_GB'}
SECTIONS = {'creation-site-internet': 'sites-web', 'application-ios': 'applications', 'application-macos': 'apps-mac',
            'application-web': 'apps-web', 'solutions-ia': 'ia', 'carte-fidelite-digitale': 'fidelite'}
# Ne se traduit pas : noms propres, coordonnées, codes.
INVARIANT = re.compile(r'^(MTX( Studio| Viewer| Loyalty)?|FR|IT|EN|Instagram|WhatsApp|Google|Supabase|Brevo|Gmail|mtxdeveloppement|@gmail\.com|mtxdeveloppement@gmail\.com'
                       r'|[\d\s]+|5,0|© \d{4} .*|er|cnil\.fr|36 Val du Careï, 06500 Menton, France|Kompagnion|Triade|GoRun|Space|Sténo|Escale|Tirelire|Épure|Synapse|Tiroir|Élan|Memora|Maillon'
                       r'|Mue|Volta|Knowledge AI|Startup3D|Gestion)$')
ATTRIBUTS = ('aria-label', 'alt', 'title')


def montant(t, l):
    """390 € : inchangé en italien (1.490 €), €390 en anglais."""
    n = re.sub(r'\D', '', t)
    return f'€{int(n):,}' if l == 'en' else f'{int(n):,}'.replace(',', '.') + '\u00a0€'


class Traducteur:
    def __init__(self, l):
        self.l, self.manque, self.vus = l, [], set()

    def texte(self, brut):
        """Un texte, avec ses espaces de début et de fin. Les entités et les espaces insécables sont ramenées à des espaces simples."""
        t = re.sub(r'\s+', ' ', H.unescape(brut).replace('\u202f', ' ').replace('\u00a0', ' ')).strip()
        if t == '5,0' and self.l == 'en':
            return '5.0'
        if t == TEL_LU.replace('\u00a0', ' '):   # depuis l'étranger, le numéro s'écrit avec l'indicatif
            return '+33\u00a0' + brut.strip()[1:]
        if not re.search(r'[^\W\d_]|€', t) or INVARIANT.match(t):
            return brut
        prix = re.findall(r'\d[\d ]*€', t)
        cle = re.sub(r'\d[\d ]*€', '{€}', t)
        if cle == '{€}':
            return montant(t, self.l)
        if cle not in TEXTES[self.l]:
            m = re.match(r'^de (.+), (\d+ s)$', cle)   # « Voir le film de GoRun, 52 s »
            if m:
                return f' {"di" if self.l == "it" else "for"} {m[1]}, {m[2]}'
            self.manque.append(cle)
            return brut
        self.vus.add(cle)
        v = TEXTES[self.l][cle]
        for p in prix:
            v = v.replace('{€}', montant(p, self.l), 1)
        a, b = re.match(r'\s*', brut)[0], re.search(r'\s*$', brut)[0]
        return (' ' if a else '') * ('\n' not in a) + (a if '\n' in a else '') + H.escape(v, quote=False) + (b if '\n' in b else ' ' if b else '')

    def lien(self, u, source, sortie):
        """Adresse relative à la page française → relative à la page traduite. Renvoie (adresse, page française ?)."""
        if re.match(r'^([a-z]+:|//|#)', u) or not u:
            return u, False
        chemin, _, ancre = u.partition('#')
        chemin, q, version = chemin.partition('?')
        c = posixpath.normpath(posixpath.join(posixpath.dirname(source), chemin)) if chemin else source
        if chemin.endswith('/') or c == '.':
            c = posixpath.normpath(posixpath.join(c, 'index.html'))
        accueil = TRADUITES['index.html'][self.l]
        dossier = posixpath.dirname(c)
        if c.endswith('index.html') and dossier in SECTIONS:
            c, ancre = accueil, SECTIONS[dossier]
        fr = c.endswith('.html') and c not in TRADUITES and c != accueil
        c = TRADUITES[c][self.l] if c in TRADUITES else c
        if c == sortie and ancre:
            return '#' + ancre, False
        r = posixpath.relpath(c, posixpath.dirname(sortie) or '.')
        r = re.sub(r'(^|/)index\.html$', r'\1', r) or './'
        return r + q + version + ('#' + ancre if ancre else ''), fr

    def balise(self, b, source, sortie):
        for a in ATTRIBUTS:
            b = re.sub(rf'(\s{a}=")([^"]+)(")', lambda m: m[1] + H.escape(H.unescape(self.texte(m[2])).strip()) + m[3], b)
        b = re.sub(r'(\sdata-shots=")([^"]+)(")', lambda m: m[1] + ';'.join(
            s[:2] + H.escape(H.unescape(self.texte(s[2:]))) for s in m[2].split(';')) + m[3], b)
        francais = False

        def un(m):
            nonlocal francais
            v, f = self.lien(m[2], source, sortie)
            francais |= f and b.startswith('<a ')
            return m[1] + v + m[3]
        b = re.sub(r'(\s(?:href|src|poster|data-film|data-demos-css|data-demos-js)=")([^"]+)(")', un, b)
        b = re.sub(r'(\ssrcset=")([^"]+)(")', lambda m: m[1] + ', '.join(
            ' '.join([self.lien(x.split()[0], source, sortie)[0], *x.split()[1:]]) for x in m[2].split(',')) + m[3], b)
        return b.replace('<a ', '<a hreflang="fr" ', 1) if francais else b

    def page(self, h, source):
        sortie = TRADUITES[source][self.l]
        adresse = url(sortie)
        desc = self.texte(re.search(r'<meta name="description" content="([^"]*)"', h)[1])
        titre = self.texte(re.search(r'<title>(.*?)</title>', h)[1])
        h = re.sub(r'<!--.*?-->', '', h, flags=re.S)
        h = preparer(h) if source == 'index.html' else h
        h = re.sub(r'<details class="lgs">.*?</details>', '<LANGUES>', h, flags=re.S)
        h = re.sub(r'<link rel="alternate"[^>]*>\n', '', h)
        h = re.sub(r'<script type="application/ld\+json">.*?</script>\n?', '', h, flags=re.S)
        sortie_, morceaux = [], re.split(r'(<[^>]+>)', h)
        for x in morceaux:
            sortie_.append(self.balise(x, source, sortie) if x.startswith('<') and x != '<LANGUES>' else x if x.startswith('<') else self.texte(x))
        h = ''.join(sortie_)
        r = '../' * sortie.count('/')
        h = h.replace('<LANGUES>', langues(r, source, self.l))
        h = h.replace('<html lang="fr">', f'<html lang="{self.l}">').replace('content="fr_FR"', f'content="{LOCALE[self.l]}"')
        h = re.sub(r'(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*', lambda m: m[1] + desc, h)
        h = re.sub(r'(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*', lambda m: m[1] + titre, h)
        h = re.sub(r'(<meta property="og:image:alt" content=")([^"]*)', lambda m: m[1] + self.texte(m[2]), h)
        h = h.replace('assets/img/og-accueil.png', f'assets/img/og-{self.l}.png')   # image de partage dans la langue de la page
        h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m[1] + adresse, h)
        h = re.sub(r'(<link rel="canonical" href=")[^"]*(">\n)', lambda m: m[1] + adresse + m[2] + alternances(source), h)
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "Organization", "@id": f"{O}#studio", "name": "MTX Développement", "alternateName": ["MTX Studio", "MTX"], "url": O},
            {"@type": "WebPage", "@id": f"{adresse}#page", "url": adresse, "name": H.unescape(titre), "description": H.unescape(desc), "inLanguage": self.l,
             "isPartOf": {"@type": "WebSite", "@id": f"{O}#site", "url": O, "name": "MTX Développement"}, "about": {"@id": f"{O}#studio"}}]}
        return h.replace('</head>', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(",", ":"))}</script>\n</head>', 1)


def preparer(h):
    """Accueil : ce qui mène aux pages de service, en français seulement, mène aux prix et au formulaire."""
    h, n = re.subn(r'<a class="btn" href="[\w-]+/">En savoir plus</a><a class="btn b2" href="#contact" data-need="([\w-]+)">Demander un devis</a>',
                   r'<a class="btn" href="#contact" data-need="\1">Demander un devis</a><a class="btn b2" href="#formules">Voir les prix</a>', h)
    h, m = re.subn(r'<a class="btn" href="carte-fidelite-digitale/">En savoir plus</a><a class="btn b2" href="carte-fidelite-digitale/#essayer">Essayer la carte</a>',
                   '<a class="btn" href="#contact" data-need="c-fid">Demander un devis</a><button type="button" class="btn b2" data-essai="wallet">Essayer la carte</button>', h)
    h, k = re.subn(r'<a class="lk" href="[\w-]+/">En savoir plus<span class="vh">[^<]*</span></a>', '', h)
    assert (n, m, k) == (5, 1, 4), f'langues.py : boutons de l’accueil changés ({n}, {m}, {k})'
    return h


def pages(site):
    """Pages à écrire : (sortie, contenu)."""
    out, manque, vus = [], [], set()
    for source, v in TRADUITES.items():
        h = open(os.path.join(site, source), encoding='utf8').read()
        for l, sortie in v.items():
            t = Traducteur(l)
            out.append((sortie, t.page(h, source)))
            manque += [m for m in t.manque if m not in manque]
            vus |= t.vus
    if manque:
        raise SystemExit('langues.json : textes à ajouter (français, italien, anglais)\n' + '\n'.join(f'  [{json.dumps(m, ensure_ascii=False)}, "", ""],' for m in manque))
    for cle in TEXTES['it'].keys() - vus:
        print(f'langues.json : texte inutilisé « {cle} »')
    return out
