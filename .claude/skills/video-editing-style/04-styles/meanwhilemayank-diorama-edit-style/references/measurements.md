# P22 measurements: four @meanwhilemayank reels (studied 2026-11-29)

Picture only; the owner asked to ignore voice, captions and subtitles. No frames from the reels are stored here (study only, and the repo holds no media). `demo_sheet.jpg` in this folder is our own render of `tools/diorama.js`.

## How it was measured
- **Cuts and held frames:** every frame scaled to 90x160; mean absolute difference to the previous frame. A hard cut is a jump over 28; a held frame is a difference under 0.35.
- **Camera:** ORB features + RANSAC similarity transform between frames 0.5 s apart, per shot; the dominant (background) motion gives zoom % per second and pan px per second (of a 720 px width).
- **Timing of moves:** frame strips at 30, 15 or 10 fps, read by eye. Times below are seconds in the reel.
- **Colours:** median of a 24 px patch on the wall; headline accents from the 200 most saturated pixels of line 2.

## Numbers per reel
| | R1 snakebite | R2 tetanus | R3 alcohol | R4 sweaty palms |
|---|---|---|---|---|
| Length | 127.4 s | 129.9 s | 161.0 s | 91.6 s |
| Hard cuts | 27 | 26 | 39 | 22 |
| Shot length: median (10 % / 90 %) | 3.5 s (1.5 / 7.7) | 4.3 s (2.4 / 7.7) | 3.5 s (2.0 / 6.9) | 2.9 s (1.7 / 7.8) |
| Fully still frames | 11.4 % | 13.0 % | 14.5 % | 35.9 % |
| Locked shots (zoom within ±0.6 %/s) | 16 of 27 | 20 of 26 | 24 of 39 | 17 of 23 |
| Push-in shots / pull-out shots | 9 / 2 | 5 / 1 | 12 / 3 | 4 / 2 |
| Zoom, 90th percentile | 2.0 %/s | 1.4 %/s | 2.7 %/s | 0.8 %/s |
| Pan, median (90th percentile) | 5 (21) px/s | 4 (10) px/s | 3 (10) px/s | 3 (7) px/s |
| Fast moves with no hard cut (4+ frames) | 30 | 32 | 30 | 5 |

Largest camera moves: R2 at 91.5 s pull-out 13.6 %/s; R2 at 121.2 s push-in 16 %/s; R4 at 80.6 s pull-out 6.3 %/s; R3 at 149.2 s push-in 6.1 %/s.

## Beat lists (time, then what is on screen)
### R1 snakebite
- 0-3.8: a foot in paddy water at night, a snake nears. Bloom to a hut: hands wave a neem bundle over the foot.
- 3.8-11.6: the foot walks away; the ritual again; close on an ankle with two glowing marks.
- 11.6-19.8: globe on a brass stand; pins scatter; India floods red.
- 19.8-22.7: slippers counting crowd, counter to 58,000, citation and highlighter.
- 22.7-28.9: pinned snake charts, push in, a red pencil circles the venomous ones.
- 28.9-33.2: legs in the field, a bite.
- 33.2-46.9, one take: snake head cut-away with its venom sac on a teal curtain → the leg and snake → dry bite marks → back to the field at dusk.
- 46.9-53.9: lantern; ritual; a marigold garland held between two hands over the neem pot and a fang with a venom drop on a stand.
- 53.9-60.9: leg with the scanner band and venom glow; neem, rope, blade and mouth each enter, act and leave as wrong fixes.
- 60.9-65.9: the clock loses slices above a taped photo.
- 65.9-72.6: venom climbs the leg; a cobra rises; dive chain to a nerve ending.
- 72.6-82.0: synapse as keys and locks; eye model with a drooping lid; lungs model; viper; blood cells and a failing clot.
- 82.0-96.0: krait: a night room from above, a light beam from the window, sleepers under quilts, a snake along the beam, a bitten hand.
- 96.0-102.1: clock on blue with slanted light bars; antivenom vial, WHO slip, highlighter.
- 102.1-112.4: a horse in a stable, a syringe, calendar pages; a cut-away window on the neck; dive to antibodies.
- 112.4-117.8: blood bottle, tube, vial fills.
- 117.8-127.4: the ritual props return; the garland now hangs on the venom stand; the chart with circles; push in on one snake.

