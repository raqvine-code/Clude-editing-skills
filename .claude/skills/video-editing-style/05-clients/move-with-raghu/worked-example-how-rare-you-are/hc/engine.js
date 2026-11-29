// "How rare you are" (Move with Raghu, 41 s): every frame is a pure function of time, renderAt(t).
// Plan approved 2026-11-29 (storyboard 1/2, the cinematic scientific version). One idea: a single dot of light
// (the Earth, the dot named YOU, the egg, the first cell, the small Earth at the end). Motion-graphics profile M2.
// Owner's rules: no BGM, no grade, never text on his face, two lines at most per phrase, his face first, straight lines.
'use strict';
const $ = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), prog = (t, t0, d) => clamp((t - t0) / Math.max(1e-4, d));
const lerp = (a, b, p) => a + (b - a) * p, outCubic = p => 1 - Math.pow(1 - p, 3), inCubic = p => p * p * p, inOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const outBack = (p, s = 1.5) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
const smooth = (a, b, x) => { const q = clamp((x - a) / (b - a)); return q * q * (3 - 2 * q); };
const TAU = Math.PI * 2;
function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
let TL, K, FPS, comps = [], CV, X;
const L = {};
const show = (el, on) => { el.style.display = on ? 'block' : 'none'; };
async function setImg(el, src) { if (el._src === src) return; el._src = src; el.src = src; try { await el.decode(); } catch (e) {} }
const SRC_FPS = 30, frameMain = t => `frames/main/${String(Math.max(0, Math.min(TL.src_frames - 1, Math.floor(t * SRC_FPS + 1e-6)))).padStart(5, '0')}.jpg`;
function rise(el, t, t0, d = .3, dy = 40) { const p = outCubic(prog(t, t0, d)); el.style.opacity = t < t0 ? 0 : p; el.style.transform = `translateY(${lerp(dy, 0, p)}px)`; el.style.filter = p < 1 ? `blur(${lerp(8, 0, p)}px)` : 'none'; }
function fade(el, t, t0, t1, d = .25) { el.style.opacity = t < t0 ? 0 : Math.min(outCubic(prog(t, t0, d)), 1 - prog(t, t1 - d, d)); }

// ---------------------------------------------------------------- his picture: the 1080x1349 window as shot, face-centred push-ins and punches on key words
const WY = 257, WH = 1349;
const PUSH = { hook: [1.0, 1.05], inka: [1.03, 1.07], notall: [1.0, 1.02], easy: [1.02, 1.06], follow: [1.0, 1.04] };
const PUN = () => ({ hook: [[K.rare, .06], [K.telusa, .02]], inka: [[K.puttadaniki, .05]], notall: [[K.not, .05], [K.all, .11]],
  easy: [[K.dorakadu, .07], [K.hard - .06, 0], [K.hard, .05], [K.nee2 - .06, 0], [K.care, .05]], follow: [[K.follow, .05], [K.next, 0]] });
let PUNS = null;
function camAt(t, sc) {
  const i = Math.min(TL.src_frames - 1, Math.floor(t * SRC_FPS + 1e-6)), f = TL.face, cx = f.cx[i], cy = f.cy[i], fw = f.fw[i];
  const [p0, p1] = PUSH[sc.id] || [1, 1]; let p = lerp(p0, p1, inOut(prog(t, sc.t0, sc.t1 - sc.t0)));
  let z = 0; for (const [tp, lv] of (PUNS[sc.id] || [])) { if (t < tp - .05) break; const prev = z; z = lerp(prev, lv, inOut(prog(t, tp - .05, .16))); }
  const s = p * (1 + z);
  const x = clamp(cx - cx * s, 1080 - 1080 * s, 0), y = WY + clamp(cy - cy * s, WH - WH * s, 0);
  return { s, x, y, chin: y + (cy + 0.62 * fw) * s };
}
async function drawSpeaker(t, sc) {
  const m = document.getElementById('main'); await setImg(m, frameMain(t));
  const c = camAt(t, sc); m.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;
  document.getElementById('Lmain').style.clipPath = `inset(${WY}px 0 ${1920 - WY - WH}px 0)`;
}
const FACE_GAP = 46;
function chinMax(t0, t1) { let m = 0; for (let t = t0; t <= t1; t += 1 / 30) { const s2 = TL.scenes.find(x => t >= x.t0 && t < x.t1); if (s2 && SPEAKER.has(s2.id)) m = Math.max(m, camAt(t, s2).chin); } return m; }

