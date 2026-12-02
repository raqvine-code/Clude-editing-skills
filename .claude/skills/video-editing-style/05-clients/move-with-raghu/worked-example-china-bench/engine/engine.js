// Video 5 "China's dating bench" (Move with Raghu): P22 paper diorama with the owner's real images, a 3D globe, a 2.45 s real clip,
// all INSIDE his 1080x1348 window at y 286 (owner's rule from the Sun feedback). renderAt(t) is a pure function of time.
'use strict';
const D = window.DIO, W = 1080, H = 1920, E = D.E, DEG = Math.PI / 180;
const $ = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), prog = (t, t0, d) => clamp((t - t0) / Math.max(1e-4, d));
const lerp = (a, b, p) => a + (b - a) * p, outCubic = p => 1 - Math.pow(1 - p, 3), inOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const outBack = (p, s = 1.5) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2), smooth = (a, b, x) => { const p = clamp((x - a) / (b - a)); return p * p * (3 - 2 * p); };
let TL, K, FPS, CV, X, OV, XO, SPEAKER, PUNS, LKEL;
const IM = {}, NAMES = ['mapday', 'mapnight', 'plane', 'cloud', 'suitcase', 'bench', 'tree', 'lamp', 'bush', 'pigeon', 'leaf', 'boysit', 'girlsit', 'boywalk', 'girlwalk', 'both', 'phone', 'phone_off', 'curtain'];
const show = (el, on) => { el.style.display = on ? 'block' : 'none'; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---------------------------------------------------------------- his picture: face-centred push-ins, punches, a heartbeat
const SRC_FPS = 30, WY = 286, WH = 1348, WB = WY + WH;
const frameMain = t => `frames/main/${String(Math.max(0, Math.min(TL.src_frames - 1, Math.floor(t * SRC_FPS + 1e-6)))).padStart(5, '0')}.jpg`;
const PUSH = { f1: [1.0, 1.05], f2: [1.02, 1.07], f3: [1.0, 1.05], f4: [1.03, 1.07], f5: [1.0, 1.08], f6: [1.02, 1.05] };
const PUN = () => ({ f1: [[K.china2, .05]], f2: [[K.dating, .08]], f3: [[K.partner, .05]], f4: [[K.main, .03], [K.purpose, .07]],
  f5: [[K.imagine, .03], [K.kurchunte2, .05], [K.bro2 - .05, 0], [K.chinaki2, .04]], f6: [[K.follow, .03]] });
const beats = () => [K.aa, K.aa + .24, K.ela - .02, K.ela + .22];          // lub-dub twice on "aa feeling ela"
const beat = t => beats().reduce((a, b) => a + (t >= b ? Math.exp(-(t - b) * 13) * Math.min(1, (t - b) / .03) : 0), 0);
function camAt(t, sc) {
  const i = Math.min(TL.src_frames - 1, Math.floor(t * SRC_FPS + 1e-6)), f = TL.face, cx = f.cx[i], cy = f.cy[i], fw = f.fw[i];
  const [p0, p1] = PUSH[sc.id] || [1, 1]; const p = lerp(p0, p1, inOut(prog(t, sc.t0, sc.t1 - sc.t0)));
  let z = 0; for (const [tp, lv] of (PUNS[sc.id] || [])) { if (t < tp - .05) break; z = lerp(z, lv, inOut(prog(t, tp - .05, .16))); }
  if (sc.id === 'f5') z += .03 * beat(t);
  const s = p * (1 + z), x = clamp(cx - cx * s, 1080 - 1080 * s, 0), y = WY + clamp(cy - cy * s, WH - WH * s, 0);
  return { s, x, y, chin: y + (cy + 0.62 * fw) * s };
}
async function setImg(el, src) { if (el._src !== src) { el._src = src; el.src = src; await el.decode().catch(() => {}); } }
async function drawSpeaker(t, sc) {
  const m = document.getElementById('main'); await setImg(m, frameMain(t));
  const c = camAt(t, sc); m.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
}
const FACE_GAP = 46, FLOOR = 1600;
function chinMax(t0, t1) { let m = 0; for (let t = t0; t <= t1; t += 1 / 30) { const s2 = TL.scenes.find(x => t >= x.t0 && t < x.t1); if (s2 && SPEAKER.has(s2.id)) m = Math.max(m, camAt(t, s2).chin); } return m; }

// ---------------------------------------------------------------- phrase lockups, built word by word as he says them (his approved Sun look)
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
    let k = Math.min(L0.scale || 1, 980 / w0), top;
    if (spk) { const lim = chinMax(L0.t0, L0.t1) + FACE_GAP; top = Math.max(lim, 1040); if (top + h0 * k > FLOOR) k = Math.max(.62, (FLOOR - top) / h0); L0._chin = lim; }
    else { top = L0.y - h0 * k / 2; if (top + h0 * k > FLOOR + 10) top = FLOOR + 10 - h0 * k; }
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
function prop(c, im, x, y, s, o = {}) {
  const { a = 1, sh = {}, rot = 0, sy = 1, sx = 1, ax = .5, ay = .5, shadow = true } = o; if (a <= 0) return; const w = im.width * s, h = im.height * s;
  c.save(); c.globalAlpha *= a; c.translate(x, y); if (rot) c.rotate(rot); if (sy !== 1 || sx !== 1) c.scale(sx, sy);
  if (shadow) D.withShadow(c, k => k.drawImage(im, -w * ax, -h * ay, w, h), { dx: 18, dy: 26, blur: 40, alpha: .5, ...sh }); else c.drawImage(im, -w * ax, -h * ay, w, h);
  c.restore();
}
function cam(c, s, cx, cy, dx = 0, dy = 0) { c.translate(cx + dx, cy + dy); c.scale(s, s); c.translate(-cx, -cy); }
function glow(c, x, y, r, rgb, a, mode = 'lighter') { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .4})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.save(); c.globalCompositeOperation = mode; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
function dark(c, a) { if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(3,4,9,${a})`; c.fillRect(0, 0, W, H); c.restore(); }
function flash(c, a, col = '255,246,226') { if (a <= 0) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(${col},${a})`; c.fillRect(0, 0, W, H); c.restore(); }
let GRAIN = [];
function makeGrain() { GRAIN = [0, 1, 2, 3].map(k => { const g = canvas(540, 960), x = g.getContext('2d'), id = x.createImageData(540, 960), r = D.rnd(11 + k);
  for (let i = 0; i < 540 * 960; i++) { const v = 128 + (r() - .5) * 200; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; } x.putImageData(id, 0, 0); return g; }); }