### R2 tetanus
- 0-9.2: a rusty nail in a plank before a blurred village door; a pricked finger; rust sheds off the nail.
- 9.2-16.4: open hand, anatomy twin, fist.
- 16.4-25.4: soil pile → dive → a purple rod bacterium among soil grains; it grows a round spore; a matchstick for the shape.
- 25.4-36.9: the spore in armour; soil cross-section with weather passing above; a pot of boiling water; oxygen bubbles kill the rod on mustard.
- 36.9-46.5: nail in a finger → ring tunnel; a nail on cracked earth, rain, a puddle, rust forms.
- 46.5-61.4: nail on a ledge; a hand with a sickle cut; inside the wound the spore cracks, rods multiply, a lime toxin crystal forms.
- 61.4-67.6: precision scale with a 7-segment display counting down; CDC slip and highlighter; the cube breaks into specks.
- 67.6-79.3: toxin up a nerve; a back with the spine lit; spinal cord section; the valve cabinet; ropes that only pull.
- 79.3-96.5: skull with jaw muscle; abdomen muscle slab; a back turning stone grey with glowing cracks; a vertebra; capsules bouncing off a nerve.
- 96.5-104.9: gloved hands on an IV line; bed and monitor; a ward of beds receding.
- 104.9-121.2: photo album with one empty polaroid; antibodies; vaccine vial and syringe; the toxin turns grey; antibodies lock on.
- 121.2-129.9: the village door, push to the nail; soil glows purple; nail head in soil on mustard.

### R3 alcohol
- 0-7.1: a hand with a glass at a wedding, alone on a roof, in a club (hero-prop match cuts).
- 7.1-22.6: bottle and glass on mustard; glass on a bar; inside the liquid; stomach and gut models glow as it passes; a "6:00" flap clock.
- 22.6-46.4: vessel; brain turns yellow as it arrives; molecule beside a red cell; blood-brain barrier; neurons with docking molecules, dimming, then glow bursts.
- 46.4-66.9: brain model, front region lights; a party from behind; a hand grabs car keys; cerebellum lights lime; a tilting corridor; hippocampus sections turn grey; a phone in bed with photos swiped to black.
- 66.9-85.7: liver on a stand; cell model → molecule changes colour; DNA helix breaks; liver with a clock and a row of glasses; coffee and cold water pushed away; liver before a giant clock face.
- 85.7-99.0: liver state changes (fatty, healed, scarred, cirrhosis).
- 99.0-111.9: WHO slip; organ cut-outs numbered 1-7 by a red pencil; MRI light box with a counter to 36,000; brain region flood.
- 111.9-129.6: three folded notes; a bonfire with two people from behind; thermometer; thermal view.
- 129.6-149.2: heart model on a rod; a dashed shield over glasses; a pressure gauge; bar shelf with a cheap bottle and a boxed bottle, price tags crossed out.
- 149.2-161.0: a printed WHO page with a red underline; the first drop pours; the three party scenes return; ink spreads in the glass.

### R4 sweaty palms
- 0-5.5: hand, real → diagram → dots; a wet palm.
- 5.5-15.5: a hand writing, the ink smudges; a phone slipping; hands wiped on jeans; fingertip macro with beads on the ridges.
- 15.5-26.6: a man from behind under an umbrella; thermal view; an AC remote at 18 °C.
- 26.6-35.3: two palms; exam, interview handshake, first meeting with chai (torn-page wipes).
- 35.3-43.4: a silhouette hand filled with dots, a flap fraction "1/4"; hand and foot dot maps.
- 43.4-60.9: skin cross-section, duct to gland, nerve pulses; the time-lapse room.
- 60.9-75.1: two hands over funnels and beakers, flap "8 ×"; a chai glass leaving wet rings; a dry hand asleep in moonlight.
- 75.1-87.4: handprints on a height chart; hands of two generations stacked; a survey clipboard; raised hands "1 in 20".
- 87.4-91.6: two palms; a phone with a comments screen.

