// "What if the Sun disappeared" (Move with Raghu): P22 paper-diorama scenes with the owner's real prop images, alternating with his face (window 1080x1484 at y 178).
// renderAt(t) is a pure function of time. Face/lockup code is the rare-reel engine; scenes are canvas 2D on DIO (diorama.js).
'use strict';
const D = window.DIO, W = 1080, H = 1920, E = D.E;
const $ = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), prog = (t, t0, d) => clamp((t - t0) / Math.max(1e-4, d));
const lerp = (a, b, p) => a + (b - a) * p, outCubic = p => 1 - Math.pow(1 - p, 3), inOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const outBack = (p, s = 1.5) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
let TL, K, FPS, CV, X, SPEAKER, PUNS, LKEL;
const IM = {}, NAMES = ['sun', 'sun_dark', 'globe', 'globe_night', 'globe_ice', 'moon', 'thermo', 'plant', 'plant_dead', 'ocean', 'ice', 'mars', 'jupiter', 'saturn', 'switch'];
const show = (el, on) => { el.style.display = on ? 'block' : 'none'; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------------------------------------------------------------- his picture: face-centred push-ins and punches on key words
const SRC_FPS = 30, WY = 178, WH = 1484;
const frameMain = t => `frames/main/${String(Math.max(0, Math.min(TL.src_frames - 1, Math.floor(t * SRC_FPS + 1e-6)))).padStart(5, '0')}.jpg`;
const PUSH = { f1: [1.0, 1.05], f2: [1.02, 1.07], f3: [1.0, 1.04], f4: [1.03, 1.06], f5: [1.0, 1.04], f6: [1.0, 1.06], f7: [1.04, 1.06] };
const PUN = () => ({ f1: [[K.eight, .06], [K.teliyadu, .03]], f2: [[K.complete, .04], [K.darkness, .10]], f3: [[K.gravity, .05]], f4: [[K.oneweek, .05]],
  f5: [[K.oneyear, .05]], f6: [[K.impossible, .08], [K.ayina - .06, 0], [K.tension, .04]], f7: [] });
function camAt(t, sc) {
  const i = Math.min(TL.src_frames - 1, Math.floor(t * SRC_FPS + 1e-6)), f = TL.face, cx = f.cx[i], cy = f.cy[i], fw = f.fw[i];
  const [p0, p1] = PUSH[sc.id] || [1, 1]; const p = lerp(p0, p1, inOut(prog(t, sc.t0, sc.t1 - sc.t0)));
  let z = 0; for (const [tp, lv] of (PUNS[sc.id] || [])) { if (t < tp - .05) break; z = lerp(z, lv, inOut(prog(t, tp - .05, .16))); }
  const s = p * (1 + z), x = clamp(cx - cx * s, 1080 - 1080 * s, 0), y = WY + clamp(cy - cy * s, WH - WH * s, 0);
  return { s, x, y, chin: y + (cy + 0.62 * fw) * s };
}
async function setImg(el, src) { if (el._src !== src) { el._src = src; el.src = src; await el.decode().catch(() => {}); } }
async function drawSpeaker(t, sc) {
  const m = document.getElementById('main'); await setImg(m, frameMain(t));
  const c = camAt(t, sc); m.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
  document.getElementById('Lmain').style.clipPath = `inset(${WY}px 0 ${1920 - WY - WH}px 0)`;
}
const FACE_GAP = 46;
function chinMax(t0, t1) { let m = 0; for (let t = t0; t <= t1; t += 1 / 30) { const s2 = TL.scenes.find(x => t >= x.t0 && t < x.t1); if (s2 && SPEAKER.has(s2.id)) m = Math.max(m, camAt(t, s2).chin); } return m; }

// ---------------------------------------------------------------- phrase lockups, built word by word as he says them (rare-reel code)
function drawLockups(t) {
  const L0 = (TL.lockups || []).find(x => t >= x.t0 - .03 && t < x.t1);
  if (!L0) { LKEL.style.display = 'none'; return; }
  LKEL.style.display = 'block';
  if (LKEL._l !== L0) { LKEL._l = L0; LKEL.innerHTML = ''; const n = L0.lines.length, dx = n === 2 ? [-34, 44] : [0];
    L0.els = []; L0.lines.forEach((ln, j) => { const row = $('div', 'lkl', LKEL); row.style.marginLeft = (2 * dx[j]) + 'px';
      const prevScriptOnly = j && L0.lines[j - 1].every(w => w[2].startsWith('s')), hasB = k => L0.lines[k].some(w => w[2].startsWith('B'));
      if (j) row.style.marginTop = prevScriptOnly ? '6px' : (hasB(j - 1) || hasB(j)) ? '-14px' : '-2px';
      ln.forEach(([tw, w, role]) => { const r = role.replace('*', ''), e = $('span', 'lkw ' + r + (role.includes('*') ? ' y' : ''), row, w); L0.els.push([tw, e, r]); }); });
    const sc = TL.scenes.find(x => L0.t0 + .05 >= x.t0 && L0.t0 + .05 < x.t1), spk = sc && SPEAKER.has(sc.id);
    LKEL.className = 'lk' + (spk ? '' : ' sci');
    LKEL.style.transform = 'none'; LKEL.style.top = '0px'; const h0 = LKEL.getBoundingClientRect().height;
    const w0 = Math.max(...[...LKEL.querySelectorAll('.lkl')].map(r => { const a = [...r.children].map(e => e.getBoundingClientRect()); return a.length ? Math.max(...a.map(b => b.right)) - Math.min(...a.map(b => b.left)) + Math.abs(parseFloat(r.style.marginLeft) || 0) : 0; }));
    let k = Math.min(L0.scale || 1, 1000 / w0), top;
    if (spk) { const floor = 1840, lim = chinMax(L0.t0, L0.t1) + FACE_GAP; top = Math.max(lim, 1040); if (top + h0 * k > floor) k = Math.max(.7, (floor - top) / h0); L0._chin = lim; }
    else top = L0.y - h0 * k / 2;
    LKEL.style.transformOrigin = '50% 0'; LKEL.style.transform = `scale(${k})`; LKEL.style.top = top + 'px'; L0._top = top; L0._h = h0 * k; }
  const lw = Math.max(...L0.lines.flat().map(w => w[0])), xs = Math.min(L0.t1 - .02, Math.max(L0.t1 - .14, lw + .12)), ex = prog(t, xs, L0.t1 - xs);
  LKEL.style.opacity = 1 - ex; LKEL.style.filter = ex > 0 ? `blur(${8 * ex}px)` : 'none';
  L0.els.forEach(([tw, e, r]) => { const t0 = tw - .04;
    if (r === 's') { const p = outCubic(prog(t, t0, .38)), x = lerp(-16, 124, p), m = p >= 1 ? 'none' : `linear-gradient(90deg, #000 ${x - 14}%, rgba(0,0,0,.35) ${x - 4}%, transparent ${x}%)`;
      e.style.webkitMaskImage = m; e.style.opacity = t < t0 ? 0 : 1; }
    else if (r === 'B' || r === 'b') { const p = prog(t, t0, .24); e.style.opacity = t < t0 ? 0 : clamp((t - t0) / .05); e.style.transform = `scale(${lerp(1.16, 1, outBack(p, 1.2))})`; }
    else if (r === 'i') { const p = outCubic(prog(t, t0, .26)); e.style.opacity = t < t0 ? 0 : p; e.style.transform = `translateX(${lerp(-26, 0, p)}px)`; }
    else { const p = outCubic(prog(t, t0, .2)); e.style.opacity = t < t0 ? 0 : p; e.style.transform = `translateY(${lerp(16, 0, p)}px)`; e.style.filter = p < 1 ? `blur(${lerp(6, 0, p)}px)` : 'none'; } });
}

// ---------------------------------------------------------------- diorama helpers
// prop: a cut-out drawn with its anchor (fraction of the image) at x,y; contact shadow down-right
function prop(c, im, x, y, s, o = {}) {
  const { a = 1, sh = {}, rot = 0, sy = 1, ax = .5, ay = .5, shadow = true } = o; if (a <= 0) return; const w = im.width * s, h = im.height * s;
  c.save(); c.globalAlpha *= a; c.translate(x, y); if (rot) c.rotate(rot); if (sy !== 1) c.scale(1, sy);
  if (shadow) D.withShadow(c, k => k.drawImage(im, -w * ax, -h * ay, w, h), { dx: 18, dy: 26, blur: 40, alpha: .5, ...sh }); else c.drawImage(im, -w * ax, -h * ay, w, h);
  c.restore();
}
function cam(c, s, cx, cy, dx = 0, dy = 0) { c.translate(cx + dx, cy + dy); c.scale(s, s); c.translate(-cx, -cy); }
function glow(c, x, y, r, rgb, a, mode = 'lighter') { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.save(); c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
function dark(c, a) { if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(3,4,9,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
let GRAIN = [];
function makeGrain() { GRAIN = [0, 1, 2, 3].map(k => { const g = canvas(540, 960), x = g.getContext('2d'), id = x.createImageData(540, 960), r = D.rnd(11 + k);
  for (let i = 0; i < 540 * 960; i++) { const v = 128 + (r() - .5) * 200; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; } x.putImageData(id, 0, 0); return g; }); }
function grain(c, t) { c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .10; c.drawImage(GRAIN[Math.floor(t * 30) % 4], 0, 0, W, H); c.restore(); }
const STARS = (() => { const r = D.rnd(5); return [...Array(240)].map(() => [r() * W, r() * H, .8 + r() * 1.8, .25 + r() * .6, r() * 7]); })();
function pinStars(c, t, a = 1) { c.save(); for (const [x, y, r, b, ph] of STARS) { c.globalAlpha = a * b * (.65 + .35 * Math.sin(t * 2.6 + ph)); c.fillStyle = '#ffeccc'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore(); }
// mask canvas from a field: alpha = clamp((w*(1+soft) - f) / soft); rim = thin band at the front
function maskFrom(cv, field, fw, fh, w, soft, rim = false) {
  const x = cv.getContext('2d'), id = x.createImageData(fw, fh), d = id.data, th = w * (1 + soft);
  for (let i = 0; i < fw * fh; i++) { const v = rim ? clamp(1 - Math.abs(th - soft * .5 - field[i]) / (soft * .5)) : clamp((th - field[i]) / soft); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 255; d[i * 4 + 3] = v * 255; }
  x.putImageData(id, 0, 0); return cv;
}
// B replaces A where the field is below w (same-size images)
const MIX = {};
function mixImg(key, A, B, w, field, fw, fh, soft = .12) {
  if (w <= 0) return A; if (w >= 1) return B;
  const m = MIX[key] || (MIX[key] = { out: canvas(A.width, A.height), tmp: canvas(A.width, A.height), mask: canvas(fw, fh) });
  maskFrom(m.mask, field, fw, fh, w, soft); const o = m.out.getContext('2d'), p = m.tmp.getContext('2d');
  o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, A.width, A.height); o.drawImage(A, 0, 0);
  o.globalCompositeOperation = 'destination-out'; o.drawImage(m.mask, 0, 0, A.width, A.height); o.globalCompositeOperation = 'source-over';
  p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, A.width, A.height); p.drawImage(B, 0, 0); p.globalCompositeOperation = 'destination-in'; p.drawImage(m.mask, 0, 0, A.width, A.height);
  o.drawImage(m.tmp, 0, 0); return m.out;
}
function normField(f) { let lo = 1e9, hi = -1e9; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < f.length; i++) f[i] = (f[i] - lo) / (hi - lo); return f; }

// split-flap row: chars are digits, '' (blank card), '−', '°C' (wide card), ':' or ',' (no card); fast[i] smears that card
function flapRow(c, cx, y, chars, h, fast = []) {
  const w = h * .62, gap = h * .06, ws = chars.map(ch => (ch === ':' || ch === ',') ? h * .26 : ch.length > 1 ? w * 1.3 : w), tot = ws.reduce((a, b) => a + b + gap, 0) - gap;
  let x = cx - tot / 2;
  D.withShadow(c, k => { k.fillStyle = '#5a4824'; D.rr(k, x - gap * 2, y - gap * 2, tot + gap * 4, h + gap * 4, 10); k.fill(); }, { dx: 10, dy: 16, blur: 26, alpha: .45 });
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  chars.forEach((ch, i) => { const cw = ws[i];
    if (ch === ':' || ch === ',') { c.font = `400 ${h * .84}px Anton`; c.fillStyle = '#efe6cf'; c.fillText(ch, x + cw / 2, y + h / 2 + (ch === ',' ? h * .2 : 4)); x += cw + gap; return; }
    c.save(); D.rr(c, x, y, cw, h, 6); c.fillStyle = '#efe6cf'; c.fill(); c.clip(); c.fillStyle = '#1c1a17';
    c.font = ch.length > 1 ? `400 ${h * .6}px Anton` : `400 ${h * .84}px Anton`;
    if (fast[i] && /\d/.test(ch)) for (let k = -1; k <= 1; k++) { c.globalAlpha = k ? .28 : .5; c.fillText((+ch + k + 10) % 10, x + cw / 2, y + h / 2 + 4 + k * h * .34); }
    else c.fillText(ch, x + cw / 2, y + h / 2 + 4);
    c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + h / 2 - 1.5, cw, 3); c.restore(); x += cw + gap; });
  c.restore(); return tot;
}
const fastMask = (a, b) => a.map((ch, i) => ch !== b[i]);

// ---------------------------------------------------------------- props with behaviour
// Sun model: lit image over the charcoal one; L = light 0..1
function drawSun(c, x, y, r, L, t) {
  const sd = IM.sun_dark, sl = IM.sun;
  if (L < 1) prop(c, sd, x, y, r / 537, { ax: 623 / 1254, ay: 611 / 1254, sh: { alpha: .25 + .25 * L } });
  if (L <= 0) return;
  glow(c, x, y, r * 2.5, '255,138,28', .5 * L * (1 + .06 * Math.sin(t * 8.2)));
  const s = r / 522; c.save(); c.globalAlpha = clamp(L * 1.15); c.translate(x, y); c.rotate(t * .035); c.translate(-x, -y);
  prop(c, sl, x, y, s, { ax: 617 / 1254, ay: 608 / 1254, sh: { alpha: .18, blur: 50 } });
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(L) * (.10 + .06 * Math.sin(t * 6.3)); c.drawImage(sl, x - 617 * s * 1.012, y - 608 * s * 1.012, sl.width * s * 1.012, sl.height * s * 1.012); c.restore();
  glow(c, x, y, r * 1.25, '255,220,150', .16 * L, 'screen');
}
function deadSunPass(c, x, y, r, L) { if (L > .9) return; c.save(); c.globalAlpha = .32 * (1 - L); prop(c, IM.sun_dark, x, y, r / 537, { ax: 623 / 1254, ay: 611 / 1254, shadow: false }); c.restore();
  c.save(); c.globalAlpha = .5 * (1 - L); c.strokeStyle = 'rgba(160,180,220,.45)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 1.0, Math.PI * 1.05, Math.PI * 1.75); c.stroke(); c.restore(); }
function lightOff(t, tf) { if (t < tf) return 1; const u = t - tf; if (u < .05) return .25; if (u < .11) return .85; if (u < .18) return .15; if (u < .24) return .5; return lerp(.12, 0, E.out3(prog(u, .24, .6))); }
function lightOn(t, ton) { if (t < ton) return 0; const u = t - ton; if (u < .05) return .5; if (u < .10) return .12; if (u < .17) return .8; if (u < .22) return .35; return lerp(.7, 1, E.out3(prog(u, .22, .3))); }
// wall switch; the lever flips at tf (up=on -> down=off, or back with dir -1)
function drawSwitch(c, x, y, s, t, tf, a = 1) {
  const im = IM.switch, press = 1 - .05 * Math.sin(Math.PI * prog(t, tf - .05, .14)), ss = s * press;
  prop(c, im, x, y, ss, { a, sh: { dx: 14, dy: 20, blur: 30 } });
  const f = prog(t, tf - .02, .07); if (f <= 0) return;
  const lx = 556, ly = 452, lw = 144, lh = 316, ox = x + (lx + lw / 2 - 627) * ss, oy = y + (ly + lh / 2 - 627) * ss;
  c.save(); c.globalAlpha *= a; c.translate(ox, oy); c.fillStyle = '#0d0c0c'; D.rr(c, -lw / 2 * ss, -lh / 2 * ss, lw * ss, lh * ss, 48 * ss); c.fill();
  c.scale(1, lerp(1, -1, E.io3(f))); c.drawImage(im, lx, ly, lw, lh, -lw / 2 * ss, -lh / 2 * ss, lw * ss, lh * ss); c.restore();
}
// thermometer (source 1024x1536): long ticks every 165 px = 40 degrees, 0 at y 490; bulb at y 1342
const TY0 = 490, TPX = 165 / 40, tY = T => TY0 - TPX * T;
let FROST = null;
function thermo(c, TX, TY, TS, T, frost, a = 1, zeroHL = 0) {
  const P = (sx, sy) => [TX + (sx - 512) * TS, TY + (sy - 768) * TS];
  prop(c, IM.thermo, TX, TY, TS, { a });
  c.save(); c.globalAlpha *= a;
  if (frost > 0) { c.save(); c.globalAlpha = a * clamp(frost); c.drawImage(FROST, TX - 512 * TS, TY - 768 * TS, 1024 * TS, 1536 * TS); c.restore(); }
  c.font = `600 ${26 * TS}px Mont`; c.fillStyle = 'rgba(52,38,22,.85)'; c.textAlign = 'left'; c.textBaseline = 'middle';
  for (const v of [40, 0, -40, -80, -120]) { const [x, y] = P(622, tY(v)); c.fillText(v < 0 ? '−' + (-v) : String(v), x, y); }
  if (zeroHL > 0) { const [x0, y0] = P(405, TY0), [x1] = P(618, TY0); c.save(); c.strokeStyle = '#FFD60A'; c.lineWidth = 7 * TS; c.shadowColor = 'rgba(255,214,10,.8)'; c.shadowBlur = 18;
    c.globalAlpha *= zeroHL; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, clamp(zeroHL * 1.6)), y0); c.stroke(); c.restore(); }
  const [bx, by] = P(512, 1342), [, yt] = P(512, tY(T)), lw = 13 * TS, red = T > -60 ? '#c8142a' : '#b01628';
  const g = c.createLinearGradient(bx - lw / 2, 0, bx + lw / 2, 0); g.addColorStop(0, '#7a0812'); g.addColorStop(.45, red); g.addColorStop(.7, '#ff5a5a'); g.addColorStop(1, '#8a0a16');
  c.fillStyle = g; c.fillRect(bx - lw / 2, yt, lw, by - yt); c.beginPath(); c.arc(bx, yt, lw / 2, Math.PI, 0); c.fill();
  const bg = c.createRadialGradient(bx - 8 * TS, by - 9 * TS, 2, bx, by, 27 * TS); bg.addColorStop(0, '#ff7a7a'); bg.addColorStop(.5, red); bg.addColorStop(1, '#6a0610');
  c.fillStyle = bg; c.beginPath(); c.arc(bx, by, 27 * TS, 0, 7); c.fill();
  c.restore();
}
function buildFrost() {
  const fw = 256, fh = 384, n1 = D.noiseMap(fw, fh, 21, 9), n3 = D.noiseMap(fw, fh, 33, 3), tex = canvas(fw, fh), x = tex.getContext('2d'), id = x.createImageData(fw, fh);
  for (let yy = 0; yy < fh; yy++) for (let xx = 0; xx < fw; xx++) { const i = yy * fw + xx, e = 1 - clamp(Math.min(xx - 69, 186 - xx, yy - 5, 380 - yy) / 34), v = clamp(1.7 * (.5 * n1[i] + .5 * e) - .55) * (.5 + .5 * n3[i]);
    id.data[i * 4] = 236; id.data[i * 4 + 1] = 246; id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = v * 235; }
  x.putImageData(id, 0, 0); FROST = canvas(1024, 1536); const f = FROST.getContext('2d'); f.drawImage(IM.thermo, 0, 0); f.globalCompositeOperation = 'source-in'; f.drawImage(tex, 0, 0, 1024, 1536);
}
// moon with a terminator sweeping it to a black disc (p 0..1)
function drawMoon(c, x, y, r, p, a = 1) {
  prop(c, IM.moon, x, y, r / 549, { a, ax: 629 / 1254, ay: 621 / 1254, sh: { alpha: .4 * (1 - p) + .12 } });
  if (p <= 0) return; c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r * 1.01, 0, 7); c.clip();
  const fx = x + r * (1.3 - 2.75 * p), g = c.createLinearGradient(fx - r * .4, 0, fx + r * .4, 0); g.addColorStop(0, 'rgba(4,6,12,0)'); g.addColorStop(1, 'rgba(4,6,12,.95)');
  c.fillStyle = g; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4); c.restore();
  c.save(); c.globalAlpha = a * .35 * p; c.strokeStyle = 'rgba(150,170,215,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, Math.PI * .55, Math.PI * 1.25); c.stroke(); c.restore();
}

