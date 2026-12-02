import cv2, numpy as np, subprocess, sys; sys.path.insert(0, sys.argv[1]); import nava
def foot_at(s):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, s)), "-i", nava.D + "/src/footage.mp4", "-frames:v", "1", "-vf",
        "crop=576:324:0:350,format=bgr24,scale=1307:735:flags=lanczos,crop=1074:735", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(735, 1074, 3).astype(np.float32); return np.clip(f * 1.5 - cv2.GaussianBlur(f, (0, 0), 2) * .5, 0, 255)
shots = [(.72, "1 intro"), (1.5, "2 headline in"), (nava.FOOT0 + 14.6, "3 news layout"), (nava.FEND + 1.0, "4 outro")]
out = []
for t, name in shots:
    f = nava.frame(t, foot_at(min(t, nava.FEND - .15) - nava.FOOT0) if t > 1.2 else None); cv2.imwrite(f"{nava.D}/t/pv_{name[0]}.png", f); out.append(f)
ref = cv2.resize(cv2.imread(nava.D + "/src/ref2.jpg"), (1080, 1920))
sheet = np.hstack([np.pad(cv2.resize(x, (540, 960)), ((0, 0), (6, 6), (0, 0)), constant_values=255) for x in out + [ref]])
cv2.imwrite(nava.D + "/t/preview_sheet.jpg", sheet, [cv2.IMWRITE_JPEG_QUALITY, 92])
