// diorama.js: motion helpers for the paper-diorama explainer style (profile P22).
// Canvas 2D on a 1080x1920 frame. Every helper is a pure function of time, so it drops into a renderAt(t) compositor.
// Numbers marked "measured" come from the four reference reels (references/measurements.md).
(function (g) {
  const W = 1080, H = 1920;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const prog = (t, t0, dur) => clamp((t - t0) / dur);
  const E = {
    out3: p => 1 - Math.pow(1 - p, 3), in3: p => p * p * p,
    io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
    back: (p, s = 1.2) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
    count: p => (1 - Math.exp(-7.6 * p * p)) / (1 - Math.exp(-7.6)),   // measured split-flap run: 19 % at 1/6 of the time, 47 % at 0.28, 88 % at 1/2
  };
  const rnd = seed => { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };

  // 1. the paper wall: one saturated colour, bright centre, near-black corners (measured mustard: centre ~#e0a830, corner #2f1d07)
  function stage(ctx, o = {}) {
    const { base = '#c9942c', glow = '#ecb53c', edge = '#2f1d07', cx = .5, cy = .42, r = 1 } = o;
    const gr = ctx.createRadialGradient(W * cx, H * cy, 0, W * cx, H * cy, H * .66 * r);
    gr.addColorStop(0, glow); gr.addColorStop(.5, base); gr.addColorStop(1, edge); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
  // 2. the notebook-page overlay, drawn LAST over every frame, never animated (measured: crease at 63.2 % of the width, holes at 3.9 % x, every 11.5 % of the height from 15.6 %)
  function paperOverlay(ctx, o = {}) {
    const { crease = .632, holes = true, lines = true } = o, x = Math.round(W * crease);
    const gr = ctx.createLinearGradient(x - 70, 0, x + 70, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - 70, 0, 140, H);
    ctx.fillStyle = 'rgba(255,240,210,.20)'; ctx.fillRect(x, 0, 3, H); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x + 3, 0, 2, H);
    if (lines) { ctx.fillStyle = 'rgba(0,0,0,.05)'; for (let y = H * .156; y < H; y += H * .0575) ctx.fillRect(0, y, W, 2); }
    if (holes) { ctx.fillStyle = 'rgba(0,0,0,.45)'; for (let y = H * .156; y < H * .9; y += H * .115) { ctx.beginPath(); ctx.arc(W * .039, y, 9, 0, 7); ctx.fill(); } }
  }
  // 3. contact shadow for any cut-out: soft, down-right, as if it stands a hand's width off the wall
  function withShadow(ctx, draw, o = {}) { const { dx = 14, dy = 22, blur = 30, alpha = .45 } = o; ctx.save(); ctx.shadowColor = `rgba(0,0,0,${alpha})`; ctx.shadowBlur = blur; ctx.shadowOffsetX = dx; ctx.shadowOffsetY = dy; draw(ctx); ctx.restore(); }
  // 4. a prop arriving on the cut: slide + small overshoot, 0.4 s (measured: 6 frames in, 6 frames settle)
  const arrive = (t, t0, from = [0, 260], dur = .4) => { const p = prog(t, t0, dur), e = E.back(p); return { x: from[0] * (1 - e), y: from[1] * (1 - e), a: clamp(p * 5) }; };
  // 5. slow diagonal shade crossing the wall: keeps a locked shot alive
  function lightSweep(ctx, t, o = {}) { const { period = 6, a = .2 } = o, u = (t / period) % 1, x = -W + u * W * 3, gr = ctx.createLinearGradient(x, 0, x + W * .9, H * .5); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }

  // 6. split-flap counter. Returns the value shown, so the same number can drive a crowd.
  function flapCounter(ctx, x, y, t, o) {
    const { t0 = 0, dur = 1.8, to, digits = 5, group = 2, h = 96, frame = '#6b5a2e', card = '#efe6cf', ink = '#1c1a17' } = o;
    const p = prog(t, t0, dur), v = Math.round(to * E.count(p)), s = String(v).padStart(digits, '0'), w = h * .62, gap = h * .06, gw = group ? h * .2 : 0;
    ctx.save(); ctx.font = `400 ${h * .84}px Anton, Impact, "Arial Narrow", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = frame; rr(ctx, x - gap * 2, y - gap * 2, digits * (w + gap) + gw + gap * 3, h + gap * 4, 8); ctx.fill();
    let cx = x;
    for (let i = 0; i < digits; i++) {
      if (group && i === digits - 3 && digits > 3) cx += gw;
      const steps = p > 0 && p < 1 ? to * (E.count(Math.min(1, p + .02)) - E.count(p)) / Math.pow(10, digits - 1 - i) : 0;   // how far this digit turns in the next 2 % of the run
      ctx.save(); rr(ctx, cx, y, w, h, 6); ctx.fillStyle = card; ctx.fill(); ctx.clip(); ctx.fillStyle = ink;
      if (steps > 2.5) for (let k = -1; k <= 1; k++) { ctx.globalAlpha = k ? .28 : .5; ctx.fillText((+s[i] + k + 10) % 10, cx + w / 2, y + h / 2 + 4 + k * h * .34); }   // a fast digit is a smear of three
      else ctx.fillText(s[i], cx + w / 2, y + h / 2 + 4);
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(cx, y + h / 2 - 1.5, w, 3); ctx.restore(); cx += w + gap;
    }
    ctx.restore(); return v;
  }
  // 7. counting crowd: `shown` items are visible (feed it the counter); tilt 0 = top-down grid, 1 = rows receding to a horizon
  function crowd(ctx, drawItem, shown, o = {}) {
    const { n = 240, cols = 12, seed = 9, tilt = 1, horizon = H * .36, floor = H * 1.02 } = o, r = rnd(seed), rows = Math.ceil(n / cols), J = [];
    const rank = []; [...Array(n).keys()].map(i => [r(), i]).sort((a, b) => a[0] - b[0]).forEach((v, k) => rank[v[1]] = k);
    for (let i = 0; i < n; i++) J.push([r(), r()]);
    for (let row = rows - 1; row >= 0; row--) for (let c = 0; c < cols; c++) {
      const id = row * cols + c; if (id >= n || rank[id] >= shown) continue;
      const d = 1 - row / Math.max(1, rows - 1), dd = d * d, z = 1 - tilt + tilt * (.14 + .86 * dd), top = horizon * tilt + H * .12 * (1 - tilt);
      const y = top + (floor - top) * (tilt * dd + (1 - tilt) * d), x = W / 2 + ((c + .5) / cols - .5 + (J[id][0] - .5) * .05) * W * 1.3 * (1 - tilt + tilt * (.3 + .7 * z));
      ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.rotate((J[id][1] - .5) * .5); drawItem(ctx, id); ctx.restore();
    }
  }
  // 8. isolate one from many: darken the frame except a soft spotlight
  function spotlight(ctx, x, y, r, a = .74) { const gr = ctx.createRadialGradient(x, y, r * .55, x, y, r * 1.5); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(8,5,3,${a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }

  // 9. dive transition (measured 11 frames = 0.37 s): out x1 -> x3.5 accelerating, a bloom in the middle, in x2.2 -> x1 decelerating
  function dive(ctx, drawOut, drawIn, p, o = {}) {
    const { cx = W / 2, cy = H / 2, bloom = '#fff3d6' } = o;
    const zoom = (draw, s, a) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); draw(ctx); ctx.restore(); };
    if (p < .5) { const q = clamp(p / .36), s = Math.pow(3.5, q * q); zoom(drawOut, s, 1); if (q > .3) { zoom(drawOut, s * 1.12, .35); zoom(drawOut, s * 1.26, .2); } }   // two larger ghosts = the zoom smear
    else { const q = clamp((p - .64) / .36), s = 1 + 1.2 * Math.pow(1 - q, 3); zoom(drawIn, s, 1); if (q < .7) zoom(drawIn, s * 1.1, .3); }
    const b = 1 - Math.abs(p - .5) / .22; if (b > 0) { ctx.save(); ctx.globalAlpha = clamp(b) * .85; ctx.fillStyle = bloom; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  // 10. torn-page wipe (measured 3-4 frames = 0.13 s): the next sibling scene slides in from the right behind a ragged paper edge
  function tornWipe(ctx, drawOld, drawNew, p, seed = 7) {
    drawOld(ctx); const q = E.out3(clamp(p)); if (q <= 0) return; const x = (W + 40) * (1 - q) - 20, r = rnd(seed), pts = [];
    for (let y = -20; y <= H + 20; y += 38) pts.push([x + (r() - .5) * 26, y]);
    const edge = () => { ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.lineTo(W + 60, H + 20); ctx.lineTo(W + 60, -20); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetX = -12; edge(); ctx.fillStyle = '#f4efe2'; ctx.fill(); ctx.restore();   // the pale torn edge and its shadow on the old page
    ctx.save(); ctx.translate(8, 0); edge(); ctx.clip(); ctx.translate(-8, 0); drawNew(ctx); ctx.restore();
  }
  // 11. ring tunnel: nested wavy rings grow exponentially and wrap = an endless dive through layers (skin -> fat -> muscle)
  function ringTunnel(ctx, t, o = {}) {
    const { cx = W / 2, cy = H * .45, n = 9, speed = 1.6, per = 3, colors = ['#e7b0a6', '#d78f8a', '#e2a83c', '#c9861f', '#8e1b22', '#5a0f18'], wav = .05, lobes = 11, line = 'rgba(255,240,220,.4)', core = '#3a070d' } = o;
    ctx.fillStyle = colors[0]; ctx.fillRect(0, 0, W, H); const rings = [];
    for (let i = 0; i < n; i++) { const k = i / n + t * speed / n, wraps = Math.floor(k); rings.push([k - wraps, i, (n - 1 - i) + n * wraps]); }
    rings.sort((a, b) => b[0] - a[0]);
    for (const [u, i, depth] of rings) {
      const R = 36 * Math.pow(70, u), ph = i * 1.7; ctx.beginPath();
      for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2, rad = R * (1 + wav * Math.sin(a * lobes + ph) + wav * .5 * Math.sin(a * (lobes * 2 + 3) - ph)); ctx[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); }
      ctx.closePath(); ctx.fillStyle = colors[Math.floor(depth / per) % colors.length]; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, 7); ctx.fill();
  }

  // 12. pulses on a path. `times` = start time of each pulse; rampTimes() makes them come faster and faster. Returns the arrival times that have passed.
  function pathPoint(pts, u) {
    const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let s = clamp(u) * L; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const f = seg[i] ? Math.min(1, s / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } s -= seg[i]; }
  }
  function pulses(ctx, pts, t, o = {}) {
    const { travel = 1.1, times = [0], color = '#ffe07a', r = 11 } = o, hits = [];
    for (const s of times) { const u = (t - s) / travel; if (u > 1) hits.push(s + travel); if (u < 0 || u > 1) continue; const [x, y] = pathPoint(pts, u), gr = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
      gr.addColorStop(0, '#fff'); gr.addColorStop(.25, color); gr.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, 7); ctx.fill(); }
    return hits;
  }
  const rampTimes = (t0, t1, f0, f1) => { const out = []; let t = t0; while (t < t1) { out.push(t); t += 1 / (f0 + (f1 - f0) * (t - t0) / (t1 - t0)); } return out; };
  // 13. hand-drawn circle (measured: ~3 frames per circle, one circle every 9 frames). Returns the pen tip so a pencil cut-out can follow it.
  function drawOnCircle(ctx, cx, cy, rx, ry, p, o = {}) {
    const { color = '#d3222a', w = 6, seed = 3 } = o; if (p <= 0) return null; const a0 = -2.2 + rnd(seed)() * .6, n = 48, e = E.out3(clamp(p)), over = 1.08; let x, y;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let k = 0; k <= Math.round(n * e); k++) { const a = a0 + k / n * Math.PI * 2 * over, wob = 1 + .05 * Math.sin(a * 3 + seed) + .05 * (k / n); x = cx + Math.cos(a) * rx * wob; y = cy + Math.sin(a) * ry * wob; ctx[k ? 'lineTo' : 'moveTo'](x, y); }
    ctx.stroke(); ctx.restore(); return [x, y];
  }
  // 14. blotchy state change on one object (healthy -> fatty -> healthy): B replaces A where a noise map is below p. A and B are same-size canvases.
  function noiseMap(w, h, seed = 1, cell = 26) {
    const r = rnd(seed), gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, gv = Float32Array.from({ length: gw * gh }, () => r()), out = new Float32Array(w * h), sm = x => x * x * (3 - 2 * x);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, ux = sm(fx - ix), uy = sm(fy - iy), i = iy * gw + ix, a = gv[i] + (gv[i + 1] - gv[i]) * ux, b = gv[i + gw] + (gv[i + gw + 1] - gv[i + gw]) * ux; out[y * w + x] = a + (b - a) * uy; }
    return out;
  }
  function dissolve(A, B, noise, p, soft = .08) {
    const w = A.width, h = A.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(B, 0, 0);
    const id = x.getImageData(0, 0, w, h), d = id.data, lo = p * (1 + soft) - soft; for (let i = 0; i < w * h; i++) d[i * 4 + 3] *= clamp((lo + soft - noise[i]) / soft); x.putImageData(id, 0, 0);
    const o = document.createElement('canvas'); o.width = w; o.height = h; const y = o.getContext('2d'); y.drawImage(A, 0, 0); y.globalCompositeOperation = 'source-atop'; y.drawImage(c, 0, 0); return o;
  }
  // 15. shed the surface: flakes leave the axis a -> b behind a front that travels in `dur`; returns the front 0-1 (mask the clean surface with it)
  function shed(ctx, t, o) {
    const { a, b, t0 = 0, dur = 1.2, n = 90, life = .8, seed = 5, colors = ['#b5521c', '#8a3a12', '#d07a2a'], size = 13, drift = [-140, 60], grav = 620 } = o, r = rnd(seed);
    for (let i = 0; i < n; i++) { const u = r(), born = t0 + u * dur + r() * .08, vx = drift[0] * (.4 + r()), vy = drift[1] * (r() - .3), rot = r() * 6, w = size * (.5 + r()), col = colors[(r() * colors.length) | 0], off = (r() - .5) * 24, age = t - born;
      if (age < 0 || age > life) continue; ctx.save(); ctx.globalAlpha = 1 - Math.pow(age / life, 2); ctx.translate(a[0] + (b[0] - a[0]) * u + off + vx * age, a[1] + (b[1] - a[1]) * u + vy * age + .5 * grav * age * age); ctx.rotate(rot + age * 7);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w / 2, -w / 3); ctx.lineTo(w / 2, -w / 4); ctx.lineTo(w / 3, w / 3); ctx.lineTo(-w / 3, w / 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
    return prog(t, t0, dur);
  }
  // 16. scanner band (measured 15 frames, ease in-out): a physical band slides along a limb a -> b; behind it the inside view replaces the skin
  function scannerReveal(ctx, drawSkin, drawInside, a, b, p, o = {}) {
    const { band = 26, width = 520, color = '#f1ece0' } = o, q = E.io3(clamp(p)), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    drawSkin(ctx); if (q <= 0) return;
    ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang); ctx.beginPath(); ctx.rect(0, -width, L * q, width * 2); ctx.clip(); ctx.rotate(-ang); ctx.translate(-a[0], -a[1]); drawInside(ctx); ctx.restore();
    if (q < 1) { ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 12; ctx.fillStyle = color; rr(ctx, L * q - band / 2, -width * .32, band, width * .64, 8); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let y = -width * .28; y < width * .3; y += 18) ctx.fillRect(L * q - band / 2 + 4, y, band - 8, 4); ctx.restore(); }
  }
  // 17. hanging rope / garland between two moving anchors: parabola sag plus a travelling sway. Returns the bead positions.
  function rope(a, b, t, o = {}) { const { sag = 220, n = 22, swing = 26, freq = 1.3 } = o, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, s = 4 * u * (1 - u); pts.push([a[0] + (b[0] - a[0]) * u + Math.sin(t * freq * 6.283 + u * 3) * swing * s, a[1] + (b[1] - a[1]) * u + sag * s]); } return pts; }
  // 18. time-lapse grade on a locked room: phase 0 day, .33 sunset, .66 night, 1 day. Draw after the scene, before the paper overlay.
  function dayGrade(ctx, phase) {
    const K = [[0, [255, 255, 255, 0]], [.33, [224, 120, 40, .36]], [.66, [34, 44, 86, .6]], [1, [255, 255, 255, 0]]]; let i = 0; while (i < K.length - 2 && phase > K[i + 1][0]) i++;
    const f = E.io3(clamp((phase - K[i][0]) / (K[i + 1][0] - K[i][0]))), c = K[i][1].map((v, k) => v + (K[i + 1][1][k] - v) * f);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3]})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  // 19. their two-line headline, top-left. For the owner's own videos use HIS approved lockup instead (05-clients/move-with-raghu/PROFILE.md).
  function headline(ctx, l1, l2, t, o = {}) {
    const { t0 = 0, accent = '#ff9b16', x = W * .09, gap = .35, s1 = 88, s2 = 138 } = o; ctx.save(); ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = prog(t, t0, .1); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.fillStyle = '#fff'; ctx.font = `400 ${s1}px Anton, Impact, "Arial Narrow", sans-serif`; ctx.fillText(l1, x, 352);
    if (l2) { ctx.globalAlpha = prog(t, t0 + gap, .13); ctx.shadowColor = accent; ctx.shadowBlur = 26; ctx.fillStyle = accent; ctx.font = `400 ${s2}px Anton, Impact, "Arial Narrow", sans-serif`; ctx.fillText(l2, x, 492); }
    ctx.restore();
  }
  g.DIO = { W, H, clamp, prog, E, rnd, rr, stage, paperOverlay, withShadow, arrive, lightSweep, flapCounter, crowd, spotlight, dive, tornWipe, ringTunnel, pathPoint, pulses, rampTimes, drawOnCircle, noiseMap, dissolve, shed, scannerReveal, rope, dayGrade, headline };
})(typeof window !== 'undefined' ? window : globalThis);
