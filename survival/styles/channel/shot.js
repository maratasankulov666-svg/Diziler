// node shot.js "brand.html?v=avatar" out.png  — без веб-сервера (файлы survival/ отдаются через page.route)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), HOST = 'http://survival.local/styles/channel/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png' };
(async () => { const b = await chromium.launch(); const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i += 2) { const big = a[i].includes('banner'); const p = await b.newPage({ viewport: big ? { width: 2560, height: 1440 } : { width: 800, height: 800 } });
    await p.route('http://survival.local/**', r => { const f = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
      r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto(HOST + a[i]); await p.waitForFunction('window.READY === true', null, { timeout: 60000 }); await p.screenshot({ path: a[i + 1] }); console.log('ok', a[i + 1]); await p.close(); }
  await b.close(); })();
