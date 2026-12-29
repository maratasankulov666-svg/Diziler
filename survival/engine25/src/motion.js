// ЖИВОЕ ДВИЖЕНИЕ: любой план проходит через этот слой. Поза плана — это «намерение», а тело догоняет его пружинами:
// таз → корпус → плечо → предплечье → кисть (каждое звено с опозданием и лёгким перелётом), голова поворачивается с морганием, стоящие переносят вес.
// Слой без памяти: поза восстанавливается из истории плана (t, t−0.04, …), поэтому кадры можно считать в любом порядке.
import{cl,mix,nz}from'./util.js';import{RIG}from'./body.js';
// с №8 Гоши: 50 к/с — шаг истории вдвое мельче, любой поворот плавный (раньше >100° щёлкал за кадр), руки держат точку мира во время поворота
const HI=/ep=gs(8|9|\d\d)/.test(globalThis.location?.search||''),N=HI?24:12,DT=HI?.02:.04,CUT=HI?1e9:100,D=Math.PI/180;
// v[0] сейчас … v[n] давно; w — жёсткость, z — затухание (<1 — перелёт)
function sp(v,w,z){const n=v.length-1;let x=v[n],s=n>0?(v[n-1]-v[n])/DT:0;for(let k=n;k>0;k--)for(let j=1;j<=4;j++){const g=mix(v[k],v[k-1],j/4);s+=(w*w*(g-x)-2*z*w*s)*DT/4;x+=s*DT/4}return[x,s]}
const ser=(H,f,d=0)=>H.map(q=>{const v=f(q);return v===undefined||v===null||Number.isNaN(v)?d:v});
const typ=a=>a.grip?'grip':!a||(!a.to&&!a.fk)?'fk':a.to?'to':'fk',REST=[13,-17,0,1,1],grip=a=>a.front||a.raw||['hold','fist','pinch'].includes(a.hand);
const key=(a,c)=>{const k=a.key||a.kind+'|'+(a.pose?.look??'');c[k]=(c[k]||0)+1;return k+c[k]};
export const hash=s=>{let h=7;for(const c of String(s))h=h*31+c.charCodeAt(0)|0;return Math.abs(h%997)/97};
const blinkA=(t,id)=>{const P=2.7+id%1.3,q=((t+id*1.7)%P+P)%P;return q<.2?1-Math.abs(q-.1)/.1:0};
function arm(H,s,t,id,out){const A=H.map(p=>p[s]||{}),a=A[0],ty=typ(a);let n=1;while(n<A.length&&typ(A[n])==ty)n++;const S=A.slice(0,n),r={...a};
 if(a.grip){}/* рука — ребёнок предмета: без задержки */else if(ty=='fk'){const g=i=>ser(S,q=>(q.fk||REST)[i],REST[i]),u=sp(g(0),25,.72),e=sp(g(1),19,.58),w=sp(g(2),15,.5),c=x=>x;r.fk=[u[0]+nz(t*.6,id+(s=='L'?1:2))*1.6,e[0]+nz(t*.55,id+(s=='L'?3:4))*2,w[0]-cl((u[1]+e[1])*.03,-32,32),sp(g(3),25,.9)[0],sp(g(4),25,.9)[0]]}
 else if(!grip(a)){const x=sp(ser(S,q=>q.to[0]),20,.68),y=sp(ser(S,q=>q.to[1]),20,.68);r.to=[x[0],y[0]]}
 if(n<A.length&&n*DT<.26&&!a.cut){const k=n*DT/.26;r.mix={a:A[n],k:1-k*k*(3-2*k)}}
 out[s]=r}
