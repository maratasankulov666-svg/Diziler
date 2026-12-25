// ГОША, шортс №1 «Спроси у мамы» (9:16). Сценарий: gosha_shorts/videos/s01_sprosi/SCRIPT.md. Время реплик — LN из words_gs1.js (пишет align.py). Декорации sets_g.js, свет mood_g.js.
import{LN,W as WD,END}from'./words_gs1.js';import*as A from'./ep11u.js';import{gait,hipW}from'./motion.js';
const{P,K,mix,cl,nz,ink,D2,PI,fly,spring,swing,cord,HIP,W,G,dust,part}=A,I='#2c0865',D=PI/180;
const SH=[];let t0=0;const s=(b,o,f)=>{const a0=t0,L=(n,e=0)=>LN[n][e]-a0;SH.push({b,ph:o.ph||'',fx:[],...o,f:(l,d,t)=>({...o,...f(l,d,t,L)})});t0=b};
const w1=(n,i)=>{const q=WD.filter(w=>w[4]==n);return q.length?q[Math.min(i,q.length-1)][0]:null};
const SLED=[.8,0,-2.13,0,-.13]; // санки у двери
// ОСТАНОВКА ПОСЛЕ БЕГА: приставной шаг вместо скачка позы. Q — точки пути [x,z], Ts — конец бега, u — рост. Использовать как mod
const settle=(Q,Ts,u)=>(p,l)=>{const q=l-Ts;if(q<0||q>.4)return;let U=0;for(let i=1;i<Q.length;i++)U+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);U/=u;const e=x=>{x=cl(x);return x*x*(3-2*x)},F=gait(U,1.5,.6,{side:1}),a=PI*U/1.5,back=F[0][0]<F[1][0]?0:1,k=e(q/.3),hs=hipW('teen',U,1.5)[1];
 p.feet3=F.map((f,i)=>{const o=i==back?0:.13,w=cl((q-o)/.22),m=e(w),sd=i?1:-1;return[mix(sd*.2,sd*.316,m),f[1]*(1-m)+.16*Math.sin(PI*w),mix(i?.15:-.15,i?.35:-.35,m),1,f[4]*(1-m),f[0]*(1-m)]});p.hip=[Math.sin(a)*.05*(1-k),mix(hs,1.72,k)-.07*Math.sin(PI*cl(q/.3))];p.bow=mix(14,p.bow||0,k);
 for(const[n,h]of[['L',0],['R',PI]]){const R0={fk:[8,-6,0],fw:[42*Math.sin(a+h),70+42*Math.sin(a+h)]},T1=p[n];if(!T1?.fk)continue;const fw=T1.fw||[0,0];p[n]={...T1,fk:T1.fk.map((v,i)=>mix(R0.fk[i]??0,v,k)),fw:[mix(R0.fw[0],fw[0],k),mix(R0.fw[1],fw[1],k)],hand:k<.5?'fist':T1.hand}}};
// снег влетает от зрителя в глубину: near…far — метры от камеры
const snowIn=(l,k=1,o={})=>g=>{const N=o.n||80,F=o.far||1.7,vz=o.v??2.4,ox=o.x??540,oy=o.y??900;g.lineCap='round';for(let i=0;i<N;i++){const q=(i*.6180339+l*vz*(.6+.5*((i*.37)%1))/F)%1,z=.28+q*F,X=((i*.7548)%1-.5)*2.6+.35*l*(o.wx??-.5)+.12*Math.sin(l*2+i),Y=((i*.5698)%1-.5)*4.4+.5*q,x=ox+((X+3.9)%2.6-1.3)*980/z*.75,y=oy+Y*980/z*.6,r=(5+7*((i*.29)%1))/z*.75,a=Math.min(1,q*7)*Math.min(1,(1-q)*3.5)*k,z2=z+.05*vz*.6,x2=ox+(x-ox)*z/z2,y2=oy+(y-oy)*z/z2;if(r>30)continue;g.globalAlpha=a*(r>16?.55:.92);g.strokeStyle='#fff';g.lineWidth=r*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2+.01);g.stroke()}g.globalAlpha=1};
const steam=(x,y,z,a=.5)=>D2(x,y,z,g=>{const t=A.T();for(let i=0;i<4;i++){const q=(t*.32+i/4)%1,X=(i-1.5)*.24;g.globalAlpha=a*Math.sin(q*PI);g.beginPath();g.moveTo(X,-q*1.5);g.bezierCurveTo(X+.25,-q*1.5-.3,X-.25,-q*1.5-.55,X+.05,-q*1.5-.9);ink(g,.15,'#fff')}g.globalAlpha=1},{u:.2});
const breath=(x,y,z,l)=>D2(x,y,z,g=>{if(l<0||l>1.3)return;for(let i=0;i<5;i++){const q=cl(l*1.1-i*.05);g.globalAlpha=.42*(1-l/1.3);g.beginPath();g.arc(.25+q*(1.1+i*.16),-.1-q*.35*(i%2?1:.5)+.1*Math.sin(i*2),.1+q*(.24+.04*i),0,7);g.fillStyle='#fff';g.fill()}g.globalAlpha=1},{u:.25});

