// node render.mjs out.mp4 [from-to] [scale] [concurrency]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
const [out, range, scale = "1", conc = "3"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, chromiumOptions: { gl: "angle", enableMultiProcessOnLinux: true }, browserExecutable: "/opt/pw-browsers/chromium", logLevel: "error" };
const comp = await selectComposition({ ...opts, id: "Blackout" });
const fr = range && range !== "all" ? range.split("-").map(Number) : null;
const t = Date.now(); let last = 0;
await renderMedia({ ...opts, composition: comp, codec: "h264", crf: 17, outputLocation: out, scale: Number(scale), concurrency: Number(conc), muted: true, timeoutInMilliseconds: 300000,
  ...(fr ? { frameRange: fr } : {}), onProgress: ({ renderedFrames }) => { if (renderedFrames - last >= 100) { last = renderedFrames; console.log("frames", renderedFrames, ((Date.now() - t) / 1000).toFixed(0) + "s"); } } });
console.log("done", ((Date.now() - t) / 1000).toFixed(0), "s");
