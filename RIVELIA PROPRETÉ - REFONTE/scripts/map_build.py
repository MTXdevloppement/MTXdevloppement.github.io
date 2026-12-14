"""Construit la carte des zones (src/pages/map-data.mjs) à partir des GeoJSON téléchargés par map_fetch.py.

Projection équirectangulaire locale (exacte à quelques mètres près sur 30 km), simplification des
contours à ~20 m, coordonnées arrondies au dixième de pixel et chemins SVG en coordonnées relatives
pour un poids minimal. Aucune dépendance côté site : le résultat est un simple module de chaînes SVG.

Prérequis : python3 -m pip install shapely
Usage     : python3 scripts/map_build.py
"""
import json, math, os
import shapely
from shapely.geometry import box, shape, Point, LineString
from shapely.ops import unary_union

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets-src', 'map')
OUT = os.path.join(ROOT, 'src', 'pages', 'map-data.mjs')

# Emprise de la carte : de l'embouchure du Var à la frontière italienne.
W, E, S, N = 7.172, 7.545, 43.662, 43.812
WIDTH = 1200
KX = WIDTH / (E - W)
KY = KX * 110.574 / (111.320 * math.cos(math.radians((S + N) / 2)))
HEIGHT = round((N - S) * KY)
TOL = 0.00022  # tolérance de simplification, en degrés (~20 m)
FRAME = box(W, S, E, N)


def xy(lon, lat):
    return (round((lon - W) * KX, 1), round((N - lat) * KY, 1))


def ring_path(coords, close=True):
    pts = [xy(*c[:2]) for c in coords]
    out, prev = [], None
    for p in pts:
        if prev is None:
            out.append(f'M{p[0]:g} {p[1]:g}')
        else:
            dx, dy = round(p[0] - prev[0], 1), round(p[1] - prev[1], 1)
            if dx == 0 and dy == 0:
                continue
            out.append(f'l{dx:g} {dy:g}')
        prev = p
    if close:
        out.append('z')
    return ''.join(out).replace(' -', '-')


def path(geom, close=True, tol=TOL):
    if geom is None or geom.is_empty:
        return ''
    g = geom.simplify(tol, preserve_topology=True)
    parts = []
    for poly in getattr(g, 'geoms', [g]):
        if poly.geom_type == 'Polygon':
            parts.append(ring_path(poly.exterior.coords))
            parts += [ring_path(r.coords) for r in poly.interiors]
        elif poly.geom_type == 'LineString':
            parts.append(ring_path(poly.coords, close=False))
        elif poly.geom_type in ('MultiLineString', 'GeometryCollection', 'MultiPolygon'):
            parts.append(path(poly, close, tol))
    return ''.join(parts)


def load(name):
    with open(os.path.join(SRC, name)) as fh:
        return json.load(fh)['features']


div = load('divisions.geojson')
name = lambda f: ((f['properties'].get('names') or {}).get('primary') or '')
countries = {f['properties']['country']: shape(f['geometry']) for f in div
             if f['properties']['subtype'] == 'country' and f['properties']['class'] == 'land'}
communes = {name(f): shape(f['geometry']) for f in div
            if f['properties']['subtype'] == 'locality' and f['properties']['class'] == 'land'}

view = FRAME.buffer(0.01)
# La terre = union des communes (leurs contours suivent finement le littoral) et de Monaco.
# Les contours de pays d'Overture sont trop grossiers à cette échelle pour dessiner la côte.
land_view = unary_union([g.intersection(view) for g in communes.values()] + [countries['MC'].intersection(view)]).buffer(0.00002).buffer(-0.00002)
land = land_view.intersection(FRAME)
sea = FRAME.difference(land)
inner = FRAME.buffer(-0.00005)
# Trait de côte seul (sans les bords du cadre).
coast = land_view.boundary.intersection(inner)
# Lignes d'eau : contours parallèles à la côte, comme sur les cartes marines gravées.
WATER = (0.0011, 0.0024, 0.0040, 0.0060, 0.0085)
waterlines = [path(land_view.buffer(d, quad_segs=6).boundary.intersection(inner), close=False, tol=0.00035) for d in WATER]

# Rôle de chaque commune sur la carte : desservie, base, sur demande ou simple repère.
SERVED = {'Nice': 'nice', 'Menton': 'menton', 'Beausoleil': 'beausoleil'}
BASE = 'Saint-André-de-la-Roche'
out_communes = []
for n, g in sorted(communes.items()):
    clip = g.intersection(FRAME)
    if clip.is_empty or clip.area < 1e-7:
        continue
    role = 'served' if n in SERVED else ('base' if n == BASE else 'other')
    out_communes.append({'name': n, 'key': SERVED.get(n, 'base' if role == 'base' else ''), 'role': role, 'd': path(clip)})

