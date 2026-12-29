// node wide.mjs gsNN (LAND=1 — с флагом): кто появляется/исчезает/прыгает на широком краю 16:9, где вертикаль не видит
import {execSync as x} from 'child_process';import {createRequire as c} from 'module';
const n=process.argv[2],f='/tmp/tele_'+process.pid+'.cjs';x(`node_modules/.bin/esbuild src/${n}.js --bundle --platform=node --format=cjs --log-level=error --outfile=${f}`);
const m=c(import.meta.url)(f),S=(a,b)=>a.map((e,i)=>e-b[i]),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],N=a=>{const l=Math.hypot(...a);return a.map(e=>e/l)};
const pr=(cam,q,h)=>{const F=N(S(cam.l,cam.p)),R=N(X(F,[0,1,0])),U=X(R,F),v=S(q,cam.p),z=D(v,F),t=Math.tan(cam.fov*Math.PI/360);if(z<.2)return null;return[D(v,R)/z/t,D(v,U)/z/t,h/z/t]};
const vis=(cam,a)=>{const h=a.h||(a.hgt)||1.6;let p=pr(cam,[a.x,a.y+.0,a.z],1.6);if(!p)return 0;const x0=Math.abs(p[0]),pad=p[2]*.35;if(p[1]>1||p[1]+p[2]<-1)return 0;return x0-pad<.5625?2:x0-pad<1.777?1:0};
let P={},pc=null;const out=[];for(let i=0;i<m.DUR*25;i++){const t=i/25,s=m.shotAt(t),C=s.cam,cut=!pc||Math.hypot(...S(C.p,pc.p))>.35||Math.abs(C.p[1]-pc.p[1])>50;const Q={};for(const a of s.actors){if(!a.key||a.op===0||a.hide)continue;Q[a.key]=a}
if(!cut&&!(s.flash>.5)){for(const k in Q){const v=vis(C,Q[k]);if(!P[k]){if(v==1)out.push([t,k,'появился'])}else{const d=Math.hypot(Q[k].x-P[k].x,Q[k].y-P[k].y,Q[k].z-P[k].z);if(d>.3&&(v==1||vis(pc,P[k])==1))out.push([t,k,'прыжок '+d.toFixed(2)])}}
for(const k in P)if(!Q[k]&&vis(pc,P[k])==1)out.push([t,k,'исчез'])}P=Q;pc=C}
console.log('== '+n);const L={};for(const[t,k,w]of out){if(/^(d\d|dust|zv|sn\d)/.test(k))continue;console.log(t.toFixed(2),k,w)}
