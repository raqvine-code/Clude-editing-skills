# replace a sphere cut-out's alpha with a fitted circle (kills contact shadows and missed low-contrast rims)
import cv2, numpy as np, sys
src, cut = sys.argv[1], sys.argv[2]; im = cv2.imread(src); a = cv2.imread(cut, cv2.IMREAD_UNCHANGED)[..., 3] > 128
ys = np.nonzero(a.any(1))[0]; y0, y1 = ys.min(), ys.max(); pts = []
for y in range(int(y0 + .25 * (y1 - y0)), int(y0 + .65 * (y1 - y0)), 3):
    xs = np.nonzero(a[y])[0]; pts += [(xs.min(), y), (xs.max(), y)]
p = np.array(pts, float); A = np.c_[2 * p, np.ones(len(p))]; b = (p ** 2).sum(1); cx, cy, c = np.linalg.lstsq(A, b, rcond=None)[0]; r = np.sqrt(c + cx * cx + cy * cy) - 2
h, w = a.shape; Y, X = np.mgrid[0:h, 0:w]; al = np.clip((r - np.hypot(X - cx, Y - cy)) / 2.5 + .5, 0, 1)
cv2.imwrite(cut, np.dstack([im, (al * 255).astype(np.uint8)])); print(cut, 'circle', round(cx), round(cy), round(r))
