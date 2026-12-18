// Сбор всех надписей кадра (кроме субтитров) для перевода: node engine2/collect_text.js <page.html> <out.json> [step]
// Перехватывает fillText/strokeText; субтитры сцена помечает globalThis.NO_TR=true (в режиме lang=it), здесь — по координате y≥960 и размеру не отсекаем, фильтр — вручную.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), HOST = 'http://survival.local/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
(async () => {
  const [pg, out, step = '0.1'] = process.argv.slice(2);
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route(HOST + '**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
  await p.addInitScript(() => { globalThis.STR = {}; const P = CanvasRenderingContext2D.prototype;
    for (const k of ['fillText', 'strokeText']) { const f = P[k]; P[k] = function (s, ...a) { if (!globalThis.NO_TR && typeof s === 'string' && /[A-Za-z]/.test(s)) globalThis.STR[s] = (globalThis.STR[s] || 0) + 1; return f.call(this, s, ...a); }; } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(HOST + pg); await p.waitForFunction('window.READY === true', null, { timeout: 120000 });
  const info = await p.evaluate(() => window.init());
  for (let t = 0; t < info.duration; t += +step) await p.evaluate(t => { window.shot(t, .3); }, t);
  fs.writeFileSync(out, JSON.stringify(await p.evaluate(() => globalThis.STR), null, 0)); await br.close(); console.log('collected');
})();
