import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

/* =====================================================================
   "Guardian of the Snow" — a 30 s, 24 fps, 9:16 stylised 3D short about an
   Indian Army soldier on the Himalayan border. Every frame is a pure
   function of time: window.renderFrame(i) paints frame i.
   ===================================================================== */

const Q = new URLSearchParams(location.search);
const SCALE = Number(Q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE);
const FPS = 24, DURATION = 30, FRAMES = FPS * DURATION;
const SUBFRAMES = Number(Q.get('sub') || 2), SHUTTER = 0.45;

/* ---------------- helpers ---------------- */
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const TAU = Math.PI * 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const easeIn = x => { x = clamp(x, 0, 1); return x * x * x; };
const easeOut = x => { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
const win = (t, a, b) => smooth((t - a) / (b - a));
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V3(0, 1, 0);

const GRAD = new Float32Array(32);
for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.13; GRAD[i * 2] = Math.cos(a); GRAD[i * 2 + 1] = Math.sin(a); }
function ih(x, y, s) { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; }
function gnoise(x, y, s) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  let h = (ih(ix, iy, s) & 15) << 1; const n00 = GRAD[h] * fx + GRAD[h + 1] * fy;
  h = (ih(ix + 1, iy, s) & 15) << 1; const n10 = GRAD[h] * (fx - 1) + GRAD[h + 1] * fy;
  h = (ih(ix, iy + 1, s) & 15) << 1; const n01 = GRAD[h] * fx + GRAD[h + 1] * (fy - 1);
  h = (ih(ix + 1, iy + 1, s) & 15) << 1; const n11 = GRAD[h] * (fx - 1) + GRAD[h + 1] * (fy - 1);
  const a = n00 + (n10 - n00) * u, b = n01 + (n11 - n01) * u;
  return (a + (b - a) * v) * 1.45;
}
function fbm(x, y, oct, s) { let sum = 0, amp = 1, n = 0; for (let i = 0; i < oct; i++) { sum += amp * gnoise(x, y, s + i * 101); n += amp; amp *= 0.5; x *= 2.03; y *= 2.03; } return sum / n; }
function ridgedN(x, y, oct, s) { let sum = 0, amp = 0.55, f = 1, w = 1; for (let i = 0; i < oct; i++) { let n = 1 - Math.abs(gnoise(x * f, y * f, s + i * 31)); n *= n; n *= w; w = clamp(n * 1.6, 0, 1); sum += n * amp; amp *= 0.5; f *= 2.07; } return sum; }
function basisQuat(xAxis, yHint) {
  const x = xAxis.clone().normalize(), z = new THREE.Vector3().crossVectors(x, yHint).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

function canvasTex(w, h, draw, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (repeat) t.repeat.set(repeat[0], repeat[1]); return t;
}
function pixels(w, h, fn) { return (g) => { const id = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y), o = (y * w + x) * 4; id.data[o] = c[0]; id.data[o + 1] = c[1]; id.data[o + 2] = c[2]; id.data[o + 3] = c[3] ?? 255; } g.putImageData(id, 0, 0); }; }

/* ---------------- textures ---------------- */
const TEX = {};
function buildTextures() {
  TEX.camo = canvasTex(512, 512, pixels(512, 512, (x, y) => {
    const a = fbm(x / 70, y / 70, 3, 11), b = fbm(x / 46 + 9, y / 46, 3, 12), c = fbm(x / 30 - 4, y / 30, 2, 13), fine = gnoise(x / 2.2, y / 2.2, 14);
    let col = [226, 230, 234];
    if (a > 0.18) col = [150, 158, 166]; if (b > 0.28) col = [104, 112, 121]; if (c > 0.32) col = [196, 203, 210];
    const k = 1 + fine * 0.05; return [col[0] * k, col[1] * k, col[2] * k];
  }), { repeat: [2.5, 2.5] });
  TEX.weave = canvasTex(64, 64, pixels(64, 64, (x, y) => { const v = ((x + y) % 4 < 2 ? 160 : 96) + gnoise(x, y, 3) * 20; return [v, v, v]; }), { srgb: false, repeat: [30, 30] });
  TEX.olive = canvasTex(256, 256, pixels(256, 256, (x, y) => { const v = 0.9 + 0.1 * fbm(x / 20, y / 20, 3, 15) + 0.05 * gnoise(x / 2, y / 2, 16); return [78 * v, 86 * v, 56 * v]; }));
  TEX.bump = canvasTex(256, 256, pixels(256, 256, (x, y) => { const v = 128 + 60 * fbm(x / 8, y / 8, 3, 17); return [v, v, v]; }), { srgb: false, repeat: [4, 4] });
  TEX.fur = canvasTex(256, 256, pixels(256, 256, (x, y) => { const v = 128 + 90 * gnoise(x / 1.6, y / 6, 18) + 30 * gnoise(x / 5, y / 14, 19); return [v, v, v]; }), { srgb: false, repeat: [6, 2] });
  TEX.stubble = canvasTex(256, 256, pixels(256, 256, (x, y) => { const d = (ih(x, y, 77) & 255) / 255; const v = d > 0.86 ? 0.62 : 1; return [118 * v, 82 * v, 60 * v]; }), { repeat: [3, 3] });
  TEX.iris = canvasTex(256, 256, pixels(256, 256, (x, y) => {
    const dx = x - 128, dy = y - 128, r = Math.hypot(dx, dy) / 128, a = Math.atan2(dy, dx);
    if (r > 1) return [235, 228, 222];
    const fib = 0.55 + 0.45 * gnoise(a * 40, r * 3, 20) * gnoise(a * 9, r * 6, 21) + 0.25 * gnoise(a * 90, r * 2, 22);
    let c = [78, 44, 20].map(v => v * (0.75 + 0.5 * fib));
    const coll = Math.exp(-Math.pow((r - 0.42) / 0.08, 2)); c = c.map((v, i) => v + [70, 48, 18][i] * coll);
    const limb = smooth((r - 0.82) / 0.16); c = c.map(v => v * (1 - 0.7 * limb));
    return c;
  }));
  TEX.soft = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  TEX.smoke = canvasTex(128, 128, pixels(128, 128, (x, y) => { const r = Math.hypot(x - 64, y - 64) / 64, n = 0.6 + 0.4 * fbm(x / 14, y / 14, 3, 23); const a = clamp((1 - r) * 1.6, 0, 1) * n; return [255, 255, 255, 255 * a]; }));
  TEX.cloud = canvasTex(512, 512, pixels(512, 512, (x, y) => { const n = fbm(x / 90, y / 90, 5, 24); const a = smooth((n + 0.05) / 0.45); return [255, 255, 255, 255 * a]; }), { repeat: [7, 7] });
  TEX.stone = canvasTex(512, 512, (g, w, h) => {
    const r = mulberry32(5); g.fillStyle = '#3a3532'; g.fillRect(0, 0, w, h);
    for (let row = 0, y = 0; y < h; row++) { const rh = 40 + r() * 30; let x = -r() * 60; while (x < w) { const sw = 60 + r() * 90, l = 22 + r() * 18; g.fillStyle = `hsl(${25 + r() * 10},${8 + r() * 8}%,${l}%)`; g.beginPath(); g.roundRect(x + 3, y + 3, sw - 6, rh - 6, 10); g.fill(); x += sw; } y += rh; }
  }, { repeat: [2, 1.5] });
  TEX.sandbag = canvasTex(128, 128, pixels(128, 128, (x, y) => { const v = 0.85 + 0.15 * gnoise(x / 3, y / 3, 25) + ((x + y) % 4 < 2 ? 0.04 : -0.04); return [150 * v, 136 * v, 104 * v]; }), { repeat: [2, 1] });
  TEX.wood = canvasTex(256, 256, pixels(256, 256, (x, y) => { const v = 0.75 + 0.25 * gnoise(x / 40, y / 2.5, 26); return [96 * v, 64 * v, 38 * v]; }));
  TEX.flag = canvasTex(900, 600, (g, w, h) => {
    g.fillStyle = '#FF9933'; g.fillRect(0, 0, w, h / 3); g.fillStyle = '#FFFFFF'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#138808'; g.fillRect(0, 2 * h / 3, w, h / 3);
    const cx = w / 2, cy = h / 2, R = h / 3 * 0.45; g.strokeStyle = '#000080'; g.fillStyle = '#000080'; g.lineWidth = 7;
    g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.lineWidth = 3;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
    g.beginPath(); g.arc(cx, cy, R * 0.17, 0, TAU); g.fill();
  }, { aniso: 8 });
  TEX.flag.wrapS = TEX.flag.wrapT = THREE.ClampToEdgeWrapping;
}

