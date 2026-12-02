# My Mayank-style edits: the owner's rules, my creative choices, what to copy

Two videos for Move with Raghu (Telugu/Tenglish talking head, 9:16, 60 fps), both delivered 2026-11-30.
His words after video 1: **"this video is good, but I expected more animation."** Video 2 was built to answer that. No verdict on video 2 yet.

## 1. The owner's rules (they beat GUIDE.md)
| Rule | Numbers |
|---|---|
| Animation stays INSIDE his raw-video window, never full screen, never across its borders | Sun: window 1080x1484 at y 178. Video 5: 1080x1348 at y 286. Clip every layer: `clip-path: inset(286px 0 286px 0)`. Put the cut punch (scale 1.07 -> 1, blur 12 -> 0 over 0.14 s) on an inner wrapper so nothing pokes out |
| More animation, balanced with his face | Sun 26.4 s of 44.9 s. Video 5 about 23 s animation / 16.7 s face. Alternate: animation scene, face, animation scene, face |
| Captions under the chin, built word by word as he says them | Lockups below the chin line (y 1515 in animation scenes, floor 1600). Roles: B big bold Montserrat 102 px, b bold 67, l light 55, s Great Vibes script 148, i Cormorant Italic 81. Yellow only on the key nouns (video 5: China, dating bench, phones, follow) |
| No BGM, no grade, real SFX only | -14 LUFS, -1.5 dBTP. Voice on top, nothing within 6 dB of it |
| Face scenes still move | face-centred push-in over the scene (1.00 -> 1.05-1.08) + a punch on the key word (+3 to +8 %), YuNet face track keeps the face centred |
| "Don't render again" | when he says a video is kept, do not re-render it |

## 2. Video 1: "What if the Sun disappeared" (44.9 s, 7 animation scenes)
| Time | Words | My visual idea |
|---|---|---|
| 0-3.45 hook | "suddenly ... kanapadakunda" | the Sun model on a warm paper wall; a **wall light-switch slides in** on "suddenly" and **clicks off**; the wall goes dark with a last flicker |
| 6.4-10.4 light | "8 minutes 20 seconds" | light pulses travel a dashed path Sun -> Earth; a **split-flap clock 00:00 -> 08:20** ticks with a clack per flip; Earth lights up when it lands |
| 13.8-16.4 moon | "chandamama ... kanipinchadu" | Earth at night (city lights only); the Moon arrives, then its lit face is **swept to a black disc** |
| 18.85-22.85 orbits | "orbits" | four planets hang on **thread orbits**; the threads **snap** one by one and the planets fly off into space |
| 24.2-29.1 cold | "0 degrees ... shortage" | a thermometer falls through 0 (yellow line on the 0 tick); **torn page** to a rice plant that **withers top-down** |
| 30.7-35.35 freeze | "-100 degrees" | split-flap readout to -100 C with a frost crack; **dive into the ocean**, which ices over from the edges; torn page to the globe freezing over |
| 41.5-44.3 sun back | "5 billion years ... safe" | the switch clicks back **on** (the ending returns to the opening prop); counter to 5,000,000,000 YEARS; warm bloom on "safe" |

Lesson: good ideas, but the animation went full screen and there was too little of it. Both fixed in video 5.