## Working notes from the frame study (kept as written during the analysis)
### Overview
- NOT rubber hose. Style = textured paper-collage "museum diorama" explainer, 2.5D. No cartoon characters, no faces: people are hands, palms, feet, legs, backs, silhouettes from behind.
- Hero props: anatomical models on brass stands (eye, lungs, liver, heart on a rod, skull, vertebra, brain), globe on brass stand, wall clocks, split-flap counters (58,000 / 36,000 / 6:00 / 1 in 20 / 1/4 / 8x), pinned paper citations (WHO, CDC) with pink highlighter or red pencil circle, pinned charts (snake grid), polaroids in an album, beakers, weighing scale with 7-seg display, thermometer, phone UI mock.
- Worlds: (a) flat colour "paper wall" stage with radial vignette (mustard default; teal curtain; maroon; deep blue; dark green; grey-black in r4), (b) scenic diorama (paddy field at night/dusk, village door, stable, hospital ward, bar shelf, bonfire), (c) cross-section (skin layers, soil layers, vessel, leg x-ray), (d) micro world (bacterium, spores, neurons, blood cells, molecules), (e) thermal-camera view with crosshair + temperature.
- Global overlay on EVERY frame: vertical fold crease at ~63 % width + left-edge punch dots (paper print feel). Confirm in close-up.
- Headline lockup top-left (x~8 %, y~18-23 %): line 1 small white condensed caps, line 2 bigger in the scene accent colour with glow. (Owner said ignore captions; note only as a layout constant.)
- Signature: hero object persists while the world changes (hand+glass over 3 backgrounds in r3 0-7 s; leg over curtain -> field in r1 33-46 s with no hard cut).
- Counting visuals: slippers multiplying for deaths, hands raised for "1 in 20", glasses lined up per hour, beakers normal vs severe, bottles cheap vs expensive with price tags.
- State-change on one object: liver healthy -> fatty -> scarred -> cirrhosis; brain regions light up/grey out; hand skin -> muscle arm; nail rusty -> clean; MRI normal vs shrunk.

### Camera (ORB + RANSAC similarity per shot, 0.5 s steps)
- Locked shots: r1 16/27, r2 20/26, r3 24/39, r4 17/23 (zoom within +-0.6 %/s). Median zoom 0.1-0.2 %/s, median pan 3-5 px/s (of 720).
- Push-ins when used: 1-6 %/s (r1 p90 2.0, r3 p90 2.7). Rare big moves: r2 91.5 pull-out -13.6 %/s, r2 121.2 push +16 %/s, r4 80.6 pull-out -6.3 %/s.
- So the "always moving" feel is NOT camera; it is element animation + flickering paper/grain overlay.

### Full-size frame look
- Overlay = notebook page: punch holes at x~28/720, every ~147 px (y 200, 345, 492, 640, 786, 932, 1080); vertical fold crease at x~453/720 (63 %); faint ruled lines; strong radial vignette (bright centre, dark corners).
- Props: semi-real painted / 3D-render look with print halftone, soft specular, blurred contact shadow down-right on the wall. Cross-sections are flatter vector-style with outlines + soft gradients.
- Headline: Anton-like condensed caps, left x~65/720, line 1 white cap height ~55 px, line 2 accent colour cap height ~85 px with same-colour glow.

### Transitions studied frame by frame (30 fps)
- T1 r1 2.40-3.93 "bloom + settle": old scene pushes in while exposure blooms to cream in 4 frames (2.60-2.73), new scene is already there under the bloom and SETTLES with a decelerating parallax pan for ~0.4 s (lantern, hand, bg move different amounts). Then a plain hard cut at 3.80; headline line 1 fades in 2-3 frames after the cut.
- T2 r1 70.4-72.0 "dive chain": cobra -> whip push to the leg (4 frames, motion blur) -> through the bite hole into red (2 frames) -> nerve fibre scene keeps pushing in until a blur/bloom at 71.40 -> synapse scene; new elements (vesicle bubbles) scale in with overshoot over 4-5 frames. Three scale levels in 1.1 s. Headline line 1 appears at 70.93 (fade 3 frames), line 2 at 71.13-71.27.
- T3 r1 109.5-111.9 "cut-away window + pattern iris": a rectangle window on the horse's neck shows the vessel; camera pushes in 0.5 s (ease-in), a honeycomb line pattern scales x8 in 3 frames as the iris, lands inside a vessel tunnel (concentric rings); red cells fly at camera; antibodies pop out of the B cell one after another (every 2-3 frames) and stream to the target.
- T4 r2 16.6-17.4 "exponential dive, 11 frames": 4 frames scale 1 -> 1.15 -> 1.8 -> 3.5 (accelerating), 4 frames spiral / Droste tunnel made of the material's own particles, 3-4 frames blobs fly past and decelerate. Headline fades in over 3 frames after landing.
- T5 r2 38.8-41.2 "ring tunnel": fingerprint ridges match concentric tissue rings; ~9 frame push into the wound, then a steady 2 s infinite zoom through nested wavy rings (skin pink -> fat yellow -> muscle red), bubbles get fewer and bigger; headline text swaps mid-move.
- T6 r3 69.3-70.1 "zoom then cut on motion": 2-frame anticipation (object shrinks slightly), 10-frame exponential scale-up, hard cut at peak speed to the inside view (blurred organelles behind a sharp molecule). Headline stays pixel-identical across the cut = continuity anchor.
- T7 r3 1.0-1.8 hand puppet "cheers": rigid hand+glass cut-out swings on an arc for ~15 frames (ease in-out, on 1s), then a POSE SWAP to a tilted-glass image hidden by 1-2 smeared frames. Background stays put.
- T8 r4 29.7-31.5 "torn page wipe": new scene slides in from the right behind a ragged torn vertical edge (white edge + soft shadow) in 3-4 frames, ease-out. Old headline fades out over 4 frames before, new line 1 arrives with the page, line 2 fades in ~4 frames later. Used between sibling examples (exam / interview / first meeting).
- T9 r4 45.4-46.2 "follow the pipe": the whole cross-section scrolls (camera tilts down the sweat duct) for ~18 frames ease in-out; headline scrolls away with the world; a white highlight segment travels along the duct (dash-offset pulse); ends with a 1-frame punch-in cut.

