#!/usr/bin/env python3
""""How rare you are" (Move with Raghu): sound design from real recordings only (owner's rule: no BGM, no synthesised sound).
Every cue sits on a spoken word or a picture beat from hc/timeline.json. Writes proj/edl.json (shortkit audio + the pre-edit gate),
proj/analysis/facts.json (speech gaps, for the pause check) and proj/sfx_credits.md.
Plan (approved): rumble under the Earth forming, a pop per generation, an underwater bed under the race, one real heartbeat
alone under "ee life anedi evvariki" that stops on the cut to his face."""
import json, os, glob, collections
T = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(T); S = os.path.dirname(R)
SK = "/home/user/Clude-editing-skills/.claude/skills/video-editing-style"
BANK = SK + "/03-sound-type-assets/sound-and-music-design/assets"
PROJ = R + "/proj"; os.makedirs(PROJ + "/analysis", exist_ok=True); os.makedirs(PROJ + "/audio", exist_ok=True)
tl = json.load(open(R + "/hc/timeline.json")); K = tl["K"]; DUR = tl["dur"]; SC = {s["id"]: s for s in tl["scenes"]}
st = lambda i: SC[i]["t0"]

cat = json.load(open(BANK + "/openverse-real/catalog.json")); credit = {}
OV = collections.defaultdict(list)
for r in cat:
    f = BANK + "/openverse-real/" + r["file"]; OV[r["role"]].append(f); credit[f] = r
G = lambda n: BANK + "/ghost-cc0/" + n + ".mp3"
MX = {os.path.basename(f).rsplit("_", 1)[0]: f for f in glob.glob(S + "/mixkit/*.mp3")}
DL = lambda n: R + "/sfxdl/" + n + ".mp3"; PR = lambda n: R + "/sfxproc/" + n + ".wav"
POOL = {
  "whoosh": OV["whoosh"] + [MX[k] for k in ("whoosh-1", "whoosh-2", "whoosh-3", "whoosh-cine", "tech-digital-whoosh") if k in MX],
  "whoosh_rev": [G("whoosh-reverse")] + [f for f in OV["whoosh"] if "Backwards" in credit[f]["title"]] + OV["slide"][-2:],
  "slide": OV["slide"], "click": OV["click"], "key": OV["key"], "knock": OV["knock"], "chime": OV["chime"],
  "pop": OV["pop"],
  "bubble": [DL("mk_1317"), DL("mk_732"), DL("mk_3000")],
  "impact": OV["impact"] + [MX[k] for k in ("impact-1", "impact-2", "wood-hit") if k in MX],
  "deep": [DL("mk_2409"), DL("mk_565"), DL("mk_559"), G("deep-boom")] + [MX[k] for k in ("cinematic-deep-boom", "cinematic-cine-hit") if k in MX],
  "riser": OV["riser"] + [G("riser-short"), G("swell-short")] + [MX[k] for k in ("riser-1", "cinematic-rumble-riser", "cinematic-drone-swell") if k in MX],
  "rumble": [PR("rumble_lp")], "water": [PR("underwater_bed")], "heartbeat": [DL("mk_497")],
}
use = collections.Counter()
def pick(role, want=None):
    pool = [f for f in POOL[role] if os.path.exists(f)]
    f = want if want else min(pool, key=lambda x: (use[x], pool.index(x)))
    assert use[f] < 3, ("pool exhausted", role); use[f] += 1; return f
E = []
HIT = {"impact", "pop", "bubble", "click", "knock", "deep", "chime"}
def cue(t, role, db, want=None, **kw):
    if db > -25: db += 2                                                          # main cues 2 dB hotter (owner, 2026-11-28 "improve sound effects")
    if role in HIT: kw.setdefault("align", "peak"); db = min(-9, db + 4)          # hits on the peak, 4 dB hotter, so they read over speech
    E.append(dict(t=round(t, 3), role=role, file=pick(role, want), db=db, **kw))

