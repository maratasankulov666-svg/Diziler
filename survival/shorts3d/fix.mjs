// node fix.mjs out_dir f1,f2,... — full-res PNG stills (used to replace bad frames of a renderMedia run)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [out, list] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, chromiumOptions: { gl: "angle", enableMultiProcessOnLinux: true }, browserExecutable: "/opt/pw-browsers/chromium", logLevel: "error" };
const comp = await selectComposition({ ...opts, id: "Blackout" });
for (const f of list.split(",").map(Number)) {
  await renderStill({ ...opts, composition: comp, frame: f, output: `${out}/${String(f + 1).padStart(5, "0")}.png`, imageFormat: "png", timeoutInMilliseconds: 300000 });
  console.log("frame", f);
}
console.log("done");