function grain(c, t, a = .10) { c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.drawImage(GRAIN[Math.floor(t * 30) % 4], 0, 0, W, H); c.restore(); }
const STARS = (() => { const r = D.rnd(5); return [...Array(260)].map(() => [r() * W, WY + r() * WH, .8 + r() * 1.9, .25 + r() * .6, r() * 7]); })();
function pinStars(c, t, a = 1) { c.save(); for (const [x, y, r, b, ph] of STARS) { c.globalAlpha = a * b * (.65 + .35 * Math.sin(t * 2.6 + ph)); c.fillStyle = '#ffeccc'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.restore(); }
const WALL = { space: { base: '#122046', glow: '#284482', edge: '#02040c', cy: .44 }, teal: { base: '#2f7c86', glow: '#7cc0bf', edge: '#06181c', cy: .40 },
  amber: { base: '#b5681a', glow: '#f2a443', edge: '#2a1404', cy: .42 }, dusk: { base: '#2c6f7d', glow: '#e3b47a', edge: '#081a20', cy: .36 } };
const C = {};

// ---------------------------------------------------------------- 3D globe: day map lit from the upper left, night map (city lights) on the dark side
let MAPD, MAPN, TW, TH; const GB = {};
function globeTex(R, lon0, lat0) {
  const S = Math.ceil(R * 2) + 2; if (GB.S !== S) { GB.S = S; GB.cv = canvas(S, S); GB.x = GB.cv.getContext('2d'); GB.id = GB.x.createImageData(S, S); }
  const d = GB.id.data, cl = Math.cos(lat0), sl = Math.sin(lat0), ln = Math.hypot(-.8, .36, .5), Lx = -.8 / ln, Ly = .36 / ln, Lz = .5 / ln, hn = Math.hypot(Lx, Ly, Lz + 1), Hx = Lx / hn, Hy = Ly / hn, Hz = (Lz + 1) / hn, c0 = S / 2;
  for (let j = 0; j < S; j++) { const ny = (c0 - j - .5) / R;
    for (let i = 0; i < S; i++) { const k = (j * S + i) * 4, nx = (i + .5 - c0) / R, q = nx * nx + ny * ny;
      if (q >= 1) { d[k + 3] = 0; continue; }
      const nz = Math.sqrt(1 - q), y2 = ny * cl + nz * sl, z2 = -ny * sl + nz * cl, lat = Math.asin(clamp(y2, -1, 1)), lon = lon0 + Math.atan2(nx, z2);
      let u = lon / (2 * Math.PI) + .5; u -= Math.floor(u); const v = clamp(.5 - lat / Math.PI, 0, .9999), ti = ((v * TH | 0) * TW + (u * TW | 0)) * 4;
      const dd = nx * Lx + ny * Ly + nz * Lz, day = smooth(-.10, .22, dd), sh = .2 + .92 * Math.max(0, dd);
      const r0 = MAPD[ti], g0 = MAPD[ti + 1], b0 = MAPD[ti + 2], ocean = b0 > r0 + 18 && b0 > g0 ? 1 : 0;
      const sp = ocean * Math.pow(Math.max(0, nx * Hx + ny * Hy + nz * Hz), 70) * 170 * day, nl = 1.3 * (1 - day), rim = Math.pow(1 - nz, 2.4) * (.25 + .75 * day);
      d[k] = lerp(r0 * sh * day + MAPN[ti] * nl + sp, 120, rim * .6); d[k + 1] = lerp(g0 * sh * day + MAPN[ti + 1] * nl + sp, 178, rim * .6); d[k + 2] = lerp(b0 * sh * day + MAPN[ti + 2] * nl + sp, 255, rim * .65);
      d[k + 3] = 255 * clamp((1 - Math.sqrt(q)) * R * 1.2); } }
  GB.x.putImageData(GB.id, 0, 0); return GB.cv;
}
const wv = (lat, lon) => { const a = lat * DEG, b = lon * DEG; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };
function toView(g, v, h = 1) { const cb = Math.cos(g.lon0), sb = Math.sin(g.lon0), x = v[0] * cb - v[2] * sb, z = v[0] * sb + v[2] * cb, y = v[1], cl = Math.cos(g.lat0), sl = Math.sin(g.lat0);
  return [g.cx + g.R * h * x, g.cy - g.R * h * (y * cl - z * sl), y * sl + z * cl]; }
const slerp = (a, b, u) => { const om = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)), s = Math.sin(om), k0 = Math.sin((1 - u) * om) / s, k1 = Math.sin(u * om) / s; return [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1]; };
const IND = wv(21, 78.5), CHN = wv(36, 113);
function drawGlobe(c, g) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 70; c.shadowOffsetX = 34; c.shadowOffsetY = 46; c.fillStyle = '#000'; c.beginPath(); c.arc(g.cx, g.cy, g.R * .985, 0, 7); c.fill(); c.restore();
  glow(c, g.cx - g.R * .12, g.cy - g.R * .06, g.R * 1.42, '80,140,255', .30, 'screen');
  const im = globeTex(g.R, g.lon0, g.lat0); c.drawImage(im, g.cx - im.width / 2, g.cy - im.height / 2);
  c.save(); c.globalCompositeOperation = 'screen'; const gr = c.createRadialGradient(g.cx, g.cy, g.R * .95, g.cx, g.cy, g.R * 1.07);
  gr.addColorStop(0, 'rgba(120,180,255,0)'); gr.addColorStop(.45, 'rgba(150,200,255,.55)'); gr.addColorStop(1, 'rgba(120,180,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(g.cx, g.cy, g.R * 1.07, 0, 7); c.fill(); c.restore();
}
function pin(c, x, y, s, a = 1) { if (s <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  D.withShadow(c, k => { k.strokeStyle = '#d9d4c8'; k.lineWidth = 4.5; k.lineCap = 'round'; k.beginPath(); k.moveTo(0, 0); k.lineTo(0, -46); k.stroke(); }, { dx: 8, dy: 10, blur: 8, alpha: .55 });
  D.withShadow(c, k => { const gr = k.createRadialGradient(-6, -60, 2, 0, -52, 19); gr.addColorStop(0, '#ff9a88'); gr.addColorStop(.5, '#e0322a'); gr.addColorStop(1, '#8e1712'); k.fillStyle = gr; k.beginPath(); k.arc(0, -52, 18, 0, 7); k.fill(); }, { dx: 10, dy: 14, blur: 14, alpha: .55 });
  c.restore(); }
function ripple(c, x, y, t, t0) { const p = prog(t, t0, .6); if (p <= 0 || p >= 1) return; c.save(); c.strokeStyle = `rgba(255,120,100,${.8 * (1 - p)})`; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 16 + 70 * E.out3(p), (16 + 70 * E.out3(p)) * .55, 0, 0, 7); c.stroke(); c.restore(); }
function cloud(c, x, y, s, flip = false, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); if (flip) c.scale(-1, 1); prop(c, IM.cloud, 0, 0, s, { sh: { dx: 18, dy: 28, blur: 44, alpha: .28 } }); c.restore(); }
const HOOK = { t0: 0, from: -40, to: 86, spin: 1.05, R0: 300, R1: 395, open: true };
const GLOBE2 = { t0: 36.52, from: 18, to: 86, spin: .55, R0: 340, R1: 390, open: false };
function gState(t, o) { const lon = lerp(o.from, o.to, E.out3(prog(t, o.t0, o.spin))) + (t - o.t0) * 2.4; return { cx: 540, cy: 870, R: lerp(o.R0, o.R1, E.out3(prog(t, o.t0, o.spin + .5))), lon0: lon * DEG, lat0: 18 * DEG }; }
function globeScene(c, t, o, ev) {
  D.stage(c, WALL.space); pinStars(c, t, .85); D.lightSweep(c, t, { period: 7, a: .08 });
  const g = gState(t, o); drawGlobe(c, g);
  // dashed great-circle route India -> China, drawn just ahead of the plane, raised off the surface
  const pd = clamp(prog(t, ev.fly - .06, ev.flyDur) * 1.15), pts = [];
  if (pd > 0) { for (let k = 0; k <= 48; k++) { const u = k / 48 * pd; pts.push(toView(g, slerp(IND, CHN, u), 1 + .2 * Math.sin(Math.PI * u))); }
    c.save(); c.setLineDash([18, 14]); c.lineDashOffset = -t * 60; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 5; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 6;
    c.beginPath(); pts.forEach((p, k) => c[k ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); c.restore(); }
  const pi = toView(g, IND), pc = toView(g, CHN);
  if (pi[2] > 0) { ripple(c, pi[0], pi[1], t, ev.india); pin(c, pi[0], pi[1] - 40 * (1 - E.out3(prog(t, ev.india, .25))), 1.25 * E.back(prog(t, ev.india, .3), 2.2)); }
  if (pc[2] > 0) { ripple(c, pc[0], pc[1], t, ev.china); pin(c, pc[0], pc[1] - 40 * (1 - E.out3(prog(t, ev.china, .25))), 1.25 * E.back(prog(t, ev.china, .3), 2.2)); }
  // the plane: small at take-off, biggest mid-route, banking along the path
  const fp = prog(t, ev.fly, ev.flyDur);
  if (t >= ev.fly - .02 && fp < 1) { const u = E.io3(fp), P = toView(g, slerp(IND, CHN, u), 1 + .2 * Math.sin(Math.PI * u)), Q = toView(g, slerp(IND, CHN, Math.min(1, u + .02)), 1 + .2 * Math.sin(Math.PI * Math.min(1, u + .02)));
    const ang = Math.atan2(Q[1] - P[1], Q[0] - P[0]), s = .05 + .17 * Math.pow(Math.sin(Math.PI * clamp(u * 1.05)), .8);
    prop(c, IM.plane, P[0], P[1] - 10, s, { rot: ang + 8 * DEG, a: clamp(fp * 12) * clamp((1 - fp) * 10), sh: { dx: 30, dy: 48, blur: 26, alpha: .35 } }); }
  else if (fp >= 1 && ev.circle) { const u = (t - ev.fly - ev.flyDur) * 1.6, P = [pc[0] + 150 * Math.cos(u * 3), pc[1] - 90 - 40 * Math.sin(u * 3)]; prop(c, IM.plane, P[0], P[1], .1, { rot: -u * 3 + Math.PI / 2 + 8 * DEG, a: clamp(u * 3) }); }
  return { g, pc };
}
C.hook = (c, t) => {
  const ev = { india: K.india - .04, fly: K.chinaki1 - .02, flyDur: .62, china: K.chinaki1 + .58 };
  const draw = k => { const r = globeScene(k, t, HOOK, ev);
    // the suitcase thuds down on "undanu"
    const tl = K.undanu; if (t >= tl - .26) { const p = prog(t, tl - .26, .26), y = 1415 - 900 * Math.pow(1 - p, 2), sq = 1 - .12 * Math.sin(Math.PI * prog(t, tl, .18));
      prop(k, IM.suitcase, 205, y, .3, { ax: 624 / 1268, ay: 1195 / 1240, sy: sq, sx: 2 - sq, rot: -.06 * (1 - p), sh: { dx: 22, dy: 26, blur: 34, alpha: .55 } }); }
    // clouds part on frame 0, then drift past the route
    const op = E.out3(prog(t, 0, 1.0)); cloud(k, lerp(300, -560, op), 1000, .62, false, 1); cloud(k, lerp(780, 1660, op), 700, .58, true, 1);
    cloud(k, lerp(1220, 700, prog(t, 2.3, 1.4)), 600, .3, false, .95 * prog(t, 2.3, .3)); cloud(k, lerp(-180, 210, prog(t, 2.2, 1.4)), 1180, .22, true, .9 * prog(t, 2.2, .3));
    return r; };
  const q = prog(t, 3.42, .2); if (q <= 0) { draw(c); return; }
  // dive into the China pin, then the cut lands on his face through the bloom
  const pc = toView(gState(t, HOOK), CHN), s = Math.pow(3.6, q * q); c.save(); c.filter = `blur(${10 * q}px)`; c.translate(pc[0], pc[1] - 50); c.scale(s, s); c.translate(-pc[0], -pc[1] + 50); draw(c); c.restore(); c.filter = 'none';
  flash(c, .9 * E.in3(q));
};
C.globe2 = (c, t) => {
  const ev = { india: K.naatho - .02, fly: K.naatho + .12, flyDur: .8, china: K.naatho + .9, circle: true };
  globeScene(c, t, GLOBE2, ev);
  cloud(c, lerp(1250, 620, prog(t, 36.6, 2)), 640, .28, false, .9 * prog(t, 36.6, .3)); cloud(c, lerp(-200, 260, prog(t, 36.6, 2)), 1190, .22, true, .85 * prog(t, 36.6, .3));
};

// ---------------------------------------------------------------- the park: tree, lamp, his bench; the bench becomes a seesaw
const HUB = [540, 1262], BS = .5, BAY = 574, PS = .49, GROUND = 1392;
function pivot(c, x, y, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y);
  D.withShadow(c, k => { const gr = k.createLinearGradient(-80, 0, 80, 0); gr.addColorStop(0, '#16291f'); gr.addColorStop(.45, '#2f5440'); gr.addColorStop(1, '#13241b');
    k.fillStyle = gr; k.beginPath(); k.moveTo(-18, 0); k.lineTo(18, 0); k.lineTo(80, GROUND - HUB[1] - 10); k.lineTo(-80, GROUND - HUB[1] - 10); k.closePath(); k.fill();
    k.fillStyle = '#24402f'; D.rr(k, -100, GROUND - HUB[1] - 16, 200, 18, 5); k.fill(); k.fillStyle = '#3b6a50'; k.beginPath(); k.arc(0, 0, 27, 0, 7); k.fill(); }, { dx: 12, dy: 18, blur: 24, alpha: .5 });
  c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(-8, -9, 10, 0, 7); c.fill(); c.fillStyle = '#0f1d15'; c.beginPath(); c.arc(0, 0, 7.5, 0, 7); c.fill();
  c.restore(); }