// ===== 1. ХУК: дверь нараспашку, из детства выходит дядька. Один дубль: лицо → отъезд, видно, как всё мало.
const gd=[.012,.012];
s(LN.n1[1]+.22,{ph:'хук',set:'porch',mood:['gporch'],take:'hook',sc:[0,0,0]},(l,d,t,L)=>{const N=L('n1'),E=L('n1',1),Go=(w1('n1',7)??N+(E-N)*.48)-t+l,Y=(w1('n1',11)??N+(E-N)*.72)-t+l; // слова 7 «вышел», 11 «25»
 const F=[[0,.16,1.34,1.4,.02,1.34,-.9,42],[.5,.2,1.36,1.75,.0,1.34,-.45,40],[Go-.05,.24,1.38,1.62,.0,1.36,-.38,38],[Go+.75,.42,1.16,3.4,.06,1.02,.3,46],[Y+.25,.4,1.02,3.75,.05,.95,.35,47],[d,.32,1.05,3.45,.04,1.0,.35,47]],c=fly(F,{kick:[[.12,.035],[Y,.03]],blur:6,hand:.25});
 const zz=K(l,[[0,-1.05],[.55,-.42,'out'],[Go-.1,-.36],[Go+.7,.34,'io'],[d,.34]]),up=K(l,[[0,.07],[Go,.07],[Go+.62,.07],[Go+.78,0,'in']]),SX=.5,pop=l>Y;globalThis.POP=pop;
 const flap=.16+.1*nz(t*3.2,1),e=l<Y?flap+.26*Math.exp(-l*3):mix(flap,.5,cl((l-Y)*12))+.3*Math.exp(-(l-Y)*4)*Math.sin((l-Y)*22)*cl((l-Y)*10);
 const hero=P('goshaBig',0,0,{go:[[0,[.0,-1.05]],[.55,[.0,-.42],'out'],[Go-.1,[.0,-.36]],[Go+.7,[.0,.34],'io'],[d,[.0,.34]]],body:[.5,6],see:'cam',emo:[[0,'awe'],[.75,'glad'],[Y-.12,'sus']],
  f:{blink:l<1.3?0:undefined,ears:[e,e+.05*nz(t*4,5)],pitch:K(l,[[0,4],[.75,9],[Go,7],[Go+.5,2],[Y,0],[Y+.2,-3]])},shr:0,L:{fk:[24+3*Math.sin(t*2),18,0],fw:[8,20],hand:'relax'},R:W([SX-.02,.855+up,zz+.1],{len:1.15})},{y:gd[0],key:'big'});
 const bt=l-Y,B=bt>0&&bt<1.1?D2(.12+.35*bt,1.02+1.5*bt-4.9*bt*bt,.55+1.5*bt,(g,w)=>{g.rotate(bt*16);g.scale(1,.55+.45*Math.cos(bt*20));g.beginPath();g.arc(0,0,.25,0,7);g.fillStyle='#ffd34d';g.fill();ink(g,w);for(const q of[-.06,.06]){g.beginPath();g.arc(q,0,.03,0,7);g.fillStyle=I;g.fill()}},{u:.2,key:'btn'}):null;
 return{cam:c,props:{sledU:[SX,gd[0]+up,zz-.02,-.08+.1*up*8*Math.sin(l*9)*.2]},st:{door:K(l,[[0,.95],[.16,1.85,'out'],[.5,1.72],[d,1.74]])},insert:snowIn(l,K(l,[[0,1],[1.2,.75],[d,.8]]),{v:K(l,[[0,3.4],[1,1.6],[d,1.3]])}),actors:[hero,B,l>Go+.86?dust(SX,zz+.05,l-Go-.76,9,{c:'#ffffff',v:2.6}):null,breath(.05,1.33,zz+.35,l-1.0)]}});

