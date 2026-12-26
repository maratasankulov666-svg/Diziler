// ШОРТС «ГОША» №2 «ЭТО ДЛЯ ГОСТЕЙ» (ep=gs2). Сценарий: gosha_shorts/videos/s02_gosti/SCRIPT.md. Усы-щётка: brush.js (f.br, f.brT, f.brD)
import{LN,WL,W as WD,END,ENV}from'./words_gs2.js';import*as A from'./ep11u.js';import{sm,runner,snowIn,steam}from'./gs01.js';import{brushD}from'./brush.js';
const{P,K,mix,cl,nz,ink,D2,PI,fly,cord,HIP,W,dust,part}=A,I='#2c0865',D=PI/180;
const SH=[];let t0=0;const s=(b,o,f)=>{const a0=t0,L=(n,e=0)=>LN[n][e]-a0;SH.push({b,ph:o.ph||'',fx:[],...o,f:(l,d,t)=>({...o,...f(l,d,t,L)})});t0=b};
const word=(n,re,k=0)=>{const q=WD.find(w=>w[4]==n&&re.test(w[2]));return q?q[k]:LN[n][1]};
// РОТ ПО ГРОМКОСТИ
const envA=(c,t)=>{const q=ENV[c];if(!q)return 0;const x=t*25,i=x|0;return mix(+q[i]||0,+q[i+1]||0,x-i)/9};
const spk=(c,t)=>Object.entries(LN).some(([n,[a,b]])=>WL[n]==c&&t>a-.05&&t<b+.06);
const LP={G:[1.7,0],M:[1.95,0],P:[1.9,.2],B:[1.9,.06],D:[1.9,.2],Z:[1.7,0],T:[1.8,0]};
const lip=(c,t,o={})=>{const[ms,my]=LP[c],v={ms:1.15,my:o.my??my,sb:.03};if(!spk(c,t))return v;const e=envA(c,t),w=.5+.5*Math.sin(t*2*PI*5.6);return{...v,ms,sb:.2,mouth:o.sh?'scream':'flat',happy:0,open:cl(.16+.62*e+.3*w*(.3+e),.16,1)}};
const nod=(c,t)=>spk(c,t)?7*envA(c,t):0;
// жуёт
const chew=(t,k=0)=>({mouth:'flat',open:.16+.26*Math.max(0,Math.sin(t*13+k)),ms:1.5,happy:0});
// усатый гость: рот чуть ниже щётки
const BR=(k=1,o={})=>({br:k,...o});
// ===== РЕКВИЗИТ
const COL=['#e8323e','#ffc23a','#2f8fe0','#3fa05a','#ff7ab0','#8a5fd0','#ff8a3a'];
const candyD=(g,w,c,k=1)=>{g.save();g.scale(k,k);for(const q of[-1,1]){g.beginPath();g.moveTo(q*.24,0);g.lineTo(q*.52,-.17);g.lineTo(q*.46,0);g.lineTo(q*.52,.17);g.closePath();g.fillStyle=c;g.fill();ink(g,w*.8)}g.beginPath();g.ellipse(0,0,.3,.2,0,0,7);g.fillStyle=c;g.fill();ink(g,w*.8);g.beginPath();g.ellipse(-.06,-.07,.14,.05,-.2,0,7);g.fillStyle='rgba(255,255,255,.75)';g.fill();for(const q of[-.1,.1]){g.beginPath();g.moveTo(q,-.17);g.lineTo(q+.05,.17);ink(g,.04,'rgba(255,255,255,.65)')}g.restore()};
const PILE=[[-.5,-.62,.3],[.02,-.66,-.2],[.52,-.62,.5],[-.27,-.9,-.4],[.28,-.9,.2],[0,-1.14,-.1],[-.62,-.84,1.1],[.62,-.86,-1]];
const vaseD=(g,w,n,t=0)=>{for(let i=0;i<Math.min(n,8);i++){const q=n==1?[.02,-.84,-.2]:PILE[i];g.save();g.translate(q[0],q[1]);g.rotate(q[2]);candyD(g,w,COL[i%7]);g.restore()}
 g.beginPath();g.ellipse(0,0,.42,.1,0,0,7);g.fillStyle='rgba(190,224,250,.9)';g.fill();ink(g,w*.8);g.beginPath();g.rect(-.08,-.3,.16,.28);g.fillStyle='rgba(214,238,255,.9)';g.fill();ink(g,w*.7);
 const b=()=>{g.beginPath();g.moveTo(-.95,-.72);for(let i=0;i<=8;i++)g.lineTo(-.95+i*.2375,-.72+(i%2?-.07:.03));g.bezierCurveTo(.82,-.32,.4,-.24,0,-.24);g.bezierCurveTo(-.4,-.24,-.82,-.32,-.95,-.72);g.closePath()};b();g.fillStyle='rgba(176,216,250,.62)';g.fill();g.save();b();g.clip();for(let i=-4;i<=4;i++)for(const k of[-1,1]){g.beginPath();g.moveTo(i*.24,-.8);g.lineTo(i*.24+k*.34,-.2);ink(g,.028,'rgba(255,255,255,.85)')}g.restore();b();ink(g,w);
 const q=.5+.5*Math.sin(t*4);star(g,-.7,-.62,(n?.2:.5)*q);star(g,.62,-.5,(n?.16:.42)*(1-q))};
