# Nava Chittoor news layout on black: Pragathi headline (Anu7 glyph codes), bordered video box, watermark,
# badge-free logo; 5 s logo-build intro and 5 s logo outro. frame(t, foot) returns one BGR frame.
import cv2, numpy as np, json, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); W, H = 1080, 1920
CFG = json.load(open(D + "/headline.json"))
FOOT0, FOOTD, OUT = CFG["foot0"], CFG["foot_dur"], CFG["outro"]; FEND = FOOT0 + FOOTD; TOTAL = FEND + OUT
clamp = lambda x: min(1.0, max(0.0, x)); ease = lambda x: 1 - (1 - clamp(x)) ** 3
eio = lambda x: (lambda u: 4 * u ** 3 if u < .5 else 1 - (-2 * u + 2) ** 3 / 2)(clamp(x))
back = lambda x: (lambda u: 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2)(clamp(x))
seg = lambda t, a, b: clamp((t - a) / (b - a))
# ---------- background: the template's shapes at 11 % brightness, neutral, so it reads as black
_bg = cv2.cvtColor(cv2.imread(D + "/a/bg_full.png"), cv2.COLOR_BGR2GRAY).astype(np.float32) * .11
BG = np.dstack([_bg * .95, _bg * .97, _bg])
TPL = cv2.imread(D + "/a/bg_full.png").astype(np.float32)        # owner's maroon template: news section only
# ---------- logo
LOGO = cv2.imread(D + "/a/logo_nobg.png", cv2.IMREAD_UNCHANGED).astype(np.float32)
LAY = np.load(D + "/a/logo_layers.npy")
def premul(img): a = img[..., 3:] / 255.; return np.dstack([img[..., :3] * a, a[..., 0]])     # BGR*a, a(0..1)
SB = .625                                                   # intro / outro scale (logo about 880 px wide)
def scaled(img, s): return cv2.resize(img, (int(img.shape[1] * s), int(img.shape[0] * s)), interpolation=cv2.INTER_AREA)
LB = premul(scaled(LOGO, SB)); LAYB = cv2.resize(LAY, (LB.shape[1], LB.shape[0]), interpolation=cv2.INTER_NEAREST)
PARTS = {k: LB * (LAYB == k)[..., None] for k in range(1, 6)}
ORIG = premul(scaled(cv2.imread(D + "/a/logo.png", cv2.IMREAD_UNCHANGED).astype(np.float32), SB))
PLATE = premul(scaled(cv2.imread(D + "/a/logo_plate.png", cv2.IMREAD_UNCHANGED).astype(np.float32), SB))
def bbox(m): ys, xs = np.where(m); return xs.min(), xs.max(), ys.min(), ys.max()
NAVA_C = np.array([(lambda b: ((b[0] + b[1]) / 2, (b[2] + b[3]) / 2))(bbox(LAYB == 1))])[0]
LINE_B = bbox((LAYB == 5) & (LB[..., 3] > .3)); LINE_Y = (LINE_B[2] + LINE_B[3]) / 2; LINE_CX = (LINE_B[0] + LINE_B[1]) / 2
n, lab, st, cen = cv2.connectedComponentsWithStats(((LAYB == 4) & (LB[..., 3] > .15)).astype(np.uint8), 8)
LETTERS = [(int(st[i][0]), int(st[i][1]), int(st[i][2]), int(st[i][3]), cen[i][0]) for i in range(1, n) if st[i][4] > 40]
LET_CX = (min(l[0] for l in LETTERS) + max(l[0] + l[2] for l in LETTERS)) / 2
VIS = bbox(LB[..., 3] > .1); VCX, VCY = (VIS[0] + VIS[1]) / 2, (VIS[2] + VIS[3]) / 2
# final (news) placement: NAVA CHITTOOR line centred at x 540, row centre y 1530, 312 px wide as in the reference
S0 = 295 / 1374 * 1.076
TXT = bbox(LAY == 4); TXT_CX, TXT_CY = (TXT[0] + TXT[1]) / 2, (TXT[2] + TXT[3]) / 2
FIN_S = S0 / SB; FIN_X, FIN_Y = 540 - TXT_CX * S0, 1530 - TXT_CY * S0          # canvas origin in frame px
BIG_X, BIG_Y = 540 - VCX, 880 - VCY                                            # canvas origin when big
def M_of(s, x, y): return np.float32([[s, 0, x], [0, s, y]])
_CACHE = {}
def place(fr, cv, M, op=1.0, shadow=0.0, key=None):
    """Warp a premultiplied canvas into the frame with the 2x3 matrix M (key: reuse the warp of a static logo)."""
    if key is not None and key in _CACHE:
        x0, y0, x1, y1, wv, sh = _CACHE[key]; roi = fr[y0:y1, x0:x1]
        if sh is not None: roi *= (1 - np.clip(sh * op, 0, 1))[..., None]
        roi[:] = roi * (1 - wv[..., 3:] * op) + wv[..., :3] * op; return
    h, w = cv.shape[:2]; c = np.array([[0, 0, 1], [w, 0, 1], [0, h, 1], [w, h, 1]], np.float32) @ M.T
    x0, y0 = max(0, int(c[:, 0].min()) - 40), max(0, int(c[:, 1].min()) - 40)
    x1, y1 = min(W, int(c[:, 0].max()) + 41), min(H, int(c[:, 1].max()) + 41)
    if x1 <= x0 or y1 <= y0: return
    M2 = M.copy(); M2[:, 2] -= (x0, y0); s = M[0, 0]
    src = cv2.GaussianBlur(cv, (0, 0), .45 / s) if s < .6 else cv
    wv = cv2.warpAffine(src, M2, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderValue=0)
    roi = fr[y0:y1, x0:x1]; a = wv[..., 3:] * op; sh = None
    if shadow > 0:
        sh = cv2.GaussianBlur(wv[..., 3], (0, 0), max(2, 26 * s)) * shadow
        roi *= (1 - np.clip(sh * op, 0, 1))[..., None]
    if key is not None: _CACHE[key] = (x0, y0, x1, y1, wv, sh)
    roi[:] = roi * (1 - a) + wv[..., :3] * op