// ---------------------------------------------------------------- phrase lockups, built word by word as he says them
let LKEL = null;
function drawLockups(t) {
  const L0 = (TL.lockups || []).find(x => t >= x.t0 - .03 && t < x.t1);
  if (!L0) { LKEL.style.display = 'none'; return; }
  LKEL.style.display = 'block';
  if (LKEL._l !== L0) { LKEL._l = L0; LKEL.innerHTML = ''; const n = L0.lines.length, dx = n === 2 ? [-34, 44] : [0];
    L0.els = []; L0.lines.forEach((ln, j) => { const row = $('div', 'lkl', LKEL); row.style.marginLeft = (2 * dx[j]) + 'px';
      const prevScriptOnly = j && L0.lines[j - 1].every(w => w[2].startsWith('s')), hasB = k => L0.lines[k].some(w => w[2].startsWith('B'));
      if (j) row.style.marginTop = prevScriptOnly ? '6px' : (hasB(j - 1) || hasB(j)) ? '-14px' : '-2px';   // small words over small words need their own air
      ln.forEach(([tw, w, role]) => { const r = role.replace('*', ''), e = $('span', 'lkw ' + r + (role.includes('*') ? ' y' : ''), row, w); L0.els.push([tw, e, r]); }); });
    const sc = TL.scenes.find(x => L0.t0 + .05 >= x.t0 && L0.t0 + .05 < x.t1), spk = sc && SPEAKER.has(sc.id);
    LKEL.className = 'lk' + (spk ? '' : ' sci');
    LKEL.style.transform = 'none'; LKEL.style.top = '0px'; const h0 = LKEL.getBoundingClientRect().height;
    const w0 = Math.max(...[...LKEL.querySelectorAll('.lkl')].map(r => { const a = [...r.children].map(e => e.getBoundingClientRect()); return a.length ? Math.max(...a.map(b => b.right)) - Math.min(...a.map(b => b.left)) + Math.abs(parseFloat(r.style.marginLeft) || 0) : 0; }));
    let k = Math.min(L0.scale || 1, 1000 / w0), top;
    if (spk) { const floor = sc.id === 'follow' ? 1625 : 1840, lim = chinMax(L0.t0, L0.t1) + FACE_GAP; top = Math.max(lim, 1150); if (top + h0 * k > floor) k = Math.max(.7, (floor - top) / h0); L0._chin = lim; }
    else top = L0.y - h0 * k / 2;
    LKEL.style.transformOrigin = '50% 0'; LKEL.style.transform = `scale(${k})`; LKEL.style.top = top + 'px'; L0._top = top; L0._h = h0 * k; }
  const lw = Math.max(...L0.lines.flat().map(w => w[0])), xs = Math.min(L0.t1 - .02, Math.max(L0.t1 - .14, lw + .12)), ex = prog(t, xs, L0.t1 - xs);   // the last word always gets 0.12 s before the fade
  LKEL.style.opacity = 1 - ex; LKEL.style.filter = ex > 0 ? `blur(${8 * ex}px)` : 'none';
  L0.els.forEach(([tw, e, r]) => { const t0 = tw - .04;
    if (r === 's') { const p = outCubic(prog(t, t0, .38)), x = lerp(-16, 124, p), m = p >= 1 ? 'none' : `linear-gradient(90deg, #000 ${x - 14}%, rgba(0,0,0,.35) ${x - 4}%, transparent ${x}%)`;
      e.style.webkitMaskImage = m; e.style.opacity = t < t0 ? 0 : 1; }
    else if (r === 'B' || r === 'b') { const p = prog(t, t0, .24); e.style.opacity = t < t0 ? 0 : clamp((t - t0) / .05); e.style.transform = `scale(${lerp(1.16, 1, outBack(p, 1.2))})`; }
    else if (r === 'i') { const p = outCubic(prog(t, t0, .26)); e.style.opacity = t < t0 ? 0 : p; e.style.transform = `translateX(${lerp(-26, 0, p)}px)`; }
    else { const p = outCubic(prog(t, t0, .2)); e.style.opacity = t < t0 ? 0 : p; e.style.transform = `translateY(${lerp(16, 0, p)}px)`; e.style.filter = p < 1 ? `blur(${lerp(6, 0, p)}px)` : 'none'; } });
}

// ---------------------------------------------------------------- the Earth: NASA Blue Marble map on a lit sphere, rendered per pixel (real rotation, axial tilt, limb glow)
let TEX = null, TW = 0, TH = 0, LAVA = null;
const LW = 512, LH = 256;
function hash3(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (a, b, d) => hash3(xi + a, yi + b, zi + d);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w); }
function buildLava() { LAVA = new Float32Array(LW * LH);
  for (let j = 0; j < LH; j++) { const lat = Math.PI * (.5 - (j + .5) / LH); for (let i = 0; i < LW; i++) { const lon = TAU * ((i + .5) / LW - .5), x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon);
    let n = 0, a = .5, f = 2.2; for (let o = 0; o < 5; o++) { n += a * vnoise(x * f + 11, y * f + 7, z * f + 3); a *= .5; f *= 2.1; } LAVA[j * LW + i] = n / .97; } } }
