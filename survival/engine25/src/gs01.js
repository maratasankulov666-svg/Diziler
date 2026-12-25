// ГОША, шортс №1 «Спроси у мамы» (9:16). Сценарий: gosha_shorts/videos/s01_sprosi/SCRIPT.md. Время реплик — LN из words_gs1.js (пишет align.py). Декорации sets_g.js, свет mood_g.js.
import{LN,W as WD,END}from'./words_gs1.js';import*as A from'./ep11u.js';import{gait,hipW}from'./motion.js';
const{P,K,mix,cl,nz,ink,D2,PI,fly,spring,swing,cord,HIP,W,G,dust,part}=A,I='#2c0865',D=PI/180;
const SH=[];let t0=0;const s=(b,o,f)=>{const a0=t0,L=(n,e=0)=>LN[n][e]-a0;SH.push({b,ph:o.ph||'',fx:[],...o,f:(l,d,t)=>({...o,...f(l,d,t,L)})});t0=b};
const w1=(n,i)=>{const q=WD.filter(w=>w[4]==n);return q.length?q[Math.min(i,q.length-1)][0]:null};
const SLED=[.8,0,-2.13,0,-.13]; // санки у двери
// БЕГУН: бег с разгоном, занос и разворот лицом к зрителю, приставной шаг в конце. legs: [[начало, конец, [x,z], [x,z], …], …]. Возвращает l → {x,z,th (курс, градусы мира: 90 = вправо, 0 = к зрителю), mod}
const sm=x=>{x=cl(x);return x*x*(3-2*x)};
const runner=(legs,u,HS=1.72)=>{let ph=0,x0=null;const Q=legs.map(([a,b,...p])=>{const D_=[0];for(let i=1;i<p.length;i++)D_.push(D_[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const len=D_[D_.length-1],v=len/(b-a),st=Math.max(1,Math.round(len/u/(v>3.2?2.5:1.75))),o={a,b,p,D_,len,ph,st,L:len/u/st,e:p[p.length-1],h0:Math.atan2(p[1][0]-p[0][0],p[1][1]-p[0][1])/D};o.h1=Math.atan2(o.e[0]-p[p.length-2][0],o.e[1]-p[p.length-2][1])/D;ph+=st;return o});
 // трапеция скорости: разгон и торможение по 0.3 пути времени
 const tr=q=>{const c=.28,k=1/(1-c);return q<=0?0:q>=1?1:q<c?k*q*q/2/c:q>1-c?1-k*(1-q)**2/2/c:k*(q-c/2)};
 return l=>{let i=Q.findIndex(o=>l<o.b);if(i<0)i=Q.length;const o=Q[i],pr=Q[i-1],mv=o&&l>=o.a,c=mv?o:pr||o,q=mv?tr((l-c.a)/(c.b-c.a)):pr?1:0,S=q*c.len;let j=1;while(j<c.p.length-1&&S>c.D_[j])j++;const e=(S-c.D_[j-1])/(c.D_[j]-c.D_[j-1]),x=mix(c.p[j-1][0],c.p[j][0],e),z=mix(c.p[j-1][1],c.p[j][1],e);
  const gap=o&&pr?o.a-pr.b:9,skid=!mv&&pr&&gap<.45,F=(ph,L)=>gait(ph*L,L,.6,{side:1}),phs=c.ph+q*c.st;
  // степень бега
  const kin=mv?(pr&&c.a-pr.b<.45?1:sm((l-c.a)/.14)):0,since=mv?9:pr?l-pr.b:9;
  const th=mv?mix(c.h0,c.h1,sm(q*1.2)):skid?mix(pr.h1,o.h0,sm((since+.06)/(gap+.02))):null;
  // занос: последние .16 с бега и вся пауза разворота корпус откинут назад
  const sk=Math.max(mv&&Q[i+1]&&Q[i+1].a-c.b<.45?sm((l-c.b+.16)/.16):0,skid?1-sm(since/gap):0);
  return{x,z,th,mv,skid,sk,since,ph:phs,mod:p=>{const T=[[-.316,0,-.35,1,0,0],[.316,0,.35,1,0,0]],R=F(phs,c.L).map((f,n)=>[(n?1:-1)*.2,f[1],n?.15:-.15,1,f[4],f[0]]),a=PI*phs,hs=hipW('teen',phs*c.L,c.L)[1]-.12*sk,rb=mix(15,-13,sk);let k=mv?kin:skid?1:0;
   if(!mv&&!skid&&since<.4){const bk=R[0][5]<R[1][5]?0:1,m=sm(since/.3);p.feet3=R.map((f,n)=>{const w=cl((since-(n==bk?0:.13))/.22),e=sm(w);return f.map((v,y)=>y==3?1:mix(v,T[n][y],e)+(y==1?.16*Math.sin(PI*w):0))});p.hip=[Math.sin(a)*.05*(1-m),mix(hs,HS,m)-.07*Math.sin(PI*cl(since/.3))];p.bow=mix(rb,p.bow||0,m);k=1-m}
   else if(k>0){p.feet3=R.map((f,n)=>f.map((v,y)=>y==3?1:mix(T[n][y],v,k)));p.hip=[Math.sin(a)*.05*k,mix(HS,hs,k)];p.bow=mix(p.bow||0,rb,k)}
   if(k>0)for(const[n,h]of[['L',0],['R',PI]]){const g={fk:[8+30*sk,-6,0],fw:[42*Math.sin(a+h),70+42*Math.sin(a+h)]},t1=p[n];if(!t1?.fk)continue;const fw=t1.fw||[0,0];p[n]={...t1,fk:[0,1,2].map(y=>mix(t1.fk[y]??0,g.fk[y],k)),fw:[mix(fw[0],g.fw[0],k),mix(fw[1],g.fw[1],k)],hand:k>.5?(sk>.5?'open':'fist'):t1.hand}}}}}};
// снег влетает от зрителя в глубину: near…far — метры от камеры
const snowIn=(l,k=1,o={})=>g=>{const N=o.n||80,F=o.far||1.7,vz=o.v??2.4,ox=o.x??540,oy=o.y??900;g.lineCap='round';for(let i=0;i<N;i++){const q=(i*.6180339+l*vz*(.6+.5*((i*.37)%1))/F)%1,z=.28+q*F,X=((i*.7548)%1-.5)*2.6+.35*l*(o.wx??-.5)+.12*Math.sin(l*2+i),Y=((i*.5698)%1-.5)*4.4+.5*q,x=ox+((X+3.9)%2.6-1.3)*980/z*.75,y=oy+Y*980/z*.6,r=(5+7*((i*.29)%1))/z*.75,a=Math.min(1,q*7)*Math.min(1,(1-q)*3.5)*k,z2=z+.05*vz*.6,x2=ox+(x-ox)*z/z2,y2=oy+(y-oy)*z/z2;if(r>30)continue;g.globalAlpha=a*(r>16?.55:.92);g.strokeStyle='#fff';g.lineWidth=r*1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2+.01);g.stroke()}g.globalAlpha=1};
const steam=(x,y,z,a=.5)=>D2(x,y,z,g=>{const t=A.T();for(let i=0;i<4;i++){const q=(t*.32+i/4)%1,X=(i-1.5)*.24;g.globalAlpha=a*Math.sin(q*PI);g.beginPath();g.moveTo(X,-q*1.5);g.bezierCurveTo(X+.25,-q*1.5-.3,X-.25,-q*1.5-.55,X+.05,-q*1.5-.9);ink(g,.15,'#fff')}g.globalAlpha=1},{u:.2});
const breath=(x,y,z,l)=>D2(x,y,z,g=>{if(l<0||l>1.3)return;for(let i=0;i<5;i++){const q=cl(l*1.1-i*.05);g.globalAlpha=.42*(1-l/1.3);g.beginPath();g.arc(.25+q*(1.1+i*.16),-.1-q*.35*(i%2?1:.5)+.1*Math.sin(i*2),.1+q*(.24+.04*i),0,7);g.fillStyle='#fff';g.fill()}g.globalAlpha=1},{u:.25});

// ===== 1. ХУК: дверь нараспашку, из детства выходит дядька. Один дубль: лицо → отъезд, видно, как всё мало.
const gd=[.012,.012];
s(LN.n1[1]+.22,{ph:'хук',set:'porch',mood:['gporch'],take:'hook',sc:[0,0,0]},(l,d,t,L)=>{const N=L('n1'),E=L('n1',1),Go=(w1('n1',7)??N+(E-N)*.48)-t+l,Y=(w1('n1',11)??N+(E-N)*.72)-t+l; // слова 7 «вышел», 11 «25»
 const OP=.42,F=[[0,.08,1.2,3.05,.0,1.12,-.1,45],[OP,.1,1.22,2.8,.0,1.14,-.1,45],[N+.15,.2,1.36,1.78,.0,1.34,-.45,40],[Go-.05,.24,1.38,1.62,.0,1.36,-.38,38],[Go+.75,.42,1.16,3.4,.06,1.02,.3,46],[Y+.25,.4,1.02,3.75,.05,.95,.35,47],[d,.32,1.05,3.45,.04,1.0,.35,47]],c=fly(F,{kick:[[.06,.012],[.24,.014],[OP+.06,.04],[Y,.03]],blur:6,hand:.25});
 const Z0=-1.4,zz=K(l,[[0,Z0],[OP+.12,Z0],[OP+.62,-.42,'out'],[Go-.1,-.36],[Go+.7,.34,'io'],[d,.34]]),up=K(l,[[0,.07],[Go,.07],[Go+.62,.07],[Go+.78,0,'in']]),SX=.5,pop=l>Y;globalThis.POP=pop;
 const flap=.16+.1*nz(t*3.2,1),e=l<Y?flap+.3*Math.exp(-cl(l-OP,0,9)*3):mix(flap,.5,cl((l-Y)*12))+.3*Math.exp(-(l-Y)*4)*Math.sin((l-Y)*22)*cl((l-Y)*10);
 const hero=P('goshaBig',0,0,{go:[[0,[.0,Z0]],[OP+.12,[.0,Z0]],[OP+.62,[.0,-.42],'out'],[Go-.1,[.0,-.36]],[Go+.7,[.0,.34],'io'],[d,[.0,.34]]],body:[.5,6],see:'cam',emo:[[0,'awe'],[OP+.7,'glad'],[Y-.12,'sus']],
  f:{blink:l<OP+1.2?0:undefined,ears:[e,e+.05*nz(t*4,5)],pitch:K(l,[[0,4],[OP+.4,4],[OP+.8,9],[Go,7],[Go+.5,2],[Y,0],[Y+.2,-3]])},shr:0,L:{fk:[24+3*Math.sin(t*2),18,0],fw:[8,20],hand:'relax'},R:W([SX-.02,.855+up,zz+.1],{len:1.15})},{y:gd[0],key:'big'});
 const bt=l-Y,B=bt>0&&bt<1.1?D2(.12+.35*bt,1.02+1.5*bt-4.9*bt*bt,.55+1.5*bt,(g,w)=>{g.rotate(bt*16);g.scale(1,.55+.45*Math.cos(bt*20));g.beginPath();g.arc(0,0,.25,0,7);g.fillStyle='#ffd34d';g.fill();ink(g,w);for(const q of[-.06,.06]){g.beginPath();g.arc(q,0,.03,0,7);g.fillStyle=I;g.fill()}},{u:.2,key:'btn'}):null;
 return{cam:c,props:{sledU:[SX,gd[0]+up,zz-.02,-.08+.1*up*8*Math.sin(l*9)*.2]},st:{door:l<OP?.05*Math.max(0,swing(l,.05,1,7,9))+.06*Math.max(0,swing(l,.23,1,7,9)):K(l,[[OP,.02],[OP+.2,1.86,'out'],[OP+.5,1.72],[d,1.74]])},insert:snowIn(l,K(l,[[0,.9],[OP,1],[OP+1.2,.75],[d,.8]]),{v:2.0}),actors:[hero,B,l>Go+.86?dust(SX,zz+.05,l-Go-.76,9,{c:'#ffffff',v:2.6}):null,breath(.05,1.33,zz+.35,l-OP-.75)]}});

// ===== 2. 25 ЛЕТ НАЗАД: от двери за Гошей на кухню; мама не оборачивается
const MX=-4.03,MZ=-1.08,PT=[-4.56,-1.03];
const mama=(t,o={})=>{const a=t*3.1,hx=PT[0]+.13+.045*Math.cos(a),hz=PT[1]+.05*Math.sin(a),hy=1.21;return[P('m3',MX,MZ,{body:[-9,-1.2],see:[-6,-.4],emo:'calm',say:'M',R:W([hx,hy,hz],{len:1.12}),L:HIP,f:{pitch:-9},...o},{key:'m3'}),cord(hz,[[hx+.012,hy+.11],[hx-.03,hy-.06],[PT[0]+.05*Math.cos(a),1.09]],.055,{col:'#d8e4f4',hi:0,ord:-.4,key:'ladle'}),steam(PT[0],1.12,PT[1]-.05,.45)]};
// ===== ПАПА: газета и усы
const newsF=(g,w)=>{for(const k of[-1,1]){g.beginPath();g.moveTo(0,-.78);g.lineTo(k*.9,-.86);g.lineTo(k*.9,.72);g.lineTo(0,.8);g.closePath();const q=g.createLinearGradient(0,0,k,0);q.addColorStop(0,k<0?'#d8d0cc':'#c8bcc0');q.addColorStop(.25,'#fffaf0');q.addColorStop(1,'#f4ecdc');g.fillStyle=q;g.fill();ink(g,w);for(let i=0;i<7;i++)for(const c of[0,1]){g.beginPath();g.moveTo(k*(.12+c*.38),-.16+i*.12);g.lineTo(k*(.44+c*.38-(i%3==2?.12:0)),-.17+i*.12);ink(g,.036,'#8a88a8')}}
 g.save();g.scale(.01,.01);g.textAlign='center';g.fillStyle='#e8323e';g.font='900 22px DejaVu Sans';g.fillText('СНЕГ!',-45,-48);g.fillStyle=I;g.font='900 9.5px DejaVu Sans';g.fillText('катаются все',-45,-31);g.restore();
 g.beginPath();g.rect(.1,-.72,.7,.46);g.fillStyle='#8fc4f4';g.fill();g.save();g.clip();g.beginPath();g.moveTo(.1,-.5);g.quadraticCurveTo(.5,-.45,.95,-.25);g.lineTo(.1,-.2);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(.42,-.5,.07,0,7);g.fillStyle='#e8323e';g.fill();g.beginPath();g.moveTo(.32,-.41);g.lineTo(.54,-.37);ink(g,.04);g.restore();g.beginPath();g.rect(.1,-.72,.7,.46);ink(g,w*.7);g.beginPath();g.moveTo(0,-.78);g.lineTo(0,.8);ink(g,w*.7,'rgba(44,8,101,.5)')};
const PU=A.ROLE.a_papa[2],SEAT=.42/PU;
// k: 0 газета перед лицом, 1 опущена
const papaSit=(x,z,k,o={},kk={})=>{const hy=SEAT+2.05+.87,y=hy+mix(-.02,-1.18,k),j=.012*Math.sin(A.T()*2.1),pc=y+mix(.02,-.62,k);return P('a_papa',x,z,{hip:[0,SEAT],feet3:[[-.72,.2,-.35,1,0,1.15],[.72,.2,.35,1,0,1.15]],L:{to:[-1.16,y-mix(.86,.5,k)+j,1.12],hd:[.5,.75,.3],pn:[.35,-.1,-1],hand:'cup'},R:{to:[1.16,y-mix(.86,.5,k)+j,1.12],hd:[-.5,.75,.3],pn:[-.35,-.1,-1],hand:'cup'},
 mid:(g,q)=>{const e=q.V(0,pc+j,1.25);g.save();g.translate(e[0],e[1]);g.rotate(.015*Math.sin(A.T()*1.3));g.scale(Math.max(.5,q.V(1,0,0)[0]-q.V(0,0,0)[0]),mix(1,.86,k));newsF(g,q.lw);g.restore()},...o},{key:'papa',...kk})};
const PX=2.85,PZ=-.68;
// ===== 2. ОДИН ДУБЛЬ НА ВСЮ БЕГОТНЮ: дверь → мама → папа → мама → папа → мама → папа. С каждым пробегом солнце ниже.
s(END,{ph:'один дубль',set:'flat',take:'one',props:{sledU:SLED,arm:[PX,0,-1.12,-.12]}},(l,d,t,L)=>{
 const m1=L('m1'),M1=L('m1',1),g2=L('g2'),p1=L('p1'),g3=L('g3'),G3=L('g3',1),p2=L('p2'),P2=L('p2',1),SP=(w1('p2',2)??LN.p2[0]+.95)-t+l,m2=L('m2'),p3=L('p3'),m3=L('m3'),p4=L('p4'),P4=L('p4',1);
 const S1=1.45,A1=M1-.12,B1=A1+1.12,B2=m2+.2,A2=B2-1.02,B3=p3+.2,A3=B2+.16,B4=m3+.2,A4=B3+.15,B5=p4+.2,A5=B4+.14;
 const km=[-2.76,-.1],pd=[2.0,-.05],k2=[-2.05,.12],p_2=[1.72,.1];
 const g=runner([[.12,S1,[.06,-1.72],[-.55,-.72],[-1.5,-.28],km],[A1,B1,km,[-1.2,.22],[.8,.22],pd],[A2,B2,pd,[1,.2],k2],[A3,B3,k2,p_2],[A4,B4,p_2,k2],[A5,B5,k2,[1.55,.12]]],.268)(l),mama_=[MX,MZ],papa_=[PX,PZ-.2],toM=l<A1?1:0,tgt=l<A1||(l>B2-.1&&l<A3)||(l>B4-.1&&l<A5)?mama_:papa_,dir=a=>[g.x+3*Math.sin(a*D),g.z+3*Math.cos(a*D)],fin=l>B5+.28;
 const stand=l<A1?[MX,MZ-.1]:fin?[g.x+1.0,g.z+2.2]:papa_;
 // камера
 const F=[[0,.1,1.05,1.15,.08,.98,-1.7,46],[.35,-.05,1.08,1.35,-.05,.98,-1.4,46],[1.0,-1.3,1.16,2.2,-2.0,1.02,-.5,50],[1.6,-1.9,1.3,2.6,-3.36,1.08,-.75,50],[A1,-1.95,1.28,2.45,-3.4,1.1,-.78,49],
  [A1+.55,-.4,1.12,2.75,-.05,1.0,-.3,51],[B1+.1,2.1,1.02,3.05,2.38,.94,-.65,47],[p1+.5,2.6,1.0,2.85,2.46,.94,-.65,45],
  [g3+.1,3.12,1.0,2.0,2.3,1.0,-.25,43],[G3,3.2,1.0,1.75,2.2,1.01,-.15,42],[p2+.34,2.8,1.06,1.95,2.76,1.04,-.7,42],[SP+.1,2.68,1.1,1.72,2.81,1.06,-.7,41],[P2,2.66,1.1,1.75,2.8,1.05,-.7,42],
  [A2+.5,.7,1.12,2.95,.2,1.0,-.3,52],[B2+.02,-1.0,1.18,3.0,-2.95,1.04,-.6,54],[A3-.05,-.95,1.18,3.0,-2.85,1.04,-.6,54],[B3+.04,.95,1.1,3.05,2.3,.98,-.55,54],[A4-.03,.9,1.1,3.05,2.2,.98,-.55,54],[B4+.05,-.85,1.16,3.0,-2.9,1.04,-.6,54],[A5-.03,-.8,1.14,3.0,-2.8,1.04,-.6,54],[B5+.06,1.0,1.08,3.0,2.25,.98,-.5,54],[P4,1.35,1.08,2.55,1.8,1.0,-.2,51],[d,1.62,1.08,2.0,1.56,1.04,.1,48]];
 const turns=[B2,B3,B4,B5],kick=[];for(const q of turns)kick.push([q,.02]);
 const c=fly(F,{hand:.18,blur:5,kick,sm:.12});c.roll=(c.roll||0)+.035*K(l,[[A2,0],[A2+.5,1,'io'],[B2,0,'io'],[A3,0],[(A3+B3)/2,-1,'io'],[B3,0,'io'],[(A4+B4)/2,1,'io'],[B4,0,'io'],[(A5+B5)/2,-1,'io'],[B5,0,'io']]);
 // свет: кухня ↔ зал, солнце с каждым пробегом ниже
 const fl=(.35+.35*Math.sin(t*5.1)*Math.sin(t*2.3)+.2*nz(t*7,3))*cl((l-B1)*4)*cl((A2-l)*4),leg=(a,b)=>sm((l-a)/(b-a));
 const mood=l<B1?['gday','glamp',leg(A1+.15,B1)]:l<A2?['glamp','gtv',cl(fl)]:l<A3+.05?['glamp','gmid',leg(A2+.1,B2)]:l<A4+.05?['gmid','glamp',leg(A3+.1,B3)]:l<A5+.05?['glamp','gset',leg(A4+.1,B4)]:['gset','glamp',leg(A5+.1,B5)];
 const k=K(l,[[0,0],[p2+.02,0],[p2+.36,1,'io'],[P2-.02,1],[P2+.24,0,'io'],[p4-.05,0],[p4+.16,.62,'io'],[d,.62]]),day=K(l,[[0,0],[A2,0],[B2,.35],[A4,.5],[B4,1],[d,1]]);
 const ear=(g.mv?.24+.1*Math.sin(g.ph*PI*2):.06)+.3*g.sk+(g.mv?0:.22*Math.exp(-g.since*5)*Math.cos(g.since*16)),shout=(a,b)=>l>a-.12&&l<b+.1,mY=shout(m2,L('m2',1))||shout(m3,L('m3',1)),pY=shout(p3,L('p3',1))||shout(p4,P4);
 const pose=l<A1&&l>S1?{L:{fk:[16,112,0],fw:[20,30],hand:'fist'},R:{fk:[16,112,0],fw:[20,30],hand:'fist'}}:l>B1&&l<A2?{L:{fk:[13,-15,0]},R:l<g3-.1?{fk:[18,96,0],fw:[16,30],hand:'open'}:{fk:[13,-15,0]}}:{L:{fk:[13,-15,0],fw:[0,8]},R:{fk:[13,-15,0],fw:[0,8]}};
 const pant=fin?Math.sin(t*15)*cl((l-B5-.28)*4):0;
 return{cam:c,mood,sc:[cl((c.l[0]+4)/7)*7-4,0,-.1],st:{hour:12.3+4.4*day,dusk:day},actors:[...mama(t,{see:mY?[-1.2,.6]:[-6,-.4],emo:mY?'yell':'calm',f:mY?{pitch:2,lid:.15}:{pitch:-9,lid:l>m1-.1&&l<m1+.5?.5:.36}}),
  papaSit(PX,PZ,k,{see:[[0,'cam'],[p2,[2.0,.8]],[SP+.35,'cam'],[P2+.2,'cam'],[p4,[1.6,.6]]],body:[2.0,3],say:'P',emo:[[0,'calm'],[p2,'think'],[SP,'smirk'],[P2+.1,'calm'],[p4-.05,'yell'],[P4+.05,'bored']],f:{pitch:-2}}),
  P('goshaU1',g.x,g.z,{mod:g.mod,say:'G',body:g.th!==null?dir(g.th):stand,see:g.th!==null?dir(g.skid?g.th*.8:g.th*.94):fin?'cam':l>G3&&l<p2?'cam':tgt,emo:[[0,'joy'],[m1+.45,'worry'],[A1+.1,'glad'],[p1+.4,'sus'],[g3-.05,'worry'],[p2,'glad'],[SP+.3,'worry'],[A2,'grit'],[B2,'shock'],[A3+.1,'grit'],[B3,'shock'],[A4+.1,'grit'],[B4,'shock'],[A5+.1,'grit'],[B5,'shock'],[B5+.4,'bored']],
   f:{blink:g.sk>.02?0:undefined,ears:[ear,ear+.04*nz(t*4,5)],pitch:g.mv?3:fin?-4+3*pant:10},shr:.05*pant,...pose},{key:'g',y:0}),
  ...turns.map(q=>l>q+.02&&l<q+.6?dust((q==B2||q==B4?k2[0]-.2:1.8),.2,l-q+.16,8,{c:'#ffe8c8',v:1.5}):null)]}});
export const DUR=END,SHOTS=SH,shotAt=part(SH,DUR,WD);