// ===== 2. 25 ЛЕТ НАЗАД: от двери за Гошей на кухню; мама не оборачивается
const MX=-4.03,MZ=-1.08,PT=[-4.56,-1.03];
const mama=(t,o={})=>{const a=t*3.1,hx=PT[0]+.13+.045*Math.cos(a),hz=PT[1]+.05*Math.sin(a),hy=1.21;return[P('m3',MX,MZ,{body:[-9,-1.2],see:[-6,-.4],emo:'calm',say:'M',R:W([hx,hy,hz],{len:1.12}),L:HIP,f:{pitch:-9},...o},{key:'m3'}),cord(hz,[[hx+.012,hy+.11],[hx-.03,hy-.06],[PT[0]+.05*Math.cos(a),1.09]],.055,{col:'#d8e4f4',hi:0,ord:-.4,key:'ladle'}),steam(PT[0],1.12,PT[1]-.05,.45)]};
const F2=[[0,.1,1.05,1.15,.08,.98,-1.7,46],[.35,-.05,1.08,1.35,-.05,.98,-1.4,46],[1.0,-1.3,1.16,2.2,-2.0,1.02,-.5,50],[1.55,-1.9,1.3,2.6,-3.36,1.08,-.75,50],[2.9,-1.98,1.3,2.5,-3.44,1.1,-.8,49]];
s(LN.g2[0]-.22,{ph:'мама',set:'flat',mood:['gday'],take:'kit',sc:[-1.6,0,0],props:{sledU:SLED,arm:[2.85,0,-1.1]}},(l,d,t,L)=>{const Mo=L('m1'),St=1.45,q=l-St,hop=0;
 return{cam:fly(F2,{hand:.2,blur:5}),st:{hour:12.3},actors:[...mama(t,{f:{pitch:-9,lid:l>Mo-.1&&l<Mo+.5?.5:.36}}),P('goshaU1',0,0,{go:[[0,[.06,-1.72]],[.12,[.06,-1.72]],[.55,[-.75,-.75],'in'],[1.05,[-2.1,-.2]],[St,[-2.76,-.1],'out'],[d,[-2.76,-.1]]],run:1,mod:settle([[.06,-1.72],[-.75,-.75],[-2.1,-.2],[-2.76,-.1]],St,.268),say:'G',emo:[[0,'joy'],[Mo+.45,'worry']],see:[[0,[-2.9,1.5]],[1.0,[MX,MZ]]],body:[[0,[-2,.6]],[1.2,[MX,MZ-.1]]],f:{ears:[.1+.2*cl(1-Math.abs(l-.9)*1.4)+hop*3,.1+.2*cl(1-Math.abs(l-.9)*1.4)+hop*3],pitch:l>1.2?12:3},...(l>=St?{L:{fk:[16,112,0],fw:[20,30],hand:'fist'},R:{fk:[16,112,0],fw:[20,30],hand:'fist'}}:{})},{y:hop,key:'g'})]}});

// ===== 3. ПАПА: газета и усы
const newsF=(g,w)=>{for(const k of[-1,1]){g.beginPath();g.moveTo(0,-.78);g.lineTo(k*.9,-.86);g.lineTo(k*.9,.72);g.lineTo(0,.8);g.closePath();const q=g.createLinearGradient(0,0,k,0);q.addColorStop(0,k<0?'#d8d0cc':'#c8bcc0');q.addColorStop(.25,'#fffaf0');q.addColorStop(1,'#f4ecdc');g.fillStyle=q;g.fill();ink(g,w);for(let i=0;i<7;i++)for(const c of[0,1]){g.beginPath();g.moveTo(k*(.12+c*.38),-.16+i*.12);g.lineTo(k*(.44+c*.38-(i%3==2?.12:0)),-.17+i*.12);ink(g,.036,'#8a88a8')}}
 g.save();g.scale(.01,.01);g.textAlign='center';g.fillStyle='#e8323e';g.font='900 22px DejaVu Sans';g.fillText('СНЕГ!',-45,-48);g.fillStyle=I;g.font='900 9.5px DejaVu Sans';g.fillText('катаются все',-45,-31);g.restore();
 g.beginPath();g.rect(.1,-.72,.7,.46);g.fillStyle='#8fc4f4';g.fill();g.save();g.clip();g.beginPath();g.moveTo(.1,-.5);g.quadraticCurveTo(.5,-.45,.95,-.25);g.lineTo(.1,-.2);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(.42,-.5,.07,0,7);g.fillStyle='#e8323e';g.fill();g.beginPath();g.moveTo(.32,-.41);g.lineTo(.54,-.37);ink(g,.04);g.restore();g.beginPath();g.rect(.1,-.72,.7,.46);ink(g,w*.7);g.beginPath();g.moveTo(0,-.78);g.lineTo(0,.8);ink(g,w*.7,'rgba(44,8,101,.5)')};
