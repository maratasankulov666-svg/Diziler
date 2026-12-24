// node render.mjs <папка> <кадры: "0,5,9" или "a-b"> [ширина] [доп.параметры]
import{createRequire}from'module';import fs from'fs';import http from'http';import path from'path';const{chromium}=createRequire('/')('playwright');import{buildSync}from'esbuild';
const[,,out,spec,w='1920',ex='']=process.argv;const D=path.dirname(new URL(import.meta.url).pathname);fs.mkdirSync(out,{recursive:true});
const js=buildSync({entryPoints:[D+'/src/main.js'],bundle:true,write:false,format:'iife'}).outputFiles[0].text;
let L=[];for(const s of spec.split(',')){const m=s.match(/^(\d+)-(\d+)$/);if(m)for(let i=+m[1];i<=+m[2];i++)L.push(i);else L.push(+s)}
const FPS=25,secs=ex.includes('sec');
const srv=http.createServer((q,r)=>{r.setHeader('content-type',q.url.startsWith('/m.js')?'text/javascript':'text/html');r.end(q.url.startsWith('/m.js')?js:'<!doctype html><meta charset=utf-8><body style="margin:0"><script src="/m.js"></script>')}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall/.test(m.text())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,400)));
await p.goto(`http://localhost:${srv.address().port}/?w=${w}&${ex}`);await p.waitForFunction('window.READY',null,{timeout:90000});const t0=Date.now();
for(const f of L){const n=`${out}/${secs?'s'+f.toFixed(2).padStart(6,'0'):String(f).padStart(5,'0')}.jpg`;if(!secs&&fs.existsSync(n))continue;const d=await p.evaluate(t=>{frame(t);return grab()},secs?f:f/FPS);fs.writeFileSync(n+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(n+'.tmp',n)}
console.log(L.length,'кадров',((Date.now()-t0)/L.length/1000).toFixed(2),'с/кадр');await b.close();srv.close();