const SPH = document.createElement('canvas'), SG = SPH.getContext('2d');
const LD = (() => { const v = [-.58, -.46, .67], n = Math.hypot(...v); return v.map(a => a / n); })();
function sphere(ctx, cx, cy, R, rot, o = {}) {
  if (R < 1.5) return; const cool = o.cool == null ? 1 : o.cool, glowE = o.glow == null ? 1 : o.glow;
  const mt = ctx.getTransform(), sk = Math.hypot(mt.a, mt.b), d = Math.max(4, Math.min(900, Math.ceil(2 * R * sk))); SPH.width = d; SPH.height = d;
  const im = SG.createImageData(d, d), px = im.data, tilt = .41, ct = Math.cos(tilt), st = Math.sin(tilt), hd = d / 2;
  for (let j = 0; j < d; j++) { const ny = (j + .5) / hd - 1;
    for (let i = 0; i < d; i++) { const nx = (i + .5) / hd - 1, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
      const nz = Math.sqrt(1 - r2), tx = nx * ct - ny * st, ty = nx * st + ny * ct;
      const lat = Math.asin(clamp(-ty, -1, 1)), lon = Math.atan2(tx, nz) + rot;
      let u = lon / TAU + .5; u -= Math.floor(u); const v = .5 - lat / Math.PI;
      const fx = u * (TW - 1), fy = v * (TH - 1), x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % TW, y1 = Math.min(TH - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
      const i00 = (y0 * TW + x0) * 4, i10 = (y0 * TW + x1) * 4, i01 = (y1 * TW + x0) * 4, i11 = (y1 * TW + x1) * 4;
      let r = 0, g = 0, b = 0;
      { const w00 = (1 - ax) * (1 - ay), w10 = ax * (1 - ay), w01 = (1 - ax) * ay, w11 = ax * ay;
        r = TEX[i00] * w00 + TEX[i10] * w10 + TEX[i01] * w01 + TEX[i11] * w11; g = TEX[i00 + 1] * w00 + TEX[i10 + 1] * w10 + TEX[i01 + 1] * w01 + TEX[i11 + 1] * w11; b = TEX[i00 + 2] * w00 + TEX[i10 + 2] * w10 + TEX[i01 + 2] * w01 + TEX[i11 + 2] * w11; }
      const dif = Math.max(0, nx * LD[0] + ny * LD[1] + nz * LD[2]), sh = .03 + .97 * Math.pow(dif, .85);
      const ocean = b > r * 1.25 && b > g ? 1 : 0, hz = LD[2] + 1, hn = Math.hypot(LD[0], LD[1], hz), hv = (nx * LD[0] + ny * LD[1] + nz * hz) / hn, spec = ocean * .55 * Math.pow(Math.max(0, hv), 60) * 255;
      const limb = Math.pow(1 - nz, 2.2) * (.25 + .9 * dif);
      r = r * sh + spec + 70 * limb; g = g * sh + spec + 120 * limb; b = b * sh + spec + 255 * limb;
      if (cool < 1) {                                                         // molten: emissive lava with a crust that spreads as it cools
        const li = ((v * (LH - 1)) | 0) * LW + ((u * (LW - 1)) | 0), n = LAVA[li], m = clamp((cool * 1.45 - .25 - n) * 7), crack = Math.exp(-Math.pow((cool * 1.45 - .25 - n) * 9, 2));
        const hot = .55 + .45 * Math.sin(n * 30 + rot * 3);
        const lr = 255, lg = 70 + 120 * hot * (1 - cool), lb = 18 + 30 * hot * (1 - cool);
        const crust = Math.min(1, m * 1.0), kr = lerp(48 * sh, r, smooth(.55, 1, cool)), kg = lerp(36 * sh, g, smooth(.55, 1, cool)), kb = lerp(30 * sh, b, smooth(.55, 1, cool));
        r = lerp(lr, kr, crust) + 255 * crack * (1 - cool) * .8; g = lerp(lg, kg, crust) + 120 * crack * (1 - cool) * .8; b = lerp(lb, kb, crust) + 20 * crack * (1 - cool);
      }
      const e = (1 - Math.sqrt(r2)) * hd, a = clamp(e * 1.2), k = (j * d + i) * 4;
      px[k] = r; px[k + 1] = g; px[k + 2] = b; px[k + 3] = 255 * a; } }
  SG.putImageData(im, 0, 0);
  if (glowE > 0) { const gl = ctx.createRadialGradient(cx, cy, R * .92, cx, cy, R * 1.28); const c1 = cool < 1 ? `rgba(255,${(110 + 60 * cool) | 0},40,${.55 * (1 - cool * .5) * glowE})` : `rgba(90,160,255,${.42 * glowE})`;
    gl.addColorStop(0, c1); gl.addColorStop(1, 'rgba(60,120,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, TAU); ctx.fill(); }
  ctx.drawImage(SPH, cx - R, cy - R, 2 * R, 2 * R);
}

// ---------------------------------------------------------------- shared backdrops
const STARS = (() => { const r = rnd(5); return [...Array(420)].map(() => [r() * 1080, r() * 1920, r() < .85 ? .6 + r() * .9 : 1.4 + r() * 1.2, .25 + r() * .7, r() * TAU]); })();
function stars(ctx, t, a = 1, par = 0, cx = 540, cy = 960, sc = 1) {
  ctx.save(); ctx.fillStyle = '#fff';
  for (const [x, y, r, o, ph] of STARS) { const X0 = cx + (x - cx) * (1 + par * (sc - 1)), Y0 = cy + (y - cy) * (1 + par * (sc - 1));
    ctx.globalAlpha = a * o * (.75 + .25 * Math.sin(t * 2.1 + ph)); ctx.beginPath(); ctx.arc(X0, Y0, r, 0, TAU); ctx.fill(); }
  ctx.restore(); }
function bg(ctx, c0, c1) { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); }
function glow(ctx, x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

// ---------------------------------------------------------------- scenes
const C = {};
// 2+3: Earth forms from dust (4.54 billion years ago), cools into the real Earth, then the camera pulls back to the Sun: the habitable zone
C.space = sc => {
  const kick = $('div', 'kick', L.text, '4.54 BILLION YEARS AGO'); kick.style.top = '250px';
  const hz = $('div', 'kick', L.text, 'THE HABITABLE ZONE'); hz.style.cssText += ';top:178px;color:#3ddc84';
  const dist = $('div', 'tag', L.text, '<span style="font:800 50px/1 Mont;color:#FFD60A;letter-spacing:-.01em" class="dv">0</span><span style="font:700 34px/1 Mont;color:#FFD60A"> million km</span><div style="font:600 24px/1.5 Mont;color:#9aa3b5;letter-spacing:.2em">EARTH TO SUN</div>');
  dist.style.cssText += ';left:572px;top:1400px';
  const ven = $('div', 'tag', L.text, '<span style="color:#ff8a7a">VENUS</span><b>464°C</b><span style="color:#ff8a7a">too hot</span>'); ven.style.cssText += ';left:62px;top:1500px';
  const mar = $('div', 'tag', L.text, '<span style="color:#9cc4ff">MARS</span><b>−65°C</b><span style="color:#9cc4ff">too cold</span>'); mar.style.cssText += ';right:60px;top:700px;text-align:right';
  const r = rnd(11), D = [...Array(1500)].map(() => { const r0 = 360 + r() * 330, u = r(); return [r0, r() * TAU, .55 + .9 * r(), Math.sqrt(u), r() * 2 - 1, r(), 1 + 2.4 * r()]; });
  const SUNY = 2280, ORB = [[900, '#ff6a5a', true, -1.947], [1290, '#3ddc84', false, -Math.PI / 2], [1680, '#7fb6ff', true, -1.362]];
  return t => {
    [kick, hz, dist, ven, mar].forEach(e => show(e, 1));
    const ctx = X; bg(ctx, '#020307', '#05060c');
    const pb = inOut(prog(t, K.sunki - .05, 1.05)), zi = inOut(prog(t, K.life1 - .1, 2.1)), zs = 1 + 1.5 * zi;     // pull back to the Sun, then push in on Earth
    const ex = 540, ey = lerp(870, 990, pb), eR = lerp(330, 88, pb), rot = .9 + .32 * (t - sc.t0);
    stars(ctx, t, .9, .4, ex, ey, zs);
    ctx.save(); ctx.translate(ex, ey); ctx.scale(zs, zs); ctx.translate(-ex, -ey);
    // the Sun rises from below as the camera pulls back
    if (pb > 0) { const sy = lerp(SUNY + 700, SUNY, pb), a = pb;
      glow(ctx, 540, sy, 1150, 'rgba(255,170,60,A)', .22 * a); glow(ctx, 540, sy, 760, 'rgba(255,200,90,A)', .55 * a);
      const g = ctx.createRadialGradient(540, sy, 0, 540, sy, 560); g.addColorStop(0, `rgba(255,248,215,${a})`); g.addColorStop(.62, `rgba(255,205,70,${a})`); g.addColorStop(1, 'rgba(255,140,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(540, sy, 560, 0, TAU); ctx.fill();
      // habitable band, lit only around Earth on "perfect"
      const hb = outCubic(prog(t, K.perfect - .05, .5));
      if (hb > 0) { ctx.strokeStyle = `rgba(61,220,132,${.17 * hb})`; ctx.lineWidth = 234; ctx.beginPath(); ctx.arc(540, sy, 1290, 0, TAU); ctx.stroke(); }
      // three orbits draw in
      ORB.forEach(([R0, col, dash, ang], k) => { const q = outCubic(prog(t, K.sunki + .25 + k * .12, .55)); if (q <= 0) return;
        ctx.strokeStyle = col; ctx.globalAlpha = .85 * a; ctx.lineWidth = dash ? 2.4 : 3.6; ctx.setLineDash(dash ? [9, 14] : []);
        ctx.beginPath(); ctx.arc(540, sy, R0, ang - Math.PI * q, ang + Math.PI * q); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; });
      // Venus and Mars
      const pv = outBack(prog(t, K.sunki + .5, .4), 1.4), pm = outBack(prog(t, K.sunki + .62, .4), 1.4);
      const vx = 540 + 900 * Math.cos(-1.947), vy = sy + 900 * Math.sin(-1.947), mx = 540 + 1680 * Math.cos(-1.362), my = sy + 1680 * Math.sin(-1.362);
      if (pv > 0) { glow(ctx, vx, vy, 80, 'rgba(255,140,90,A)', .35); const g2 = ctx.createRadialGradient(vx - 9, vy - 9, 2, vx, vy, 28 * pv); g2.addColorStop(0, '#ffe0b0'); g2.addColorStop(1, '#d9773e'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(vx, vy, 28 * pv, 0, TAU); ctx.fill(); }
      if (pm > 0) { glow(ctx, mx, my, 64, 'rgba(255,120,80,A)', .25); const g3 = ctx.createRadialGradient(mx - 7, my - 7, 2, mx, my, 22 * pm); g3.addColorStop(0, '#f2a77a'); g3.addColorStop(1, '#a8452a'); ctx.fillStyle = g3; ctx.beginPath(); ctx.arc(mx, my, 22 * pm, 0, TAU); ctx.fill(); }
      // the distance: one straight measuring line from the Sun to Earth, counted on "distance"
      const ml = outCubic(prog(t, K.distance - .1, .5)); if (ml > 0) { const y0 = sy - 575, y1 = ey + eR + 22; ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = 3; ctx.globalAlpha = .9;
        ctx.beginPath(); ctx.moveTo(540, y0); ctx.lineTo(540, lerp(y0, y1, ml)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(522, y0); ctx.lineTo(558, y0); ctx.stroke(); if (ml >= 1) { ctx.beginPath(); ctx.moveTo(522, y1); ctx.lineTo(558, y1); ctx.stroke(); } ctx.globalAlpha = 1; }
    }
    // dust disc -> clumps -> molten ball (before the pull-back)
    const cf = prog(t, sc.t0, 1.35), ce = inCubic(cf), bR = 330 * outCubic(prog(t, sc.t0 + .35, 1.15));
    if (cf < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [r0, a0, w, u, zz, c, s] of D) { const rr = lerp(r0, bR * .92 * u, ce), a = a0 + w * (t - sc.t0) * (1 + 2.5 * ce), fl = lerp(.26, 1, ce);
        const x = ex + rr * Math.cos(a), y = ey + rr * Math.sin(a) * fl + zz * 30 * (1 - ce); ctx.globalAlpha = (1 - cf * cf) * (.35 + .5 * c);
        ctx.fillStyle = c < .5 ? '#ffb347' : c < .8 ? '#ff7b2e' : '#ffe2a8'; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
      ctx.restore(); }
    const cool = smooth(sc.t0 + 1.0, K.miracle + .05, t);
    if (bR > 2) { if (cool < 1) glow(ctx, ex, ey, eR * 1.9, 'rgba(255,120,40,A)', .5 * (1 - cool)); sphere(ctx, ex, ey, pb > 0 ? eR : bR * eR / 330, rot, { cool, glow: 1 }); }
    // the miracle: a rim flash when the Earth is complete
    const fl = prog(t, K.miracle - .05, .7); if (fl > 0 && fl < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, ex, ey, eR * (1.2 + .6 * fl), 'rgba(140,200,255,A)', .5 * (1 - fl)); ctx.restore(); }
    // yellow ring: our planet, the dot that carries the story
    const yr = outCubic(prog(t, K.distance - .1, .4)); if (yr > 0) { ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = 4; ctx.globalAlpha = yr * (1 - .5 * zi); ctx.beginPath(); ctx.arc(ex, ey, eR + 16 + 6 * Math.sin(t * 5), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    // life: soft glints on the planet
    const lf = prog(t, K.life1 - .05, 1.6); if (lf > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rr = rnd(3);
      for (let j = 0; j < 34; j++) { const a = rr() * TAU, d = Math.sqrt(rr()) * .82 * eR, p = clamp(lf * 1.6 - rr() * .6), x = ex + d * Math.cos(a), y = ey + d * Math.sin(a), k = Math.sin(Math.PI * p), z = 3 + 3 * rr();
        if (k <= 0) continue; glow(ctx, x, y, z * 2.4, 'rgba(170,255,200,A)', .55 * k); ctx.fillStyle = `rgba(235,255,240,${.9 * k})`; ctx.fillRect(x - z * 1.6, y - .6, z * 3.2, 1.2); ctx.fillRect(x - .6, y - z * 1.6, 1.2, z * 3.2); }
      glow(ctx, ex, ey, eR * 1.5, 'rgba(80,230,150,A)', .16 * smooth(0, .3, lf)); ctx.restore(); }
    ctx.restore();
    fade(kick, t, sc.t0 + .15, K.sunki); fade(hz, t, K.perfect - .1, K.life1 + .1);
    fade(dist, t, K.distance, K.life1 + .2); fade(ven, t, K.undadam - .05, K.life1 + .2); fade(mar, t, K.valla - .05, K.life1 + .2);
    dist.querySelector('.dv').textContent = (149.6 * outCubic(prog(t, K.distance, .7))).toFixed(1);
  };
};
// 4+5: the dot named YOU, then a fan chart of ancestors: 2 parents, 4, 8 ... 4,096 people twelve generations back; every line flows into YOU on "puttavu"
C.tree = sc => {
  const you = $('div', 'kick', L.text, 'YOU'); you.style.cssText += ';top:1752px;color:#FFD60A;font-weight:800;font-size:40px';
  const cnt = $('div', 'abs', L.text, '<div class="num cn">2</div><div class="kick cs" style="position:static;margin-top:10px"></div>'); cnt.style.cssText += ';left:0;width:1080px;top:140px;text-align:center';
  const YX = 540, YY = 1690, G = 12, RX = 80, RY = 170, TA = .06 * Math.PI, TB = .94 * Math.PI, r = rnd(21);
  const T = () => [K.parents1, K.parents2, K.meet2, K.meet2 + .28, K.ila, K.ila + .16, K.thousands + .1, K.thousands + .3, K.thousands + .5, K.thousands + .7, K.thousands + .9, K.thousands + 1.1];
  const nodes = [[[YX, YY]]];
  for (let g = 1; g <= G; g++) { const n = 2 ** g, lv = [];
    for (let k = 0; k < n; k++) { const th = Math.PI - (TA + (TB - TA) * (k + .5) / n), jr = g >= 7 ? (r() - .5) * .55 : 0; lv.push([YX + RX * (g + jr) * Math.cos(th), YY - RY * (g + jr) * Math.sin(th)]); }
    nodes.push(lv); }
  const lineage = []; { let k = 2741; for (let g = G; g >= 0; g--) { lineage.push([g, k]); k = k >> 1; } }
  const cnEl = cnt.querySelector('.cn'), csEl = cnt.querySelector('.cs'), SUB = g => g === 1 ? 'PARENTS' : g === 2 ? 'GRANDPARENTS' : g === 3 ? 'GREAT-GRANDPARENTS' : `ANCESTORS · ${g} GENERATIONS`;
  const sT = t => { let gm = 1; T().forEach((tg, j) => { gm = Math.max(gm, (j + 1) * outCubic(prog(t, tg - .05, .4))); }); return Math.min(1, 1030 / (RY * gm)); };
  return t => {
    [you, cnt].forEach(e => show(e, 1));
    const ctx = X; bg(ctx, '#03050b', '#070912'); stars(ctx, t, .45);
    let s = 0; for (let j = 0; j <= 10; j++) s += sT(t + .45 * j / 10); s /= 11;                 // the camera pulls back just ahead of each new generation
    const P = ([x, y]) => [YX + (x - YX) * s, YY + (y - YY) * s];
    const Tg = T(), flow = prog(t, K.nuvvu2 - .1, K.puttavu - K.nuvvu2 + .1);
    ctx.save(); ctx.lineCap = 'round';
    for (let g = 1; g <= G; g++) { const q = outCubic(prog(t, Tg[g - 1] - .05, .4)); if (q <= 0) continue; const lv = nodes[g], pl = nodes[g - 1];
      if (g <= 9) { ctx.strokeStyle = '#cfe0ff'; ctx.globalAlpha = Math.max(.12, .7 - g * .065) * (1 - .5 * flow); ctx.lineWidth = Math.max(.7, 2.8 - g * .25);
        ctx.beginPath(); for (let k = 0; k < lv.length; k++) { const [px, py] = P(pl[k >> 1]), [cx, cy] = P(lv[k]); ctx.moveTo(px, py); ctx.lineTo(lerp(px, cx, q), lerp(py, cy, q)); } ctx.stroke(); }
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#e4edff'; const na = prog(t, Tg[g - 1] + .2, .2);
      for (let k = 0; k < lv.length; k++) { const [x, y] = P(lv[k]), rr = g <= 6 ? Math.max(2.2, (10 - g * 1.2) * Math.sqrt(s)) : 1.9; ctx.globalAlpha = (g <= 6 ? 1 : .5 + .4 * Math.sin(k * 1.7 + t * 3)) * na; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; }
    // "meet avvali": a gold line joins each pair of parents (two people had to meet)
    for (const [g, tm] of [[1, K.meet1], [2, K.meet2]]) { const q = outCubic(prog(t, tm - .04, .32)); if (q <= 0) continue; const lv = nodes[g];
      ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = 3; ctx.globalAlpha = (1 - .55 * prog(t, tm + .6, .4)) * (1 - flow);
      for (let k = 0; k < lv.length; k += 2) { const [ax, ay] = P(lv[k]), [bx, by] = P(lv[k + 1]), mx = (ax + bx) / 2, my = (ay + by) / 2;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, mx, q), lerp(ay, my, q)); ctx.moveTo(bx, by); ctx.lineTo(lerp(bx, mx, q), lerp(by, my, q)); ctx.stroke();
        const f = prog(t, tm + .25, .45); if (f > 0 && f < 1) glow(ctx, mx, my, 26 + 30 * f, 'rgba(255,214,10,A)', .7 * (1 - f)); }
      ctx.globalAlpha = 1; }
    // one lineage lights up gold on "correct time": the one path that had to be exactly right
    const lp = prog(t, K.correct - .05, .9); if (lp > 0) { ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = 3.4; ctx.globalAlpha = .95 * (1 - .6 * flow); ctx.shadowColor = 'rgba(255,214,10,.8)'; ctx.shadowBlur = 10; ctx.beginPath();
      const m = Math.floor(lp * G); for (let j = 0; j < Math.min(G, m + 1); j++) { const [g1, k1] = lineage[j], [g0, k0] = lineage[j + 1]; const [x1, y1] = P(nodes[g1][k1]), [x0, y0] = P(nodes[g0][k0]); const f = j < m ? 1 : lp * G - m; ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x0, f), lerp(y1, y0, f)); }
      ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
    // "puttavu": every line pours down into YOU
    if (flow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rr = rnd(9);
      for (let j = 0; j < 1100; j++) { const g = 1 + Math.floor(rr() * 12), k = Math.floor(rr() * 2 ** g), [x0, y0] = P(nodes[g][k]), ph = rr(), u = clamp(flow * 1.35 - ph * .35), e = inCubic(u);
        if (u <= 0 || u >= 1) continue; const x = lerp(x0, YX, e), y = lerp(y0, YY, e); ctx.fillStyle = '#FFD60A'; ctx.globalAlpha = .8 * Math.sin(Math.PI * u); ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); }
      ctx.restore(); }
    // the dot named YOU
    const yp = outBack(prog(t, sc.t0 + .02, .35), 1.6), hit = prog(t, K.puttavu - .04, .7), hk = hit > 0 ? 1 - hit : 0, yR = 22 * yp + 10 * smooth(0, 1, hit) + 8 * Math.sin(Math.PI * Math.min(1, hit * 1.6)) * (hit > 0);
    glow(ctx, YX, YY, 110 + 160 * hk, 'rgba(255,214,10,A)', .35 + .5 * hk);
    ctx.fillStyle = '#FFD60A'; ctx.beginPath(); ctx.arc(YX, YY, yR, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,10,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(YX, YY, yR + 18, 0, TAU); ctx.stroke();
    if (hit > 0 && hit < 1) { ctx.strokeStyle = `rgba(255,214,10,${1 - hit})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(YX, YY, yR + 30 + 300 * outCubic(hit), 0, TAU); ctx.stroke(); }
    ctx.restore();
    rise(you, t, sc.t0 + .1, .3, 16);
    const shown = Tg.filter(x => t >= x - .05).length; cnt.style.opacity = prog(t, K.parents1 - .05, .25);
    if (cnt._g !== shown) { cnt._g = shown; cnEl.textContent = (2 ** Math.max(1, shown)).toLocaleString('en-US'); csEl.textContent = SUB(Math.max(1, shown)); }
    const pk = prog(t, Tg[Math.max(0, shown - 1)] - .05, .22); cnEl.style.transform = `scale(${lerp(1.12, 1, outCubic(pk))})`;
    cnEl.style.color = shown >= 12 ? '#FFD60A' : '#fff';
  };
};
// 7+8: the race, then the first cell divides and a heartbeat begins
function swimmer(ctx, x, y, a, s, t, ph, col, al) {
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, L0 = 92 * s;
  ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 2.1 * s; ctx.beginPath(); ctx.moveTo(x - dx * 9 * s, y - dy * 9 * s);
  for (let k = 1; k <= 12; k++) { const u = k / 12, w = 10 * s * u * Math.sin(ph + t * 15 - u * 7); ctx.lineTo(x - dx * (9 * s + L0 * u) + nx * w, y - dy * (9 * s + L0 * u) + ny * w); }
  ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 11 * s, 7.5 * s, a, 0, TAU); ctx.fill(); }
function cellBall(ctx, x, y, r, a = 1) { if (r < 1) return; ctx.globalAlpha = a; const g = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .05, x, y, r); g.addColorStop(0, '#fff4dc'); g.addColorStop(.6, '#f2bd92'); g.addColorStop(1, '#b0624a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,236,205,.55)'; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; }
C.bio = sc => {
  const mil = $('div', 'abs', L.text, '<span style="font:800 64px/1 Mont;color:#fff">MILLIONS</span>'); mil.style.cssText += ';left:56px;top:1760px';
  const win = $('div', 'abs', L.text, '<span style="font:800 64px/1 Mont;color:#FFD60A">1 WINNER</span>'); win.style.cssText += ';right:56px;top:1760px';
  const day = $('div', 'kick', L.text, ''); day.style.cssText += ';top:1280px;color:#f2d3b8';
  const r = rnd(31), SW = [...Array(560)].map(() => [40 + r() * 1000, -200 + r() * 3300, -560 + r() * 640, .5 + r() * .7, r() * TAU, .15 + r() * .6, r() * TAU]);
  const DUST = [...Array(140)].map(() => [r() * 1080, r() * 1920, 1 + r() * 3, r() * TAU, .1 + r() * .3]);
  const DIV = () => [K.brother, K.ee, K.ee + .30], HBL = () => K.hb0 - .12;
  const LAY = [[[0, 0]], [[-1, 0], [1, 0]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.9], [-1.9, 0], [1.9, 0], [0, 1.9]]];
  const RAD = [225, 160, 120, 92, 70];
  const pos16 = (() => { const p = []; for (let k = 0; k < 16; k++) { const a = k * 2.399963, d = 1.35 * Math.sqrt(k + .5); p.push([d * Math.cos(a), d * Math.sin(a)]); } return p; })();
  const beats = () => TL.beats || [];
  return t => {
    [mil, win, day].forEach(e => show(e, 1));
    const ctx = X, wn = prog(t, K.win - .02, .5), gr = inOut(prog(t, K.win + .3, .8));
    bg(ctx, '#03141a', '#020709'); glow(ctx, 540, 300, 1100, 'rgba(40,120,130,A)', .22 * (1 - gr)); glow(ctx, 540, 860, 900, 'rgba(120,60,50,A)', .25 * gr);
    // light shafts and drifting specks
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 3; j++) { const x = 220 + j * 320 + 40 * Math.sin(t * .4 + j); const g = ctx.createLinearGradient(x, 0, x + 260, 1920); g.addColorStop(0, `rgba(120,220,220,${.06 * (1 - gr)})`); g.addColorStop(1, 'rgba(120,220,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 80, 0); ctx.lineTo(x + 80, 0); ctx.lineTo(x + 420, 1920); ctx.lineTo(x + 120, 1920); ctx.fill(); }
    for (const [x, y, s, ph, a] of DUST) { ctx.globalAlpha = a; ctx.fillStyle = '#bfe8e8'; ctx.beginPath(); ctx.arc(x + 20 * Math.sin(t * .5 + ph), (y + 40 * (t - sc.t0)) % 1920, s, 0, TAU); ctx.fill(); }
    ctx.restore();
    // the egg comes into view; after the win it becomes the first cell and moves to centre
    const eY = lerp(-420, 430, outCubic(prog(t, K.cells + .4, 1.6))), ex = 540, ey = lerp(eY, 860, gr), eR = lerp(240, RAD[0], gr);
    // swimmers (millions, here 560), the gold one is followed by the camera
    const tt = t - sc.t0, sfade = 1 - prog(t, K.win, .45);
    if (sfade > 0) { ctx.save(); ctx.lineCap = 'round';
      for (const [x0, y0, dv, s, ph, al, wph] of SW) { const y = y0 + (-dv) * tt * .9 - 500 * tt * 0 , x = x0 + 34 * Math.sin(tt * 1.3 + wph) + (540 - x0) * .25 * prog(t, K.race, 1.2);
        if (y < -120 || y > 2050) continue; const a = -Math.PI / 2 + .25 * Math.cos(tt * 1.3 + wph); swimmer(ctx, x, y, a, s, t, ph, '#dfe9ff', al * sfade * (y < eY + eR + 40 ? .35 : 1)); }
      ctx.restore(); }
    // egg (with its glow ring); flash on "win"
    glow(ctx, ex, ey, eR * 1.5, 'rgba(255,210,160,A)', .22 + .4 * (wn > 0 ? 1 - wn : 0));
    ctx.save(); ctx.globalAlpha = .35 * (1 - gr); ctx.strokeStyle = '#ffe7c4'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(ex, ey, eR + 26, 0, TAU); ctx.stroke(); ctx.restore();
    const dv = DIV(), lvl = dv.filter(x => t >= x - .05).length;
    // zona (the shell the first cells stay inside)
    if (gr > 0) { ctx.save(); ctx.strokeStyle = `rgba(255,231,196,${.45 * gr})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ex, ey, 300, 0, TAU); ctx.stroke(); ctx.restore(); }
    const B0 = beats(); let pul = 0; for (const b of B0) { const d = t - b; if (d > -.02 && d < .35) pul = Math.max(pul, Math.exp(-d * 9) * (d < 0 ? 0 : 1)); }
    ctx.save(); if (pul > 0) { ctx.translate(ex, ey); ctx.scale(1 + .07 * pul, 1 + .07 * pul); ctx.translate(-ex, -ey); glow(ctx, ex, ey, 380, 'rgba(255,90,70,A)', .35 * pul); }
    if (lvl === 0) cellBall(ctx, ex, ey, eR);
    else { const q = outBack(prog(t, dv[lvl - 1] - .05, .38), 1.3);
      if (lvl < 4) { const cur = LAY[lvl], prv = LAY[lvl - 1], R1 = RAD[lvl], R0 = RAD[lvl - 1], sp1 = R1 * 1.02, sp0 = R0 * 1.02;
        cur.forEach(([cx, cy], k) => { const [px, py] = prv[k >> 1] || [0, 0]; cellBall(ctx, ex + lerp(px * sp0, cx * sp1, q), ey + lerp(py * sp0, cy * sp1, q), lerp(R0, R1, clamp(q))); }); }
      else { pos16.forEach(([cx, cy], k) => { const [px, py] = LAY[3][k >> 1]; cellBall(ctx, ex + lerp(px * RAD[3], cx * RAD[4] * .78, q), ey + lerp(py * RAD[3], cy * RAD[4] * .78, q), lerp(RAD[3], RAD[4], clamp(q))); }); } }
    ctx.restore();
    // the gold swimmer
    if (t < K.win + .35) { const hy = t < K.lo - .3 ? 1150 + 16 * Math.sin(tt * 2) : lerp(1150, ey + eR + 6, inCubic(prog(t, K.lo - .3, K.win - K.lo + .3)));
      const ha = t < K.win ? 1 : 1 - prog(t, K.win, .3); ctx.save(); ctx.lineCap = 'round'; glow(ctx, 540, hy, 90, 'rgba(255,214,10,A)', .35 * ha); swimmer(ctx, 540 + 10 * Math.sin(tt * 2.2), hy, -Math.PI / 2, 1.55, t, 0, '#FFD60A', ha); ctx.restore(); }
    if (wn > 0 && wn < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(ctx, ex, ey + eR * .9, 700 * outCubic(wn) + 100, 'rgba(255,240,200,A)', .7 * (1 - wn)); ctx.strokeStyle = `rgba(255,230,190,${.8 * (1 - wn)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ex, ey, eR + 20 + 220 * outCubic(wn), 0, TAU); ctx.stroke(); ctx.restore(); }
    // heartbeat line, beat for beat with the real heartbeat recording
    const E0 = HBL(), E1 = sc.t1, hb = prog(t, E0, .25); if (hb > 0) { ctx.save(); ctx.strokeStyle = '#FFD60A'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,214,10,.6)'; ctx.shadowBlur = 14;
      const x0 = 70, x1 = 1010, head = lerp(x0, x1, prog(t, E0, E1 - E0)), base = 1420, B = beats(); ctx.beginPath(); ctx.moveTo(x0, base);
      for (let x = x0; x <= head; x += 3) { const tx = lerp(E0, E1, (x - x0) / (x1 - x0)); let y = 0;
        for (const b of B) { const d = (tx - b) * 18; if (Math.abs(d) < 1.6) y += d < -.6 ? 14 * Math.sin((d + 1.6) * Math.PI) : d < .3 ? -96 * Math.sin((d + .6) / .9 * Math.PI) : 40 * Math.sin((d - .3) / 1.3 * Math.PI); }
        ctx.lineTo(x, base + y); }
      ctx.stroke(); ctx.restore(); ctx.globalAlpha = hb; glow(ctx, head, 1420, 40, 'rgba(255,214,10,A)', .7); ctx.globalAlpha = 1; }
    fade(mil, t, K.millions, K.win + .3); win.style.opacity = prog(t, K.win, .2) * (1 - prog(t, K.win + .5, .3)); win.style.transform = `scale(${lerp(1.3, 1, outBack(prog(t, K.win, .3), 1.4))})`;
    const DL = [[K.because, 'DAY 1 · ONE CELL'], [dv[0], 'DAY 2'], [dv[1], 'DAY 3'], [dv[2], 'DAY 4'], [HBL(), 'DAY 22 · FIRST HEARTBEAT']];
    let lab = '', lt = 0; for (const [tl, s] of DL) if (t >= tl - .05) { lab = s; lt = tl - .05; } if (day._s !== lab) { day._s = lab; day.textContent = lab; }
    day.style.opacity = lab ? prog(t, lt, .15) : 0; day.style.color = lab.includes('HEART') ? '#FFD60A' : '#f2d3b8';
  };
};
// 11: the same Earth, small in the dark: the dot that began the story
C.enjoy = sc => {
  const kick = $('div', 'kick', L.text, 'ONE PLANET · ONE LIFE'); kick.style.top = '1010px';
  return t => { show(kick, 1); const ctx = X; bg(ctx, '#020307', '#04050a'); stars(ctx, t, 1, .3, 540, 760, 1 + .04 * prog(t, sc.t0, 2));
    const p = outBack(prog(t, sc.t0 + .05, .55), 1.2), R = Math.max(0, 8 + 140 * p + 14 * prog(t, sc.t0, 2));
    glow(ctx, 540, 760, 60 + R * 1.4, 'rgba(255,214,10,A)', .55 * (1 - prog(t, sc.t0 + .1, .5)));
    sphere(ctx, 540, 760, R, 2.2 + .3 * (t - sc.t0));
    fade(kick, t, K.life3 + .1, sc.t1 + 1); };
};
// 12: follow card on the black bar under his picture, pressed on "follow"
C.follow = sc => {
  const c = $('div', 'card', L.mg); c.style.cssText += ';left:70px;top:1655px;width:940px;height:170px';
  c.innerHTML = `<div class="av" style="left:20px;top:20px;width:130px;height:130px"><img src="assets/avatar_move_with_raghu.png"></div><div style="position:absolute;left:178px;top:40px;font:700 46px/1 Mont;color:#F3F3F3">move with raghu</div><div style="position:absolute;left:178px;top:100px;font:500 32px/1 Mont;color:#A8A8AD">10K followers</div>
    <div class="btn" style="position:absolute;right:26px;top:35px;width:250px;height:100px;border-radius:50px;background:#FFD60A;color:#111;font:800 44px/100px Mont;text-align:center">Follow</div>`;
  const cur = $('div', 'abs', L.text, '<svg width="90" height="106" viewBox="0 0 44 52"><path d="M4 2 L40 30 L24 32 L32 48 L25 51 L17 35 L6 46 Z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg>');
  return t => { show(c, 1); show(cur, 1); rise(c, t, K.follow - .55, .3, 50); const btn = c.querySelector('.btn'), done = t >= K.follow + .3;
    btn.textContent = done ? 'Following ✓' : 'Follow'; btn.style.background = done ? '#3a3a3e' : '#FFD60A'; btn.style.color = done ? '#fff' : '#111'; btn.style.width = done ? '300px' : '250px'; btn.style.fontSize = done ? '40px' : '44px';
    const cp = outCubic(prog(t, K.follow - .3, .32)); cur.style.left = lerp(1010, 950, cp) + 'px'; cur.style.top = lerp(1900, 1760, cp) + 'px'; cur.style.opacity = prog(t, K.follow - .3, .08) * (1 - prog(t, K.follow + 1.2, .3));
    btn.style.transform = `scale(${1 - .08 * Math.sin(Math.PI * prog(t, K.follow + .18, .16))})`; }; };

// ---------------------------------------------------------------- frame
const SPEAKER = new Set(['hook', 'inka', 'notall', 'easy', 'follow']);
window.init = async (tl) => {
  TL = tl; K = tl.K; FPS = tl.fps; PUNS = PUN(); CV = document.getElementById('cv'); X = CV.getContext('2d');
  const img = new Image(); img.src = 'assets/earth_map.jpg'; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); TEX = g.getImageData(0, 0, c.width, c.height).data; TW = c.width; TH = c.height;
  buildLava();
  for (const id of ['bg', 'mg', 'text']) L[id] = document.getElementById('L' + id);
  for (const sc of tl.scenes) { const layers = ['mg', 'text'], before = layers.map(k => L[k].children.length); const draw = C[sc.id] ? C[sc.id](sc) : null;
    const els = layers.flatMap((k, j) => [...L[k].children].slice(before[j])); els.forEach(e => { e.style.display = 'none'; }); comps.push({ sc, draw, els }); }
  LKEL = $('div', 'lk', document.getElementById('Lcap'));
};
window.renderAt = async t => {
  const i = Math.round(t * FPS); document.getElementById('turb').setAttribute('seed', 1 + (i >> 1) % 97);
  const cur = comps.find(c => t >= c.sc.t0 && t < c.sc.t1) || comps[comps.length - 1];
  for (const c of comps) if (c !== cur) c.els.forEach(e => { e.style.display = 'none'; });
  const spk = SPEAKER.has(cur.sc.id); show(document.getElementById('Lmain'), spk); CV.style.display = spk ? 'none' : 'block';
  const pk = cur.sc.t0 === 0 ? 1 : prog(t - cur.sc.t0, 0, .14);                          // cut punch: a short zoom-blur into every new scene
  for (const id of ['Lbg', 'Lmain', 'Lmg']) { const e = document.getElementById(id); e.style.transform = pk < 1 ? `scale(${lerp(1.07, 1, outCubic(pk))})` : ''; e.style.filter = pk < 1 ? `blur(${lerp(12, 0, outCubic(pk))}px)` : ''; }
  if (spk) await drawSpeaker(t, cur.sc);
  if (cur.draw) await cur.draw(t);
  drawLockups(t);
  await Promise.all([...document.images].filter(im => im.offsetParent !== null && !im.complete).map(im => im.decode().catch(() => {})));
};
