// телепорты: node tele.mjs gs08 [END] — кто за один кадр сдвинулся слишком далеко
import {execSync as x} from 'child_process';import {createRequire as c} from 'module';
const f='/tmp/tele_'+process.pid+'.cjs';x(`node_modules/.bin/esbuild src/${process.argv[2]}.js --bundle --platform=node --format=cjs --log-level=error --outfile=${f}`);
const m=c(import.meta.url)(f),E=+(process.argv[3]||m.END||m.LEN||60),P={};for(let n=0;n<E*25;n++){const t=n/25;for(const a of m.shotAt(t).actors){const k=a.key;if(!k)continue;const q=[a.x,a.y,a.z],p=P[k];if(p&&p.n==n-1){const v=q.map((e,i)=>e-p.q[i]),d=Math.hypot(...v),j=Math.hypot(...v.map((e,i)=>e-(p.v||v)[i]));if(j>.12&&!/^(d\d|dust|zv)/.test(k))console.log(t.toFixed(2),k,'шаг',d.toFixed(2),'рывок',j.toFixed(2));P[k]={n,q,v}}else P[k]={n,q}}}
