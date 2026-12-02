import cv2, numpy as np, glob, sys
fs = sorted(glob.glob(sys.argv[1] + '/*.png')); W = 300; tiles = []
for f in fs:
    a = cv2.imread(f, cv2.IMREAD_UNCHANGED); h, w = a.shape[:2]; s = W / max(h, w); a = cv2.resize(a, (int(w * s), int(h * s)))
    bg = np.zeros((W, W, 3), np.float32); bg[:] = (72, 74, 15); y, x = (W - a.shape[0]) // 2, (W - a.shape[1]) // 2
    al = a[..., 3:4] / 255.; bg[y:y + a.shape[0], x:x + a.shape[1]] = a[..., :3] * al + bg[y:y + a.shape[0], x:x + a.shape[1]] * (1 - al)
    bg = bg.astype(np.uint8); cv2.putText(bg, f.split('/')[-1][:-4], (6, 20), 0, .55, (0, 255, 255), 1); tiles.append(bg)
while len(tiles) % 5: tiles.append(np.zeros((W, W, 3), np.uint8))
cv2.imwrite(sys.argv[2], np.vstack([np.hstack(tiles[i:i + 5]) for i in range(0, len(tiles), 5)]))
