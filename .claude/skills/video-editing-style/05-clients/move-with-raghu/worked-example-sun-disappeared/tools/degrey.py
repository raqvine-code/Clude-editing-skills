# remove leftover backdrop and contact shadows from a cut: low-chroma pixels below row ycut (fraction of the bbox), brightness in [lo, hi]
import cv2, numpy as np, sys
src, cut, yc, lo, hi = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
im = cv2.imread(src).astype(np.int16); c = cv2.imread(cut, cv2.IMREAD_UNCHANGED); a = c[..., 3].astype(np.float32) / 255
ys = np.nonzero(a.max(1) > .5)[0]; y0 = int(ys.min() + yc * (ys.max() - ys.min()))
chroma = im.max(2) - im.min(2); mean = im.mean(2); g = (chroma < 14) & (mean > lo) & (mean < hi); g[:y0] = False
g = cv2.dilate(g.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32); g = cv2.GaussianBlur(g, (0, 0), 1.2)
a = a * (1 - np.clip(g * 1.4, 0, 1)); a8 = (a * 255).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats((a8 > 40).astype(np.uint8)); big = [i for i in range(1, n) if st[i, 4] > 1500]
a8[~np.isin(lab, big)] = 0; c[..., 3] = a8; cv2.imwrite(cut, c); print(cut, 'degreyed from row', y0)
