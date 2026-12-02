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