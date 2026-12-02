# Renders the whole Nava Chittoor video (picture only) to video.mp4.
import cv2, numpy as np, subprocess, sys, time; sys.path.insert(0, sys.argv[1]); import nava2 as nv
FPS = 30; NF = int(round(nv.TOTAL * FPS)); FW, FH = 1074, 735
src = None
def E(path): return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
                        "-color_trc", "bt709", "-movflags", "+faststart", path], stdin=subprocess.PIPE)
enc, encg = E(nv.D + "/out/tpl_plain.mp4"), E(nv.D + "/out/tpl_green.mp4"); GREEN = np.zeros((FH, FW, 3), np.float32); GREEN[..., 1] = 255
def read():
    b = src.stdout.read(FW * FH * 3)
    if len(b) < FW * FH * 3: return None
    f = np.frombuffer(b, np.uint8).reshape(FH, FW, 3).astype(np.float32); return np.clip(f * 1.5 - cv2.GaussianBlur(f, (0, 0), 2) * .5, 0, 255)
cur, idx = None, 0; t0 = time.time()
for i in range(NF):
    t = i / FPS; want = int(np.clip(round((t - nv.FOOT0) * FPS), 0, 10 ** 6))
    enc.stdin.write(nv.frame(t, None).tobytes()); encg.stdin.write(nv.frame(t, GREEN).tobytes())
    if i % 150 == 0: print(f"{i}/{NF} {time.time() - t0:.0f}s", flush=True)
enc.stdin.close(); encg.stdin.close(); enc.wait(); encg.wait(); print("done", NF, "frames, last footage frame", idx, f"{time.time() - t0:.0f}s", flush=True)
