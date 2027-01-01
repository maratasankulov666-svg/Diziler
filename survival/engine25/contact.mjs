// секунды моментов плана по его фразе: node contact.mjs q2 "just one finger@.4,just one finger@.8" ; без списка — все фразы с номерами
import{execSync}from'child_process';import{createRequire}from'module';const n=process.argv[2],o=`${process.env.EE||'/tmp'}/ct_${n}.cjs`;execSync(`node_modules/.bin/esbuild src/${{x:'ep13',y:'ep14',b:'ep15',d:'ep16'}[n[0]]||'ep10'}_${n}.js --bundle --platform=node --format=cjs --log-level=error --outfile=${o}`);
const{SHOTS}=createRequire(import.meta.url)(o);if(!process.argv[3]){SHOTS.forEach((s,i)=>console.log(i+1,s.ph));process.exit()}
console.log(process.argv[3].split(',').map(q=>{const[p,f]=q.split('@'),i=SHOTS.findIndex(s=>s.ph==p.trim());if(i<0)throw Error('нет плана '+p);const a=i?SHOTS[i-1].b:0;return(a+(SHOTS[i].b-a)*+(f||.6)).toFixed(2)}).join())
