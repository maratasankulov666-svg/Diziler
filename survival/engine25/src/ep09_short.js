// тизер-шортс 9:16: отрезки готовых сцен, снятые заново вертикальной камерой. SEG: [часть, от, до]; V: кадрировка планов [ширина (доля исходной), сдвиг x, сдвиг y] по времени исходной части
import*as M from'./ep09_m2.js';import*as P3 from'./ep09_p3.js';import*as P4 from'./ep09_p4.js';
const EP={m2:M,p3:P3,p4:P4};
export const SEG=[['m2',0,6.88],['m2',25.16,35.84],['p3',45.12,49.64],['p3',69.68,75.6],['p4',56.12,59.2],['p4',100,102.56],['p4',227.96,233.28],['p4',236.8,239.32],['m2',35.88,37.56,.4]];
export const V={
m2:[[0,3.05,[.6,.06,0],[1.75,2.35,[.72,-.13,0]]],[25.15,27.25,[.78,.0,0]],[27.25,28.05,[.66,-.06,0]],[28.05,31,[.6,.1,0]],[31,35.85,[.68,.06,0]],[35.85,39,[.62,.02,-.15]]],
p3:[[45.1,46.45,[.68,.06,0]],[48.1,49.7,[.72,-.02,0]],[69.6,71.35,[.52,.02,0]],[71.35,75.7,[.56,0,.1]]],
p4:[[56,59.3,[.56,-.42,.05]],[99,102.6,[.5,0,0]],[227.9,230,[.62,-.38,.22]],[230,232.1,[.62,-.3,.1]],[236,239.4,[.62,-.2,0]]]};
export const DUR=SEG.reduce((a,s)=>a+(s[2]-s[1])/(s[3]||1),0);
export function src(t){for(const s of SEG){const k=s[3]||1,d=(s[2]-s[1])/k;if(t<d-1e-6)return[s[0],s[1]+t*k,s[3]?t:-1];t-=d}const s=SEG[SEG.length-1];return[s[0],s[2]-.04]}
export function shotAt(t){const[e,u,z]=src(t),S=EP[e].shotAt(u);let q=[.6,0,0];for(const v of V[e])if(u>=v[0]-.001&&u<v[1]){q=v[2];if(v[3]){let k=Math.max(0,Math.min(1,(u-v[3][0])/(v[3][1]-v[3][0])));k=k*k*(3-2*k);q=q.map((x,i)=>x+(v[3][2][i]-x)*k)}}return{...S,vq:q,...(z>.45?{insert:g=>arrow(g,z-.45),itint:[1,1,1]}:{})}}

// стрелка вниз-влево, к ссылке «Похожее видео»
export function arrow(g,z){const k=Math.min(1,z/.22),b=1+.35*Math.sin(Math.PI*k)*(1-k),y=1190+34*Math.abs(Math.sin(z*5.2));g.save();g.translate(300,y);g.scale(k*b,k*b);
 const P=()=>{g.beginPath();g.moveTo(-62,-230);g.lineTo(62,-230);g.lineTo(62,0);g.lineTo(150,0);g.lineTo(0,175);g.lineTo(-150,0);g.lineTo(-62,0);g.closePath()};
 P();g.lineWidth=62;g.strokeStyle='#fff';g.stroke();P();g.lineWidth=36;g.strokeStyle='#1b1030';g.stroke();P();const q=g.createLinearGradient(0,-230,0,175);q.addColorStop(0,'#ffe93b');q.addColorStop(1,'#ffb400');g.fillStyle=q;g.fill();g.save();P();g.clip();g.fillStyle='rgba(226,32,44,.95)';g.fillRect(34,-240,40,245);g.restore();g.restore()}
