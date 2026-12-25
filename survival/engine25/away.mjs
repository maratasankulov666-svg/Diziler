// кадры, где старая дуга локтя вылетала лучом: node beams.mjs p2 → диапазоны кадров
import{execSync}from'child_process';import{createRequire}from'module';import fs from'fs';const n=process.argv[2],o=`/tmp/claude-0/s/196603641695/scratchpad/bm_${n}.cjs`;
execSync(`node_modules/.bin/esbuild src/${{q:'ep10',h:'ep11',u:'ep11'}[n[0]]||'ep09'}_${n}.js --bundle --platform=node --format=cjs --log-level=error --outfile=${o}`);
let s=fs.readFileSync(o,'utf8');s=s.replace(/safeR\((\w+), (\w+)\)(?! *\{|=>)/,'(globalThis.BM($1,$2),safeR($1,$2))');fs.writeFileSync(o,s);
let hit=0;globalThis.BM=(Q,r,q)=>{const a=[Q[0][0]-Q[1][0],Q[0][1]-Q[1][1]],b=[Q[2][0]-Q[1][0],Q[2][1]-Q[1][1]],A=Math.hypot(...a),B=Math.hypot(...b),h=Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1])/A/B)))/2,T=r/Math.tan(h);if(T>Math.min(A,B))hit=Math.max(hit,T)};
let F=0,neg={};const nop=()=>0,chk=(k,i)=>(...a)=>{if(a[1]===.14&&a[2]===1.08)neg[F]=1};const g=new Proxy({},{get:(t,k)=>k=='ellipse'?chk(k,[2,3]):k in t?t[k]:k=='measureText'?()=>({width:1}):/create.*Gradient|createPattern/.test(k)?()=>({addColorStop:nop}):k=='getTransform'?()=>({a:1,b:0,c:0,d:1,e:0,f:0}):nop,set:(t,k,v)=>{t[k]=v;return true}});
globalThis.Path2D=class{constructor(){return g}};globalThis.document={createElement:()=>({getContext:()=>g,width:1,height:1})};
const{shotAt,DUR}=createRequire(import.meta.url)(o);const L=[];let err=0;
for(let f=0;f<DUR*25;f+=2){F=f;hit=0;const q=shotAt(f/25);for(const a of q.actors||[])if(a&&a.draw)try{a.draw(g,{lw:.05})}catch(e){if(!err++)console.log('!',f,e.message)}if(hit>+(process.argv[3]||.6))L.push([f,+hit.toFixed(1)])}
const R=[];for(const[f,h]of L){const r=R[R.length-1];if(r&&f-r[1]<=6){r[1]=f;r[2]=Math.max(r[2],h)}else R.push([f,f,h])}console.log(n,'ошибок',err,'диапазоны:',R.map(r=>r.join('-')).join(' ')||'нет');
const K_=Object.keys(neg).map(Number).sort((a,b)=>a-b),R_=[];for(const f of K_){const l=R_[R_.length-1];l&&f<=l[1]+14?l[1]=f:R_.push([f,f])}console.log(process.argv[2],R_.map(r=>r.join('-')).join(',')||'нет')
