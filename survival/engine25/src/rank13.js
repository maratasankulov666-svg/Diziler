// РАНГИ эпизода 13 (F E D C B A S SSS). Каждый ранг — свой материал и своё поведение: видно без чтения буквы.
// F мятый картон, висит криво, мигает, над ним муха · E олово · D ржавое железо · C медь · B синяя сталь · A изумруд со светом · S литое золото, светится · SSS горит чёрным огнём
import{EXT,CAP,spr,star,num,wear}from'./num12.js';import{nz,cl,mix}from'./util.js';
const PI=Math.PI,O='#2a1038';
const T={F:{c:['#efe2c4','#bfae8e'],side:'#7a6a52',ex:.05,dirt:1,rot:-.17},E:{c:['#dcdae0','#94929f'],side:'#63616f',ex:.06,rot:-.05},D:{c:['#e0a884','#a05a3c'],side:'#643220',ex:.08,dirt:1},C:{c:['#ffd9a8','#ee8a3a'],side:'#99480f',ex:.1,gloss:.3},B:{c:['#e2f6ff','#58b2f6','#2a78d8'],side:'#174a96',ex:.11,gloss:.4},A:{c:['#ffffff','#a6ffdc','#12b98a'],side:'#07604e',ex:.12,gloss:.45,rim:'#ffffff',glow:'#8affd2'},
 S:{c:['#fffde0','#ffd93a','#ff8a00'],side:'#b01c22',ex:.15,gloss:.5,rim:'#fffbe0',glow:'#ffc83a'},Z:{c:['#ffffff','#f4fbff','#9be8ff','#8a4dff'],side:'#1b0540',ex:.15,rim:'#ffffff',rw:.05,glow:'#9a6cff'}};