## 3. Video 5: "China's dating bench" (39.8 s, 6 animation scenes + 1 real clip)
| Time | Words | My visual idea |
|---|---|---|
| 0-3.62 hook | "India lo ... China ki velipotunna" | a **per-pixel 3D globe** (day map lit from upper left, city lights on the night side, ocean glint, rim glow) spins from India to China; India pin with ripple; a **suitcase falls** with a thud; a dashed great-circle route draws and a **plane cut-out** flies it; China pin; dive |
| 5.15-9.45 park | "special benches ... normal bench laaga" | a paper park builds in: tree and lamp slide in, bushes, the **bench lands** with a wood thud; a "special" glow; a leaf drifts; a **pigeon lands and pecks** (so the scene never stands still) |
| 11.25-14.25 sit1 | "single ga ... oka side kurchunte" | the pigeon flies off; **the bench legs fall away, a pivot clanks in: the bench is now a seesaw**. He walks in and sits; his side dips |
| 16.45-18.45 sit2 | "partner ... opposite side" | she walks in, sits on the other end, the seesaw rocks level; a heart pops |
| 18.45-22.05 clip | "mellaga degaraga ... em jarugutundo" | the **real China bench clip, muted, 2.45 s**, inside the window; **freeze with a push and a flash**; red **curtains close** with ring sounds ("what happens next is your imagination"), then open |
| 26.12-30.6 phone | "phones pakkana petti ... real life friends" | a phone scrolls, is put aside, the **screen goes off**; torn page to dusk; the two talk on the bench in speech bubbles |
| 36.52-38.6 globe2 | "naatho vastanante" | back to the globe (the ending returns to the opening prop): India pin, route, plane, China pin |
| 38.6-end | "follow chesko" | his face; a follow button pops and clicks |

## 4. My creative moves worth reusing
1. **A prop changes its role on the word** (bench -> seesaw). Keep the object, change what it is. Riders live in the pivot's coordinate space so they tilt with it. Hide what the cut-outs lack (missing shoes) behind low scenery (bushes).
2. **3D globe for any place or travel line.** Orthographic, computed per pixel from an equirect day map + a night-lights map. Reads as premium in the first 2 s. Pins + ripple + dashed route + plane ride on it.
3. **An everyday object as the metaphor for a cosmic action** (a wall switch turns the Sun off and on). Find the household object whose action matches the verb.
4. **Counters are split-flap and sound per flip** (clock 08:20, -100 C, 5,000,000,000). One clack per flip, a ding when it locks.
5. **A real clip inside the diorama**: 2-4 s, muted, in the window, frozen with push + flash, closed by curtains on the overlay. Use when the owner wants proof that the thing is real.
6. **Something always moves**: pigeon pecks, leaf drifts, stars twinkle, wall glow breathes. Never a still stretch over 1 s.
7. **Torn page between sibling scenes, dive when going inside** (into the ocean, into the globe).
8. **Bookend**: the last animation returns to the first prop (switch, globe).
9. **Sound per event, real recordings**: whoosh on every cut, a bed per place (wind, park birds, ocean, dusk), wood thud / clank / creak / cloth for the props, chimes for pins and glows, impact on each face punch. See `cues.txt` in each folder: one line per sound with its time, level and reason.

## 5. Files in each folder (code only; no footage, faces, images or fonts)
- `engine/engine.js`: the whole video. `renderAt(t)` is a pure function of time. Read its `// ----` section headers.
- `engine/stage.html`, `render.js` (`node render.js stills OUT 1.0,2.5` or `node render.js video OUT`), `overlap_check.js`, `diorama.js`, `timeline.json` (word times, scenes, lockups, face track baked in).
- `tools/build.py`: makes `timeline.json` from word times + scene list + `face_track.json`. `face_yunet.py`: the face track. `cut.py`, `degrey.py`, `circ.py`, `fixstool.py`: cut-out clean-up of prop images. `tr_chunks.py` / `tr5.py`: transcript chunks. `board.py`, `sheet.py`, `cutsheet.py`, `cutcheck.py`: QC sheets.
- `cues.txt` + `mix.py`: the sound design. Set `SFX_BANK` to your folder of real recordings (the rulebook's `03-sound-type-assets/sound-and-music-design/assets/openverse-real/` has a `catalog.json`); place the other named .wav files there too.

To run an engine, make this layout next to it (you provide the media):
```
project/
  hc/  (= engine/ files)  + img/<prop>.png (names listed in engine.js NAMES)  + fonts/ (Montserrat, GreatVibes, CormorantItalic, Anton .ttf)
       + frames/main/00000.jpg ... (his raw video at 30 fps, cropped to the window)   video 5 also: frames/bench/0000.jpg ...
  tools/ face_track.json cues.txt mix.py
```
Then: `npm i playwright` (once), `node hc/render.js video out`, `ffmpeg -framerate 60 -i out/%06d.jpg -i mix.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k final.mp4`.
