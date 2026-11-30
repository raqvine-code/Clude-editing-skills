// Renders the 8 s moonlit-office shot frame by frame (software WebGL), synthesises the
// soundtrack, and encodes an H.264 + AAC MP4.
// Usage: node render.js [out.mp4] [framesDir] [workers]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');

const root = __dirname;
const out = path.resolve(process.argv[2] || path.join(root, '..', 'office-walk-3d.mp4'));
const dir = path.resolve(process.argv[3] || path.join(root, 'frames'));
const workers = Number(process.argv[4] || 2);
const FPS = 24, DURATION = 8, FRAMES = FPS * DURATION;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };

function serve() {
  const srv = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html');
    fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); } else { res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(d); } });
  });
  return new Promise(r => srv.listen(0, () => r(srv)));
}

// footsteps on a wooden floor (one heel strike every 0.5 s), a quiet office hum and faint night wind
function synthAudio(file) {
  const SR = 44100, N = SR * DURATION, L = new Float32Array(N), R = new Float32Array(N);
  let seed = 1234567; const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  let lp1 = 0, lp2 = 0, wind = 0, windLp = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, n = rnd() * 2 - 1;
    lp1 += (n - lp1) * 0.01; lp2 += (lp1 - lp2) * 0.01;                 // brown-ish noise for the room tone
    const hum = 0.010 * Math.sin(2 * Math.PI * 100 * t) + 0.006 * Math.sin(2 * Math.PI * 200.3 * t) + 0.9 * lp2;
    windLp += (n - windLp) * 0.006; wind = windLp * (0.55 + 0.45 * Math.sin(2 * Math.PI * 0.21 * t + 1.3)) * 0.35;
    L[i] = R[i] = hum + wind;
  }
  for (let k = 0, ts = 0.38; ts < DURATION - 0.1; k++, ts += 0.5) {
    const amp = 0.5 * (0.88 + 0.24 * rnd()), pan = k % 2 ? 0.58 : 0.42, i0 = Math.floor(ts * SR);
    let click = 0;
    for (let j = 0; j < SR * 0.4 && i0 + j < N; j++) {
      const u = j / SR, f = 62 + 70 * Math.exp(-u / 0.03);
      let thud = Math.sin(2 * Math.PI * f * u) * Math.exp(-u / 0.075) * 0.9;
      click += ((rnd() * 2 - 1) - click) * 0.28;                           // leather tap, low-passed
      const tap = click * Math.exp(-u / 0.012) * 0.9, knock = Math.sin(2 * Math.PI * 340 * u) * Math.exp(-u / 0.02) * 0.22;
      const v = amp * (thud + tap + knock);
      L[i0 + j] += v * (1 - pan) * 2 * 0.5 + v * 0.5 * (1 - pan); R[i0 + j] += v * pan;
    }
  }
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = 0.7 / peak, fade = SR * 0.35, buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    const e = Math.min(1, i / fade, (N - i) / fade);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * g * e * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * g * e * 32767))), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const srv = await serve(), port = srv.address().port, t0 = Date.now();
  let done = 0;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    page.on('pageerror', e => { console.error('page error:', e.message); process.exit(1); });
    await page.goto(`http://localhost:${port}/index.html?scale=1&sub=3`);
    await page.waitForFunction(() => document.body.dataset.done === '1', null, { timeout: 300000 });
    for (let i = w; i < FRAMES; i += workers) {
      const file = path.join(dir, `f_${String(i).padStart(4, '0')}.png`);
      if (fs.existsSync(file)) { done++; continue; }
      const data = await page.evaluate(n => { window.renderFrame(n); return document.querySelector('canvas').toDataURL('image/png'); }, i);
      fs.writeFileSync(file + '.tmp', Buffer.from(data.split(',')[1], 'base64')); fs.renameSync(file + '.tmp', file);
      if (++done % 8 === 0) console.log(`${done}/${FRAMES} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await browser.close();
  }));
  srv.close();
  const wav = path.join(dir, 'office.wav'); synthAudio(wav);
  console.log('encoding', out);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, 'f_%04d.png'), '-i', wav,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