### Object animation, reel 1 (frame strips)
- Everything animates on 1s (30 distinct frames per second), smooth eases; nothing is stop-motion stepped. Organic motion (garland, hands, cloth, snake) is fluid enough to be AI image-to-video or hand-keyed puppets; graphics (counters, circles, highlights, headline) are motion-design layers on top.
- O1 globe 12.5-19.4: enters big, pulls back while rotating; headline line 1 fades in (blur to sharp), line 2 0.6 s later. Red pin dots pop in a scatter over ~1.8 s (15.4-17.2). Then globe scales 1.0 -> 1.3 and rotates to centre India in 1 s; India floods red + dense dots (0.4 s). A soft diagonal light/shadow sweep crosses the wall during the hold.
- O2 "counting crowd" 20.0-22.4: top-down, ONE pair of slippers. Split-flap counter fades in (2 frames) and runs 0 -> 58,000 in 1.8 s with strong ease-out (11k @0.3 s, 27k @0.5, 41k @0.7, 51k @0.9, 57k @1.2, 58k @1.8); right-hand digits blur. While it counts, pairs pop in at random spots and the camera tilts from top-down to perspective and pulls back until hundreds of pairs recede to a lit doorway. Light shifts noon orange -> dusk purple. Citation note drops in top-right at +0.4 s (rotation overshoot); pink highlighter slides in from the right at +1.5 s and wipes a highlight bar left to right in 0.4 s.
- O3 "circle the few" 26.2-28.6: wall of 6 pinned charts -> push-in to one (0.4 s). Red pencil enters from the right; each hand-drawn circle draws on in ~3 frames with the tip leading; one circle every ~9 frames (0.3 s), 8 circles. Un-circled items fade to pale ghosts as it goes.
- O4 snake strike 37.3-38.9: snake = head (upper) + jaw (lower) + neck curve, with a cut-away showing the yellow venom sac. After the bite the camera pushes in x2.2 over ~20 frames ease in-out, following the head as it retracts.
- O5 "scanner band" 54.0-56.3: a white ribbed ring slides up the leg ankle -> knee in 15 frames (ease in-out); behind it the skin is replaced by the inside view (muscle red, white vessel lines) = moving mask with a physical leading edge. Then a yellow starburst scales in at the bite (rays flicker) and glow streaks climb the vessels.
- O6 "clock loses slices" 61.2-65.8: hands spin fast with a smear (time-lapse), then dark pie wedges open behind the hour hand while cream paper wedges (pieces of the clock face) fly off, tumble and fall with gravity. Pinned polaroid below sways a little.
- O7 garland 48.2-50.5: two hand cut-outs from the bottom corners hold a marigold garland that hangs as a rope curve and swings as the hands move alternately; after a hard cut the hands toss it, it lands in an S, jiggles for ~0.3 s; hands leave frame in 0.3 s.