// bench (and riders) in hub space: o.th tilt, o.dy drop, o.sq squash, o.legs: 1 on, or {t0} falling
function benchGroup(c, t, o) {
  const im = IM.bench, w = im.width * BS; c.save(); c.translate(HUB[0], HUB[1] + (o.dy || 0));
  if (o.legs === 1) { c.save(); if (o.sq) { c.translate(0, GROUND - HUB[1]); c.scale(2 - o.sq, o.sq); c.translate(0, HUB[1] - GROUND); }
    D.withShadow(c, k => k.drawImage(im, -w / 2, -BAY * BS, w, im.height * BS), { dx: 16, dy: 22, blur: 30, alpha: .5 }); c.restore(); c.restore(); return; }
  if (o.legs && t >= o.legs.t0) { const u = t - o.legs.t0, fy = 2600 * u * u, a = clamp(1 - u / .5); c.save(); c.globalAlpha = a; c.translate(0, fy); c.rotate(.15 * u);
    c.drawImage(im, 0, 560, im.width, im.height - 560, -w / 2, (560 - BAY) * BS, w, (im.height - 560) * BS); c.restore(); }
  else if (o.legs) c.drawImage(im, 0, 560, im.width, im.height - 560, -w / 2, (560 - BAY) * BS, w, (im.height - 560) * BS);
  c.restore();
  return null;
}
function benchTop(c, t, o) {   // seat + backrest rotate on the hub, riders sit in the same frame
  const im = IM.bench, w = im.width * BS; c.save(); c.translate(HUB[0], HUB[1] + (o.dy || 0)); c.rotate(o.th || 0);
  D.withShadow(c, k => k.drawImage(im, 0, 0, im.width, 560, -w / 2, -BAY * BS, w, 560 * BS), { dx: 16, dy: 22, blur: 30, alpha: .5 });
  for (const r of (o.riders || [])) if (r.a > 0) prop(c, r.im, r.x, -122 + (r.dy || 0), r.s || PS, { ax: r.ax, ay: r.ay, a: r.a, sh: { dx: 16, dy: 22, blur: 30, alpha: .45 } });
  c.restore();
}
function ground(c) { c.save(); D.withShadow(c, k => { k.fillStyle = '#245a4d'; k.beginPath(); k.moveTo(-40, GROUND - 6); const r = D.rnd(4); for (let x = -40; x <= W + 40; x += 30) k.lineTo(x, GROUND - 4 + (r() - .5) * 8); k.lineTo(W + 40, H); k.lineTo(-40, H); k.closePath(); k.fill(); }, { dx: 0, dy: -8, blur: 22, alpha: .35 });
  c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, GROUND, W, 3); c.restore(); }
