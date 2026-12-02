# Removes the blue badge from the logo cut-out and splits it into animation layers.
import cv2, numpy as np
L = cv2.imread("a/logo.png", cv2.IMREAD_UNCHANGED).astype(np.float32)
B, G, R, A = [L[..., i] for i in range(4)]
mx = np.maximum(R, G)
blue = np.clip((B - mx - 12) / 45, 0, 1)                       # how blue a pixel is
navy = np.clip((B - R - 8) / 30, 0, 1) * np.clip((120 - mx) / 60, 0, 1)   # dark badge shading
bad = np.maximum(blue, navy)
yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]
chakra = (xx > 1062) & (xx < 1132) & (yy > 176) & (yy < 248)  # the flag's chakra is navy too: keep it
purple = np.clip((B - G - 40) / 40, 0, 1) * np.clip((R - G - 15) / 30, 0, 1) * np.clip((235 - np.minimum(np.minimum(B, G), R)) / 40, 0, 1)
bad = np.maximum(bad, purple)
bad[chakra] = 0
a = A * (1 - bad)
# the badge's thin rim: find the badge outline, remove thin strokes along it (the flag pole is protected)
bm = ((bad > .5) & (A > 128)).astype(np.uint8)
bm = cv2.morphologyEx(bm, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
ff = np.pad(bm, 1).copy(); cv2.floodFill(ff, None, (0, 0), 2); filled = (ff[1:-1, 1:-1] != 2).astype(np.uint8)
k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
rim = (cv2.dilate(filled, k(51)) > 0) & ~(cv2.erode(filled, k(51)) > 0)
solid = cv2.morphologyEx((a > 100).astype(np.uint8), cv2.MORPH_OPEN, k(15)) > 0
solid = cv2.dilate(solid.astype(np.uint8), k(7)) > 0
pole = (xx > 1110) & (xx < 1215) & (yy < 760)
a[rim & ~solid & ~pole] = 0
a = cv2.GaussianBlur(a, (0, 0), .8)
a[a < 14] = 0
# despill: pull blue fringes on the letter edges back to neutral
B2 = np.where(chakra, B, np.minimum(B, mx + 18))
out = np.dstack([B2, G, R, a]).clip(0, 255).astype(np.uint8)
# drop specks left from the badge rim
n, lab, st, _ = cv2.connectedComponentsWithStats((out[..., 3] > 40).astype(np.uint8), 8)
keep = np.zeros(n, bool); keep[1:] = st[1:, cv2.CC_STAT_AREA] > 900
out[..., 3] = np.where(keep[lab] | (cv2.dilate(keep[lab].astype(np.uint8), np.ones((9, 9))) > 0), out[..., 3], 0)
cv2.imwrite("a/logo_nobg.png", out)
# layers: the gold-line band is its own layer; above it, components left of the statue are "nava"
al = out[..., 3] > 10
band = (yy >= 748) & (yy < 800)
layer = np.zeros(al.shape, np.uint8)       # 1 nava, 2 chittoor, 3 statue+flag, 4 NAVA CHITTOOR, 5 gold line
layer[al & (yy >= 1215)] = 4
layer[al & (yy >= 800) & (yy < 1215)] = 2
layer[al & band] = 5
top = (al & (yy < 748)).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(top, 8); info = []
for i in range(1, n):
    k = 3 if cen[i][0] >= 1000 else 1
    layer[lab == i] = k; info.append((k,) + tuple(st[i]))
# band pixels that are letter strokes (not warm glow) go back to the letters above / below
o = out.astype(np.float32); warm = (o[..., 2] - o[..., 0] > 70) | ((o[..., 2] > 200) & (o[..., 1] > 150) & (o[..., 0] > 150) & (np.abs(yy - 772) < 6))
vk = np.ones((71, 1), np.uint8)
m1 = cv2.dilate((layer == 1).astype(np.uint8), vk) > 0; m2 = cv2.dilate((layer == 2).astype(np.uint8), vk) > 0
yellow = (o[..., 2] > 200) & (o[..., 1] > 150) & (o[..., 0] < 90)
inb = (layer == 5)
layer[inb & m2 & yellow] = 2
layer[inb & m1 & ~warm & ~yellow] = 1
layer[inb & m2 & ~warm & ~yellow & (yy > 772)] = 2
lay = cv2.dilate(layer, np.ones((3, 3), np.uint8))
lay = np.where(layer > 0, layer, lay)
np.save("a/logo_layers.npy", lay)
for k in range(1, 6):
    ys, xs = np.where(lay == k); print(k, "bbox", xs.min(), xs.max(), ys.min(), ys.max(), "comps", sum(1 for t in info if t[0] == k))
pv = np.zeros((out.shape[0], out.shape[1], 3), np.float32) + 0
al = out[..., 3:] / 255.; pv = out[..., :3] * al
cols = {1: (255, 80, 80), 2: (80, 255, 80), 3: (80, 80, 255), 4: (255, 255, 0), 5: (255, 0, 255)}
tint = np.zeros_like(pv)
for k, c in cols.items(): tint[lay == k] = c
cv2.imwrite("t/logo_nobg_chk.jpg", cv2.resize(np.hstack([pv, pv * .5 + tint * .5 * al]), (1634, 679)))
