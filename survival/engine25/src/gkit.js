// НАБОР СЕЗОНА «КРАСНАЯ КНОПКА» (серии 2–14, ep=gs9…): рот и кивок по голосу, герой с ногами/прыжками/посадкой, передача предметов, пульт, субтитры, снеговик.
// Сцена серии = таблица времён + who(...) на каждого + камера C. Физика та же, что в gs08.js: полёты body_phys.js, бег runner.
import*as A from'./ep11u.js';import{sm,runner}from'./gs01.js';import{path3}from'./cine.js';import{leap,wear,hopper,bendA,arc,ring,ramp,jelly,suck}from'./body_phys.js';import{body}from'./phys.js';
const{P,K,mix,cl,nz,ink,D2,PI,fly,HIP,W:HW,TO,dust,burst,part}=A;const D=PI/180;export const I='#2c0865';
export{A,P,K,mix,cl,nz,ink,D2,PI,fly,HIP,HW,TO,dust,burst,part,sm,runner,path3,leap,wear,hopper,bendA,arc,ring,ramp,jelly,suck,body,D};
export const mv=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),step=(t,k)=>{let v=k[0][1];for(const[a,b]of k)if(t>=a)v=b;return v};
export const memo=f=>{const m=new Map();return t=>{const k=Math.round(t*1e5);let v=m.get(k);if(v===undefined){if(m.size>4000)m.clear();m.set(k,v=f(t))}return v}};
export const fi=(g,c,w)=>{g.fillStyle=c;g.fill();if(w)ink(g,w)};
export const DN={L:{fk:[13,-10,0]},R:{fk:[13,-10,0]}},open=(a,b,o={})=>({fk:[a,b,0],hand:'open',...o});
export const one=['sock',undefined]; // после серии 1 у всех по одному тапку
// ===== ГОЛОС
const LP={G:[1.25,0],M:[1.3,0],D:[1.25,.1],P:[1.25,.12],B:[1.25,.03],S:[1.2,0],A:[1.3,0],H:[1.25,.1],R:[1.25,0],Y:[1.25,0]};
export const voice=({LN,WL,ENV})=>{const L=(n,e=0)=>{if(!LN[n])throw Error('нет реплики '+n);return LN[n][e]};
 const e0=(c,t)=>{const q=ENV[c];if(!q)return 0;const x=t*25,i=x|0;return mix(+q[i]||0,+q[i+1]||0,x-i)/9},env=(c,t)=>(e0(c,t-.05)+2*e0(c,t)+e0(c,t+.05))/4;
 const spk=(c,t)=>Object.entries(LN).some(([n,[a,b]])=>WL[n]==c&&t>a-.05&&t<b+.06);
 const lip=(c,t,o={})=>{const[ms,my]=LP[c]||[1.25,0],v={ms:1.15,my,sb:.03};if(!spk(c,t))return v;const e=env(c,t),w=.5+.5*Math.sin(t*2*PI*5.6);return{...v,ms,sb:.2,mouth:o.sh?'scream':'flat',happy:0,open:cl(.16+.62*e+.3*w*(.3+e),.16,1)}};
 return{L,spk,env,lip,nod:(c,t)=>spk(c,t)?7*env(c,t):0}};
