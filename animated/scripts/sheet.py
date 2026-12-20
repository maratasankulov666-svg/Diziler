# usage: python3 scripts/sheet.py out.jpg img1 img2 ...  (row of thumbnails, 270 px wide each, label = filename)
import sys
from PIL import Image, ImageDraw
out, ims = sys.argv[1], sys.argv[2:]
W = 270; tiles = []
for p in ims:
    im = Image.open(p).convert("RGB"); im = im.resize((W, int(im.height * W / im.width)))
    ImageDraw.Draw(im).text((6, 6), p.split("/")[-1], fill=(255, 255, 0)); tiles.append(im)
cols = min(6, len(tiles)); rows = (len(tiles) + cols - 1) // cols; H = tiles[0].height
s = Image.new("RGB", (W * cols, H * rows))
for i, t in enumerate(tiles): s.paste(t, ((i % cols) * W, (i // cols) * H))
s.save(out, quality=85)
