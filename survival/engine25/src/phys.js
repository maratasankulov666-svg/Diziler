// ФИЗИКА (25.12). Всё считается заново от начала плана с шагом 1/120 с → один и тот же кадр одинаков в любом процессе рендера.
// Единицы — метры мира, секунды. G отрицательно = падает вверх.
import{nz}from'./util.js';
const DT=1/120;
// твёрдое тело: бросок, отскок, качение, покой. p:[x,y], v:[vx,vy], r — полуразмер, floor/ceil/x0/x1 — стены. Возврат {x,y,a,hits:[[t,сила]],rest}
export function body(l,{p,v=[0,0],g=9.8,floor=0,ceil=1e9,x0=-1e9,x1=1e9,r=.05,e=.42,fr=.62,w=0,a=0,t0=0,flat=0,drag=.05}){
 let[x,y]=p,[vx,vy]=v,A=a,W=w,hits=[],rest=0;for(let t=t0;t<l;t+=DT){if(rest)break;vy-=g*DT;vx*=1-drag*DT;vy*=1-drag*DT;x+=vx*DT;y+=vy*DT;A+=W*DT;
  const lo=floor+r,hi=ceil-r;let h=0;if(y<lo&&g>0||y<lo&&vy<0){y=lo;h=Math.abs(vy);vy=h*e}else if(y>hi){y=hi;h=Math.abs(vy);vy=-h*e}
  if(h){if(h>.35){hits.push([t,h]);vx*=fr;W=-vx/r*.35+nz(t*31,2)*h*1.6*(flat?.6:1)}else{vy=0;y=g>0?lo:hi;vx*=.9;W*=.8;if(flat){const q=Math.round(A/Math.PI)*Math.PI;A+=(q-A)*.12}if(Math.abs(vx)<.04&&(!flat||Math.abs(Math.sin(A))<.02))rest=1}}
  if(x<x0+r){x=x0+r;vx=Math.abs(vx)*e}if(x>x1-r){x=x1-r;vx=-Math.abs(vx)*e}}
 return{x,y,a:A,hits,rest}}
// моменты ударов — для звука и тряски камеры
export const hitsOf=o=>body(o.T||4,o).hits;
// следование с инерцией: пружина за целью f(t). hz — частота, z — затухание (<1 — перелёт и покачивание)
export function spring(l,f,{hz=2.2,z=.45,from=-.4}={}){let y=f(from),v=y.map?y.map(()=>0):0;const w=2*Math.PI*hz,A=Array.isArray(y);for(let t=from;t<l;t+=DT){const q=f(t);if(A)for(let i=0;i<y.length;i++){v[i]+=(w*w*(q[i]-y[i])-2*z*w*v[i])*DT;y[i]+=v[i]*DT}else{v+=(w*w*(q-y)-2*z*w*v)*DT;y+=v*DT}}return y}
// маятник после толчка в момент t0
export const swing=(l,t0,A=.3,hz=.9,d=1.1)=>l<t0?0:A*Math.sin((l-t0)*2*Math.PI*hz)*Math.exp(-(l-t0)*d);
// удар: сжатие и пружинистый возврат (1 = обычный размер)
export const squash=(l,t0,A=.3)=>l<t0?0:A*Math.exp(-(l-t0)*11)*Math.cos((l-t0)*30);
// верёвка: концы A(t), B(t) (B можно не давать — висит), длина L, n звеньев. Возврат — точки [x,y]; tight 0…1 — натяжение
export function vrope(l,A,B,L,{n=14,g=9.8,from=-.6,damp=.994,wind=0}={}){const a=A(from),b=B?B(from):[a[0],a[1]-L],s=L/n,P=[],O=[];for(let i=0;i<=n;i++){const k=i/n;P.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-(g>0?1:-1)*.1*Math.sin(Math.PI*k)]);O.push([...P[i]])}
 for(let t=from;t<l;t+=DT){for(let i=0;i<=n;i++){const p=P[i],o=O[i],vx=(p[0]-o[0])*damp,vy=(p[1]-o[1])*damp;o[0]=p[0];o[1]=p[1];p[0]+=vx+wind*nz(t*2+i*.2,3)*DT*DT*8;p[1]+=vy-g*DT*DT}
  const e0=A(t),e1=B&&B(t);for(let k=0;k<18;k++){P[0]=[...e0];if(e1)P[n]=[...e1];for(let i=0;i<n;i++){const p=P[i],q=P[i+1],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1e-6,m=(d-s)/d*.5;if(d<s*.98)continue;p[0]+=dx*m;p[1]+=dy*m;q[0]-=dx*m;q[1]-=dy*m}}P[0]=[...e0];if(e1)P[n]=[...e1]}
 P.tight=B?Math.min(1,Math.hypot(P[n][0]-P[0][0],P[n][1]-P[0][1])/L):0;return P}
