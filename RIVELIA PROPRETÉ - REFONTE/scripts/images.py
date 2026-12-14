#!/usr/bin/env python3
"""Télécharge les photos sources (Unsplash, licence Unsplash) et produit les fichiers web.

Pour chaque photo du manifeste :
  1. téléchargement de l'original en 2600 px de large dans assets-src/photos/ (ignoré par git) ;
  2. recadrage éventuel (fractions de l'image : gauche, haut, droite, bas) ;
  3. étalonnage commun et discret, pour que des photos d'auteurs différents forment une seule série :
     saturation légèrement réduite, noirs à peine relevés (rendu « mat »), très légère chaleur ;
  4. export AVIF + WebP en plusieurs largeurs dans src/img/ (utilisées via <picture> et srcset).

Usage : python3 scripts/images.py            (ne retélécharge pas ce qui existe déjà)
        python3 scripts/images.py --force    (refait tous les exports)
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src" / "photos"
OUT = ROOT / "src" / "img"
MANIFEST = ROOT / "scripts" / "photos.json"
FORCE = "--force" in sys.argv


def download(photo_id: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 50_000:
        return
    url = f"https://images.unsplash.com/photo-{photo_id}?w=2600&q=88&fm=jpg"
    subprocess.run(["curl", "-sS", "-f", "-m", "90", "-o", str(dest), url], check=True)


def grade(im: Image.Image, strength: float) -> Image.Image:
    """Étalonnage commun. strength 0 = aucun, 1 = normal."""
    if strength <= 0:
        return im
    im = ImageEnhance.Color(im).enhance(1 - 0.12 * strength)
    lift = int(10 * strength)  # noirs relevés : 0 devient `lift`
    warm_r, warm_b = 1 + 0.02 * strength, 1 - 0.025 * strength

    def curve(scale):
        return [min(255, int(lift + v * (255 - lift) / 255 * scale)) for v in range(256)]

    r, g, b = im.split()
    r = r.point(curve(warm_r))
    g = g.point(curve(1.0))
    b = b.point(curve(warm_b))
    return Image.merge("RGB", (r, g, b))


def main() -> None:
    SRC.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    photos = json.loads(MANIFEST.read_text())["photos"]
    sizes = {}
    for p in photos:
        src = SRC / f"{p['name']}.jpg"
        download(p["id"], src)
        im = Image.open(src).convert("RGB")
        if p.get("crop"):
            l, t, r, b = p["crop"]
            w, h = im.size
            im = im.crop((int(l * w), int(t * h), int(r * w), int(b * h)))
        im = grade(im, p.get("grade", 1))
        widths = [w for w in p.get("widths", [640, 1024, 1600]) if w <= im.width] or [im.width]
        for w in widths:
            h = round(im.height * w / im.width)
            resized = im.resize((w, h), Image.LANCZOS)
            webp = OUT / f"{p['name']}-{w}.webp"
            avif = OUT / f"{p['name']}-{w}.avif"
            if FORCE or not webp.exists():
                resized.save(webp, "WEBP", quality=p.get("q", 76), method=6)
            if FORCE or not avif.exists():
                resized.save(avif, "AVIF", quality=p.get("qa", 52), speed=5)
        sizes[p["name"]] = {"w": im.width, "h": im.height, "widths": widths, "alt": p["alt"],
                            "focus": p.get("focus", "50% 50%")}
        print(f"{p['name']:<16} {im.width}x{im.height} -> {widths}")
    (ROOT / "src" / "img" / "images.json").write_text(json.dumps(sizes, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