export const TIER=T;
const sz=(g,h)=>{const m=g.getTransform(),px=Math.hypot(m.a,m.b)*h/CAP;return px>240?400:px>120?240:px>60?120:60};
const put=(g,s,id,q,h,al=1)=>{const p=spr(s,'r13'+id,q,sz(g,h)),e=h/CAP/p.z;g.save();g.globalAlpha*=al;g.drawImage(p.c,-p.X*e,-p.Y*e,p.W*e,p.H*e);g.restore();return p.w*e};
const start=(g,x,y,h,o,q)=>{const k=o.k??1;if(k<=.01||(o.a??1)<=.01)return 0;g.save();g.translate(x,y);g.rotate(o.rot??q.rot??0);g.scale(k*(o.sx||1),k*(2-(o.sx||1)));g.globalAlpha=o.a??1;return 1};
// лучи тают к концу и не падают на лицо: нижняя четверть круга гаснет
const rays=(g,h,n,r,c,al,t,w=.085)=>{g.save();for(let i=0;i<n;i++){const a=((i/n*2*PI+t)%(2*PI)+2*PI)%(2*PI),dn=Math.max(0,Math.sin(a)),L=r*h*(i%2?1:.7)*(1+.05*Math.sin(t*14+i*2))*(1-.75*dn),ga=al*(1-.85*dn);if(ga<.02)continue;const X=Math.cos(a)*L*1.2,Y=Math.sin(a)*L,q=g.createLinearGradient(0,-h*.5,X,-h*.5+Y);q.addColorStop(0,c);q.addColorStop(.45,c);q.addColorStop(1,c+'00');g.globalAlpha=ga*(g._a||1);g.fillStyle=q;g.beginPath();g.moveTo(0,-h*.5);g.lineTo(Math.cos(a-w)*L*1.2,-h*.5+Math.sin(a-w)*L);g.lineTo(Math.cos(a+w)*L*1.2,-h*.5+Math.sin(a+w)*L);g.fill()}g.restore()};
// зубчатая молния a→b
export const bolt=(g,a,b,w,seed,c='#ffffff',gl='#8a5cff')=>{const n=7,P=[];for(let i=0;i<=n;i++){const k=i/n,q=Math.sin(k*PI);P.push([mix(a[0],b[0],k)+nz(seed*7.3+i*3.1,1)*w*q,mix(a[1],b[1],k)+nz(seed*5.1+i*2.7,2)*w*q])}g.save();g.lineJoin=g.lineCap='round';for(const[cc,lw]of[[gl,.11],[c,.045]]){g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));g.strokeStyle=cc;g.lineWidth=lw*w*3;g.stroke()}g.restore()};
// обычные: буква и лёгкое дыхание света
const plain=s=>(g,x,y,h,_,o={})=>{const q=T[s],t=o.t||0;if(!start(g,x,y,h,o,q))return;if(s=='A')rays(g,h,10,.95,'#8affd2',.28,t*.3);put(g,s,s,q,h);if(s=='A'){star(g,h*.42,-h*.95,h*.17*(.6+.4*Math.sin(t*4)));star(g,-h*.44,-h*.2,h*.11*(.6+.4*Math.sin(t*4+2)))}g.restore()};
for(const s of'EDCBA')EXT[s]={...T[s],draw:plain(s)};
/* F: o.leak 0…1 — из трещин бьёт свет SSS (только у тех, кто прячется); o.fly:0 без мухи */
EXT.F={...T.F,draw(g,x,y,h,_,o={}){const t=o.t||0,q=T.F;if(!start(g,x,y,h,o,q))return;const v=cl(o.leak||0);
 // проволочка, на которой висит буква
 g.strokeStyle=O;g.lineWidth=h*.035;for(const s of[-1,1]){g.beginPath();g.moveTo(s*h*.16,-h*.98);g.quadraticCurveTo(s*h*.2,-h*1.18,0,-h*1.24);g.stroke()}
 if(v>.02)rays(g,h,9,1.0+.5*v,'#a884ff',.6*v,t*.6);
 const fl=v?1:(Math.sin(t*2.7)+Math.sin(t*7.1)>1.72?.62:1);put(g,'F','F',q,h);if(fl<1){g.save();g.globalAlpha=.0;g.restore()}
 // пластырь: букву чинили
 g.save();g.translate(-h*.12,-h*.2);g.rotate(.5);g.fillStyle='#e8c49a';g.strokeStyle=O;g.lineWidth=h*.03;g.beginPath();g.roundRect(-h*.19,-h*.065,h*.38,h*.13,h*.05);g.fill();g.stroke();g.fillStyle='#c89a6a';g.fillRect(-h*.06,-h*.05,h*.12,h*.1);g.restore();
 if(v>.02){g.save();g.lineJoin='round';for(const[c,w]of[['#7a3cff',.11],['#ffffff',.045]]){g.strokeStyle=c;g.lineWidth=h*w*v;g.beginPath();g.moveTo(-h*.16,-h*.98);g.lineTo(-h*.04,-h*.74);g.lineTo(-h*.2,-h*.55);g.lineTo(-h*.02,-h*.4);g.lineTo(-h*.16,-h*.02);g.moveTo(-h*.04,-h*.74);g.lineTo(h*.3,-h*.84);g.moveTo(-h*.02,-h*.4);g.lineTo(h*.22,-h*.5);g.stroke()}g.restore()}
 if(o.fly!==0&&v<.3){const a=t*3.3,X=Math.cos(a)*h*.55,Y=-h*.75+Math.sin(a*1.7)*h*.3;g.fillStyle='rgba(235,240,255,.9)';for(const s of[-1,1]){g.beginPath();g.ellipse(X+s*h*.035,Y-h*.035,h*.045,h*.022*(1+.8*Math.sin(t*60)),s*.6,0,7);g.fill()}g.fillStyle=O;g.beginPath();g.arc(X,Y,h*.035,0,7);g.fill()}
 g.restore()}};
