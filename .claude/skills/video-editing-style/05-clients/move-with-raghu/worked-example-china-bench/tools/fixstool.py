# remove the grey stool/box under a seated person: inside the stool rectangle, drop low-chroma pixels; shoe boxes keep the plain cut
import cv2, numpy as np, sys, json
src, cut, out = sys.argv[1:4]; stool = json.loads(sys.argv[4]); prot = json.loads(sys.argv[5])
im = cv2.imread(src).astype(np.int16); c = cv2.imread(cut, cv2.IMREAD_UNCHANGED); a = c[..., 3].astype(np.float32)
chroma = im.max(2) - im.min(2); mean = im.mean(2); g = np.zeros(a.shape, np.uint8); x0, y0, x1, y1 = stool
g[y0:y1, x0:x1] = ((chroma < 20) & (mean > 105))[y0:y1, x0:x1]
for px0, py0, px1, py1 in prot: g[py0:py1, px0:px1] = 0
g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); g = cv2.dilate(g, np.ones((5, 5), np.uint8)).astype(np.float32)
for px0, py0, px1, py1 in prot:   # shoe boxes: drop mid-grey box pixels, keep bright sneaker, then refill holes enclosed by the shoe
    sub = ((chroma < 16) & (mean > 140) & (mean < 224))[py0:py1, px0:px1].astype(np.uint8); keep = ((a[py0:py1, px0:px1] > 128) & (sub == 0)).astype(np.uint8)
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); inv = (1 - keep).astype(np.uint8); m2 = np.zeros((inv.shape[0] + 2, inv.shape[1] + 2), np.uint8)
    for sy, sx in [(0, 0), (0, inv.shape[1] - 1), (inv.shape[0] - 1, 0), (inv.shape[0] - 1, inv.shape[1] - 1)]:
        if inv[sy, sx] == 1: cv2.floodFill(inv, m2, (sx, sy), 2)
    rm = (inv == 2).astype(np.float32); g[py0:py1, px0:px1] = rm
a *= 1 - cv2.GaussianBlur(g, (0, 0), 1.5); a8 = a.astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats((a8 > 40).astype(np.uint8)); big = [i for i in range(1, n) if st[i, 4] > 2500]; a8[~np.isin(lab, big)] = 0
c[..., 3] = a8; cv2.imwrite(out, c); print(out.split('/')[-1], 'ok')
