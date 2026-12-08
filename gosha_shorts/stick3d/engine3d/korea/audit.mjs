// node korea/audit.mjs a-b:step — проверка кадра: персонажи в кадре, лица не под субтитрами
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const [, , spec = "0-2076:5"] = process.argv; const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const types = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".ttf": "font/ttf" };
const srv = http.createServer((req, res) => { const u = new URL(req.url, "http://x"); const f = path.join(root, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); }).listen(0);
const m = spec.match(/^(\d+)-(\d+)(?::(\d+))?$/); const frames = []; for (let f = +m[1]; f <= +m[2]; f += +(m[3] || 1)) frames.push(f);
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle"] });
const p = await b.newPage({ viewport: { width: 720, height: 1280 } }); p.on("console", (mm) => { if (mm.type() === "error" && !mm.text().includes("404")) console.log("[err]", mm.text().slice(0, 200)); });
await p.goto(`http://localhost:${srv.address().port}/korea/index.html`); await p.waitForFunction(() => window.__ready, null, { timeout: 600000 });
for (const f of frames) { const r = await p.evaluate((ff) => window.renderFrame(ff), f); const iss = [];
  for (const [k, v] of Object.entries(r.scr)) { if (v.z > 1) continue; if (Math.abs(v.x) > 0.86) iss.push(`${k}:edge x=${v.x}`); if (v.hy > 0.97) iss.push(`${k}:head-top`); if (r.cap && v.hy < -0.22 && v.hy > -0.66) iss.push(`${k}:face-under-caption y=${v.hy}`); }
  if (iss.length) console.log(f, (f / 30).toFixed(2), r.loc, iss.join(" | ")); }
await b.close(); srv.close();
