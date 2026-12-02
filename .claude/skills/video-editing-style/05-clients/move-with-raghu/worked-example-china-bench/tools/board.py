import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]; F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f1, f2, f3 = ImageFont.truetype(F, 40), ImageFont.truetype(F, 26), ImageFont.truetype(F, 22)
W = 2160; rows = []
def row(title, items, h):  # items: (path, label, crop)
    th = 64; tiles = []
    for p, lab, crop in items:
        im = Image.open(p).convert("RGB")
        if crop: im = im.crop(crop)
        im.thumbnail((10000, h)); lw = max(f2.getlength(x) for x in lab.split("|")) + 8
        if lw > im.width: c0 = Image.new("RGB", (int(lw), im.height), (18, 18, 18)); c0.paste(im, ((c0.width - im.width) // 2, 0)); im = c0
        tiles.append((im, lab))
    gap = 10; tw = sum(t.width for t, _ in tiles) + gap * (len(tiles) - 1)
    sc = min(1, (W - 40) / tw); tiles = [(t.resize((int(t.width * sc), int(t.height * sc))), l) for t, l in tiles]
    hh = max(t.height for t, _ in tiles); c = Image.new("RGB", (W, th + hh + 70), (18, 18, 18)); d = ImageDraw.Draw(c)
    d.text((20, 12), title, font=f1, fill=(255, 214, 0)); x = 20
    for t, l in tiles:
        c.paste(t, (x, th)); y = th + hh + 6
        for k, ln in enumerate(l.split("|")): d.text((x + 2, y + k * 26), ln, font=f3 if k else f2, fill=(255, 255, 255) if k == 0 else (190, 190, 190))
        x += t.width + gap
    rows.append(c)
kf = S + "/kf/"
row("YOUR FOOTAGE: the face moments kept (window only)", [(kf + "4.3.jpg", "#2  4.3 s|Endukante China lo", None), (kf + "10.3.jpg", "#4  10.3 s|idhi dating bench", None), (kf + "15.2.jpg", "#6  15.2 s|partner kavalanipiste", None), (kf + "23.0.jpg", "#8  23.0 s|mee imagination", None), (kf + "24.6.jpg", "#8  24.6 s|main purpose (punch)", None), (kf + "31.5.jpg", "#10  31.5 s|neeku nachina person", None), (kf + "34.2.jpg", "#10  34.2 s|aa feeling (beat)", None), (kf + "38.9.jpg", "#12  38.9 s|follow chesko", None)], 520)
R = S + "/ref/"
row("CHINA BENCH CLIP: I use 0.3 - 2.75 s (2.45 s), at 18.2 s, sound muted", [(R + f"r_{t}.jpg", f"{t} s|" + l, None) for t, l in [("0.3", "she sits, it tips"), ("0.9", "he walks in"), ("1.5", "he sits"), ("1.9", "both slide"), ("2.3", "together"), ("2.6", "freeze here"), ("2.75", "dissolve starts")]], 560)
I = S + "/img/"
A = [("01_mapday", "#1 globe"), ("02_mapnight", "#1 night side"), ("03_plane", "#1 #11 plane"), ("04_cloud", "#1 clouds x3"), ("07_suitcase", "#1 suitcase"), ("08_bench", "#3 #5 #7 #9|bench"), ("09_tree", "#3 #5 #7|tree"), ("10_lamp", "#3 #5 #7|lamp"), ("11_bush", "#3 #5 #7|bush"), ("12_pigeon", "#3 pigeon"), ("13_leaf", "#3 #7 leaf"), ("14_boysit", "#5 boy sits"), ("15_girlsit", "#7 girl sits"), ("16_boywalk", "#5 boy walks"), ("17_girlwalk", "#7 girl walks"), ("18_both", "#9 both talk"), ("19_phone", "#9 phone"), ("20_curtain", "#7 curtain"), ("00_deadplant", "not used")]
row("YOUR 19 IMAGES -> SCENE NUMBERS", [(I + n + ".png", l, None) for n, l in A[:10]], 250)
row("", [(I + n + ".png", l, None) for n, l in A[10:]], 250)
H = sum(r.height for r in rows); out = Image.new("RGB", (W, H), (18, 18, 18)); y = 0
for r in rows: out.paste(r, (0, y)); y += r.height
out.save(sys.argv[2], quality=86); print(out.size)
