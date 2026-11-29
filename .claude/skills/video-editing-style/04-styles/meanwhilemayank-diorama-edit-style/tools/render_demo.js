// node render_demo.js OUT.png : renders tools/demo.html (one tile per helper) to check the library after any change
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1152 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'demo.html')); await p.waitForTimeout(600);
  console.log(await p.title(), errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no errors'); await p.screenshot({ path: process.argv[2] || 'demo.png' }); await b.close(); })();