def shine_on(cv, p, width=.06, gain=.6):
    if not 0 < p < 1: return cv
    h, w = cv.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); pos = -.35 * w + p * 1.7 * w
    band = np.exp(-(((xx + yy * .5) - pos) / (width * w)) ** 2) * cv[..., 3] * gain
    out = cv.copy(); out[..., :3] += band[..., None] * 255; return out
def glow_add(fr, cv, M, k, col=(120, 200, 255)):
    if k <= 0: return
    small = cv2.resize(cv[..., 3], None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); g = cv2.GaussianBlur(small, (0, 0), 9)
    g = cv2.resize(g, (cv.shape[1], cv.shape[0])); gc = np.dstack([g * col[0], g * col[1], g * col[2], np.zeros_like(g)])
    tmp = np.zeros_like(fr); place(tmp, gc, M); fr += tmp * k
# ---------- particles and light rays (computed at quarter size)
rng = np.random.default_rng(7); NP = 110
PX, PY = rng.uniform(0, W, NP), rng.uniform(0, H, NP); PV = rng.uniform(10, 34, NP); PS = rng.uniform(.5, 1.4, NP); PB = rng.uniform(.35, 1, NP); PPH = rng.uniform(0, 6.3, NP)
def particles(fr, t, k):
    if k <= 0: return
    q = np.zeros((H // 4, W // 4), np.float32); y = (PY - PV * t) % H; x = PX + 14 * np.sin(t * .4 + PPH)
    b = PB * (.6 + .4 * np.sin(t * 2.3 + PPH)) * k
    xi, yi = (x / 4).astype(int) % (W // 4), (y / 4).astype(int); np.add.at(q, (yi, xi), b * PS * 3)
    q = cv2.GaussianBlur(q, (0, 0), 1.1); q = cv2.resize(q, (W, H)); fr += np.dstack([q * 90, q * 175, q * 255])
QY, QX = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32)
def rays(fr, t, k, cx, cy):
    if k <= 0: return
    th = np.arctan2(QY - cy / 4, QX - cx / 4); r = np.hypot(QY - cy / 4, QX - cx / 4)
    v = ((.5 + .5 * np.cos(16 * th + t * .35)) ** 6 * .7 + (.5 + .5 * np.cos(9 * th - t * .22)) ** 8 * .5) * np.exp(-r / 95) * k
    v = cv2.resize(v, (W, H)); fr += np.dstack([v * 70, v * 150, v * 255])
def flare(fr, x, y, k, rx=260, ry=7):
    if k <= 0: return
    x0, x1, y0, y1 = int(max(0, x - rx * 2)), int(min(W, x + rx * 2)), int(max(0, y - 90)), int(min(H, y + 90))
    if x1 <= x0 or y1 <= y0: return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); dx, dy = xx - x, yy - y
    v = (np.exp(-(dx / rx) ** 2 - (dy / ry) ** 2) + 1.3 * np.exp(-(dx ** 2 + dy ** 2) / 260) + .35 * np.exp(-(dx ** 2 + dy ** 2) / 3000)) * k
    fr[y0:y1, x0:x1] += np.dstack([v * 200, v * 230, v * 255])
# ---------- headline (Pragathi, Anu7 codes) and watermark
def text_layer(txt, font, size, fill, raqm=False):
    f = ImageFont.truetype(font, size, layout_engine=ImageFont.Layout.RAQM if raqm else ImageFont.Layout.BASIC)
    l, tp, r, b = f.getbbox(txt); w, h = r - l + 50, b - tp + 50
    im = Image.new("RGBA", (w, h)); sh = Image.new("RGBA", (w, h))
    ImageDraw.Draw(sh).text((25 - l + 4, 25 - tp + 5), txt, font=f, fill=(0, 0, 0, 200)); sh = sh.filter(ImageFilter.GaussianBlur(4))
    ImageDraw.Draw(im).text((25 - l, 25 - tp), txt, font=f, fill=fill); im = Image.alpha_composite(sh, im)
    a = np.array(im).astype(np.float32); return np.dstack([a[..., 2::-1], a[..., 3:]])
LINES = []; PITCH = CFG["pitch"]; NL = len(CFG["lines"]); yc0 = 470 - (NL - 1) * PITCH / 2
for k, (_, codes, col) in enumerate(CFG["lines"]):
    txt = "".join(chr(0xF000 + int(c, 16)) for c in codes.split())
    lay = text_layer(txt, D + "/" + CFG["font"], CFG["size"], (255, 255, 255, 255) if col == "white" else (250, 210, 12, 255))
    if lay.shape[1] > 1050: lay = cv2.resize(lay, (1050, int(lay.shape[0] * 1050 / lay.shape[1])), interpolation=cv2.INTER_AREA)
    LINES.append((lay, yc0 + PITCH * k))
WM = text_layer("NAVACHITTOOR", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", 48, (255, 255, 255, 255))
def over(dst, src, x, y, op=1.0):
    h, w = src.shape[:2]; x0, y0 = int(round(x)), int(round(y)); X0, Y0 = max(0, x0), max(0, y0); X1, Y1 = min(W, x0 + w), min(H, y0 + h)
    if X1 <= X0 or Y1 <= Y0: return
    s = src[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; a = s[..., 3:] / 255. * op
    dst[Y0:Y1, X0:X1] = dst[Y0:Y1, X0:X1] * (1 - a) + s[..., :3] * a
def headline(fr, ks, kout=0.0):
    for (lay, yc), k in zip(LINES, ks):
        u = ease(k); o = ease(kout)
        if u <= 0 or o >= 1: continue
        h, w = lay.shape[:2]; half = w / 2 * u * (1 - o); xx = np.arange(w)[None, :]
        m = lay.copy(); m[..., 3] *= (np.abs(xx - w / 2) <= half + 1).astype(np.float32)
        over(fr, m, (W - w) / 2, yc - h / 2 + 24 * (1 - u) - 26 * o, min(1, u * 1.5) * (1 - o))
def box(fr, kl, ks):
    if kl <= 0: return
    hw = 540 * ease(kl); fr[648:651, int(540 - hw):int(540 + hw)] = 255; fr[1386:1389, int(540 - hw):int(540 + hw)] = 255
    if ks > 0: h = int(741 * ease(ks)); fr[648:648 + h, 0:3] = 255; fr[648:648 + h, 1077:1080] = 255
# ---------- the logo build: one canvas at intro scale
def build(t_badge, t_nava, t_chit, t_stat, t_text, t_line, line_end=1.0, badge_exit=0.0, nava_exit=0.0, stat_exit=0.0, chit_exit=0.0, text_exit=0.0):
    cv = np.zeros_like(LB); h, w = cv.shape[:2]
    if t_badge > 0 and badge_exit < 1:                                # the blue badge opens out of the gold line
        sy = max(.002, back(t_badge) * (1 - ease(badge_exit))); sx = .9 + .1 * ease(t_badge)
        M = np.float32([[sx, 0, LINE_CX * (1 - sx)], [0, sy, LINE_Y * (1 - sy)]]); cv = cv2.warpAffine(PLATE, M, (w, h))
    if t_line > 0:                                                    # gold line draws out from its centre
        half = (LINE_B[1] - LINE_B[0]) / 2 * ease(t_line) * line_end; xx = np.arange(w)[None, :]
        p5 = PARTS[5] * (np.abs(xx - LINE_CX) <= half)[..., None]; cv = cv * (1 - p5[..., 3:]) + p5
    if t_stat > 0 and stat_exit < 1:                                  # statue rises out of the line
        dy = (1 - back(t_stat)) * 330 + ease(stat_exit) * 330
        M = np.float32([[1, 0, 0], [0, 1, dy]]); s = cv2.warpAffine(PARTS[3], M, (w, h))
        s[int(LINE_Y) - 4:] = 0; cv = cv * (1 - s[..., 3:]) + s
    if t_nava > 0 and nava_exit < 1:                                  # నవ slams down from large, with motion blur
        acc = np.zeros_like(cv); smp = (0, .33, .66)
        for d in smp:
            k = ease(t_nava - d * .06); sc = 1 + .95 * (1 - k) + .35 * ease(nava_exit)
            M = np.float32([[sc, 0, NAVA_C[0] * (1 - sc)], [0, sc, NAVA_C[1] * (1 - sc)]])
            acc += cv2.warpAffine(PARTS[1], M, (w, h)) / len(smp)
        op = clamp(t_nava * 3) * (1 - ease(nava_exit)); acc *= op; cv = cv * (1 - acc[..., 3:]) + acc
    if t_chit > 0 and chit_exit < 1:                                  # చిత్తూరు wipes in left to right with a light edge
        b = bbox(LAYB == 2); xs = b[0] + (b[1] - b[0] + 60) * ease(t_chit); xx = np.arange(w)[None, :].astype(np.float32)
        xe = b[0] + (b[1] - b[0] + 60) * ease(chit_exit)
        m = np.clip((xs - xx) / 30, 0, 1) * np.clip((xx - xe) / 30 + 1, 0, 1) if chit_exit > 0 else np.clip((xs - xx) / 30, 0, 1)
        p = PARTS[2] * m[..., None]
        if t_chit < 1:
            edge = np.exp(-((xx - xs) / 22) ** 2) * (PARTS[2][..., 3] > 0) * .9; p[..., :3] += edge[..., None] * 255; p[..., 3] = np.maximum(p[..., 3], edge * .9)
        cv = cv * (1 - p[..., 3:]) + p
    if t_text > 0 and text_exit < 1:                                  # NAVA CHITTOOR tracks in letter by letter
        for i, (x, y, lw, lh, cx) in enumerate(sorted(LETTERS, key=lambda l: l[0])):
            k = ease(t_text * 1.6 - i * .05) if t_text < 1 else 1.0
            ko = ease(text_exit * 1.6 - (len(LETTERS) - i) * .05) if text_exit > 0 else 0
            if k <= 0 or ko >= 1: continue
            dx = (cx - LET_CX) * (.55 * (1 - k) + .55 * ko); spr = PARTS[4][y:y + lh, x:x + lw] * (k * (1 - ko))
            xi = int(round(x + dx)); X0, X1 = max(0, xi), min(w, xi + lw)
            if X1 > X0: cv[y:y + lh, X0:X1] = cv[y:y + lh, X0:X1] * (1 - spr[:, X0 - xi:X1 - xi, 3:]) + spr[:, X0 - xi:X1 - xi]
    return cv
FULL = ORIG
FINAL = premul(scaled(LOGO, S0)); FINAL_SH = None
def logo_final(fr, shine=-1.0):
    if 0 < shine < 1: place(fr, shine_on(FULL, shine), M_of(FIN_S, FIN_X, FIN_Y), shadow=.45)
    else: place(fr, FULL, M_of(FIN_S, FIN_X, FIN_Y), shadow=.45, key="final")
def foot_in(fr, foot, a):
    if foot is None or a <= 0: return
    fr[651:1386, 3:1077] = fr[651:1386, 3:1077] * (1 - a) + foot * a
def frame(t, foot):
    fr = BG.copy()
    if t < FOOT0:                                                     # ---------------- INTRO (5 s)
        tp = ease(seg(t, 3.95, 4.55))
        if tp > 0: fr = fr * (1 - tp) + TPL * tp                          # black -> template as the logo docks
        particles(fr, t, .9 * ease(seg(t, .0, .6)) * (1 - tp))
        mv = eio(seg(t, 3.85, 4.65)); push = 1 + .05 * eio(seg(t, 1.35, 3.9))
        s = 1 * push * (1 - mv) + FIN_S * mv
        x = (540 - VCX * s) * (1 - mv) + FIN_X * mv; y = (880 - VCY * s) * (1 - mv) + FIN_Y * mv
        imp = seg(t, 1.35, 1.7); shake = 10 * (1 - imp) ** 2 if 1.35 < t < 1.7 else 0
        x += shake * math.sin(t * 150); y += shake * math.cos(t * 110)
        rays(fr, t, .55 * ease(seg(t, 1.3, 2.1)) * (1 - ease(seg(t, 3.7, 4.4))), 540, 880 - (VCY - NAVA_C[1]) * .4)
        box(fr, seg(t, 4.25, 4.7), seg(t, 4.45, 4.85)); foot_in(fr, foot, ease(seg(t, 4.5, 4.95)))
        headline(fr, [seg(t, 4.35 + .14 * i, 4.8 + .14 * i) for i in range(NL)])
        cv = build(seg(t, .55, 1.0), seg(t, .9, 1.35), seg(t, 1.35, 1.9), seg(t, 1.6, 2.3), seg(t, 2.0, 2.75), seg(t, .2, .7))
        xf = ease(seg(t, 2.75, 2.95)); cv = cv * (1 - xf) + FULL * xf if xf > 0 else cv
        cv = shine_on(cv, seg(t, 2.9, 3.5)); M = M_of(s, x, y)
        glow_add(fr, cv, M, .9 * (1 - seg(t, 1.35, 2.0)) if t >= 1.35 else 0)
        place(fr, cv, M, shadow=.45 * mv)
        if .15 < t < .9:                                              # bright points ride the ends of the line
            u = ease(seg(t, .2, .7)); half = (LINE_B[1] - LINE_B[0]) / 2 * u * s
            ly = y + LINE_Y * s; lx = x + LINE_CX * s; k = math.sin(math.pi * seg(t, .15, .9))
            flare(fr, lx - half, ly, k * .9, 120, 5); flare(fr, lx + half, ly, k * .9, 120, 5)
        if 1.35 <= t < 1.6: fr += 28 * (1 - seg(t, 1.35, 1.55)) ** 3     # impact flash
    elif t < FEND:                                                    # ---------------- NEWS
        fr = TPL.copy(); foot_in(fr, foot, 1); box(fr, 1, 1); headline(fr, [1] * NL)
        over(fr, WM, 93 - 25, 1005 - 25, .55 * ease(seg(t, FOOT0, FOOT0 + .5)))
        p = (t - FOOT0) % 7.0; logo_final(fr, (p - 3.0) / .8 if 3.0 < p < 3.8 else -1)
    else:                                                             # ---------------- OUTRO (5 s)
        u = t - FEND; tp = 1 - ease(seg(u, .15, .75))
        if tp > 0: fr = fr * (1 - tp) + TPL * tp                          # template -> black as the logo lifts
        particles(fr, t, .9 * ease(seg(u, .3, 1.0)) * (1 - ease(seg(u, 4.4, 4.9))))
        foot_in(fr, foot, 1 - ease(seg(u, 0, .4))); k = 1 - seg(u, .1, .5); box(fr, k, k)
        headline(fr, [1] * NL, seg(u, 0, .4)); over(fr, WM, 68, 980, .55 * (1 - ease(seg(u, 0, .3))))
        mv = eio(seg(u, .35, 1.15)); push = 1 + .06 * eio(seg(u, 1.15, 4.0))
        s = FIN_S * (1 - mv) + push * mv; x = FIN_X * (1 - mv) + (540 - VCX * s) * mv; y = FIN_Y * (1 - mv) + (880 - VCY * s) * mv
        rays(fr, t, .55 * ease(seg(u, 1.1, 1.9)) * (1 - ease(seg(u, 3.8, 4.4))), 540, 880 - (VCY - NAVA_C[1]) * .4)
        le = 1 - ease(seg(u, 4.5, 4.8))
        xf = 1 - ease(seg(u, 3.7, 3.88))
        cv = build(1, 1, 1, 1, 1, 1, line_end=le, badge_exit=seg(u, 4.25, 4.55), nava_exit=seg(u, 4.0, 4.4), stat_exit=seg(u, 3.9, 4.3), chit_exit=seg(u, 3.95, 4.35), text_exit=seg(u, 3.88, 4.35)) if xf < 1 else FULL
        if 0 < xf < 1: cv = cv * (1 - xf) + FULL * xf
        cv = shine_on(cv, seg(u, 1.6, 2.25)); M = M_of(s, x, y)
        glow_add(fr, cv, M, .7 * (1 - seg(u, 1.15, 1.8)) if u >= 1.15 else 0)
        place(fr, cv, M, shadow=.45 * (1 - mv))
        if 1.15 <= u < 1.4: fr += 24 * (1 - seg(u, 1.15, 1.35)) ** 3
        if 4.45 < u < 4.95:                                            # the line collapses into a point that flashes out
            ly = y + LINE_Y * s; lx = x + LINE_CX * s; k = math.sin(math.pi * seg(u, 4.45, 4.95)); flare(fr, lx, ly, 1.3 * k, 90 + 300 * seg(u, 4.7, 4.95), 5)
        fr *= 1 - ease(seg(u, 4.75, 5.0))
    return np.clip(fr, 0, 255).astype(np.uint8)
