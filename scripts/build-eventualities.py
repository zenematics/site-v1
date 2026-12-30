"""Builds the shard pictures of the overview's Sea of Eventualities (src/zenderal/sea3d.js): one atlas of crops from the
site's screenshots, a column per magic school (SCHOOLS in Grimoire.jsx, same order) and ROWS rows.

    py -3 scripts/build-eventualities.py
"""
from pathlib import Path
from PIL import Image

UP = Path(__file__).resolve().parent.parent / 'public/uploads/zenderal'
BG = 'screenshots/backgrounds/'
TILE = (448, 280)
# (image, middle x, middle y, height), as fractions of the image; the crop keeps the tile's shape.
COLUMNS = [
    # Elementalism
    [(BG + 'intro-wheel.webp', .72, .4, .75), (BG + 'meeting.webp', .5, .5, .8), ('races/starling.webp', .66, .55, .85), ('screenshots/before-and-after/after.webp', .5, .4, .7)],
    # Light Magic
    [(BG + 'castle.webp', .6, .5, .95), (BG + 'reading.webp', .62, .5, .95), (BG + 'calia-wide.webp', .5, .45, .9), ('layers/crossroads-back.webp', .35, .45, .85)],
    # Mentalism
    [(BG + 'crystal-forest.webp', .3, .5, .9), (BG + 'combat.webp', .75, .5, .95), (BG + 'warrior.webp', .5, .45, .9), (BG + 'crystal-forest.webp', .75, .6, .75)],
    # Entropy
    [(BG + 'thief.webp', .62, .4, .8), (BG + 'ark-with-jespar.webp', .75, .5, .9), (BG + 'armor.webp', .6, .4, .75), ('races/arazealean.webp', .55, .5, .95)],
    # Psionics
    [(BG + 'mage-cast-lightning.webp', .55, .4, .8), ('races/kilean.webp', .4, .5, .95), ('races/aeterna.webp', .55, .45, .85), (BG + 'perks.webp', .5, .5, .95)],
]

w, h = TILE
atlas = Image.new('RGB', (w * len(COLUMNS), h * len(COLUMNS[0])))
for c, column in enumerate(COLUMNS):
    for r, (name, cx, cy, size) in enumerate(column):
        im = Image.open(UP / name).convert('RGB')
        ch = size * im.height
        cw = ch * w / h
        x = min(max(cx * im.width - cw / 2, 0), im.width - cw)
        y = min(max(cy * im.height - ch / 2, 0), im.height - ch)
        atlas.paste(im.resize(TILE, Image.LANCZOS, (x, y, x + cw, y + ch)), (c * w, r * h))
out = UP / 'eventualities.webp'
atlas.save(out, quality=82, method=6)
print(out, atlas.size, out.stat().st_size // 1024, 'KB')
