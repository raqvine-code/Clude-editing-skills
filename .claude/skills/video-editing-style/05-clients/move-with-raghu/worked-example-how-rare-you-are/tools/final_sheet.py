import sys
from PIL import Image, ImageDraw
fo, out = sys.argv[1], sys.argv[2]; ts = [x * 1.0 + .5 for x in range(41)]
W, H, cols = 180, 320, 9; rows = (len(ts) + cols - 1) // cols
im = Image.new('RGB', (cols * W, rows * (H + 18)), '#111'); d = ImageDraw.Draw(im)
for i, t in enumerate(ts):
    f = f'{fo}/{round(t * 60):06d}.jpg'; x = (i % cols) * W; y = (i // cols) * (H + 18)
    try: im.paste(Image.open(f).resize((W, H)), (x, y + 18))
    except FileNotFoundError: pass
    d.text((x + 4, y + 3), f'{t:.1f}s', fill='#ff0')
im.save(out, quality=86)
