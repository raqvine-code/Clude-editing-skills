# Video 5 (China dating bench): SFX bus from real recordings only (earshot bank, Openverse CC bank, Mixkit, earlier sessions' recorded files). No BGM.
import json, subprocess, numpy as np, os, glob, itertools, collections
SR = 48000; S = os.path.dirname(os.path.abspath(__file__)); SC = os.path.dirname(S)
TL = json.load(open(S + "/hc/timeline.json")); K = TL["K"]; DUR = TL["dur"]; T0 = {s["id"]: s["t0"] for s in TL["scenes"]}; T1 = {s["id"]: s["t1"] for s in TL["scenes"]}
B = __import__("os").environ.get("SFX_BANK", "./sfx-bank/")  # folder of your real SFX recordings, ending in /
cat = json.load(open(B + "catalog.json")); OV = lambda role, sub: B + next(r["file"] for r in cat if r["role"] == role and sub in r["title"])
MX = lambda n: glob.glob(SC + "/mixkit/" + n + "_*.mp3")[0]; L = lambda n: SC + "/snake/sfx/" + n + ".wav"; SU = lambda n: SC + "/sun/sfx/" + n + ".wav"; ES = lambda n: S + "/sfx/" + n + ".wav"
_c = {}
def load(f):
    if f not in _c:
        a = subprocess.run(["ffmpeg", "-v", "0", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
        _c[f] = np.frombuffer(a, np.float32).reshape(-1, 2)
    return _c[f].copy()
out = np.zeros((int(SR * DUR) + SR, 2), np.float32); log = []; uses = collections.Counter()
def cue(t, f, db, peak=False, dur=None, fade=.05, fin=0, off=0, tag=""):
    a = load(f)[int(off * SR):]
    if dur: a = a[:int(dur * SR)]
    n = int(fade * SR)
    if len(a) > n: a[-n:] *= np.linspace(1, 0, n)[:, None]
    if fin: m = int(fin * SR); a[:m] *= np.linspace(0, 1, m)[:, None]
    if peak: t -= np.argmax(np.abs(a).sum(1)) / SR
    i = int(round(t * SR)); j0 = max(0, -i); a = a[j0:]; i = max(0, i); a = a[:len(out) - i]
    a /= max(1e-6, np.abs(a).max()); out[i:i + len(a)] += a * 10 ** (db / 20); log.append((round(t, 3), os.path.basename(f)[:34], db, tag)); uses[os.path.basename(f)] += 1
def bed(t0, t1, f, db, fi=.3, fo=.3, off=0.0, tag=""):
    a = load(f); a = a[int(off * SR):]; n = int((t1 - t0) * SR)
    while len(a) < n: a = np.concatenate([a, load(f)])
    a = a[:n]; a /= max(1e-6, np.abs(a).max()); tt = np.arange(n) / SR
    env = np.clip(tt / fi, 0, 1) * np.clip((t1 - t0 - tt) / fo, 0, 1); a *= env[:, None] * 10 ** (db / 20)
    i = int(t0 * SR); out[i:i + n] += a; log.append((t0, os.path.basename(f)[:34], db, tag + " bed")); uses[os.path.basename(f)] += 1
WH = itertools.cycle([ES("../../sun/sfx/wh1"), MX("whoosh-1"), OV("whoosh", "VS_Short Whoosh 1"), SU("wh2"), MX("whoosh-2"), OV("whoosh", "VS_Short Whoosh 6"), MX("whoosh-3"), OV("whoosh", "VS_Short Whoosh 8"), OV("whoosh", "Backwards")])
for sc in TL["scenes"][1:]:
    if sc["id"] in ("f1", "f4"): continue                     # the dive and the curtains carry their own sound
    cue(sc["t0"], next(WH), -22, peak=True, tag="cut " + sc["id"])
# 1 hook: clouds part, India pin, suitcase thud, jet takes off along the route, China pin, dive into his face
cue(0.0, MX("whoosh-cine"), -17, tag="clouds part"); bed(0.0, 1.3, SU("gust"), -27, fi=.05, fo=.6, tag="high wind")
cue(K["india"] - .04, OV("pop", "Low, A"), -17, peak=True, tag="India pin"); cue(K["india"] + .02, OV("chime", "Glass Tap"), -29, tag="pin ripple")
cue(K["undanu"] - .03, OV("whoosh", "Little Whoosh"), -26, peak=True, tag="suitcase falls"); cue(K["undanu"], ES("drop"), -11, peak=True, tag="suitcase thud"); cue(K["undanu"] + .01, OV("impact", "low thump"), -19, peak=True, tag="thud body")
cue(K["chinaki1"] - .05, OV("paper", "Underlining"), -25, tag="route draws")
cue(K["chinaki1"] + .3, ES("jet"), -15, peak=True, off=2.45, dur=1.6, fin=.2, fade=.45, tag="jet pass")
cue(K["chinaki1"] + .58, OV("pop", "High, A"), -17, peak=True, tag="China pin"); cue(K["chinaki1"] + .62, OV("chime", "Ding"), -28, tag="pin ripple")
cue(3.6, MX("whoosh-cine"), -15, peak=True, tag="dive"); cue(3.62, MX("cinematic-film-flash"), -24, peak=True, tag="bloom")
cue(K["china2"], OV("impact", "LowHit"), -24, peak=True, tag="punch China")
# 3 park: birds, tree and lamp arrive, the bench drops, bushes, glow on "special", a leaf, a pigeon lands and pecks
bed(T0["park"], T1["park"], ES("birds"), -27, tag="park")
cue(5.15, OV("slide", "Paper slide"), -24, tag="tree, lamp in")
cue(K["ilanti"] + .25, ES("thud"), -11, peak=True, tag="bench lands"); cue(K["ilanti"] + .26, MX("wood-hit"), -16, peak=True, tag="bench wood")
cue(5.25, L("leaves"), -24, dur=.8, fade=.3, tag="bushes")
cue(K["special"] - .05, OV("chime", "place glass"), -27, tag="special glow")
cue(6.0, L("rustle"), -28, dur=1.2, fade=.5, fin=.2, tag="leaf")
cue(K["normal"] - .15, ES("flutter"), -17, peak=True, dur=1.2, fade=.3, tag="pigeon lands")
cue(K["bench1"] + .05, OV("click", "Wooden hit short"), -25, peak=True, tag="peck"); cue(K["anipistundi"] + .05, OV("knock", "wood_knock"), -27, peak=True, tag="peck")
cue(K["dating"], OV("impact", "Boom_01"), -21, peak=True, tag="punch dating")
# 5 sit1: the pigeon flies off, the legs drop, the iron pivot slides in, footsteps, he sits, the left end dips with a creak
bed(T0["sit1"], T1["sit1"], ES("birds"), -28, off=6, tag="park")
cue(K["single"] + .05, ES("flutter"), -16, peak=True, off=.2, dur=1.0, fade=.3, tag="pigeon off")
cue(K["single"] + .25, MX("wood-hit"), -17, peak=True, tag="legs fall"); cue(K["single"] + .3, OV("knock", "Wood Knock"), -21, peak=True, tag="legs land")
cue(K["single"] + .45, OV("slide", "Woosh Slide-in"), -24, tag="pivot in"); cue(K["single"] + .66, ES("clank"), -12, peak=True, tag="pivot clank")
cue(12.02, ES("steps"), -21, dur=1.45, fade=.15, tag="his steps")
cue(K["kurchunte1"] - .04, OV("cloth", "sitting down"), -17, peak=True, tag="sits"); cue(K["kurchunte1"] + .2, ES("creak"), -16, peak=True, tag="bench dips")
cue(K["partner"], OV("impact", "low thump"), -24, peak=True, tag="punch partner")
# 7 sit2: her steps, she sits, the seesaw rocks with a long creak, a heart pops
bed(T0["sit2"], T1["sit2"], ES("birds"), -28, off=12, tag="park")
cue(16.5, ES("steps"), -21, off=1.6, dur=1.3, fade=.15, tag="her steps")
cue(K["kurchuntaru"] - .04, OV("cloth", "Movement"), -17, peak=True, tag="she sits"); cue(K["kurchuntaru"] + .2, ES("creak2"), -17, peak=True, off=1.0, dur=1.2, fade=.4, tag="seesaw rocks")
cue(K["kurchuntaru"] + .32, OV("pop", "cartoon pop"), -18, peak=True, tag="heart"); cue(K["kurchuntaru"] + .36, OV("chime", "Glass Tap"), -27, tag="heart shine")
# 8 the real clip (muted): outdoor room tone, the freeze, the curtains close
bed(T0["clip"], 21.9, OV("roomtone", "Quiet Neighborhood"), -29, tag="outdoors")
cue(18.45 + 146 / 60, OV("shutter", "Fast, A"), -15, peak=True, tag="freeze"); cue(18.47 + 146 / 60, MX("cinematic-film-flash"), -25, peak=True, tag="freeze flash")
cue(K["em"] + .3, ES("curtain"), -13, peak=True, off=2.5, dur=1.2, fin=.08, fade=.4, tag="curtains close"); cue(K["em"] + .25, ES("rings"), -18, peak=True, off=1.9, dur=1.0, fade=.3, tag="curtain rings")
cue(K["em"] + .49, OV("paper", "Fusuma"), -23, peak=True, dur=.6, fade=.3, tag="curtains meet")
# 9 f4: the curtains open on his face; punch on "purpose"
cue(T0["f4"] + .02, ES("swish"), -15, tag="curtains open"); cue(T0["f4"] + .05, ES("rings"), -21, off=.4, dur=.8, fade=.3, tag="rings open")
cue(K["purpose"], OV("knock", "Hit Impact"), -23, peak=True, tag="punch purpose")
# 10 phone: it rises, two scroll flicks, slides aside, the screen goes off; torn page to the two of them talking; bubbles
cue(26.12, OV("slide", "Sliding Envelope"), -22, tag="phone in")
cue(26.3, ES("flick"), -20, tag="scroll"); cue(K["phones"] - .02, ES("swipe"), -18, tag="scroll 2")
cue(K["pakkana"], OV("slide", "Glass Slide"), -20, tag="phone aside")
cue(K["petti"], ES("off"), -10, peak=True, tag="screen off")
cue(K["real"] - .1, L("rip"), -14, peak=True, tag="torn page")
bed(K["real"] - .05, T1["phone"], L("crickets"), -29, tag="dusk")
cue(K["meet"] + .02, OV("pop", "BUBBLE POP"), -17, peak=True, tag="bubble 1"); cue(K["matladukovadam"] + .02, OV("pop", "Pop 5"), -17, peak=True, tag="bubble 2")
# 11 f5: heartbeat on "aa feeling ela untundi"
cue(K["aa"], MX("cinematic-heartbeat"), -15, peak=True, dur=.7, fade=.2, tag="heartbeat"); cue(K["ela"] - .02, OV("heartbeat", "Four Heartbeats"), -14, peak=True, dur=.6, fade=.2, tag="heartbeat 2")
cue(K["kurchunte2"], OV("impact", "LowHit"), -25, peak=True, tag="punch kurchunte")
# 12 globe2: spins in, India pin, jet again, China pin
cue(K["naatho"] - .02, OV("pop", "Low, A"), -19, peak=True, tag="India pin"); cue(K["naatho"] + .05, OV("paper", "Underlining"), -26, tag="route")
cue(K["naatho"] + .5, ES("jet"), -16, peak=True, off=2.4, dur=1.9, fin=.2, fade=.6, tag="jet pass 2")
cue(K["naatho"] + .9, OV("pop", "High, A"), -19, peak=True, tag="China pin")
# 13 f6: the follow button pops and clicks
cue(K["follow"] - .02, OV("pop", "cartoon pop"), -18, peak=True, tag="button pops")
cue(K["chesko"], ES("btn"), -9, peak=True, tag="click"); cue(K["chesko"] + .005, ES("click"), -19, peak=True, tag="click body")
n = int(.12 * SR); end = int(DUR * SR); out[end - n:end] *= np.linspace(1, 0, n)[:, None]; out[end:] = 0
out[:end].astype(np.float32).tofile(S + "/sfx.f32")
log.sort(); open(S + "/cues.txt", "w").write("\n".join(f"{t:7.3f}  {db:5.1f} dB  {f:36s} {g}" for t, f, db, g in log))
tot = sum(uses.values()); print(len(log), "cues;", len(uses), "distinct files (", round(100 * len(uses) / tot), "% ); most used:", uses.most_common(5))
