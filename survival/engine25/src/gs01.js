// ГОША, шортс №1 «Спроси у мамы» (9:16). Сценарий: gosha_shorts/videos/s01_sprosi/SCRIPT.md. Время реплик — LN из words_gs1.js (пишет align.py). Декорации sets_g.js, свет mood_g.js.
import{LN,W as WD,END,ENV}from'./words_gs1.js';import*as A from'./ep11u.js';import{gait,hipW}from'./motion.js';
const{P,K,mix,cl,nz,ink,D2,PI,fly,spring,swing,cord,HIP,W,G,dust,part}=A,I='#2c0865',D=PI/180;
const SH=[];let t0=0;const s=(b,o,f)=>{const a0=t0,L=(n,e=0)=>LN[n][e]-a0;SH.push({b,ph:o.ph||'',fx:[],...o,f:(l,d,t)=>({...o,...f(l,d,t,L)})});t0=b};
const w1=(n,i)=>{const q=WD.filter(w=>w[4]==n);return q.length?q[Math.min(i,q.length-1)][0]:null};
// РОТ ПО ГРОМКОСТИ ГОЛОСА: lip('G', t, {ms размер, my вниз, sb прыжок усов, sh крик}) → поля лица
const envA=(c,t)=>{const q=ENV[c];if(!q)return 0;const x=t*25,i=x|0;return mix(+q[i]||0,+q[i+1]||0,x-i)/9};
const spk=(c,t)=>Object.entries(LN).some(([n,[a,b]])=>(n=='a1'?'A':n=='n1'||n=='n2'||n=='n3'?'N':{g:'G',m:'M',p:'P',b:'B',d:'D',s:'S'}[n[0]])==c&&t>a-.05&&t<b+.06);
const lip=(c,t,o={})=>{const cs=[].concat(c),k=cs.find(q=>spk(q,t)),v={ms:o.ms||1.7,my:o.my||0,sb:o.sb||.03};if(!k)return{...v,ms:1.15};const e=envA(k,t),w=.5+.5*Math.sin(t*2*PI*5.6);return{...v,mouth:o.sh?'scream':'flat',happy:0,open:cl(.16+.62*e+.3*w*(.3+e),.16,1)}};
const nod=(c,t)=>[].concat(c).some(q=>spk(q,t))?7*envA([].concat(c).find(q=>spk(q,t)),t):0;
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
   else if(!(k>0))p.feet3=T;
   else{p.feet3=R.map((f,n)=>f.map((v,y)=>y==3?1:mix(T[n][y],v,k)));p.hip=[Math.sin(a)*.05*k,mix(HS,hs,k)];p.bow=mix(p.bow||0,rb,k)}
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
  f:{...lip('N',t,{ms:1.75,my:.17,sb:.16}),blink:l<OP+1.2?0:undefined,ears:[e,e+.05*nz(t*4,5)],pitch:K(l,[[0,4],[OP+.4,4],[OP+.8,9],[Go,7],[Go+.5,2],[Y,0],[Y+.2,-3]])},shr:0,L:{fk:[24+3*Math.sin(t*2),18,0],fw:[8,20],hand:'relax'},R:W([SX-.02,.855+up,zz+.1],{len:1.15})},{y:gd[0],key:'big'});
 const bt=l-Y,B=bt>0&&bt<1.1?D2(.12+.35*bt,1.02+1.5*bt-4.9*bt*bt,.55+1.5*bt,(g,w)=>{g.rotate(bt*16);g.scale(1,.55+.45*Math.cos(bt*20));g.beginPath();g.arc(0,0,.25,0,7);g.fillStyle='#ffd34d';g.fill();ink(g,w);for(const q of[-.06,.06]){g.beginPath();g.arc(q,0,.03,0,7);g.fillStyle=I;g.fill()}},{u:.2,key:'btn'}):null;
 return{cam:c,props:{sledU:[SX,gd[0]+up,zz-.02,-.08+.1*up*8*Math.sin(l*9)*.2]},st:{door:l<OP?.05*Math.max(0,swing(l,.05,1,7,9))+.06*Math.max(0,swing(l,.23,1,7,9)):K(l,[[OP,.02],[OP+.2,1.86,'out'],[OP+.5,1.72],[d,1.74]])},insert:snowIn(l,K(l,[[0,.9],[OP,1],[OP+1.2,.75],[d,.8]]),{v:2.0}),actors:[hero,B,l>Go+.86?dust(SX,zz+.05,l-Go-.76,9,{c:'#ffffff',v:2.6}):null,breath(.05,1.33,zz+.35,l-OP-.75)]}});

