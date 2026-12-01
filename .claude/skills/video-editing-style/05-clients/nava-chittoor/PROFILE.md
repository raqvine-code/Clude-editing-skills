# Nava Chittoor (Telugu news page): client profile

Learned on the first edit (2026-12-01, the tonsure clip with the headline "తలనీలాలు సమర్పించిన / పవన్ కళ్యాణ్"). The owner's latest word beats everything here.

## The news layout (the owner's template; measured on 1080x1920)
- **Background:** the owner's maroon template (magenta glow top right, light streak bottom right). It is used in the news section ONLY. Owner's words: "Keep only black background in logo, otherwise you add my template ... except intro and outro."
- **Video box:** white 3 px border, rows 648-1389, full width; footage fills the box (fill-crop, no bars).
- **Headline:** above the box, centred near y 470; line 1 white, line 2 yellow; bold Telugu with a soft shadow.
- **Watermark:** "NAVACHITTOOR" (Liberation Sans Bold 48, about 55 % opacity) at the left of the box, mid-height.
- **Logo:** bottom centre, overlapping the bottom edge of the box; the "NAVA CHITTOOR" row centred at (540, 1530). A light shine passes over it every 7 s.

## Logo rules
- **Keep the blue badge.** Remove only the white JPG background of the logo file. Owner's words: "Keep this way and add a motion graphics, otherwise don't remove any background."
- **Intro and outro:** about 5 s each, on BLACK, built from the logo itself. Intro: a gold line draws out, the badge opens, నవ slams in with an impact, చిత్తూరు wipes in, the statue rises, NAVA CHITTOOR tracks in, then a shine and rays, and the logo docks into its news position while the background turns into the template. Outro: the reverse, ending in a flash point and a fade to black.
- To animate the parts without losing the badge, cut layers from a badge-free copy, paint a clean badge plate behind them, then cross-fade to the untouched original logo once it is built.

## Type
- **Headline font:** Pragathi (the owner's choice). It is a legacy Anu font (non-Unicode). Typing Unicode Telugu into it gives garbage. Convert the text to Anu7 codes (the unicode-to-anu tables) and render each code as `chr(0xF000 + code)` with basic layout (no shaping). Size 124 px, line pitch 112 px on 1080 wide. Check the glyphs on a still: the vowel signs and vattu are separate glyphs in Anu.
- Anu fonts are commercial (Anu Graphics). The owner supplies or licenses the font; it is never committed to this repository.

## Video and sound
- 9:16, 1080x1920, 30 fps. Keep the original footage and its audio unchanged; never invent news text: the headline comes from the owner.
- No music. Real SFX only in the intro and outro (whoosh, riser, deep boom on the impact, chimes on the shine); the news section carries only the footage audio.
