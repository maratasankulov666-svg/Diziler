export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
// РОТ ВНУТРИ ЛИЦА (с №8 Гоши): рот с губами и зубами целиком лежит в круге головы. x,y — точка рта, z — насколько смотрит на зрителя (1 анфас, 0 край).
// Возврат [x, y, ширина, масштаб]: ширина падает к профилю, центр отъезжает от края внутрь, высота не больше ~0.55 радиуса головы.
export const HIM=/ep=gs(8|9|\d\d)/.test(globalThis.location?.search||'');
export const mouthIn=(x,y,z,M,o,ms=1,R=.87)=>{const sx=Math.min(1,Math.max(.5,z*1.25)),k=M=='scream'?.35+.65*o:0,B=M=='scream'?[.27*k,.12,.34*k]:o>.12?[.12,-.01+.12*o,.07+.12*o]:M=='big'?[.2,.06,.13]:[.2,.02,.07];let s=Math.min(ms,1.1,.55/(2*B[2]));
 const far=()=>{let m=0;for(let i=0;i<20;i++){const a=i*.314;m=Math.max(m,Math.hypot(x+Math.cos(a)*(B[0]*sx*s+.02),y+(B[1]+Math.sin(a)*B[2])*s))}return m};for(let i=0;i<80&&far()>R;i++){if(Math.abs(x)>.36)x*=.985;else s*=.985}return[x,y,sx*s,s]};
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const E={io:x=>x*x*(3-2*x),out:x=>1-(1-x)**3,in:x=>x*x*x,lin:x=>x,back:x=>{const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2}};
// ключи: [[время, значение, тип подхода]]
export function K(t,k){if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=E[k[i][2]||'io']((t-k[i-1][0])/(k[i][0]-k[i-1][0])),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?a.map((v,j)=>mix(v,b[j],u)):mix(a,b,u)}return k[k.length-1][1]}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
export function vn(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)}
export const fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+7.1;y=y*2.03+3.7;a*=.5}return s};
export const nz=(t,s=0)=>(vn(t,s*17.3+.5)-.5)*2;
