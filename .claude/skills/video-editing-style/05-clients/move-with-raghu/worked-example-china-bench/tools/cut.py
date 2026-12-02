# cut a prop off a plain grey backdrop: smooth backdrop model -> colour-distance mask -> GrabCut refine -> feathered alpha PNG
import cv2, numpy as np, sys, os
src, out = sys.argv[1], sys.argv[2]; im = cv2.imread(src); h, w = im.shape[:2]; f = im.astype(np.float32)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); sat = hsv[..., 1].astype(np.float32)
# backdrop samples: low-saturation pixels similar to the border median; fit a quadratic surface per channel
border = np.concatenate([f[:8].reshape(-1, 3), f[-8:].reshape(-1, 3), f[:, :8].reshape(-1, 3), f[:, -8:].reshape(-1, 3)]); med = np.median(border, 0)
cand = (sat < 18) & (np.abs(f - med).max(2) < 40); ys, xs = np.nonzero(cand); k = np.random.default_rng(0).choice(len(ys), min(40000, len(ys)), replace=False); ys, xs = ys[k], xs[k]
A = lambda y, x: np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], 1).astype(np.float64)
Y, X = np.mgrid[0:h, 0:w]; Yn, Xn = Y / h, X / w; M = A(Yn.ravel(), Xn.ravel())
bg = np.stack([(M @ np.linalg.lstsq(A(ys / h, xs / w), f[ys, xs, c], rcond=None)[0]).reshape(h, w) for c in range(3)], 2)
d = np.abs(f - bg).max(2); import os; TH = float(os.environ.get("TH", 26)); fg = ((d > TH) | (sat > 45)).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
keep = [i for i in range(1, n) if st[i, 4] > float(os.environ.get("MINF", .01)) * h * w]; fg = np.isin(lab, keep).astype(np.uint8)
ff = fg.copy(); m2 = np.zeros((h + 2, w + 2), np.uint8); inv = (1 - ff).astype(np.uint8)
# fill holes: background = what is reachable from the border
cv2.floodFill(inv, m2, (0, 0), 2); holes = (inv == 1); fg[holes] = 1
gc = np.where(cv2.erode(fg, np.ones((15, 15))) > 0, cv2.GC_FGD, np.where(cv2.dilate(fg, np.ones((15, 15))) > 0, cv2.GC_PR_FGD, cv2.GC_BGD)).astype(np.uint8)
gc[(fg == 0) & (cv2.dilate(fg, np.ones((15, 15))) > 0) & (d < 14)] = cv2.GC_PR_BGD
small = 1 if max(h, w) < 1800 else 2; g2 = cv2.resize(gc, (w // small, h // small), interpolation=cv2.INTER_NEAREST); i2 = cv2.resize(im, (w // small, h // small))
bm, fm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64); cv2.grabCut(i2, g2, None, bm, fm, 4, cv2.GC_INIT_WITH_MASK)
m = cv2.resize(((g2 == 1) | (g2 == 3)).astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST)
n, lab, st, _ = cv2.connectedComponentsWithStats(m); keep = [i for i in range(1, n) if st[i, 4] > float(os.environ.get("MINF", .01)) * h * w]; m = np.isin(lab, keep).astype(np.float32)
a = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3))), (0, 0), 1.2)
# de-grey the fringe: pull edge colours away from the backdrop
alpha = np.clip(a, 1e-3, 1)[..., None]; fgc = np.clip((f - bg * (1 - alpha)) / alpha, 0, 255); fgc = np.where(a[..., None] > .97, f, fgc)
cv2.imwrite(out, np.dstack([fgc.astype(np.uint8), (a * 255).astype(np.uint8)])); ys, xs = np.nonzero(a > .5); print(out.split('/')[-1], 'bbox', xs.min(), ys.min(), xs.max(), ys.max())