monaco = countries['MC'].intersection(FRAME)
italy = unary_union([g for n, g in communes.items() if n in ('Ventimiglia', 'Olivetta San Michele', 'Airole', 'Dolceacqua', 'Rocchetta Nervina')]).intersection(FRAME)
# Frontière terrestre France–Italie : contour commun aux deux pays.
border = countries['FR'].boundary.intersection(countries['IT'].buffer(0.0004)).intersection(FRAME)

# Courbes de profondeur (isobathes) : contours des zones de profondeur, en mer uniquement.
bathy = []
for f in load('bathymetry.geojson'):
    depth = f['properties'].get('depth')
    if depth in (100, 500, 1000, 2000):
        line = shape(f['geometry']).boundary.intersection(sea.buffer(-0.0012))
        if not line.is_empty:
            bathy.append({'depth': depth, 'd': path(line, close=False)})

# Cours d'eau : le Var (embouchure à l'ouest) et le Paillon, en lignes simplifiées.
rivers = []
for f in load('rivers.geojson'):
    g = shape(f['geometry']).intersection(FRAME)
    if g.is_empty:
        continue
    rivers.append(g)
rivers_geom = unary_union(rivers) if rivers else None
river_lines = rivers_geom if rivers_geom is None else unary_union([g for g in getattr(rivers_geom, 'geoms', [rivers_geom]) if 'Line' in g.geom_type])
river_areas = rivers_geom if rivers_geom is None else unary_union([g for g in getattr(rivers_geom, 'geoms', [rivers_geom]) if 'Polygon' in g.geom_type])


def label(n, dx=0, dy=0):
    g = (communes.get(n) or countries.get(n)).intersection(FRAME)
    p = g.representative_point() if n not in ('Nice',) else Point(7.262, 43.712)
    x, y = xy(p.x, p.y)
    return [round(x + dx, 1), round(y + dy, 1)]


points = {
    'base': list(xy(7.2894, 43.7339)),       # Saint-André-de-la-Roche (mairie)
    'nice': list(xy(7.2683, 43.7017)),       # Nice, place Masséna
    'menton': list(xy(7.4977, 43.7764)),     # Menton, centre
    'beausoleil': list(xy(7.4229, 43.7430)), # Beausoleil, centre
    'monaco': list(xy(7.4246, 43.7330)),     # Monaco
}

# Repères de coordonnées (graticule) le long du cadre, en degrés et minutes.
def dm(v):
    d = int(v); m = round((v - d) * 60)
    return f'{d}°{m:02d}′'
ticks_x = [{'x': round((lon - W) * KX, 1), 't': dm(lon) + ' E'} for lon in (7.2, 7.3, 7.4, 7.5)]
ticks_y = [{'y': round((N - lat) * KY, 1), 't': dm(lat) + ' N'} for lat in (43.7, 43.75, 43.8)]
km = KX / (111.320 * math.cos(math.radians((S + N) / 2)))  # pixels par kilomètre

data = {
    'w': WIDTH, 'h': HEIGHT, 'km': round(km, 2),
    'sea': path(sea), 'land': path(land), 'coast': path(coast, close=False), 'water': waterlines, 'italy': path(italy), 'monaco': path(monaco),
    'border': path(border, close=False), 'communes': out_communes, 'bathy': bathy,
    'rivers': path(river_lines, close=False) if river_lines is not None else '',
    'riverAreas': path(river_areas) if river_areas is not None else '',
    'points': points, 'ticksX': ticks_x, 'ticksY': ticks_y,
    'labels': {
        'villefranche': label('Villefranche-sur-Mer', 0, 6), 'capferrat': label('Saint-Jean-Cap-Ferrat', 0, 0),
        'eze': label('Èze'), 'capdail': label("Cap-d'Ail", -6, 8), 'laturbie': label('La Turbie'),
        'roquebrune': label('Roquebrune-Cap-Martin', 0, 10), 'saintlaurent': label('Saint-Laurent-du-Var', 0, 0),
        'italy': label('IT', 0, 0),
    },
}
header = ('// Fichier généré par scripts/map_build.py — ne pas modifier à la main.\n'
          '// Données : © contributeurs OpenStreetMap (ODbL), via Overture Maps Foundation (release 2026-11-18.0).\n')
with open(OUT, 'w') as fh:
    fh.write(header + 'export const MAP = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(f'{OUT} : {os.path.getsize(OUT) / 1024:.1f} Ko, {len(out_communes)} communes, {len(bathy)} isobathes, {WIDTH}×{HEIGHT}')
