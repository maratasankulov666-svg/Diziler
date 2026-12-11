// Рендер сцен engine2 без веб-сервера: Playwright отдаёт файлы survival/ с диска через page.route.
// node engine2/render.js <page.html relative to survival/> --frames t1,t2,... <outdir>
// node engine2/render.js <page.html> <out.mp4> [fps] [t0 t1]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), HOST = 'http://survival.local/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
(async () => {
  const [pg, ...rest] = process.argv.slice(2);
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route(HOST + '**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'log') console.log('page:', m.text()); });
  await p.goto(HOST + pg); await p.waitForFunction('window.READY === true', null, { timeout: 120000 });
  const info = await p.evaluate(() => window.init());
  if (rest[0] === '--frames') { const ts = rest[1].split(',').map(Number), dir = rest[2]; fs.mkdirSync(dir, { recursive: true });
    for (const t of ts) { const d = await p.evaluate(t => window.shot(t, .85), t); fs.writeFileSync(`${dir}/f${t.toFixed(2).padStart(7, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
    await br.close(); console.log('frames', ts.length); return; }
  if (rest[0] === '--sfx') { fs.writeFileSync(rest[1], JSON.stringify(await p.evaluate(() => window.sfx()))); await br.close(); console.log('sfx ok'); return; }
  const [out, fps = 30, a, b] = rest, t0 = a ? +a : 0, t1 = b ? +b : info.duration, n = Math.round((t1 - t0) * fps);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'veryfast', out]);
  const st = Date.now();
  for (let i = 0; i < n; i++) { const d = await p.evaluate(t => window.shot(t, .92), t0 + i / fps);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log('frame', i, '/', n, Math.round((Date.now() - st) / 1000), 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close();
  console.log('done', n, 'frames in', Math.round((Date.now() - st) / 1000), 's ->', out);
})();
