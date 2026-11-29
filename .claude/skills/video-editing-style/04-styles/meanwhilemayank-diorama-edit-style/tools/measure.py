# per-frame motion, held frames (animation on twos / threes), hard cuts, palette. usage: python3 -I measure.py DIR
import subprocess, sys, json, numpy as np
D = sys.argv[1]; W, H = 90, 160
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{D}/src.mp4', '-vf', f'scale={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
prev = None; diffs = []; cols = []; i = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.int16)
    if prev is not None: diffs.append(float(np.abs(a - prev).mean()))
    if i % 15 == 0: cols.append((a // 24).reshape(-1, 3))
    prev = a; i += 1
d = np.array(diffs); n = len(d) + 1
cuts = [round((k + 1) / 30, 3) for k in range(len(d)) if d[k] > 28 and (k == 0 or d[k - 1] < 28 * .6)]
held = d < 0.35
# run lengths of "moving" frames between holds tell the drawing rate: count how many frames each distinct drawing stays
runs = []; r = 1
for k in range(len(d)):
    if held[k]: r += 1
    else: runs.append(r); r = 1
runs = np.array(runs)
hist = {int(k): int((runs == k).sum()) for k in range(1, 9)}; hist['9+'] = int((runs >= 9).sum())
shots = np.diff([0] + cuts + [n / 30])
c = np.concatenate(cols); keys, cnt = np.unique(c, axis=0, return_counts=True); o = np.argsort(-cnt)[:14]
pal = [('#%02x%02x%02x' % tuple(int(v) * 24 + 12 for v in keys[j]), round(100 * cnt[j] / cnt.sum(), 1)) for j in o]
out = dict(frames=n, dur=round(n / 30, 2), cuts=cuts, n_cuts=len(cuts), shot_median=round(float(np.median(shots)), 2), shot_p10=round(float(np.percentile(shots, 10)), 2), shot_p90=round(float(np.percentile(shots, 90)), 2),
           held_share=round(float(held.mean()), 3), drawing_hold_hist=hist, mean_motion=round(float(d.mean()), 2), palette=pal)
json.dump(out, open(f'{D}/measure.json', 'w')); np.save(f'{D}/diffs.npy', d)
print(D.split('/')[-1], {k: v for k, v in out.items() if k not in ('cuts',)}); print(' cuts:', cuts)
