// общий тизер-шортс 9:16: short(EP,SEG,V) → shotAt/DUR. SEG: [часть, от, до, замедление(последний кусок со стрелкой)]; V: кадрировка [от, до, [масштаб, dx, dy], [от2, до2, [..]]]
import{arrow}from'./ep09_short.js';
export const short=(EP,SEG,V)=>{const DUR=SEG.reduce((a,s)=>a+(s[2]-s[1])/(s[3]||1),0);
const src=t=>{for(const s of SEG){const k=s[3]||1,d=(s[2]-s[1])/k;if(t<d-1e-6)return[s[0],s[1]+t*k,s[3]?t:-1,s[1]];t-=d}const s=SEG[SEG.length-1];return[s[0],s[2]-.02]};
const shotAt=t=>{const[e,u,z,n]=src(t),S=EP[e].shotAt(u);let q=[.6,0,0];for(const v of V[e]||[])if(u>=v[0]-.001&&u<v[1]){q=v[2];if(v[3]){let k=Math.max(0,Math.min(1,(u-v[3][0])/(v[3][1]-v[3][0])));k=k*k*(3-2*k);q=q.map((x,i)=>x+(v[3][2][i]-x)*k)}}
 return{...S,take:S.take&&n+S.take,vq:q,...(z>.45?{insert:g=>{S.insert?.(g);arrow(g,z-.45)},itint:[1,1,1]}:{})}};const SHOTS=[];for(let a=0;a<DUR;a+=.5)SHOTS.push({a,b:Math.min(DUR,a+.5)});return{DUR,src,shotAt,SEG,SHOTS}};
