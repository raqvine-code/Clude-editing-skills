import sys, glob
from PIL import Image
fs = sys.argv[2:]; tiles = []
for f in fs:
    im = Image.open(f).convert('RGBA'); im.thumbnail((300, 300)); bg = Image.new('RGBA', (300, 300), (40, 150, 70, 255)); bg.alpha_composite(im, ((300 - im.width) // 2, (300 - im.height) // 2)); tiles.append(bg)
cols = 8; rows = (len(tiles) + cols - 1) // cols; out = Image.new('RGB', (cols * 304, rows * 304), (0, 0, 0))
for i, t in enumerate(tiles): out.paste(t.convert('RGB'), ((i % cols) * 304, (i // cols) * 304))
out.save(sys.argv[1], quality=85)
