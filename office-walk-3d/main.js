import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

/* =====================================================================
   Moonlit office walk: an 8 s, 24 fps, 9:16 tracking shot built as a real
   3D scene (three.js). Every frame is deterministic, so it can be rendered
   offline: window.renderFrame(i) paints frame i into the canvas.
   ===================================================================== */

const Q = new URLSearchParams(location.search);
const SCALE = Number(Q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE);
const FPS = 24, DURATION = 8, FRAMES = FPS * DURATION;
const SUBFRAMES = Number(Q.get('sub') || 3), SHUTTER = 0.4;   // ~145° shutter

/* ---------------- deterministic helpers ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TAU = Math.PI * 2;
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3();

function canvasTex(w, h, draw, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  return t;
}
function noiseField(w, h, cell, rng) {      // smooth value noise, returned as Float32Array 0..1
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, G = new Float32Array(gw * gh);
  for (let i = 0; i < G.length; i++) G[i] = rng();
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = y / cell, j = fy | 0, ty = smooth(fy - j);
    for (let x = 0; x < w; x++) {
      const fx = x / cell, i = fx | 0, tx = smooth(fx - i);
      const a = G[j * gw + i], b = G[j * gw + i + 1], c = G[(j + 1) * gw + i], d = G[(j + 1) * gw + i + 1];
      out[y * w + x] = lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
    }
  }
  return out;
}

/* ---------------- textures ---------------- */
const TEX = {};
function buildTextures() {
  const rng = mulberry32(77);
  // dark polished plank floor: 2.8 m x 1.4 m per tile, boards run along x
  const planks = (g, w, h, rough) => {
    const lay = mulberry32(77), grn = mulberry32(78), rows = 10, rh = h / rows;     // same board layout for colour and roughness
    for (let r = 0; r < rows; r++) {
      let x = -lay() * 400;
      while (x < w) {
        const len = 380 + lay() * 520, hue = 18 + lay() * 6, l = 11 + lay() * 6, v = 70 + lay() * 80;
        g.fillStyle = rough ? `rgb(${v},${v},${v})` : `hsl(${hue},48%,${l}%)`;
        g.fillRect(x, r * rh, len, rh);
        for (let k = 0; k < 26; k++) {                                              // grain
          const y = r * rh + grn() * rh, a = 0.05 + grn() * 0.12, dark = grn() < 0.5, lw = 0.6 + grn() * 1.4, ph = grn() * 1.2;
          if (rough) continue;
          g.strokeStyle = dark ? `rgba(0,0,0,${a})` : `rgba(255,190,120,${a * 0.5})`;
          g.lineWidth = lw; g.beginPath(); g.moveTo(x, y);
          for (let s2 = 1; s2 <= 8; s2++) g.lineTo(x + len * s2 / 8, y + Math.sin(s2 * 1.3 + k) * 2.2 + ph);
          g.stroke();
        }
        g.fillStyle = rough ? 'rgb(235,235,235)' : 'rgba(0,0,0,0.78)';
        g.fillRect(x, r * rh, 3, rh);
        x += len;
      }
      g.fillStyle = rough ? 'rgb(235,235,235)' : 'rgba(0,0,0,0.78)';
      g.fillRect(0, r * rh, w, 3);
    }
  };
  TEX.floor = canvasTex(1536, 768, (g, w, h) => planks(g, w, h, false), { aniso: 16 });
  TEX.floorR = canvasTex(1536, 768, (g, w, h) => planks(g, w, h, true), { srgb: false, aniso: 16 });
  // midnight-blue painted wall
  TEX.wall = canvasTex(512, 512, (g, w, h) => {
    const n = noiseField(w, h, 64, mulberry32(5)), n2 = noiseField(w, h, 9, mulberry32(6)), id = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = 0.78 + 0.34 * n[i] + 0.1 * (n2[i] - 0.5);
      id.data[i * 4] = 17 * v; id.data[i * 4 + 1] = 33 * v; id.data[i * 4 + 2] = 78 * v; id.data[i * 4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  });
  // woven cloth bump
  const weave = (cell, contrast) => canvasTex(64, 64, (g, w, h) => {
    const id = g.createImageData(w, h), r = mulberry32(9);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = ((x + y) % cell) < cell / 2 ? 1 : 0, v = 128 + contrast * (t - 0.5) * 2 + (r() - 0.5) * 24;
      const o = (y * w + x) * 4; id.data[o] = id.data[o + 1] = id.data[o + 2] = v; id.data[o + 3] = 255;
    }
    g.putImageData(id, 0, 0);
  }, { srgb: false, repeat: [22, 22] });
  TEX.twill = weave(4, 70); TEX.fine = weave(2, 55);
  // glowing bar-chart monitor
  TEX.monitor = canvasTex(512, 320, (g, w, h) => {
    const r = mulberry32(31);
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0c2a3d'); bg.addColorStop(1, '#06141f');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,220,230,0.18)'; g.lineWidth = 1;
    for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(30, h * i / 5); g.lineTo(w - 24, h * i / 5); g.stroke(); }
    let hs = [];
    for (let i = 0; i < 9; i++) {
      const bh = 40 + r() * 170, x = 44 + i * 50;
      const gr = g.createLinearGradient(0, h - 30 - bh, 0, h - 30);
      gr.addColorStop(0, i % 3 === 2 ? '#ffc766' : '#7ff0e0'); gr.addColorStop(1, i % 3 === 2 ? '#d9822b' : '#1db3b0');
      g.fillStyle = gr; g.fillRect(x, h - 30 - bh, 32, bh); hs.push([x + 16, h - 30 - bh]);
    }
    g.strokeStyle = '#ffd98a'; g.lineWidth = 4; g.beginPath(); hs.forEach(([x, y], i) => i ? g.lineTo(x, y - 14) : g.moveTo(x, y - 14)); g.stroke();
  });
  // illuminated wall chart board (cream board, coloured bars, no text)
  TEX.chart = canvasTex(640, 420, (g, w, h) => {
    const r = mulberry32(44);
    g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(90,70,40,0.25)'; g.lineWidth = 2;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(40, 40 + i * 58); g.lineTo(w - 40, 40 + i * 58); g.stroke(); }
    const cols = ['#e2703a', '#2b8aa8', '#e9b04a', '#3e9a76', '#c0425a'];
    for (let i = 0; i < 7; i++) {
      const bh = 60 + r() * 220; g.fillStyle = cols[i % cols.length]; g.fillRect(64 + i * 74, h - 52 - bh, 46, bh);
    }
    g.strokeStyle = '#243a6b'; g.lineWidth = 6; g.beginPath();
    for (let i = 0; i < 7; i++) { const x = 87 + i * 74, y = 300 - i * 24 - r() * 40; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  });
  // soft round light pool for the floor
  TEX.pool = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,200,120,1)'); gr.addColorStop(0.35, 'rgba(255,170,80,0.55)'); gr.addColorStop(0.7, 'rgba(255,140,50,0.14)'); gr.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  TEX.contact = canvasTex(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  TEX.glow = canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,238,190,1)'); gr.addColorStop(0.18, 'rgba(255,228,170,0.55)'); gr.addColorStop(0.5, 'rgba(255,205,130,0.12)'); gr.addColorStop(1, 'rgba(255,190,100,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  // the moon
  TEX.moon = canvasTex(1024, 512, (g, w, h) => {
    const r = mulberry32(12);
    g.fillStyle = '#f2e8c8'; g.fillRect(0, 0, w, h);
    const n = noiseField(w, h, 90, mulberry32(21)), n2 = noiseField(w, h, 22, mulberry32(22)), id = g.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++) {
      const maria = Math.max(0, n[i] - 0.5) * 2, v = 1 - 0.36 * Math.pow(maria, 0.8) - 0.05 * (n2[i] - 0.5);
      id.data[i * 4] *= v; id.data[i * 4 + 1] *= v * 0.985; id.data[i * 4 + 2] *= v * 0.94;
    }
    g.putImageData(id, 0, 0);
    for (let i = 0; i < 160; i++) {
      const x = r() * w, y = r() * h, rad = 2 + Math.pow(r(), 3) * 22;
      g.strokeStyle = `rgba(120,100,70,${0.10 + r() * 0.12})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(255,250,230,0.07)'; g.beginPath(); g.arc(x - rad * 0.2, y - rad * 0.2, rad * 0.8, 0, TAU); g.fill();
    }
  });
  // night sky and the city skyline beyond the glass
  TEX.sky = canvasTex(32, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#040a24'); gr.addColorStop(0.5, '#0b1d4a'); gr.addColorStop(0.82, '#1d4574'); gr.addColorStop(1, '#2d6485');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  TEX.skyline = canvasTex(2048, 256, (g, w, h) => {
    const r = mulberry32(61); let x = 0;
    while (x < w) {
      const bw = 70 + r() * 150, bh = 40 + r() * 170 * (r() < 0.2 ? 1.4 : 1);
      g.fillStyle = `rgb(${10 + r() * 8},${18 + r() * 10},${40 + r() * 14})`; g.fillRect(x, h - bh, bw, bh);
      for (let wy = h - bh + 12; wy < h - 10; wy += 16) for (let wx = x + 8; wx < x + bw - 10; wx += 14) if (r() < 0.2) {
        g.fillStyle = r() < 0.8 ? 'rgba(255,205,120,0.9)' : 'rgba(170,220,255,0.85)'; g.fillRect(wx, wy, 6, 8);
      }
      x += bw + r() * 12;
    }
  }, { aniso: 4 });
  TEX.skyline.wrapS = THREE.RepeatWrapping; TEX.skyline.repeat.set(3, 1);
}

/* ---------------- materials ---------------- */
const MAT = {};
function buildMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const phys = (o) => new THREE.MeshPhysicalMaterial(o);
  MAT.wall = std({ color: 0xffffff, map: TEX.wall, roughness: 0.92 });
  MAT.trim = std({ color: 0x2a190f, roughness: 0.45 });
  MAT.frame = std({ color: 0x0a1020, roughness: 0.5, metalness: 0.3 });
  MAT.wood = phys({ color: 0x6b3d22, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  MAT.deskTop = phys({ color: 0x7a4527, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  MAT.metal = std({ color: 0x2b3340, roughness: 0.35, metalness: 0.8 });
  MAT.brass = std({ color: 0xc89a52, roughness: 0.28, metalness: 0.85 });
  MAT.chair = phys({ color: 0x1c3a57, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0x6aa0d8), sheenRoughness: 0.5 });
  MAT.black = std({ color: 0x0c0e14, roughness: 0.5 });
  MAT.paper = std({ color: 0xf6f3ea, roughness: 0.9 });
  MAT.mug = std({ color: 0xd8663a, roughness: 0.35 });
  MAT.screen = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: TEX.monitor, emissiveIntensity: 1.6, roughness: 0.3 });
  MAT.chartPanel = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: TEX.chart, emissiveIntensity: 0.9, roughness: 0.6 });
  MAT.lampShade = new THREE.MeshStandardMaterial({ color: 0x331a08, emissive: new THREE.Color(0xffa850), emissiveIntensity: 2.6, roughness: 0.6, side: THREE.DoubleSide });
  MAT.clockFace = new THREE.MeshStandardMaterial({ color: 0x1a1612, emissive: new THREE.Color(0xfff0cf), emissiveIntensity: 0.9, roughness: 0.5 });
  MAT.bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(7.5, 4.6, 1.8), fog: false });
  MAT.wire = std({ color: 0x050608, roughness: 0.8 });
  MAT.floor = new THREE.MeshStandardMaterial({ color: new THREE.Color(1.7, 1.55, 1.4), map: TEX.floor, roughnessMap: TEX.floorR, roughness: 0.55, metalness: 0.0, transparent: true, opacity: 0.6 });
  MAT.pool = new THREE.MeshBasicMaterial({ map: TEX.pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8, fog: false });
  // the man
  MAT.skin = phys({ color: 0xe8ad88, roughness: 0.48, sheen: 0.9, sheenColor: new THREE.Color(0xff6a3c), sheenRoughness: 0.4, emissive: new THREE.Color(0x3a1408), emissiveIntensity: 0.55 });
  MAT.hair = phys({ color: 0x2a160c, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0x8a5a32), sheenRoughness: 0.35 });
  MAT.shirt = phys({ color: 0xe9e5dc, roughness: 0.85, bumpMap: TEX.fine, bumpScale: 0.9, sheen: 0.5, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.7 });
  MAT.trousers = phys({ color: 0x182a52, roughness: 0.78, bumpMap: TEX.twill, bumpScale: 1.1, sheen: 0.6, sheenColor: new THREE.Color(0x30467c), sheenRoughness: 0.7 });
  MAT.tie = phys({ color: 0xc41a2c, roughness: 0.32, sheen: 1, sheenColor: new THREE.Color(0xff8090), sheenRoughness: 0.3, bumpMap: TEX.twill, bumpScale: 0.5 });
  MAT.leather = phys({ color: 0x3a1c0e, roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  MAT.belt = phys({ color: 0x2c1509, roughness: 0.3, clearcoat: 0.6 });
  MAT.eyeWhite = std({ color: 0xf6f2ec, roughness: 0.2 });
  MAT.iris = std({ color: 0x4a2a14, roughness: 0.25 });
  MAT.pupil = std({ color: 0x050505, roughness: 0.15 });
  MAT.spark = new THREE.MeshBasicMaterial({ color: 0xffffff });
  MAT.mouth = std({ color: 0x8c2f3a, roughness: 0.4 });
  MAT.brow = std({ color: 0x24120a, roughness: 0.5 });
}

/* =====================================================================
   WALKING FIGURE: a stylised office worker, side view, facing +x.
   Gait is solved analytically so every planted foot is world-fixed.
   ===================================================================== */
const V = 1.2;                      // walking speed, m/s
const T = 1.0;                      // gait cycle, s (two steps per second)
const PH0 = 0.12;                   // phase at t = 0
const X0 = 0;                       // pelvis x at t = 0
const L_THIGH = 0.5, L_SHIN = 0.48, ANKLE_H = 0.075, LH = 0.065, LT = 0.185, TH0 = 0.3, PHI = 0.8;
const HIP_Z = 0.085;

const heelPose = (xF, th) => [xF - LH + LH * Math.cos(th) - ANKLE_H * Math.sin(th), LH * Math.sin(th) + ANKLE_H * Math.cos(th)];
const toePose = (xF, ph) => [xF + LT - LT * Math.cos(ph) + ANKLE_H * Math.sin(ph), LT * Math.sin(ph) + ANKLE_H * Math.cos(ph)];
const plantX = (n, off) => X0 + V * T * (n + 0.3 - PH0 - off);
function footPose(t, off) {
  const tau = t / T + PH0 + off, n = Math.floor(tau), p = tau - n, xF = plantX(n, off);
  if (p < 0.6) {
    const u = p / 0.6;
    if (u < 0.14) { const th = TH0 * (1 - smooth(u / 0.14)); const a = heelPose(xF, th); return { x: a[0], y: a[1], ang: th, stance: true }; }
    if (u < 0.62) return { x: xF, y: ANKLE_H, ang: 0, stance: true };
    const k = (u - 0.62) / 0.38, ph = PHI * k * k, a = toePose(xF, ph);
    return { x: a[0], y: a[1], ang: -ph, stance: true };
  }
  const s = (p - 0.6) / 0.4, e = smooth(s), a0 = toePose(xF, PHI), a1 = heelPose(plantX(n + 1, off), TH0);
  return { x: lerp(a0[0], a1[0], e), y: lerp(a0[1], a1[1], e) + 0.105 * Math.pow(Math.sin(Math.PI * s), 0.9), ang: lerp(-PHI, TH0, smooth(s * 1.15)), stance: false };
}
function legIK(hx, hy, ax, ay) {
  let dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy);
  const maxd = L_THIGH + L_SHIN - 0.002;
  if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; ax = hx + dx; ay = hy + dy; }
  const a = (L_THIGH * L_THIGH - L_SHIN * L_SHIN + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L_THIGH * L_THIGH - a * a)), ux = dx / d, uy = dy / d;
  return { kx: hx + a * ux - h * uy, ky: hy + a * uy + h * ux, ax, ay };
}
function armIK(S, Tg, l1, l2, pole, out) {
  const d = _a.copy(Tg).sub(S); let dist = d.length(); const maxd = l1 + l2 - 0.003;
  if (dist > maxd) dist = maxd;
  d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
  out.copy(S).addScaledVector(d, a).addScaledVector(pp, h);
  return out;
}
function setLimb(m, a, b) {
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  _a.set(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
  m.quaternion.setFromUnitVectors(UP, _a);
}

function createMan(castShadow) {
  const root = new THREE.Group();
  const mesh = (geo, mat, parent = root) => { const m = new THREE.Mesh(geo, mat); m.castShadow = castShadow; m.receiveShadow = castShadow; parent.add(m); return m; };
  const sph = (r, sx, sy, sz, mat, parent) => { const m = mesh(new THREE.SphereGeometry(r, 36, 24), mat, parent); m.scale.set(sx, sy, sz); return m; };

  // pelvis and torso
  const pelvis = new THREE.Group(); root.add(pelvis);
  sph(1, 0.115, 0.115, 0.165, MAT.trousers, pelvis).position.set(0, 0.02, 0);
  const belt = mesh(new THREE.CylinderGeometry(1, 1, 0.04, 40, 1, true), MAT.belt, pelvis); belt.scale.set(0.12, 1, 0.158); belt.position.y = 0.115; belt.material.side = THREE.DoubleSide;
  const torso = new THREE.Group(); torso.position.y = 0.05; pelvis.add(torso);
  const profile = [[0.15, 0.0], [0.152, 0.08], [0.162, 0.2], [0.188, 0.34], [0.2, 0.44], [0.19, 0.52], [0.13, 0.575], [0.06, 0.6], [0.001, 0.605]].map(p => new THREE.Vector2(p[0], p[1]));
  const chest = mesh(new THREE.LatheGeometry(profile, 44), MAT.shirt, torso); chest.scale.set(0.76, 1, 1);
  const tuck = mesh(new THREE.CylinderGeometry(0.152, 0.158, 0.08, 36, 1, true), MAT.shirt, torso); tuck.scale.set(0.76, 1, 1); tuck.position.y = 0.045; tuck.material.side = THREE.DoubleSide;
  const neck = mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 20), MAT.skin, torso); neck.position.set(0.006, 0.61, 0);
  const collar = mesh(new THREE.TorusGeometry(0.066, 0.02, 12, 32), MAT.shirt, torso); collar.rotation.x = Math.PI / 2; collar.scale.set(0.9, 1, 1); collar.position.set(0.006, 0.585, 0);
  // tie: knot at the collar, blade hanging down the chest
  const surfX = y => { for (let i = 1; i < profile.length; i++) { const p0 = profile[i - 1], p1 = profile[i]; if (y <= p1.y) return 0.76 * lerp(p0.x, p1.x, (y - p0.y) / (p1.y - p0.y)); } return 0; };
  const PIV = [0.118, 0.565];
  const tie = new THREE.Group(); tie.position.set(PIV[0], PIV[1], 0); torso.add(tie);
  sph(0.03, 0.85, 1, 1.15, MAT.tie, tie).position.set(0.012, 0, 0);
  const tg = new THREE.BoxGeometry(0.014, 0.375, 0.06, 1, 16, 1), tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const yT = 0.3575 + tp.getY(i), f = (0.545 - yT) / 0.375, tipK = Math.min(1, (yT - 0.17) / 0.045);
    tp.setXYZ(i, surfX(yT) + 0.0125 + tp.getX(i) - PIV[0], yT - PIV[1], tp.getZ(i) * lerp(0.75, 1.15, f) * tipK);
  }
  tg.computeVertexNormals(); mesh(tg, MAT.tie, tie);
  for (const s of [1, -1]) sph(0.062, 1, 1, 1, MAT.shirt, torso).position.set(0, 0.5, s * 0.198);

  // head
  const head = new THREE.Group(); head.position.set(0.012, 0.65, 0); torso.add(head);
  sph(1, 0.158, 0.178, 0.15, MAT.skin, head).position.set(0, 0.15, 0);
  sph(1, 0.096, 0.088, 0.106, MAT.skin, head).position.set(0.04, 0.072, 0);               // jaw and chin
  sph(1, 0.036, 0.034, 0.03, MAT.skin, head).position.set(0.158, 0.125, 0);               // nose
  sph(1, 0.02, 0.04, 0.013, MAT.skin, head).position.set(-0.018, 0.145, 0.148);
  sph(1, 0.02, 0.04, 0.013, MAT.skin, head).position.set(-0.018, 0.145, -0.148);          // ears
  const eyes = [];
  for (const s of [1, -1]) {
    const eg = new THREE.Group(); eg.position.set(0.12, 0.163, s * 0.07); head.add(eg);
    sph(1, 0.021, 0.036, 0.036, MAT.eyeWhite, eg);
    sph(1, 0.013, 0.023, 0.023, MAT.iris, eg).position.set(0.014, -0.001, 0);
    sph(1, 0.0075, 0.013, 0.013, MAT.pupil, eg).position.set(0.021, -0.001, 0);
    sph(1, 0.004, 0.006, 0.006, MAT.spark, eg).position.set(0.026, 0.009, s * 0.006);
    eyes.push(eg);
    const brow = mesh(new THREE.CapsuleGeometry(0.0075, 0.04, 4, 8), MAT.brow, head); brow.rotation.set(Math.PI / 2, 0, 0.12 * s); brow.position.set(0.128, 0.224, s * 0.07);
  }
  const mouth = mesh(new THREE.CapsuleGeometry(0.0055, 0.034, 4, 8), MAT.mouth, head); mouth.rotation.x = Math.PI / 2; mouth.position.set(0.151, 0.078, 0);
  // groomed hair: a cap with the front raised, a quiff and neat sides
  const cap = sph(1, 0.168, 0.19, 0.16, MAT.hair, head); cap.geometry.dispose(); cap.geometry = new THREE.SphereGeometry(1, 40, 28, 0, TAU, 0, 1.36); cap.position.set(-0.004, 0.172, 0); cap.rotation.z = 0.2;
  sph(1, 0.1, 0.125, 0.145, MAT.hair, head).position.set(-0.075, 0.148, 0);
  const quiff = sph(1, 0.1, 0.05, 0.118, MAT.hair, head); quiff.position.set(0.07, 0.338, 0); quiff.rotation.z = 0.32;
  const wave = sph(1, 0.07, 0.04, 0.1, MAT.hair, head); wave.position.set(0.118, 0.318, 0); wave.rotation.z = 0.5;
  head.rotation.y = -0.22;

  // arms (sleeves rolled to the elbow) and the paper stack
  const upArm = [], foreArm = [], cuff = [], hand = [], elbowJ = [];
  for (const s of [1, -1]) {
    upArm.push(mesh(new THREE.CapsuleGeometry(0.052, 0.27, 6, 16), MAT.shirt));
    foreArm.push(mesh(new THREE.CapsuleGeometry(0.041, 0.235, 6, 16), MAT.skin));
    cuff.push(mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.06, 20), MAT.shirt));
    const h = new THREE.Group(); root.add(h); sph(0.05, 1, 0.62, 0.9, MAT.skin, h).position.set(0.02, 0, 0);
    for (let f = 0; f < 3; f++) { const fg = mesh(new THREE.CapsuleGeometry(0.011, 0.05, 4, 8), MAT.skin, h); fg.rotation.set(0, 0, Math.PI / 2); fg.position.set(0.05, 0.012, (f - 1) * 0.026); }
    hand.push(h);
    elbowJ.push(sph(0.054, 1, 1, 1, MAT.shirt, root));
  }
  const stack = new THREE.Group(); root.add(stack);
  const srng = mulberry32(3);
  for (let i = 0; i < 9; i++) { const sh = mesh(new THREE.BoxGeometry(0.296 + (srng() - 0.5) * 0.004, 0.0105, 0.21 + (srng() - 0.5) * 0.004), MAT.paper, stack); sh.position.set((srng() - 0.5) * 0.004, i * 0.0098 - 0.04, (srng() - 0.5) * 0.004); }

  // legs and shoes
  const thigh = [], shin = [], knee = [], shoe = [];
  for (let s = 0; s < 2; s++) {
    thigh.push(mesh(new THREE.CapsuleGeometry(0.078, L_THIGH, 8, 20), MAT.trousers));
    shin.push(mesh(new THREE.CapsuleGeometry(0.06, L_SHIN, 8, 20), MAT.trousers));
    knee.push(sph(0.07, 1, 1, 1, MAT.trousers, root));
    const g = new THREE.Group(); root.add(g);
    const sole = mesh(new THREE.BoxGeometry(LH + LT + 0.005, 0.03, 0.098), MAT.black, g); sole.position.set((LT - LH) / 2, -ANKLE_H + 0.015, 0);
    const up = sph(1, 0.135, 0.062, 0.05, MAT.leather, g); up.position.set(0.05, -ANKLE_H + 0.062, 0);
    const heel = mesh(new THREE.BoxGeometry(0.06, 0.04, 0.085), MAT.leather, g); heel.position.set(-0.034, -ANKLE_H + 0.05, 0);
    const col = mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.07, 20), MAT.leather, g); col.position.set(-0.012, -0.006, 0);
    shoe.push(g);
  }

  const contact = [0, 1, 2].map(i => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(i < 2 ? 0.5 : 0.9, i < 2 ? 0.26 : 0.5), new THREE.MeshBasicMaterial({ map: TEX.contact, color: 0x000000, transparent: true, depthWrite: false, fog: false, opacity: 0 }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 4; m.visible = castShadow; root.add(m); return m;
  });
  const elbow = new THREE.Vector3(), tmpS = new THREE.Vector3(), tmpT = new THREE.Vector3(), tmpE = new THREE.Vector3();
  const lag = (t, freq, ph) => Math.sin(TAU * freq * t - ph);

  function update(t) {
    const tau0 = t / T + PH0;
    const hipY = 0.945 + 0.022 * Math.cos(4 * Math.PI * (tau0 - 0.3));
    const px = X0 + V * t;
    pelvis.position.set(px, hipY, 0);
    pelvis.rotation.z = 0.01 * Math.sin(4 * Math.PI * (tau0 - 0.3));
    torso.rotation.z = -0.07 - 0.012 * Math.cos(4 * Math.PI * (tau0 - 0.3));
    head.rotation.z = 0.035 + 0.025 * lag(t, 2, 1.1);
    tie.rotation.z = 0.02 + 0.03 * lag(t, 2, 1.9);
    // blinks
    let bl = 1;
    for (const bt of [1.45, 3.9, 6.15]) { const d = Math.abs(t - bt - 0.09); if (d < 0.09) bl = Math.min(bl, 0.06 + 0.94 * smooth(d / 0.09)); }
    eyes.forEach(e => { e.scale.y = bl; });
    mouth.scale.y = 1 + 0.2 * Math.sin(TAU * t / 3.1);
    pelvis.updateMatrixWorld(true);

    // legs
    for (let s = 0; s < 2; s++) {
      const z = s === 0 ? HIP_Z : -HIP_Z, fp = footPose(t, s * 0.5);
      const ik = legIK(px, hipY, fp.x, fp.y);
      const H = new THREE.Vector3(px, hipY, z), K = new THREE.Vector3(ik.kx, ik.ky, z), A = new THREE.Vector3(ik.ax, ik.ay, z);
      setLimb(thigh[s], H, K); setLimb(shin[s], K, A); knee[s].position.copy(K);
      shoe[s].position.copy(A); shoe[s].rotation.z = fp.ang;
      contact[s].position.set(fp.x + 0.05, 0.006, z); contact[s].material.opacity = 0.62 * Math.max(0, 1 - (fp.y - ANKLE_H) / 0.16);
    }
    contact[2].position.set(px + 0.02, 0.005, 0); contact[2].material.opacity = 0.45;
    // arms hold the stack steady at chest height
    torso.updateMatrixWorld(true);
    const bob = 0.004 * lag(t, 2, 0.4);
    stack.position.copy(torso.localToWorld(tmpT.set(0.305, 0.215 + bob, 0))); stack.rotation.z = torso.rotation.z + pelvis.rotation.z;
    for (let s = 0; s < 2; s++) {
      const sd = s === 0 ? 1 : -1;
      tmpS.copy(torso.localToWorld(new THREE.Vector3(0, 0.5, sd * 0.2)));
      tmpT.copy(torso.localToWorld(new THREE.Vector3(0.292, 0.185 + bob, sd * 0.118)));
      armIK(tmpS, tmpT, 0.27, 0.235 + 0.05, new THREE.Vector3(-0.35, -1, sd * 0.55).normalize(), elbow);
      setLimb(upArm[s], tmpS, elbow); setLimb(foreArm[s], elbow, tmpT);
      const along = tmpE.copy(elbow).sub(tmpS).normalize();
      elbowJ[s].position.copy(elbow);
      cuff[s].position.copy(elbow).addScaledVector(tmpE.copy(tmpT).sub(elbow).normalize(), 0.045); cuff[s].quaternion.copy(foreArm[s].quaternion);
      hand[s].position.copy(tmpT); hand[s].rotation.set(0, sd * -0.12, torso.rotation.z);
    }
  }
  return { root, update };
}

/* =====================================================================
   THE OFFICE (built twice: the room and its mirror in the glossy floor)
   ===================================================================== */
const PERIOD = 5.0, DESK_STEP = 3.2, WALL_Z = -5.0;
function buildOffice(parent, seed, real) {
  const rng = mulberry32(seed);
  const add = (geo, mat, x, y, z, g = parent, shadow = false) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = real && shadow; m.receiveShadow = real; g.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  // wall with tall windows every PERIOD metres
  for (let k = -3; k <= 5; k++) {
    const wx = k * PERIOD, px = wx + PERIOD / 2, pw = PERIOD - 2.8;
    add(box(pw, 4.6, 0.2), MAT.wall, px, 2.3, WALL_Z);                       // pillar
    add(box(2.8, 0.85, 0.2), MAT.wall, wx, 0.425, WALL_Z);                     // sill wall
    add(box(2.8, 1.3, 0.2), MAT.wall, wx, 3.95, WALL_Z);                       // header
    add(box(2.9, 0.05, 0.32), MAT.trim, wx, 0.87, WALL_Z + 0.05);              // sill board
    add(box(0.07, 2.5, 0.14), MAT.frame, wx - 1.4, 2.1, WALL_Z + 0.03); add(box(0.07, 2.5, 0.14), MAT.frame, wx + 1.4, 2.1, WALL_Z + 0.03);
    add(box(0.05, 2.5, 0.1), MAT.frame, wx - 0.47, 2.1, WALL_Z + 0.03); add(box(0.05, 2.5, 0.1), MAT.frame, wx + 0.47, 2.1, WALL_Z + 0.03);
    add(box(2.8, 0.06, 0.12), MAT.frame, wx, 3.33, WALL_Z + 0.03);
    add(box(PERIOD, 0.12, 0.05), MAT.trim, wx + PERIOD / 2, 0.06, WALL_Z + 0.12);                       // skirting
    add(box(pw, 0.045, 0.05), MAT.trim, px, 0.95, WALL_Z + 0.12);                                          // dado rail
    if ((k & 1) === 0) {                                                                                  // chart board
      add(box(1.62, 1.12, 0.06), MAT.trim, px, 1.95, WALL_Z + 0.13);
      add(new THREE.PlaneGeometry(1.5, 1.0), MAT.chartPanel, px, 1.95, WALL_Z + 0.165);
      add(box(1.5, 0.04, 0.1), MAT.frame, px, 1.37, WALL_Z + 0.2);
    } else {                                                                                              // wall clock
      add(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 40), MAT.trim, px, 2.45, WALL_Z + 0.16).rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.35, 0.35, 0.02, 40), MAT.clockFace, px, 2.45, WALL_Z + 0.196).rotation.x = Math.PI / 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, m = add(box(0.02, i % 3 ? 0.04 : 0.07, 0.01), MAT.black, px + Math.sin(a) * 0.3, 2.45 + Math.cos(a) * 0.3, WALL_Z + 0.21); m.rotation.z = -a; }
      const h1 = add(box(0.025, 0.2, 0.012), MAT.black, px + 0.035, 2.45 + 0.07, WALL_Z + 0.215); h1.rotation.z = -0.9;
      const h2 = add(box(0.018, 0.29, 0.012), MAT.black, px - 0.06, 2.45 + 0.1, WALL_Z + 0.22); h2.rotation.z = 0.5;
    }
  }

  // desks, monitors, chairs
  for (let i = -3; i <= 5; i++) {
    const dx = i * DESK_STEP + 0.4, dz = -2.25, g = new THREE.Group(); g.position.set(dx, 0, dz); g.rotation.y = (rng() - 0.5) * 0.04; parent.add(g);
    add(box(1.6, 0.05, 0.8), MAT.deskTop, 0, 0.745, 0, g, true);
    for (const sx of [-1, 1]) add(box(0.05, 0.72, 0.7), MAT.wood, sx * 0.76, 0.36, 0, g, true);
    add(box(0.42, 0.62, 0.68), MAT.wood, 0.52, 0.34, 0, g, true);
    for (let d = 0; d < 3; d++) { add(box(0.38, 0.17, 0.012), MAT.deskTop, 0.52, 0.12 + d * 0.2, 0.348, g); add(box(0.1, 0.014, 0.012), MAT.metal, 0.52, 0.15 + d * 0.2, 0.358, g); }
    // monitor, glowing bar chart
    const mon = new THREE.Group(); mon.position.set(-0.22 + (rng() - 0.5) * 0.2, 0.77, -0.12); g.add(mon);
    add(box(0.66, 0.4, 0.03), MAT.black, 0, 0.36, 0, mon, true); add(new THREE.PlaneGeometry(0.6, 0.34), MAT.screen, 0, 0.36, 0.0165, mon);
    add(box(0.06, 0.16, 0.04), MAT.metal, 0, 0.1, -0.02, mon, true); add(new THREE.CylinderGeometry(0.11, 0.12, 0.015, 20), MAT.metal, 0, 0.008, -0.02, mon);
    add(box(0.42, 0.016, 0.14), MAT.black, -0.24, 0.783, 0.18, g);
    if ((i & 1) === 0) {                                                                                  // warm desk lamp
      const lamp = new THREE.Group(); lamp.position.set(0.62, 0.77, -0.2); g.add(lamp);
      add(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 20), MAT.brass, 0, 0.01, 0, lamp);
      const a1 = add(new THREE.CapsuleGeometry(0.01, 0.34, 4, 8), MAT.brass, -0.05, 0.19, 0, lamp); a1.rotation.z = 0.28;
      const a2 = add(new THREE.CapsuleGeometry(0.01, 0.3, 4, 8), MAT.brass, -0.02, 0.4, 0, lamp); a2.rotation.z = -1.0;
      const shade = add(new THREE.ConeGeometry(0.1, 0.13, 24, 1, true), MAT.lampShade, -0.14, 0.5, 0, lamp); shade.rotation.z = 0.5;
    } else {
      for (let s = 0; s < 3; s++) add(box(0.21, 0.012, 0.3), MAT.paper, 0.58, 0.776 + s * 0.012, 0.0 + (rng() - 0.5) * 0.03, g).rotation.y = (rng() - 0.5) * 0.3;
      add(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 16), MAT.mug, 0.4, 0.82, 0.22, g, true);
    }
    // swivel chair, seen from behind
    const ch = new THREE.Group(); ch.position.set(dx - 0.15 + (rng() - 0.5) * 0.3, 0, dz + 0.95); ch.rotation.y = (rng() - 0.5) * 0.6; parent.add(ch);
    add(box(0.5, 0.08, 0.48), MAT.chair, 0, 0.5, 0, ch, true);
    add(box(0.46, 0.5, 0.07), MAT.chair, 0, 0.82, 0.25, ch, true).rotation.x = -0.08;
    add(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 12), MAT.metal, 0, 0.3, 0, ch);
    for (let l = 0; l < 5; l++) { const a = l / 5 * TAU + 0.3, leg = add(box(0.32, 0.03, 0.04), MAT.metal, Math.cos(a) * 0.16, 0.1, Math.sin(a) * 0.16, ch); leg.rotation.y = -a; add(new THREE.SphereGeometry(0.03, 10, 8), MAT.black, Math.cos(a) * 0.31, 0.04, Math.sin(a) * 0.31, ch); }
    for (const sx of [-1, 1]) { add(box(0.05, 0.03, 0.3), MAT.black, sx * 0.27, 0.68, 0, ch); add(box(0.03, 0.18, 0.03), MAT.metal, sx * 0.27, 0.6, 0.06, ch); }
  }

  // two swags of warm string lights hung in front of the wall
  const bulbPos = [];
  const swags = (z, y0, sag, step, x0, x1) => {
    for (let x = x0; x < x1; x += step) {
      const pts = []; for (let s = 0; s <= 14; s++) { const u = s / 14; pts.push(new THREE.Vector3(x + u * step, y0 - sag * Math.sin(Math.PI * u) - 0.06 * Math.sin(Math.PI * u * 2) * 0, z)); }
      const curve = new THREE.CatmullRomCurve3(pts);
      add(new THREE.TubeGeometry(curve, 24, 0.005, 5, false), MAT.wire, 0, 0, 0);
      for (let b = 0.5; b < step / 0.27; b += 1) bulbPos.push(curve.getPoint(Math.min(1, (b * 0.27) / step)));
      add(new THREE.CylinderGeometry(0.004, 0.004, 1.4, 5), MAT.wire, x, y0 + 0.7, z);
    }
  };
  swags(WALL_Z + 0.4, 3.62, 0.3, 1.5, -12, 20);
  swags(-3.05, 3.2, 0.26, 1.3, -11, 19);
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 10, 8), MAT.bulb, bulbPos.length);
  const m4 = new THREE.Matrix4();
  bulbPos.forEach((p, i) => { m4.makeTranslation(p.x, p.y - 0.03, p.z); bulbs.setMatrixAt(i, m4); });
  parent.add(bulbs);
}

/* =====================================================================
   SCENE
   ===================================================================== */
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050a1c);
scene.fog = new THREE.FogExp2(0x0b1a3c, 0.028);

const FOCUS = 6.0, VCOVER = 3.75;
const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(VCOVER / 2 / FOCUS)), W / H, 0.5, 220);
const CAM_Y = 0.29 * VCOVER;

let man, manMirror, keySpot, rimLight, pools = [], moonGroup, skyline, stars, mirrorGroup;
function buildScene() {
  buildTextures(); buildMaterials();

  const world = new THREE.Group(); scene.add(world);
  buildOffice(world, 99, true);
  man = createMan(true); world.add(man.root);

  // glossy plank floor with a mirrored copy of the room beneath it
  mirrorGroup = new THREE.Group(); mirrorGroup.scale.y = -1; scene.add(mirrorGroup);
  buildOffice(mirrorGroup, 99, false);
  manMirror = createMan(false); mirrorGroup.add(manMirror.root);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), new THREE.MeshBasicMaterial({ color: 0x03060e, fog: false })); under.rotation.x = -Math.PI / 2; under.position.y = -9; scene.add(under);
  TEX.floor.repeat.set(40 / 2.8, 14 / 1.4); TEX.floorR.repeat.copy(TEX.floor.repeat);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 14), MAT.floor); floor.rotation.x = -Math.PI / 2; floor.position.set(8, 0, -2); floor.receiveShadow = true; floor.renderOrder = 2; scene.add(floor);
  // golden spotlight pools that sit on the floor
  for (let k = -5; k <= 7; k++) for (const [pz, sx, sz, op] of [[0.25, 2.6, 1.7, 0.62], [-2.2, 3.2, 1.9, 0.3]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), MAT.pool.clone()); p.material.opacity = op; p.rotation.x = -Math.PI / 2; p.position.set(k * 3.4 + (pz < 0 ? 1.7 : 0), 0.004, pz); p.renderOrder = 3; scene.add(p);
  }

  // sky, stars, skyline, moon
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshBasicMaterial({ map: TEX.sky, fog: false })); sky.position.set(20, 60, -110); scene.add(sky);
  const srng = mulberry32(8), sp = [];
  for (let i = 0; i < 420; i++) sp.push(srng() * 90 - 30, 4 + Math.pow(srng(), 0.8) * 55, -100);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfe0ff, size: 2.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 })); scene.add(stars);
  skyline = new THREE.Mesh(new THREE.PlaneGeometry(220, 12), new THREE.MeshBasicMaterial({ map: TEX.skyline, transparent: true, fog: false })); skyline.position.set(20, 5.0, -42); scene.add(skyline);
  moonGroup = new THREE.Group(); scene.add(moonGroup);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(8, 64, 48), new THREE.MeshBasicMaterial({ map: TEX.moon, color: new THREE.Color(1.05, 0.98, 0.82), fog: false })); moon.rotation.y = -1.2; moonGroup.add(moon);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(38, 38), new THREE.MeshBasicMaterial({ map: TEX.glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.32 })); glow.position.z = 3; moonGroup.add(glow);

  // lighting
  scene.add(new THREE.HemisphereLight(0x5a80d8, 0x3a2410, 0.75));
  keySpot = new THREE.SpotLight(0xffc890, 52, 16, 0.55, 0.9, 2); keySpot.castShadow = true;
  keySpot.shadow.mapSize.set(2048, 2048); keySpot.shadow.bias = -0.0004; keySpot.shadow.normalBias = 0.02; keySpot.shadow.radius = 5;
  scene.add(keySpot, keySpot.target);
  rimLight = new THREE.DirectionalLight(0xffdca8, 1.9); scene.add(rimLight, rimLight.target);
  const fill = new THREE.DirectionalLight(0x6f8fe0, 0.55); fill.position.set(-2, 2, 9); scene.add(fill);
}

/* =====================================================================
   POST: depth of field with real bokeh, bloom, tone map
   ===================================================================== */
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
class DofPass extends Pass {
  constructor(w, h, cam) {
    super(); this.cam = cam; this.needsSwap = true;
    this.rtCoc = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    const common = { vertexShader: VERT, depthTest: false, depthWrite: false };
    this.matCoc = new THREE.ShaderMaterial({ ...common, uniforms: { tColor: { value: null }, tDepth: { value: null }, near: { value: cam.near }, far: { value: cam.far }, focus: { value: FOCUS }, K: { value: 30.0 * SCALE } },
      fragmentShader: `uniform sampler2D tColor, tDepth; uniform float near, far, focus, K; varying vec2 vUv;
        void main(){ vec3 c = texture2D(tColor, vUv).rgb; float d = texture2D(tDepth, vUv).x; float zn = d * 2.0 - 1.0;
          float z = 2.0 * near * far / (far + near - zn * (far - near));
          float coc = K * abs(z - focus) / z; if (z < focus) coc *= 0.3; coc = min(coc, 17.0 * ${SCALE.toFixed(3)}); gl_FragColor = vec4(c, coc); }` });
    this.matGather = new THREE.ShaderMaterial({ ...common, uniforms: { tCoc: { value: null }, texel: { value: new THREE.Vector2(1 / w, 1 / h) }, seed: { value: 0 } },
      fragmentShader: `uniform sampler2D tCoc; uniform vec2 texel; uniform float seed; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
        void main(){
          vec4 c0 = texture2D(tCoc, vUv); float R = c0.a; vec3 col = c0.rgb;
          if (R > 0.8) {
            float rot = hash(gl_FragCoord.xy) * 6.2831853; vec3 acc = col; float ws = 1.0;
            for (int i = 0; i < 56; i++) {
              float fi = float(i) + 0.5; float r = sqrt(fi / 56.0); float a = fi * 2.3999632 + rot;
              vec2 o = vec2(cos(a), sin(a)) * r * R; vec4 s = texture2D(tCoc, vUv + o * texel);
              float w = clamp(s.a + 1.0 - length(o), 0.0, 1.0);
              float lum = dot(s.rgb, vec3(0.3, 0.55, 0.15)); w *= 1.0 + 0.35 * min(lum, 8.0);
              acc += s.rgb * w; ws += w;
            }
            col = acc / ws;
          }
          vec2 q = vUv - 0.5; q.x *= 0.56; col *= 1.0 - 0.34 * smoothstep(0.25, 0.62, length(q));
          gl_FragColor = vec4(col, 1.0); }` });
    this.quad = new FullScreenQuad(null);
  }
  render(renderer, writeBuffer, readBuffer) {
    this.matCoc.uniforms.tColor.value = readBuffer.texture; this.matCoc.uniforms.tDepth.value = readBuffer.depthTexture;
    this.quad.material = this.matCoc; renderer.setRenderTarget(this.rtCoc); this.quad.render(renderer);
    this.matGather.uniforms.tCoc.value = this.rtCoc.texture; this.quad.material = this.matGather;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }
}

let composer, accRT, accQuad, accMat, outQuad, outMat, dof;
function buildPost() {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H) });
  composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H); composer.renderToScreen = false;
  composer.addPass(new RenderPass(scene, camera));
  dof = new DofPass(W, H, camera); composer.addPass(dof);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.42, 0.6, 1.25));
  composer.addPass(new OutputPass());
  accRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  accMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { t: { value: null }, w: { value: 1 } }, blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false,
    fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb * w, 1.0); }' });
  accQuad = new FullScreenQuad(accMat);
  outMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { t: { value: accRT.texture } }, depthTest: false, depthWrite: false,
    fragmentShader: 'uniform sampler2D t; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } void main(){ vec3 c = texture2D(t, vUv).rgb; c += (h(gl_FragCoord.xy) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }' });
  outQuad = new FullScreenQuad(outMat);
}

/* =====================================================================
   FRAME
   ===================================================================== */
function poseAt(t) {
  const px = X0 + V * t, camX = px + 0.07;
  camera.position.set(camX, CAM_Y, FOCUS); camera.lookAt(camX, CAM_Y, 0); camera.updateMatrixWorld(true);
  man.update(t); manMirror.update(t);
  keySpot.position.set(px - 1.9, 3.5, 2.9); keySpot.target.position.set(px + 0.05, 1.0, 0); keySpot.target.updateMatrixWorld();
  rimLight.position.set(px + 5.5, 4.2, -6.5); rimLight.target.position.set(px, 1.0, 0); rimLight.target.updateMatrixWorld();
  moonGroup.position.set(0.965 * camX + 8.4, 10.1, -88);
  stars.position.x = 0.99 * camX; skyline.position.x = 20 + 0.0 * camX;
}
function renderSub(t, w) {
  poseAt(t);
  dof.matGather.uniforms.seed.value = (t * 7.31) % 3.0;
  composer.render();
  accMat.uniforms.t.value = composer.readBuffer.texture; accMat.uniforms.w.value = w;
  renderer.setRenderTarget(accRT); renderer.autoClear = false; accQuad.render(renderer); renderer.autoClear = true;
}
function renderFrameAtTime(t) {
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 1); renderer.clear();
  for (let s = 0; s < SUBFRAMES; s++) {
    const off = SUBFRAMES === 1 ? 0 : (s / (SUBFRAMES - 1) - 0.5) * SHUTTER;
    renderSub(t + off / FPS, 1 / SUBFRAMES);
  }
  renderer.setRenderTarget(null); outQuad.render(renderer);
}

buildScene(); buildPost();
window.renderFrame = i => { renderFrameAtTime(i / FPS); return true; };
window.renderAt = t => { renderFrameAtTime(t); return true; };
window.koiMeta = { FPS, FRAMES, W, H };
window.officeWalk = { fps: FPS, frames: FRAMES, width: W, height: H, subframes: SUBFRAMES };
renderFrameAtTime(Number(Q.get('t') || 2.0));
document.body.dataset.done = '1';
if (Q.has('play')) { const t0 = performance.now(); const loop = () => { renderFrameAtTime(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