function bushes(c, t, a = 1, dy = 0) { for (const [x, f] of [[400, 1], [680, -1]]) { c.save(); c.translate(x, 1404 + dy); c.scale(f, 1); prop(c, IM.bush, 0, 0, .32, { a, sy: .5, sh: { dx: 12 * f, dy: 16, blur: 24, alpha: .45 } }); c.restore(); } prop(c, IM.bush, 130, 1478 + dy, .44, { a, sh: { dx: 14, dy: 20, blur: 30, alpha: .5 } }); c.save(); c.translate(950, 1488 + dy); c.scale(-1, 1); prop(c, IM.bush, 0, 0, .46, { a, sh: { dx: -14, dy: 20, blur: 30, alpha: .5 } }); c.restore(); }
function backdrop(c, t, o) {
  D.stage(c, o.wall || WALL.teal); D.lightSweep(c, t, { period: 6.5, a: .12 });
  const u = prog(t, o.t0, 9), ar = o.arrive ? E.out3(prog(t, o.t0, .45)) : 1, ar2 = o.arrive ? E.back(prog(t, o.t0 + .06, .45)) : 1;
  prop(c, IM.tree, 175 - 40 * u - 420 * (1 - ar2), 1395, .70, { ax: 644 / 1312, ay: 1172 / 1199, a: clamp(ar * 3), sh: { dx: 22, dy: 30, blur: 46, alpha: .45 } });
  prop(c, IM.lamp, 905 + 40 * u + 420 * (1 - ar2), 1395, .62, { ax: 510 / 1024, ay: 1513 / 1536, a: clamp(ar * 3), sh: { dx: 18, dy: 26, blur: 36, alpha: .45 } });
  glow(c, 905 + 40 * u + 420 * (1 - ar2), 1395 - 1300 * .62, 140, '255,214,150', .22 + .03 * Math.sin(t * 5), 'screen');
}
const walker = (c, im, t, t0, dur, x0, x1, ay, a = 1) => { if (t < t0 || a <= 0) return; const p = prog(t, t0, dur), x = lerp(x0, x1, 1 - Math.pow(1 - p, 1.7)), st = Math.abs(x - x0) / 118;
  prop(c, im, x, GROUND + 4 - 13 * Math.abs(Math.sin(Math.PI * st)), PS, { ax: .5, ay, rot: .028 * Math.sin(Math.PI * st), a, sh: { dx: 16, dy: 22, blur: 30, alpha: .45 } }); };