// S и SSS: ни обводки, ни корон, ни кругов (решение пользователя 30.12). Только сама буква и её огонь.
const LAY=new Map(),mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const txt=(g,s,z)=>{g.font=`${z}px Titan`;g.textAlign='center';g.textBaseline='alphabetic'};
// размытый силуэт буквы: цвет c, радиус r (доли высоты)
const halo=(g,s,h,c,r,al)=>{const id=s+c+r,Z=120;let q=LAY.get(id);if(!q){const W=Math.ceil(Z*(1.6*s.length+4)),H=Z*5,[cv,x]=mkc(W,H);x.filter=`blur(${Z*r}px)`;txt(x,s,Z/CAP);x.fillStyle=c;x.fillText(s,W/2,H/2+Z/2);q=[cv,W,H];LAY.set(id,q)}const e=h/Z;g.save();g.globalAlpha*=al;g.drawImage(q[0],-q[1]*e/2,-h/2-q[2]*e/2,q[1]*e,q[2]*e);g.restore()};
// S — литое золото, светится само
EXT.S={...T.S,draw(g,x,y,h,_,o={}){const t=o.t||0,p=o.pow??1;if(!start(g,x,y,h,o,{}))return;const z=h/CAP,br=1+.1*Math.sin(t*2.6);
 if(p>.02){halo(g,'S',h,'#ff8a00',.75,.75*p*br);halo(g,'S',h,'#ffb200',.34,1*p*br);halo(g,'S',h,'#ffe88a',.12,1*p)}
 txt(g,'S',z);for(let i=6;i>0;i--){g.fillStyle=p>.02?(i>3?'#7a2e00':'#a84a00'):'#5a4a34';g.fillText('S',0,i*h*.024)}
 const q=g.createLinearGradient(0,-h,0,0);if(p>.02){q.addColorStop(0,'#fffbd8');q.addColorStop(.25,'#ffdc32');q.addColorStop(.54,'#f79a00');q.addColorStop(.6,'#ffe466');q.addColorStop(1,'#f58200')}else{q.addColorStop(0,'#a89a80');q.addColorStop(1,'#6e6048')}g.fillStyle=q;g.fillText('S',0,0);
 // блик бежит по металлу
 if(p>.02){const k=(t*.45)%1.6-.3,X=(k-.5)*h*1.4,b=g.createLinearGradient(X-h*.16,-h*.06,X+h*.16,h*.06);b.addColorStop(0,'rgba(255,255,255,0)');b.addColorStop(.5,'rgba(255,255,255,.7)');b.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=b;g.fillText('S',0,0);
  for(let i=0;i<14;i++){const k=(t*.5+i*.618)%1,X=nz(i*2.3,1)*h*.75+Math.sin(t*2.4+i)*h*.05;g.globalAlpha=Math.sin(k*PI)*.95*p;g.fillStyle=i%3?'#ffd84a':'#fffbe0';g.beginPath();g.arc(X,-h*.05-k*h*1.45,h*.028*(1.25-k),0,7);g.fill()}}
 g.restore()}};