/* ---------------- materials ---------------- */
const MAT = {};
function sss(mat, col) {
  mat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float fr = 1.0 - clamp(dot(normalize(-vViewPosition), normal), 0.0, 1.0); totalEmissiveRadiance += vec3(${col}) * pow(fr, 2.4); }`);
  };
  mat.customProgramCacheKey = () => 'sss' + col;
  return mat;
}
function buildMaterials() {
  const std = o => new THREE.MeshStandardMaterial(o), phys = o => new THREE.MeshPhysicalMaterial(o);
  MAT.skin = sss(phys({ color: 0x86563b, roughness: 0.52, sheen: 0.35, sheenColor: new THREE.Color(0xd06a44), sheenRoughness: 0.5, emissive: new THREE.Color(0x140704), emissiveIntensity: 1 }), '0.12,0.04,0.02');
  MAT.stubble = sss(phys({ color: 0xffffff, map: TEX.stubble, roughness: 0.8, sheen: 0.3, sheenColor: new THREE.Color(0xff7a4a) }), '0.14,0.05,0.025');
  MAT.lip = std({ color: 0x6a3a30, roughness: 0.45 });
  MAT.hairDark = phys({ color: 0x15100c, roughness: 0.55, bumpMap: TEX.fur, bumpScale: 0.6, sheen: 0.4, sheenColor: new THREE.Color(0x4a3a2a) });
  MAT.sclera = std({ color: 0xeee6df, roughness: 0.25 });
  MAT.iris = std({ map: TEX.iris, roughness: 0.4 });
  MAT.pupil = std({ color: 0x030303, roughness: 0.2 });
  MAT.cornea = phys({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, depthWrite: false });
  MAT.spark = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3.2, 3.4) });
  MAT.lash = std({ color: 0x0a0806, roughness: 0.6 });
  MAT.camo = phys({ map: TEX.camo, roughness: 0.82, bumpMap: TEX.weave, bumpScale: 0.8, sheen: 0.5, sheenColor: new THREE.Color(0xbfd0e0), sheenRoughness: 0.6 });
  MAT.olive = phys({ map: TEX.olive, roughness: 0.62, bumpMap: TEX.bump, bumpScale: 0.6, clearcoat: 0.15 });
  MAT.webbing = std({ color: 0x3e4530, roughness: 0.75, bumpMap: TEX.weave, bumpScale: 0.6 });
  MAT.glove = phys({ color: 0x141414, roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color(0x505050), bumpMap: TEX.bump, bumpScale: 0.3 });
  MAT.boot = phys({ color: 0x15120f, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  MAT.sole = std({ color: 0x222222, roughness: 0.85 });
  MAT.fur = std({ color: 0xd9d2c3, roughness: 1.0, bumpMap: TEX.fur, bumpScale: 2.0 });
  MAT.lens = phys({ color: 0x3a2208, roughness: 0.05, metalness: 0.4, clearcoat: 1 });
  MAT.black = std({ color: 0x0d0d0e, roughness: 0.5 });
  MAT.polymer = std({ color: 0x18191b, roughness: 0.5 });
  MAT.gunmetal = std({ color: 0x2c2f33, roughness: 0.32, metalness: 0.85 });
  MAT.scarf = phys({ color: 0x7d7556, roughness: 0.9, bumpMap: TEX.weave, bumpScale: 0.8, sheen: 0.5, sheenColor: new THREE.Color(0xc0b080), side: THREE.DoubleSide });
  // environment
  MAT.snow = std({ color: 0xf2f6ff, roughness: 0.72, bumpMap: TEX.bump, bumpScale: 1.2 });
  MAT.terrain = std({ vertexColors: true, roughness: 0.85, flatShading: false });
  MAT.rock = std({ color: 0x5e5955, roughness: 0.9, bumpMap: TEX.bump, bumpScale: 2 });
  MAT.stone = std({ map: TEX.stone, roughness: 0.92, bumpMap: TEX.bump, bumpScale: 1.5 });
  MAT.sandbag = std({ map: TEX.sandbag, roughness: 0.95 });
  MAT.wood = std({ map: TEX.wood, roughness: 0.8 });
  MAT.crate = std({ color: 0x4b5232, roughness: 0.7, map: TEX.olive });
  MAT.metal = std({ color: 0x55595e, roughness: 0.4, metalness: 0.8 });
  MAT.flag = new THREE.MeshStandardMaterial({ map: TEX.flag, roughness: 0.85, side: THREE.DoubleSide });
  MAT.lanternGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5.4, 2.1) });
  MAT.slit = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3.0, 3.6), fog: false });
  MAT.beam = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.62, 0.85), map: null, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
}

/* =====================================================================
   THE SOLDIER (rig faces +x, his right side is +z; all IK in root space)
   ===================================================================== */
const L_THIGH = 0.45, L_SHIN = 0.44, ANKLE_H = 0.08, LH = 0.07, LT = 0.2, TH0 = 0.28, PHI = 0.75, HIP_Z = 0.1;
const L_UP = 0.28, L_FORE = 0.26;
const V_WALK = 1.05, T_GAIT = 1.0, PH0 = 0.12, HIP_WALK = 0.905;
const heelPose = (xF, th) => [xF - LH + LH * Math.cos(th) - ANKLE_H * Math.sin(th), LH * Math.sin(th) + ANKLE_H * Math.cos(th)];
const toePose = (xF, ph) => [xF + LT - LT * Math.cos(ph) + ANKLE_H * Math.sin(ph), LT * Math.sin(ph) + ANKLE_H * Math.cos(ph)];
function footPose(wt, off, x0) {
  const plantX = n => x0 + V_WALK * T_GAIT * (n + 0.3 - PH0 - off);
  const tau = wt / T_GAIT + PH0 + off, n = Math.floor(tau), p = tau - n, xF = plantX(n);
  if (p < 0.6) {
    const u = p / 0.6;
    if (u < 0.14) { const th = TH0 * (1 - smooth(u / 0.14)), a = heelPose(xF, th); return { x: a[0], y: a[1], ang: th }; }
    if (u < 0.62) return { x: xF, y: ANKLE_H, ang: 0 };
    const k = (u - 0.62) / 0.38, ph = PHI * k * k, a = toePose(xF, ph); return { x: a[0], y: a[1], ang: -ph };
  }
  const s = (p - 0.6) / 0.4, e = smooth(s), a0 = toePose(xF, PHI), a1 = heelPose(plantX(n + 1), TH0);
  return { x: lerp(a0[0], a1[0], e), y: lerp(a0[1], a1[1], e) + 0.1 * Math.pow(Math.sin(Math.PI * s), 0.9), ang: lerp(-PHI, TH0, smooth(s * 1.15)) };
}
function legIK(hx, hy, ax, ay) {
  let dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy); const maxd = L_THIGH + L_SHIN - 0.002;
  if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; ax = hx + dx; ay = hy + dy; }
  const a = (L_THIGH * L_THIGH - L_SHIN * L_SHIN + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L_THIGH * L_THIGH - a * a)), ux = dx / d, uy = dy / d;
  return { kx: hx + a * ux - h * uy, ky: hy + a * uy + h * ux, ax, ay };
}
const _v = V3();
function armIK(S, T, pole, out) {
  const d = _v.copy(T).sub(S); let dist = Math.min(d.length(), L_UP + L_FORE - 0.003); d.normalize();
  const a = (L_UP * L_UP - L_FORE * L_FORE + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L_UP * L_UP - a * a));
  const pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(S).addScaledVector(d, a).addScaledVector(pp, h);
}
function setLimb(m, a, b) { m.position.addVectors(a, b).multiplyScalar(0.5); _v.subVectors(b, a).normalize(); m.quaternion.setFromUnitVectors(UP, _v); }

// rifle poses in torso space: position of the receiver and orientation
const GRIP = V3(-0.13, -0.075, 0), GUARD = V3(0.2, -0.04, 0);
function rifleFrame(name) {
  if (name === 'low') { const q = basisQuat(V3(0.74, -0.42, -0.52), V3(0.3, 1, 0)); const g = V3(0.21, 0.13, 0.13); return { q, p: g.sub(GRIP.clone().applyQuaternion(q)) }; }
  if (name === 'hang') { const q = basisQuat(V3(0.22, -1, 0.06), V3(1, 0, 0)); const g = V3(0.08, 0.05, 0.27); return { q, p: g.sub(GRIP.clone().applyQuaternion(q)) }; }
  const q = basisQuat(V3(-0.12, 0.78, 0.62), V3(-1, 0, 0)); return { q, p: V3(-0.24, 0.3, 0.02) };   // slung on the back
}
const RIFLE = { low: null, hang: null, back: null };

function createSoldier() {
  for (const k of Object.keys(RIFLE)) RIFLE[k] = rifleFrame(k);
  const root = new THREE.Group();
  const mesh = (geo, mat, parent = root) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const sph = (sx, sy, sz, mat, parent = root, seg = 32) => { const m = mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), mat, parent); m.scale.set(sx, sy, sz); return m; };
  const taper = (rA, rB, len, mat, parent = root) => mesh(new THREE.CylinderGeometry(rB, rA, len, 24, 1, true), mat, parent);
  const arc = (R, tube, ang, mat, parent) => mesh(new THREE.TorusGeometry(R, tube, 10, 32, ang), mat, parent);

  // pelvis, belt kit, parka
  const pelvis = new THREE.Group(); root.add(pelvis);
  sph(0.13, 0.13, 0.18, MAT.camo, pelvis).position.set(-0.005, 0.03, 0);
  const torso = new THREE.Group(); torso.position.y = 0.05; pelvis.add(torso);
  const prof = [[0.176, -0.2], [0.178, -0.06], [0.18, 0.06], [0.188, 0.2], [0.205, 0.34], [0.214, 0.44], [0.2, 0.52], [0.145, 0.575], [0.07, 0.605], [0.001, 0.61]].map(p => new THREE.Vector2(p[0], p[1]));
  const chest = mesh(new THREE.LatheGeometry(prof, 48), MAT.camo, torso); chest.scale.set(0.84, 1, 1);
  const surfX = y => { for (let i = 1; i < prof.length; i++) { const a = prof[i - 1], b = prof[i]; if (y <= b.y) return 0.84 * lerp(a.x, b.x, (y - a.y) / (b.y - a.y)); } return 0; };
  const belt = mesh(new THREE.CylinderGeometry(1, 1, 0.055, 48, 1, true), MAT.webbing, torso); belt.scale.set(0.84 * 0.183, 1, 0.183); belt.position.y = 0.0;
  for (const [y, z, w] of [[0.3, 0.0, 0.1], [0.3, 0.1, 0.075], [0.3, -0.1, 0.075], [0.02, 0.15, 0.09], [0.02, -0.15, 0.09]]) {
    const pz = mesh(new THREE.BoxGeometry(0.05, 0.1, w), MAT.olive, torso); pz.position.set(surfX(y) * Math.sqrt(Math.max(0.2, 1 - (z / 0.2) ** 2)) + 0.018, y, z);
  }
  mesh(new THREE.BoxGeometry(0.02, 0.4, 0.05), MAT.webbing, torso).position.set(surfX(0.4) - 0.005, 0.38, 0.12);
  mesh(new THREE.BoxGeometry(0.02, 0.4, 0.05), MAT.webbing, torso).position.set(surfX(0.4) - 0.005, 0.38, -0.12);
  for (const s of [1, -1]) sph(0.075, 0.075, 0.075, MAT.camo, torso).position.set(0, 0.5, s * 0.205);
  const neck = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 20), MAT.skin, torso); neck.position.set(0.008, 0.62, 0);
  const ruff = mesh(new THREE.TorusGeometry(0.105, 0.05, 14, 40), MAT.fur, torso); ruff.rotation.x = Math.PI / 2; ruff.scale.set(1.0, 1.08, 0.8); ruff.position.set(-0.012, 0.6, 0);

  // scarf tail streaming from the back of the neck (cloth, animated by wind)
  const scarfGeo = new THREE.PlaneGeometry(0.11, 0.55, 2, 16), scarf = mesh(scarfGeo, MAT.scarf, torso); scarf.castShadow = false;
  const scarfBase = scarfGeo.attributes.position.array.slice();

  // head
  const head = new THREE.Group(); head.position.set(0.014, 0.655, 0); torso.add(head);
  sph(0.152, 0.172, 0.124, MAT.skin, head).position.set(0, 0.15, 0);
  const jaw = sph(0.112, 0.094, 0.098, MAT.stubble, head); jaw.position.set(0.03, 0.08, 0);
  const nose = sph(0.04, 0.03, 0.025, MAT.skin, head); nose.position.set(0.15, 0.124, 0); nose.rotation.z = -0.35;
  const bridge = sph(0.022, 0.05, 0.02, MAT.skin, head); bridge.position.set(0.142, 0.15, 0); bridge.rotation.z = -0.25;
  for (const s of [1, -1]) sph(0.015, 0.013, 0.014, MAT.skin, head).position.set(0.142, 0.108, s * 0.018);
  for (const s of [1, -1]) { const ear = new THREE.Group(); ear.position.set(-0.02, 0.15, s * 0.122); head.add(ear); sph(0.024, 0.042, 0.01, MAT.skin, ear); const rim = arc(0.026, 0.007, Math.PI * 1.45, MAT.skin, ear); rim.rotation.z = Math.PI * 0.3; rim.scale.set(0.85, 1.4, 1); }
  const mous = arc(0.04, 0.0085, 1.45, MAT.hairDark, head); mous.rotation.set(0, Math.PI / 2, Math.PI / 2 - 0.725); mous.position.set(0.154, 0.066, 0); mous.scale.set(1, 0.7, 1);
  const smile = arc(0.03, 0.0055, 1.3, MAT.lip, head); smile.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.65); smile.position.set(0.143, 0.077, 0);
  const brows = [], lids = [], sparks = [], eyes = [];
  for (const s of [1, -1]) {
    const eg = new THREE.Group(); eg.position.set(0.125, 0.164, s * 0.054); eg.scale.set(0.45, 0.72, 0.72); head.add(eg); eyes.push(eg);
    sph(0.035, 0.035, 0.035, MAT.sclera, eg);
    const ir = mesh(new THREE.CircleGeometry(0.021, 48), MAT.iris, eg); ir.position.x = 0.0345; ir.rotation.y = Math.PI / 2;
    const pu = mesh(new THREE.CircleGeometry(0.0082, 32), MAT.pupil, eg); pu.position.x = 0.0351; pu.rotation.y = Math.PI / 2;
    const co = mesh(new THREE.SphereGeometry(0.0265, 32, 20, 0, TAU, 0, 0.95), MAT.cornea, eg); co.rotation.z = -Math.PI / 2; co.position.x = 0.0125; co.castShadow = false;
    const sp = sph(0.0026, 0.0026, 0.0026, MAT.spark.clone(), eg); sp.position.set(0.0395, 0.008, -s * 0.004); sp.castShadow = false; sparks.push(sp);
    const lid = new THREE.Group(); eg.add(lid);
    mesh(new THREE.SphereGeometry(0.0378, 32, 16, 0, TAU, 0, Math.PI / 2), MAT.skin, lid);
    for (let i = 0; i < 15; i++) { const a = -1.15 + i / 14 * 2.3, p = V3(Math.cos(a) * 0.0378, 0, Math.sin(a) * 0.0378), l = mesh(new THREE.ConeGeometry(0.0011, 0.011, 4), MAT.lash, lid); l.position.copy(p); l.quaternion.setFromUnitVectors(UP, p.clone().normalize().add(V3(0, 0.55, 0)).normalize()); l.castShadow = false; }
    lids.push(lid);
    const lo = mesh(new THREE.SphereGeometry(0.0374, 32, 16, 0, TAU, Math.PI / 2, Math.PI / 2), MAT.skin, eg); lo.rotation.z = -0.62;
    const brow = arc(0.04, 0.0085, 1.1, MAT.hairDark, head); brow.rotation.set(0, Math.PI / 2, Math.PI / 2 - 0.55); brow.position.set(0.137, 0.166, s * 0.054); brows.push(brow);
  }
  // helmet with goggles
  const helmet = new THREE.Group(); helmet.position.set(-0.005, 0.175, 0); helmet.rotation.z = 0.12; head.add(helmet);
  const shell = mesh(new THREE.SphereGeometry(1, 48, 32, 0, TAU, 0, 1.62), MAT.olive, helmet); shell.scale.set(0.19, 0.2, 0.16);
  const brim = mesh(new THREE.TorusGeometry(1, 0.06, 10, 60), MAT.olive, helmet); brim.rotation.x = Math.PI / 2; brim.scale.set(0.19, 0.16, 0.2); brim.position.y = 0.2 * Math.cos(1.62);
  const band = mesh(new THREE.CylinderGeometry(1, 1, 0.035, 60, 1, true), MAT.black, helmet); band.scale.set(0.193, 1, 0.164); band.position.y = 0.06;
  for (const s of [1, -1]) { const gl = sph(0.03, 0.026, 0.034, MAT.lens, helmet); gl.position.set(0.178, 0.085, s * 0.042); gl.rotation.y = s * 0.25; }
  for (const s of [1, -1]) sph(0.012, 0.03, 0.01, MAT.hairDark, head).position.set(0.012, 0.172, s * 0.124);

  // arms and gloved hands with jointed fingers
  const upArm = [], foreArm = [], elbowJ = [], cuff = [], hands = [];
  for (let i = 0; i < 2; i++) {
    upArm.push(taper(0.07, 0.06, L_UP, MAT.camo)); elbowJ.push(sph(0.062, 0.062, 0.062, MAT.camo)); foreArm.push(taper(0.06, 0.05, L_FORE, MAT.camo));
    cuff.push(mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.06, 20), MAT.glove));
    const hg = new THREE.Group(); root.add(hg); const sd = i === 0 ? 1 : -1;
    sph(0.052, 0.024, 0.046, MAT.glove, hg).position.set(0.045, 0, 0);
    const fingers = [];
    for (let f = 0; f < 4; f++) {
      const b = new THREE.Group(); b.position.set(0.09, 0.0, (f - 1.5) * 0.022); hg.add(b);
      mesh(new THREE.CapsuleGeometry(0.0115, 0.034, 4, 10), MAT.glove, b).rotation.z = Math.PI / 2; b.children[0].position.x = 0.022;
      const m = new THREE.Group(); m.position.x = 0.045; b.add(m);
      mesh(new THREE.CapsuleGeometry(0.0108, 0.028 - Math.abs(f - 1.5) * 0.004, 4, 10), MAT.glove, m).rotation.z = Math.PI / 2; m.children[0].position.x = 0.019;
      fingers.push([b, m]);
    }
    const th = new THREE.Group(); th.position.set(0.035, -0.012, -sd * 0.04); th.rotation.y = sd * 0.7; hg.add(th);
    mesh(new THREE.CapsuleGeometry(0.0125, 0.04, 4, 10), MAT.glove, th).rotation.z = Math.PI / 2; th.children[0].position.x = 0.026;
    hands.push({ g: hg, fingers, th });
  }

  // rifle
  const rifle = new THREE.Group(); root.add(rifle);
  const rb = (w, h, d, mat, x, y, z) => { const m = mesh(new THREE.BoxGeometry(w, h, d), mat, rifle); m.position.set(x, y, z); return m; };
  rb(0.32, 0.075, 0.045, MAT.gunmetal, -0.03, 0, 0);
  rb(0.25, 0.06, 0.055, MAT.polymer, 0.25, -0.005, 0);
  const brl = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.24, 12), MAT.gunmetal, rifle); brl.rotation.z = Math.PI / 2; brl.position.set(0.48, 0.008, 0);
  const mz = mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.06, 12), MAT.black, rifle); mz.rotation.z = Math.PI / 2; mz.position.set(0.61, 0.008, 0);
  const gas = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 10), MAT.gunmetal, rifle); gas.rotation.z = Math.PI / 2; gas.position.set(0.3, 0.045, 0);
  for (let i = 0; i < 4; i++) { const seg = rb(0.05, 0.06, 0.03, MAT.polymer, 0.03 + i * 0.012, -0.07 - i * 0.052, 0); seg.rotation.z = 0.22 + i * 0.07; }
  const pg = rb(0.04, 0.1, 0.035, MAT.polymer, -0.13, -0.075, 0); pg.rotation.z = -0.35;
  rb(0.26, 0.065, 0.04, MAT.polymer, -0.32, -0.02, 0).rotation.z = -0.08;
  rb(0.04, 0.12, 0.045, MAT.polymer, -0.46, -0.035, 0);
  rb(0.13, 0.045, 0.04, MAT.black, -0.02, 0.06, 0); const op = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 16), MAT.black, rifle); op.rotation.z = Math.PI / 2; op.position.set(-0.02, 0.095, 0);
  const strapMat = MAT.webbing; let strap = null;

  // legs and boots
  const thigh = [], knee = [], shin = [], bootShaft = [], boot = [], hipJ = [];
  for (let s = 0; s < 2; s++) {
    hipJ.push(sph(0.095, 0.095, 0.095, MAT.camo)); thigh.push(taper(0.098, 0.078, L_THIGH, MAT.camo)); knee.push(sph(0.08, 0.075, 0.08, MAT.camo)); shin.push(taper(0.076, 0.07, L_SHIN, MAT.camo));
    bootShaft.push(mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.16, 24), MAT.boot));
    const g = new THREE.Group(); root.add(g);
    mesh(new THREE.BoxGeometry(LH + LT + 0.02, 0.035, 0.11), MAT.sole, g).position.set((LT - LH) / 2, -ANKLE_H + 0.0175, 0);
    sph(0.148, 0.068, 0.058, MAT.boot, g).position.set(0.055, -ANKLE_H + 0.066, 0);
    mesh(new THREE.BoxGeometry(0.075, 0.06, 0.1), MAT.boot, g).position.set(-0.035, -ANKLE_H + 0.06, 0);
    sph(0.065, 0.05, 0.055, MAT.boot, g).position.set(0.13, -ANKLE_H + 0.055, 0);
    boot.push(g);
  }

  const tmpS = V3(), tmpT = V3(), tmpE = V3(), tA = V3(), tB = V3();
  const toRoot = (obj, x, y, z, out) => root.worldToLocal(obj.localToWorld(out.set(x, y, z)));
  const curlHand = (h, c) => { h.fingers.forEach(([b, m], i) => { b.rotation.z = -c * (0.95 + i * 0.05); m.rotation.z = -c * 1.1; }); h.th.rotation.z = -c * 0.6; };

  function update(P) {
    // legs
    let hipX, hipY;
    const legs = [];
    if (P.legs.mode === 'walk') {
      const wt = P.legs.wt, tau0 = wt / T_GAIT + PH0;
      hipX = P.legs.x0 + V_WALK * wt; hipY = HIP_WALK + 0.02 * Math.cos(4 * Math.PI * (tau0 - 0.3));
      pelvis.rotation.z = 0.012 * Math.sin(4 * Math.PI * (tau0 - 0.3));
      for (let s = 0; s < 2; s++) legs.push(footPose(wt, s * 0.5, P.legs.x0));
      P.bob = Math.sin(4 * Math.PI * (tau0 - 0.3) - 1.2);
    } else {
      const att = P.legs.attention || 0;
      hipX = 0; hipY = 0.935 + 0.004 * Math.sin(TAU * P.time / P.breath);
      pelvis.rotation.z = 0;
      for (let s = 0; s < 2; s++) legs.push({ x: (s ? -0.03 : 0.03) * (1 - att), y: ANKLE_H, ang: 0 });
      P.bob = 0;
    }
    pelvis.position.set(hipX, hipY, 0);
    const br = Math.sin(TAU * P.time / P.breath);
    torso.rotation.z = (P.lean ?? -0.05) + 0.006 * br;
    torso.scale.set(1 + 0.006 * br, 1 + 0.004 * br, 1 + 0.01 * br);
    head.rotation.set(P.head.roll || 0, P.head.yaw || 0, (P.head.pitch || 0) - torso.rotation.z * 0.6 + 0.012 * (P.bob || 0), 'YZX');
    // face
    const open = P.face.open;
    lids.forEach(l => { l.rotation.z = lerp(-1.15, 0.5, open); });
    brows.forEach((b, i) => { b.position.y = 0.166 - 0.006 * P.face.brow; b.rotation.x = (i ? -1 : 1) * 0.12 * P.face.brow; });
    smile.scale.set(1, 1 - 0.6 * (P.face.smile || 0), 1); smile.position.y = 0.077 - 0.004 * (P.face.smile || 0);
    sparks.forEach(s => s.material.color.setRGB(...(P.spark || [3, 3.2, 3.4]).map(v => v * 0.55)));
    // scarf in the wind (torso space)
    const sp = scarfGeo.attributes.position, wl = P.windLocal || V3(-1, 0, 0), ws = P.windStrength ?? 0.5;
    for (let i = 0; i < sp.count; i++) {
      const bx = scarfBase[i * 3], by = scarfBase[i * 3 + 1], u = clamp((0.275 - by) / 0.55, 0, 1);
      const wave = Math.sin(P.time * 9 - u * 7 + bx * 6) * 0.05 * u * (0.4 + ws) + Math.sin(P.time * 4.3 - u * 3) * 0.03 * u;
      const lift = ws * u * u;
      sp.setXYZ(i, -0.11 - 0.05 * u + wl.x * 0.35 * lift - 0.02 * u, 0.6 - u * 0.5 * (1 - 0.55 * ws) + wave * 0.5, bx * 1.2 + 0.03 + wl.z * 0.3 * lift + wave);
    }
    sp.needsUpdate = true; scarfGeo.computeVertexNormals();

    root.updateMatrixWorld(true);
    // legs, boots
    for (let s = 0; s < 2; s++) {
      const z = s === 0 ? HIP_Z : -HIP_Z, fp = legs[s];
      const ik = legIK(hipX, hipY, fp.x, fp.y);
      const Hh = tA.set(hipX, hipY, z), K = tB.set(ik.kx, ik.ky, z), A = V3(ik.ax, ik.ay, z);
      hipJ[s].position.copy(Hh); setLimb(thigh[s], Hh, K); knee[s].position.copy(K); setLimb(shin[s], K, A);
      const dKA = V3().subVectors(K, A).normalize(); bootShaft[s].position.copy(A).addScaledVector(dKA, 0.07); bootShaft[s].quaternion.setFromUnitVectors(UP, dKA);
      boot[s].position.copy(A); boot[s].rotation.set(0, (P.legs.attention ? (s ? 0.28 : -0.28) : 0), fp.ang);
    }
    // rifle
    const RA = RIFLE[P.rifle.a], RB = RIFLE[P.rifle.b], rw = P.rifle.w;
    const rp = RA.p.clone().lerp(RB.p, rw).add(P.rifle.off || V3()), rq = RA.q.clone().slerp(RB.q, rw);
    rifle.position.copy(toRoot(torso, rp.x, rp.y, rp.z, V3()));
    const tq = new THREE.Quaternion(); torso.getWorldQuaternion(tq); const rootQ = new THREE.Quaternion(); root.getWorldQuaternion(rootQ);
    rifle.quaternion.copy(rootQ.clone().invert().multiply(tq).multiply(rq));
    rifle.updateMatrixWorld(true);
    // sling strap from the rifle stock up over the left shoulder
    const sA = toRoot(rifle, -0.42, 0.02, 0.03, V3()), sB = toRoot(torso, 0.02, 0.56, -0.16, V3()), sC = toRoot(torso, -0.15, 0.4, 0.05, V3());
    if (strap) { strap.geometry.dispose(); root.remove(strap); }
    strap = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([sA, sC, sB]), 16, 0.012, 5, false), strapMat);
    // arms
    for (let i = 0; i < 2; i++) {
      const sd = i === 0 ? 1 : -1, A = P.arms[i];
      toRoot(torso, 0.0, 0.5, sd * 0.205, tmpS);
      let wrist, xdir, yHint = V3(0, 1, 0), pole = V3(-0.3, -1, sd * 0.7);
      const tgt = (name) => {
        if (name === 'grip') return { w: toRoot(rifle, -0.165, -0.045, sd * 0.0, V3()), x: toRoot(rifle, -0.13, -0.16, 0, V3()).sub(toRoot(rifle, -0.165, -0.045, 0, V3())), y: V3(0.2, 0.3, sd).normalize() };
        if (name === 'guard') return { w: toRoot(rifle, 0.12, -0.075, -0.045, V3()), x: toRoot(rifle, 0.2, -0.04, 0.05, V3()).sub(toRoot(rifle, 0.12, -0.075, -0.045, V3())), y: V3(0, -1, 0) };
        if (name === 'salute') return { w: toRoot(head, 0.02, 0.2, 0.2, V3()), x: toRoot(head, 0.12, 0.27, 0.11, V3()).sub(toRoot(head, 0.02, 0.2, 0.2, V3())), y: V3(0.4, 0.2, 1) };
        if (name === 'side') return { w: toRoot(pelvis, 0.01, -0.2, sd * 0.235, V3()), x: V3(0.05, -1, 0), y: V3(0, 0, sd) };
        return { w: toRoot(pelvis, 0.06, -0.13, sd * 0.25, V3()), x: V3(0.2, -1, 0), y: V3(0, 0, sd) };    // relaxed
      };
      const ta = tgt(A.a), tb = tgt(A.b), k = A.w ?? 0;
      wrist = ta.w.lerp(tb.w, k); xdir = ta.x.normalize().lerp(tb.x.normalize(), k).normalize(); yHint = ta.y.lerp(tb.y, k).normalize();
      if (A.a === 'salute' || A.b === 'salute') pole = pole.lerp(V3(0.25, 0.15, sd), A.b === 'salute' ? k : 1 - k).normalize();
      armIK(tmpS, wrist, pole, tmpE);
      setLimb(upArm[i], tmpS, tmpE); elbowJ[i].position.copy(tmpE); setLimb(foreArm[i], tmpE, wrist);
      cuff[i].position.copy(wrist).addScaledVector(V3().subVectors(tmpE, wrist).normalize(), 0.03); cuff[i].quaternion.copy(foreArm[i].quaternion);
      hands[i].g.position.copy(wrist); hands[i].g.quaternion.copy(basisQuat(xdir, yHint));
      curlHand(hands[i], A.curl);
    }
  }
  function eyeWorld(i = 0) { const e = eyes[i]; const p = V3(); e.getWorldPosition(p); const q = new THREE.Quaternion(); head.getWorldQuaternion(q); return { p, fwd: V3(1, 0, 0).applyQuaternion(q), right: V3(0, 0, 1).applyQuaternion(q), up: V3(0, 1, 0).applyQuaternion(q) }; }
  function mouthWorld() { const p = V3(0.17, 0.07, 0); head.localToWorld(p); const q = new THREE.Quaternion(); head.getWorldQuaternion(q); return { p, fwd: V3(1, 0, 0).applyQuaternion(q) }; }
  function chestWorld() { return torso.localToWorld(V3(0.05, 0.35, 0)); }
  return { root, update, eyeWorld, mouthWorld, chestWorld };
}

/* =====================================================================
   ENVIRONMENTS
   ===================================================================== */
// terrain heights (metres). The patrol path runs along +x on a ridge crest at y = 0.
function mountainH(x, z) {
  const r = Math.hypot(x, z);
  const h = 3100 * ridgedN(x / 3400 + 11.3, z / 3400 - 4.1, 6, 3) + 450 * fbm(x / 1200, z / 1200, 3, 7) - 1450;
  return lerp(-700 - Math.max(0, 900 - r) * 0.25, h, smooth((r - 800) / 1500));
}
function ridgeH(x, z) {
  const az = Math.abs(z), ax = Math.abs(x);
  const crest = (10 * smooth((ax - 25) / 180) + 3 * fbm(x / 70, 3.3, 2, 21)) * smooth((ax - 14) / 40);
  const drop = Math.min(1150, Math.pow(Math.max(0, az - 1.8), 1.28) * 0.62);
  const rough = (fbm(x / 22, z / 22, 4, 23) * 6 + ridgedN(x / 90, z / 90, 3, 29) * 14) * smooth((az - 2.6) / 30);
  return lerp(crest - drop + rough, mountainH(x, z), smooth((Math.hypot(x, z) - 450) / 320));
}
function terrainMesh(size, seg, cx, cz, hf, cols) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hf(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const n = g.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const ny = n.getY(i), y = p.getY(i), sn = smooth((ny - 0.6 - 0.08 * gnoise(p.getX(i) / 40, p.getZ(i) / 40, 31)) / 0.14) * (y < -1050 ? 0.7 : 1);
    const k = 0.9 + 0.1 * gnoise(p.getX(i) / 9, p.getZ(i) / 9, 32);
    c[i * 3] = lerp(cols.rock[0], cols.snow[0], sn) * k; c[i * 3 + 1] = lerp(cols.rock[1], cols.snow[1], sn) * k; c[i * 3 + 2] = lerp(cols.rock[2], cols.snow[2], sn) * k;
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.Mesh(g, MAT.terrain); m.receiveShadow = true; return m;
}

// particles drifting with the wind, wrapped in a box around the camera
function particleField(n, box, size, colorUniform, seed, inBeam) {
  const r = mulberry32(seed), pos = new Float32Array(n * 3), rnd = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * box.x; pos[i * 3 + 1] = (r() - 0.5) * box.y; pos[i * 3 + 2] = (r() - 0.5) * box.z; rnd[i] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('rnd', new THREE.BufferAttribute(rnd, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, wind: { value: V3() }, center: { value: V3() }, box: { value: box }, size: { value: size }, pxScale: { value: 1 }, color: colorUniform, density: { value: 1 }, beamO: { value: V3() }, beamD: { value: V3(1, 0, 0) }, beamBoost: { value: inBeam ? 1 : 0 } },
    vertexShader: `attribute float rnd; uniform float time, size, pxScale, density, beamBoost; uniform vec3 wind, center, box, beamO, beamD; varying float vA; varying float vB;
      void main(){
        vec3 p = position + wind * time * (0.75 + 0.5 * rnd) + vec3(sin(time * 1.3 + rnd * 40.0), sin(time * 0.9 + rnd * 17.0) * 0.6, cos(time * 1.1 + rnd * 29.0)) * 0.12;
        p = mod(p - center + box * 0.5, box) - box * 0.5 + center;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float d = -mv.z; gl_PointSize = clamp(size * (0.6 + 0.8 * rnd) * pxScale / d, 1.0, 70.0);
        vec3 bp = p - beamO; float along = dot(bp, beamD); float rad = length(bp - beamD * along);
        vB = beamBoost * smoothstep(0.55, 0.1, rad) * step(0.0, along);
        vA = (rnd < density ? 1.0 : 0.0) * smoothstep(0.08, 0.6, d) * (1.0 - smoothstep(box.z * 0.32, box.z * 0.5, length(p - center)));
      }`,
    fragmentShader: `uniform vec3 color; varying float vA; varying float vB; void main(){ vec2 c = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.15, length(c)) * vA; if (a < 0.01) discard; gl_FragColor = vec4(color * (1.0 + 6.0 * vB), a * (0.55 + 0.45 * vB)); }`
  });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; return pts;
}

let eyeFill, bunker, outdoor, soldier, sky, snowPts, dustPts, sunLight, hemi, lantern, slitSpot, flag, flagGeo, flagBase, explosions = [], breathPuffs = [], clouds = [];
const snowColor = { value: new THREE.Color(1, 1, 1) }, dustColor = { value: new THREE.Color(1.0, 0.82, 0.6) };
const BEAM_O = V3(1.62, 1.62, 1.0), BEAM_D = V3(-1, -0.3, 0.35).normalize();

function buildBunker() {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x020203); s.fog = new THREE.FogExp2(0x0a0a0c, 0.06);
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; s.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  add(box(4.6, 0.1, 4.6), MAT.wood, 0, -0.05, 0);
  add(box(0.3, 2.5, 4.6), MAT.stone, -2.1, 1.25, 0); add(box(4.6, 2.5, 0.3), MAT.stone, 0, 1.25, -2.1); add(box(4.6, 2.5, 0.3), MAT.stone, 0, 1.25, 2.3);
  // front wall with an observation slit
  add(box(0.3, 1.5, 4.6), MAT.sandbag, 1.78, 0.75, 0);
  add(box(0.3, 0.75, 4.6), MAT.stone, 1.78, 2.13, 0);
  add(box(0.3, 0.28, 0.6), MAT.sandbag, 1.78, 1.62, -0.0); add(box(0.3, 0.28, 2.4), MAT.sandbag, 1.78, 1.62, -1.1 - 0.3); add(box(0.3, 0.28, 0.6), MAT.sandbag, 1.78, 1.62, 2.0);
  add(new THREE.PlaneGeometry(1.3, 0.3), MAT.slit, 1.95, 1.62, 1.0, -Math.PI / 2);
  for (let i = 0; i < 4; i++) add(box(0.16, 0.2, 4.6), MAT.wood, -1.6 + i * 1.1, 2.45, 0);
  add(box(4.6, 0.1, 4.6), MAT.wood, 0, 2.58, 0);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const sb = add(new THREE.CapsuleGeometry(0.11, 0.3, 4, 10), MAT.sandbag, 1.6, 0.12 + r * 0.22, -2.0 + i * 0.5 + (r % 2) * 0.25); sb.rotation.x = Math.PI / 2; sb.scale.set(1, 1, 0.75); }
  add(box(0.6, 0.38, 0.4), MAT.crate, -1.4, 0.19, -1.5, 0.2); add(box(0.5, 0.32, 0.36), MAT.crate, -1.45, 0.55, -1.48, 0.05);
  add(box(0.9, 0.05, 0.6), MAT.wood, -1.3, 0.75, 1.5); add(box(0.05, 0.75, 0.05), MAT.wood, -1.7, 0.375, 1.25); add(box(0.05, 0.75, 0.05), MAT.wood, -0.9, 0.375, 1.75);
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 16), MAT.metal, -1.1, 0.9, 1.45);
  // lantern
  const lg = new THREE.Group(); lg.position.set(-0.55, 2.0, 0.95); s.add(lg);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.14, 16), MAT.lanternGlow); lg.add(glass);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 16), MAT.metal); cap.position.y = 0.1; lg.add(cap);
  lantern = new THREE.PointLight(0xffa04a, 5.5, 7, 1.6); lantern.position.copy(lg.position); s.add(lantern);
  slitSpot = new THREE.SpotLight(0xb8d0ff, 70, 9, 0.38, 0.6, 1.5); slitSpot.position.set(2.6, 1.9, 1.3); slitSpot.target.position.set(-0.6, 0.9, 0.2);
  slitSpot.castShadow = true; slitSpot.shadow.mapSize.set(1024, 1024); slitSpot.shadow.bias = -0.0005; slitSpot.shadow.normalBias = 0.02; s.add(slitSpot, slitSpot.target);
  s.add(new THREE.HemisphereLight(0x3a4660, 0x2a1a10, 0.35));
  eyeFill = new THREE.PointLight(0xc8d8ff, 0, 0.6, 2); s.add(eyeFill);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.5, 3.4, 24, 1, true), MAT.beam); beam.position.copy(BEAM_O).addScaledVector(BEAM_D, 1.7); beam.quaternion.setFromUnitVectors(UP, BEAM_D.clone().negate()); s.add(beam);
  dustPts = particleField(2600, V3(5, 3, 5), 0.006, dustColor, 41, true); dustPts.material.uniforms.beamO.value.copy(BEAM_O); dustPts.material.uniforms.beamD.value.copy(BEAM_D); s.add(dustPts);
  return s;
}

const SUN_DAWN = V3(0.3, 0.09, -1).normalize(), SUN_GOLD = V3(-0.13, 0.22, -1).normalize();
function buildOutdoor() {
  const s = new THREE.Scene(); s.fog = new THREE.FogExp2(0x9aa8c0, 0.00016);
  sky = new THREE.Mesh(new THREE.SphereGeometry(13000, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { sunDir: { value: SUN_DAWN.clone() }, zenith: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, haze: { value: 1 }, sunSize: { value: 0.028 }, overcast: { value: 0 } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 sunDir, zenith, horizon, sunCol; uniform float haze, sunSize, overcast; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0); vec3 col = mix(horizon, zenith, pow(h, 0.5));
        float s = max(dot(d, sunDir), 0.0); col += sunCol * (pow(s, 6.0) * 0.28 * haze + pow(s, 48.0) * 0.55);
        float disc = smoothstep(cos(sunSize), cos(sunSize * 0.82), s); col += sunCol * 5.0 * disc * (1.0 - overcast);
        col = mix(col, horizon * 0.85, smoothstep(0.0, -0.2, d.y)); gl_FragColor = vec4(col, 1.0); }`
  })); sky.renderOrder = -10; s.add(sky);
  const cols = { snow: [0.86, 0.9, 0.98], rock: [0.2, 0.19, 0.2] };
  s.add(terrainMesh(26000, 320, 0, -4000, mountainH, cols));
  s.add(terrainMesh(1500, 300, 0, 0, ridgeH, cols));
  const pg = new THREE.PlaneGeometry(64, 5.2, 320, 26); pg.rotateX(-Math.PI / 2);
  const pp = pg.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i); pp.setY(i, ridgeH(x, z) + 0.035 + 0.025 * gnoise(x * 2.5, z * 2.5, 33) + 0.01 * gnoise(x * 9, z * 9, 34)); }
  pg.computeVertexNormals(); const path = new THREE.Mesh(pg, MAT.snow); path.receiveShadow = true; s.add(path);
  // rocks along the ridge
  const r = mulberry32(51);
  for (let i = 0; i < 60; i++) {
    const x = (r() - 0.5) * 60, side = r() < 0.5 ? -1 : 1, z = side * (2.0 + r() * 7), sc = 0.25 + Math.pow(r(), 2) * 1.4;
    if (Math.abs(x - 6) < 5 && z < 0 && z > -7) continue;
    const g = new THREE.IcosahedronGeometry(1, 1), gp = g.attributes.position;
    for (let k = 0; k < gp.count; k++) { const f = 0.75 + 0.5 * (ih(Math.round(gp.getX(k) * 100) + i * 7, Math.round(gp.getY(k) * 100), Math.round(gp.getZ(k) * 100)) & 255) / 255; gp.setXYZ(k, gp.getX(k) * f, gp.getY(k) * f * 0.7, gp.getZ(k) * f); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, MAT.rock); m.scale.setScalar(sc); m.position.set(x, ridgeH(x, z) + sc * 0.25, z); m.rotation.set(r(), r() * 6, r()); m.castShadow = m.receiveShadow = true; s.add(m);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), MAT.snow); cap.scale.set(sc * 1.0, sc * 0.32, sc * 1.0); cap.position.set(x, ridgeH(x, z) + sc * 0.58, z); cap.receiveShadow = true; s.add(cap);
  }
  // the outpost: stone hut, sandbag walls, antenna, crates, flag
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; s.add(m); return m; };
  add(new THREE.BoxGeometry(3.2, 2.3, 2.6), MAT.stone, 9.6, 1.1, -4.6, 0.08); add(new THREE.BoxGeometry(3.5, 0.18, 2.9), MAT.snow, 9.6, 2.33, -4.6, 0.08);
  add(new THREE.BoxGeometry(0.8, 1.6, 0.06), MAT.wood, 9.1, 0.8, -3.28, 0.08);
  for (let rr = 0; rr < 3; rr++) for (let i = 0; i < 12; i++) { const a = -0.2 + i * 0.16, sb = add(new THREE.CapsuleGeometry(0.13, 0.32, 4, 10), MAT.sandbag, 6.8 + Math.cos(a) * 3.2 + 0.0, 0.13 + rr * 0.24, -2.6 - Math.sin(a) * 1.6, a + Math.PI / 2); sb.rotation.z = Math.PI / 2; sb.scale.set(0.8, 1, 1); }
  add(new THREE.CylinderGeometry(0.03, 0.04, 6, 8), MAT.metal, 11.6, 3, -5.8); add(new THREE.BoxGeometry(0.6, 0.4, 0.4), MAT.crate, 7.8, 0.2, -3.0, 0.3);
  add(new THREE.BoxGeometry(0.5, 0.35, 0.35), MAT.crate, 8.3, 0.18, -2.7, -0.2);
  add(new THREE.CylinderGeometry(0.035, 0.045, 3.5, 12), MAT.metal, 5.1, 1.75, -1.1); add(new THREE.SphereGeometry(0.06, 12, 8), MAT.metal, 5.1, 3.52, -1.1);
  add(new THREE.CylinderGeometry(0.35, 0.45, 0.25, 16), MAT.stone, 5.1, 0.1, -1.1);
  flagGeo = new THREE.PlaneGeometry(1.5, 1.0, 40, 26); flagBase = flagGeo.attributes.position.array.slice();
  flag = new THREE.Mesh(flagGeo, MAT.flag); flag.position.set(5.1 + 0.04, 2.95, -1.1); flag.castShadow = true; s.add(flag);
  // sea of clouds in the valleys
  for (const [y, op, sc] of [[-480, 0.85, 1], [-560, 0.7, 1.6]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(22000, 22000), new THREE.MeshBasicMaterial({ map: TEX.cloud.clone(), transparent: true, opacity: op, depthWrite: false, color: 0xffffff }));
    m.material.map.repeat.set(7 * sc, 7 * sc); m.material.map.needsUpdate = true; m.rotation.x = -Math.PI / 2; m.position.set(0, y, -3000); s.add(m); clouds.push(m);
  }
  // distant explosions on far ridges
  const mkExplosion = (pos, t0, scale) => {
    const g = new THREE.Group(); g.position.copy(pos); s.add(g);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.soft, color: new THREE.Color(9, 4.5, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); g.add(flash);
    const fire = [0, 1, 2].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.smoke, color: new THREE.Color(5, 2.2, 0.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); g.add(sp); return sp; });
    const smoke = Array.from({ length: 10 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.smoke, color: new THREE.Color(0.22, 0.2, 0.19), depthWrite: false, transparent: true, fog: true })); g.add(sp); return sp; });
    const rr = mulberry32(Math.round(t0 * 100)), dpos = new Float32Array(60 * 3), dvel = [];
    for (let i = 0; i < 60; i++) dvel.push(V3(rr() - 0.5, 0.6 + rr(), rr() - 0.5).normalize().multiplyScalar(40 + rr() * 60));
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    const debris = new THREE.Points(dg, new THREE.PointsMaterial({ color: new THREE.Color(3, 1.4, 0.4), size: 3, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false })); g.add(debris);
    explosions.push({ g, t0, scale, flash, fire, smoke, debris, dvel, rr: mulberry32(7) });
  };
  const P0 = V3(25, 38, 55).addScaledVector(V3(SUN_DAWN.x, 0, SUN_DAWN.z).normalize(), -900).add(V3(0, 350, 0));
  const d1 = V3(SUN_DAWN.x, 0, SUN_DAWN.z).normalize().applyAxisAngle(UP, 0.26), e1 = P0.clone().addScaledVector(d1, 6200); e1.y = mountainH(e1.x, e1.z) + 40;
  mkExplosion(e1, 8.3, 1.4);
  const e2 = V3(-0.8, 0, -1).normalize().multiplyScalar(5200); e2.y = mountainH(e2.x, e2.z) + 40;
  mkExplosion(e2, 12.2, 1.0);
  // lights
  hemi = new THREE.HemisphereLight(0x9fb4d8, 0xb8b2aa, 0.9); s.add(hemi);
  sunLight = new THREE.DirectionalLight(0xffd2a0, 3); sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048); const sc = sunLight.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 80;
  sunLight.shadow.bias = -0.0004; sunLight.shadow.normalBias = 0.03; s.add(sunLight, sunLight.target);
  snowPts = particleField(9000, V3(30, 16, 30), 0.016, snowColor, 61, false); s.add(snowPts);
  return s;
}
function updateExplosions(t) {
  for (const e of explosions) {
    const a = t - e.t0, vis = a >= 0 && a < 9; e.g.visible = vis; if (!vis) continue;
    const k = e.scale;
    const fl = a < 0.12 ? a / 0.12 : Math.exp(-(a - 0.12) * 4.5); e.flash.scale.setScalar(k * (140 + 260 * Math.min(1, a * 3))); e.flash.material.opacity = fl;
    e.fire.forEach((f, i) => { const aa = a - i * 0.08; f.visible = aa > 0; f.position.set(Math.sin(i * 2.1) * 25 * k, (20 + aa * 30) * k, Math.cos(i * 1.7) * 25 * k); f.scale.setScalar(k * (60 + aa * 90)); f.material.opacity = Math.max(0, 1 - aa / 1.6); });
    e.smoke.forEach((sm, i) => { const aa = a - 0.2 - i * 0.12; sm.visible = aa > 0; const rise = aa * (22 + i * 3); sm.position.set(Math.sin(i * 1.9) * 30 * k + aa * 8, (30 + rise) * k, Math.cos(i * 2.3) * 30 * k); sm.scale.setScalar(k * (70 + aa * 45 + i * 6)); sm.material.opacity = Math.max(0, Math.min(0.85, aa * 2) * (1 - aa / 8.5)); });
    const dp = e.debris.geometry.attributes.position;
    for (let i = 0; i < e.dvel.length; i++) { const v = e.dvel[i]; dp.setXYZ(i, v.x * a * k, (v.y * a - 4.9 * a * a) * k, v.z * a * k); }
    dp.needsUpdate = true; e.debris.material.opacity = Math.max(0, 1 - a / 3);
  }
}
function updateFlag(t, strength) {
  const p = flagGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const bx = flagBase[i * 3], by = flagBase[i * 3 + 1], u = (bx + 0.75) / 1.5;
    const w = Math.sin(t * 7.5 - u * 8.5 + by * 1.5) * 0.11 * u * strength + Math.sin(t * 4.1 - u * 4.3) * 0.06 * u * strength + Math.sin(t * 13 - u * 15 + by * 4) * 0.018 * u;
    p.setXYZ(i, bx + 0.75 - 0.05 * u * u * strength, by - 0.08 * u * u * (1.2 - strength), w);
  }
  p.needsUpdate = true; flagGeo.computeVertexNormals();
}

