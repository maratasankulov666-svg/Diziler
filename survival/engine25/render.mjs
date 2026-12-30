// node render.mjs <папка> <кадры: "0,5,9" или "a-b"> [ширина] [доп.параметры]
import{createRequire}from'module';import fs from'fs';import http from'http';import path from'path';const{chromium}=createRequire('/')('playwright');import{buildSync}from'esbuild';
const[,,out,spec,w='1920',ex='']=process.argv;const D=path.dirname(new URL(import.meta.url).pathname);fs.mkdirSync(out,{recursive:true});
const js=buildSync({entryPoints:[D+'/src/main.js'],bundle:true,write:false,format:'iife'}).outputFiles[0].text;
let L=[];for(const s of spec.split(',')){const m=s.match(/^(\d+)-(\d+)$/);if(m)for(let i=+m[1];i<=+m[2];i++)L.push(i);else L.push(+s)}
const FPS=+(process.env.FPS||25),secs=ex.includes('sec');
const srv=http.createServer((q,r)=>{r.setHeader('content-type',q.url.startsWith('/m.js')?'text/javascript':'text/html');r.end(q.url.startsWith('/m.js')?js:'<!doctype html><meta charset=utf-8><body style="margin:0"><script src="/m.js"></script>')}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall/.test(m.text())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,400)));
await p.goto(`http://localhost:${srv.address().port}/?w=${w}&${ex}`);await p.waitForFunction('window.READY',null,{timeout:90000});const t0=Date.now();
// очередь: процессы разбирают блоки по 15 кадров (папка-замок), никто не простаивает
const Bk=[];for(let i=0;i<L.length;i+=15)Bk.push(L.slice(i,i+15));let done=0;
for(const B of Bk){if(process.env.MAXF&&done>=+process.env.MAXF)break;if(!secs){const k_=`${out}/.${process.env.LK||"b"}${B[0]}`;try{fs.mkdirSync(k_)}catch{let q=1;try{q=Date.now()-fs.statSync(k_).mtimeMs<18e4||B.every(f=>fs.existsSync(`${out}/${String(f).padStart(5,'0')}.jpg`))}catch{}if(q)continue;fs.utimesSync(k_,new Date(),new Date())}}
for(const f of B){const n=`${out}/${secs?'s'+f.toFixed(2).padStart(6,'0'):String(f).padStart(5,'0')}.jpg`;if(!secs&&fs.existsSync(n))continue;const d=await p.evaluate(t=>{frame(t);return grab()},secs?f:f/FPS);fs.writeFileSync(n+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(n+'.tmp',n);done++;if(ex.includes('cut')){const c=await p.evaluate(()=>window.CUTS?.av?.toDataURL('image/png'));if(c)fs.writeFileSync(n.replace('.jpg','.png'),Buffer.from(c.split(',')[1],'base64'))}}}
console.log(done,'кадров',((Date.now()-t0)/Math.max(1,done)/1000).toFixed(2),'с/кадр');if(ex.includes('prof'))console.log(JSON.stringify(await p.evaluate(n=>Object.fromEntries(Object.entries(TM).map(([k,v])=>[k,Math.round(v/n)])),L.length)));await b.close();srv.close();
