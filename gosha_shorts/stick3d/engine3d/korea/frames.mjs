// node bunker/frames.mjs <outDir> <a-b[:step] | f1,f2,..> [dpr]  — рендер кадров bunker/index.html
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const [, , outDir, spec, dpr = "1"] = process.argv; const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."); fs.mkdirSync(outDir, { recursive: true });
const types = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".ttf": "font/ttf" };
const srv = http.createServer((req, res) => { const u = new URL(req.url, "http://x"); const f = path.join(root, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); }).listen(0);
let frames = []; for (const part of spec.split(",")) { const m = part.match(/^(\d+)(?:-(\d+))?(?::(\d+))?$/); const a = +m[1], b = m[2] ? +m[2] : a, st = m[3] ? +m[3] : 1; for (let f = a; f <= b; f += st) frames.push(f); }
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle"] });
const p = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: +dpr }); p.on("pageerror", (e) => console.log("[pageerror]", e.message, (e.stack || "").split("\n").slice(0, 3).join(" | "))); p.on("console", (m) => { if (m.type() === "error" && !m.text().includes("404")) console.log("[err]", m.text().slice(0, 300)); });
const t0 = Date.now(); await p.goto(`http://localhost:${srv.address().port}/korea/index.html?dpr=${dpr}`); await p.waitForFunction(() => window.__ready, null, { timeout: 600000 }); console.log("ready", ((Date.now() - t0) / 1000).toFixed(1), "NF", await p.evaluate(() => window.NF));
for (const f of frames) { await p.evaluate((ff) => window.renderFrame(ff), f); await p.screenshot({ path: path.join(outDir, `f${String(f).padStart(4, "0")}.png`) }); }
console.log("done", frames.length, ((Date.now() - t0) / 1000).toFixed(1) + "s"); await b.close(); srv.close();