// ===== 2. 25 ЛЕТ НАЗАД: от двери за Гошей на кухню; мама не оборачивается
const MX=-4.03,MZ=-1.08,PT=[-4.56,-1.03];
const mama=(t,o={},rl='m3')=>{const a=t*3.1,hx=PT[0]+.13+.045*Math.cos(a),hz=PT[1]+.05*Math.sin(a),hy=1.21;return[P(rl,MX,MZ,{body:[-9,-1.2],see:[-6,-.4],emo:'calm',say:'M',R:W([hx,hy,hz],{len:1.12}),L:HIP,f:{pitch:-9},...o},{key:'m3'}),cord(hz,[[hx+.012,hy+.11],[hx-.03,hy-.06],[PT[0]+.05*Math.cos(a),1.09]],.055,{col:'#d8e4f4',hi:0,ord:-.4,key:'ladle'}),steam(PT[0],1.12,PT[1]-.05,.45)]};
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
s(LN.n2[0]-.12,{ph:'один дубль',set:'flat',take:'one',props:{sledU:SLED,arm:[PX,0,-1.12,-.12]}},(l,d,t,L)=>{
 const m1=L('m1'),M1=L('m1',1),g2=L('g2'),p1=L('p1'),p1e=L('p1',1),g3=L('g3'),G3=L('g3',1),p2=L('p2'),P2=L('p2',1),SP=(w1('p2',2)??LN.p2[0]+.95)-t+l,m2=L('m2'),p3=L('p3'),m3=L('m3'),p4=L('p4'),P4=L('p4',1);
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
 const k=K(l,[[0,0],[p1-.16,0],[p1+.1,1,'io'],[p1e,1],[p1e+.22,0,'io'],[p2+.02,0],[p2+.36,1,'io'],[P2-.02,1],[P2+.24,0,'io'],[p3-.12,0],[p3+.06,1,'io'],[L('p3',1),1],[L('p3',1)+.2,0,'io'],[p4-.12,0],[p4+.06,1,'io'],[d,1]]),day=K(l,[[0,0],[A2,0],[B2,.35],[A4,.5],[B4,1],[d,1]]);
 const ear=(g.mv?.24+.1*Math.sin(g.ph*PI*2):.06)+.3*g.sk+(g.mv?0:.22*Math.exp(-g.since*5)*Math.cos(g.since*16)),shout=(a,b)=>l>a-.12&&l<b+.1,mY=shout(m2,L('m2',1))||shout(m3,L('m3',1)),pY=shout(p3,L('p3',1))||shout(p4,P4);
 const pose=l<A1&&l>S1?{L:{fk:[16,112,0],fw:[20,30],hand:'fist'},R:{fk:[16,112,0],fw:[20,30],hand:'fist'}}:l>B1&&l<A2?{L:{fk:[13,-15,0]},R:l<g3-.1?{fk:[18,96,0],fw:[16,30],hand:'open'}:{fk:[13,-15,0]}}:{L:{fk:[13,-15,0],fw:[0,8]},R:{fk:[13,-15,0],fw:[0,8]}};
 const pant=fin?Math.sin(t*15)*cl((l-B5-.28)*4):0;
 return{cam:c,mood,sc:[cl((c.l[0]+4)/7)*7-4,0,-.1],st:{hour:12.3+4.4*day,dusk:day},actors:[...mama(t,{see:mY?[-1.2,.6]:l>m1-.12&&l<M1+.1?[-4.6,1.6]:[-6,-.4],emo:mY?'yell':'calm',f:mY?{pitch:2,lid:.15,...lip('M',t,{ms:1.9,sh:1})}:{...lip('M',t,{ms:2}),pitch:-9+(l>m1-.1&&l<M1?8:0)+nod('M',t),lid:l>m1-.1&&l<m1+.5?.5:.36}}),
  papaSit(PX,PZ,k,{see:[[0,'cam'],[p1-.1,[2.0,.8]],[p1e+.1,'cam'],[p2,[2.0,.8]],[SP+.35,'cam'],[P2+.2,'cam'],[p4,[1.6,.6]]],body:[2.0,3],say:'P',emo:[[0,'calm'],[p2,'think'],[SP,'smirk'],[P2+.1,'calm'],[p4-.05,'yell'],[P4+.05,'bored']],f:{pitch:-2+nod('P',t),...lip('P',t,{ms:1.9,my:.2,sb:.2,sh:pY})}}),
  P('goshaU1',g.x,g.z,{mod:g.mod,say:'G',body:g.th!==null?dir(g.th):stand,see:g.th!==null?dir(g.skid?g.th*.8:g.th*.94):fin?'cam':l>G3&&l<p2?'cam':tgt,emo:[[0,'joy'],[m1+.45,'worry'],[A1+.1,'glad'],[p1+.4,'sus'],[g3-.05,'worry'],[p2,'glad'],[SP+.3,'worry'],[A2,'grit'],[B2,'shock'],[A3+.1,'grit'],[B3,'shock'],[A4+.1,'grit'],[B4,'shock'],[A5+.1,'grit'],[B5,'shock'],[B5+.4,'bored']],
   f:{blink:g.sk>.02?0:undefined,ears:[ear,ear+.04*nz(t*4,5)],pitch:(g.mv?3:fin?-4+3*pant:10)+nod('G',t),...lip('G',t,{ms:1.6}),...(g.skid&&!spk('G',t)?{mouth:'scream',open:.75}:{})},shr:.05*pant,...pose},{key:'g',y:0}),
  ...turns.map(q=>l>q+.02&&l<q+.6?dust((q==B2||q==B4?k2[0]-.2:1.8),.2,l-q+.16,8,{c:'#ffe8c8',v:1.5}):null)]}});