const star=(g,x,y,r)=>{if(r<.02)return;g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q=i%2?r*.22:r;g.lineTo(x+Math.sin(a)*q,y-Math.cos(a)*q)}g.closePath();g.fillStyle='#fff';g.fill()};
const cupD=(g,w,t,k=1)=>{g.beginPath();g.ellipse(0,0,.5,.12,0,0,7);g.fillStyle='#fff';g.fill();ink(g,w*.8);g.beginPath();g.arc(.36,-.3,.14,-1.4,1.5);ink(g,.1+w*.7);g.beginPath();g.arc(.36,-.3,.14,-1.4,1.5);ink(g,.08,'#fff');g.beginPath();g.moveTo(-.34,-.52);g.quadraticCurveTo(-.32,-.06,0,-.05);g.quadraticCurveTo(.32,-.06,.34,-.52);g.closePath();g.fillStyle='#fff';g.fill();ink(g,w*.8);for(const x of[-.16,.04,.2]){g.beginPath();g.arc(x,-.28,.055,0,7);g.fillStyle='#e8323e';g.fill()}g.beginPath();g.ellipse(0,-.52,.34,.085,0,0,7);g.fillStyle=k?'#b85a1e':'#fff';g.fill();ink(g,w*.7)};
const potD=(g,w)=>{g.beginPath();g.moveTo(.5,-.3);g.quadraticCurveTo(.86,-.3,.96,-.78);g.lineTo(1.1,-.74);g.quadraticCurveTo(1.04,-.02,.46,-.04);g.closePath();g.fillStyle='#fff';g.fill();ink(g,w);g.beginPath();g.arc(-.62,-.38,.27,.9,5.4);ink(g,.14+w);g.beginPath();g.arc(-.62,-.38,.27,.9,5.4);ink(g,.12,'#e8323e');g.beginPath();g.ellipse(0,-.36,.62,.46,0,0,7);g.fillStyle='#fff';g.fill();ink(g,w);for(let i=0;i<5;i++){const a=i*1.257;g.beginPath();g.arc(Math.cos(a)*.15,-.34+Math.sin(a)*.15,.1,0,7);g.fillStyle='#e8323e';g.fill()}g.beginPath();g.arc(0,-.34,.08,0,7);g.fillStyle='#ffc23a';g.fill();g.beginPath();g.ellipse(0,-.78,.3,.09,0,0,7);g.fillStyle='#e8323e';g.fill();ink(g,w*.8);g.beginPath();g.arc(0,-.9,.08,0,7);g.fillStyle='#ffc23a';g.fill();ink(g,w*.8)};
const slipD=(g,w)=>{for(const x of[-.55,.55]){g.beginPath();g.ellipse(x,-.1,.44,.2,0,0,7);g.fillStyle='#8a4aa0';g.fill();ink(g,w);g.beginPath();g.moveTo(x-.42,-.12);g.quadraticCurveTo(x,-.74,x+.42,-.12);g.quadraticCurveTo(x,.1,x-.42,-.12);g.fillStyle='#ff7ab0';g.fill();ink(g,w);for(let i=0;i<9;i++){const a=i*.7;g.beginPath();g.arc(x+Math.cos(a)*.11,-.42+Math.sin(a)*.11,.08,0,7);g.fillStyle='#fff6ea';g.fill()}}};
const cakeD=(g,w)=>{g.beginPath();g.ellipse(0,0,.95,.2,0,0,7);g.fillStyle='#e8ecf8';g.fill();ink(g,w);g.beginPath();g.moveTo(-.72,-.62);g.lineTo(-.72,-.06);g.quadraticCurveTo(0,.14,.72,-.06);g.lineTo(.72,-.62);g.closePath();g.fillStyle='#ffd8a0';g.fill();ink(g,w);g.beginPath();g.moveTo(-.72,-.3);g.quadraticCurveTo(0,-.1,.72,-.3);ink(g,.1,'#e8323e');g.beginPath();g.moveTo(-.74,-.64);for(let i=0;i<=6;i++)g.quadraticCurveTo(-.74+(i+.5)*.211-.1,-.2-.08*(i%2),-.74+(i+1)*.211,-.52);g.lineTo(.74,-.64);g.closePath();g.fillStyle='#fff';g.fill();ink(g,w*.8);g.beginPath();g.ellipse(0,-.64,.74,.17,0,0,7);g.fillStyle='#fff';g.fill();ink(g,w);for(let i=0;i<5;i++){g.beginPath();g.arc(-.48+i*.24,-.72+.04*(i%2),.1,0,7);g.fillStyle='#e8323e';g.fill();ink(g,w*.6)}};
const VS=.2;export const vase=(x,y,z,n,k='vase')=>D2(x,y,z,(g,w)=>vaseD(g,w,n,A.T()),{u:VS,key:k}),cup=(x,z,k='cup',f=1)=>D2(x,.775,z,(g,w)=>cupD(g,w,A.T(),f),{u:.16,key:k});
// стол, кресло, щётка на табурете
const TB=[5.1,0,-.35],ARM=[2.72,0,-1.12,-.1],TY=.775,FL={tab:TB,arm:ARM},brushO=(k='bro')=>D2(.88,.5,-2.05,(g,w)=>brushD(g,w*.9),{u:.2,key:k});
const hands=(x,z,o=.17)=>({L:W([x-o,.79,z],{hand:'relax'}),R:W([x+o,.79,z],{hand:'relax'})});