export function live(f,l,d,t){const now=f(l,d,t);if(!now.actors||now.dead)return now;const hs=[now];for(let k=1;k<=N;k++){const q=Math.max(0,l-k*DT);hs.push(f(q,d,t-(l-q)));if(q==0&&k>1)break}
 const maps=hs.map(s=>{const c={},m={};s.actors.forEach(a=>{if(a.pose)m[key(a,c)]=a});return m}),C={};
 now.actors.forEach(a=>{if(!a.pose||a.pose.still)return;const k=key(a,C),h=[];for(const m of maps){if(!m[k])break;h.push(m[k])}const id=hash(k),p=a.pose,H=h.map(q=>q.pose),F=p.f||{},o={...p,f:{...F}},ang=(g,w,z,df=0)=>{const v=ser(H,g,df).slice();if(p.yaw3!==undefined)for(let i=1;i<v.length;i++){while(v[i]-v[i-1]>200)v[i]-=360;while(v[i]-v[i-1]<-200)v[i]+=360}let n=1;while(n<v.length&&Math.abs(v[n]-v[n-1])<CUT)n++;return sp(v.slice(0,n),w,z)};
  if(a.bear){const y=ang(q=>q.f?.yaw??q.yaw,15,.85),pt=ang(q=>q.f?.pitch,16,.7),tl=ang(q=>q.f?.tilt,15,.6),by=ang(q=>q.yaw,12,.95);o.yaw=by[0];o.f.yaw=y[0]+nz(t*.4,id)*2.2;o.f.pitch=pt[0]+nz(t*.45,id+1)*1.5;o.f.tilt=tl[0]+nz(t*.3,id+2)*1.6-cl(y[1]*.012,-5,5);
   const vx=ser(h,q=>q.x),ax=vx.length>3?(vx[0]-2*vx[1]+vx[2])/DT/DT:0;o.sw=(p.sw||0)+cl(-y[1]*.0016-pt[1]*.0006-ax*.004,-.5,.5);
   const g=p.legs?.u;if(g!==undefined){const q=g*Math.PI*2/1.5,z=(v,b)=>(v||[0,0,0]).map((c,i)=>c+b[i]);o.dh=z(p.dh,[.05*Math.sin(q/1),.055*Math.cos(q*2),0]);o.dc=z(p.dc,[-.05*Math.sin(q),.06*Math.cos(q*2+1.9),0]);o.dn=z(p.dn,[-.03*Math.sin(q-.4),.1*Math.cos(q*2+1.2),.05*Math.sin(q*2+.6)])}
   if(F.blink===undefined&&!F.rage&&!F.happy)o.f.blink=Math.max(blinkA(t,id),cl(Math.abs(y[1])/260-.5));a.pose=o;return}
  const y=ang(q=>q.f?.yaw,19,.8),pt=ang(q=>q.f?.pitch,20,.7),tl=ang(q=>q.f?.tilt,16,.6),ln=ang(q=>q.lean,18,.68),tu=ang(q=>q.turn,13,.88),wk=p.feet?.g!==undefined,I=wk?.35:1;
  if(p.yaw3!==undefined){const y3=ang(q=>q.yaw3,13,.9);o.yaw3=y3[0];if(HI){const fix=(q,yw)=>{const r=(yw-o.yaw3)*D,c=Math.cos(r),z=Math.sin(r),n=q.wg?'grip':'to',v=q[n];if(!Array.isArray(v)||v.length<3||Math.abs(r)<1e-4)return q;return{...q,[n]:[v[0]*c+v[2]*z,v[1],-v[0]*z+v[2]*c]}};H.forEach((h_,i)=>{const e={...h_};for(const s of['L','R'])if(e[s]&&(e[s].wt||e[s].wg))e[s]=fix(e[s],h_.yaw3);H[i]=e})}}o.lean=ln[0]+nz(t*.42,id+2)*.9*I;o.turn=tu[0];o.f.yaw=y[0]+nz(t*.4,id+4)*2*I;o.f.pitch=pt[0]+nz(t*.5,id+5)*1.4*I;o.f.tilt=tl[0]+nz(t*.33,id+6)*1.7*I-cl(ln[1]*.035,-7,7);
  const R=RIG[p.who||'hero'],h0=p.hip||[0,R.hip];if(!wk&&!p.feetAir){const v=ser(H,q=>(q.hip||[0,R.hip])[0]),w=ser(H,q=>(q.hip||[0,R.hip])[1],R.hip);o.hip=[sp(v,20,.75)[0]+nz(t*.36,id+7)*.055,sp(w,21,.62)[0]-.012-.012*Math.sin(t*2.1+id)]}
  o.hx=(p.hx||0)-cl(ln[1]*.0011,-.12,.12);
  if(F.blink===undefined&&!F.happy)o.f.blink=Math.max(blinkA(t,id),cl(Math.abs(y[1])/300-.45));
  arm(H,'L',t,id,o);arm(H,'R',t,id,o);a.pose=o});return now}
// ШАГ. u — пройдено (в радиусах головы), знак = сторона. Стопа: пятка касается → перекат → толчок носком → перенос. Опорная стопа не скользит.
export function gait(u,L=1.1,h=.34,o={}){const k=u<0?-1:1,s=o.side??1,DU=.56,a=DU*L,U=Math.abs(u),f=(z,i)=>{const c=((U/(2*L)+z)%1+1)%1;let x,y=0,r=0;
  if(c<DU){x=a*(1-2*c/DU);r=c<.09?-17*(1-c/.09):c>DU*.68?34*((c-DU*.68)/(DU*.32))**1.6:0}else{const q=(c-DU)/(1-DU),e=q*q*(3-2*q);x=-a+2*a*mix(q,e,.6);y=h*Math.sin(Math.PI*Math.pow(q,.8))*(1-.25*q);r=mix(34,-17,cl(q*1.25))}
  y+=r>0?Math.sin(r*D)*.55:-Math.sin(r*D)*.25;const w=(1-s)*(i?.42:-.42);return[k*x*s+w,y,mix(i?.3:-.3,k,cl(s*1.5)),k,r*k*s]};const F=[f(0,0),f(.5,1)];F.g=u;return F}
// таз в ходьбе: ниже в двойной опоре, выше над опорной ногой
export const hipW=(who,u,L=1)=>[.03*Math.sin(Math.PI*u/L),RIG[who].hip-.035+.055*Math.cos(2*Math.PI*(u/L)+Math.PI)*(who=='hero'?.7:1)];
export const armS=(q,k=1)=>({dir:1,hand:'relax',fk:[3+25*k*Math.cos(q),20+17*k*Math.cos(q-.55),6*Math.cos(q-1.1)]});