function pigeon(c, t, o) {
  const tl = o.land, im = IM.pigeon; let x, y, sy = 1, rot = 0, a = 1;
  if (t < tl - .6) return;
  if (t < tl) { const p = prog(t, tl - .6, .6), e = E.out3(p); x = lerp(1240, 868, e); y = lerp(520, 1140, e) - 170 * Math.sin(Math.PI * e); sy = 1 - .3 * Math.abs(Math.sin(t * 40)); rot = .25 * (1 - p); }
  else if (o.off && t >= o.off) { const p = prog(t, o.off, .7); x = lerp(868, 1250, E.in3(p)); y = 1140 - 700 * E.in3(p) - 60 * p; sy = 1 - .3 * Math.abs(Math.sin(t * 42)); rot = -.2; a = clamp((1 - p) * 4); }
  else { x = 868; y = 1140; for (const tp of o.pecks || []) rot -= .38 * Math.sin(Math.PI * prog(t, tp, .2)); sy = 1 - .06 * Math.sin(Math.PI * prog(t, tl, .15)); }
  prop(c, im, x, y, .12, { ax: 700 / 1536, ay: 964 / 1024, sy, rot, a, sh: { dx: 10, dy: 14, blur: 16, alpha: .45 } });
}
function leaf(c, t, t0, dur) { const p = prog(t, t0, dur); if (p <= 0 || p >= 1) return;
  prop(c, IM.leaf, 1010 - 430 * p + 70 * Math.sin(t * 2.3), 330 + 880 * p, .085, { rot: .9 * Math.sin(t * 1.8), sy: .75 + .25 * Math.cos(t * 2.6), a: clamp((1 - p) * 6), sh: { dx: 10, dy: 16, blur: 14, alpha: .4 } }); }
