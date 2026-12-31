// node cov2.mjs <папка> <номера через запятую> — обложки src/ep13_cov2.js в png 1920×1080
import{createRequire}from'module';import fs from'fs';const{chromium}=createRequire('/')('playwright');import{buildSync}from'esbuild';const[,,o,l='1,2,3']=process.argv;
const js=buildSync({entryPoints:['src/ep13_cov2.js'],bundle:true,write:false,format:'iife'}).outputFiles[0].text;const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,300)));p.on('console',m=>console.log(m.text().slice(0,300)));
await p.setContent('<body>');await p.addScriptTag({content:js});for(const i of l.split(','))fs.writeFileSync(`${o}/v2_${i}.png`,Buffer.from((await p.evaluate(i=>go(i),i)).split(',')[1],'base64'));await b.close();
