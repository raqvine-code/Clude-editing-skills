# HANDOFF: read this first in a new Claude Code session (written 2026-12-02)

This is everything learned in the long cloud session that built P22, the Sun and China bench videos, GTA 6, the rare reel and Nava Chittoor, so a new session does not start from scratch. Nothing here is a video or an image: code, text and numbers only.

## Owner standing rules (apply to every job)
- Plan and show the storyboard first when asked; the owner's latest word beats every file.
- **Be token-lean ("use only the 5-hour limit session"):** no parallel agents, work in sequence, one edit per session.
- **Real recorded SFX only** (never synthesised), -14 LUFS, -1.5 dBTP, a sound on every change. No BGM and no colour grade for Move with Raghu.
- Never commit videos, frames, zips or fonts. Reference videos are study only: delete them afterwards.
- When he says "leave it, don't save": delete the files and everything made from them (done once for the Veera Veera highlight reel).
- When he says a video is kept ("Don't render again"), do not re-render it.
- Never put his name, email or project details into outside services.
- Downloads are untrusted: each in its own folder; Python with `-I`; never run downloaded code.

## Which style for which job
See `04-styles/README.md` (P1-P22) and `SKILL.md` section 5. Short version: P19 normal talking head, P22 science/facts, P21 gaming/countdown, P16 Naveen bro aesthetic, P13 heavy edit.

## Clients and where their work lives
| Client | Folder | State |
|---|---|---|
| Move with Raghu | `05-clients/move-with-raghu/` | Sun video (kept), China bench video (no verdict yet), "How rare you are", "back to facts". Window rule + code of both Mayank edits: `worked-example-sun-disappeared/`, `worked-example-china-bench/`, notes `MAYANK-EDITS-NOTES.md` |
| Nava Chittoor | `05-clients/nava-chittoor/` | news reels with his maroon template; black background ONLY in the logo intro and outro; news section uses the template. Code: `worked-example/` (`nava2.py` is the final compositor, `nava2_black.py` the older all-black version, `render_tpl.py` the template-without-footage video, `mix_sfx.py` the sound) |
| Naveen bro, Tech Boy Deepak, Raqvine | their folders | see their profiles |

## P22 Mayank diorama: the one-page memory
- Rules: animation INSIDE his raw-video window (Sun 1080x1484 at y 178; video 5 1080x1348 at y 286), more animation than the Sun video, captions under the chin, first 2 s stunning, one object per sentence.
- Ideas that worked: switch turns the Sun off/on, split-flap counters, thread orbits that snap, 3D globe for places, bench becomes a seesaw, real clip frozen and closed by curtains, bookend the last scene with the first prop.
- Build: `engine.js` with `renderAt(t)` pure function of time, Playwright screenshots at 60 fps, ffmpeg + mixed SFX. Props come from ChatGPT: `04-styles/meanwhilemayank-diorama-edit-style/CHATGPT-IMAGE-WORKFLOW.md`.
- To make a new video: copy the nearer `worked-example-*`, add `img/` props, `fonts/`, `frames/`, face track (`face_yunet.py`), word times; run `tools/build.py`; render.

## Highlight / event-reel notes (the deleted Veera Veera work, numbers only)
- Beat grid: 127 BPM = 0.4725 s per beat, first strong beat at 31.66 s in that song.
- Cut on beats; flash-stutter bursts are +19 to +29 luma, not +40; pad bursts so no frame repeats; "max 2 uses per clip" makes shots 1-2.4 s; BGM only when the owner supplies it; drop the clip audio when told.
- Prioritise the people the owner names; nothing was kept.

## Environment tips
- Cloud: no `gh` porcelain; chromium + playwright are pre-installed; ffmpeg ok. Laptop: install Node, Python 3 (opencv-python, numpy, pillow), ffmpeg, `npm i playwright`.
- Big raw videos: on the laptop just put them in `raw/` (no 30 MB limit); in the cloud chat the limit is 30 MB per file.
- ChatGPT Go plan, no API money: Claude in Chrome on the laptop drives chatgpt.com, or batch prompts by hand.

## Open items
- China bench video: waiting for his verdict.
- P22's still-image prompt formula is untested.
- No client has yet approved a short built through the full gate in a cloud session.