// общие штуки
const plate=(g,w,y,dx=0)=>{g.beginPath();g.ellipse(dx,y,.62,.15,0,0,7);g.fillStyle='#fff';g.fill();ink(g,w);g.beginPath();g.ellipse(dx,y-.03,.46,.1,0,0,7);ink(g,.045,'#4a90e0');g.beginPath();g.ellipse(dx,y-.02,.3,.06,0,0,7);g.fillStyle='#e4e8f4';g.fill()};
const hatK=(g,w)=>{g.beginPath();g.moveTo(-1.02,.1);g.bezierCurveTo(-1.02,-1.15,1.02,-1.15,1.02,.1);g.closePath();g.fillStyle='#ffc23a';g.fill();g.save();g.clip();for(const[y,c]of[[-.55,'#e8323e'],[-.22,'#2fa866']]){g.beginPath();for(let i=-9;i<=9;i++)g.lineTo(i*.13,y+(i%2?.09:-.05));ink(g,.12,c)}g.restore();g.beginPath();g.moveTo(-1.02,.1);g.bezierCurveTo(-1.02,-1.15,1.02,-1.15,1.02,.1);ink(g,w);g.beginPath();g.roundRect(-1.12,-.06,2.24,.36,.16);g.fillStyle='#e8323e';g.fill();ink(g,w);for(let i=-7;i<=7;i++){g.beginPath();g.moveTo(i*.145,.0);g.lineTo(i*.145,.24);ink(g,.035,'#8a1428')}
 g.beginPath();for(let i=0;i<=18;i++){const a=i/18*2*PI,q=i%2?.36:.28;g.lineTo(Math.cos(a)*q,-1.02+Math.sin(a)*q)}g.closePath();g.fillStyle='#fff6ea';g.fill();ink(g,w)};
const onHead=(dy,rot=0,sq=1)=>(g,q)=>{g.save();g.translate(q.hd[0],q.hd[1]+dy);g.rotate(rot);g.scale(1.06,sq);hatK(g,q.lw);g.restore()};

