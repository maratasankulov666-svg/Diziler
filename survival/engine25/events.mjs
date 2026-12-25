// события постановки для звука: node events.mjs p3 > audio/ev_p3.json (планы, места, удары камеры, шаги)
import{execSync}from'child_process';import{createRequire}from'module';import{tmpdir}from'os';const n=process.argv[2],o=`${tmpdir()}/ev_${n}.cjs`;execSync(`node_modules/.bin/esbuild src/${{q:'ep10',h:'ep11'}[n[0]]||'ep09'}_${n}.js --bundle --platform=node --format=cjs --log-level=error --outfile=${o}`);
const{SHOTS,shotAt,DUR}=createRequire(import.meta.url)(o);const out=[];let a=0;
SHOTS.forEach((s,i)=>{const b=Math.min(s.b,DUR),e={i:i+1,ph:s.ph,fx:s.fx||[],a:+a.toFixed(2),b:+b.toFixed(2),steps:[]},pr={};let dist={};
 for(let t=a+.02;t<b;t+=.04){const f=shotAt(t);if(e.set===undefined){e.set=f.room?'room':f.town?'town':f.set||'yard';e.mood=[].concat(f.mood||'day').join();e.rain=f.rain||0;e.snow=f.snow||0;e.shake=(f.shake||f.cam?.shake||[]).map?.(q=>q.slice?q.slice(0,3):q)||[]}
  (f.actors||[]).forEach((q,k)=>{if(!q||q.y>1||q.noShadow)return;const K=q.key||k,p=pr[K];if(p){const d=Math.hypot(q.x-p[0],q.z-p[1]);if(d<.5){dist[K]=(dist[K]||.2)+d;const L=q.u>=.5?.95:.55;if(dist[K]>L){dist[K]-=L;e.steps.push([+t.toFixed(2),q.u>=.45?1:0,+Math.max(-1,Math.min(1,q.x/6)).toFixed(2)])}}}pr[K]=[q.x,q.z]})}
 out.push(e);a=b});console.log(JSON.stringify(out));