function heart(c, x, y, s, a = 1) { if (s <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  D.withShadow(c, k => { const gr = k.createLinearGradient(-40, -40, 40, 40); gr.addColorStop(0, '#ff6b7d'); gr.addColorStop(1, '#c8172f'); k.fillStyle = gr; k.beginPath(); k.moveTo(0, 30); k.bezierCurveTo(-60, -8, -40, -52, 0, -24); k.bezierCurveTo(40, -52, 60, -8, 0, 30); k.fill(); }, { dx: 10, dy: 14, blur: 16, alpha: .5 });
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-20, -22, 9, 5, -.6, 0, 7); c.fill(); c.restore(); }
const BOY = (x, a, dy) => ({ im: IM.boysit, x, ax: 440 / 1024, ay: 930 / 1536, a, dy }), GIRL = (x, a, dy) => ({ im: IM.girlsit, x, ax: 410 / 1024, ay: 880 / 1536, a, dy, s: .47 });
C.park = (c, t) => {
  c.save(); cam(c, 1 + .05 * E.io3(prog(t, 5.15, 4.3)), 540, 1150); backdrop(c, t, { t0: 5.15, arrive: true });
  const sp = Math.sin(Math.PI * prog(t, K.special - .1, 1.1)); glow(c, 540, 1080, 560, '255,226,160', .3 * sp, 'screen');
  const tl = K.ilanti + .25, p = prog(t, tl - .3, .3), dy = -1000 * Math.pow(1 - p, 2), sq = 1 - .09 * Math.sin(Math.PI * prog(t, tl, .17));
  if (t >= tl - .3) benchGroup(c, t, { legs: 1, dy, sq });
  ground(c); pigeon(c, t, { land: K.normal, pecks: [K.bench1, K.anipistundi] }); bushes(c, t, 1, 300 * (1 - E.back(prog(t, 5.2, .45))));
  leaf(c, t, 5.9, 3.5); c.restore();
};
function seesaw(c, t, o) {   // shared by sit1 / sit2 / both
  benchGroup(c, t, { legs: o.legs, dy: o.dy }); ground(c);
  if (o.piv !== undefined) { const pp = E.back(prog(t, o.piv, .32), 1.3); if (pp > 0) { c.save(); c.translate(0, 260 * (1 - pp)); pivot(c, HUB[0], HUB[1] + (o.dy || 0), clamp(pp * 4)); c.restore(); } }
  else pivot(c, HUB[0], HUB[1]);
  benchTop(c, t, o);
}
C.sit1 = (c, t) => {
  c.save(); cam(c, 1.05 + .04 * E.io3(prog(t, 11.25, 3)), 540, 1150); backdrop(c, t, { t0: 9.45 });
  const kt = K.kurchunte1, th = -7 * DEG * E.back(prog(t, kt + .02, .5), 1.4), dy = 16 * Math.sin(Math.PI * prog(t, K.single + .02, .5)) * (t < K.single + .4 ? 1 : 0);
  const sitA = clamp((t - (kt - .08)) / .06), sitDy = -40 * (1 - E.back(prog(t, kt - .08, .22)));
  seesaw(c, t, { legs: { t0: K.single + .04 }, piv: K.single + .4, dy, th, riders: [BOY(-250, sitA, sitDy)] });
  walker(c, IM.boywalk, t, 12.0, 1.48, -260, 290, 1406 / 1536, 1 - sitA);
  pigeon(c, t, { land: 0, off: K.single + .02 }); bushes(c, t); c.restore();
};
C.sit2 = (c, t) => {
  c.save(); cam(c, 1.09 + .03 * E.io3(prog(t, 16.45, 2)), 540, 1150); backdrop(c, t, { t0: 9.45 });
  const kt = K.kurchuntaru, u = t - (kt + .04), th = u < 0 ? -7 * DEG : -7 * DEG * Math.exp(-3.2 * u) * Math.cos(8.5 * u);
  const sitA = clamp((t - (kt - .08)) / .06), sitDy = -40 * (1 - E.back(prog(t, kt - .08, .22)));
  seesaw(c, t, { th, riders: [BOY(-250, 1, 0), GIRL(255, sitA, sitDy)] });
  walker(c, IM.girlwalk, t, 16.5, 1.25, 1330, 800, 1400 / 1536, 1 - sitA);
  bushes(c, t); const hp = prog(t, kt + .3, .35); heart(c, 540, 700 - 50 * E.out3(hp), 1.5 * E.back(hp, 2), clamp((1 - prog(t, 18.3, .15)) * 1));
  c.restore();
};