// ===== ГЕРОЙ. legs: [[t0,t1,[x,z],…],…] бег/шаг; jumps: [{t0,t1,a,b,…}] (body_phys.leap); sits: [{t0,t1,u0,u1,p:[x,y,z],to:[x,z],h,feet}] сел/встал
export const STAND=[[-.316,0,-.35,1,0,-.02],[.316,0,.35,1,0,.02]];
// ноги на стуле/диване: h — высота таза в головах, d — вынос колен
export const sitF=(h=1.45,d=.72)=>({hip:[0,h],feet3:[[-.3,.36,-.2*.9,1,0,d],[.3,.36,.2*.9,1,0,d]]});
export const floorF=()=>({hip:[0,.62],feet3:[[-.35,.1,.5,1,0,.6],[.35,.1,.5,1,0,.75]]});
// сел на пол: ноги вытянуты вперёд (смотреть в три четверти, иначе ноги «короткие»)
export const legsF=(d=1.5)=>()=>({hip:[0,.58],feet3:[[-.34,.1,-.1,1,0,d],[.34,.1,.1,1,0,d*.9]]});
export const REG=[];
export const who=(V,role,key,vc,{at,legs=[],jumps=[],sits=[],fw=one,off=0,till=1e9}={})=>{if(at&&at.length==2)at=[at[0],0,at[1]];const u=A.ROLE[role][2],R=legs.length?runner(legs,u):null;
 const ev=[...legs.map(l=>({k:'l',a:l[0],b:l[1],e:l[l.length-1],s:l[2]})),...jumps.map(j=>({k:'j',a:j.t0,b:j.t1,e:[j.b[0],j.b[2]],j}))].sort((a,b)=>a.a-b.a);
 REG.push({key,till:till+off,legs:legs.filter(q=>q[0]<till).map(q=>{let d=0;for(let i=3;i<q.length;i++)d+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);const v=d/(q[1]-q[0]);return{a:q[0]+off,b:q[1]+off,n:Math.max(1,Math.round(d/u/(v>3.2?2.5:1.75)))}}),jumps:jumps.map(j=>[j.t0+off,j.t1+off]),sits:sits.map(q=>[q.t0,q.t1,q.u0,q.u1].map(v=>v+off)),pos:t=>pos(t-off).p});
 const pos=memo(t=>{for(const j of jumps)if(t>j.t0-(j.ant??.26)&&t<j.t1+(j.land??.45)){const q=leap(t,j);return{p:q.p,j:q}}
  for(const s of sits)if(t>=s.t0&&t<s.u1){const dn=ramp(s.t0,s.t1,t),up=ramp(s.u0,s.u1,t),a=[s.from[0],0,s.from[1]],b=s.p,c=s.to?[s.to[0],0,s.to[1]]:a;return{p:up>0?mv(b,c,up):mv(a,b,dn),sit:Math.min(dn,1-up),s}}
  let last=null;for(const e of ev)if(t>=e.a)last=e;for(const s of sits)if(t>=s.u1&&(!last||s.u1>last.a))last={k:'s',e:s.to||s.from,a:s.u1};
  if(!last)return{p:ev.length?(ev[0].k=='l'?[ev[0].s[0],0,ev[0].s[1]]:ev[0].j.a):at,r:null};
  if(last.k=='l'){const r=R(t);return{p:[r.x,0,r.z],r}}if(last.k=='j')return{p:last.j.b,r:null};return{p:[last.e[0],0,last.e[1]],r:null}});
 // draw(t,{body,see,emo,L,R,f,mod,hip,feet3,bow,bend,y,sh,still,after,fw})
 const draw=(t,o={},k={})=>{const q=pos(t),r=q.r,p=q.p,mvg=r&&r.mv,tn=r&&r.skid&&r.th!==null,S=q.sit?(q.s.feet||sitF)(q.s.h,q.s.d):null,{mod,bend=0,sh,f={},y=0,say_=vc,sheet,role:rl,...rest}=o;
  const V_=vc&&V?{pitch:V.nod(vc,t)+(f.pitch||0)}:{};
  const a=P(rl||role,p[0],p[2],{say:'',fw,...rest,body:mvg||tn?[p[0]+3*Math.sin(r.th*D),p[2]+3*Math.cos(r.th*D)]:o.body??o.see,
   mod:c=>{if(r)r.mod(c);if(q.j)wear(c,q.j,{arms:o.jarm});if(S){const e=q.sit;c.hip=[0,mix(1.72,S.hip[1],e)];c.feet3=STAND.map((g,i)=>g.map((v,j)=>mix(v,S.feet3[i][j]??v,e)));c.bow=(c.bow||0)+16*Math.sin(PI*e)*(e<1?1:0)}if(mod)mod(c,q)},
   f:{...f,...(V&&vc?V.lip(vc,t,{sh}):{}),...(V&&vc&&!V.spk(vc,t)&&f.mouth?{mouth:f.mouth,open:f.open,ms:f.ms??1.25}:{}),...V_}},{y:p[1]+y,key,noShadow:p[1]+y>.12,...k});
  return bend||q.j?bendA(a,{bend:bend+(q.j?q.j.bend||0:0)}):a};
 return{pos,draw,u,key}};