// ===== 3. ГОША ВЕЗЁТ ПАПУ К МАМЕ. Один дубль от прихожей до кухни, потом тишина и взгляды
const CX1=-3.0,DX=.96;
s(LN.b1[0]-.3,{ph:'поставил рядом',set:'flat',take:'push'},(l,d,t,L)=>{const g4=L('g4'),G4=L('g4',1),m4=L('m4'),M4=L('m4',1),E=g4-.42,g=runner([[-.5,E,[3.1,.0],[1.2,.04],[-.9,.0],[CX1+DX,-.5]]],.268)(l),cx=g.x-DX,cz=g.z-.04,mv=g.mv,bump=mv?.012*Math.abs(Math.sin(g.ph*PI)):0,jolt=Math.exp(-Math.max(0,l-E)*7)*Math.sin(Math.max(0,l-E)*26);
 const lk=[[0,'cam'],[E-.1,'cam'],[E+.1,[g.x+.4,.4]],[G4+.12,[MX-.5,.3]],[G4+.55,[g.x+.6,.6]],[m4-.35,[MX-.5,.3]],[m4-.02,[g.x+.5,.7]]],ml=[[0,[-6,-.4]],[E-.25,[-2.9,.3]],[g4,[-1.9,.8]],[G4+.12,[-2.6,.2]],[G4+.55,[-1.6,1.2]],[m4-.35,[-2.6,.2]],[m4-.02,[-1.7,1.0]]];
 const F=[[0,.9,1.1,3.3,.95,.95,-.3,50],[E*.55,-.9,1.12,3.45,-1.2,.96,-.3,51],[E,-2.8,1.2,3.95,-3.03,1.0,-.6,51],[G4,-2.85,1.18,3.85,-3.04,1.02,-.6,51],[m4-.1,-2.9,1.14,3.6,-3.05,1.06,-.6,50],[d,-2.9,1.14,3.5,-3.05,1.07,-.6,50]];
 return{cam:fly(F,{hand:.12,blur:4,kick:[[E,.02]]}),mood:['glamp','gset',sm(l/E*1.1)],sc:[cl((cx+4)/7)*7-3.4,0,-.1],props:{sledU:SLED,arm:[cx,bump,cz,-.1+.03*jolt]},st:{hour:16.8,dusk:1},actors:[
  ...mama(t,{body:l>E-.25?[-2.2,2.2]:[-9,-1.2],see:ml,emo:[[0,'calm'],[E-.1,'shock'],[g4,'sus'],[m4,'calm']],f:{pitch:l>E?0:-9,...lip('M',t,{ms:1.9})}}),
  papaSit(cx+.02,cz+.44,1,{see:lk,body:[cx-.1,6],emo:[[0,'shock'],[E+.1,'sus'],[m4,'calm']],f:{pitch:-2+nod('P',t),...lip('P',t,{ms:1.9,my:.2,sb:.2})},lean:mv?4+2*Math.sin(t*20):jolt*8},{y:bump}),
  P('goshaU1',g.x,g.z,{mod:p=>{g.mod(p);if(mv)p.bow=26},say:'G',body:mv?[g.x-3,g.z]:[g.x-.9,g.z+3],see:mv?[g.x-3,g.z+.6]:[[0,[cx,1]],[g4-.1,'cam'],[G4+.12,[-3.4,.6]],[m4-.35,'cam']],emo:[[0,'grit'],[E+.1,'glad'],[G4+.1,'worry'],[m4-.1,'glad'],[m4+.7,'sad'],[M4,'bored']],f:{pitch:mv?-2:6,ears:mv?.2:.08+.4*Math.exp(-Math.abs(l-g4-.15)*5),...lip('G',t,{ms:1.7,sh:1})},
   ...(mv?{L:W([cx+.62,.63,cz+.18],{len:1.05}),R:W([cx+.62,.63,cz-.08],{len:1.05})}:l>g4-.1&&l<m4+.6?{L:{fk:[38,82,0],fw:[10,12],hand:'open'},R:{fk:[38,82,0],fw:[10,12],hand:'open'}}:{L:{fk:[12,-14,0]},R:{fk:[12,-14,0]}})},{key:'g'}),
  mv?dust(g.x+.25,.12,(l*2.4)%1*.6+.1,5,{c:'#ffe8c8',v:1.2}):null]}});