# 1 hook (his face): soft low open, a pop as "bhoomi" lands, a hit + chime on "rare", a riser into the cut
cue(K["bro"], "deep", -24, want=G("deep-boom")); cue(K["nuvvu1"], "whoosh", -27, align="peak"); cue(K["bhoomi"], "click", -24)
cue(K["ante1"], "click", -27); cue(K["rare"], "impact", -18); cue(K["rare"] + .05, "chime", -24); cue(K["rare"], "deep", -19, want=MX["cinematic-cine-hit"]); cue(K["anedi1"], "knock", -24); cue(K["telusa"], "knock", -24)
cue(st("space"), "riser", -21, align="peak")
# 2 the Earth forms: whoosh on the cut, the low rumble while the dust falls in, a swell into the sub drop on "miracle"
cue(st("space"), "whoosh", -19, align="peak"); cue(st("space") + .05, "rumble", -12); cue(st("space"), "deep", -16, want=MX["cinematic-deep-boom"])
cue(K["form"], "click", -27); cue(K["miracle"] - .02, "riser", -22, align="peak"); cue(K["miracle"], "deep", -13, want=DL("mk_2409")); cue(K["miracle"] + .04, "chime", -21)
# 3 the habitable zone: reverse whoosh as the camera pulls back, orbits draw, the band lights, the distance counts up and lands
cue(K["sunki"], "whoosh_rev", -20, align="peak"); cue(K["sunki"] + .3, "slide", -25); cue(K["perfect"], "pop", -22)
cue(K["distance"], "key", -24, dur=.62); cue(K["distance"] + .7, "chime", -20)
cue(K["undadam"], "knock", -21); cue(K["valla"], "click", -21)                         # Venus 464°C, Mars -65°C
cue(K["ikkada1"], "click", -26); cue(K["life1"] - .05, "whoosh", -22, align="peak"); cue(K["life1"] + .1, "chime", -22); cue(K["survive"], "knock", -23)
# 4 back to his face
cue(st("inka"), "impact", -19); cue(K["puttadaniki"], "knock", -22)
# 5 the fan of ancestors: YOU appears, one pop per generation (faster and quieter as the numbers grow), the camera pulls back
cue(st("tree"), "whoosh", -20, align="peak"); cue(st("tree") + .04, "pop", -21)
TG = [K["parents1"], K["parents2"], K["meet2"], K["meet2"] + .28, K["ila"], K["ila"] + .16] + [K["thousands"] + .1 + .2 * j for j in range(6)]
for j, t in enumerate(TG): cue(t, "pop", -19 - .7 * j)
cue(K["thousands"] - .05, "whoosh_rev", -24, align="peak")
cue(K["meet1"] + .2, "chime", -24); cue(K["meet2"] + .2, "chime", -25)                    # the gold link joins the parents
cue(K["correct"], "chime", -19)                                                     # one lineage lights gold
cue(K["meetaithene"], "click", -26); cue(K["puttavu"], "riser", -20, align="peak")   # every line pours into YOU
cue(K["puttavu"], "deep", -13, want=DL("mk_565")); cue(K["puttavu"] + .03, "impact", -18); cue(K["ra"], "chime", -25)
# 6 "And that's not all" (his face): a knock and a hit on the two punches
cue(st("notall"), "whoosh", -20, align="peak"); cue(st("notall"), "knock", -19); cue(K["not_"], "knock", -18); cue(K["all"], "impact", -16)
# 7 the race: under water. The bed runs under the whole race; bubbles on "millions"; a swell to the bright hit on "win"
cue(st("bio"), "whoosh", -18, align="peak"); cue(st("bio") + .02, "water", -19)
cue(K["millions"], "bubble", -21, want=DL("mk_3000")); cue(K["cells"], "click", -27); cue(K["competition"], "whoosh", -23, align="peak")
cue(K["chesi"], "bubble", -24, want=DL("mk_732")); cue(K["aa"] - .4, "riser", -20, align="peak")
cue(K["win"], "impact", -15); cue(K["win"], "deep", -15, want=DL("mk_559")); cue(K["win"] + .03, "chime", -18)
# 8 the first cell divides (a bubble pop per division), then the heartbeat alone; it stops on the cut to his face
cue(K["because"], "bubble", -23, want=DL("mk_3000"))
for t, w in zip([K["brother"], K["ee"], K["ee"] + .30], [DL("mk_1317"), DL("mk_732"), DL("mk_1317")]): cue(t, "bubble", -19, want=w)
cue(tl["hb_start"], "heartbeat", -9, dur=round(st("easy") - tl["hb_start"], 3))
# 9 his face: hits on the punch words
cue(K["dorakadu"], "impact", -17); cue(K["dorakadu"], "deep", -20, want=G("deep-boom")); cue(K["hard"], "knock", -16); cue(K["bro2"], "click", -25); cue(K["vallani"], "chime", -26); cue(K["care"], "impact", -18)
# 10 the small Earth again: a soft swell into "enjoy"
cue(st("enjoy"), "whoosh", -20, align="peak"); cue(st("enjoy") + .06, "knock", -23); cue(K["enjoy"], "riser", -22, align="peak"); cue(K["enjoy"], "chime", -19)
cue(K["chey2"] + .25, "click", -27)
# 11 follow: the card rises, the cursor presses Follow -> Following
cue(st("follow"), "whoosh_rev", -20, align="peak"); cue(K["finally"], "knock", -18); cue(K["enti"], "click", -25)
cue(K["follow"] - .55, "whoosh", -22, align="peak"); cue(K["follow"] - .28, "slide", -26); cue(K["follow"] + .18, "click", -14); cue(K["follow"] + .3, "chime", -21)
cue(K["next"], "whoosh_rev", -24, align="peak"); cue(K["matladukundam"], "pop", -22)

