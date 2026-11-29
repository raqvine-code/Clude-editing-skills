---
name: wan3-animation-styles
description: The SFERRO guide "5 AI Animation Styles You Can Make With Wan 3.0" as one skill. Gives the exact image prompt and Wan 3.0 animation prompt for German Expressionism, Rubber Hose, Gothic Toon, Surreal Spooky and Low Poly PS1, the photo -> style frame -> scene workflow on Higgsfield, and a 5-shot multi-shot example. Use whenever the owner asks for a Wan 3.0 or Higgsfield animation prompt, a style frame from a photo, or a multi-shot AI cartoon/retro scene in one of these five styles. Not for editing real footage (that is video-editing-style).
---

# Wan 3.0 animation styles (SFERRO guide)

Source: `source/SFERRO_Wan3_Animation_Styles_Guide.pdf` (8 pages, kept as uploaded). Every prompt below is copied word for word from the guide; nothing is summarised or dropped. Open ONLY the file the task needs.

## The owner's skill rules (they override everything else for this skill)
1. Every skill the owner uploaded is a separate module. Use ONE skill per task unless the owner names two. Never blend styles, creators or animation looks.
2. Work in a fixed order and do not skip or reorder steps unless the owner says so. The owner's order was left as a blank template (`[1. ... 2. ... 3. ... 4. ...]`). **Working default, until the owner confirms:** the guide's own order, `workflow.md`: (1) the style frame from the photo, (2) the Wan 3.0 animation from the frame, (3) Option B start-frame if the video must begin on the picture, (4) the multi-shot scene.
3. Before answering, state in one line: which skill, which step, which style. If the request does not name a style, ask; do not guess.
4. If two skills conflict, stop and ask which one wins.
5. Never summarise or drop details from a skill. Reuse its wording where it gives exact prompts.
6. Skill index (the owner left the list blank; this skill's line): `wan3-animation-styles`: use it when the task is a Wan 3.0 / Higgsfield animation prompt or style frame in one of the five SFERRO styles.

## Files
| Need | Open |
|---|---|
| The photo -> frame -> scene steps, Option B, tips, cost note | `workflow.md` |
| Style 1, German Expressionism: image prompt + Wan 3.0 prompt | `styles/1-german-expressionism.md` |
| Style 2, Rubber Hose | `styles/2-rubber-hose.md` |
| Style 3, Gothic Toon | `styles/3-gothic-toon.md` |
| Style 4, Surreal Spooky | `styles/4-surreal-spooky.md` |
| Style 5, Low Poly PS1 | `styles/5-low-poly-ps1.md` |
| The 10-second, 5-shot scene and how to adapt it | `multi-shot.md` |
| The 8 working rules for building prompts (three-part prompt, non-person subjects, final check) | `working-rules.md` |

> **Related, not part of this guide:** the @meanwhilemayank reels the owner sent on 2026-11-29 are **not** Rubber Hose. They are a paper-diorama explainer look, built in code: `.claude/skills/video-editing-style/04-styles/meanwhilemayank-diorama-edit-style/GUIDE.md`.

## At a glance (read the style file before building a prompt)
| # | Style | Era | Motion | Camera |
|---|---|---|---|---|
| 1 | German Expressionism | 1920s, in colour | slow, eerie, deliberate | slow push-in |
| 2 | Rubber Hose | 1930s | bouncy, loopy, rubbery, squash-and-stretch | tracks sideways |
| 3 | Gothic Toon | whimsical gothic fairy tale | slow, whimsical, stop-motion-like | slow sideways tracking |
| 4 | Surreal Spooky | early 2000s TV cartoon | nervous, jittery, boiling outlines | static |
| 5 | Low Poly PS1 | mid-1990s console cutscene | stiff, stepped, low frame rate | slow orbit |

## Where the pasted guide text and the PDF differ (the PDF wins)
- Style 1 lock paragraph: the PDF says "hard theatrical light and a limited acid-green, blood-red, deep-violet and bone-white palette"; the pasted text had "hard theatrical light, an acid-green, ... palette". Fixed to the PDF.
- Style 5 lock paragraph: the PDF has "visible polygon edges" and "dithering"; the pasted text dropped both. Fixed to the PDF.
- `workflow.md` is the owner's pasted rewrite of PDF page 02 ("How to use"); the PDF has the same steps in its own words, so read page 02 of the PDF when exact wording matters.
- `working-rules.md` is the owner's own text, not from the PDF.

## Load-only reply
If the owner's task is empty, reply only "Guide loaded." plus one line per style (name, era, motion feel, camera), then wait.