// ---------------------------------------------------------------- the real clip (muted), freeze, red curtains
const BF = { i: -1, im: null };
async function loadBench(t) { const i = clamp(Math.floor((t - 18.45) * 60 + 1e-6), 0, 146) | 0; if (BF.i !== i) { const im = new Image(); im.src = `frames/bench/${String(i).padStart(4, '0')}.jpg`; await im.decode().catch(() => {}); BF.im = im; BF.i = i; } }
const FREEZE = 18.45 + 146 / 60;
function curtains(c, p, t, tc) {   // p 0 open .. 1 closed; bottoms lag and sway
  const im = IM.curtain, s = 700 / 858, w = im.width * s, h = im.height * s, sway = t > tc ? .05 * Math.exp(-(t - tc) * 5) * Math.sin((t - tc) * 15) : 0;
  for (const side of [-1, 1]) { const edge = side < 0 ? lerp(-20, 590, p) : lerp(1100, 490, p); c.save(); c.translate(edge, WY - 40); c.transform(1, 0, side * (sway - .04 * Math.sin(Math.PI * p)), 1, 0, 0); if (side > 0) c.scale(-1, 1);
    D.withShadow(c, k => k.drawImage(im, -w + 14 * s, 0, w, h), { dx: side * -18, dy: 10, blur: 40, alpha: .55 }); c.restore(); }
  if (p > .9) { const gr = c.createLinearGradient(500, 0, 580, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, `rgba(0,0,0,${.35 * (p - .9) * 10})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(500, WY, 80, WH); }
}
C.clip = (c, t) => {
  const s = 1 + .045 * E.io3(prog(t, FREEZE, 1.2)); c.save(); cam(c, s, 540, 960); if (BF.im) c.drawImage(BF.im, 0, WY, 1080, WH); c.restore();
  flash(c, .5 * (1 - prog(t, FREEZE, .14)) * (t >= FREEZE ? 1 : 0));
  const tc = K.em - .02, p = clamp(E.back(prog(t, tc, .5), 1.1), 0, 1.02); if (p > 0) curtains(c, Math.min(1, p), t, tc + .5);
};

// ---------------------------------------------------------------- phones aside -> two people talking on the bench
function phoneDraw(c, t, x, y, s, rot, off, scr) {
  const im = off ? IM.phone_off : IM.phone; prop(c, im, x, y, s, { rot, sh: { dx: 24, dy: 34, blur: 46, alpha: .5 } });
  if (off || scr <= 0) return; const x0 = 300, y0 = 206, w = 444, h = 1044, o = scr % h;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.translate(-512, -768); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  c.drawImage(im, x0, y0 + o, w, h - o, x0, y0, w, h - o); c.drawImage(im, x0, y0, w, o, x0, y0 + h - o, w, o); c.restore();
}
function bubble(c, x, y, tx, ty, t, t0) { const p = E.back(prog(t, t0, .3), 1.8); if (p <= 0) return; c.save(); c.translate(x, y); c.scale(p, p);
  D.withShadow(c, k => { k.fillStyle = '#fbf7ee'; D.rr(k, -100, -58, 200, 116, 50); k.fill(); k.beginPath(); k.moveTo(-26, 40); k.lineTo((tx - x) * .55, (ty - y) * .55); k.lineTo(24, 46); k.closePath(); k.fill(); }, { dx: 10, dy: 16, blur: 22, alpha: .45 });
  for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin((t - t0) * 9 - i * .9)); c.fillStyle = '#2b2b2b'; c.beginPath(); c.arc(-44 + i * 44, -2 - 10 * b, 12, 0, 7); c.fill(); }
  c.restore(); }
function phoneScene(c, t) {
  D.stage(c, WALL.amber); D.lightSweep(c, t, { period: 6, a: .12 });
  const ar = D.arrive(t, 26.12, [0, 640], .45), ap = E.io3(prog(t, K.pakkana, .42)), off = t >= K.petti;
  const scr = 280 * E.out3(prog(t, 26.3, .32)) + 300 * E.out3(prog(t, K.phones - .02, .3));
  if (!off) glow(c, 560 + 470 * ap, 980, 520, '170,205,255', .14 * (1 - ap), 'screen');
  phoneDraw(c, t, 560 + ar.x + 470 * ap, 980 + ar.y + 60 * ap, .76 * (1 - .16 * ap), .32 * ap, off, scr);
  dark(c, .22 * prog(t, K.petti, .3));
}
function bothScene(c, t) {
  c.save(); cam(c, 1.0 + .06 * E.io3(prog(t, K.real, 2.8)), 540, 1100); backdrop(c, t, { t0: K.real - 3, wall: WALL.dusk });
  seesaw(c, t, { th: 0, riders: [{ im: IM.both, x: 0, ax: 590 / 1199, ay: 815 / 1312, a: 1, s: .56 }] }); bushes(c, t);
  bubble(c, 300, 560, 410, 700, t, K.meet - .02); bubble(c, 790, 590, 690, 720, t, K.matladukovadam - .02); c.restore();
}
C.phone = (c, t) => { const tw = K.real - .1; if (t < tw) phoneScene(c, t); else if (t < tw + .14) D.tornWipe(c, k => phoneScene(k, t), k => bothScene(k, t), prog(t, tw, .14), 9); else bothScene(c, t); };

// ---------------------------------------------------------------- overlay above his face: the dive's bloom, curtains opening, heartbeat edges, the follow button
function overlay(c, t, sc) {
  if (sc.id === 'f1') flash(c, .9 * (1 - E.out3(prog(t, sc.t0, .18))));
  if (sc.id === 'f4') { const p = E.io3(prog(t, sc.t0 + .02, .55)); if (p < 1) curtains(c, 1 - p, t, sc.t0 + .02); }
  if (sc.id === 'f5') { const b = clamp(beat(t)); if (b > .01) { const g = c.createRadialGradient(540, 960, 420, 540, 960, 900); g.addColorStop(0, 'rgba(210,30,60,0)'); g.addColorStop(1, `rgba(210,30,60,${.42 * b})`); c.fillStyle = g; c.fillRect(0, WY, W, WH); } }
  if (sc.id === 'f6') {
    const cm = camAt(t, sc), y = Math.min(cm.chin + 130, 1470), p = E.back(prog(t, K.follow - .05, .32), 1.6), pr = Math.sin(Math.PI * prog(t, K.chesko - .04, .16)), done = t >= K.chesko + .03;
    if (p > 0) { c.save(); c.translate(540, y); c.scale(p * (1 - .08 * pr), p * (1 - .08 * pr));
      D.withShadow(c, k => { k.fillStyle = done ? '#f4f0e6' : '#FFD60A'; D.rr(k, -230, -66, 460, 132, 66); k.fill(); }, { dx: 10, dy: 18, blur: 30, alpha: .5 });
      c.fillStyle = 'rgba(255,255,255,.25)'; D.rr(c, -214, -58, 428, 40, 30); c.fill();
      c.strokeStyle = '#151515'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath();
      if (done) { c.moveTo(-160, 2); c.lineTo(-138, 24); c.lineTo(-100, -22); } else { c.moveTo(-160, 0); c.lineTo(-108, 0); c.moveTo(-134, -26); c.lineTo(-134, 26); }
      c.stroke(); c.fillStyle = '#151515'; c.font = '700 64px Mont'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('Follow', -76, 4); c.restore(); }
    const rp = prog(t, K.chesko, .5); if (rp > 0 && rp < 1) { c.save(); c.strokeStyle = `rgba(255,214,10,${.7 * (1 - rp)})`; c.lineWidth = 6; D.rr(c, -230 - 60 * rp + 540, y - 66 - 40 * rp, 460 + 120 * rp, 132 + 80 * rp, 66 + 40 * rp); c.stroke(); c.restore(); }
  }
}

// ---------------------------------------------------------------- frame
window.init = async (tl) => {
  TL = tl; K = tl.K; FPS = tl.fps; SPEAKER = new Set(tl.speaker); PUNS = PUN(); CV = document.getElementById('cv'); X = CV.getContext('2d'); OV = document.getElementById('ov'); XO = OV.getContext('2d');
  await Promise.all(NAMES.map(n => new Promise((ok, no) => { const im = new Image(); im.onload = () => { IM[n] = im; ok(); }; im.onerror = () => no(new Error('img ' + n)); im.src = `img/${n}.png`; })));
  await Promise.all(['400 80px Anton', '700 50px Mont', '400 50px Mont', '400 80px GV', 'italic 500 60px CorI'].map(f => document.fonts.load(f)));
  const tex = im => { const k = canvas(im.width, im.height), x = k.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data; };
  MAPD = tex(IM.mapday); MAPN = tex(IM.mapnight); TW = IM.mapday.width; TH = IM.mapday.height;
  makeGrain(); LKEL = $('div', 'lk', document.getElementById('Lcap'));
};
window.renderAt = async t => {
  const i = Math.round(t * FPS); document.getElementById('turb').setAttribute('seed', 1 + (i >> 1) % 97);
  const sc = TL.scenes.find(x => t >= x.t0 && t < x.t1) || TL.scenes[TL.scenes.length - 1], spk = SPEAKER.has(sc.id);
  show(document.getElementById('Lmain'), spk); CV.style.display = spk ? 'none' : 'block';
  const pk = sc.t0 === 0 ? 1 : prog(t - sc.t0, 0, .14);                       // cut punch inside the window: a short zoom-blur into every new scene
  for (const id of ['Pbg', 'Pmain']) { const e = document.getElementById(id); e.style.transform = pk < 1 ? `scale(${lerp(1.07, 1, outCubic(pk))})` : ''; e.style.filter = pk < 1 ? `blur(${lerp(12, 0, outCubic(pk))}px)` : ''; }
  if (spk) await drawSpeaker(t, sc);
  else { if (sc.id === 'clip') await loadBench(t); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.filter = 'none'; X.clearRect(0, 0, W, H);
    C[sc.id](X, t); grain(X, t, sc.id === 'clip' ? .05 : .10); if (sc.id !== 'clip') D.paperOverlay(X); }
  XO.setTransform(1, 0, 0, 1, 0, 0); XO.clearRect(0, 0, W, H); overlay(XO, t, sc);
  drawLockups(t);
  await Promise.all([...document.images].filter(im => im.offsetParent !== null && !im.complete).map(im => im.decode().catch(() => {})));
};
