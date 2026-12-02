# Badge plate for the logo animation: the original badge with the letters, statue and gold line filled in with its own blue.
import cv2, numpy as np
L = cv2.imread("a/logo.png", cv2.IMREAD_UNCHANGED).astype(np.float32); LAY = np.load("a/logo_layers.npy")
B, G, R, A = [L[..., i] for i in range(4)]; mx = np.maximum(R, G)
blue = ((B - mx > 25) & (A > 128)).astype(np.uint8)
k = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))
bm = cv2.morphologyEx(blue, cv2.MORPH_CLOSE, k(61))
ff = np.pad(bm, 1).copy(); cv2.floodFill(ff, None, (0, 0), 2); filled = (ff[1:-1, 1:-1] != 2).astype(np.uint8)
filled = cv2.morphologyEx(filled, cv2.MORPH_OPEN, k(31))
n, lab, st, _ = cv2.connectedComponentsWithStats(filled, 8); big = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
cs, _ = cv2.findContours(big, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); hull = cv2.convexHull(max(cs, key=cv2.contourArea))
filled = np.zeros_like(big); cv2.fillPoly(filled, [hull], 1); filled &= ((A > 100).astype(np.uint8) | cv2.dilate(big, k(5)))
filled = cv2.morphologyEx(filled, cv2.MORPH_CLOSE, k(41)); filled[A < 30] = 0
holes = cv2.dilate(((LAY > 0) & (LAY != 4)).astype(np.uint8), k(35)) & filled
yy = np.arange(L.shape[0])[:, None]
purple = (B - G > 40) & (R - G > 15)
holes = holes | ((purple | ((yy > 705) & (yy < 845))).astype(np.uint8) & filled)
known = (filled & (1 - holes)).astype(np.float32)
img = L[..., :3].copy(); est = np.broadcast_to((img * known[..., None]).sum((0, 1)) / known.sum(), img.shape).copy()
for s in (300, 160, 80, 40, 20, 10):                        # coarse-to-fine normalized blur fills the holes smoothly
    num = cv2.GaussianBlur(img * known[..., None], (0, 0), s); den = cv2.GaussianBlur(known, (0, 0), s)[..., None]
    e = num / np.maximum(den, 1e-4); est = np.where(den > .02, e, est)
plate = np.where(holes[..., None] > 0, est, img)
soft = cv2.GaussianBlur(holes.astype(np.float32), (0, 0), 3)[..., None]; plate = img * (1 - soft) + est * soft
a = A * cv2.GaussianBlur(filled.astype(np.float32), (0, 0), 1.2)
cv2.imwrite("a/logo_plate.png", np.dstack([plate, a]).clip(0, 255).astype(np.uint8))
v = np.dstack([plate, a]); al = v[..., 3:] / 255.; cv2.imwrite("t/plate_chk.jpg", cv2.resize((v[..., :3] * al).astype(np.uint8), (817, 679)))
