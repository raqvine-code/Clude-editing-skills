# per-frame face track (YuNet) on the cropped 1080x1484 frames; chin = cy + .62*fw
import cv2, json, numpy as np, sys, glob
S, P = sys.argv[1], sys.argv[2]
det = cv2.FaceDetectorYN.create(f'{S}/rare/dl_yunet/yunet.onnx', '', (540, 674), 0.6, 0.3, 50)
fs = sorted(glob.glob(f'{P}/hc/frames/main/*.jpg')); raw = []
for f in fs:
    im = cv2.resize(cv2.imread(f), (540, 674)); _, r = det.detect(im)
    if r is None or len(r) == 0: raw.append(None); continue
    r = max(r, key=lambda a: a[2] * a[3] * a[14]); x, y, w, h = [v * 2 for v in r[:4]]
    raw.append((x + w / 2, y + h * 1.03, w, float(r[14])))
n = len(raw); ok = [i for i, v in enumerate(raw) if v]; print('frames', n, 'found', len(ok))
def series(k):
    a = np.array([raw[i][k] if raw[i] else np.nan for i in range(n)]); idx = np.arange(n); m = ~np.isnan(a); a = np.interp(idx, idx[m], a[m])
    med = np.array([np.median(a[max(0, i - 4):i + 5]) for i in range(n)]); return np.convolve(np.pad(med, 3, mode='edge'), np.ones(7) / 7, 'valid')
cx, chin, fw = series(0), series(1), series(2); cy = chin - .62 * fw
json.dump(dict(cx=[round(v, 1) for v in cx], cy=[round(v, 1) for v in cy], fw=[round(v, 1) for v in fw], crop=[286, 1348], src='yunet'), open(f'{P}/face_track.json', 'w'))
for t in [1, 4, 6, 10, 13, 15, 17, 23, 28, 32, 35, 39]:
    i = min(n - 1, int(t * 30)); print(t, 'chin on screen', round(286 + chin[i]), 'fw', round(fw[i]), 'cx', round(cx[i]))