// ===== 1. ХУК: сын во главе стола с усами из щётки, мама на «вы»
s(LN.m1[0]-.75,{ph:'хук',set:'flat',mood:['gtab'],props:FL,st:{hour:18.6,dusk:1},sc:[5,0,-.6],take:'hook'},(l,d,t,L)=>{
 const N=L('n1'),N1=L('n1',1),VY=word('n1',/вы/i)-t+l,m0=L('m0'),M0=L('m0',1),HX=5.08,HZ=-1.22,y=.1;
 const pv=K(l,[[0,0],[.62,1,'io']]),vp=[mix(5.5,5.36,pv),mix(1.02,TY,pv)+.05*Math.sin(PI*pv),mix(-.62,-.2,pv)];
 const pour=l>.35&&l<N+2.3||l>m0+.2,tp=[4.7,.98+.012*Math.sin(t*3),-.52],tilt=K(l,[[.1,0],[.4,.62,'io'],[N+2.2,.62],[N+2.5,0,'io'],[m0,0],[m0+.25,.62,'io']]);
 const T_=K(l,[[0,.0],[VY-.25,.0],[VY+.05,.75,'out'],[VY+.55,.9],[VY+.7,0,'io'],[d,0]]),slap=K(l,[[VY+.2,0],[VY+.55,1,'io'],[M0-.1,1],[M0+.2,0,'io']]);
 const F=[[0,5.3,1.02,.62,5.36,.94,-.3,42],[.5,5.28,1.05,.8,5.3,.98,-.4,42],[N+.25,5.08,1.22,2.5,5.06,1.05,-.9,46],[N+2.2,4.95,1.22,2.35,5.06,1.07,-.9,45],[VY-.2,5.08,1.26,1.35,5.08,1.2,-1.2,42],[VY+.7,5.08,1.26,1.25,5.08,1.2,-1.2,42],[m0+.1,5.0,1.24,2.0,4.84,1.14,-1,46],[d,4.98,1.24,1.9,4.82,1.14,-1,46]];
 return{cam:fly(F,{hand:.15,blur:6,kick:[[.62,.01],[VY+.05,.02]]}),actors:[
  P('goshaU1',HX,HZ,{say:'',body:[5.1,3],see:[[0,'cam'],[.9,[4.4,.6]],[1.9,[5.9,.4]],[N+2.6,'cam'],[m0-.05,[4.3,.2]],[M0,'cam']],emo:[[0,'smirk'],[VY-.2,'shock'],[VY+.65,'worry'],[M0,'glad']],...hands(HX,-.9),...(slap>.02?{R:W([mix(HX+.17,HX+.12,slap),mix(.79,1.2,slap),mix(-.9,HZ+.33,slap)],{hand:slap>.5?'flat':'relax'})}:{}),f:{...BR(1),brT:T_,pitch:l>M0?10*Math.max(0,Math.sin((l-M0)*13)):4,ears:.08,blink:l>VY-.3&&l<VY+.6?0:undefined}},{y,key:'g'}),
  P('m3',4.38,-1.12,{say:'',body:[5.2,1.2],see:[[0,[4.95,-.1]],[N,[5.1,-.9]],[N+2.5,[5.1,-.9]]],emo:[[0,'glad'],[m0,'joy']],mod:p=>{p.bow=9+7*Math.sin(cl(l-m0+.1)*PI)},L:{fk:[18,60,0],fw:[10,30],hand:'flat'},R:W([tp[0]-.1,tp[1]+.02,tp[2]-.02],{len:1.2}),f:{pitch:6+nod('M',t),...lip('M',t)}},{key:'m3'}),
  P('a_papa',5.84,-1.14,{say:'',body:[5.2,1.4],see:[[0,[5.4,-.2]],[.8,[5.1,-.9]]],emo:'glad',mod:p=>{p.bow=14*(1-pv)+8+4*Math.sin(t*2)},...(l<.75?{L:W([vp[0]-.1,vp[1]+.03,vp[2]-.03],{len:1.3}),R:W([vp[0]+.12,vp[1]+.03,vp[2]-.03],{len:1.3})}:{L:HIP,R:{fk:[22,60,0],fw:[10,40],hand:'flat'}}),f:{pitch:8,...lip('P',t)}},{key:'papa'}),
  vase(...vp,8),cup(4.86,-.36),steam(4.86,.9,-.37,.35),
  D2(...tp,(g,w)=>{g.save();g.rotate(tilt);potD(g,w);g.restore()},{u:.19,key:'pot'}),
  pour&&tilt>.5?cord(tp[2]+.02,[[4.835,1.0],[4.86,.94],[4.86,.87]],.022,{col:'#b85a1e',hi:0,key:'tea'}):null]}});

// ===== 2. ЧАС НАЗАД: рука тянется к вазе. «А ты не гость». Гоша смотрит на дверь → щётка
const G2=[5.14,-1.04];
s(LN.m3[0]-1.5,{ph:'нельзя',set:'flat',mood:['gday'],props:FL,st:{hour:13.2},take:'no'},(l,d,t,L)=>{
 const m1=L('m1'),M1=L('m1',1),SW=word('m1',/это/i)-t+l,g1=L('g1'),G1=L('g1',1),m2=L('m2'),M2=L('m2',1),WH=M2+.5,BR_=WH+.42,GR=WH+1.15,ph2=l>WH+.22;
 const rc=K(l,[[0,.15],[m1-.02,.92,'io'],[m1+.05,.92],[m1+.22,.8],[G1+.1,.8],[G1+.35,0,'io']]),h=[mix(5.36,5.5,rc),mix(.84,1.0,rc),mix(-.75,-.26,rc)];
 const back=l<SW,F=[[0,5.38,1.08,.75,5.42,.98,-.4,42],[m1,5.34,1.12,.95,5.38,1.02,-.5,43],[m1+.35,5.0,1.22,1.75,5.0,1.1,-1.1,46],[M1,5.0,1.22,1.7,5.0,1.12,-1.1,46],[g1+.1,5.12,1.2,1.35,5.16,1.14,-1.0,43],[m2,5.05,1.24,1.5,5.02,1.16,-1.1,45],[WH,5.1,1.22,1.15,5.16,1.16,-1.0,42],[BR_+.1,1.35,1.1,.6,.95,.72,-2.0,38],[GR,1.12,.86,-.55,.9,.58,-2.05,34],[d,1.08,.84,-.62,.9,.6,-2.05,34]];
 const gq=K(l,[[GR-.3,0],[GR,1,'out'],[GR+.12,1],[d,2,'io']]),bh=gq<=1?[mix(.5,.76,gq),mix(.8,.53,gq),-1.86]:[mix(.76,.42,gq-1),mix(.53,.98,gq-1),-1.86],took=l>GR+.08;
 return{cam:fly(F,{hand:.12,blur:6,kick:[[m1+.04,.025],[GR+.08,.01]],sm:.1}),sc:ph2?[1,0,-1.9]:[5,0,-.7],actors:ph2?[
   l>BR_-.02&&P('goshaU1',.2,-1.62,{say:'',body:[.9,-1.2],see:[.88,-2.0],emo:'smirk',L:HIP,R:W([bh[0]-.04,bh[1]+.02,bh[2]],{len:1.35,hand:'wrap'}),f:{pitch:8,ears:.12}},{key:'g'}),
   took?D2(bh[0]+.1,bh[1]+.02,bh[2]+.03,(g,w)=>brushD(g,w*.9),{u:.2,key:'bro'}):brushO()]:[
  P('m3',4.5,-1.72,{say:'',body:back?[4.6,-6]:[5.0,2],turn:undefined,see:back?[4.8,-6]:l<g1||l>m2-.1?[5.3,-.2]:[5.3,-.4],emo:[[0,'calm'],[SW,'sus'],[m2,'bored']],L:back?{fk:[16,60,0],fw:[10,40],hand:'flat'}:HIP,R:back?W([4.78+.1*Math.sin(t*7),1.38+.06*Math.cos(t*7),-2.1],{hand:'flat',len:1.3}):HIP,f:{pitch:nod('M',t),...lip('M',t)}},{key:'m3'}),
  P('goshaU1',G2[0],G2[1],{say:'',body:[5.2,3],see:[[0,[5.56,.2]],[m1+.02,'cam'],[SW+.1,[4.6,-1.2]],[g1-.1,'cam'],[m2,[4.6,-1.2]],[M2+.12,'cam'],[WH-.16,[1.5,.2]]],emo:[[0,'glad'],[m1+.02,'shock'],[SW+.3,'worry'],[g1,'sad'],[M2+.1,'bored'],[WH-.16,'smirk']],L:W([4.98,.79,-.86],{hand:'relax'}),R:W(h,{hand:rc>.3?'open':'relax',len:1.25}),f:{pitch:l<m1?12:3+nod('G',t),ears:l>m1?.08+.45*Math.exp(-(l-m1)*4):.08,...lip('G',t)}},{key:'g'}),
  vase(5.56,TY,-.2,8)]}});

