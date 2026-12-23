import http from "node:http";import fs from "node:fs";import path from "node:path";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");const root=path.resolve(import.meta.dirname,"..");
export const open=async(page,vp,q="")=>{const T={".js":"text/javascript",".html":"text/html",".json":"application/json",".ttf":"font/ttf"};
 const s=http.createServer((r,o)=>{const u=new URL(r.url,"http://x").pathname,f=u=="/font"?path.join(root,"../gosha_shorts/stick3d/engine3d/fonts/RussoOne.ttf"):path.join(root,decodeURIComponent(u));if(!fs.existsSync(f)){o.writeHead(404);return o.end()}o.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(o)}).listen(0,"127.0.0.1");
 const b=await chromium.launch({args:["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--use-gl=angle"]});const p=await b.newPage({viewport:vp});
 p.on("pageerror",e=>console.log("[pageerror]",e.stack?.slice(0,600)));p.on("console",m=>{if(["error","warning"].includes(m.type())&&!/GPU stall|404/.test(m.text()))console.log("[c]",m.text().slice(0,900))});
 await p.goto(`http://127.0.0.1:${s.address().port}/dance15/${page}${q}`);await p.waitForFunction(()=>window.__ready,null,{timeout:100000});return{b,p,close:async()=>{await b.close();s.close()}}};
