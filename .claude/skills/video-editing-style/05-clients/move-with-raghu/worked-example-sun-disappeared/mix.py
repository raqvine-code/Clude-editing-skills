# "What if the Sun disappeared": SFX bus from real recordings only (earshot recorded bank, Openverse CC bank, Mixkit). No BGM.
import json, subprocess, numpy as np, os, glob, itertools, collections
SR = 48000; S = os.path.dirname(os.path.abspath(__file__)); SC = os.path.dirname(S)
TL = json.load(open(S + "/hc/timeline.json")); K = TL["K"]; DUR = TL["dur"]
B = __import__("os").environ.get("SFX_BANK", "./sfx-bank/")  # folder of your real SFX recordings, ending in /
cat = json.load(open(B + "catalog.json")); OV = lambda role, sub: B + next(r["file"] for r in cat if r["role"] == role and sub in r["title"])
MX = lambda n: glob.glob(SC + "/mixkit/" + n + "_*.mp3")[0]; L = lambda n: SC + "/snake/sfx/" + n + ".wav"; ES = lambda n: S + "/sfx/" + n + ".wav"
_c = {}
def load(f):
    if f not in _c:
        a = subprocess.run(["ffmpeg", "-v", "0", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
        _c[f] = np.frombuffer(a, np.float32).reshape(-1, 2)
    return _c[f].copy()
out = np.zeros((int(SR * DUR) + SR, 2), np.float32); log = []; uses = collections.Counter()
def cue(t, f, db, peak=False, dur=None, fade=.05, fin=0, tag=""):
    a = load(f)
    if dur: a = a[:int(dur * SR)]
    n = int(fade * SR)
    if len(a) > n: a[-n:] *= np.linspace(1, 0, n)[:, None]
    if fin: m = int(fin * SR); a[:m] *= np.linspace(0, 1, m)[:, None]
    if peak: t -= np.argmax(np.abs(a).sum(1)) / SR
    i = int(round(t * SR)); j0 = max(0, -i); a = a[j0:]; i = max(0, i); a = a[:len(out) - i]
    a /= max(1e-6, np.abs(a).max()); out[i:i + len(a)] += a * 10 ** (db / 20); log.append((round(t, 3), os.path.basename(f)[:34], db, tag)); uses[os.path.basename(f)] += 1
def bed(t0, t1, f, db, fi=.4, fo=.5, off=0.0, tag=""):
    a = load(f); a = a[int(off * SR):]; n = int((t1 - t0) * SR)
    while len(a) < n: a = np.concatenate([a, load(f)])
    a = a[:n]; a /= max(1e-6, np.abs(a).max()); tt = np.arange(n) / SR
    env = np.clip(tt / fi, 0, 1) * np.clip((t1 - t0 - tt) / fo, 0, 1); a *= env[:, None] * 10 ** (db / 20)
    i = int(t0 * SR); out[i:i + n] += a; log.append((t0, os.path.basename(f)[:34], db, tag + " bed")); uses[os.path.basename(f)] += 1
count = lambda p: (1 - np.exp(-7.6 * p * p)) / (1 - np.exp(-7.6))
TICKS = itertools.cycle([L("tick"), OV("key", "Keyboard Key with"), OV("click", "Wooden hit"), OV("key", "Key release"), OV("click", "mouse-click"), OV("key", "FA.wav")])
def flaps(t0, dur, db=-24, rmax=22, rmin=3, tag="flap"):   # split-flap clatter that follows the counter's speed curve
    t = t0; k = 0; d = lambda p: (count(min(1, p + 1e-3)) - count(p)) / 1e-3; dm = max(d(x / 200) for x in range(200))
    while t < t0 + dur:
        cue(t, next(TICKS), db - (k % 2) * 2.5, dur=.09, fade=.03, tag=tag); k += 1
        t += 1 / (rmin + (rmax - rmin) * d((t - t0) / dur) / dm)
WH = itertools.cycle([ES("wh1"), MX("whoosh-1"), OV("whoosh", "VS_Short Whoosh 1"), ES("wh2"), MX("whoosh-2"), OV("whoosh", "VS_Short Whoosh 6"), MX("whoosh-3"), OV("whoosh", "Little Whoosh"), OV("whoosh", "VS_Short Whoosh 8")])
# a whoosh into every cut
for sc in TL["scenes"][1:]: cue(sc["t0"], next(WH), -21, peak=True, tag="cut " + sc["id"])
# 1 hook: the Sun lights (gas burner), the switch slides in and clicks off, the room drops into the dark
cue(0.0, ES("ignite"), -19, dur=1.4, fade=.4, tag="sun on")
cue(K["suddenly"] - .02, OV("slide", "Woosh Slide-in 2"), -21, peak=True, tag="switch in")
cue(K["kanapadakunda"], ES("switch"), -10, peak=True, tag="switch off")
cue(K["kanapadakunda"] + .03, MX("cinematic-deep-boom"), -17, peak=True, tag="dark")
cue(K["kanapadakunda"] + .24, OV("click", "Power Cord"), -24, peak=True, tag="last flicker")
# f1
cue(K["eight"], OV("impact", "low thump"), -21, peak=True, tag="punch eight")
# 2 light: globe arrives, the dashed path draws, the clock flips to 08:20, Earth lights up
cue(6.44, OV("paper", "paper slide"), -22, tag="globe in")
cue(K["endukante"] - .08, OV("paper", "Underlining"), -23, tag="path draws")
for i in range(5): cue(K["sunlight"] + .3 * i, ES("glass"), -27 - i, peak=True, tag="pulse")
flaps(K["sunlight"], K["time"] - K["sunlight"], tag="clock")
cue(K["time"], OV("knock", "Wood knock"), -15, peak=True, tag="clock lands"); cue(K["time"] + .03, OV("chime", "Ding"), -20, tag="earth lit")
# f2
cue(K["darkness"], OV("impact", "LowHit"), -18, peak=True, tag="darkness")
# 3 moon: Earth's lights switch to night, the Moon slides in and goes dark
cue(13.86, ES("lamp"), -16, peak=True, tag="night")
cue(K["kanipinchadu"] - .12, OV("whoosh", "Backwards"), -21, tag="moon dark")
cue(K["chandamama"] - .1, OV("slide", "Glass Slide"), -23, tag="moon in")
# f3
cue(K["gravity"], OV("impact", "low thump"), -21, peak=True, tag="punch gravity")
# 4 orbits: threads draw, planets pop on, the threads snap, the planets fly off
cue(18.9, OV("paper", "Paper slide") if False else OV("slide", "Paper slide"), -25, tag="rings")
for i in range(4): cue(18.94 + .1 * i, OV("pop", "Low" if i % 2 == 0 else "High"), -24, peak=True, tag="planet pop")
for i, f in enumerate([ES("twig"), ES("twig2"), ES("twig3"), ES("twig")]): cue(K["orbits"] + .07 * i, f, -14 - i, peak=True, dur=.45, fade=.15, tag="thread snap")
cue(K["orbits"] + .05, MX("cinematic-cine-hit"), -19, peak=True, tag="snap hit")
for t, f in [(20.7, OV("whoosh", "VS_Short Whoosh 8")), (21.25, ES("wh1")), (21.8, MX("whoosh-cine"))]: cue(t, f, -22, peak=True, tag="fly off")
# f4
cue(K["oneweek"], OV("impact", "low thump"), -22, peak=True, tag="punch week")
# 5 cold: wind bed, the mercury slides, the 0 line, the page tears, the plant withers
bed(24.2, 27.75, ES("wind"), -27, tag="cold wind")
cue(24.22, OV("slide", "Sliding Envelope"), -21, tag="thermo in")
cue(K["zero"] - .35, OV("slide", "Glass Slide"), -25, tag="mercury falls")
cue(K["zero"], OV("paper", "Underlining"), -22, tag="0 line")
cue(K["kanna"], OV("slide", "Glass Slide"), -26, tag="mercury falls 2")
cue(K["food"] - .1, L("rip"), -14, peak=True, tag="torn page")
bed(27.7, 29.1, ES("wind"), -33, off=4, tag="wind low")
cue(K["shortage"] - .02, L("rustle"), -19, tag="wither"); cue(K["shortage"] + .35, L("leaves"), -23, tag="wither 2")
# f5
cue(K["oneyear"], OV("impact", "low thump"), -22, peak=True, tag="punch year")
# 6 freeze: harder wind, readout to -100 clatters and locks with an ice crack, dive into the sea, ice spreads, the globe freezes
bed(30.68, 33.5, ES("gust"), -25, tag="freeze wind")
flaps(K["minus"] + .1, K["celsiuski"] - K["minus"], db=-25, tag="readout")
cue(K["celsiuski"] + .1, OV("knock", "wood_knock"), -15, peak=True, tag="readout locks")
cue(K["celsiuski"] + .12, MX("cinematic-deep-boom"), -17, peak=True, tag="-100 hit")
cue(K["celsiuski"] + .14, ES("crackle"), -18, peak=True, tag="frost crack")
cue(31.25, ES("crack2"), -25, peak=True, tag="frost")
cue(33.49, MX("whoosh-cine"), -16, peak=True, tag="dive")
bed(33.45, 34.85, ES("waves"), -21, fi=.15, fo=.3, off=6, tag="ocean")
for t, f, db in [(34.0, ES("crack2"), -19), (34.28, ES("crack3"), -21), (34.52, ES("crackle"), -19)]: cue(t, f, db, peak=True, tag="ice spreads")
cue(K["freeze"] - .02, L("rip"), -16, peak=True, tag="torn page 2")
cue(K["freeze"] + .12, ES("crack3"), -20, peak=True, tag="globe freezes")
# f6
cue(K["impossible"], OV("impact", "Boom_01"), -19, peak=True, tag="impossible")
cue(K["ayina"] - .06, OV("whoosh", "Little Whoosh"), -25, peak=True, tag="ayina release")
cue(K["tension"], OV("pop", "Pop 5"), -25, peak=True, tag="tension")
# 7 sun back: switch on, burner, the counter clatters to 5,000,000,000 and locks, warm swell on "safe"
cue(K["sun7"] - .03, ES("switch"), -11, peak=True, tag="switch on")
cue(K["sun7"] + .02, ES("ignite"), -17, dur=1.6, fade=.5, tag="sun relit")
cue(K["billion"] - .2, OV("slide", "Sliding Envelope"), -23, tag="counter in")
flaps(K["billion"], 1.05, db=-24, rmax=24, tag="counter")
cue(K["billion"] + 1.06, OV("knock", "Wood Knock"), -15, peak=True, tag="counter locks"); cue(K["billion"] + 1.08, OV("chime", "Glass Tap"), -21, tag="counter ding")
cue(K["safe"] - .1, MX("cinematic-drone-swell"), -24, dur=1.2, fade=.5, fin=.2, tag="safe swell")
n = int(.12 * SR); end = int(DUR * SR); out[end - n:end] *= np.linspace(1, 0, n)[:, None]; out[end:] = 0
out[:end].astype(np.float32).tofile(S + "/sfx.f32")
log.sort(); open(S + "/cues.txt", "w").write("\n".join(f"{t:7.3f}  {db:5.1f} dB  {f:36s} {g}" for t, f, db, g in log))
print(len(log), "cues;", len(uses), "distinct files; most used:", uses.most_common(6))
