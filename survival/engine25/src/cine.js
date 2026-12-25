// КАМЕРА КАК АКТЁР. cine(ключи,{hand, breath, kick, roll,…}) поверх cam: рука оператора по эмоции (0 штатив, .3 спокойно, 1 тревога, 2 паника), дыхание, удар с отскоком.
import{cam,K,nz,T}from'./act.js';import{swing}from'./phys.js';
export const cine=(ks,o={})=>{const C=cam(ks,{...o,k:0}),t=T(),h=o.hand??.25,D=Math.hypot(C.p[0]-C.l[0],C.p[1]-C.l[1],C.p[2]-C.l[2]);
 const w=(s,f)=>nz(t*f,s)*.65+nz(t*f*2.7,s+40)*.25+nz(t*f*6.3,s+80)*.1,q=h*D*.011,f=.45+h*.55;C.l[0]+=w(1,f)*q;C.l[1]+=w(2,f)*q*.8;C.p[0]+=w(3,f*.8)*q*.6;C.p[1]+=w(4,f*.8)*q*.5+(o.breath?Math.sin(t*2.1)*.006*o.breath:0);C.roll=(C.roll||0)+w(5,f*.7)*h*.012;
 // удар: [[момент(сек плана), сила, по x, по y]] — смещение и пружина, а не дрожь
 for(const[l,at,a,x=0,y=1]of o.kick||[]){const s=swing(l,at,a,3.1,5.5);C.l[0]+=x*s;C.l[1]+=y*s;C.roll+=s*.12*(x||.5)}return C};
// наезд с компенсацией зумом: размер цели W (м) держится, фон «уезжает». target, направление взгляда dir (нормаль от цели к камере)
export const vertigo=(k,target,dir,d0,d1,W)=>{const d=d0+(d1-d0)*k,n=Math.hypot(...dir);return[target[0]+dir[0]/n*d,target[1]+dir[1]/n*d,target[2]+dir[2]/n*d,...target,Math.atan(W/2/d)*2*180/Math.PI]};
