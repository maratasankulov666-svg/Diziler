// проверка физики: node collide.mjs m2 — никто не стоит в мебели, стенах и друг в друге; каждые 0.04 с
import{execSync}from'child_process';import{createRequire}from'module';const n=process.argv[2]||'m2',o=`/tmp/claude-0/s/196603641695/scratchpad/collide_${n}.cjs`;execSync(`node_modules/.bin/esbuild src/ep09_${n}.js --bundle --platform=node --format=cjs --log-level=error --outfile=${o}`);
const{SHOTS,shotAt}=createRequire(import.meta.url)(o);
const R=a=>a.u>=.6?.95:a.u<.25?.24:.27; // полуширина
const C=(x,z,r,n)=>({c:1,x,z,r,n}),B=(x0,x1,z0,z1,n)=>({x0,x1,z0,z1,n});
const ROOM=[C(1.62,-1.25,.52,'стол'),B(-3.1,-2.05,.65,1.65,'кресло'),B(-9,9,-9,-2.38,'задняя стена'),B(-9,-2.75,-1.75,-.1,'камин'),B(3.05,9,-9,9,'правая стена'),B(-9,-3.35,-9,9,'левая стена')],YARD=[B(-6,-.2,-9,.28,'крыльцо/дом'),C(-.65,-1.3,.35,'бочка'),B(-.2,4,-3.6,-2.7,'поленница')],TOWN=[B(-9,-4.05,-30,9,'дома слева'),B(4.05,9,-30,9,'дома справа')];
const hit=(a,b)=>{const r=R(a);let m=0;for(const s of[-1,-.5,0,.5,1]){const x=a.x+s*r,z=a.z;if(b.c){m=Math.max(m,b.r-Math.hypot(x-b.x,z-b.z))}else m=Math.max(m,Math.min(x-b.x0,b.x1-x,z-b.z0,b.z1-z))}return m};
let bad={};for(let t=0;t<61.6;t+=.04){const s=shotAt(t),i=SHOTS.findIndex(q=>t<q.b);const A=s.actors.filter(a=>!a.noShadow),W=[...(s.room?ROOM:s.town?TOWN:YARD)];if(s.crate)W.push(B(s.crate[0]-.31,s.crate[0]+.31,s.crate[2]-.24,s.crate[2]+.24,'ящик'));const add=(k,v)=>{const K=`план ${i+1}: ${k}`;if(!bad[K])bad[K]=[t,v,0];bad[K][1]=Math.max(bad[K][1],v);bad[K][2]++};
A.forEach((a,p)=>{if(!s.town&&!s.room&&(a.y||0)>.25)return;W.forEach(b=>{const m=hit(a,b);if(m>.03)add(`u=${a.u} (${a.x.toFixed(2)},${a.z.toFixed(2)}) в «${b.n}»`.replace(/\(.*?\) /,''),m)});A.slice(p+1).forEach(b=>{const dz=Math.abs(a.z-b.z),dx=R(a)+R(b)-Math.abs(a.x-b.x);if(dz<.12&&dx>.05)add(`u=${a.u} и u=${b.u} пересеклись`,dx)})})
// скачки положения внутри плана
}for(const k in bad)console.log(k,'с',bad[k][0].toFixed(2),'глубина',bad[k][1].toFixed(2),'кадров',bad[k][2]);console.log(Object.keys(bad).length?'':'чисто')
