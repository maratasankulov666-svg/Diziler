// тизер-шортс 9:16 эп.13 «SSS» (ep=sh13): отрезки готовых сцен вертикальной камерой, формат как в ep12_short.js
import*as x1 from'./ep13_x1.js';import*as x3 from'./ep13_x3.js';import*as x4 from'./ep13_x4.js';import*as x6 from'./ep13_x6.js';import{arrow}from'./ep09_short.js';
const EP={x1,x3,x4,x6};
export const SEG=[['x1',0,8.9],['x1',9.74,20.2],['x3',13.08,24.28],['x4',3.2,10.8],['x6',124.06,130.9],['x6',163.34,169.5],['x6',169.5,170.05,.1]];
export const V={x1:[[2.25,6.2,[.68,.1,0]]],x3:[],x4:[[0,5.01,[.4,0,0]],[6.4,11,[.62,.04,0]]],x6:[]};
export const DUR=SEG.reduce((a,s)=>a+(s[2]-s[1])/(s[3]||1),0);
export function src(t){for(const s of SEG){const k=s[3]||1,d=(s[2]-s[1])/k;if(t<d-1e-6)return[s[0],s[1]+t*k,s[3]?t:-1,s[1]];t-=d}const s=SEG[SEG.length-1];return[s[0],s[2]-.02]}
export function shotAt(t){const[e,u,z,n]=src(t),S=EP[e].shotAt(u);let q=[.6,0,0];for(const v of V[e])if(u>=v[0]-.001&&u<v[1]){q=v[2];if(v[3]){let k=Math.max(0,Math.min(1,(u-v[3][0])/(v[3][1]-v[3][0])));k=k*k*(3-2*k);q=q.map((x,i)=>x+(v[3][2][i]-x)*k)}}
 return{...S,take:S.take&&n+S.take,vq:q,...(z>.45?{insert:g=>{S.insert?.(g);arrow(g,z-.45)},itint:[1,1,1]}:{})}}