// ===== 4–5. ОДИН ДУБЛЬ ЗА СТОЛОМ: бабушка кормит и надевает вторую шапку → камера переезжает к деду → 25 лет за одну историю
const TB=[5.45,0,-.65],GP=[5.28,-1.5],DP=[6.06,-1.36],ST=[4.95,.775,-.5],NB=9;
s(LN.n3[0]-.42,{ph:'стол',set:'flat',take:'tab',sc:[5.2,0,-.6],props:{tab:TB,arm:[PX,0,-1.12,-.12]}},(l,d,t,L)=>{
 const b1=L('b1'),B1=L('b1',1),g5=L('g5'),b2=L('b2'),b3=L('b3'),B3=L('b3',1),d1=L('d1'),D1=L('d1',1),d2=L('d2'),D2_=L('d2',1),d3=L('d3'),D3=L('d3',1),HT=b3-.12,FL=D3+.12,LD=FL+.52;
 const tm=q=>q<=0?0:q*q*(3-2*q),y4=cl((l-d2+.1)/(D2_-d2+.15)),yr=4*(y4*y4*.35+y4*.65),gr=cl((l-d2)/(D2_-d2)),big=gr>.52;
 // тарелки: 3 уже стоят, остальные бабушка подаёт
 const t0_=.1,dt=.33,n0=3,k_=Math.max(0,(l-t0_)/dt),nP=Math.min(NB,n0+Math.floor(k_)),fr=nP<NB?k_%1:1,topY=ST[1]+nP*.028;
 // бабушка: стоит слева, потом подходит и прыгает, чтобы надеть шапку
 const gb=K(l,[[0,0],[HT-.52,0],[HT-.08,1,'io'],[HT+.18,1],[HT+.62,.12,'io']]),bx=mix(4.42,4.76,gb),bz=mix(-1.0,-1.5,gb),jp=cl((l-HT+.3)/.55),jy=jp>0&&jp<1?.42*4*jp*(1-jp):0;
 const hatY=1.43,on=l>=HT&&l<FL,carry=l>b2-.08&&l<HT,hy0=l<HT-.32?mix(.95,1.37,tm(cl((l-b2+.02)/.3)))+.03*Math.sin(l*14)*cl((HT-.4-l)*4):mix(1.37,hatY+.12,tm(cl((l-HT+.32)/.3))),hx=carry?mix(bx-.02,GP[0],tm(cl((l-HT+.3)/.26))):GP[0];
 const pl=[mix(4.55,ST[0],tm(cl(fr/.55))),mix(.95,topY+.03,tm(cl(fr/.55)))+.1*Math.sin(PI*cl(fr/.55))];
 const bL=carry||l<HT+.1&&l>HT-.3?W([hx-.24,(l<HT?hy0:hatY),bz+.1],{len:1.5}):HIP,bR=gb<.1&&nP<NB?W(fr<.6?[pl[0]-.12,pl[1],ST[2]-.12]:[mix(ST[0]-.12,4.5,(fr-.6)/.4),mix(topY+.05,.9,(fr-.6)/.4),-.7],{len:1.25}):carry||l<HT+.1&&l>HT-.3?W([hx+(l<HT-.4?.27:.2),(l<HT?hy0:hatY),bz+.12],{len:1.6}):{fk:[16,70,0],fw:[10,30],hand:'open'};
 // камера
 const F=[[0,4.82,1.2,2.15,4.88,1.02,-1.1,45],[B1,4.95,1.18,1.85,5.0,1.04,-1.2,44],[b2+.1,5.08,1.24,1.9,4.9,1.14,-1.35,46],[HT+.1,5.14,1.24,1.7,4.93,1.14,-1.4,46],[B3-.2,5.12,1.2,1.75,4.92,1.07,-1.35,46],[d1+.25,5.62,1.18,1.55,5.72,1.06,-1.35,45],[d2,5.5,1.18,1.6,5.66,1.06,-1.35,46],[D2_,6.05,1.14,1.72,5.64,1.02,-1.35,47],[d3+.2,6.08,1.14,1.6,5.68,1.04,-1.35,46],[D3,6.06,1.15,1.58,5.68,1.06,-1.35,46],[LD,6.0,1.18,1.66,5.68,1.12,-1.35,47],[d,5.98,1.18,1.62,5.68,1.12,-1.35,47]];
 const c=fly(F,{hand:.12,blur:4,kick:[[HT,.035],[LD,.02]]});
 const mood=l<d1?['gtab']:l<d2?['gtab','gset',sm((l-d1)/(d2-d1))]:['gset','gday',l>D2_?1:.5-.5*Math.cos(yr*PI*1.75)];
 // Гоша
 const wag=t*16,eat=l<B1,ear=l>D3-.08?mix(.05,1,sm((l-D3+.08)/.14)):on?.03:.08,uG=big?mix(.265,.29,sm((gr-.52)/.48)):mix(.268,.286,sm(gr/.52)),yG=big?mix(-.14,0,sm((gr-.52)/.48)):0;
 const hands={L:W([GP[0]-.17,.79,-1.18],{hand:'relax'}),R:eat?W([GP[0]+mix(.16,.06,.5+.5*Math.sin(wag)),mix(.8,.93,.5+.5*Math.sin(wag)),-1.16],{hand:'fist'}):W([GP[0]+.17,.79,-1.18],{hand:'relax'})};
 const Gf={blink:l>D1&&l<d3?undefined:l>HT-.05&&l<HT+.25?1:undefined,ears:[ear,ear],pitch:eat?-6+4*Math.sin(wag):l>d3?2:0,st:big?mix(.12,1,sm((gr-.52)/.44)):0,...lip('G',t,{ms:1.7,sh:0}),...(eat?{mouth:'flat',open:.3+.3*Math.sin(wag),ms:1.7}:{})};
 const sq=1-.25*Math.exp(-Math.max(0,l-HT)*8)*Math.cos(Math.max(0,l-HT)*20);
 const Go={say:'',see:[[0,'cam'],[g5-.1,[4.4,-.2]],[B3+.1,'cam'],[d1-.1,[6.4,-.6]],[d2+.8,'cam'],[d3,[6.4,-.6]],[D3+.7,'cam']],body:[5.35,3],emo:[[0,'worry'],[g5-.05,'grit'],[b2,'worry'],[HT+.25,'bored'],[d1,'glad'],[d2+.4,'bored'],[d2+2.2,'sus'],[d3+.1,'shock'],[D3+.2,'grit']],f:Gf,...hands,after:on?onHead(-.98+.02*Math.sin(t*3),.03*Math.sin(t*1.7),sq):undefined};
 // шапка летит деду
 const fq=(l-FL)/(LD-FL),fly_=fq>=0&&fq<1?D2(mix(GP[0],DP[0],fq),mix(1.42,1.62,fq)+.42*4*fq*(1-fq)*.6,-1.3,(g,w)=>{g.rotate(fq*6.28);hatK(g,w)},{u:.275,key:'hat'}):carry?D2(hx,hy0,bz+.2,(g,w)=>hatK(g,w),{u:.268*mix(.12,1,cl((l-b2+.08)/.16)),key:'hat'}):null;
 // борода растёт через стол до пола: лента в плоскости перед столом, верх совмещён с подбородком
 const bg=tm(gr),zB=.06,ch=[DP[0],1.0,DP[1]+.1],kk=(zB-c.p[2])/(ch[2]-c.p[2]),bx0=c.p[0]+(ch[0]-c.p[0])*kk,by0=c.p[1]+(ch[1]-c.p[1])*kk,bl=mix(.36*kk,by0-.02,bg);
 const beardD=l>d2-.05?D2(bx0,by0,zB,(g,w)=>{const Lb=bl/.2,W0=1.15*kk,sw=x=>.12*Math.sin(t*1.3+x*1.6)*x/3,n=9,A=[],Z=[];for(let i=0;i<=n;i++){const v=i/n,y=v*Lb,ww=W0*(.75+.5*Math.sin(v*2.2))*(1-.35*v*v);A.push([-ww+sw(y),y]);Z.push([ww+sw(y),y])}const pth=()=>{g.beginPath();g.moveTo(...A[0]);for(const q of A)g.lineTo(...q);const e=A[n],f=Z[n];for(let i=1;i<6;i++)g.lineTo(mix(e[0],f[0],i/6),Lb+(i%2?.42:.1)*Math.min(1,Lb));for(const q of[...Z].reverse())g.lineTo(...q)};pth();const gA=(c,z)=>{const G=g.createLinearGradient(0,.1,0,z);G.addColorStop(0,c+'00');G.addColorStop(1,c);return G};g.fillStyle=gA('#f4f0fc',.8);g.lineJoin='round';g.fill();ink(g,w,gA('#2c0865',.9));g.save();pth();g.clip();for(let i=-4;i<=4;i++){g.beginPath();for(let j=0;j<=8;j++){const y=j/8*(Lb+.3);g[j?'lineTo':'moveTo'](i*W0*.22+sw(y)+.05*Math.sin(y*3+i),y)}ink(g,i%2?.05:.08,gA(i%2?'#a8a4c4':'#ffffff',.9))}g.restore()},{u:.2,key:'beard',blur:.01}):null;
 const stack=D2(ST[0],ST[1],ST[2],(g,w)=>{for(let i=0;i<nP;i++)plate(g,w*.8,-i*.17-.05,.05*Math.sin(i*2.3)+.012*i*Math.sin(t*2.2)*(nP>5?1:.3))},{u:.165,key:'st'});
 return{cam:c,mood,st:{hour:l<d2?18+l*.2:12.3+yr*24,dusk:l<d1?1:l<d2?1:.5+.5*Math.cos(yr*PI*1.75),year:yr},actors:[
  P(big?'goshaBig':'goshaU1',GP[0],GP[1],Go,{u:uG,y:yG,key:big?'big2':'g'}),
  P('a_ded',DP[0],DP[1],{hip:[0,1.7],feet3:[[-.45,0,-.2,1,0,1.0],[.45,0,.2,1,0,1.0]],say:'',see:[[0,'cam'],[d1-.3,[5.3,.2]],[D1,[5.4,2.6]],[d3-.1,[5.3,-.3]]],body:[5.8,3],emo:[[0,'calm'],[d1,'think'],[d2,'glad'],[d3-.1,'sus'],[LD,'shock']],L:l>d2&&l<D2_?W([DP[0]-.24+.05*Math.sin(t*9),.9+.07*Math.sin(t*7+1),-1.04],{hand:'open'}):W([DP[0]-.2,.79,-1.06],{hand:'relax'}),R:l>d1&&l<D2_?W([DP[0]+.27+.04*Math.sin(t*8+2),.92+.08*Math.sin(t*6),-1.02],{hand:'open'}):W([DP[0]+.2,.79,-1.06],{hand:'relax'}),f:{pitch:(l<d1?-6:2)+nod('D',t),lid:l<d1?.7:undefined,...lip('D',t,{ms:1.9,my:.2,sb:.2})},after:l>=LD?onHead(-1.15,.08,1-.3*Math.exp(-(l-LD)*8)*Math.cos((l-LD)*22)):undefined},{key:'ded'}),
  l<D1+.4?P('a_baba',bx,bz,{say:'',see:[[0,[5.4,-.9]],[g5,[5.6,-1.2]],[B3-.6,[6.0,-.6]]],body:[bx+.55,bz+1.2],emo:[[0,'glad'],[g5-.05,'sus'],[b2,'grit'],[HT+.1,'glad']],L:bL,R:bR,f:{pitch:4+nod('B',t),...lip('B',t,{ms:1.9,my:.06})}},{y:jy,key:'baba'}):null,
  gb<.1&&nP<NB&&fr<.55?D2(pl[0],pl[1],ST[2]+.02,(g,w)=>plate(g,w*.8,0),{u:.165,key:'pl'}):null,stack,fly_,beardD]}});

