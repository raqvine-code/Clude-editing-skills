# dominant (background) similarity transform per shot: zoom %/s, pan px/s, roll deg/s. usage: python3 -I cam.py DIR
import cv2, json, sys, numpy as np
D = sys.argv[1]; m = json.load(open(f'{D}/measure.json')); cuts = [0] + m['cuts'] + [m['dur']]
cap = cv2.VideoCapture(f'{D}/src.mp4'); orb = cv2.ORB_create(1500); bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
def grab(f):
    cap.set(cv2.CAP_PROP_POS_FRAMES, f); ok, im = cap.read(); return cv2.cvtColor(cv2.resize(im, (360, 640)), cv2.COLOR_BGR2GRAY) if ok else None
rows = []
for a, b in zip(cuts[:-1], cuts[1:]):
    if b - a < 1.2: continue
    ts = np.arange(a + .25, b - .65, .5); zs = []; px = []; ro = []
    for t in ts:
        A, B = grab(int(t * 30)), grab(int((t + .5) * 30))
        if A is None or B is None: continue
        k1, d1 = orb.detectAndCompute(A, None); k2, d2 = orb.detectAndCompute(B, None)
        if d1 is None or d2 is None or len(k1) < 30 or len(k2) < 30: continue
        mm = bf.match(d1, d2)
        if len(mm) < 25: continue
        P = np.float32([k1[x.queryIdx].pt for x in mm]); Q = np.float32([k2[x.trainIdx].pt for x in mm])
        T, inl = cv2.estimateAffinePartial2D(P, Q, method=cv2.RANSAC, ransacReprojThreshold=2.0)
        if T is None or inl.sum() < 20: continue
        s = float(np.hypot(T[0, 0], T[1, 0])); zs.append((s - 1) * 200); ro.append(np.degrees(np.arctan2(T[1, 0], T[0, 0])) * 2)
        c = T @ np.array([180, 320, 1]); px.append(float(np.hypot(c[0] - 180, c[1] - 320)) * 4)   # centre shift, in 720-wide px per s
    if zs: rows.append((round(a, 1), round(b - a, 1), round(float(np.median(zs)), 1), round(float(np.median(px))), round(float(np.median(ro)), 2), len(zs)))
z = np.array([r[2] for r in rows]); p = np.array([r[3] for r in rows])
print(D.split('/')[-1], 'shots measured', len(rows), '| zoom %/s median', round(float(np.median(z)), 1), 'p10', round(float(np.percentile(z, 10)), 1), 'p90', round(float(np.percentile(z, 90)), 1),
      '| push-in shots', int((z > .6).sum()), 'pull-out', int((z < -.6).sum()), 'locked', int((abs(z) <= .6).sum()), '| pan px/s median', round(float(np.median(p))), 'p90', round(float(np.percentile(p, 90))))
print('  (start, len, zoom%/s, pan px/s, roll deg/s, n):', rows)