// ---------------------------------------------------------------- scenes
const WALL = { amber: { base: '#b5681a', glow: '#f2a443', edge: '#2a1404', cy: .4 }, navy: { base: '#173a55', glow: '#2f6688', edge: '#030a12', cy: .45 },
  night: { base: '#101c36', glow: '#22385f', edge: '#02050c', cy: .4 }, space: { base: '#0e1424', glow: '#1e2a48', edge: '#02040a', cy: .45 },
  steel: { base: '#5f7f94', glow: '#9bb7c8', edge: '#1b2a36', cy: .42 }, ice: { base: '#284c66', glow: '#4f7a96', edge: '#08131d', cy: .42 },
  khaki: { base: '#9a7f45', glow: '#cdb377', edge: '#33260e', cy: .42 }, frost: { base: '#3d6a86', glow: '#7aa6c2', edge: '#0b1823', cy: .42 } };
const C = {};
// 1. hook: the Sun model on a warm wall; a wall switch slides in on "suddenly" and clicks off on "kanapadakunda"; the wall goes dark
C.hook = (c, t) => {
  const tf = K.kanapadakunda, L = lightOff(t, tf), s = 1 + .05 * E.io3(prog(t, 0, 3.45)), sk = t > tf ? 7 * Math.sin(t * 95) * Math.exp(-(t - tf) * 9) : 0;
  c.save(); cam(c, s, 540, 820, sk, sk * .5); D.stage(c, WALL.amber); D.lightSweep(c, t, { period: 7, a: .12 });
  const r = 330 * (.86 + .14 * E.back(prog(t, 0, .5), 1.4)); drawSun(c, 540, 790, r, L, t);
  if (t >= K.suddenly - .12) { const a = D.arrive(t, K.suddenly - .12, [520, 0], .42); drawSwitch(c, 812 + a.x, 1418 + a.y, .31, t, tf, a.a); }
  dark(c, (1 - L) * .9); deadSunPass(c, 540, 790, r, L); c.restore();
};
// 2. light leaves the Sun and needs 8 min 20 s to reach Earth: pulses on a straight dashed path, split-flap clock 00:00 -> 08:20
C.light = (c, t) => {
  c.save(); cam(c, 1 + .04 * E.io3(prog(t, 6.4, 4)), 540, 900); D.stage(c, WALL.navy); D.lightSweep(c, t, { period: 8, a: .1 });
  const SX = 235, SY = 480, SR = 160, GX = 800, GY = 1265, GS = .5, gcx = GX + (600 - 627) * GS, gcy = GY + (472 - 627) * GS, gr = 386 * GS;
  const ux = gcx - SX, uy = gcy - SY, ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul], p0 = [SX + u[0] * (SR + 14), SY + u[1] * (SR + 14)], p1 = [gcx - u[0] * (gr + 10), gcy - u[1] * (gr + 10)];
  const dp = E.out3(prog(t, K.endukante - .1, .5));
  if (dp > 0) { c.save(); c.setLineDash([18, 16]); c.lineDashOffset = -t * 40; c.strokeStyle = 'rgba(255,236,200,.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(...p0); c.lineTo(lerp(p0[0], p1[0], dp), lerp(p0[1], p1[1], dp)); c.stroke(); c.restore(); }
  drawSun(c, SX, SY, SR, 1, t);
  const ea = D.arrive(t, 6.42, [0, 420], .45), hit = K.time, bump = Math.sin(Math.PI * prog(t, hit, .3)) * .035;
  prop(c, IM.globe, GX + ea.x, GY + ea.y, GS * (1 + bump), { a: ea.a });
  const lit = prog(t, hit, .2); glow(c, gcx - gr * .25, gcy - gr * .3, gr * 1.35, '255,214,140', .38 * lit * (1 - .55 * prog(t, hit + .4, .9)), 'screen');
  D.pulses(c, [p0, p1], t, { travel: hit - K.sunlight, times: [K.sunlight, K.sunlight + .3, K.sunlight + .6, K.sunlight + .9, K.sunlight + 1.2], color: '#ffd36a', r: 15 });
  const ca = D.arrive(t, K.sunlight - .2, [0, -160], .4);
  if (t >= K.sunlight - .2) { const clk = tt => { const v = Math.round(500 * E.count(prog(tt, K.sunlight, hit - K.sunlight))), m = Math.floor(v / 60), s2 = v % 60; return [String(Math.floor(m / 10)), String(m % 10), ':', String(Math.floor(s2 / 10)), String(s2 % 10)]; };
    const a = clk(t), b = clk(t + .03); c.save(); c.globalAlpha = ca.a; c.translate(0, ca.y); flapRow(c, 790, 330, a, 118, fastMask(a, b)); c.restore(); }
  c.restore();
};
// 3. Earth goes to night (city lights only); the Moon arrives on "chandamama" and its lit face is swept to a black disc on "kanipinchadu"
C.moon = (c, t) => {
  c.save(); cam(c, 1 + .045 * E.io3(prog(t, 13.8, 2.6)), 700, 800); D.stage(c, WALL.night); pinStars(c, t, .55);
  const n = E.io3(prog(t, 13.84, .55)), EX = 360, EY = 1180, ES = .6;
  prop(c, IM.globe_night, EX, EY, ES); if (n < 1) prop(c, IM.globe, EX, EY, ES, { a: 1 - n, shadow: false });
  if (n > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .32 * n * (.6 + .4 * Math.sin(t * 9)); c.drawImage(IM.globe_night, EX - 627 * ES, EY - 627 * ES, 1254 * ES, 1254 * ES); c.restore(); }
  if (t >= K.chandamama - .14) { const a = D.arrive(t, K.chandamama - .14, [260, -180], .45); drawMoon(c, 790 + a.x, 560 + a.y, 190, E.io3(prog(t, K.kanipinchadu - .12, .7)), a.a); }
  c.restore();
};
// 4. the Sun is dead; four planets on thread orbits; the threads snap on "orbits" and the planets fly off into space
const PL = [{ im: 'mars', s: 46 / 528, a0: 2.3, w: 1.15, ax: 620 / 1254, ay: 607 / 1254, grow: .2 }, { im: 'globe', s: .16, a0: .35, w: .85, ax: .48, ay: .38, grow: .9 },
  { im: 'jupiter', s: 84 / 533, a0: 3.7, w: .6, ax: 622 / 1254, ay: 611 / 1254, grow: .3 }, { im: 'saturn', s: .2, a0: 5.6, w: .45, ax: .5, ay: .5, grow: 1.1 }];