const PU=A.ROLE.a_papa[2],SEAT=.42/PU;
// k: 0 газета перед лицом, 1 опущена
const papaSit=(x,z,k,o={},kk={})=>{const hy=SEAT+2.05+.87,y=hy+mix(-.02,-1.18,k),j=.012*Math.sin(A.T()*2.1),pc=y+mix(.02,-.62,k);return P('a_papa',x,z,{hip:[0,SEAT],feet3:[[-.72,.2,-.35,1,0,1.15],[.72,.2,.35,1,0,1.15]],L:{to:[-1.16,y-mix(.86,.5,k)+j,1.12],hd:[.5,.75,.3],pn:[.35,-.1,-1],hand:'cup'},R:{to:[1.16,y-mix(.86,.5,k)+j,1.12],hd:[-.5,.75,.3],pn:[-.35,-.1,-1],hand:'cup'},
 mid:(g,q)=>{const e=q.V(0,pc+j,1.25);g.save();g.translate(e[0],e[1]);g.rotate(.015*Math.sin(A.T()*1.3));g.scale(Math.max(.5,q.V(1,0,0)[0]-q.V(0,0,0)[0]),mix(1,.86,k));newsF(g,q.lw);g.restore()},...o},{key:'papa',...kk})};
const PX=2.85,PZ=-.68;
const ZAL={set:'flat',sc:[2.4,0,-.2],props:{sledU:SLED,arm:[PX,0,-1.12,-.12]}},TV=t=>['glamp','gtv',cl(.35+.35*Math.sin(t*5.1)*Math.sin(t*2.3)+.2*nz(t*7,3))];
// 3а. Гоша вбегает, папа за газетой: видно усы и пальцы
s(LN.g3[0]-.1,{...ZAL,ph:'папа: газета',take:'papa'},(l,d,t,L)=>{const F=[[0,2.62,1.02,3.3,2.47,.92,-.7,45],[d,2.68,1.02,3.1,2.5,.92,-.7,45]];
 return{cam:fly(F,{hand:.1,blur:5}),mood:TV(t),st:{hour:12.35},actors:[papaSit(PX,PZ,0,{see:'cam',body:[2.0,3],say:'P',emo:'calm'}),
  P('goshaU1',0,0,{go:[[0,[1.42,.55]],[.5,[2.0,-.05],'out'],[d,[2.0,-.05]]],run:1,mod:settle([[1.42,.55],[2.0,-.05]],.5,.268),say:'G',emo:[[0,'glad'],[L('p1')+.4,'sus']],see:[PX,PZ],body:[PX,PZ-.2],f:{ears:.05+.25*Math.exp(-Math.abs(l-.3)*5),pitch:8},...(l>=.5?{L:{fk:[13,-15,0]},R:{fk:[18,96,0],fw:[16,30],hand:'open'}}:{})},{key:'g'})]}});
// 3б. Крупно Гоша
s(LN.p2[0]-.16,{...ZAL,ph:'Гоша крупно'},(l,d,t,L)=>({cam:fly([[0,3.45,1.08,.12,2.12,1.0,.0,44],[d,3.33,1.08,.1,2.12,1.01,.0,44]],{hand:.15,blur:8}),mood:TV(t),st:{hour:12.35},actors:[P('goshaU1',2.1,0,{see:[PX+.1,-.2],body:[PX,-.4],say:'G',emo:'worry',f:{pitch:7,ears:0,tilt:4},L:{fk:[13,-15,0]},R:{fk:[13,-15,0]}},{key:'g'})]}));
// 3в. Папа опускает газету и выносит мудрое решение
s(END,{...ZAL,ph:'папа: решение',take:'papa2'},(l,d,t,L)=>{const P2=L('p2'),SP=(w1('p2',2)??LN.p2[0]+.95)-t+l,E=L('p2',1),k=K(l,[[0,0],[.34,1,'io'],[E-.02,1],[E+.24,0,'io']]);
 return{cam:fly([[0,2.6,1.05,2.35,2.8,1.0,-.7,43],[.4,2.62,1.07,2.2,2.8,1.02,-.7,43],[SP,2.66,1.1,1.75,2.81,1.06,-.7,41],[d,2.67,1.1,1.7,2.81,1.06,-.7,41]],{hand:.05,blur:6}),mood:TV(t),st:{hour:12.35},actors:[papaSit(PX,PZ,k,{see:[[0,'cam'],[.25,[2.0,.8]],[SP+.35,'cam']],body:[2.0,3],say:'P',emo:[[0,'think'],[SP,'smirk']],f:{pitch:-2}})]}});
export const DUR=END,SHOTS=SH,shotAt=part(SH,DUR,WD);
