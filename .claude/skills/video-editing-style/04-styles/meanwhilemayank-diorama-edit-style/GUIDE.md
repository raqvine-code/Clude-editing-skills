---
name: meanwhilemayank-diorama-edit-style
description: Use when planning, building or reviewing a faceless science or health explainer, or science inserts inside a talking-head video, in the @meanwhilemayank "paper diorama" animation style (profile P22) - semi-real cut-out props on a one-colour paper wall with a notebook-page overlay, anatomical models on brass stands, split-flap counters, pinned citations, dive transitions into micro worlds, torn-page wipes, one visual metaphor per sentence. Gives the frame recipe, 16 metaphor devices, 9 transitions, measured timings, an asset route and a tested Canvas helper library (tools/diorama.js). Not a Rubber Hose or character-cartoon style.
---

> **Scope: general, first learned for the owner's own channels (2026-11-29).** Client rules always win over a profile. Numbers are labelled **[measured]** (computed from the files), **[seen]** (read off frames) or **[choice]** (my decision when rebuilding). The style has not yet been used in a delivered video.

# Paper-diorama explainer animation (P22), learned 2026-11-29

**Why it exists.** The owner sent four reels from instagram.com/meanwhilemayank and asked: "Learn the animation language of these 4 reels and build the ability to recreate those techniques professionally in my future videos." He asked for animation only (no voice, captions or subtitles) and for the rebuild to be in code.

**What was studied** (all 720x1280, 30 fps; every scene seen at 1 fps, 34 frame strips at up to 30 fps):
| Reel | Topic | Length | Hard cuts | Median shot |
|---|---|---|---|---|
| R1 | snakebite and antivenom | 127.4 s | 27 | 3.5 s |
| R2 | tetanus ("rusty nail?") | 129.9 s | 26 | 4.3 s |
| R3 | alcohol and the body | 161.0 s | 39 | 3.5 s |
| R4 | sweaty palms | 91.6 s | 22 | 2.9 s |

Full numbers and a beat list per reel: `references/measurements.md`. Reference videos are study only: never reuse their frames, props or wording.

**What it is not.** The owner's brief asked about Rubber Hose. These four reels contain **no Rubber Hose and no cartoon characters**: no faces, no squash-and-stretch limbs, no walk cycles. For Rubber Hose use `.claude/skills/wan3-animation-styles/styles/2-rubber-hose.md`.

## 1. The style in one paragraph
A museum display filmed on a printed notebook page. Each sentence of the script gets **one physical object** that shows the idea: a liver model on a brass stand, a globe, a wall clock, a pair of slippers, a hand. Objects look semi-real (painted or 3D-render look), stand a little off a **one-colour paper wall**, and cast a soft shadow. People appear only as **hands, palms, feet, legs and backs**. Numbers arrive on split-flap counters with a pinned citation. To explain a mechanism, the camera **dives into the object** and lands in a stylised micro world. Everything moves smoothly on every frame, but the camera is mostly locked.