// ===== 6. ТРИДЦАТЬ ПЯТЬ: взрослый бежит той же дорогой, бьётся о лампу
s(LN.s1[0]-1.95,{ph:'35',set:'flat',mood:['gday'],take:'run35',props:{sledU:SLED,arm:[PX,0,-1.12,-.12]}},(l,d,t,L)=>{const m5=L('m5'),M5=L('m5',1),E=m5-.12,HI=E*.5,g=runner([[-.35,E,[3.0,-.1],[.9,-.42],[-.6,-.42],[-2.55,.0]]],.29,2.08)(l),tx=l-HI,hp=cl((tx+.26)/.52),y=hp>0&&hp<1?.5*4*hp*(1-hp):0,sl=tx>0?.62*Math.exp(-tx*.9)*Math.sin(tx*6.5):0;
 return{cam:fly([[0,1.0,1.28,3.2,1.35,1.2,-.4,52],[HI,-.05,1.36,3.15,-.1,1.36,-.45,53],[E,-1.75,1.3,3.1,-3.1,1.12,-.7,53],[m5+.5,-1.95,1.28,2.75,-3.25,1.14,-.7,51],[d,-2.05,1.28,2.55,-3.28,1.16,-.7,50]],{hand:.15,blur:4,kick:[[HI,-.03],[E,.015]]}),sc:[cl((g.x+4)/7)*7-4,0,-.2],st:{hour:9.1,lamp:-sl},actors:[
  ...mama(t,{body:l>E-.3?[-2.0,1.6]:[-9,-1.2],see:l>E-.3?[-2.3,.3]:[-6,-.4],emo:[[0,'calm'],[E-.2,'shock'],[m5+.6,'glad']],f:{pitch:(l>E-.3?6:-9)+nod('M',t),...lip('M',t,{ms:2})}},'mamaOld'),
  P('goshaBig',g.x,g.z,{mod:g.mod,body:g.th!==null?[g.x+3*Math.sin(g.th*D),g.z+3*Math.cos(g.th*D)]:[-3.4,.6],see:g.mv?(l<HI?'cam':[g.x-3,g.z+1.4]):[[0,[-5,.35]],[M5-.3,[-4,1.6]],[M5-.2,[-2.6,2.4]],[M5-.1,'cam']],emo:[[0,'glad'],[HI,'shock'],[HI+.35,'grit'],[E,'worry'],[m5+.7,'shock'],[M5,'joy']],f:{pitch:g.mv?4:2,ears:[.25+.15*Math.sin(t*20)*(g.mv?1:0)+(tx>0?.4*Math.exp(-tx*4):0),.25],...lip('N',t,{ms:1.75,my:.17,sb:.16})},L:{fk:[14,-15,0],fw:[0,8]},R:{fk:[14,-15,0],fw:[0,8]}},{y,key:'big'}),
  tx>0&&tx<.6?A.burst(g.x,2.05,-.4,tx,7,{c:'#ffd34d',v:5,draw:(g,i)=>{g.beginPath();for(let j=0;j<10;j++){const a=j*PI/5,q=j%2?.1:.24;g.lineTo(Math.sin(a)*q,-Math.cos(a)*q)}g.closePath();g.fillStyle='#ffd34d';g.fill();ink(g,.05)}}):null]}});

