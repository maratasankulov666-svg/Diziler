// КАМЕРА КАК АКТЁР. cine(ключи,{hand, breath, kick, roll,…}) поверх cam: рука оператора по эмоции (0 штатив, .3 спокойно, 1 тревога, 2 паника), дыхание, удар с отскоком.
import{cam,K,nz,T}from'./act.js';import{swing}from'./phys.js';
export const cine=(ks,o={})=>{const C=cam(ks,{...o,k:0}),t=T(),h=o.hand??.25,D=Math.hypot(C.p[0]-C.l[0],C.p[1]-C.l[1],C.p[2]-C.l[2]);
 const w=(s,f)=>nz(t*f,s)*.65+nz(t*f*2.7,s+40)*.25+nz(t*f*6.3,s+80)*.1,q=h*D*.011,f=.45+h*.55;C.l[0]+=w(1,f)*q;C.l[1]+=w(2,f)*q*.8;C.p[0]+=w(3,f*.8)*q*.6;C.p[1]+=w(4,f*.8)*q*.5+(o.breath?Math.sin(t*2.1)*.006*o.breath:0);C.roll=(C.roll||0)+w(5,f*.7)*h*.012;
 // удар: [[момент(сек плана), сила, по x, по y]] — смещение и пружина, а не дрожь
 for(const[l,at,a,x=0,y=1]of o.kick||[]){const s=swing(l,at,a,3.1,5.5);C.l[0]+=x*s;C.l[1]+=y*s;C.roll+=s*.12*(x||.5)}return C};
// наезд с компенсацией зумом: размер цели W (м) держится, фон «уезжает». target, направление взгляда dir (нормаль от цели к камере)
export const vertigo=(k,target,dir,d0,d1,W)=>{const d=d0+(d1-d0)*k,n=Math.hypot(...dir);return[target[0]+dir[0]/n*d,target[1]+dir[1]/n*d,target[2]+dir[2]/n*d,...target,Math.atan(W/2/d)*2*180/Math.PI]};

// ПОЛЁТ одним дублем. Ключ: [сек, px,py,pz, lx,ly,lz, fov, крен°]. Кривая без перелётов (PCHIP), сверху сглаживание по времени sm: нет изломов ни в скорости, ни в повороте.
const slope=(T,V)=>{const n=T.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((V[i+1]-V[i])/(T[i+1]-T[i]));for(let i=0;i<n;i++){if(!i||i==n-1){m.push(0);continue}const a=d[i-1],b=d[i];if(a*b<=0){m.push(0);continue}const h0=T[i]-T[i-1],h1=T[i+1]-T[i],w1=2*h1+h0,w2=h1+2*h0;m.push((w1+w2)/(w1/a+w2/b))}return m};
const memo=new WeakMap();
export const path3=(ks,t)=>{const T=ks.map(k=>k[0]),n=ks.length,N=9;let M=memo.get(ks);if(!M){M=[];for(let j=1;j<N;j++)M.push(slope(T,ks.map(k=>k[j]??0)));memo.set(ks,M)}if(t<=T[0])return ks[0].slice(1,N).concat(ks[0].length<N?[0]:[]);if(t>=T[n-1])return Array.from({length:N-1},(_,j)=>ks[n-1][j+1]??0);let i=0;while(t>=T[i+1])i++;const h=T[i+1]-T[i],s=(t-T[i])/h,s2=s*s,s3=s2*s;return Array.from({length:N-1},(_,j)=>{const a=ks[i][j+1]??0,b=ks[i+1][j+1]??0,m=M[j];return a*(2*s3-3*s2+1)+h*m[i]*(s3-2*s2+s)+b*(3*s2-2*s3)+h*m[i+1]*(s3-s2)})};
export const fly=(ks,o={})=>{const l=o.t??cam.L(),t=T(),sm=o.sm??.14,v=Array(8).fill(0);let w=0;for(let i=-6;i<=6;i++){const g=Math.exp(-(i*i)/8),q=path3(ks,l+i*sm/3);w+=g;for(let j=0;j<8;j++)v[j]+=g*q[j]}for(let j=0;j<8;j++)v[j]/=w;
 const C=cam([[0,v.slice(0,7)]],{blur:o.blur??5,k:0}),h=o.hand??.1,D=Math.hypot(v[0]-v[3],v[1]-v[4],v[2]-v[5]),n=s=>nz(t*.42,s)*h*D*.01;C.p[0]+=n(3);C.p[1]+=n(4);C.l[0]+=n(1);C.l[1]+=n(2);C.roll=v[7]*Math.PI/180;C.foc=o.foc??D;C.auto=1;
 for(const[at,a]of o.kick||[]){const s=swing(l,at,a,2.3,5);C.l[1]+=s;C.p[1]+=s*.35}return C};