## 2. The frame recipe (bottom to top)
1. **Paper wall** `DIO.stage()`: one saturated colour, bright centre, near-black corners [measured: mustard centre about #e0a830, corner #2f1d07].
   - One wall colour per scene; the colour carries the mood:
     | Wall | Used for | Hex |
     |---|---|---|
     | mustard | neutral fact stage, the default | #c9942c [measured near centre #bc8c2d] |
     | dark green | organs, lab, "the fix" | #0d3c29 [measured] |
     | maroon / magenta-black | damage, blood, danger | #59172d, #500f1b [measured] |
     | teal curtain | specimen close-ups | about #1f6b62 [seen] |
     | deep blue | night, sleep, hospital | about #14306b [seen] |
     | charcoal, beige | R4's calmer palette | #281f16, #bfa57f [measured] |
2. **Scene plate** (only for scenic shots): paddy field, village door, stable, ward, bar shelf. For a close-up, reuse the previous scene's plate **heavily blurred** [seen].
3. **Props**: cut-outs with a contact shadow `DIO.withShadow()` (down-right, blur about 30 px, 45 % black) [choice, matched by eye].
4. **Graphics**: counter, citation paper, highlighter or red pencil, labels on brass plates.
5. **Light**: a slow diagonal shade crossing the wall `DIO.lightSweep()`, glows on active parts.
6. **Headline**, top-left, two lines: line 1 small white condensed caps, line 2 bigger in one accent colour with a same-colour glow [seen].
   - Accent colours [measured]: orange #ff9b16, red #c6101d, yellow #fec742, purple #986ef9, lime #c5f328, pink #ea2479, R4 red-orange #f15834.
   - The font looks like Anton (not confirmed). Left edge at 9 % of the width; baselines at about 18 % and 26 % of the height.
   - **For the owner's own videos, use his approved lockup instead** (`05-clients/move-with-raghu/PROFILE.md`).
7. **Notebook-page overlay** `DIO.paperOverlay()`, on every frame, never animated [measured]:
   - a vertical fold crease at 63.2 % of the width (a lighter line with a dark side);
   - punch holes at 3.9 % of the width, every 11.5 % of the height, starting at 15.6 %;
   - faint ruled lines;
   - no moving grain (a static corner changes by under 0.5 levels per frame).

## 3. Props: where the pictures come from
The motion is built in code. The props are still images; this is the part code cannot fake.
- **Route A, generated stills** (Higgsfield or any image model). One prop per image, plain backdrop, then cut out. Prompt formula [choice, not yet tested]:
  > `<object>, museum anatomical model, matte hand-painted resin, fine print halftone texture, on a turned brass stand with a round wooden base, soft studio key light from upper left, plain flat <wall colour> paper backdrop, centred, full object in frame, no text, no hands`
  - For body parts: `a brown-skinned adult <hand / forearm / lower leg and foot>, <pose>, photoreal, soft studio light, plain backdrop, cropped at the wrist / knee, no face`.
  - For a state change, generate the **same object in each state from the same seed and angle** (healthy, fatty, scarred), so they can be dissolved.
- **Route B, public-domain sources**: NASA, Wikimedia Commons, Smithsonian Open Access, old anatomical plates. Check each licence, cut out, then unify with one warm grade and a light halftone.
- **Route C, drawn in code** (SVG or Canvas): cross-sections, vessels, cells, molecules, clocks, counters, papers, the globe (d3-geo orthographic). These are flat with outlines and soft gradients in the references too [seen].
- Never show a face. If a person is needed, use a hand, a back or a silhouette [seen in all four reels].

## 4. Camera and shot grammar [measured]
- **60-75 % of shots are locked** (zoom within ±0.6 % per second). Median drift 3-5 px per second.
- When the camera moves it is a **slow push-in of 1-6 % per second**, or a push that follows an action (x2.2 over 20 frames after the snake strikes).
- Shot length: median 2.9-4.3 s; 10 % of shots are under 1.5-2.4 s; 10 % run over 7 s.
- **Only 11-15 % of frames are fully still** (R4: 36 %). The life comes from the props, not the camera.
- Motion runs **on 1s** (a new picture every frame at 30 fps). Nothing is stepped like stop-motion.
- A hard cut is a plain cut: no flash, no blur. The headline is removed on the cut; line 1 fades back 3-10 frames later.
- **Arrive on the cut**: the new prop is still sliding in for the first 6-10 frames `DIO.arrive()`.
- **Hero-prop match cut**: the same prop keeps its position and pose while the world behind it changes (a hand with a glass across three parties), or the same object is cut from wide to macro (x2.5).

## 5. The 16 metaphor devices (what to show for a sentence)
Each row: what the sentence says, what the picture does, how to build it, the measured timing.

| # | Device | Use it when the line says | Build | Timing |
|---|---|---|---|---|
| 1 | **Model on a stand** | "this organ / this thing" | cut-out + `withShadow`, `arrive`, slow push | arrive 0.4 s with overshoot |
| 2 | **Counting crowd** | "58,000 every year", any big count | `flapCounter` drives `crowd`; tilt 0 → 1 while it counts | 0 → target in 1.8 s; 19 % at 0.3 s, 88 % at 0.9 s |
| 3 | **Pinned citation** | a number with a source | paper drops top-right with a tilt, pink highlighter slides in and wipes one line | paper at +0.4 s; highlight wipe 0.4 s |
| 4 | **Circle the few** | "only 60 of 300" | chart of items, `drawOnCircle` with a red pencil at the tip, the rest fade to 30 % | 3 frames a circle, one every 9 frames |
| 5 | **Isolate one from many** | "1 in 20" | a crowd rises, then all but one sink and dim; `spotlight` | rise 0.8 s staggered |
| 6 | **Anatomy twin** | "muscles lock", cause inside the body | the real limb on the right, a skinned copy slides in beside it; glow runs on the twin while the real one moves | twin in 6 frames + 6 to settle; fist in 12 frames |
| 7 | **Scanner band** | "when it gets in" | `scannerReveal`: a ribbed band slides along the limb, inside view behind it | 15 frames, ease in-out |
| 8 | **State change on one model** | healthy → damaged → healed | `dissolve` with `noiseMap` between same-pose images; blotches, not a flat fade | 0.5 s each way |
| 9 | **Region flood** | "it affects these abilities" | tint one mask per region, bottom to top, then grey patches grow from seeds | 2-3 frames a region, 3-4 frames apart |
| 10 | **Before ghost** | "smaller brain" | shrink the object inside a red outline of its old size; tint wipes up first | tint wipe 0.6 s |
| 11 | **Machine metaphor** | a body system switching off | cabinet with wheel valves over brass label plates (NECK, BACK…), lamps, cables; blobs ride cables and park one by one | one every 0.3 s |
| 12 | **Pulses on a path** | "nerves overactive", signals | `pulses` + `rampTimes`: the rate ramp is the message; each arrival triggers the next thing | from 1 per second to 5 per second |
| 13 | **Clock loses slices** | "hours lost" | hands spin with a smear; dark wedges open; paper wedges of the face fly off and fall | about 4.5 s |
| 14 | **Time-lapse room** | "all the time", "over days" | locked room; clock hands step, window sky changes, `dayGrade` cycles | day → sunset → night → day in 4.4 s |
| 15 | **Shed the surface** | "rust is not guilty", remove a layer | `shed` flakes along the object's axis, clean surface masked in behind the front, then a 4-point glint | front 1.2 s; flake life 0.8 s; glint 0.3 s |
| 16 | **Real → diagram → dots** | from the body to its hidden structure | a 4-frame push with blur hides a swap to a flat diagram; the fill erodes into stipple | swap 4 frames; erode 0.7 s |

Also seen, built from the same parts:
- a **thermal-camera view** (false colour, crosshair, temperature read-out);
- a **cross-section with follow-the-pipe** (the world scrolls for 18 frames while a white highlight runs along the duct);
- a **light box with films** that shuffle every 0.2 s to say "many scans";
- a **garland on a rope** `DIO.rope()` between two hand cut-outs;
- a **print left behind** (a hand presses the wall and leaves a darker print; a bigger hand leaves a bigger one).

## 6. Transitions (9 kinds) [measured]
| Transition | When | How | Length |
|---|---|---|---|
| Plain hard cut | most scene changes | cut; headline off on the cut; prop arrives after | 0 |
| Hero-prop match cut | same idea in a new place | keep the prop's position, pose and size; change world and light | 0 |
| **Dive** `DIO.dive()` | going inside something | out x1 → x3.5 accelerating (4 frames), bloom or a tunnel of the material's own particles (4), in x2.2 → x1 decelerating (3-4) | 11 frames, 0.37 s |
| Dive chain | several scales in a row | 2-3 dives back to back, each into the detail the last one ended on | 1.1 s for three levels |
| Zoom then cut on motion | a quick step inside | 2-frame anticipation (slight shrink), 10-frame exponential scale-up, cut at peak speed; headline stays identical across the cut | 0.4 s |
| **Ring tunnel** `DIO.ringTunnel()` | travelling deep through layers | a pattern on the surface (fingerprint ridges) matches the rings; steady endless zoom, layer colours change | about 2 s |
| Cut-away window + pattern iris | from a body to its blood | a rectangle window shows the inside; push in 0.5 s; a honeycomb line pattern scales x8 in 3 frames | 0.7 s |
| **Torn-page wipe** `DIO.tornWipe()` | sibling examples in a list | the next page slides in from the right behind a ragged pale edge with a shadow | 3-4 frames, 0.13 s |
| Bloom and settle | the opening, a time jump | exposure blooms to cream in 4 frames while pushing in; the new scene settles with a decelerating parallax pan | 0.2 s + 0.4 s |

## 7. Timing rules to copy
- **Fast in, soft landing**: entrances take 6-8 frames with ease-out, or 6 + 6 with a small overshoot. Exits are quicker (about 0.3 s).
- **Stagger, never all at once**: items in a set arrive 3-9 frames apart.
- **One new thing per beat**: a scene adds its parts in order (prop, then headline line 1, then line 2, then counter, then citation, then highlight).
- **Cause, then effect**: a glow travels first, the object reacts after (pulse → duct highlight → droplet).
- **The counter curve**: `p => 1 - exp(-7.6 p²)`; it starts slow, races, then crawls to the final number.
- **Hold the result** at least 0.6 s before the next cut.

## 8. Story shape of a reel [seen in all four]
1. **0-5 s, an everyday scene with a question.** No title card. (A foot in a paddy field and a snake; a rusty nail; a glass at three kinds of party; a palm.)
2. **The myth or the common belief**, shown with its real props.
3. **The scale**: one number on a counter, with a citation.
4. **The mechanism**: dive inside; 3-6 micro scenes, one per sentence.
5. **The effect on the body**: models and state changes, worst last.
6. **The fix or the truth**, on a calmer wall colour.
7. **Call-back**: the opening props return, now with the new meaning, and a question to the viewer.

## 9. Build workflow in code
1. Write the script, then one row per sentence: sentence, device from section 5, prop list, wall colour, transition in.
2. Make or collect the props (section 3). Same light direction for all (upper left).
3. Build on the browser compositor used for the owner's reels (`05-clients/move-with-raghu/worked-example-how-rare-you-are/hc/`): one `renderAt(t)` function, Playwright frames, ffmpeg encode.
   - Load `tools/diorama.js`; draw each scene as `stage → plate → props → graphics → light → headline → paperOverlay`.
   - `tools/demo.html` shows every helper on one sheet; `node tools/render_demo.js out.png` re-checks the library after any change.
4. Stills first: one frame per scene on a numbered sheet, then the owner's approval, then the full render (CLAUDE.md Rule 0).
5. Sound was not studied here (the owner asked for animation only). Use `03-sound-type-assets/` and his client rules.

## 10. Using it in the owner's own videos
This style is faceless. His rules say "his face first", "fewer data-heavy cards", no BGM, no grade, text never on his face.
- **Default**: use P22 for the **science inserts** between his face shots, as in "How rare you are", and keep his lockup typography.
- A fully faceless P22 video is a different format from his usual one. If he asks for it, say so and let him choose (CLAUDE.md Rule 1.2).
- Only verified numbers go on a counter, each with its source.
- **The owner's window rule (2026-11-30, after the Sun video):** the animation plays INSIDE his raw-video window (the 1080x1348 picture at y 286, the same box his face uses), never full screen and never across the window's borders. Clip every layer to the window (`clip-path: inset(286px 0 286px 0)`) and put the cut punch (scale 1.07 to 1, blur 12 to 0 over 0.14 s) on an inner wrapper so nothing pokes out. He wants more animation than the Sun video had, balanced with his face (video 5: 23 s of animation, 16.7 s of face).
- **Captions inside the animation** sit below the chin line his face uses (y 1515 for animation lockups, 1600 floor), one yellow accent word per lockup on the key nouns only.
- **3D where it fits:** a per-pixel orthographic globe (equirect day map lit from one direction, city-lights map on the night side, ocean specular, rim and atmosphere glow) carries travel and place lines; pins, a dashed great-circle route and a plane cut-out ride on it. It reads as premium in the first 2 s.
- **A prop can change what it is on the word:** in video 5 the park bench tipped into a seesaw (rotation about the pivot; the riders live in the pivot's space). Keep the object, change its role, and hide what the cut-outs lack (missing shoes) behind low scenery.
- **A real clip can sit inside a diorama scene:** 2-4 s, muted, framed by the window, then frozen with a push and a flash, and closed by curtains on the overlay.

## 11. Check before delivery
- [ ] One object per sentence; no scene with two ideas.
- [ ] No face anywhere; hands and backs only.
- [ ] Every prop has a contact shadow and the same light direction.
- [ ] The notebook overlay is on every frame and does not move.
- [ ] No fully still stretch longer than 1 s (something drifts, sweeps or pulses).
- [ ] Every number has a counter and a citation.
- [ ] Transitions: dives only when going inside; torn wipes only between siblings.
- [ ] The ending returns to the opening props.

## 12. Limits and honesty
- Learned from four reels of one creator; picture only. Their tools are unknown. The fluid organic motion (garland, cloth, fingers curling, the snake) looks like image-to-video generation or hand-keyed puppets [inferred, not confirmed].
- `tools/diorama.js` was render-tested with placeholder shapes; the delivered Sun video and video 5 used their own copies of its moves (stage, prop shadows, torn wipe, light sweep, paper overlay).
- The still-image prompt formula is untested.
- Finger curls, cloth and animal motion are not covered by the library: plan them as pose swaps hidden by a 1-2 frame smear, or as generated clips.
