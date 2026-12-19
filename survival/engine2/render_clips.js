// Рендер нескольких окон одной сцены за один запуск (для шортсов-нарезок).
// node engine2/render_clips.js <page.html?...> <outdir> <fps> t0:t1 t0:t1 ...   -> outdir/c00.mp4, c01.mp4 ...
// node engine2/render_clips.js <page> <outdir> sheet t1,t2,...                   -> outdir/f*.jpg (маленькие кадры для выбора)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), HOST = 'http://survival.local/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
(async () => {
  const [pg, dir, fpsArg, ...wins] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route(HOST + '**', r => { const u = new URL(r.request().url()); const f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } }); });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(HOST + pg); await p.waitForFunction('window.READY === true', null, { timeout: 120000 }); await p.evaluate(() => window.init());
  if (fpsArg === 'sheet') { for (const t of wins[0].split(',').map(Number)) { const d = await p.evaluate(t => window.shot(t, .7), t);
      fs.writeFileSync(`${dir}/f${t.toFixed(1).padStart(7, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } await br.close(); return; }
  const fps = +fpsArg;
  for (let k = 0; k < wins.length; k++) { const [a, b] = wins[k].split(':').map(Number), n = Math.round((b - a) * fps), out = `${dir}/c${String(k).padStart(2, '0')}.mp4`;
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'veryfast', out]);
    for (let i = 0; i < n; i++) { const d = await p.evaluate(t => window.shot(t, .93), a + i / fps);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('clip', k, a, b, '->', out); }
  await br.close();
})();
