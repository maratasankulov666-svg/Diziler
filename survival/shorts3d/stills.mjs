// node stills.mjs out_dir f1,f2,... [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [out, list, scale = "0.5"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, chromiumOptions: { gl: "angle", enableMultiProcessOnLinux: true }, browserExecutable: "/opt/pw-browsers/chromium", logLevel: "warn" };
const comp = await selectComposition({ ...opts, id: "Blackout" });
for (const f of list.split(",").map(Number)) {
  const t = Date.now();
  await renderStill({ ...opts, composition: comp, frame: f, output: `${out}/f${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", scale: Number(scale) });
  console.log("frame", f, Date.now() - t, "ms");
}