// ===== 7. ФИНАЛ: та же дверь, тот же снег. Сын. Дверь закрывается, и последний кадр = первый
s(END,{ph:'финал',set:'porch',mood:['gporch'],take:'end',sc:[0,0,0]},(l,d,t,L)=>{const s1=L('s1'),S1=L('s1',1),a1=L('a1'),A1=L('a1',1),OP=.12,CL=A1+.34,zz=K(l,[[0,-1.4],[OP+.12,-1.4],[OP+.62,-.42,'out'],[A1+.06,-.42],[CL,-1.42,'io'],[d,-1.42]]),bz=K(l,[[0,-1.6],[s1-.55,-1.55],[s1-.05,-.2,'out'],[A1+.06,-.2],[CL-.04,-1.36,'io'],[d,-1.36]]),up=.07,SX=.62,HX=.17,flap=.16+.1*nz(t*3.2,1),pull=l>s1-.05&&l<a1?.03*Math.sin(t*15)*cl((s1+1.1-l)*3):0;globalThis.POP=true;
 const F=[[0,.08,1.2,2.9,.0,1.12,-.1,45],[OP+.7,.26,1.36,1.8,.13,1.34,-.45,41],[s1-.4,.28,1.38,1.7,.13,1.36,-.42,40],[s1+.15,.2,1.02,2.15,.06,1.0,-.35,44],[S1+.1,.2,1.0,2.1,.05,1.0,-.35,44],[a1-.15,.12,1.22,2.0,.0,1.15,-.42,42],[A1,.14,1.26,1.9,.02,1.2,-.42,41],[CL,.09,1.24,2.5,.0,1.16,-.15,44],[d,.08,1.2,3.05,.0,1.12,-.1,45]];
 const hand=[-.13,.56,zz+.16];
 return{cam:fly(F,{hand:.2,blur:5,kick:[[OP+.06,.03],[CL+.12,.03]]}),props:{sledU:[SX,gd[0]+up,zz-.02,-.08]},st:{door:K(l,[[0,.3],[OP+.16,1.86,'out'],[OP+.5,1.72],[CL-.06,1.74],[CL+.14,.0,'in'],[d,.0]])},insert:snowIn(l+3,.85,{v:2.0}),actors:[
  P('goshaBig',HX,zz,{body:[.4,6],see:[[0,'cam'],[s1-.05,[-.6,1.0]],[S1+.62,'cam']],emo:[[0,'awe'],[.8,'glad'],[s1-.05,'sus'],[S1+.1,'shock'],[S1+.62,'bored'],[a1,'smirk']],f:{ears:[flap+.3*Math.exp(-l*3),flap+.05*nz(t*4,5)],blink:l<s1-.1&&l>.95?.9:undefined,pitch:K(l,[[0,4],[.9,12],[s1-.15,12],[s1+.1,-22],[S1+.5,-22],[S1+.75,-2]])+nod('A',t),...lip('A',t,{ms:1.8,my:.17,sb:.2})},L:l>s1-.1?W([hand[0]+pull,hand[1]+pull,hand[2]],{hand:'relax'}):{fk:[20,14,0],fw:[8,20],hand:'relax'},R:W([SX-.02,.855+up,zz+.1],{len:1.15})},{y:gd[0],key:'big'}),
  l>s1-.5?P('goshaSon',-.33,bz,{body:[-.1,2.5],see:l<a1-.1?[.3,.35]:[[0,[.3,.35]],[A1-.35,'cam']],emo:[[0,'joy'],[S1+.1,'glad'],[a1+.4,'worry'],[A1-.3,'bored']],f:{ears:[.14+.08*Math.sin(t*5),.14],pitch:l<A1-.35?20:0,...lip('S',t,{ms:1.7})},R:W([hand[0]-.03+pull,hand[1]-.03+pull,hand[2]+.03],{hand:'wrap',len:1.1}),L:{fk:[14,30,0],fw:[10,20],hand:'relax'}},{y:gd[0],key:'son'}):null,
  breath(.19,1.33,zz+.35,l-1.0)]}});
export const DUR=END,SHOTS=SH,shotAt=part(SH,DUR,WD);

export{sm,runner,snowIn,steam,breath};
