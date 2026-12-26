// тизер-шортс 9:16 эп.12 «000 / Город чисел» (ep=sh12): отрезки готовых сцен вертикальной камерой, формат как в ep11_short.js
import*as w1 from'./ep12_w1.js';import*as w2 from'./ep12_w2.js';import*as w4 from'./ep12_w4.js';import*as w8 from'./ep12_w8.js';import{arrow}from'./ep09_short.js';
const EP={w1,w2,w4,w8};
export const SEG=[['w1',0,2.8],['w1',11.6,15.4],['w1',58.16,63.8],['w1',65.28,69.0],['w2',82.04,94.4],['w4',86.84,94.2],['w8',27.36,31.4],['w1',15.84,26.84],['w1',26.84,27.48,.15]];
export const V={w1:[[11.5,13.7,[.6,0,0]],[60.43,61.58,[.82,.03,0]],[65.2,69.3,[.62,.12,0]],[15.8,18.75,[.66,-.05,0]],[18.75,21.9,[.62,.06,0]],[21.9,23.51,[.66,-.07,0]],[23.51,25.46,[.66,.1,0],[23.5,25.4,[.66,.17,0]]],[25.46,28,[.7,.14,0],[25.5,27.5,[.76,.33,0]]]],w2:[[0,199,[.64,.03,0]]],w4:[[0,199,[.6,0,0]]],w8:[[27.3,29.33,[.7,.07,0]],[29.33,36,[.62,.03,0]]]};
export const DUR=SEG.reduce((a,s)=>a+(s[2]-s[1])/(s[3]||1),0);
export function src(t){for(const s of SEG){const k=s[3]||1,d=(s[2]-s[1])/k;if(t<d-1e-6)return[s[0],s[1]+t*k,s[3]?t:-1,s[1]];t-=d}const s=SEG[SEG.length-1];return[s[0],s[2]-.02]}
export function shotAt(t){const[e,u,z,n]=src(t),S=EP[e].shotAt(u);let q=[.6,0,0];for(const v of V[e])if(u>=v[0]-.001&&u<v[1]){q=v[2];if(v[3]){let k=Math.max(0,Math.min(1,(u-v[3][0])/(v[3][1]-v[3][0])));k=k*k*(3-2*k);q=q.map((x,i)=>x+(v[3][2][i]-x)*k)}}
 return{...S,take:S.take&&n+S.take,vq:q,...(z>.45?{insert:g=>{S.insert?.(g);arrow(g,z-.45)},itint:[1,1,1]}:{})}}
