// тизер-шортс 9:16 эп.10: отрезки готовых сцен, снятые заново вертикальной камерой. SEG: [часть, от, до, замедление]; V: кадрировка [от, до, [ширина (доля исходной), сдвиг x, сдвиг y], [от, до, куда]] по времени исходной части
import*as q1 from'./ep10_q1.js';import*as q2 from'./ep10_q2.js';import*as q3 from'./ep10_q3.js';import*as q4 from'./ep10_q4.js';import{arrow}from'./ep09_short.js';
const EP={q1,q2,q3,q4};
export const SEG=[['q1',0,4.52],['q2',30.6,34.96],['q2',53.12,56.12],['q2',87.96,91],['q2',103.08,109.24],['q2',112.72,114.92],['q1',90.44,91.84],['q1',98.52,100.72],['q1',102.92,103.88],['q1',109.84,114.24],['q4',91.08,95.96],['q4',109.8,114.64],['q1',37.92,42.76],['q3',166.8,168.4,.38]];
export const V={q1:[],q2:[],q3:[],q4:[]};
export const DUR=SEG.reduce((a,s)=>a+(s[2]-s[1])/(s[3]||1),0);
export function src(t){for(const s of SEG){const k=s[3]||1,d=(s[2]-s[1])/k;if(t<d-1e-6)return[s[0],s[1]+t*k,s[3]?t:-1];t-=d}const s=SEG[SEG.length-1];return[s[0],s[2]-.04]}
export function shotAt(t){const[e,u,z]=src(t),S=EP[e].shotAt(u);let q=[.6,0,0];for(const v of V[e])if(u>=v[0]-.001&&u<v[1]){q=v[2];if(v[3]){let k=Math.max(0,Math.min(1,(u-v[3][0])/(v[3][1]-v[3][0])));k=k*k*(3-2*k);q=q.map((x,i)=>x+(v[3][2][i]-x)*k)}}return{...S,vq:q,...(z>.45?{insert:g=>arrow(g,z-.45),itint:[1,1,1]}:{})}}