C.orbits = (c, t) => {
  const t0 = 18.85, CX = 540, CY = 880, RX = [215, 315, 415, 505], q = .34;
  c.save(); cam(c, 1.06 - .06 * E.io3(prog(t, t0, 4)), 540, 880); D.stage(c, WALL.space); pinStars(c, t, .8);
  RX.forEach((rx, i) => { const ts = K.orbits + i * .07, dp = E.out3(prog(t, 18.9 + i * .06, .4)); if (dp <= 0) return;
    const as = PL[i].a0 + PL[i].w * (ts - t0) + Math.PI, g = t < ts ? 0 : 1.7 * E.out3(prog(t, ts, .35)), al = 1 - prog(t, ts + .22, .45); if (al <= 0) return;
    const a1 = t < ts ? -Math.PI / 2 : as + g / 2, a2 = t < ts ? -Math.PI / 2 + Math.PI * 2 * dp : as + Math.PI * 2 - g / 2;
    c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.ellipse(CX + 6, CY + 9, rx, rx * q, 0, a1, a2); c.stroke();
    c.strokeStyle = 'rgba(242,228,192,.62)'; c.beginPath(); c.ellipse(CX, CY, rx, rx * q, 0, a1, a2); c.stroke(); c.restore(); });
  const st = PL.map((p, i) => { const ts = K.orbits + i * .07, pop = E.back(prog(t, 18.94 + i * .1, .35), 1.6), rx = RX[i];
    const pos = tt => { const an = p.a0 + p.w * (tt - t0); return [CX + rx * Math.cos(an), CY + rx * q * Math.sin(an), Math.sin(an)]; };
    let at = tt => { if (tt < ts) { const [x, y, d] = pos(tt); return [x, y, 1 + .14 * d, d]; } const an = p.a0 + p.w * (ts - t0), [x, y, d] = pos(ts), vx = -p.w * rx * Math.sin(an), vy = p.w * rx * q * Math.cos(an);
      const ox = x - CX, oy = (y - CY) / q, ol = Math.hypot(ox, oy) || 1, dt = tt - ts; return [x + vx * dt + ox / ol * 170 * dt * dt, y + vy * dt + oy / ol * 170 * dt * dt * q * 1.6, (1 + .14 * d) * (1 + p.grow * dt * dt * .35), d]; };
    return { p, i, pop, at, ts, d: at(t)[3] }; });
  const drawP = (o, tt, a) => { const [x, y, sc] = o.at(tt); prop(c, IM[o.p.im], x, y, o.p.s * sc * o.pop, { a, ax: o.p.ax, ay: o.p.ay, sh: { dx: 10, dy: 14, blur: 22, alpha: .45 } }); };
  const drawAll = list => list.forEach(o => { if (o.pop <= 0) return; if (t > o.ts + .5) { drawP(o, t - .07, .12); drawP(o, t - .035, .25); } drawP(o, t, 1); });
  drawAll(st.filter(o => o.d < 0)); prop(c, IM.sun_dark, CX, CY, 108 / 537, { ax: 623 / 1254, ay: 611 / 1254 });
  c.save(); c.strokeStyle = 'rgba(150,170,215,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(CX, CY, 108, Math.PI * 1.05, Math.PI * 1.75); c.stroke(); c.restore();
  drawAll(st.filter(o => o.d >= 0)); c.restore();
};
// 5. cold: thermometer falls through 0 (yellow line on the 0 tick); torn page to the rice plant, which withers top-down on "shortage"
function tempA(t) { return t < K.kanna ? lerp(30, 0, E.io3(prog(t, K.zero - .3, .75))) : lerp(0, -12, E.io3(prog(t, K.kanna, K.padipotundi + .2 - K.kanna))); }
function tempB(t) { return lerp(-12, -100, E.io3(prog(t, K.minus + .1, K.celsiuski + .1 - K.minus - .1))) + 3 * Math.sin(Math.PI * prog(t, K.celsiuski + .1, .3)) * (1 - prog(t, K.celsiuski + .1, .3)); }
function thermoScene(c, t, o) {
  c.save(); cam(c, 1 + .045 * E.io3(prog(t, o.t0, 3)), o.zx, o.zy); D.stage(c, o.wall); D.lightSweep(c, t, { period: 7, a: .1 });
  const a = o.arrive ? D.arrive(t, o.t0, [0, 640], .5) : { x: 0, y: 0, a: 1 }, T = o.T(t), fr = clamp(-T / 112);
  thermo(c, o.TX + a.x, 930 + a.y, .84, T, fr, a.a, o.hl ? clamp(prog(t, K.zero - .02, .3)) * (1 - prog(t, K.kanna, .3)) : 0);
  if (o.readout && t >= K.minus - .2) { const ra = D.arrive(t, K.minus - .2, [360, 0], .38), rd = tt => { const v = Math.round(-o.T(tt)), s = String(v).padStart(3, ' ').split('').map(ch => ch === ' ' ? '' : ch); return ['−', ...s, '°C']; };
    const r1 = rd(t), r2 = rd(t + .03); c.save(); c.globalAlpha = ra.a; c.translate(ra.x, 0); flapRow(c, 806, 870, r1, 112, fastMask(r1, r2)); c.restore(); }
  if (fr > .05) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(120,170,225,${.16 * fr})`; c.fillRect(0, 0, W, H); c.restore(); }
  c.restore();
}
let PLF, GLF, ICF;
function plantScene(c, t) {
  c.save(); cam(c, 1 + .035 * E.io3(prog(t, K.food - .14, 1.6)), 540, 1000); D.stage(c, WALL.khaki); D.lightSweep(c, t, { period: 6, a: .1 });
  const w = E.io3(prog(t, K.shortage - .05, .95)), im = mixImg('plant', IM.plant, IM.plant_dead, w, PLF, 256, 384);
  prop(c, im, 540, 1585, .82, { ay: 1500 / 1536, sy: 1 - .025 * w }); c.restore();
}
C.cold = (c, t) => {
  const tw = K.food - .14, A = k => thermoScene(k, t, { t0: 24.2, arrive: true, wall: WALL.steel, TX: 420, zx: 430, zy: 700, T: tempA, hl: true }), B = k => plantScene(k, t);
  if (t < tw) A(c); else if (t < tw + .14) D.tornWipe(c, A, B, prog(t, tw, .14), 11); else B(c);
};
// 6. freeze: thermometer to −100 °C with a split-flap readout; dive into the ocean, which ices over from the edges; torn page to the globe freezing over
function oceanScene(c, t) {
  c.save(); cam(c, 1.08 + .05 * prog(t, 33.4, 2), 540, 960); const im = IM.ocean, k = 1080 / 941;
  for (let y = 0; y < H; y += 12) { const ox = 6 * Math.sin(y * .013 + t * 2.4) + 3 * Math.sin(y * .031 - t * 3.1); c.drawImage(im, 0, y / k, 941, 12 / k + .6, ox - 9, y, 1098, 12.6); }
  const fz = prog(t, K.kuda3 - .25, .75);
  if (fz > 0) { const m = MIX.ice || (MIX.ice = { tmp: canvas(W, H), mask: canvas(270, 480), rim: canvas(270, 480) }), p = m.tmp.getContext('2d');
    maskFrom(m.mask, ICF, 270, 480, fz, .07); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, W, H); p.drawImage(IM.ice, 0, 0, W, 1919);
    p.globalCompositeOperation = 'destination-in'; p.drawImage(m.mask, 0, 0, W, H); c.drawImage(m.tmp, 0, 0);
    if (fz < 1) { maskFrom(m.rim, ICF, 270, 480, fz, .07, true); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .65; c.drawImage(m.rim, 0, 0, W, H); c.restore(); }
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(190,225,255,${.12 * fz})`; c.fillRect(0, 0, W, H); c.restore(); }
  c.restore();
}
function globeFreeze(c, t) {
  c.save(); cam(c, 1 + .04 * prog(t, K.freeze - .02, .7), 540, 900); D.stage(c, WALL.frost); D.lightSweep(c, t, { period: 6, a: .1 });
  const g = E.io3(prog(t, K.freeze + .08, .5)), im = mixImg('globe', IM.globe, IM.globe_ice, g, GLF, 314, 314, .14); prop(c, im, 540, 980, .78);
  if (g > 0 && g < 1) glow(c, 540, 900, 420, '220,240,255', .18 * Math.sin(Math.PI * g), 'screen'); c.restore();
}
C.freeze = (c, t) => {
  const td = 33.40, tw = K.freeze - .02;
  const A = k => thermoScene(k, t, { t0: 30.68, arrive: false, wall: WALL.ice, TX: 380, zx: 620, zy: 900, T: tempB, readout: true }), O = k => oceanScene(k, t), G = k => globeFreeze(k, t);
  if (t < td) A(c); else if (t < td + .183) D.dive(c, A, O, prog(t, td, .183), { cx: 380, cy: 1043, bloom: '#e9f5ff' }); else if (t < tw) O(c); else if (t < tw + .14) D.tornWipe(c, O, G, prog(t, tw, .14), 5); else G(c);
};
// 7. the Sun clicks back on; split-flap counter to 5,000,000,000 YEARS; warm bloom on "safe"
C.sunback = (c, t) => {
  const ton = K.sun7 - .02, L = lightOn(t, ton);
  c.save(); cam(c, 1 + .05 * E.io3(prog(t, 41.5, 2.8)), 540, 900); D.stage(c, WALL.amber); D.lightSweep(c, t, { period: 7, a: .12 });
  drawSun(c, 540, 680, 300, L, t); const sp = Math.sin(Math.PI * prog(t, K.safe, .55)); if (sp > 0) glow(c, 540, 680, 840, '255,190,90', .32 * sp);
  dark(c, (1 - L) * .9); deadSunPass(c, 540, 680, 300, L);
  if (t >= K.billion - .2) { const ar = D.arrive(t, K.billion - .2, [0, 120], .35), cnt = tt => { const v = Math.round(5e9 * E.count(prog(tt, K.billion, 1.05))), s = String(v).padStart(10, '0'), o = [];
      s.split('').forEach((ch, i) => { o.push(ch); if (i < 9 && (9 - i) % 3 === 0) o.push(','); }); return o; };
    const a = cnt(t), b = cnt(t + .02); c.save(); c.globalAlpha = ar.a; c.translate(0, ar.y); flapRow(c, 540, 1190, a, 92, fastMask(a, b));
    c.restore(); }
  c.restore();
};

