"""Télécharge les données géographiques de la carte des zones (à lancer rarement, une fois suffit).

Source : Overture Maps Foundation (overturemaps.org), version 2026-11-18.0, données ouvertes dérivées
d'OpenStreetMap (licence ODbL) et de jeux publics de bathymétrie. Lecture directe des fichiers Parquet
publics sur Amazon S3, filtrés sur l'emprise de la carte : seuls quelques mégaoctets sont transférés.

Prérequis : python3 -m pip install pyarrow shapely
Usage     : python3 scripts/map_fetch.py
Résultat  : assets-src/map/*.geojson (non versionnés), puis lancer scripts/map_build.py.
"""
import json, os
import pyarrow.fs as pafs
import pyarrow.dataset as ds
import shapely

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets-src', 'map')
RELEASE = 'overturemaps-us-west-2/release/2026-11-18.0'
W, E, S, N = 7.12, 7.58, 43.62, 43.88  # emprise large (la carte est recadrée ensuite)

fs = pafs.S3FileSystem(anonymous=True, region='us-west-2',
                       proxy_options=os.environ.get('HTTPS_PROXY') or None,
                       tls_ca_file_path=os.environ.get('AWS_CA_BUNDLE') or '')


def fetch(theme, typ, cols, where=None, name=None):
    d = ds.dataset(f'{RELEASE}/theme={theme}/type={typ}/', filesystem=fs, format='parquet')
    f = (ds.field('bbox', 'xmax') >= W) & (ds.field('bbox', 'xmin') <= E) & (ds.field('bbox', 'ymax') >= S) & (ds.field('bbox', 'ymin') <= N)
    if where is not None:
        f = f & where
    rows = d.to_table(columns=cols + ['geometry'], filter=f).to_pylist()
    feats = [{'type': 'Feature', 'properties': {k: v for k, v in r.items() if k != 'geometry'},
              'geometry': shapely.geometry.mapping(shapely.from_wkb(r['geometry']))} for r in rows]
    with open(os.path.join(OUT, name), 'w') as fh:
        json.dump({'type': 'FeatureCollection', 'features': feats}, fh, default=str)
    print(f'{name} : {len(feats)} objets')


os.makedirs(OUT, exist_ok=True)
fetch('divisions', 'division_area', ['names', 'subtype', 'class', 'country'],
      ds.field('subtype').isin(['locality', 'country']), 'divisions.geojson')
fetch('base', 'bathymetry', ['depth'], None, 'bathymetry.geojson')
fetch('base', 'water', ['names', 'subtype', 'class'], ds.field('subtype').isin(['river']), 'rivers.geojson')