// ===== 3. НА ПОРОГЕ: усы, звонок, «Гости»
s(LN.n2[0]-.45,{ph:'гости',set:'porch',mood:['gporch'],sc:[0,0,.2],take:'bell'},(l,d,t,L)=>{const m3=L('m3'),M3=L('m3',1),g2=L('g2'),G_2=L('g2',1),m4=L('m4'),M4=L('m4',1),OP=m4-.32,BE=m3-.72,gx=-.3,gz=.38;
 const st=K(l,[[0,0],[.42,1,'io'],[.5,1],[.62,1.12],[.72,1]]),br=l>.44,be=K(l,[[BE-.35,0],[BE,1,'io'],[BE+.22,1],[BE+.5,0,'io']]);
 const F=[[0,-.12,1.24,1.75,-.26,1.2,.3,38],[.55,-.1,1.24,1.7,-.24,1.2,.3,38],[BE,.24,1.24,2.35,.14,1.16,.1,43],[g2,-.02,1.24,1.95,-.12,1.18,.2,40],[G_2,.0,1.24,1.85,-.12,1.18,.2,40],[OP+.25,.14,1.26,2.9,.02,1.14,-.1,43],[d,.12,1.26,2.6,.02,1.18,-.2,42]];
 return{cam:fly(F,{hand:.2,blur:5,kick:[[.5,.012],[BE,.008],[OP+.05,.03]]}),st:{door:K(l,[[0,0],[OP,0],[OP+.24,1.86,'out'],[OP+.5,1.74],[d,1.76]])},insert:snowIn(l+2,.8,{v:1.6}),actors:[
  P('goshaU1',gx,gz,{say:'',body:l<OP?[.35,3]:[.4,1.6],see:[[0,'cam'],[BE-.3,[.58,.2]],[BE+.45,'cam'],[m3-.02,[.35,-.2]],[g2-.12,[.9,1.7]],[G_2+.02,'cam'],[OP+.05,[.3,-.4]]],emo:[[0,'focus'],[.55,'smirk'],[m3,'shock'],[g2-.15,'grit'],[G_2,'worry'],[m4,'smirk']],
   L:{fk:[14,-10,0],hand:'relax'},R:st<1.001&&l<.9&&l<.8?W([mix(-.05,gx+.03,Math.min(1,st)),mix(.8,1.16,Math.min(1,st)),gz+.34],{hand:'flat'}):be>.02?W([mix(gx+.2,.55,be),mix(.8,1.2,be),mix(gz+.2,.24,be)],{hand:'1',len:1.5}):{fk:[14,-10,0],hand:'relax'},
   f:{...(br?BR(1):{}),ears:.12+.06*nz(t*3,2)+(l>m3?.4*Math.exp(-(l-m3)*5):0),pitch:3+nod('G',t),...lip('G',t),my:.16}},{y:.012,key:'g'}),
  !br?D2(mix(-.05,gx+.03,st),mix(.86,1.17,st),gz+.4,(g,w)=>brushD(g,w*.9),{u:.24,key:'bro'}):null,
  l>OP-.1?P('m3',.2,K(l,[[OP-.1,-1.1],[OP+.3,-.52,'out'],[d,-.5]]),{say:'',body:[-.1,3],see:[-.3,.9],emo:[[0,'shock'],[m4+.25,'joy']],L:l>m4+.55?{fk:[58,44,0],fw:[10,10],hand:'open'}:HIP,R:l>m4+.55?{fk:[34,80,0],fw:[20,20],hand:'open'}:HIP,mod:p=>{p.bow=10*sm((l-m4-.5)*3)*(1+.4*Math.sin(l*9))},f:{pitch:4+nod('M',t),...lip('M',t)}},{y:.012,key:'m3'}):null]}});

