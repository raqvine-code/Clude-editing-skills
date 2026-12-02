# Renders the whole Nava Chittoor video (picture only) to video.mp4.
import cv2, numpy as np, subprocess, sys, time; sys.path.insert(0, sys.argv[1]); import nava2 as nv
FPS = 30; NF = int(round(nv.TOTAL * FPS)); FW, FH = 1074, 735
src = subprocess.Popen(["ffmpeg", "-v", "error", "-i", nv.D + "/src/footage.mp4", "-vf", "crop=576:324:0:350,format=bgr24,scale=1307:735:flags=lanczos,crop=1074:735",
                        "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
                        "-color_trc", "bt709", "-movflags", "+faststart", nv.D + "/out/video.mp4"], stdin=subprocess.PIPE)
def read():
    b = src.stdout.read(FW * FH * 3)
    if len(b) < FW * FH * 3: return None
    f = np.frombuffer(b, np.uint8).reshape(FH, FW, 3).astype(np.float32); return np.clip(f * 1.5 - cv2.GaussianBlur(f, (0, 0), 2) * .5, 0, 255)
cur, idx = read(), 0; t0 = time.time()
for i in range(NF):
    t = i / FPS; want = int(np.clip(round((t - nv.FOOT0) * FPS), 0, 10 ** 6))
    while idx < want:
        nxt = read()
        if nxt is None: break
        cur, idx = nxt, idx + 1
    enc.stdin.write(nv.frame(t, cur).tobytes())
    if i % 150 == 0: print(f"{i}/{NF} {time.time() - t0:.0f}s", flush=True)
enc.stdin.close(); enc.wait(); src.kill(); print("done", NF, "frames, last footage frame", idx, f"{time.time() - t0:.0f}s", flush=True)
