// node frames.cjs <ep> <outdir> <a-b | f1,f2,...> [workers]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [, , ep, out, spec = '', W = 4] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + path.resolve(__dirname, 'player.html') + '?ep=' + ep); await p.waitForFunction('window.fontsOk'); return p; };
  const p0 = await mk(); const total = Math.floor(await p0.evaluate('DUR') * 30);
  let list = [];
  if (spec.includes(',')) list = spec.split(',').map(Number); else { const [a, z] = spec ? spec.split('-').map(Number) : [0, total - 1]; for (let f = a; f <= Math.min(z, total - 1); f++) list.push(f); }
  const pages = [p0]; for (let i = 1; i < W; i++) pages.push(await mk());
  let k = 0, done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async p => { while (k < list.length) { const f = list[k++]; await p.evaluate(t => renderAt(t), f / 30);
    await p.locator('#v').screenshot({ path: `${out}/f${String(f).padStart(5, '0')}.png` }); if (++done % 150 === 0) console.log(done, '/', list.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }));
  console.log('frames', list.length, 'total', total); await b.close();
})();