// ===== 4. ПРИЁМ ОДНИМ ДУБЛЕМ: тапочки → хрусталь → папа встал с кресла
const PS=.42/A.ROLE.a_papa[2];
s(LN.p1[1]+.3,{ph:'приём',set:'flat',mood:['glamp'],props:{tab:TB},st:{hour:14.1},take:'tour'},(l,d,t,L)=>{const n2=L('n2'),N2=L('n2',1),n3=L('n3'),N3=L('n3',1),n4=L('n4'),UPW=word('n4',/встал/i)-t+l,p1=L('p1'),P1=L('p1',1),A1=N2-.1,B1=N3+.25;
 const gg=runner([[n3-.1,B1+.35,[.12,-1.5],[.5,-.7],[1.75,-.15]]],.268)(l),slip=K(l,[[0,0],[.35,1,'out']]);
 // мама: поставила тапочки, проносит хрусталь
 const mm=runner([[A1-.3,n3+.1,[-.52,-1.0],[.2,.1],[1.35,.42]],[N3-.12,N3+.75,[1.35,.42],[2.6,.7],[4.1,.45]]],.29,2.08)(l),car=l>A1-.2;
 // папа: спит в кресле → глаза → встаёт вместе с креслом → кресло падает
 const up=K(l,[[n4+.35,0],[UPW-.1,.12],[UPW+.55,.62,'io'],[UPW+1.0,1,'out']]),sh=l>n4+.3&&l<UPW+.8?.012*Math.sin(l*48):0,stuck=K(l,[[UPW-.05,0],[UPW+.55,.2,'io'],[UPW+.72,.22],[UPW+.86,0,'in']]),PXx=ARM[0],pz=-.66+.25*up;
 const F=[[0,.1,.66,1.15,.0,.52,-1.1,47],[n2+.6,.12,.68,1.05,.0,.56,-1.1,46],[A1+.2,.55,1.12,2.0,.4,1.02,-.6,47],[n3+.15,1.35,1.2,2.2,1.36,1.12,.4,44],[N3-.1,1.45,1.2,2.1,1.46,1.13,.4,44],[B1+.35,2.2,1.18,2.7,2.4,1.02,-.6,46],[n4+.45,2.5,1.12,1.95,2.66,1.0,-.8,43],[UPW+.5,2.5,1.02,2.05,2.6,1.05,-.8,46],[UPW+1.1,2.35,1.02,2.6,2.42,1.05,-.7,46],[p1-.1,2.3,1.16,2.5,2.4,1.1,-.7,45],[d,2.28,1.18,2.3,2.36,1.12,-.7,45]];
 const c=fly(F,{hand:.14,blur:5,kick:[[UPW+.86,.035]],sm:.1}),hold=[mm.x+.02,.84+.02*Math.sin(l*9),mm.z+.26];
 return{cam:c,sc:[cl((c.l[0])/5)*5,0,-.5],props:{tab:TB,arm:[ARM[0]+sh,stuck,ARM[2]+stuck*.25,ARM[3],stuck*.5]},actors:[
  P('goshaU1',gg.x,gg.z,{mod:gg.mod,say:'',body:gg.mv?[gg.x+2,gg.z+1]:l<n3?[.2,3]:[2.4,1.6],see:l<n3-.1?[[0,[.15,-.6]],[n2+.9,[-.4,-.4]]]:gg.mv?[[0,[mm.x+1,mm.z]]]:[[B1,[ARM[0],-.9]],[UPW+1.2,'cam'],[p1,[ARM[0],-.4]],[P1,'cam']],emo:[[0,'glad'],[n3,'awe'],[UPW,'shock'],[UPW+1.3,'smirk']],L:{fk:[14,-10,0]},R:{fk:[14,-10,0]},f:{...BR(1),ears:gg.mv?.2:.1,pitch:l<n2+.9?16:4}},{key:'g'}),
  D2(.12,mix(.28,.03,slip),mix(-.7,-.98,slip),(g,w)=>slipD(g,w),{u:.17,key:'slip'}),
  P('m3',mm.x,mm.z,{mod:p=>{mm.mod(p);if(!mm.mv&&l<A1)p.bow=34},say:'',body:mm.mv?[mm.x+2,mm.z+.8]:l>A1?[1.8,3]:[.4,-.5],see:mm.mv?[mm.x+2,mm.z+1.4]:l>A1?'cam':[.12,-1.2],emo:'joy',...(car?{L:W([hold[0]-.12,hold[1]+.0,hold[2]],{len:1.2}),R:W([hold[0]+.12,hold[1]+.0,hold[2]],{len:1.2})}:{L:W([-.08,mix(.36,.2,slip),-.72],{len:1.3,hand:'open'}),R:W([-.02,mix(.36,.2,slip),-.78],{len:1.3,hand:'open'})}),f:{pitch:mm.mv||l>A1?0:12}},{key:'m3'}),
  car&&l<N3+.75?vase(hold[0],hold[1],hold[2]+.05,0):null,
  P('a_papa',PXx+sh,pz,{say:'',hip:[0,mix(PS,1.75,up)],feet3:[[-.72,0,-.35,1,0,mix(1.15,.25,up)],[.72,0,.35,1,0,mix(1.15,.25,up)]],body:[2.6,4],see:[[0,'cam'],[n4+.2,[1.75,-.1]]],emo:[[0,'calm'],[n4+.15,'shock'],[UPW-.1,'grit'],[UPW+1.0,'glad']],...(up<.8?{L:W([PXx-.5,.7+stuck,-.72],{hand:'flat'}),R:W([PXx+.5,.7+stuck,-.72],{hand:'flat'})}:l>p1-.15?{L:HIP,R:{fk:[52,60,0],fw:[20,10],hand:'open'}}:{L:HIP,R:HIP}),f:{blink:l<n4+.15?1:undefined,pitch:l<n4+.15?16+3*Math.sin(t*2.4):up<.8&&l>UPW-.1?-6:2+nod('P',t),...lip('P',t)},mod:p=>{p.bow=up>.02&&up<.95?20*Math.sin(PI*up):0}},{key:'papa'}),
  l>UPW+.86?dust(ARM[0],-.75,l-UPW-.72,12,{c:'#ffe8c8',v:3}):null]}});