### Object animation, reels 2-3
- O8 "anatomy twin" r2 11.5-16.1: real hand idles on the mustard wall; a skinned muscle-arm of the same pose slides up from bottom-left in 6 frames, overshoots a little, settles in 6 more. Fingers curl to a fist in ~12 frames while yellow streaks run along the twin's tendons (cause shown on the twin, effect on the real limb). Then a 1 s push-in x1.35 on the fist; the twin slides off left.
- O9 "shed the surface" r2 5.3-7.6: rust breaks off a diagonal nail from the top down; the front travels the length in ~1.2 s; under it clean steel is revealed (mask along the axis); each flake drifts sideways, falls, spins, fades (~0.8 s life); a 4-point white glint then runs down the clean metal in 0.3 s. Backdrop = the previous scene blurred heavily (depth-of-field plate).
- O10 "machine metaphor" r2 72.2-79.1: torn-paper hole opens onto a green cabinet with 5 wheel valves over brass label plates NECK / BACK / BELLY / ARM / LEG, lamps, red + blue cables. Toxin blobs ride the cables and park one by one (every ~0.3 s); lamps go out in the same order. Then a 0.4 s zoom through the cabinet window into a second world (red ropes pulling the wheels over a dusk horizon).
- O12 "state change on one model" r3 86-98: liver on a stand; "90%" pops in beside it; healthy -> fatty by a blotchy noise-threshold dissolve (not a flat crossfade), a hand with a glass visits and leaves, it dissolves back to healthy. Then macro close-up on a dark magenta stage: smooth -> white scar web grows -> nodular, while the camera pulls back to the whole model.
- O13 "light box + counter" r3 102.8-107.4: two films clipped on a light box; split-flap counter 0 -> 36,000 in ~0.8 s; meanwhile films shuffle (a new film slides over every ~0.2 s) to say "many scans", settling on two matching ones. Right film: yellow tint wipes up from the bottom in 0.6 s; then the brain shrinks inside a red outline of its old size (ghost outline = before).
- O14 "region flood" r3 109-112: brain model; colour bands flood region by region bottom to top (each 2-3 frames, 3-4 frames apart) with a glow rim; then grey dead patches grow from seed points with ragged edges (~0.4 s each, staggered).

### Object animation, reel 4 (calmer, 36 % held frames, greys + beige + one red-orange accent)
- O15 "real -> diagram -> dots" r4 0.2-2.7: photo-real back of a hand; a 4-frame push + blur hides a swap to a flat grey diagram hand with joint lines; speckles appear inside; then the fill erodes into a stipple of dots over ~0.7 s (edge first). Hard cut to a real wet palm on teal.
- O17 "pulses on a path" r4 49.5-55.3: skin cross-section, 3 glands on one yellow nerve. Glowing dots run along the nerve; first one per ~1 s, later 4-5 at once (the frequency ramp IS the message "overactive"). Each arrival sends a white highlight up the duct and swells a blue droplet at the pore = chain reaction.
- O18 "time-lapse room" r4 56.0-60.6: hand hangs off a table, drops fall every ~0.4 s into a puddle. Clock hands step round; window sky + whole-frame grade cycle day cream -> sunset orange (2 s) -> night blue-grey with a moon (3 s) -> day (4.4 s). The hand never moves: the constant object proves "all the time".
- O19 "isolate one from many" r4 82.9-87.3: hands rise from the bottom as a crowd (staggered, 0.8 s) while a 2-digit flap counter runs to 20; then all but ONE hand sink and dim to silhouettes, a spotlight stays on the one; the counter row becomes "1 IN 20" + "PEOPLE" in the accent.
- O20 "print left behind" r4 75.1-77.6: a child's hand slides up beside a height ruler on the right edge, presses, withdraws and leaves a darker handprint; a bigger hand comes higher, leaves a bigger print. Arrivals take 6-8 frames, ease-out.

### Hard cuts (r3, 12 checked)
- Plain cuts: no flash, no blur on the cut itself. The headline is removed ON the cut and line 1 fades back in 3-10 frames later.
- Hero-prop match cuts: hand + glass keeps position and pose across 2 cuts while the world and the light on it change; object wide -> same object macro (liver, x2.5 axial cut-in).
- "Arrive on the cut": the new prop is still sliding / scaling in during the first 6-10 frames after the cut (liver slides in from the right, paper drops from the top with a tilt, blurred foreground blob enters).

### Grain test
- Static overlay: corner patch changes only 0.03-0.5 levels per frame = codec noise. No animated grain. Crease at x = 455/720 (63.2 %), a lighter line (+6 to +20 levels) with a dark side.
- "Always moving" = element animation, slow drifts and light sweeps; median frame diff 1.1-1.5 (r4 0.57).
