// Renders the 30 s soldier film frame by frame (software WebGL), synthesises the
// soundtrack and encodes H.264 + AAC.  Usage: node render.js [out.mp4] [framesDir] [workers]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname;
const out = path.resolve(process.argv[2] || path.join(root, '..', 'soldier-3d.mp4'));
const dir = path.resolve(process.argv[3] || path.join(root, 'frames'));
const workers = Number(process.argv[4] || 2);
const FPS = 24, DURATION = 30, FRAMES = FPS * DURATION;
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const serve = () => new Promise(r => { const s = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html'); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); } else { res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); } }); }); s.listen(0, () => r(s)); });

function synthAudio(file) {
  const SR = 44100, N = SR * DURATION, L = new Float32Array(N), R = new Float32Array(N);
  let seed = 98765; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * 2 - 1;
  const env = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1] = pts[i]; return v0 + (v1 - v0) * (t - t0) / (t1 - t0); } return pts[pts.length - 1][1]; };
  const windAmp = [[0, 0.16], [6.9, 0.18], [7.05, 0.6], [10.9, 0.5], [11.1, 0.42], [14.9, 0.45], [15.1, 0.85], [19.9, 0.9], [20.1, 0.28], [21.9, 0.3], [22.1, 0.6], [26, 0.32], [30, 0.15]];
  const windCut = [[0, 0.008], [6.9, 0.009], [7.05, 0.05], [15, 0.06], [15.1, 0.09], [19.9, 0.09], [20.1, 0.012], [21.9, 0.014], [22.1, 0.05], [30, 0.03]];
  let w1 = 0, w2 = 0, w3 = 0, w4 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, a = env(t, windCut), n = rnd(), n2 = rnd();
    w1 += (n - w1) * a; w2 += (w1 - w2) * a; w3 += (n2 - w3) * a; w4 += (w3 - w4) * a;
    const gust = 0.7 + 0.3 * Math.sin(t * 0.9 + 1) * Math.sin(t * 0.37) + (t > 15 && t < 20 ? 0.3 * Math.sin(t * 2.1) : 0);
    const amp = env(t, windAmp) * gust * 4.5;
    L[i] += w2 * amp; R[i] += w4 * amp;
  }
  const burst = (t0, dur, fn, gain = 1, pan = 0.5) => { const i0 = Math.floor(t0 * SR); for (let j = 0; j < dur * SR && i0 + j < N; j++) { if (i0 + j < 0) continue; const v = fn(j / SR) * gain; L[i0 + j] += v * (1 - pan) * 2; R[i0 + j] += v * pan * 2; } };
  // breathing (soft exhales)
  for (const [t0, g] of [[3.0, 0.5], [6.35, 0.55], [20.25, 0.7], [21.35, 0.6], [24.6, 0.4], [27.9, 0.35]]) { let a = 0, b = 0; burst(t0, 1.0, u => { const n = rnd(); a += (n - a) * 0.25; b += (a - b) * 0.25; return (a - b) * Math.sin(Math.PI * Math.min(1, u / 1.0)) * Math.exp(-u * 1.2); }, g * 1.4); }
  // glove creak, sling rustle, rifle clicks
  { let a = 0; burst(2.82, 0.4, u => { a += (rnd() - a) * 0.4; return a * (Math.random ? 1 : 1) * (0.5 + 0.5 * Math.sin(u * 220)) * Math.exp(-u * 6); }, 0.35); }
  { let a = 0; burst(3.85, 0.8, u => { a += (rnd() - a) * 0.15; return a * Math.sin(Math.PI * u / 0.8); }, 0.25, 0.6); }
  for (const t0 of [4.12, 4.7, 16.2]) burst(t0, 0.08, u => (Math.sin(TAU * 2400 * u) + 0.6 * Math.sin(TAU * 3700 * u) + 0.5 * rnd()) * Math.exp(-u * 70), 0.32, 0.6);
  // heartbeat under the push-in and the slow-motion close-up
  for (const t0 of [5.3, 6.05, 6.8, 20.3, 21.25]) for (const [dt, g] of [[0, 1], [0.16, 0.7]]) burst(t0 + dt, 0.3, u => Math.sin(TAU * (48 + 30 * Math.exp(-u * 20)) * u) * Math.exp(-u * 14), 0.55 * g);
  // match-cut whoosh into the aerial shot
  { let a = 0; burst(6.55, 0.9, u => { a += (rnd() - a) * (0.02 + 0.1 * u); return a * Math.sin(Math.PI * u / 0.9) * 3; }, 0.6); }
  // distant explosions: low rolling rumble
  for (const [t0, g] of [[9.2, 1.0], [13.0, 0.8]]) { let a = 0, b = 0; burst(t0, 3.2, u => { a += (rnd() - a) * 0.008; b += (a - b) * 0.02; return (b * 14 + 0.3 * Math.sin(TAU * 36 * u)) * Math.min(1, u / 0.06) * Math.exp(-u * 1.3); }, g); }
  // snow crunch footsteps on the patrol
  for (let k = 0, ts = 11.38; ts < 15; k++, ts += 0.5) { let a = 0; burst(ts, 0.22, u => { a += (rnd() - a) * 0.5; const crackle = rnd() > 0.7 ? 1 : 0.3; return a * crackle * Math.exp(-u * 16) + 0.4 * Math.sin(TAU * 90 * u) * Math.exp(-u * 30); }, 0.55, k % 2 ? 0.58 : 0.42); }
  // cloth flapping: scarf in the blizzard, flag in the finale
  { let a = 0; burst(15, 5, u => { a += (rnd() - a) * 0.3; return a * Math.max(0, Math.sin(TAU * 8.5 * u + Math.sin(u * 3) * 2)) * 0.6; }, 0.35); }
  { let a = 0; burst(22, 8, u => { a += (rnd() - a) * 0.25; return a * Math.max(0, Math.sin(TAU * 6.2 * u + Math.sin(u * 2.3) * 2.5)) * Math.min(1, u / 1.5); }, 0.32, 0.4); }
  { let a = 0; burst(23.3, 0.6, u => { a += (rnd() - a) * 0.2; return a * Math.sin(Math.PI * u / 0.6); }, 0.35); }
  // a low drone from the blizzard, opening into a warm D major chord for the flag
  for (let i = Math.floor(15 * SR); i < N; i++) {
    const t = i / SR; let v = 0;
    const drone = env(t, [[15, 0], [17, 0.05], [21.9, 0.06], [22.5, 0.04], [30, 0.03]]), chord = env(t, [[22.4, 0], [25, 0.07], [28.4, 0.09], [30, 0.0]]);
    for (let h = 1; h <= 5; h++) v += drone * Math.sin(TAU * 73.42 * h * t + h) / h;
    for (const f of [146.83, 185.0, 220.0, 293.66, 369.99]) for (let h = 1; h <= 4; h++) v += chord * Math.sin(TAU * f * h * t * (1 + 0.0015 * Math.sin(t * 5 + f))) / (h * h) * 0.6;
    L[i] += v; R[i] += v * 0.96;
  }
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.75 / peak, buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    const t = i / SR, e = Math.min(1, t / 0.4, (DURATION - t) / 0.8);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g * e)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g * e)) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}
const TAU = Math.PI * 2;

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const srv = await serve(), port = srv.address().port, t0 = Date.now(); let done = 0;
  if (process.argv[5] !== 'audio-only') await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    page.on('pageerror', e => { console.error('page error:', e.message); process.exit(1); });
    await page.goto(`http://localhost:${port}/index.html?scale=1`);
    await page.waitForFunction(() => document.body.dataset.done === '1', null, { timeout: 300000 });
    for (let i = w; i < FRAMES; i += workers) {
      const file = path.join(dir, `f_${String(i).padStart(4, '0')}.png`);
      if (fs.existsSync(file)) { done++; continue; }
      const data = await page.evaluate(n => { window.renderFrame(n); return document.querySelector('canvas').toDataURL('image/png'); }, i);
      fs.writeFileSync(file + '.tmp', Buffer.from(data.split(',')[1], 'base64')); fs.renameSync(file + '.tmp', file);
      if (++done % 24 === 0) console.log(`${done}/${FRAMES} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await browser.close();
  }));
  srv.close();
  const wav = path.join(dir, 'soundtrack.wav'); synthAudio(wav);
  if (process.argv[5] === 'audio-only') { console.log('wrote', wav); return; }
  console.log('encoding', out);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f_%04d.png'), '-i', wav,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