// ===== 5. ЗА СТОЛОМ: «Не то что наш Гоша»
s(LN.z1[0]-.62,{ph:'не то что наш',set:'flat',mood:['glamp','gtab',.4],props:FL,st:{hour:15,dusk:.35},sc:[5,0,-.7],take:'our'},(l,d,t,L)=>{const m5=L('m5'),M5=L('m5',1),GO=word('m5',/Гош/i)-t+l,HX=5.08,HZ=-1.22,RG=d-.42,bt=K(l,[[.1,0],[.55,1,'io'],[.95,1],[1.3,0,'io']]),cn=[mix(5.2,HX+.02,bt),mix(.9,1.13,bt),mix(-.55,HZ+.36,bt)];
 const ch=l>.85&&l<GO+.12,F=[[0,5.1,1.16,1.1,5.12,1.08,-1,42],[.9,5.08,1.2,1.2,5.08,1.14,-1.1,42],[m5+.3,4.92,1.22,2.05,4.92,1.1,-1.1,46],[GO-.5,4.94,1.22,1.95,4.96,1.12,-1.1,46],[GO+.2,5.06,1.24,1.5,5.05,1.17,-1.2,44],[RG,5.08,1.24,.92,5.08,1.19,-1.2,41],[d,5.06,1.24,.98,5.06,1.19,-1.2,42]];
 return{cam:fly(F,{hand:.1,blur:7,kick:[[RG,.012]]}),actors:[
  P('goshaU1',HX,HZ,{say:'',body:[5.1,3],see:[[0,[5.2,-.2]],[.8,'cam'],[m5+.1,[4.4,-.6]],[GO,'cam'],[RG,[1.5,.4]]],emo:[[0,'awe'],[.85,'joy'],[m5+.4,'smirk'],[GO+.08,'shock'],[GO+.5,'worry'],[RG,'shock']],...hands(HX,-.9),...(bt>.02||l<.2?{R:W([cn[0]+.05,cn[1]-.02,cn[2]-.01],{len:1.2})}:{}),f:{...BR(1),brT:K(l,[[GO+.35,0],[RG-.1,.62,'io'],[d,.7]]),brD:K(l,[[GO+.5,0],[RG,.05]]),ears:.08,pitch:4,...(ch?chew(t):{ms:1.2,my:.16}),my:.16,blink:l>GO&&l<RG?0:undefined}},{y:.1,key:'g'}),
  l<.62?D2(cn[0],cn[1],cn[2]+.04,(g,w)=>candyD(g,w,'#e8323e'),{u:.17,key:'cnd'}):null,
  P('m3',4.36,-1.2,{say:'',body:[5,1.6],see:[[0,[5.08,-.6]],[GO-.9,'cam'],[GO+.5,[5.08,-.6]],[RG,[1,.4]]],emo:[[0,'glad'],[m5,'joy'],[GO-1.0,'sad'],[RG,'glad']],L:l<GO-1?{fk:[16,132,10],fw:[20,40],hand:'flat'}:HIP,R:l<GO-1?{fk:[16,132,10],fw:[20,40],hand:'flat'}:{fk:[20,20,0],hand:'open'},f:{pitch:nod('M',t),...lip('M',t)}},{key:'m3'}),
  P('a_papa',5.86,-1.36,{say:'',body:[5.1,1.6],see:[[0,[5.08,-.6]],[GO-.2,'cam'],[RG,[1,.4]]],emo:[[0,'glad'],[GO-.6,'bored']],L:HIP,R:HIP,f:{pitch:l>m5&&l<GO+.6?5+6*Math.sin(l*7):3}},{key:'papa'}),
  vase(5.54,TY,-.3,7),cup(4.8,-.36),steam(4.8,.9,-.37,.3)]}});

// ===== 6. ЗВОНОК ЗА ЗВОНКОМ: одна точка у двери, гости проходят мимо камеры
const DP=l=>-1.72*l;
s(LN.p2[1]+.62,{ph:'звонки',set:'flat',mood:['glamp','gset',.35],props:FL,sc:[.2,0,-1.6],take:'door'},(l,d,t,L)=>{const z1=L('z1'),Z1=L('z1',1),b1=L('b1'),B1=L('b1',1),d1=L('d1'),D1=L('d1',1),p2=L('p2'),P2=L('p2',1),PG=D1+.42,o=(a,b)=>K(l,[[a-.28,0],[a-.04,1,'out'],[b,1],[b+.2,0,'in']]),open=Math.max(o(z1,Z1+.36),o(b1,B1+.36),o(d1,D1+.36),o(PG+.42,PG+1.0),K(l,[[p2-.28,0],[p2-.04,1,'out'],[d,1]]));
 const pass=(e,u,HS,go=.52)=>runner([[e+.02,e+go,[-.02,-2.7],[.08,-1.3],[.55,-.2],[1.75,.62]]],u,HS)(l),gz=pass(Z1,.24),gb=pass(B1,.275,.95,.62),gd=pass(D1,.275,2.75,.6);
 const vis=(on,off)=>l>on-.3&&l<off,pp=runner([[D1+.32,PG+.85,[1.7,.5],[.5,-.5],[.0,-1.5],[-.02,-2.75]]],.29,1.75)(l),pBack=l>p2-.35;
 const guest=(role,q,c,k,o={})=>P(role,q.x,q.z,{mod:p=>{if(q.mv)q.mod(p)},say:'',body:q.mv?[q.x+1,q.z+2]:[.1,1],see:q.mv?[q.x+1,q.z+2]:[[0,[.3,.6]]],emo:'grit',L:{fk:[14,-10,0]},R:{fk:[14,-10,0]},...o,f:{...BR(1),pitch:nod(c,t)+2,...lip(c,t),...(o.f||{})}},{key:k});
 return{cam:fly([[0,.2,1.22,1.35,.2,1.1,-2.2,47],[z1,.2,1.2,1.15,.21,1.06,-2.2,46],[b1,.2,1.2,1.0,.21,1.08,-2.2,46],[d1,.2,1.24,.92,.22,1.14,-2.2,47],[PG,.2,1.24,1.0,.22,1.12,-2.2,48],[p2,.22,1.24,.78,.23,1.14,-2.2,47],[d,.25,1.24,.6,.26,1.15,-2.1,46]],{hand:.14,blur:5,kick:[[z1-.2,.012],[b1-.2,.016],[d1-.2,.02],[p2-.2,.028]]}),st:{door:DP(open),hour:15.6,dusk:.5},actors:[
  P('m3',.74,-1.84,{say:'',body:[.1,-.6],see:[[0,[0,-2.2]],[Z1+.1,[.9,.3]],[b1-.3,[0,-2.2]],[B1+.1,[.9,.3]],[d1-.3,[0,-2.2]],[D1+.1,[.9,.3]],[PG-.05,[.2,-1.2]],[PG+.6,[0,-2.4]],[PG+1.1,'cam'],[p2-.25,[0,-2.4]],[P2+.05,'cam']],emo:[[0,'joy'],[Z1,'glad'],[b1,'glad'],[B1+.1,'sus'],[d1,'sus'],[PG,'worry'],[PG+1.05,'bored'],[p2,'shock'],[P2,'bored']],L:{fk:[13,-14,0]},R:HIP,f:{pitch:2,ms:1.2}},{key:'m3'}),
  vis(z1,Z1+.56)?guest('a_sis',gz,'Z','sis'):null,vis(b1,B1+.66)?guest('a_baba',gb,'B','baba'):null,vis(d1,D1+.64)?guest('a_ded',gd,'D','ded',{f:{...BR(1.05),brY:-2}}):null,
  l>D1+.27&&l<PG+1.05?P('a_papa',pp.x,pp.z,{mod:pp.mod,say:'',body:[pp.x-1,pp.z-2],see:[pp.x-1,pp.z-2.4],emo:'calm',L:{fk:[14,-10,0]},R:{fk:[14,-10,0]},f:{}},{key:'papa'}):pBack?P('a_papa',-.02,-2.72,{say:'',body:[.1,1],see:[[0,[.3,.6]]],emo:'calm',L:HIP,R:HIP,f:{...BR(1),brY:-1,pitch:nod('P',t),...lip('P',t),my:.27}},{key:'papa'}):null]}});

