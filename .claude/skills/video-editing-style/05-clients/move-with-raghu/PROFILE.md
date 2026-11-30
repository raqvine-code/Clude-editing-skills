# Client profile: Move with Raghu (the owner's YouTube channel)

STATUS: stub. The format below is known; everything under "To fill" is empty. Fill it from the channel's best-performing videos, then delete this line.

## Known
- Channel: about 10K subscribers.
- Content: MrBeast-style challenge, entertainment and comedy.

## Gap in this brain
No style here is measured for challenge or comedy pacing. Every measured style is a talking-head, explainer or motivational form.
- Closest written guidance: `04-styles/top-editor-styles/GUIDE.md` (MrBeast section, from general knowledge, not measured) and `04-styles/video-styles-atlas/GUIDE.md` section 2 (vlog / lifestyle).
- Fix: run `06-tools/watch/GUIDE.md` on 3-5 of the channel's best videos and 3-5 reference challenge videos, then save the result as a new style folder named `move-with-raghu-edit-style` inside `04-styles` (it does not exist yet): cut rate, retention beats, caption look, sound, thumbnail pairing.

## Owner's rules (2026-11-28, his own videos)
- **Never put text on his face.** His words: "the font on my face. I don't like that, so don't repeat again."
  - Every phrase starts at least 46 px below the lowest point his chin reaches during that phrase, punch-ins included.
  - The compositor computes this from the face track (`camAt().chin`). `overlap_check.js` must report 0 overlaps before any render.
  - Pull captions down onto the chest; keep them a little small rather than big.
- **Typography he approved** (after his "Uncertainty is / The only universal / truth" reference):
  - phrase lockups of Montserrat Bold (the key word) and Montserrat Regular (small words), with one Great Vibes script word and one Cormorant Garamond Italic accent;
  - **two lines at most per phrase** (his words: "3 lines ... look like more fonts, it look like disturbing ... add only 2 lines rather than 3 lines"). A phrase that needs more is split into two short phrases, so no word is lost;
  - tight, staggered lines; words appear as spoken; the last word gets at least 0.1 s on screen before the phrase fades;
  - no extra text element that repeats what he is saying (the "coming to that…" chip was replaced by a plain straight progress line);
  - yellow on at most a few words.
- **From his GTA 6 notes:**
  - his face first;
  - no small pinned top sentences;
  - no handwritten doodles;
  - no clock icons;
  - straight strike lines;
  - fewer data-heavy cards.
- **Channels:** Raqvine (facts, about 27K), Move with raghu (challenge and entertainment, about 10K), Instagram move with raghu (about 10K), as of Nov 2026.
- **Token budget (2026-11-29).** The "How rare you are" reel filled about 90% of his 5-hour session bar and up to 25% of his weekly All-models bar (up to 32% of the Fable bar). His words: "the video is good, but next time not will take that so much tokens because it will ruin my tokens."
  - Start from `worked-example-how-rare-you-are/` (or the back-to-facts one) and change it. Do not rewrite the compositor, the face tracker or the sound script from scratch.
  - Re-render only the frame ranges that changed. Never re-render the whole video for a small fix.
  - Look at as few images as the check needs: one contact sheet per round, and crops only for text or overlap problems.
  - Make the plan once, ask only the open questions, and fix a round of his notes in one pass.
  - Run the heavy checks (full earshot critique) once, at the end.
  - Keep chat replies short.
  - If a job will clearly be large, tell him first (one line, with a rough share of his bars) and let him pick what to cut.
- **Style for fact and science topics (2026-11-29):**
  - He prefers the cinematic scientific look:
    - near-black space and his yellow as the only accent;
    - built 3D-style science scenes with real textures (NASA Blue Marble);
    - counters that use only verified numbers;
    - his face for the feeling, full-screen graphics for the science.
  - He chose it over a Rubber Hose cartoon plan. His words: "I analyze the both video edit styles, but I like it this most."

- **Animation reference he sent (2026-11-29):** four @meanwhilemayank reels, studied for animation only. Saved as P22 `04-styles/meanwhilemayank-diorama-edit-style/`. In his own videos use it for the science inserts and keep his lockup typography; a fully faceless video is a different format, so ask first.

## To fill (one line each)
- Fonts and caption look: the approved lockups above (Montserrat Bold/Regular, one Great Vibes script word, one Cormorant Italic accent, two lines at most, below the chin).
- Cut rate and where retention beats fall (hook, stakes, mid-video reset, payoff):
- Music and SFX rules; grade yes or no: no BGM, no colour grade; real recorded SFX only, mastered to −14 LUFS / −1.5 dBTP.
- Thumbnail rules (pair with `03-sound-type-assets/thumbnail-strategy/GUIDE.md`):
- Never do:
- Reference videos:

## Worked examples
- `worked-example-back-to-facts/`: the compositor, sound script, plan and approved frames of the "back to facts" update (49.85 s). Start from it for his next talking-head video with UI graphics.
- `worked-example-how-rare-you-are/`: the cinematic scientific reel (40.95 s), with these parts:
  - YuNet face track;
  - Earth and habitable-zone scene;
  - ancestor fan chart;
  - race and cell-division scenes;
  - follow card.

  Start from it for his next fact or science reel.

## Feedback on "What if the Sun disappeared" (2026-11-30, owner's words: "this video is good, but I expected more animation")
Two rules for his next animation edit. The owner's latest word beats the P22 file.
1. **Animation lives inside his raw-video frame.** Do not add full-screen (1080x1920) animation. The animation replaces his talking-head picture inside the same window (1080x1484 at y 178 on black). The black bars above and below stay as they are, and nothing crosses the borders of his raw video. Captions follow the face-scene rules and sit in the same frame.
2. **More animation.** More moving elements per scene and more of the runtime as animation than the Sun video (26.4 s of 44.9 s). He will send the images himself, and this time he will send one video for all the effort. Plan more props and more motion per sentence, and still obey "one object per sentence" through variety of motion, not clutter.
- Status of the Sun video: kept as delivered. He said "Don't render again", so no re-render of it was done.
