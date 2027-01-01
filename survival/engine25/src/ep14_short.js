// тизер-шортс 9:16 эп.14 «Ты и бабушка оба SSS» (ep=sh14): отрезки сцен вертикальной камерой
import*as y1 from'./ep14_y1.js';import*as y2 from'./ep14_y2.js';import*as y6 from'./ep14_y6.js';import{arrow}from'./ep09_short.js';
const EP={y1,y2,y6};
export const SEG=[['y1',0,18.72],['y1',28.0,36.95],['y2',42.95,49.8],['y6',13.45,17.9],['y6',19.0,23.3],['y6',52.4,57.9],['y6',57.9,58.45,.1]];
export const V={y1:[[4.0,6.31,[.74,-.02,0]],[10.58,11.75,[.62,.05,0]],[11.75,12.1,[.8,0,0]]],y2:[[42.9,46.85,[.72,-.14,0]],[46.85,48.63,[.62,.1,0]],[48.63,50,[.68,-.12,0]]],y6:[[18.9,20.9,[1.0,0,0],[19.3,19.75,[.72,0,0]]]]};
export const DUR=SEG.reduce((a,s)=>a+(s[2]-s[1])/(s[3]||1),0);
export function src(t){for(const s of SEG){const k=s[3]||1,d=(s[2]-s[1])/k;if(t<d-1e-6)return[s[0],s[1]+t*k,s[3]?t:-1,s[1]];t-=d}const s=SEG[SEG.length-1];return[s[0],s[2]-.02]}
export function shotAt(t){const[e,u,z,n]=src(t),S=EP[e].shotAt(u);let q=[.6,0,0];for(const v of V[e])if(u>=v[0]-.001&&u<v[1]){q=v[2];if(v[3]){let k=Math.max(0,Math.min(1,(u-v[3][0])/(v[3][1]-v[3][0])));k=k*k*(3-2*k);q=q.map((x,i)=>x+(v[3][2][i]-x)*k)}}
 return{...S,take:S.take&&n+S.take,vq:q,...(z>.45?{insert:g=>{S.insert?.(g);arrow(g,z-.45)},itint:[1,1,1]}:{})}}