/* SSS — буквы горят ЧЁРНЫМ огнём, фиолетовый жар только по краю. o.pops:[0…1 ×3] буквы по одной, o.n, o.open сила огня */
const FZ=100,[FC,fx]=typeof document=='undefined'?[]:mkc(560,480),[GC,gx]=typeof document=='undefined'?[]:mkc(560,480);
EXT.SSS={...T.Z,draw(g,x,y,h,_,o={}){const t=o.t||0,v=cl(o.open??1),n=o.n??3,L=[0,1,2].map(i=>o.pops?o.pops[i]:i<n?1:0);if(!start(g,x,y,h,o,{}))return;const W=.74,e=h/FZ,CH=o.ch||'SSS';
 // буквы: чуть вразнобой, дрожат в жару
 const at=(i,f)=>{f.save();f.translate(280+(i-1)*W*FZ,400-(i==1?6:0)+2*Math.sin(t*2.6+i*1.4));f.scale(L[i]*(i==1?1.12:1),L[i]*(i==1?1.12:1))};
 fx.globalCompositeOperation='source-over';fx.clearRect(0,0,560,480);fx.fillStyle='#000';
 for(let i=0;i<3;i++){if(L[i]<.02)continue;at(i,fx);txt(fx,CH[i],FZ/CAP);fx.fillText(CH[i],0,0);
  // языки: цепочки кругов, сужаются вверх и извиваются
  for(let j=0;j<15;j++){const sp=1.5+.4*nz(j*3+i,4),u=t*sp+j*.383+i*.21,k=u%1,id=j*7+i*31+Math.floor(u)*3,q=(j+.5)/15*2-1,X=(q+.12*nz(id*1.31,1))*FZ*.42,Y=-FZ*(.12+.62*(1-q*q)*Math.abs(nz(id*2.17,2))+.18*(j%3)),env=Math.sin(k*PI)**.7*v,len=FZ*(.62+.75*Math.abs(nz(id*.9,3))+.3*(1-q*q))*env,r=FZ*(.17+.06*nz(id,5))*env,y0=Y-k*FZ*.42,L_=[],R_=[];if(env<.04)continue;for(let m=0;m<=10;m++){const w=m/10,c=X+FZ*.17*w*Math.sin(t*7+j*2-w*4.4),rr=r*(1-w)*(1+.5*Math.sin(w*PI));L_.push([c-rr,y0-len*w]);R_.unshift([c+rr,y0-len*w])}
   fx.beginPath();[...L_,...R_].forEach((p,m)=>fx[m?'lineTo':'moveTo'](...p));fx.closePath();fx.fill();fx.beginPath();fx.arc(X,y0,r,0,7);fx.fill();
   // оторвавшийся клок
   if(k>.55&&j%2){const f=(k-.55)/.45,rr=FZ*.055*(1-f);fx.beginPath();fx.ellipse(X+FZ*.12*Math.sin(t*5+j),y0-len*.9-FZ*(.2+.5*f),rr*.8,rr*1.7,0,0,7);fx.fill()}}
  fx.restore()}
 // жар: силуэт огня, раскрашенный и размытый
 const heat=(c,b,al)=>{gx.save();gx.globalCompositeOperation='copy';gx.filter=`blur(${b}px)`;gx.drawImage(FC,0,0);gx.filter='none';gx.globalCompositeOperation='source-in';gx.fillStyle=c;gx.fillRect(0,0,560,480);gx.restore();g.save();g.globalAlpha*=al;g.drawImage(GC,-280*e,-400*e,560*e,480*e);g.restore()};
 heat('#5a14ff',20,.95);heat('#8a3cff',9,1);heat('#d9b4ff',3,1);
 g.drawImage(FC,-280*e,-400*e,560*e,480*e);
 // свет между огнём и буквой, затем сама буква: чёрное стекло
 fx.save();fx.clearRect(0,0,560,480);for(let i=0;i<3;i++){if(L[i]<.02)continue;at(i,fx);txt(fx,CH[i],FZ/CAP);for(const[b,c]of[[9,'#7a2cff'],[4,'#c48aff'],[1.6,'#ffffff']]){fx.filter=`blur(${b}px)`;fx.fillStyle=c;fx.fillText(CH[i],0,0);if(b<5)fx.fillText(CH[i],0,0)}fx.filter='none';const q=fx.createLinearGradient(0,-FZ,0,0);q.addColorStop(0,'#1c0a3c');q.addColorStop(.45,'#050209');q.addColorStop(1,'#000000');fx.fillStyle=q;fx.fillText(CH[i],0,0);fx.restore()}fx.restore();
 g.drawImage(FC,-280*e,-400*e,560*e,480*e);
 // чёрные искры
 for(let i=0;i<12;i++){const k=(t*.6+i*.618)%1,X=nz(i*2.9,1)*h*1.3+Math.sin(t*3+i)*h*.07,Y=-h*1.25-k*h*1.15,r=h*.04*(1.2-k);g.globalAlpha=Math.sin(k*PI)*v;g.fillStyle='#b070ff';g.beginPath();g.arc(X,Y,r*1.6,0,7);g.fill();g.fillStyle='#08020f';g.beginPath();g.arc(X,Y,r,0,7);g.fill()}
 g.restore()}};
for(const c of'123456789')EXT['!'+c]={...EXT.SSS,draw:(g,x,y,h,_,o={})=>EXT.SSS.draw(g,x,y,h,_,{...o,ch:' '+c+' ',pops:[0,o.open??1,0]})};
export{num,wear};
// размер буквы над головой по рангу: элита крупнее всех
export const RH={F:1.15,E:1.0,D:1.0,C:1.05,B:1.1,A:1.2,S:1.7,SSS:1.6};
export const wr=(a,s,o={})=>wear(a,s,{h:RH[s],up:s=='SSS'?.62:s=='S'?.5:.34,...o,...(s!='F'?{rot:0}:{})});