/* ---------------- breath fog ---------------- */
let breathGroup;
function buildBreath() {
  breathGroup = new THREE.Group();
  for (let i = 0; i < 14; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.smoke, color: 0xe8eef6, transparent: true, depthWrite: false, opacity: 0 })); breathGroup.add(sp); breathPuffs.push(sp); }
}
function updateBreath(t, period, mouth, wind, gain) {
  // puffs are born at fixed times, so the state is a function of time
  let k = 0;
  for (let n = Math.floor(t / period) - 1; n <= Math.floor(t / period); n++) for (let j = 0; j < 7; j++) {
    const born = n * period + 0.15 + j * 0.13, age = t - born, sp = breathPuffs[k++ % breathPuffs.length];
    if (age < 0 || age > 2.2 || gain <= 0) { sp.visible = false; continue; }
    sp.visible = true;
    sp.position.copy(mouth.p).addScaledVector(mouth.fwd, 0.05 + age * 0.28).addScaledVector(wind, age * 0.12).add(V3(0, age * 0.05 + 0.01 * j, 0));
    sp.scale.setScalar(0.06 + age * 0.22); sp.material.opacity = gain * 0.28 * Math.min(1, age * 6) * Math.max(0, 1 - age / 2.2);
  }
}

/* =====================================================================
   POST: depth of field, bloom, tone map, grade
   ===================================================================== */
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
class DofPass extends Pass {
  constructor(w, h) {
    super(); this.needsSwap = true; this.rtCoc = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    const common = { vertexShader: VERT, depthTest: false, depthWrite: false };
    this.matCoc = new THREE.ShaderMaterial({ ...common, uniforms: { tColor: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 100 }, focus: { value: 5 }, K: { value: 20 }, maxBlur: { value: 18 }, nearK: { value: 0.35 } },
      fragmentShader: `uniform sampler2D tColor, tDepth; uniform float near, far, focus, K, maxBlur, nearK; varying vec2 vUv;
        void main(){ vec3 c = texture2D(tColor, vUv).rgb; float d = texture2D(tDepth, vUv).x; float zn = d * 2.0 - 1.0;
          float z = 2.0 * near * far / (far + near - zn * (far - near)); float coc = K * abs(z - focus) / z; if (z < focus) coc *= nearK; gl_FragColor = vec4(c, min(coc, maxBlur)); }` });
    this.matGather = new THREE.ShaderMaterial({ ...common, uniforms: { tCoc: { value: null }, texel: { value: new THREE.Vector2(1 / w, 1 / h) }, seed: { value: 0 }, vig: { value: 0.34 } },
      fragmentShader: `uniform sampler2D tCoc; uniform vec2 texel; uniform float seed, vig; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
        void main(){ vec4 c0 = texture2D(tCoc, vUv); float R = c0.a; vec3 col = c0.rgb;
          if (R > 0.8) { float rot = hash(gl_FragCoord.xy) * 6.2831853; vec3 acc = col; float ws = 1.0;
            for (int i = 0; i < 56; i++) { float fi = float(i) + 0.5; float r = sqrt(fi / 56.0); float a = fi * 2.3999632 + rot;
              vec2 o = vec2(cos(a), sin(a)) * r * R; vec4 s = texture2D(tCoc, vUv + o * texel);
              float w = clamp(s.a + 1.0 - length(o), 0.0, 1.0); float lum = dot(s.rgb, vec3(0.3, 0.55, 0.15)); w *= 1.0 + 0.35 * min(lum, 8.0);
              acc += s.rgb * w; ws += w; }
            col = acc / ws; }
          vec2 q = vUv - 0.5; q.x *= 0.56; col *= 1.0 - vig * smoothstep(0.22, 0.62, length(q)); gl_FragColor = vec4(col, 1.0); }` });
    this.quad = new FullScreenQuad(null);
  }
  render(renderer, writeBuffer, readBuffer) {
    this.matCoc.uniforms.tColor.value = readBuffer.texture; this.matCoc.uniforms.tDepth.value = readBuffer.depthTexture;
    this.quad.material = this.matCoc; renderer.setRenderTarget(this.rtCoc); this.quad.render(renderer);
    this.matGather.uniforms.tCoc.value = this.rtCoc.texture; this.quad.material = this.matGather;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }
}

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 15000);
let composer, renderPass, dof, bloom, accRT, accQuad, accMat, outQuad, outMat;
function buildPost() {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H) });
  composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H); composer.renderToScreen = false;
  renderPass = new RenderPass(outdoor, camera); composer.addPass(renderPass);
  dof = new DofPass(W, H); composer.addPass(dof);
  bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.45, 0.6, 1.2); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  accRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  accMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { t: { value: null }, w: { value: 1 } }, blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
    fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb * w, 1.0); }' });
  accQuad = new FullScreenQuad(accMat);
  outMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { t: { value: accRT.texture }, fade: { value: 1 }, seed: { value: 0 } }, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D t; uniform float fade, seed; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
      void main(){ vec2 d = vUv - 0.5; float ca = 0.006 * dot(d, d);
        vec3 c = vec3(texture2D(t, vUv + d * ca).r, texture2D(t, vUv).g, texture2D(t, vUv - d * ca).b);
        float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(c, c * vec3(0.92, 1.0, 1.08), smoothstep(0.45, 0.0, l) * 0.5); c = mix(c, c * vec3(1.06, 1.0, 0.93), smoothstep(0.5, 1.0, l) * 0.5);
        c += (h(gl_FragCoord.xy) - 0.5) * 0.03; gl_FragColor = vec4(c * fade, 1.0); }` });
  outQuad = new FullScreenQuad(outMat);
}

/* =====================================================================
   DIRECTION: shots, character performance, weather, camera
   ===================================================================== */
const ENV = {
  dawn: { sun: SUN_DAWN, sunCol: [1.0, 0.76, 0.52], sunI: 3.4, hemiSky: [0.62, 0.72, 0.92], hemiGround: [0.74, 0.7, 0.68], hemiI: 0.95, fog: [0.66, 0.71, 0.82], fogD: 0.00016, zen: [0.16, 0.3, 0.58], hor: [0.96, 0.8, 0.68], haze: 1.0, over: 0, snow: 0.28, wind: [-5, -0.4, 1.4], exp: 0.85 },
  blizzard: { sun: V3(0.3, 0.3, -1).normalize(), sunCol: [0.86, 0.9, 1.0], sunI: 0.7, hemiSky: [0.74, 0.8, 0.9], hemiGround: [0.8, 0.82, 0.86], hemiI: 1.55, fog: [0.72, 0.77, 0.84], fogD: 0.05, zen: [0.62, 0.67, 0.74], hor: [0.76, 0.8, 0.86], haze: 0.3, over: 1, snow: 1.0, wind: [-13, -1.2, 4.5], exp: 0.92 },
  gold: { sun: SUN_GOLD, sunCol: [1.0, 0.64, 0.34], sunI: 4.2, hemiSky: [0.66, 0.68, 0.86], hemiGround: [0.95, 0.78, 0.6], hemiI: 1.1, fog: [1.0, 0.72, 0.48], fogD: 0.00017, zen: [0.2, 0.3, 0.56], hor: [1.0, 0.72, 0.46], haze: 1.5, over: 0, snow: 0.07, wind: [4.5, -0.3, 1.2], exp: 0.8 }
};
function mixEnv(a, b, k) {
  const o = {}; for (const key of Object.keys(a)) { const va = a[key], vb = b[key];
    if (va instanceof THREE.Vector3) o[key] = va.clone().lerp(vb, k).normalize(); else if (Array.isArray(va)) o[key] = va.map((x, i) => lerp(x, vb[i], k)); else o[key] = key === 'fogD' ? Math.exp(lerp(Math.log(va), Math.log(vb), k)) : lerp(va, vb, k); }
  return o;
}
function applyEnv(e) {
  sunLight.color.setRGB(...e.sunCol); sunLight.intensity = e.sunI; hemi.color.setRGB(...e.hemiSky); hemi.groundColor.setRGB(...e.hemiGround); hemi.intensity = e.hemiI;
  outdoor.fog.color.setRGB(...e.fog); outdoor.fog.density = e.fogD;
  const u = sky.material.uniforms; u.sunDir.value.copy(e.sun); u.zenith.value.setRGB(...e.zen); u.horizon.value.setRGB(...e.hor); u.sunCol.value.setRGB(...e.sunCol); u.haze.value = e.haze; u.overcast.value = e.over;
  snowPts.material.uniforms.density.value = e.snow; snowPts.material.uniforms.wind.value.set(...e.wind);
  snowColor.value.setRGB(0.9 + 0.1 * e.sunCol[0], 0.92 + 0.08 * e.sunCol[1], 0.95 + 0.05 * e.sunCol[2]);
  clouds.forEach(c => c.material.color.setRGB(lerp(e.hor[0], 1, 0.5), lerp(e.hor[1], 1, 0.5), lerp(e.hor[2], 1, 0.5)));
  renderer.toneMappingExposure = e.exp;
}

const BLINKS = [2.15, 9.5, 13.1, 16.6, 19.0, 20.6, 26.2, 28.4];
function eyeOpen(t, ct) {
  let o = t < 0.35 ? 0 : t < 1.05 ? smooth((t - 0.35) / 0.7) : 1;
  for (const b of BLINKS) { const dur = b === 20.6 ? 0.45 : 0.16, d = Math.abs(ct - b - dur / 2); if (d < dur / 2) o = Math.min(o, smooth(d / (dur / 2))); }
  return o;
}

function direct(t) {
  // returns everything needed for frame time t
  const S = { t, cam: {}, sub: '' };
  let ct = t;                                        // character / particle time (slow motion in the close-up)
  if (t >= 20 && t < 22) ct = 20 + (t - 20) * 0.4; else if (t >= 22) ct = 20.8 + (t - 22);
  S.ct = ct;
  const P = { time: ct, breath: 3.4, head: { yaw: 0, pitch: 0 }, face: { open: eyeOpen(t, ct), brow: 0, smile: 0 }, rifle: { a: 'low', b: 'low', w: 0 }, arms: [{ a: 'grip', b: 'grip', curl: 1.05 }, { a: 'guard', b: 'guard', curl: 1.0 }], legs: { mode: 'stand' }, lean: -0.05, spark: [3, 3.2, 3.4] };
  S.P = P;
  if (t < 7) {
    S.scene = 'bunker'; S.root = { p: V3(0, 0, 0), yaw: 0 }; P.spark = [2.2, 2.6, 3.2]; P.breath = 3.6;
    // fists, then the rifle comes up off the sling
    const fist = win(t, 2.75, 3.35), reachR = win(t, 3.55, 4.05), reachL = win(t, 3.85, 4.35), lift = win(t, 3.85, 4.75);
    P.rifle = { a: 'hang', b: 'low', w: lift, off: V3(0, 0.03 * Math.sin(Math.PI * win(t, 4.6, 5.3)), 0) };
    P.arms = [{ a: 'relaxed', b: 'grip', w: reachR, curl: lerp(lerp(0.35, 1.5, fist), 1.05, reachR) }, { a: 'relaxed', b: 'guard', w: reachL, curl: lerp(lerp(0.35, 1.5, fist), 1.0, reachL) }];
    P.face.brow = 0.4 * fist + 0.3 * win(t, 5.0, 5.6);
    P.head = { yaw: -0.22 * win(t, 5.1, 5.8), pitch: 0.16 * win(t, 5.1, 5.8) - 0.05 * (1 - win(t, 2.6, 3.0)) };
  } else if (t < 15) {
    S.scene = 'outdoor'; S.env = ENV.dawn; S.root = { p: V3(0, 0, 0), yaw: 0 }; P.breath = 2.6;
    const aerial = t < 11, wt = aerial ? t - 7 : t - 11, x0 = aerial ? -9.0 : -2.2;
    P.legs = { mode: 'walk', wt, x0 }; P.lean = -0.08; P.face.brow = 0.35;
    P.head = { yaw: aerial ? 0 : -0.12 * win(t, 12.6, 13.3) * (1 - win(t, 14.2, 14.8)), pitch: 0.02 };
    S.walkX = x0 + V_WALK * wt;
  } else if (t < 22) {
    S.scene = 'outdoor'; S.env = ENV.blizzard; S.root = { p: V3(3.0, 0, 0), yaw: 0 }; P.breath = 2.8;
    const adj = Math.sin(Math.PI * win(ct, 15.9, 16.9));
    P.rifle = { a: 'low', b: 'low', w: 0, off: V3(0.02 * adj, 0.05 * adj, 0) };
    P.arms[1].curl = lerp(1.0, 1.35, win(ct, 18.4, 18.9)); P.arms[0].curl = 1.05 + 0.3 * win(ct, 18.5, 19.0);
    P.head = { yaw: 0.42 * win(ct, 16.9, 17.9) * (1 - win(ct, 19.4, 20.2)), pitch: 0.03 };
    P.face.brow = 0.6; P.windStrength = 1.0;
  } else {
    const k = win(t, 22, 25.5);
    S.scene = 'outdoor'; S.env = mixEnv(ENV.blizzard, ENV.gold, k); S.root = { p: V3(6.0, 0, -0.5), yaw: -Math.PI / 2 };
    P.rifle = { a: 'back', b: 'back', w: 0 }; P.legs = { mode: 'stand', attention: 1 }; P.lean = -0.02;
    const sal = win(t, 23.3, 24.1);
    P.arms = [{ a: 'side', b: 'salute', w: sal, curl: lerp(0.5, 0.0, sal) }, { a: 'side', b: 'side', w: 0, curl: 0.55 }];
    P.head = { yaw: 0, pitch: 0.06 }; P.face.brow = lerp(0.5, 0.1, win(t, 24.5, 26)); P.face.smile = 0.55 * win(t, 25.0, 26.5);
    P.windStrength = lerp(1.0, 0.55, k); P.spark = [3.4, 2.6, 1.8];
  }
  if (S.scene === 'outdoor') P.spark = S.env === ENV.blizzard ? [2.6, 2.8, 3.0] : P.spark;
  return S;
}

function placeCamera(S) {
  const t = S.t, cam = { fov: 35, focus: null, K: 22, maxBlur: 18, nearK: 0.35, vig: 0.34 };
  const e = soldier.eyeWorld(0), chest = soldier.chestWorld();
  if (t < 2.6) {                                                         // extreme macro on the eye
    const u = t / 2.6, d = lerp(0.07, 0.15, easeOut(u));
    const dir = e.fwd.clone().multiplyScalar(0.93).addScaledVector(e.right, 0.36).addScaledVector(e.up, 0.05).normalize();
    cam.pos = e.p.clone().addScaledVector(dir, d).addScaledVector(e.up, 0.004 * Math.sin(t * 1.7)); cam.look = e.p.clone().addScaledVector(e.up, 0.002); cam.fov = 30; cam.focus = d; cam.K = 30; cam.maxBlur = 22; cam.nearK = 1;
  } else if (t < 5) {                                                    // through the dust
    const u = ease((t - 2.6) / 2.4);
    cam.pos = V3(-1.05, 1.52, 1.95).lerp(V3(0.8, 1.28, 1.4), u); cam.look = V3(0.22, 1.02, 0.12).lerp(V3(0.26, 1.18, 0.06), u); cam.fov = 36; cam.focus = cam.pos.distanceTo(chest); cam.K = 30;
  } else if (t < 7) {                                                    // fast push-in to the eye
    const u = clamp((t - 5) / 1.85, 0, 1), k = easeIn(u);
    const dir = e.fwd.clone().multiplyScalar(0.92).addScaledVector(e.right, 0.38).addScaledVector(e.up, 0.06).normalize();
    const far = V3(1.15, 1.55, 1.25), near = e.p.clone().addScaledVector(dir, 0.095);
    cam.pos = far.lerp(near, k); cam.look = V3(0.3, 1.5, 0.1).lerp(e.p, Math.min(1, k * 1.4)); cam.fov = lerp(34, 27, k); cam.focus = cam.pos.distanceTo(e.p); cam.K = lerp(28, 30, k); cam.maxBlur = lerp(18, 22, k); cam.nearK = lerp(0.35, 1, k);
  } else if (t < 11) {                                                   // aerial drone establishing shot
    const u = (t - 7) / 4, sh = V3(SUN_DAWN.x, 0, SUN_DAWN.z).normalize();
    const target = V3(S.walkX, 1.2, 0), P1 = V3(S.walkX + 22, 36, 52), P0 = V3(25, 38, 55).addScaledVector(sh, -900).add(V3(0, 350, 0));
    const pu = ease(u); cam.pos = P0.clone().lerp(P1, pu); cam.pos.y += 60 * Math.sin(Math.PI * pu) * 0.4;
    const fwd = SUN_DAWN.clone().lerp(target.clone().sub(cam.pos).normalize(), smooth((u - 0.18) / 0.82)).normalize();
    cam.look = cam.pos.clone().add(fwd); cam.fov = lerp(46, 38, u); cam.K = 0;
  } else if (t < 15) {                                                   // low-angle heroic tracking shot
    const u = (t - 11) / 4, x = S.walkX;
    cam.pos = V3(x + 1.6 - 0.25 * u, 0.32, 1.9 - 0.35 * u); cam.look = V3(x + 0.12, 1.32, 0); cam.fov = 40; cam.focus = cam.pos.distanceTo(chest); cam.K = 26;
  } else if (t < 20) {                                                   // 360° orbit in the blizzard
    const u = (t - 15) / 5, a = 0.62 + TAU * ease(u), c = V3(3.05, 1.22, 0), r = 2.5;
    cam.pos = V3(c.x + Math.cos(a) * r, 1.32 + 0.18 * Math.sin(u * Math.PI), Math.sin(a) * r); cam.look = c; cam.fov = 38; cam.focus = r; cam.K = 24;
  } else if (t < 22) {                                                   // slow-motion close-up
    const u = (t - 20) / 2, e2 = soldier.eyeWorld(1), mid = e.p.clone().add(e2.p).multiplyScalar(0.5).addScaledVector(e.up, -0.02);
    const dir = e.fwd.clone().multiplyScalar(0.82).addScaledVector(e.right, 0.45).addScaledVector(e.up, 0.04).normalize();
    cam.pos = mid.clone().addScaledVector(dir, lerp(0.62, 0.48, ease(u))); cam.look = mid; cam.fov = 30; cam.focus = cam.pos.distanceTo(mid); cam.K = 36; cam.maxBlur = 22;
  } else {                                                               // finale: low angle, then crane up and back
    const u = (t - 22) / 8, k = ease(u);
    cam.pos = V3(6.7, 0.48, 2.75).lerp(V3(7.9, 3.3, 13.8), k); cam.pos.y += 0.8 * Math.sin(Math.PI * k);
    cam.look = V3(5.85, 1.78, -0.6).lerp(V3(5.9, 2.55, -0.8), k); cam.fov = lerp(38, 46, k); cam.focus = cam.pos.distanceTo(chest); cam.K = lerp(20, 6, k);
  }
  camera.fov = cam.fov; camera.near = S.scene === 'bunker' ? 0.01 : (t < 11 && t >= 7 ? 1.0 : 0.05); camera.far = S.scene === 'bunker' ? 30 : 15000;
  camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  if (cam.focus == null) cam.focus = 1000;
  return cam;
}

function poseWorld(t) {
  const S = direct(t), scn = S.scene === 'bunker' ? bunker : outdoor;
  scn.add(soldier.root); scn.add(breathGroup);
  soldier.root.position.copy(S.root.p); soldier.root.rotation.set(0, S.root.yaw, 0); soldier.root.updateMatrixWorld(true);
  if (S.env) {
    applyEnv(S.env);
    const wl = V3(...S.env.wind).normalize().applyAxisAngle(UP, -S.root.yaw); S.P.windLocal = wl; S.P.windStrength = S.P.windStrength ?? 0.45;
  } else { S.P.windLocal = V3(-0.3, 0, 0.1); S.P.windStrength = 0.05; renderer.toneMappingExposure = 1.15; }
  soldier.update(S.P);
  const cam = placeCamera(S);
  // effects
  if (S.scene === 'bunker') {
    const nearEye = camera.position.distanceTo(soldier.eyeWorld(0).p); eyeFill.position.copy(camera.position).add(V3(0, 0.03, 0)); eyeFill.intensity = nearEye < 0.5 ? 0.06 * (1 - nearEye / 0.5) : 0;
    lantern.intensity = 5.5 * (1 + 0.05 * Math.sin(t * 31) + 0.04 * Math.sin(t * 17 + 1) + 0.03 * Math.sin(t * 53 + 2));
    const u = dustPts.material.uniforms; u.time.value = t; u.wind.value.set(0.04, 0.012, -0.02); u.center.value.set(0, 1.3, 0); u.pxScale.value = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)); u.box.value.set(4.2, 2.6, 4.2);
    updateBreath(S.ct, S.P.breath, soldier.mouthWorld(), V3(0.05, 0.02, 0), t > 2.6 ? 0.7 : 0.0);
  } else {
    const u = snowPts.material.uniforms; u.time.value = S.ct; u.center.value.copy(camera.position); u.pxScale.value = H / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    sky.position.copy(camera.position);
    const f = soldier.chestWorld(); sunLight.position.copy(f).addScaledVector(S.env.sun, 40); sunLight.target.position.copy(f); sunLight.target.updateMatrixWorld();
    updateExplosions(t); updateFlag(S.ct, S.P.windStrength ?? 0.6);
    clouds.forEach((c, i) => { c.material.map.offset.set(S.ct * 0.0016 * (i + 1), S.ct * 0.0008); });
    updateBreath(S.ct, S.P.breath, soldier.mouthWorld(), V3(...S.env.wind).multiplyScalar(0.08), (t >= 7 && t < 11) ? 0 : 0.85);
  }
  const du = dof.matCoc.uniforms; du.near.value = camera.near; du.far.value = camera.far; du.focus.value = cam.focus; du.K.value = cam.K * SCALE; du.maxBlur.value = cam.maxBlur * SCALE; du.nearK.value = cam.nearK;
  renderPass.scene = scn;
  return S;
}
function renderSub(t, w) {
  poseWorld(t);
  dof.matGather.uniforms.seed.value = (t * 7.31) % 3.0;
  composer.render();
  accMat.uniforms.t.value = composer.readBuffer.texture; accMat.uniforms.w.value = w;
  renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true;
}
function renderFrameAtTime(t) {
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 1); renderer.clear();
  const n = Q.has('sub') ? SUBFRAMES : ((t >= 5 && t < 11) || (t >= 15 && t < 20) ? 2 : 1);   // motion blur where things move fast
  for (let s = 0; s < n; s++) { const off = n === 1 ? 0 : (s / (n - 1) - 0.5) * SHUTTER; renderSub(clamp(t + off / FPS, 0, DURATION - 0.001), 1 / n); }
  outMat.uniforms.fade.value = Math.min(smooth(t / 0.45), 1 - smooth((t - 29.2) / 0.75)); outMat.uniforms.seed.value = (t * 13.7) % 7;
  renderer.setRenderTarget(null); outQuad.render(renderer);
}

buildTextures(); buildMaterials();
bunker = buildBunker(); outdoor = buildOutdoor(); soldier = createSoldier(); buildBreath(); buildPost();
window.renderFrame = i => { renderFrameAtTime(i / FPS); return true; };
window.renderAt = t => { renderFrameAtTime(t); return true; };
window.film = { fps: FPS, frames: FRAMES, width: W, height: H, subframes: SUBFRAMES };
renderFrameAtTime(Number(Q.get('t') || 0.5));
document.body.dataset.done = '1';