// ===== 7. МАМА ОДНА СРЕДИ УСАТЫХ
const SEAT=[['a_ded',4.72,-1.95,'ded'],['a_papa',5.5,-1.86,'papa'],['a_baba',4.52,-1.02,'baba'],['goshaU1',5.1,-1.3,'g'],['a_sis',5.68,-1.0,'sis']],YY={a_sis:.16,goshaU1:.08,a_ded:.1,a_baba:.06};
const table=(t,l,f)=>SEAT.map(([r,x,z,k],i)=>{const q=f(k,i);return P(r,x,z,{say:'',body:[mix(x,5.1,.5),3],...(z>-1.5?hands(x,-.88+.06*Math.abs(x-5.08)):{L:HIP,R:HIP}),...q,f:{...BR(1),my:LP[{ded:'D',papa:'P',baba:'B',g:'G',sis:'Z'}[k]][1]+(k=='papa'||k=='ded'?.06:.12),ms:1.2,ears:.08,...(k=='papa'?{brY:-1}:{}),...(q.f||{})}},{y:YY[r]||0,key:k})});
s(LN.t1[0]-.5,{ph:'мама',set:'flat',mood:['gtab'],props:FL,st:{hour:17.8,dusk:.9},sc:[5,0,-.8],take:'all'},(l,d,t,L)=>{const m6=L('m6'),M6=L('m6',1),p3=L('p3'),P3=L('p3',1),OUT=1.55,RG=m6-1.25,IN=m6-.75,RG2=d-.42;
 const mg=runner([[OUT,OUT+.75,[4.0,-.66],[3.4,-.3],[2.4,.1]],[IN,m6-.1,[2.4,.1],[3.4,-.3],[4.0,-.66]]],.29,2.08)(l),mu=l>IN,look=l<OUT-.55?null:l<IN?[2.4,.3]:l<M6+.2?[4.2,-.3]:null;
 const F=[[0,4.84,1.36,3.3,4.86,1.12,-1.1,49],[OUT,4.84,1.36,3.05,4.85,1.13,-1.1,49],[RG,4.94,1.36,2.9,4.95,1.13,-1.1,49],[m6,4.82,1.36,2.95,4.83,1.13,-1.1,49],[p3-.1,4.95,1.34,2.6,5.0,1.16,-1.1,48],[p3+.3,5.08,1.36,1.85,5.18,1.24,-1.2,47],[P3,5.08,1.36,1.75,5.18,1.24,-1.2,47],[P3+.4,4.9,1.34,2.6,4.93,1.16,-1.1,49],[d,4.9,1.34,2.45,4.93,1.16,-1.1,49]];
 const lk=(i)=>{if(l>RG2)return[1,.4];if(l>p3-.05&&l<P3+.12)return i==1?[5.0,.6]:[5.5,-1.0];if(l>=P3+.12)return[[4.2,-.4],[5.7,-.4],[4.2,-.4],'cam',[4.5,-.6]][i];if(l<.75)return[[5.2,.2],[5.0,.2],[5.3,-.1],[5.3,-.1],[5.3,-.1]][i];return l<OUT+.15?[4.2,-.2]:look||'cam'};
 return{cam:fly(F,{hand:.08,blur:4}),actors:[...table(t,l,(k,i)=>({see:lk(i),emo:l<.75?'joy':l<OUT+.3?'sus':l<RG?'calm':l<IN+.4?'shock':l<p3?'sus':l<P3?(i==1?'worry':'calm'):l>RG2?'shock':'worry',f:{pitch:3+(k=='papa'?nod('P',t):0),...(l<.72+.05*i?chew(t,i*2):{}),...(k=='papa'&&spk('P',t)?{...lip('P',t),my:.27}:{})}})),
  P('m3',mg.x,mg.z,{mod:p=>{if(mg.mv||mg.skid||mg.since<.4)mg.mod(p)},say:'',body:mg.mv?(mu?[mg.x+2,mg.z+.6]:[mg.x-2,mg.z+.8]):[4.7,2],see:mg.mv?(mu?[mg.x+2,mg.z+.4]:[mg.x-2,mg.z+1]):mu?[[0,'cam'],[p3,[5.5,-1]],[P3+.1,[5.1,-.6]],[RG2,[1,.4]]]:[[0,[5.6,-1.0]],[.7,[4.8,-1.5]],[1.1,'cam']],emo:mu?[[0,'grit'],[P3,'worry'],[RG2,'shock']]:[[0,'sus'],[1.05,'bored']],L:HIP,R:HIP,f:{...(mu?BR(1):{}),my:mu?.12:0,ms:1.2,pitch:nod('M',t),...(spk('M',t)?{...lip('M',t),my:.12}:{})}},{key:'m3'}),
  vase(5.3,TY,-.18,Math.max(2,5-Math.floor(l/.3))),cup(4.86,-.3)]}});

