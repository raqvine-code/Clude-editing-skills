# Sound: the footage audio untouched (delayed to the footage start), real SFX only in the intro and outro.
import subprocess, numpy as np, json, sys, wave
S, R = sys.argv[1], sys.argv[2]; SR = 48000
cfg = json.load(open("headline.json")); F0 = cfg["foot0"]; FEND = F0 + cfg["foot_dur"]; TOT = FEND + cfg["outro"]
dec = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
M, C = S + "/mixkit/", R + "/chime/"
# (file, event time on the timeline, the file's own peak time, gain dB)
CUES = [
 (M + "tech-digital-whoosh_2596.mp3", .50, .80, -9),   # gold line draws
 (M + "riser-1_790.mp3",             1.35, 2.54, -7),   # build into the slam
 (M + "whoosh-cine_1491.mp3",         .80, .30, -9),   # badge opens
 (M + "cinematic-deep-boom_553.mp3", 1.35, .47, -4),   # నవ slam
 (M + "whoosh-2_1492.mp3",           1.60, 1.08, -13),  # చిత్తూరు wipe
 (M + "whoosh-1_2350.mp3",           1.95, .45, -13),   # statue rises
 (C + "chime_1393c2be.mp3",          2.40, .06, -13),   # NAVA CHITTOOR tracks in
 (C + "chime_2ac16342.mp3",          3.15, .25, -11),   # shine
 (M + "whoosh-3_1714.mp3",           4.25, 1.10, -9),   # logo flies to its place
 (C + "chime_bf946aae.mp3",          4.60, .10, -15),   # headline reveal
 (M + "whoosh-cine_1491.mp3",  FEND + .20, .30, -10),   # headline and box fold away
 (M + "whoosh-3_1714.mp3",     FEND + .85, 1.10, -9),   # logo rises to centre
 (M + "cinematic-deep-boom_553.mp3", FEND + 1.15, .47, -6),   # logo lands
 (C + "chime_1393c2be.mp3",    FEND + 1.90, .06, -12),  # shine
 (M + "riser-1_790.mp3",       FEND + 4.50, 2.54, -11), # build into the exit
 (M + "whoosh-1_2350.mp3",     FEND + 4.15, .45, -11),  # layers leave
 (M + "cinematic-film-flash_3131.mp3", FEND + 4.70, .65, -9),  # final flash
]
n = int(TOT * SR) + SR; sfx = np.zeros((n, 2), np.float32); cache = {}
for f, ev, pk, g in CUES:
    x = cache.setdefault(f, dec(f)); st = int(round((ev - pk) * SR)); a = x * 10 ** (g / 20)
    if st < 0: a = a[-st:]; st = 0
    a = a[:n - st]; sfx[st:st + len(a)] += a
t = np.arange(n) / SR                                       # SFX bus: out before the footage audio, out at the very end
bus = np.where(t < F0, 1, 0) * np.clip((F0 + .12 - t) / .4, 0, 1) + np.where(t >= FEND - .3, 1, 0) * np.clip((TOT - t) / .25, 0, 1)
bus[(t >= F0 - .28) & (t < F0)] = np.clip((F0 + .12 - t[(t >= F0 - .28) & (t < F0)]) / .4, 0, 1)
sfx *= bus[:, None]
sfx *= 10 ** (3 / 20); lim = 10 ** (-1.5 / 20)
sfx = np.where(np.abs(sfx) > .7 * lim, np.sign(sfx) * (.7 * lim + .3 * lim * np.tanh((np.abs(sfx) - .7 * lim) / (.3 * lim))), sfx)   # soft ceiling at -1.5 dBFS
foot = dec("src/footage.mp4"); mix = sfx.copy(); s0 = int(F0 * SR); pass  # no footage audio: template version
mix = mix[:int(TOT * SR)]
print("footage peak dBFS", round(20 * np.log10(np.abs(foot).max()), 2), "mix peak", round(20 * np.log10(np.abs(mix).max()), 2))
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open("out/mix_sfx.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