# ---------------- EDL for shortkit audio and the gate
sfx = [dict(t=e["t"], file=e["file"], db=e["db"], **{k: e[k] for k in ("sweep", "align", "dur") if e.get(k) is not None}) for e in E]
DESIGNED = [("mg_earth_formation", st("space"), K["sunki"] - .05), ("mg_habitable_zone_orbits", K["sunki"] - .05, SC["space"]["t1"]),
            ("mg_ancestor_fan_counter", st("tree"), SC["tree"]["t1"]), ("mg_race_to_the_egg", st("bio"), K["win"] + .3),
            ("mg_first_cell_heartbeat", K["because"], SC["bio"]["t1"]), ("mg_one_planet", st("enjoy"), SC["enjoy"]["t1"]),
            ("mg_follow_card", K["follow"] - .55, DUR)]
layers = [dict(key=k, dir="-", t0=round(a, 3), t1=round(b, 3), behind=False) for k, a, b in DESIGNED]
layers += [dict(key="hl_gold_lineage", dir="-", t0=K["correct"], t1=SC["tree"]["t1"], behind=False),
           dict(key="mc_egg_becomes_first_cell", dir="-", t0=K["win"], t1=SC["bio"]["t1"], behind=False)]
layers += [dict(key="txt_lk_%d" % j, dir="-", t0=L["t0"], t1=L["t1"], behind=False) for j, L in enumerate(tl["lockups"])]
beats = [st(s) for s in ("space", "inka", "tree", "notall", "bio", "easy", "enjoy", "follow")]           # cuts, each with a zoom-blur punch
beats += [K["meet1"] + .2, K["meet2"] + .2, K["miracle"], K["distance"], K["undadam"], K["valla"], K["correct"], K["puttavu"], K["win"], K["brother"], K["ee"], K["ee"] + .3] + TG + tl["beats"]
edl = dict(name="mwr_how_rare_you_are", src=R + "/src/master.mov", fps=60, project=PROJ, keeps=[[0.0, DUR]],
           camera=[[0.0, 1.0, "linear"]], broll=[], layers=layers, captions=[], sfx=sfx,
           style=dict(cap_font=R + "/hc/fonts/Montserrat.ttf", key_font=R + "/hc/fonts/Montserrat.ttf", serif_font=R + "/hc/fonts/CormorantItalic.ttf"),
           meta=dict(mg_events=sorted({round(t, 2) for t in [e["t"] for e in E] + beats}), renderer="rare/hc (browser compositor)", layout="his 1080x1349 window + full-screen science scenes",
                     captions="Tenglish phrase lockups, two lines max (owner 2026-11-28)", broll="none: designed science graphics (NASA Blue Marble Earth), as planned"))
json.dump(edl, open(PROJ + "/edl.json", "w"), indent=1)
runs = [(.24, 5.07), (5.35, 7.70), (7.90, 10.26), (10.44, 12.20), (12.53, 15.49), (15.69, 18.68), (18.80, 21.00), (21.40, 22.76), (23.00, 26.25), (26.46, 27.52),
        (27.80, 31.20), (31.53, 32.48), (32.75, 34.50), (34.78, 36.44), (36.62, 38.44), (38.81, 40.69)]
json.dump(dict(duration=DUR, speech_runs=runs, silences=[[a[1], b[0]] for a, b in zip(runs, runs[1:])]), open(PROJ + "/analysis/facts.json", "w"), indent=1)
used = sorted({e["file"] for e in E})
lines = ["# Sound credits: Move with Raghu, How rare you are", "", "All sound effects are real recordings (no music, no synthesised sounds). CC0 files need no credit; CC BY files are credited here.", ""]
for f in used:
    r = credit.get(f)
    if r and r["license"].startswith("by"): lines.append("- \"%s\" by %s (%s), %s" % (r["title"], r["creator"], r["license"].upper(), r["landing"]))
lines += ["", "Mixkit sounds (Mixkit Sound Effects Free License): " + ", ".join(sorted({os.path.basename(f) for f in used if "/mixkit/" in f or "/sfxdl/" in f})),
          "  processed here: rumble_lp.wav = mk_1301 low-passed at 320 Hz; underwater_bed.wav = mk_1877 low-passed at 2.4 kHz",
          "Ghost Editor CC0 sounds: " + ", ".join(sorted({os.path.basename(f) for f in used if "/ghost-cc0/" in f})),
          "Earth: NASA Blue Marble (public domain)."]
open(PROJ + "/sfx_credits.md", "w").write("\n".join(lines) + "\n")
c = collections.Counter(e["file"] for e in E)
print("cues", len(E), "| distinct files", len(c), "| max uses", max(c.values()), "| by role", dict(collections.Counter(e["role"] for e in E)))
