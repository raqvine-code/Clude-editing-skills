'use strict';
const D = window.DIO, W = 1080, H = 1920, E = D.E;
const $ = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; (parent || document.body).appendChild(e); return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), prog = (t, t0, d) => clamp((t - t0) / Math.max(1e-4, d));
const lerp = (a, b, p) => a + (b - a) * p, outCubic = p => 1 - Math.pow(1 - p, 3), inOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const outBack = (p, s = 1.5) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2);
let TL, K, FPS, CV, X, SPEAKER, PUNS, LKEL;