// ===== ПРЕДМЕТ В РУКЕ: obj рисуется в кисти; для двух рук предмет в правой
export const grab=(p,obj,o={})=>HW(p,{hand:'wrap',len:1.5,obj,...o});
export const PT=(q,hd,yaw,len=1.45)=>{const n=Math.hypot(...hd),c=Math.cos(yaw),z=Math.sin(yaw);return TO(q.map((v,i)=>v-hd[i]/n*.12),{hand:'point',hd:[hd[0]*c-hd[2]*z,hd[1],hd[0]*z+hd[2]*c],len})};
// ===== ПУЛЬТ: burnt — сколько кнопок сгорело (номер серии: 2 → горит третья), press(t) 0…1 — нажатая
export const ICON=[(g,x,y)=>{g.fillRect(x-.032,y-.03,.022,.06);g.fillRect(x+.01,y-.03,.022,.06)}];
const ORD=[7,4,1,10,0,8,2,5,9,3,6,11];// порядок сгорания: брат, пауза, субтитры, …
export const remote=(o={})=>(g,w)=>{const t=A.T(),lw=.022,n=o.burnt??2,cur=ORD[n];g.save();g.rotate(o.r??-.1);g.scale(o.s||.85,o.s||.85);g.beginPath();g.roundRect(-.32,-.82,.64,1.64,.14);fi(g,'#3a3654',.05);g.beginPath();g.roundRect(-.27,-.77,.54,1.54,.1);fi(g,'#5c5880');
 for(let i=0;i<12;i++){const x=-.165+(i%3)*.165,y=-.58+(i/3|0)*.185,k=ORD.indexOf(i),b=k<n,pr=i==cur&&o.press?o.press:0,hot=i==cur;g.beginPath();g.roundRect(x-.062,y-.055+.02*pr,.124,.11,.03);fi(g,b?'#17131f':hot?'#ffe9a8':'#e6e2ee',lw);if(b){g.beginPath();g.moveTo(x-.03,y-.03);g.lineTo(x+.03,y+.03);g.moveTo(x+.03,y-.03);g.lineTo(x-.03,y+.03);ink(g,.012,'#6a5a70')}else if(hot&&o.icon){g.save();g.translate(x,y);g.fillStyle=I;g.strokeStyle=I;o.icon(g);g.restore()}else{g.beginPath();[[[-.03,0],[.03,0]],[[-.02,-.025],[.03,0],[-.02,.025],[-.02,-.025]],[[0,-.03],[0,.03]],[[-.028,.02],[0,-.025],[.028,.02]],[[-.025,-.02],[.025,-.02],[.025,.02],[-.025,.02],[-.025,-.02]]][i%5].forEach((q,j)=>g[j?'lineTo':'moveTo'](x+q[0],y+q[1]));ink(g,.014)}
  const e=o.smoke!==undefined?t-o.smoke:-1;if(k==n-1&&e>0&&e<3){const h=e%1;g.globalAlpha=.6*(1-h);g.beginPath();g.arc(x+.01*Math.sin(h*9),y-.08-h*.22,.03+.05*h,0,7);g.fillStyle='#cfc8dc';g.fill();g.globalAlpha=1}}
 const gl=.6+.4*Math.sin(t*3.2);g.save();g.translate(0,.43);const q=g.createRadialGradient(0,0,.05,0,0,.42);q.addColorStop(0,`rgba(255,60,60,${.55*gl})`);q.addColorStop(1,'rgba(255,40,40,0)');g.fillStyle=q;g.fillRect(-.42,-.42,.84,.84);g.beginPath();g.arc(0,0,.17,0,7);fi(g,'#7a0f1c',lw);g.beginPath();g.arc(0,-.02,.145,0,7);fi(g,'#ff2f3a');g.beginPath();g.ellipse(-.04,-.075,.06,.032,-.4,0,7);g.fillStyle='rgba(255,255,255,.7)';g.fill();
 if(!o.bare)for(const a of[.5,-.42]){g.save();g.rotate(a*.55);g.beginPath();g.rect(-.31,-.052,.62,.104);g.fillStyle='rgba(255,226,120,.9)';g.fill();ink(g,.012,'#a07820');if(a<0){g.fillStyle=I;g.font='900 .085px "DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText('НЕ ТРОГАТЬ',0,.004)}g.restore()}g.restore();g.beginPath();g.moveTo(-.2,-.72);g.lineTo(.2,-.72);ink(g,.03,'#8a86b0');g.restore()};
// ===== ТОЧКА МИРА → КАДР 1080×1920
export const proj=(c,p)=>{const f=c.l.map((v,i)=>v-c.p[i]),m=Math.hypot(...f);for(let i=0;i<3;i++)f[i]/=m;const r0=[-f[2],0,f[0]],h=Math.hypot(...r0),r=r0.map(v=>v/h),u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],d=p.map((v,i)=>v-c.p[i]),z=d[0]*f[0]+d[1]*f[1]+d[2]*f[2],k=960/Math.tan(c.fov*PI/360)/z;let x=(d[0]*r[0]+d[1]*r[1]+d[2]*r[2])*k,y=-(d[0]*u[0]+d[1]*u[1]+d[2]*u[2])*k;const a=c.roll||0,C=Math.cos(a),S=Math.sin(a);return[540+x*C-y*S,960+x*S+y*C,z]};
// субтитр: жёлтая плашка пружинит; s — масштаб, c — цвет текста
export const sub=(g,x,y,txt,e,{size=58,out=9,c='#ffe45a',bg='rgba(20,8,48,.94)',r=0,w=940}={})=>{if(e<0||e>out+.2)return;const k=e<.32?1-Math.exp(-e*13)*Math.cos(e*24):1-sm(cl((e-out)/.2));if(k<.02)return;const T=txt.split('\n');g.save();g.font=`900 ${size}px "DejaVu Sans"`;const W=Math.max(...T.map(s=>g.measureText(s).width))+size*1.0,H=T.length*size*1.18+size*.62;x=cl(x,W/2+36,1080-W/2-36);g.translate(x,y);g.rotate(r+.012*Math.sin(e*2.3));g.scale(k,k);g.beginPath();g.roundRect(-W/2,-H/2,W,H,size*.42);g.fillStyle=bg;g.fill();g.lineWidth=size*.1;g.strokeStyle=c;g.stroke();g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';T.forEach((s,i)=>g.fillText(s,0,(i-(T.length-1)/2)*size*1.18+size*.04));g.restore()};
// кольцо щелчка
export const click=(g,t,t0,x=540,y=1000,c='#ffe45a')=>{if(t>t0&&t<t0+.45){const e=(t-t0)/.45;g.save();g.globalAlpha=.5*(1-e);g.lineWidth=60*(1-e)+4;g.strokeStyle=c;g.beginPath();g.arc(x,y,1300*Math.sqrt(e),0,7);g.stroke();g.restore()}};
// ===== ВЕЩИ
export const slipD=(g,w,PK='#ff5f8a')=>{g.beginPath();g.roundRect(-.5,.02,1.02,.15,.07);fi(g,'#fff0da',w);g.beginPath();g.moveTo(-.5,.05);g.quadraticCurveTo(-.5,-.02,-.2,-.02);g.quadraticCurveTo(-.05,-.38,.25,-.32);g.quadraticCurveTo(.54,-.24,.52,.06);g.closePath();fi(g,PK,w);g.beginPath();for(let i=0;i<=14;i++){const a=i/14*6.283,r=.13+(i%2)*.035;g.lineTo(.22+Math.cos(a)*r,-.33+Math.sin(a)*r)}g.closePath();fi(g,'#fff6ea',w*.9)};
export const forkD=(g,w,r=0)=>{g.save();g.rotate(r);g.beginPath();g.moveTo(0,.4);g.lineTo(0,-.42);ink(g,.075+w*1.8);ink(g,.075,'#dfe6f6');g.beginPath();g.moveTo(-.13,-.62);g.quadraticCurveTo(-.13,-.4,0,-.4);g.quadraticCurveTo(.13,-.4,.13,-.62);ink(g,.06+w*1.6);ink(g,.06,'#dfe6f6');for(const x of[-.13,0,.13]){g.beginPath();g.moveTo(x,-.48);g.lineTo(x,-.84);ink(g,.045+w*1.6);ink(g,.045,'#dfe6f6')}g.restore()};
export const bowlD=(g,w,c='#e8323e',lv=1)=>{g.beginPath();g.moveTo(-.62,-.16);g.quadraticCurveTo(-.5,.3,-.22,.32);g.lineTo(.22,.32);g.quadraticCurveTo(.5,.3,.62,-.16);g.closePath();fi(g,'#fff8ee',w);g.beginPath();g.ellipse(0,-.16,.62,.15,0,0,7);fi(g,'#fff',w);g.beginPath();g.ellipse(0,-.15,.52*lv,.11*lv,0,0,7);fi(g,c);g.beginPath();g.moveTo(-.5,.05);g.quadraticCurveTo(0,.2,.5,.05);ink(g,.045,'#3f8fe8')};
export const bubbles=(n=1)=>0;
// ===== КАДР: общая камера + снеговик в окне
// off — начало куска, если серия склеена из нескольких наборов (SG в shots): внутри куска время местное
export const camera=(C,{sm:s=.13,hand=.2,blur=3.2,kick=[],off=0}={})=>{if(off){C=C.map(r=>[r[0]-off,...r.slice(1)]);kick=kick.map(k=>[k[0]-off,...k.slice(1)])}const c=fly(C,{sm:s,hand,blur,kick});c.foc=Math.max(.6,Math.hypot(c.p[0]-c.l[0],c.p[1]-c.l[1],c.p[2]-c.l[2]));return c};
export const shots=(f,END,WD=[],SG=[['flat',END]])=>{const SH=SG.map(([set,b])=>({b,ph:'один дубль',take:'one',set,fx:[],f}));return{DUR:END,SHOTS:SH,shotAt:part(SH,END,WD)}};

// ===== ГОЛОС ПО ОБЩЕМУ ВРЕМЕНИ (когда сцена живёт в своём времени: петли, замедление). NOW.t ставит f(t)
export const CLK={t:0};
export const gvoice=V=>({L:V.L,env:c=>V.env(c,CLK.t),spk:c=>V.spk(c,CLK.t),lip:(c,_,o)=>V.lip(c,CLK.t,o),nod:c=>V.nod(c,CLK.t)});
// перемотка: полосы VHS и значок
export const vhs=(g,k,t,ic='◀◀')=>{if(k<.02)return;g.save();g.globalAlpha=.55*k;for(let i=0;i<7;i++){const y=((i*317+t*2600)%2100)-90,h=18+60*Math.abs(nz(i*3.1,1));g.fillStyle=i%2?'rgba(255,255,255,.55)':'rgba(120,220,255,.45)';g.fillRect(0,y,1080,h);g.fillStyle='rgba(255,60,120,.4)';g.fillRect(0,y+h,1080,7)}g.globalAlpha=k;g.font='900 190px "DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.lineWidth=26;g.strokeStyle='#2c0865';g.lineJoin='round';const y=960;for(const x of[-85,85]){g.beginPath();const s=ic=='◀◀'?-1:1;g.moveTo(540+x+s*75,y);g.lineTo(540+x-s*65,y-95);g.lineTo(540+x-s*65,y+95);g.closePath();g.stroke();g.fillStyle='#fff';g.fill()}g.restore()};
// горизонтальная версия (land=1): показать героев, которых в вертикали не видно за краем
export const LN=typeof location!='undefined'?/[?&]land/.test(location.href):!!globalThis.process?.env?.LAND;
