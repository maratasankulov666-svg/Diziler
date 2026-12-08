// node bunker/shot.mjs "<page?query>" out.png [w h]  — скриншот страницы (корень сервера = engine3d)
import { createRequire } from "node:module"; import http from "node:http"; import fs from "node:fs"; import path from "node:path";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const [, , page, out, w = 720, h = 1280] = process.argv; const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".json": "application/json", ".png": "image/png", ".wav": "audio/wav", ".txt": "text/plain" };
const srv = http.createServer((req, res) => { const u = new URL(req.url, "http://x"); const f = path.join(root, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); }).listen(0);
const port = srv.address().port;
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/opt/pw-browsers/chromium", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-gl=angle"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on("pageerror", (e) => console.log("[pageerror]", e.message)); p.on("console", (m) => { if (m.type() === "error" || m.type() === "log") console.log("[" + m.type() + "]", m.text().slice(0, 300)); });
await p.goto(`http://localhost:${port}/${page}`); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
await p.screenshot({ path: out }); await b.close(); srv.close(); console.log("ok", out);
