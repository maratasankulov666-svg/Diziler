// «ГОША» №15 (сезон 1, серия 8) «МЫ С МАМОЙ ПОМЕНЯЛИСЬ» (ep=gs15). ОДИН ДУБЛЬ: прихожая → класс → кухня → пол спина к спине → рисунок.
// Мамин голос живёт в теле Гоши, Гошин — в теле мамы (place.txt: w — чей рот).
import*as WR from'./words_gs15.js';import{voice,who,grab,remote,sub,click,proj,camera,shots,mv,step,fi,DN,legsF,I,P,K,mix,cl,nz,ink,D2,PI,HIP,HW,PT,dust,burst,ramp,ring,D,LN}from'./gkit.js';import'./roles_c.js';
const V=voice(WR),{L}=V,{END}=WR;
export const CK=.5,SC=11.35,HM=24.5,SW=48.7,CK2=END-.42;
const KX=-3.1;
// 1: прихожая
const m1=who(V,'m3','m','M',{at:[-.52,.75]}),g1=who(V,'goshaU1','g','G',{legs:[[10.0,11.2,[.55,.8],[.1,-1.6]]]});
// 2: класс
const g2=who(V,'goshaU1','gs','G',{legs:[[11.35,12.6,[-3.9,.3],[-1.75,.45]],[12.9,13.55,[-1.75,.45],[-.55,.5]]]});
const TE=who(V,'teach','te','A',{at:[.62,.3]});
// 3: кухня
const m3=who(V,'m3','mk','M',{legs:[[41.1,42.1,[KX,-.1],[-2.72,1.3]]],sits:[{t0:42.3,t1:43.0,u0:99,u1:100,p:[-2.72,.05,1.35],from:[-2.72,1.3],feet:()=>({hip:[0,1.46],feet3:[[],[]]})}]});
const g3=who(V,'goshaU1','gk','G',{legs:[[LN?38.85:39.2,41.6,...(LN?[[.1,-2.7]]:[]),[.3,.6],[-1.3,1.3],[-1.98,1.35]]],sits:[{t0:42.0,t1:42.7,u0:99,u1:100,p:[-2.08,.06,1.3],from:[-1.98,1.35],feet:legsF(1.5)}]});
const pa=who(V,'a_papa','papa','P',{legs:[[LN?49.0:49.9,51.0,LN?[4.4,.7]:[.2,.2],[-1.65,.5]]]}),sis=who(V,'a_sis','sis','S',{legs:[[28.7,29.4,[-1.2,.9],[-2.35,.62]],[39.5,40.3,[-2.35,.62],[-1.2,-.4],[.4,-.6]]]}),ba=who(V,'a_baba','baba','B',{at:[-4.35,.35]});
// ===== ВЕЩИ
const packD=(g,w)=>{g.beginPath();g.roundRect(-.62,-.7,1.24,1.4,.3);fi(g,'#3fa05a',w);g.beginPath();g.roundRect(-.44,-.02,.88,.56,.14);fi(g,'#5cc47a',w*.8);g.beginPath();g.moveTo(-.2,-.7);g.quadraticCurveTo(0,-1.0,.2,-.7);ink(g,.09+w);ink(g,.08,'#1f6a38');g.beginPath();g.moveTo(-.3,.12);g.lineTo(.3,.12);ink(g,.05,'#ffd23c')};
const gumD=(g,w)=>{g.beginPath();g.moveTo(-.1,-.3);g.quadraticCurveTo(-.28,.1,-.05,.62);g.quadraticCurveTo(.12,.3,.14,-.28);g.closePath();fi(g,'#ff8fc0',w);g.beginPath();g.ellipse(0,-.3,.24,.17,.2,0,7);fi(g,'#ffa8d0',w)};
const ladD=(g,w)=>{g.beginPath();g.moveTo(0,.35);g.lineTo(0,-.8);ink(g,.1+w*1.8);ink(g,.1,'#dfe6f6');g.beginPath();g.ellipse(.02,-.95,.26,.2,0,0,7);fi(g,'#dfe6f6',w)};
const phD=ring_=>(g,w)=>{g.save();g.rotate(ring_);g.beginPath();g.roundRect(-.2,-.4,.4,.8,.08);fi(g,'#2c2440',w);g.beginPath();g.roundRect(-.15,-.32,.3,.6,.04);fi(g,'#8ad8ff');g.restore()};
const potD=(foam,t)=>(g,w)=>{if(foam>.02){g.beginPath();for(let i=0;i<=16;i++){const a=PI+i/16*PI,r=1+.1*Math.sin(i*2.1+t*5);g[i?'lineTo':'moveTo'](Math.cos(a)*.98*r,-.42+Math.sin(a)*(.2+.75*foam)*r)}g.closePath();fi(g,'#ff9a8a',w);for(let i=0;i<7;i++){g.beginPath();g.arc(-.7+i*.23,-.5-.4*foam*Math.abs(Math.sin(i*1.7+t*3)),.1+.05*(i%3),0,7);fi(g,'#ffc0b0',w*.5)}for(const s of[-1,1]){g.beginPath();g.ellipse(s*.8,-.42+.45*foam,.13,.1+.45*foam,0,0,7);fi(g,'#ff9a8a',w*.7)}}g.beginPath();g.moveTo(-.95,-.45);g.lineTo(-.86,.5);g.quadraticCurveTo(0,.66,.86,.5);g.lineTo(.95,-.45);g.quadraticCurveTo(0,-.28,-.95,-.45);g.closePath();fi(g,'#e8433a',w);for(const s of[-1,1]){g.beginPath();g.arc(s*1.0,-.1,.17,-1.4,1.4,s<0);ink(g,.09+w);ink(g,.09,'#2c2440')}g.beginPath();g.moveTo(-.6,.1);g.lineTo(-.55,.35);ink(g,.1,'#ff9a8a')};
const carD=(big)=>(g,w)=>{for(let i=0;i<(big?3:7);i++){g.save();g.translate(big?-.5+i*.5:-.5+i*.17,.0);g.beginPath();g.ellipse(0,0,big?.24:.08,big?.2:.12,0,0,7);fi(g,'#ff8a3a',w*.8);g.beginPath();g.ellipse(0,0,big?.1:.03,big?.08:.05,0,0,7);fi(g,'#ffb868');g.restore()}};
// рисунок: мама и ДВА ребёнка, одно имя и одна фигурка стёрты
const kid=(g,x,h,c,w,hat)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,-h,.17,0,7);g.moveTo(x,-h+.17);g.lineTo(x,-.28);g.lineTo(x-.13,.0);g.moveTo(x,-.28);g.lineTo(x+.13,0);g.moveTo(x-.22,-h*.62);g.lineTo(x+.22,-h*.62);g.stroke();if(hat){g.fillStyle='#3f8fe8';g.fillRect(x-.2,-h-.22,.4,.12)}};
const drwD=(g,w)=>{g.beginPath();g.rect(-1.3,-.95,2.6,1.9);fi(g,'#fffdf4',w);g.save();g.translate(0,.42);kid(g,-.05,.95,'#e8323e',.05);g.fillStyle='#ffb52e';g.beginPath();g.arc(-.05,-1.1,.12,PI,0);g.fill();kid(g,-.68,.6,'#2f6fe0',.05,1);g.restore();g.beginPath();g.arc(.95,-.62,.16,0,7);g.fillStyle='#ffd23c';g.fill();g.save();g.translate(.62,.02);g.fillStyle='#e8e0d8';g.beginPath();g.ellipse(0,-.02,.34,.52,0,0,7);g.fill();g.globalAlpha=.5;g.setLineDash([.06,.07]);g.beginPath();g.ellipse(0,-.02,.3,.48,0,0,7);ink(g,.03,'#a89ca8');g.restore();g.font='900 .3px "DejaVu Sans"';g.save();g.scale(.01,.01);g.font='900 26px "DejaVu Sans"';g.textAlign='left';g.fillStyle='#8a3fc8';g.fillText('МАМЕ ОТ ГОШИ',-118,62);g.font='900 24px "DejaVu Sans"';g.fillText('И',-118,87);g.restore();g.fillStyle='#e0d8d0';g.beginPath();g.ellipse(-.38,.81,.5,.11,-.03,0,7);g.fill();for(let i=0;i<9;i++){g.beginPath();g.ellipse(-.6+i*.14,.93+.03*(i%2),.04,.015,i,0,7);g.fillStyle='#ff9ab0';g.fill()}};
// класс
const brdD=(g,w)=>{g.save();g.scale(.3,.3);g.beginPath();g.rect(-6.9,-2.55,13.8,5.1);fi(g,'#2f6a58',w);g.save();g.scale(.01,.01);g.textAlign='center';g.fillStyle='#eafff4';g.font='900 92px "DejaVu Sans"';g.fillText('КОНТРОЛЬНАЯ',0,-70);g.font='900 120px "DejaVu Sans"';g.fillText('7 × 8 = ?',0,110);g.restore();g.restore()};
const cap=c=>(g,w)=>{g.beginPath();g.moveTo(-.8,.15);g.bezierCurveTo(-.8,-1.0,.8,-1.0,.8,.15);g.closePath();fi(g,c,w);g.beginPath();g.roundRect(-.9,.0,1.8,.34,.16);fi(g,'#fff6ea',w);g.beginPath();g.arc(0,-.78,.2,0,7);fi(g,'#fff6ea',w)};
// ===== КАМЕРА
const CA=[[0,.02,1.15,4.4,.02,.98,0,47],[1.2,.0,1.15,4.2,.0,1.0,0,46],[2.9,.05,1.12,4.0,.05,.98,0,46],[3.6,.4,1.0,2.5,.48,.88,.2,45],[5.0,.35,1.02,2.7,.42,.9,.2,45],[6.4,.1,1.1,3.9,.1,.98,0,46],[8.0,-.2,1.15,3.2,-.25,1.05,-.2,45],[9.8,-.1,1.15,3.4,-.12,1.02,0,46],[10.6,.1,1.1,3.0,.08,.95,0,47],[11.25,.02,1.0,.6,.02,.95,0,47],[11.4,.0,1.0,.2,.0,.95,0,47]];
const CB=[[11.3,-2.4,1.2,4.9,-2.2,1.05,0,48],[12.4,-1.4,1.2,4.6,-1.2,1.0,0,48],[13.6,.0,1.2,4.3,.05,1.02,0,47],[14.6,-.1,1.2,4.6,-.1,1.02,0,48],[16.5,-.1,1.15,4.4,-.1,1.02,0,47],[17.4,.25,1.15,3.3,.35,1.1,-.2,45],[19.3,.2,1.15,3.2,.25,1.08,-.2,45],[19.9,-.2,1.0,3.0,-.25,.9,0,45],[21.2,-.35,1.0,2.8,-.45,.86,0,44],[23.8,-.45,.95,2.4,-.52,.84,.2,43],[24.6,-.5,.9,1.3,-.54,.8,.2,43]];
const CC=[[24.4,KX+.1,1.35,2.0,KX,1.25,0,46],[25.2,KX+.1,1.25,3.3,KX,1.05,0,47],[27.0,KX+.3,1.25,4.0,KX+.35,1.02,0,48],[27.6,KX+.8,1.25,4.7,KX+.85,1.0,0,48],[28.9,KX+.8,1.25,4.6,KX+.85,1.0,0,48],[29.8,KX+.35,1.2,3.6,KX+.3,.95,0,47],[32.2,KX+.2,1.15,3.5,KX+.15,.92,0,47],[33.0,KX-.6,1.25,3.6,KX-.65,1.0,0,47],[34.6,KX-.1,1.25,3.9,KX-.1,1.0,0,48],[35.6,KX,1.2,3.2,KX,1.08,0,46],[38.2,KX,1.2,2.6,KX,1.18,0,45],[39.3,KX+1.2,1.25,5.2,KX+1.4,.95,0,49],[40.4,KX+1.0,1.2,5.4,KX+1.1,.9,0,49],[41.8,KX+.7,1.1,5.0,KX+.7,.8,0,47],[43.2,KX+.72,.85,4.5,KX+.7,.6,0,46],[47.4,KX+.72,.8,3.9,KX+.7,.58,0,45],[48.6,KX+.72,.8,3.7,KX+.7,.58,0,45],[49.4,KX+.9,.95,4.7,KX+.9,.75,0,47],[51.0,KX+1.15,1.1,5.0,KX+1.15,.9,0,47],[52.7,KX+1.15,1.1,4.8,KX+1.15,.9,0,46],[53.7,KX+.42,.8,3.9,KX+.4,.6,1.8,44],[54.6,KX+.4,.76,3.65,KX+.38,.56,1.95,44],[56.4,KX+.4,.76,3.55,KX+.38,.56,1.95,43],[57.3,KX+.5,.85,3.9,KX+.5,.68,1.6,44],[END-.4,KX+.62,.9,4.0,KX+.62,.7,1.4,45],[END,KX+.65,.95,4.3,KX+.65,.72,1.2,46]];
const f=(l,d,t)=>{const Ac=[],add=(...a)=>Ac.push(...a.filter(Boolean)),on=(a,b)=>t>a&&t<b,A=t<SC,B=!A&&t<HM;globalThis.PMAX=520;
 const cam=camera(A?CA:B?CB:CC,{kick:[[CK,.03],[SW,.03],[CK2,.02]],hand:.2,off:A?0:B?SC:HM});let hud=[],st={sm:1,hour:17,dusk:1,tv:0,lv:{fix:1,sm:null}},props={},mood=['glamp'];
 const tag=(p,txt,e,o={})=>{const q=proj(cam,p);if(q)hud.push(g=>sub(g,q[0],q[1],txt,e,{size:46,...o}))};
 if(A){
  const M=m1.pos(t).p,G=g1.pos(t).p,sw=t>CK+.35,sh=on(CK,CK+.6);
  // обмен: два светящихся шара меняются местами дугой
  if(on(CK,CK+.8)){const e=ramp(CK+.05,CK+.7,t);for(const s of[-1,1]){const a=s<0?[M[0],1.25,M[2]+.3]:[G[0],.95,G[2]+.3],b=s<0?[G[0],.95,G[2]+.3]:[M[0],1.25,M[2]+.3],q=mv(a,b,e);q[1]+=s*.42*Math.sin(PI*e)*-1;add(D2(q[0],q[1],q[2],(g,w)=>{for(let i=3;i>=0;i--){g.globalAlpha=[1,.5,.28,.14][i];g.beginPath();g.arc(0,0,.3+.16*i,0,7);g.fillStyle=s<0?'#ff8fc8':'#6ac8ff';g.fill()}g.globalAlpha=1;g.beginPath();g.arc(0,0,.18,0,7);g.fillStyle='#fff';g.fill()},{u:.3,key:'orb'+s,ord:.8}))}}
  const j=sh?.03*Math.sin(t*60):0;
  add(m1.draw(t,{see:t<CK?[G[0],G[2]]:t<1.1?'cam':t<3.1?[G[0],G[2]+.2]:t<7.7?[G[0],G[2]]:t<10?'cam':[0,-2],body:t<8?[.6,2.4]:[.0,3],emo:step(t,[[0,'grit'],[CK,'shock'],[1.1,'yell'],[3.0,'shock'],[5.2,'worry'],[7.7,'smirk'],[10,'joy']]),bend:on(CK,1)?j:0,
   L:t<CK?HIP:on(1.15,3.0)?{fk:[60,120,0],hand:'open'}:on(8.0,11.4)?{fk:[74+8*Math.sin(t*8),40,0],hand:'wrap',obj:ladD}:DN.L,R:t<CK?DN.R:on(1.15,3.0)?{fk:[78,4,0],hand:'point'}:on(8.0,9.9)?{...HIP}:DN.R}));
  const gm=ramp(3.3,3.7,t)*(1-ramp(5.0,5.2,t)),bk=t>6.2;
  add(g1.draw(t,{see:t<CK?'cam':t<1.1?'cam':t<3.1?[M[0],M[2]]:t<5.1?[G[0]-.1,G[2]+.9]:t<7.8?(t%2<1.3?'cam':[M[0],M[2]]):[M[0],M[2]],body:[-.2,2.8],emo:step(t,[[0,'smirk'],[CK,'shock'],[3.1,'shock'],[5.15,'smirk'],[7.8,'sus']]),bend:on(CK,1)?-j:0,
   L:gm>0?HW([G[0]-.16,.5+.34*gm,G[2]+.42],{hand:'pinch',len:1.5,obj:gumD}):on(5.3,7.8)?HIP:DN.L,
   R:t<1.1?grab([G[0]+.2,.76,G[2]+.32],remote({burnt:t>CK?8:7,smoke:CK,press:ramp(CK-.12,CK-.02,t)*(1-ramp(CK+.1,CK+.3,t)),r:.1,s:1}),{len:1.3}):bk?{fk:[14,4,0],hand:'wrap',r:.05,obj:(g,w)=>{g.save();g.translate(0,.75);g.scale(.85*ramp(6.2,6.5,t),.85*ramp(6.2,6.5,t));packD(g,w);g.restore()}}:{fk:[13,2,0],hand:'wrap',r:.08,obj:remote({burnt:8,r:.05,s:.8})}}));
  st.door=1.35*ramp(10.1,10.7,t);if(on(1.0,9.9)){tag([M[0],1.92,M[2]],'ЭТО ГОША',t-1.0,{size:44,out:8.8});tag([G[0]+.05,1.5,G[2]],'ЭТО МАМА',t-3.1,{size:44,out:6.7,c:'#ff9ac8'})}
  if(on(CK,CK+1.0))hud.push(g=>sub(g,540,250,'ОБМЕН',t-CK,{size:110,out:.95}));
  st.lv.sm=on(10.1,11.6)?[-1.0,-.25,-5.2,.3,.2,.6,.1,.1,0]:null}
 else if(B){mood=['ward'];
  const G=g2.pos(t).p,T=TE.pos(t).p,hatk=ramp(15.2,16.3,t);
  st.brd='КОНТРОЛЬНАЯ|7 × 8 = ?';
  // ученики за партами: сначала без шапок, потом все в шапках
  for(const[i,[r,x,z,c]]of[['gosha2',-3.4,-1.05,'#ff5f8a'],['gosha3',-1.2,-1.05,'#ffc23a'],['gosha2',1.0,-1.05,'#8a5fd0'],['gosha3',3.2,-1.05,'#4ab86a']].entries()){const t0=14.7+.3*i,hk=ramp(t0+.25,t0+.65,t),hs=on(t0,t0+1.0)?1:0,hy=mix(.86,1.5,hk),jy=.05*ring(t,t0+.65,1,3,5)*(t>t0+.65?1:0);
   add(P(r,x,z,{say:'',body:'cam',see:t<13.6?(t<11.9?[-3,1]:[G[0],G[2]]):t<17?[G[0],G[2]]:t<19.6?[T[0],T[2]]:[G[0],G[2]],emo:t<13.7?'glad':t<17?'shock':t<19.6?'fear':'joy',L:hs>0?HW([x-.17,hy,z+.24],{hand:'open',len:1.8}):DN.L,R:hs>0?HW([x+.17,hy,z+.24],{hand:'open',len:1.8}):DN.R,f:{ears:0}},{y:.08,key:'k'+i,noShadow:1}));
   if(t>t0+.08)add(D2(x,mix(.92,1.56,hk)+jy,z+.12+.12*(1-hk),cap(c),{u:.3,key:'cp'+i,ord:.3}))}
  const ph=ramp(21.0,21.3,t);
  add(TE.draw(t,{see:t<11.8?[-3,1]:t<16.8?[G[0],G[2]]:t<19.4?(t<18.2?[G[0],G[2]]:'cam'):[G[0],G[2]],body:[-.6,2.5],emo:step(t,[[0,'sus'],[13.7,'shock'],[16.7,'yell'],[19.5,'smirk'],[20.0,'shock']]),bend:0,
   L:on(11.8,13.5)?{fk:[80,4,0],hand:'point'}:on(16.8,19.3)?{fk:[150,10+8*Math.sin(t*12),0],hand:'point'}:on(20.0,24)?{fk:[40,120,0],hand:'open'}:DN.L,R:HIP,sh:0}));
  add(g2.draw(t,{see:t<13.7?[T[0],T[2]]:on(14.9,16.3)?[-1.2+(t-14.9)*1.5,-1]:t<21.0?(on(19.6,20.9)?'cam':[T[0],T[2]]):t<24?[G[0]-.05,G[2]+.8]:'cam',body:[.4,2.8],emo:step(t,[[0,'sus'],[13.7,'grit'],[16.8,'smirk'],[19.6,'smirk'],[21.0,'sus'],[23.2,'calm']]),
   R:on(13.7,14.9)?{fk:[78,4,0],hand:'point'}:HIP,L:ph>0?grab([G[0]-.17,.78,G[2]+.38],phD(-.1),{len:1.4}):on(15.0,16.5)?{fk:[140,16+14*Math.sin(t*8),0],hand:'open'}:HIP}));
  st.lv.sm=null;if(on(11.7,13.7))tag([G[0],1.5,G[2]],'ЭТО МАМА',t-11.7,{size:44,out:2,c:'#ff9ac8'});
  if(on(21.2,24.3)){const pr=ramp(23.35,23.5,t);hud.push(g=>{const k=ramp(21.2,21.5,t);g.save();g.translate(540,1420+500*(1-k));g.beginPath();g.roundRect(-330,-74,660,148,74);g.fillStyle=pr>.5?'#8a7f9a':'#ff3a4a';g.fill();g.lineWidth=12;g.strokeStyle='#2c0865';g.stroke();g.fillStyle='#fff';g.font='900 66px "DejaVu Sans"';g.textAlign='center';g.fillText(pr>.5?'ПОДПИСАЛАСЬ':'ПОДПИСАТЬСЯ',0,24);g.restore()})}}
 else{// КУХНЯ
  const fl=t>=42.2,TX=-3.85,TZ=.75,foam=ramp(30,35.4,t)*(1-ramp(38.4,39.5,t)),back=t>SW,M=m3.pos(t).p,G=g3.pos(t).p,tb=t<41.9;
  props.tab=[TX,0,TZ];const pot=[TX+.3,.98,TZ+.18],sk=foam*.012*Math.sin(t*38);
  add(D2(pot[0]+sk,pot[1]+.0,pot[2],potD(foam,t),{u:.24,key:'pot',ord:.3}));
  add(D2(TX-.32,.83,TZ+.32,(g,w)=>{g.beginPath();g.roundRect(-.75,-.06,1.5,.2,.08);fi(g,'#d8a05a',w);g.save();g.translate(0,-.14);carD(1)(g,w);g.restore()},{u:.24,key:'cut',ord:.35}));
  for(let i=0;i<6;i++){const e=(t*.5+i/6)%1;add(D2(pot[0]+.12*nz(i,2),pot[1]+.25+.8*e,pot[2]+.02,g=>{g.globalAlpha=(.25+.35*foam)*Math.sin(PI*e);g.beginPath();g.arc(.2*Math.sin(e*5+i),0,.3+.5*e,0,7);g.fillStyle='#fff';g.fill()},{u:.3,key:'st'+i,ord:.2}))}
  if(foam>.75)for(let i=0;i<8;i++){const e=(t*1.6+i/8)%1;add(D2(pot[0]+.24*(i%2?1:-1)*(1+.4*e),pot[1]-.05-.9*e*e,pot[2]+.05,(g,w)=>{g.beginPath();g.ellipse(0,0,.08,.13,0,0,7);fi(g,'#ff9a8a',w*.6)},{u:.3,key:'dr'+i,ord:.4}))}
  if(LN||t<40){// бабушка
   add(ba.draw(t,{see:on(32.4,34.4)?[TX-.3,TZ+.4]:t>35&&t<38.5?[M[0],M[2]]:[M[0],M[2]],body:[-3.2,2.4],emo:t<32.3?'sus':t<34.6?'yell':t<38.6?'shock':'awe',L:DN.L,R:on(32.4,34.4)?{fk:[70,20,0],hand:'point'}:DN.R}))}
  const S0=sis.pos(t).p,P0=pa.pos(t).p;
  if(on(28.6,40.2)){const wh=t>28.6&&t<40;add(sis.draw(t,{see:[M[0],M[2]],body:[-3.0,2.6],emo:t<34.8?'glad':'shock',L:on(29.4,34.8)?HW([M[0]+.3,.52+.03*Math.sin(t*14),M[2]+.18],{hand:'wrap',len:1.9}):DN.L,R:DN.R}))}
  // мамино тело (внутри Гоша до SW)
  const ju=[pot[0]-.02,1.32+.02*Math.sin(t*9),pot[2]-.06];
  {let see,emo,o={L:DN.L,R:DN.R},bend=0;const sit=t>42.3;
   if(t<39){const T_=Math.floor(t*2.2);see=t<27.2?(t%1.5<.8?'cam':[pot[0],pot[2]]):t<29.2?[0,.5]:t<32.5?[S0[0],S0[2]]:t<34.2?[TX-.3,TZ+.5]:t<35?[pot[0],pot[2]]:'cam';emo=t<27.2?'yell':t<29.3?'shock':t<32.5?'fear':t<34.6?'worry':t<37?'yell':'shock';
    o.L=grab([M[0]-.36,1.02+.03*Math.sin(t*10),M[2]+.36],ladD,{len:1.6});o.R=t<35?{fk:[36,150,0],hand:'wrap',obj:phD(.2)}:on(35,37)?{fk:[150,10+10*Math.sin(t*12),0],hand:'point'}:{fk:[60,120,0],hand:'open'};if(on(37,39))o.L={fk:[60,120,0],hand:'open'};bend=.03*Math.sin(t*7)}
   else if(!sit){see=[G[0],G[2]];emo='hurt'}
   else if(t<SW){see=t<44.1?'cam':on(44.1,46.2)?[M[0]+1,M[2]+1.0]:t<47.6?[M[0]+1,M[2]+.6]:'cam';emo=t<44.1?'hurt':t<46.4?'sad':'warm';bend=0}
   else{see=on(SW,49.7)?[G[0],G[2]+.4]:t<50.6?'cam':t<52.8?[P0[0],P0[2]]:t<56.6?[M[0]-.05,M[2]+.75]:'cam';emo=t<49.7?'joy':t<51?'glad':t<52.8?'shock':t<54.4?'glad':t<56.4?'sus':'sad';if(on(49.0,50.2))o.R={fk:[34,20,0],hand:'open'}
    const pk=ramp(52.9,53.5,t);if(pk>0){const q=mv([M[0]-.3,.1,M[2]+.62],[M[0]-.02,.42,M[2]+.6],pk);o.R=HW([q[0]+.24,q[1]-.06,q[2]+.0],{hand:'pinch',len:1.9});o.L=HW([q[0]-.24,q[1]-.06,q[2]+.0],{hand:'pinch',len:1.9})}}
   add(m3.draw(t,{see,emo,body:sit?[M[0]-1.6,M[2]+2.6]:t<39?[-3.3,2.6]:[-2.2,2.6],L:o.L,R:o.R,bend}))}
  if(t>49.5){const pk=ramp(52.9,53.5,t),q=mv([M[0]-.3,.05,M[2]+.62],[M[0]-.02,.42,M[2]+.6],pk);add(D2(q[0],q[1]+.05,q[2],(g,w)=>{g.save();g.scale(mix(.75,1,pk),mix(.22,1,pk));drwD(g,w);g.restore()},{u:.24,key:'drw',ord:.5}))}
  // тело Гоши (внутри мама до SW)
  if(t>(LN?38.85:39.1)){const sit=t>42.0;add(g3.draw(t,{see:!sit?[M[0],M[2]]:t<44.1?'cam':on(44.1,46.6)?[G[0]-1,G[2]+1]:t<47.6?[G[0]-1,G[2]+.6]:t<49.7?(t<SW?[G[0]+.2,G[2]+.6]:[M[0],M[2]+.4]):t<52.8?[P0[0],P0[2]]:t<57?[M[0],M[2]+.4]:'cam',body:sit?[G[0]+1.6,G[2]+2.6]:undefined,emo:t<44?'hurt':t<46.6?'worry':t<SW?'warm':t<50.8?'joy':t<52.8?'shock':t<57?'worry':'sus',
    L:t<42?{fk:[20,8,0]}:DN.L,R:t<42?{fk:[14,4,0],hand:'wrap',r:.05,obj:(g,w)=>{g.save();g.translate(0,.75);g.scale(.85,.85);packD(g,w);g.restore()}}:t>47.7&&t<49.2||t>57.4?grab([G[0]+.2,.56,G[2]+.4],remote({burnt:t>SW?9:8,smoke:SW,r:.1,s:.95,press:Math.max(ramp(SW-.12,SW-.02,t)*(1-ramp(SW+.1,SW+.3,t)),ramp(CK2-.08,CK2,t))}),{len:1.4}):{fk:[13,20,0],hand:'wrap',r:.08,obj:remote({burnt:8,r:.05,s:.8})}}));
   if(t>42.6)add(D2(-1.38,.24,1.5,packD,{u:.26,key:'pk',ord:.1}))}
  if(on(SW,SW+.8)){const e=ramp(SW+.05,SW+.7,t),a0=[M[0],.85,M[2]+.3],b0=[G[0],.75,G[2]+.3];for(const s of[-1,1]){const q=mv(s<0?a0:b0,s<0?b0:a0,e);q[1]+=s*.35*Math.sin(PI*e);add(D2(q[0],q[1],q[2],g=>{for(let i=3;i>=0;i--){g.globalAlpha=[1,.5,.28,.14][i];g.beginPath();g.arc(0,0,.3+.16*i,0,7);g.fillStyle=s<0?'#6ac8ff':'#ff8fc8';g.fill()}},{u:.3,key:'orb'+s,ord:.8}))}}
  // папа: в 27–29 кричит из прихожей (носок в руке), в 50 входит без усов
  if(on(27.0,29.4))add(P('a_papa',-1.35,.2,{say:'',body:[-3,1.4],see:t<28.4?[M[0],M[2]]:'cam',emo:'sus',L:DN.L,R:{fk:[96,30,0],hand:'pinch',obj:(g,w)=>{g.beginPath();g.moveTo(-.14,-.1);g.lineTo(-.14,.5);g.quadraticCurveTo(-.16,.8,.3,.78);g.quadraticCurveTo(.42,.6,.16,.46);g.lineTo(.16,-.1);g.closePath();fi(g,'#ff8a3a',w);g.beginPath();g.moveTo(-.14,.1);g.lineTo(.16,.1);ink(g,.1,'#fff6ea')}},f:V.lip('P',t)},{y:0,key:'papa1'}));
  if(t>(LN?49.0:49.8))add(pa.draw(t,{role:'p_bare',see:t<51.2?[M[0],M[2]]:t<53?'cam':[M[0],M[2]],body:[-3,2.6],emo:t<51.1?'glad':t<53?'shock':'sad',L:on(51.2,53)?{fk:[36,150,0],hand:'open'}:DN.L,R:on(51.4,53)?{fk:[36,150,0],hand:'open'}:DN.R}));
  st.door=1.3*ramp(38.7,39.1,t)*(1-ramp(41,41.6,t));st.lv.sm=t>50?[-3.2,.35,-3.5,.1,.0,.8,.1,.1,0]:on(25,41)?[-4.0,.3,-3.6,0,.2,.6,.1,.1,0]:null;
  if(on(24.7,27))tag([M[0],1.95,M[2]],'ЭТО ГОША',t-24.7,{size:44,out:2.2});if(on(39.6,41.8))tag([G[0],1.5,G[2]],'ЭТО МАМА',t-39.6,{size:44,out:2.1,c:'#ff9ac8'})}
 const wh=Math.max(ramp(11.0,SC,t)*(A?1:0),B?1-ramp(SC,SC+.3,t):0,B?ramp(HM-.25,HM,t):0,!A&&!B?1-ramp(HM,HM+.3,t):0);
 const ins=g=>{click(g,t,CK,680,1000);click(g,t,SW,700,1050);click(g,t,CK2,700,1050);hud.forEach(h=>h(g))};
 return{cam,set:A||!B?'flat':'klass',mood,sc:[mix(cam.l[0],A?0:B?0:KX,.4),0,0],sbi:6.5,props,st,indoor:B?1:undefined,flash:wh>0?wh*.95:on(CK,CK+.14)?.35*(1-(t-CK)/.14):on(SW,SW+.14)?.35*(1-(t-SW)/.14):t>CK2&&t<CK2+.12?.2*(1-(t-CK2)/.12):0,insert:ins,itint:[1,1,1],actors:Ac}};
export const{DUR,SHOTS,shotAt}=shots(f,END,undefined,[['flat',SC],['klass',HM],['flat',END]]);export{REG,proj as PROJ}from'./gkit.js';
