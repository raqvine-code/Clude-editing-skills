# labelled contact sheets. usage: python3 -I sheet.py DIR t0 t1 step cols rows tile_w prefix [crop=x:y:w:h in source px]
import subprocess, sys, os
from PIL import Image, ImageDraw
D, t0, t1, step, cols, rows, tw, pre = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), int(sys.argv[7]), sys.argv[8]
crop = [int(v) for v in sys.argv[9].split(':')] if len(sys.argv) > 9 else [0, 0, 720, 1280]
th = round(tw * crop[3] / crop[2]); os.makedirs(f'{D}/sheets', exist_ok=True)
fr = lambda t: int(round(t * 30))
ts = []; t = t0
while t < t1 - 1e-6: ts.append(t); t += step
sel = '+'.join(f'eq(n\\,{fr(t)})' for t in ts)
vf = f"select='{sel}',crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]},scale={tw}:{th}"
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/src.mp4', '-vf', vf, '-vsync', '0', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
n = len(raw) // (tw * th * 3); per = cols * rows; out = []
for s in range(0, n, per):
    k = min(per, n - s); r = (k + cols - 1) // cols
    im = Image.new('RGB', (cols * tw, r * (th + 16)), '#000'); d = ImageDraw.Draw(im)
    for j in range(k):
        f = Image.frombytes('RGB', (tw, th), raw[(s + j) * tw * th * 3:(s + j + 1) * tw * th * 3]); x = (j % cols) * tw; y = (j // cols) * (th + 16)
        im.paste(f, (x, y + 16)); tt = ts[s + j]; d.text((x + 3, y + 2), f'{tt:.2f}s f{fr(tt)}', fill='#ff0')
    o = f'{D}/sheets/{pre}_{s // per:02d}.jpg'; im.save(o, quality=82); out.append(o)
print('\n'.join(out))
