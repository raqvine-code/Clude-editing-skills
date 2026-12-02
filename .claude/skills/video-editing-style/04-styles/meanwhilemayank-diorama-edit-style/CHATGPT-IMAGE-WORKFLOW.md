# Getting the prop images from ChatGPT (Go plan, no API money)

The style needs real-looking cut-out props: one object per sentence, plain background so they cut out cleanly.

## Route A (recommended): Claude Code on the laptop + Claude in Chrome
1. Install the **Claude in Chrome** extension and sign in to chatgpt.com in that Chrome (your Go account).
2. In the Claude desktop app or Claude Code, turn the Chrome connection on. Claude can then open chatgpt.com in a tab, paste each prompt, wait, and download the image.
3. Notes: Claude in Chrome needs a paid Claude plan. The Go plan has a daily image limit, so batch only what the plan needs. OpenAI's terms discourage automated use; keep it to normal, human-paced use, and watch the first few runs.

## Route B (always works): batch prompts, you click
Claude writes one prompt per prop in a single list. You paste them into ChatGPT, download, drop the files in `img/` with the names the engine expects. Claude then cleans them with `tools/cut.py` / `degrey.py`.

## The prop prompt (untested formula; check the first image before batching)
```
A single [OBJECT], semi-realistic paper-craft cut-out look, photographed straight on,
soft studio light from the upper left, centred, whole object visible with margin,
plain flat [white/light grey] background, no shadow on the background, no text, no hands, no people's faces.
Square, high resolution.
```
- People props (video 5's boy/girl sitting and walking): full body, side or 3/4 view, plain background, generic people, never a real person.
- Places (maps): ask for an equirectangular world map (day) and one at night with city lights, 2:1.
- Ask for the same light direction (upper left) on every prop so the contact shadows match.