// ===== 8а. НАСТОЯЩИЕ ГОСТИ
s(LN.t1[1]+.14,{ph:'настоящие',set:'flat',mood:['glamp','gset',.5],props:FL,sc:[.1,0,-2],take:'real',st:{hour:18.2,dusk:.9}},(l,d,t,L)=>{const t1=L('t1'),HZ=word('t1',/хозя/i)-t+l,mid=(LN.t1[0]*.45+LN.t1[1]*.55)-t+l;
 const G=(r,x,k,o)=>P(r,x,-2.66,{say:'',body:[.1,1.5],see:[[0,'cam'],[mid-.15,[.7,.4]],[mid+.35,[-.7,.4]],[mid+.7,'cam']],emo:[[0,'joy'],[mid-.1,'glad'],[mid+.4,'worry']],...o},{key:k});
 return{cam:fly([[0,.05,1.24,.95,.04,1.1,-2.4,46],[t1,.05,1.24,.75,.04,1.12,-2.4,45],[d,.05,1.24,.45,.04,1.16,-2.4,44]],{hand:.12,blur:5}),st:{door:DP(K(l,[[.08,0],[.34,1,'out'],[d,1]])),hour:18.2,dusk:.9},actors:[
  G('b_papa',-.2,'gp',{L:W([-.2,.86,-2.36],{hand:'cup'}),R:W([.12,.86,-2.36],{hand:'cup'}),f:{pitch:2+nod('T',t),...lip('T',t),my:.12}}),G('b_mama',.32,'gm',{z:0,L:{fk:[13,-14,0]},R:HIP,f:{pitch:2}}),
  D2(-.04,.88,-2.3,(g,w)=>cakeD(g,w),{u:.24,key:'cake'})]}});
// ===== 8б. ШЕСТЬ УСАТЫХ В ДВЕРЯХ
const CR=[['a_ded',-.02,-1.5,'D'],['m3',-.28,-1.12,'M'],['a_papa',.26,-1.0,'P'],['goshaU1',-.2,-.62,'G'],['a_baba',.22,-.34,'B'],['a_sis',-.24,.12,'Z']];
s(LN.g3[1]+.42,{ph:'мы сами',set:'porch',mood:['gporch'],sc:[0,0,-.3],take:'crowd',st:{door:1.76}},(l,d,t,L)=>{const g3=L('g3'),pop=i=>.0+.1*Math.sin(PI*cl((l-.02*i)/.3))*(l<.4?1:0);
 return{cam:fly([[0,.0,1.72,2.1,.0,1.0,-.45,46],[g3,.0,1.72,2.2,.0,1.0,-.45,46],[d,.0,1.72,2.6,.0,1.0,-.45,46]],{hand:.12,blur:4,kick:[[g3+.05,.02]]}),insert:snowIn(l+5,.7,{v:1.6}),actors:CR.map(([r,x,z,c],i)=>P(r,x,z,{say:'',body:[.1*x,4],see:l>d-.22?[[0,[i%2?2:-2,1]]]:'cam',emo:[[0,'calm'],[g3+.9,'smirk']],L:{fk:[10,-12,0]},R:{fk:[10,-12,0]},f:{...BR(1),blink:l<g3?0:undefined,ms:1.2,my:LP[c][1]+(c=='P'||c=='D'?.06:.12),ears:.08,...(c=='P'?{brY:-1}:{}),...(l>g3-.03&&l<L('g3',1)+.05?{...lip(c=='D'?'B':c=='Z'?'G':c,t),my:LP[c][1]+(c=='P'||c=='D'?.06:.12)}:{}),pitch:nod(c=='D'?'B':c=='Z'?'G':c,t)}},{y:.012+pop(i)+({M:.15,D:.16,G:.03}[c]||0),key:c}))}});
// ===== 9. ПОСЛЕДНЯЯ КОНФЕТА → петля
s(END,{ph:'петля',set:'flat',mood:['gtab'],props:FL,st:{hour:18.6,dusk:1},sc:[5,0,-.6],take:'loop'},(l,d,t,L)=>{const m8=L('m8'),M8=L('m8',1),rc=K(l,[[0,.1],[m8-.02,.95,'io'],[m8+.06,.95],[m8+.2,.7],[M8,.7],[d,.1,'io']]),h=[mix(5.25,5.34,rc),mix(.84,1.0,rc),mix(-.7,-.27,rc)];
 return{cam:fly([[0,5.24,1.06,.85,5.26,.98,-.4,43],[m8,5.22,1.08,.95,5.24,1.0,-.5,44],[m8+.25,4.94,1.34,2.55,4.95,1.12,-1.1,49],[M8-.1,4.98,1.34,2.4,4.98,1.12,-1.1,49],[d,5.29,1.02,.74,5.35,.78,-.2,42]],{hand:.1,blur:6,kick:[[m8+.05,.03]]}),actors:[
  ...table(t,l,(k,i)=>k=='g'?{see:l<m8?[5.34,.2]:'cam',emo:l<m8?'glad':'shock',R:W(h,{hand:'open',len:1.25}),f:{pitch:l<m8?10:2,ears:l>m8?.08+.45*Math.exp(-(l-m8)*4):.08,blink:0}}:{see:l<m8-.05?[[4,.5],[6.4,.5],[4,.4],0,[6.3,.4]][i]:[5.3,-.5],emo:l<m8?'calm':'yell',f:{pitch:l>m8?6+nod('M',t):0,...(l>m8-.04&&l<M8+.05?{...lip({ded:'P',papa:'P',baba:'B',sis:'M'}[k],t,{sh:1}),my:k=='papa'||k=='ded'?.27:.14}:{})}}),
  P('m3',4.02,-.66,{say:'',body:[4.9,2],see:l<m8-.05?[3.4,1]:[5.3,-.5],emo:l<m8?'calm':'yell',L:HIP,R:l>m8?W([4.4,1.12,-.4],{hand:'point',len:1.2}):HIP,f:{...BR(1),pitch:nod('M',t),...lip('M',t,{sh:1}),my:.12}},{key:'m3'}),
  vase(5.36,TY,-.2,1)]}});
export const DUR=END,SHOTS=SH,shotAt=part(SH,DUR,WD);
