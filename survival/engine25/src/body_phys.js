// ТЕЛО ПОД ДЕЙСТВИЕМ СИЛ (29.12): вместо «наклейка крутится и летит». Правило: у каждого полёта видна причина, замах, толчок, дуга с настоящим g, приземление с пружиной.
//  leap()  — прыжок/бросок тела: присед-замах → вытянулся на толчке → дуга → сгруппировался → ноги тянутся к полу → присел и выпрямился
//  hopper()— скачки на одной ноге по пути (в воздухе летит, на полу пружинит)
//  jelly() — гнёт и тянет готовую фигуру по осевой линии (хвост отстаёт от головы), без швов
//  suck()  — «чёрная дыра»: фигуру вытягивает в лапшу и закручивает в точку мира (k 0…1), обратно — k 1…0
import{face}from'./act.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,sm=x=>{x=cl(x);return x*x*(3-2*x)},PI=Math.PI,G=9.8;
export const ramp=(a,b,t)=>sm((t-a)/(b-a));
// затухающая пружина после удара в t0: 0 → качнулось → 0
export const ring=(t,t0,A=1,hz=2.4,d=6)=>t<t0?0:A*Math.exp(-(t-t0)*d)*Math.sin((t-t0)*2*PI*hz);
// бросок точки из a в b за [t0,t1] с g; до и после — концы
export const arc=(t,t0,t1,a,b,g=G)=>{const T=t1-t0,q=cl((t-t0)/T),s=q*T;return[mix(a[0],b[0],q),a[1]+((b[1]-a[1])/T+g*T/2)*s-g*s*s/2,mix(a[2],b[2],q)]};
// прыжок. {t0,t1 — отрыв и касание; a,b — [x,y,z]; ant — замах, land — гашение; hip — рост таза}. Возврат: p, hip, bow, bend, feet3, arm (0 внизу … 1 вверх), air
export const leap=(t,{t0,t1,a,b,ant=.26,land=.5,hip=1.72,deep=.55,g=G,tuck=1})=>{const p=arc(t,t0,t1,a,b,g),T=t1-t0,q=cl((t-t0)/T),air=t>t0&&t<t1;let h=hip,bow=0,bend=0,arm=0,feet=[[-.316,0,-.35,1,0,-.02],[.316,0,.35,1,0,.02]];
 if(t<=t0){const k=ramp(t0-ant,t0-.07,t),e=cl((t-t0+.07)/.07);const c=k*(1-e*e);h=hip-deep*c;bow=20*c;arm=-c;if(e>0){const r=22*e;feet=feet.map(f=>[f[0],.0+.18*e,f[2],1,r,f[5]])}bend=-.25*c}
 else if(air){const up=1-ramp(0,.35,q),dn=ramp(.55,1,q),tk=Math.sin(PI*cl((q-.12)/.76))*tuck;h=hip+.04*up;bow=mix(6,14,tk);arm=1-.5*dn;const y=.18*up+.55*tk+.04;feet=[[-.3,y,-.3,1,mix(38,-8,sm(q*1.4)),mix(-.45,.35,dn)+.15*tk],[.3,y*.8,.3,1,mix(30,-14,sm(q*1.4)),mix(-.25,.5,dn)+.25*tk]];bend=.22*up-.18*dn}
 else{const s=t-t1,k=Math.exp(-s*7.5)*Math.cos(s*9);h=hip-deep*1.1*(s<.08?Math.sin(s/.08*PI/2):1)*cl(k+.0,-.12,1);bow=16*cl(k,-.2,1);arm=.5*Math.exp(-s*6);bend=-.2*k*(s<.06?s/.06:1);const r=1-sm(s/.35);feet=[[-.316,0,-.35,1,0,mix(-.02,.3,r)],[.316,0,.35,1,0,mix(.02,.42,r)]]}
 return{p,hip:[0,h],bow,bend,feet3:feet,arm,air,done:t>t1+land}};
// вложить прыжок в позу (вызывать в mod)
export const wear=(p,j,o={})=>{p.hip=j.hip;p.bow=(p.bow||0)+j.bow;if(!o.legs)p.feet3=j.feet3;if(o.arms){const a=j.arm,U=a>0?mix(12,118,a):mix(12,-30,-a);p.L={fk:[U,14,0],fw:[a<0?-40*-a:0,20],hand:'open'};p.R={fk:[U*.92,16,0],fw:[a<0?-40*-a:0,20],hand:'open'}}};
// скачки на одной ноге: way — [[x,z],…]; t0; n скачков; P — период; s — какая нога в воздухе
export const hopper=(t,{t0,way,n,P=.44,s=1,hip=1.72,ph=0})=>{const D=[0];for(let i=1;i<way.length;i++)D.push(D[i-1]+Math.hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1]));const L=D[D.length-1],c=(t-t0)/P,i=cl(Math.floor(c),0,n-1),q=c<0?0:c>=n?1:c-i,A=.62,on=c>=0&&c<n;
 const f=q<1-A?0:(q-(1-A))/A,S=(on?(i+f)/n:c<0?0:1)*L;let j=1;while(j<way.length-1&&S>D[j])j++;const e=(S-D[j-1])/(D[j]-D[j-1]||1),x=mix(way[j-1][0],way[j][0],e),z=mix(way[j-1][1],way[j][1],e),Ta=A*P,y=on?G*Ta*Ta/2*f*(1-f):0,ct=on&&f==0?q/(1-A):null,gone=ramp(t0-.35,t0,t);
 // на полу: присел и толкнулся
 const sq=ct===null?0:Math.sin(PI*ct),st=on?(f>0?Math.sin(PI*f):0):0,h=hip-.03*gone-.3*sq*gone+.05*st,up=gone*(c<n?1:1-sm((c-n)*P/.3)),k=s>0?1:0;const foot=i=>i==k?[(i?1:-1)*.24,mix(0,.62+.14*st-.08*sq,up),i?.2:-.2,1,mix(0,46,up),mix(0,-.42,up)]:[(i?1:-1)*mix(.316,.1,up),0,i?.1:-.1,1,f>.0&&f<.35?26*(1-f/.35):0,0];
 return{x,z,y,hip:[(k?-1:1)*.12*up,h],feet3:[foot(0),foot(1)],bow:5*up+7*sq,lean:(k?-1:1)*4*up,arm:up*(.5+.5*Math.sin(2*PI*(q+.15))),dir:[way[j][0]-way[j-1][0],way[j][1]-way[j-1][1]],land:on&&ct!==null&&i>0?ct*(1-A)*P:9,on}};
