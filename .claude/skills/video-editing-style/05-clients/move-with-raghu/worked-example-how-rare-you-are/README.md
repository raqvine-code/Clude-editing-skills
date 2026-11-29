# Worked example: "How rare you are" (Move with Raghu, 40.95 s, 60 fps)

Telugu talking-head reel: 3 clips joined, framed window layout B (his picture is 1080x1349 at y 257 on black), no BGM, no colour grade, real recordings only. About 19 s of his face and 22 s of full-screen science scenes.

He was shown two plans for this script: the **cinematic scientific plan** (this folder) and a Rubber Hose cartoon plan. His words: "I analyze the both video edit styles, but I like it this most ... Start the video editing and render final edit." The Rubber Hose plan was not used.

No media in this folder (the owner's storage rule): no footage, frames, storyboards, fonts, textures or MP4.

## What is in this folder
| File | What it does |
|---|---|
| `PLAN.md`, `caption_script_tenglish.txt` | the plan as approved, and the caption script |
| `tools/build.py` | the key-word times `K` (checked against the waveform), the scenes, the 27 two-line phrase lockups, and the face track. It writes `hc/timeline.json` |
| `hc/stage.html`, `hc/engine.js` | the browser compositor. `renderAt(t)` is a pure function of time. It holds the scenes `C.space`, `C.tree`, `C.bio`, `C.enjoy` and `C.follow`, plus `camAt()` and the lockups |
| `hc/render.js` | `node render.js stills OUT t1,t2,..` for preview stills; `node render.js video OUT [from to]` for the JPEG frame sequence |
| `hc/overlap_check.js` | scans every 0.1 s and fails if any text box touches the face box. It must print 0 |
| `tools/face_yunet.py` | the face track: YuNet run on every source frame |
| `tools/audio.py` | 92 real-recording cues from 58 files, each file used at most 3 times. It writes `proj/edl.json` for `shortkit.py audio` and for the gate |
| `tools/final_sheet.py` | the contact sheet: one frame each second, 9 columns |
| `sfx_credits.md` | the CC BY credits for the video description |

## Scenes
- **Hook** (0-5.2): his face only. Phrase lockups go below his chin, with yellow on "rare".
- **Space** (5.2-12.4), in this order:
  1. 1500 dust particles become a molten ball, which cools into NASA's Blue Marble Earth (lit per pixel) on "miracle";
  2. the camera pulls back to the Sun and three orbits;
  3. the green habitable band appears on "perfect", and a yellow measure line counts up to "149.6 million km" on "distance";
  4. Venus is labelled 464 °C and Mars −65 °C;
  5. the camera pushes in on Earth, and sparkle crosses mark life.
- **Tree** (14.05-21.15): a fan chart of ancestors, in this order:
  1. 2 parents, joined by a gold link on "meet avvali", then 4 grandparents on the second "meet";
  2. 12 generations unfold, and the counter runs 2 → 4 → 8 → … → 4,096 in yellow;
  3. a gold lineage line runs from "correct" down to the YOU dot, which flashes.
- **Bio** (22.9-30.0), in this order:
  1. 560 swimmers, and one gold one lunges into the egg on "win" (with "MILLIONS" and "1 WINNER" labels);
  2. the zygote divides from 1 to 2, 4 and 8 cells, labelled DAY 1 to DAY 4;
  3. "DAY 22 · FIRST HEARTBEAT" appears, and the cell cluster pulses with a real heartbeat recording and an ECG line;
  4. the heartbeat stops on the cut to his face.
- **Easy / advice** (30.0-34.6): his face only.
- **Enjoy** (34.6-36.5): one small Earth, with the kicker "ONE PLANET · ONE LIFE".
- **Follow** (36.5-40.95): a channel card that reads "move with raghu · 10K followers". The Follow button changes to "Following ✓", and a cursor appears.

## Order that worked
1. Join the clips and transcribe them. Then check every key-word time against the waveform, because Whisper is late on short Telugu words.
2. Run `face_yunet.py`, then `build.py`, then preview stills, then `overlap_check.js` (it must print 0), then the storyboards. Wait for his approval.
3. Do the full render. Launch Chromium with `--allow-file-access-from-files --disable-web-security`. Without these flags, `getImageData` on a file:// texture throws a tainted-canvas error and the Earth is blank.
4. Run `audio.py`, then `shortkit.py audio`. Then EQ the SFX bus: high shelf 4.5 kHz +4, low shelf 90 Hz +4.5, low shelf 55 Hz +7. Then a two-pass loudnorm to −14 LUFS / −1.5 dBTP.
5. Encode at 60 fps with the bt709 tags (pc to tv range). Then run the gate, the earshot critique and the contact sheet.

## Numbers from the delivery
- **Gate:** 1 FAIL, B-roll 0 %. That is by design: the plan uses built science scenes instead of footage B-roll. Everything else passed (MG 63 % of runtime, no event gaps over 1.3 s, every insert has a sound).
- **Overlap check:** 0 of 177 speaker frames.
- **Loudness:** −14.0 LUFS, −1.5 dBTP, loudness range 2.2 LU.
- **earshot, full run:** 21 of 23 metrics in range, realness 0.98, sync 85 %, sub-bass in range after the 55 Hz shelf went from +5 to +7 dB.
  - The one critical item is "no music", which his no-BGM rule causes on purpose.
  - Minor: low-mids (60-250 Hz) are 0.9 dB under the reference range.
- **earshot "3 visual events with no sound":**
  - 0:00.57 is his own head movement in the footage, not an edit.
  - 0:05.20 and 0:21.15 each carry 3-4 cues (whoosh, riser, boom, knock), which the matcher does not separate from the voice.