// ---------------------------------------------------------------- frame
window.init = async (tl) => {
  TL = tl; K = tl.K; FPS = tl.fps; SPEAKER = new Set(tl.speaker); PUNS = PUN(); CV = document.getElementById('cv'); X = CV.getContext('2d');
  await Promise.all(NAMES.map(n => new Promise((ok, no) => { const im = new Image(); im.onload = () => { IM[n] = im; ok(); }; im.onerror = () => no(new Error('img ' + n)); im.src = `img/${n}.png`; })));
  await Promise.all(['400 80px Anton', '700 50px Mont', '400 50px Mont', '400 80px GV', 'italic 500 60px CorI'].map(f => document.fonts.load(f)));
  makeGrain(); buildFrost();
  PLF = normField(D.noiseMap(256, 384, 5, 12).map((v, i) => .55 * v + .45 * (Math.floor(i / 256) / 384)));
  GLF = normField(D.noiseMap(314, 314, 7, 14).map((v, i) => .5 * v + .5 * clamp(1 - Math.abs(Math.floor(i / 314) * 4 - 472) / 386)));
  const n2 = D.noiseMap(270, 480, 9, 5); ICF = normField(D.noiseMap(270, 480, 3, 14).map((v, i) => { const x = i % 270, y = Math.floor(i / 270); return .5 * v + .15 * n2[i] + .35 * Math.min(x, 270 - x, y, 480 - y) / 135; }));
  LKEL = $('div', 'lk', document.getElementById('Lcap'));
};
window.renderAt = async t => {
  const i = Math.round(t * FPS); document.getElementById('turb').setAttribute('seed', 1 + (i >> 1) % 97);
  const sc = TL.scenes.find(x => t >= x.t0 && t < x.t1) || TL.scenes[TL.scenes.length - 1], spk = SPEAKER.has(sc.id);
  show(document.getElementById('Lmain'), spk); CV.style.display = spk ? 'none' : 'block';
  const pk = sc.t0 === 0 ? 1 : prog(t - sc.t0, 0, .14);                       // cut punch: a short zoom-blur into every new scene
  for (const id of ['Lbg', 'Lmain']) { const e = document.getElementById(id); e.style.transform = pk < 1 ? `scale(${lerp(1.07, 1, outCubic(pk))})` : ''; e.style.filter = pk < 1 ? `blur(${lerp(12, 0, outCubic(pk))}px)` : ''; }
  if (spk) await drawSpeaker(t, sc);
  else { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.clearRect(0, 0, W, H); C[sc.id](X, t); grain(X, t); D.paperOverlay(X); }
  drawLockups(t);
  await Promise.all([...document.images].filter(im => im.offsetParent !== null && !im.complete).map(im => im.decode().catch(() => {})));
};