// --- перерисовка готовой фигуры полосами вдоль осевой линии. line(s) → [x, y(вверх), ширина]; s — высота в «головах» от земли
let OC,OX;
export const jelly=(a,line,o={})=>{const d=a.draw,s0=-.6,s1=o.top||7.4,n=o.n||64;a.draw=(g,q)=>{const m=g.getTransform(),k=Math.hypot(m.a,m.b)||1,W=Math.ceil(9*k),H=Math.ceil((s1-s0)*k);OC??=document.createElement('canvas');OX??=OC.getContext('2d',{willReadFrequently:true});if(OC.width<W||OC.height<H){OC.width=Math.max(W,OC.width);OC.height=Math.max(H,OC.height)}OX.setTransform(1,0,0,1,0,0);OX.clearRect(0,0,OC.width,OC.height);OX.setTransform(k,0,0,k,W/2,s1*k);OX.lineJoin=OX.lineCap='round';d(OX,q);
  g.save();const h=(s1-s0)/n,ov=.35;let A=line(s0);for(let i=0;i<n;i++){const u=s0+i*h,B=line(u+h);let dx=B[0]-A[0],dy=B[1]-A[1];const L=Math.hypot(dx,dy)||1e-5;dx/=L;dy/=L;const w=(A[2]+B[2])/2,st=L/h;
   // ось полосы: вверх = (dx,-dy) на холсте, вправо = (dy,dx)
   g.setTransform(m);g.transform(dy*w,dx*w,-dx*st,dy*st,A[0],-A[1]);const y1=(s1-u-h)*k,hh=h*k*(1+ov);g.drawImage(OC,0,Math.max(0,y1-h*k*ov),W,hh,-4.5,-h*(1+ov),9,h*(1+ov));A=B}g.restore()};return a};
// изгиб: bend — радиан на всю высоту (плюс — макушка вправо по экрану), str — вытянуть (1.2) или сплющить (.8), rot — наклон целиком вокруг piv
export const bendA=(a,{bend=0,str=1,rot=0,piv=0})=>{if(Math.abs(bend)<.004&&Math.abs(str-1)<.004&&Math.abs(rot)<.004)return a;const N=40,H=5.6,P=[[0,0]];for(let i=1;i<=N;i++){const s=i/N*H,th=bend*(s-piv)/H;P.push([P[i-1][0]+Math.sin(th)*H/N,P[i-1][1]+Math.cos(th)*H/N*str])}
 const at=s=>{const q=s/H*N;if(q<=0){const th=-bend*piv/H;return[Math.sin(th)*s,Math.cos(th)*s*str]}if(q>=N){const th=bend*(H-piv)/H,e=s-H;return[P[N][0]+Math.sin(th)*e,P[N][1]+Math.cos(th)*e*str]}const i=q|0,f=q-i;return[mix(P[i][0],P[i+1][0],f),mix(P[i][1],P[i+1][1],f)]},p0=at(piv),c=Math.cos(rot),s_=Math.sin(rot),w=1/Math.sqrt(str);
 return jelly(a,s=>{const p=at(s),x=p[0]-p0[0],y=p[1]-p0[1];return[x*c+y*s_,p0[1]+y*c-x*s_,w]})};
// воронка: W — точка мира, k — 0 целый … 1 исчез; spin — обороты; near — какой конец втягивает первым (1 голова, 0 ноги)
export const suck=(a,W,k,{spin=.8,near=1}={})=>{if(k<=0)return a;const c=face(),th=Math.atan2(c.p[0]-a.x,c.p[2]-a.z),X=((W[0]-a.x)*Math.cos(th)-(W[2]-a.z)*Math.sin(th))/a.u,Y=(W[1]-(a.y||0))/a.u,H=5.6;a.noShadow=k>.3;
 return jelly(a,s=>{const e=near?1-cl(s/H):cl(s/H),q=cl(k*1.75-e*.75),z=q*q*(3-2*q),dx=0-X,dy=s-Y,r=Math.hypot(dx,dy),an=Math.atan2(dy,dx)+spin*2*PI*z*z,R=r*(1-z);return[X+Math.cos(an)*R,Y+Math.sin(an)*R,Math.max(.015,(1-z)**1.25)]},{n:90})};
