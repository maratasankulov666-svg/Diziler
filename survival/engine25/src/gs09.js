// «ГОША» №9 (сезон 1, серия 2) «ВКЛЮЧИЛ ВЗРОСЛЫМ СУБТИТРЫ» (ep=gs9). ОДИН ДУБЛЬ. Сценарий: gosha_shorts/videos/s09_subtitry/SCRIPT.md
import*as WR from'./words_gs9.js';import{voice,who,grab,PT,remote,proj,sub,click,forkD,bowlD,camera,shots,mv,step,fi,DN,open,sitF,I,P,K,mix,cl,nz,ink,D2,PI,HIP,HW,TO,dust,burst,ramp,ring,path3,D,memo}from'./gkit.js';
const V=voice(WR),{L,spk}=V,{END}=WR;
export const CK=.42,GIVE=L('n5',1)+8.3,SITP=17.4,UP=38.3,HUGT=L('n9',1)+.2,CK2=END-.42;
const AR=[2.4,-.8],AY=.16,fw=[Math.sin(AY),Math.cos(AY)],SP=[AR[0]+.16*fw[0],0,AR[1]+.16*fw[1]],TAB=[5.85,0,-1.5],TY=.775,SHEET=L('m3',1)+4.9;
const papaSit=(h=1.12)=>({hip:[0,h],feet3:[[-.55,.05,-.35,1,0,1.15],[.55,.05,.4,1,0,1.25]]});
// ===== КТО ГДЕ
const G=who(V,'goshaU1','g','G',{legs:[[13.25,14.2,[3.0,.45],[4.2,.62],[4.95,.02]],[19.5,20.6,[4.95,.02],[4.3,.42],[3.35,.22]],[HUGT,HUGT+.45,[3.35,.22],[3.12,.08]],[L('g3')-1.25,L('g3')-.6,[3.12,.08],[3.5,.62]]]});
const T_=who(V,'b_mama','aunt','A',{legs:[[.05,.8,[4.45,.5],[3.7,.36]],[9.9,11.6,[3.7,.36],[3.72,-.5],[3.6,-1.1]],[30.6,32.0,[3.6,-1.1],[4.35,-.75],[4.72,-.02]],[38.5,39.6,[4.72,-.02],[6.2,-.3]]]});
const M=who(V,'m3','mama','M',{legs:[[23.7,24.5,[4.5,-.05],[4.02,.2]],[GIVE+1.0,GIVE+1.9,[4.02,.2],[4.1,-.62]]]});
const PA=who(V,'a_papa','papa','P',{legs:[[14.1,16.9,[5.32,-.02],[4.6,-.62],[3.6,-.75],[2.98,-.28]]],sits:[{t0:SITP,t1:SITP+.55,u0:UP,u1:UP+.6,p:SP,from:[2.98,-.28],to:[2.72,-.05],feet:papaSit,h:1.12}]});
const B=who(V,'a_baba','baba','B',{legs:[[31.9,32.6,[5.8,-.05],[5.36,.04]]]}),DE=who(V,'a_ded','ded','D',{legs:[[35.2,35.9,[6.5,.1],[6.0,.0]]]}),S=who(V,'a_sis','sis','S',{legs:[[47.6,49.2,[5.2,-1.75],[4.55,-1.4]]]});
// ===== СУБТИТРЫ: [начало, конец, кто, текст, {сдвиг}]
const HD={g:[G,1.72],aunt:[T_,2.02],mama:[M,1.98],papa:[PA,2.08],baba:[B,1.9],ded:[DE,2.0],sis:[S,1.3]};
const SB=[[1.12,3.5,'aunt','КАК ЖЕ ЕГО ЗОВУТ?..',{size:62,dy:.0}],[L('n2')+.12,7.15,'aunt','САША? ПАША?!\nБОРЯ?..',{size:62}],
 [L('m1')+.35,L('n4')+.25,'mama','ВСЁ. УЖАСНО.',{size:78,c:'#ff6a5a'}],[L('n4')+.55,13.95,'mama','БЕГИ.',{size:104,c:'#ff3a3a'}],
 [L('b1')+.75,L('b1',1)+.5,'baba','ТАМ ПАЧКА СОЛИ',{size:64}],[L('d1')+1.0,L('d1',1)+.55,'ded','ПЛЮШЕВОГО',{size:70}],[L('p1')+.2,21.9,'papa','СПЛЮ.',{size:84}],
 [L('g2')+.32,L('n5')+.7,'g','НЕТ. И ДВОЙКА\nЗА ПАЗУХОЙ',{size:66,own:1}],[L('n5')+1.0,L('m3',1)+.35,'g','НЕ РЕКЛАМА',{size:74,own:1}],
 [L('n6')-.45,L('n7')-.98,'aunt','ПИРОГ-ТО\nМАГАЗИННЫЙ',{size:52,dx:-.2}],[L('n7')-.75,L('n8')-.98,'baba','А ЛЮДА ХРАПИТ!',{size:52,dx:.2,dy:0}],[L('n8')-.75,L('n8',1)+.35,'mama','ДЕД, ОН БЫЛ\nПЛЮШЕВЫЙ',{size:52}],
 [GIVE+.75,L('p2')-.05,'mama','САМ ПРИЗНАЛСЯ…',{size:62,c:'#8affb0'}],[L('p2')+.35,L('n10')-.15,'papa','ГОРЖУСЬ. А СКАЗАТЬ\nСТЕСНЯЮСЬ',{size:62,c:'#8affb0'}],[L('n10')+.45,L('n10',1)+1.0,'papa','НЕ ЛУК',{size:84,c:'#8affb0'}]];
// ===== КАМЕРА
const C=[[0,3.05,1.0,1.9,3.08,.8,.4,40],[.45,3.05,1.02,1.95,3.08,.84,.4,41],[1.0,3.2,1.2,3.05,3.28,1.13,.4,44],[2.7,3.24,1.2,2.9,3.3,1.14,.4,43],[3.6,3.05,1.12,2.6,3.2,1.08,.4,43],[5.4,3.15,1.2,2.8,3.32,1.16,.4,43],[6.7,3.5,1.25,3.0,3.75,1.2,.3,44],
 [7.6,4.75,1.25,3.5,4.82,1.2,0,45],[9.4,4.7,1.25,3.3,4.72,1.22,0,44],[11.3,4.62,1.25,3.0,4.62,1.25,0,43],[13.1,4.75,1.25,3.1,4.75,1.22,0,44],[14.0,4.9,1.25,3.0,5.05,1.12,-.1,46],[14.9,5.25,1.2,2.6,5.28,1.1,-.1,46],[16.4,5.25,1.2,2.4,5.28,1.12,-.1,45],
 [17.2,5.75,1.25,2.9,6.0,1.18,-.3,46],[19.6,5.8,1.25,2.8,6.05,1.2,-.3,46],[20.3,4.0,1.15,3.0,3.4,1.0,-.3,50],[20.8,2.95,1.1,2.35,2.72,1.02,-.5,48],[21.7,2.95,1.1,2.2,2.74,1.04,-.45,46],[22.4,3.25,1.12,2.75,3.3,1.02,.2,44],[24.0,3.35,1.12,2.7,3.36,1.02,.2,44],
 [24.7,3.65,1.18,3.35,3.68,1.13,.2,46],[26.2,3.62,1.18,3.2,3.62,1.18,.2,46],[27.6,3.55,1.18,3.3,3.55,1.2,.2,46],[30.2,3.7,1.2,3.4,3.7,1.2,.2,46],[31.9,3.75,1.2,3.4,3.75,1.2,.2,46],[32.8,4.55,1.35,4.6,4.62,1.12,0,53],[34.8,4.62,1.35,4.65,4.68,1.12,0,53],[36.6,4.72,1.35,4.7,4.8,1.12,0,53],[38.2,3.9,1.25,4.0,3.75,1.08,.1,50],
 [39.2,3.6,1.12,2.9,3.66,1.04,.2,46],[40.6,3.2,1.2,3.0,3.18,1.15,.1,47],[42.4,3.05,1.2,2.9,3.05,1.18,.1,46],[44.6,3.0,1.2,2.6,3.0,1.18,.15,46],[46.4,2.95,1.22,2.5,2.95,1.21,.15,46],[48.0,3.2,1.12,2.45,3.2,1.0,.3,44],[49.2,3.5,1.0,2.05,3.54,.79,.6,44],[50.6,3.52,1.0,2.0,3.56,.79,.6,44],[51.4,4.6,1.3,2.4,4.8,1.2,-1.2,46],[52.4,4.9,1.4,2.0,5.0,1.36,-2.0,46],[53.4,4.9,1.4,1.9,5.0,1.38,-2.2,45],[54.6,3.95,1.2,2.75,3.85,1.12,.2,45],[END,3.6,1.05,2.2,3.58,.9,.6,42]].map(q=>{const k=q[0]>49&&q[0]<51.2||q[0]>END-.4?1.1:q[0]>32.5&&q[0]<38?1.0:1.27,o=[...q];o[1]=q[4]+(q[1]-q[4])*k;o[2]=q[5]+(q[2]-q[5])*k;o[3]=q[6]+(q[3]-q[6])*k;return o});
const kicks=[[CK,.02],[1.02,.015],[L('g2')+.32,.03],[L('n5')+1.0,.03],[L('n6'),.03],[L('n7'),.03],[L('n8'),.03],[SITP+.5,.02],[CK2,.03]];
const rem=(o={})=>remote({burnt:A_()>CK?3:2,smoke:CK,press:A_()>CK-.06&&A_()<CK+.12?1:0,...o});let NOW=0;const A_=()=>NOW;
const sheetD=(g,w)=>{g.beginPath();g.moveTo(-.5,-.62);g.lineTo(.5,-.66);g.lineTo(.52,.6);g.quadraticCurveTo(0,.68,-.48,.62);g.closePath();fi(g,'#fffdf2',w);for(let i=0;i<5;i++){g.beginPath();g.moveTo(-.38,-.38+i*.2);g.lineTo(.38,-.4+i*.2);ink(g,.022,'#9ab4e8')}g.fillStyle='#e8202e';g.font='900 .8px "DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText('2',0,.02)};
const back=(g,w)=>{g.save();g.scale(.95,.95);g.beginPath();g.roundRect(-.34,-.84,.68,1.68,.14);fi(g,'#3a3654',.05);g.beginPath();g.roundRect(-.26,-.42,.52,1.1,.06);fi(g,'#6a668e',.03);g.fillStyle='#ffe45a';g.font='900 .094px "DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText('ПИТАНИЕ:',0,-.26);g.fillText('ЛАЙКИ',0,-.1);g.save();g.translate(0,.26);g.beginPath();g.moveTo(-.17,.17);g.lineTo(-.17,-.02);g.lineTo(-.07,-.02);g.lineTo(.0,-.2);g.quadraticCurveTo(.09,-.2,.06,-.04);g.lineTo(.18,-.04);g.quadraticCurveTo(.2,.12,.12,.17);g.closePath();fi(g,'#ff5f6e',.025);g.restore();g.restore()};
const f=(l,d,t)=>{NOW=t;const Ac=[],add=(...a)=>Ac.push(...a.filter(Boolean)),cam=camera(C,{kick:kicks,hand:t>32&&t<38?.35:.2});cam.roll=(cam.roll||0)+.05*Math.sin(PI*cl((t-19.4)/1.4))-.04*Math.sin(PI*cl((t-31.8)/1.4));
 globalThis.PMAX=t>38&&t<51||t<3?620:420;
 const g=G.pos(t).p,p=PA.pos(t).p,m=M.pos(t).p,a=T_.pos(t).p,b=B.pos(t).p,de=DE.pos(t).p,s=S.pos(t).p,on=(x,y)=>t>x&&t<y;
 const row=on(L('n6')-.2,L('n8',1)+.6);
 // --- тётя Люда: щиплет за щёки, теряется
 {const pin=ramp(.72,.98,t)*(1-ramp(2.75,3.1,t)),j=.03*Math.sin(t*15)*pin,ch=[[g[0]-.02,.98,g[2]+.27],[g[0]+.27,.98,g[2]+.22]];
  add(T_.draw(t,{see:t<13?step(t,[[0,[g[0],g[2]]],[L('n2')+.05,'cam'],[L('n2',1)+.2,[g[0],g[2]]]]):step(t,[[0,[5,.5]],[32.3,[b[0],b[2]]],[34.5,[b[0],b[2]]],[37,[de[0],de[2]]]]),body:t<13?[2.6,1.3]:[4.4,.8],emo:step(t,[[0,'joy'],[L('n1',1)-.35,'shock'],[L('n2')-.05,'glad'],[L('n2',1)+.15,'worry'],[13,'glad'],[L('n6')-.1,'shock'],[L('n7')-.6,'shock'],[L('n7')-.05,'yell'],[37.2,'grit'],[39,'glad']]),
   R:pin>0?HW(mv([a[0]-.4,.9,a[2]+.25],[ch[0][0]+j,ch[0][1]+Math.abs(j),ch[0][2]],pin),{hand:'pinch',len:1.75}):on(L('n2')-.3,7.4)?{fk:[24,142,0],hand:'point'}:row&&t>L('n7')-.1?{fk:[30,100+12*Math.sin(t*12),0],hand:'open'}:DN.R,
   L:pin>0?HW(mv([a[0]-.1,.9,a[2]+.3],[ch[1][0]-j,ch[1][1]+Math.abs(j),ch[1][2]],pin),{hand:'pinch',len:1.6}):row&&t>L('n7')-.1?{fk:[52,60+14*Math.sin(t*11),0],hand:'open'}:on(L('n2')-.2,7.4)?{fk:[30,60,0],hand:'open'}:HIP,sh:t>33,mod:c=>{c.bow=(c.bow||0)+8*pin}},{ord:pin>.05?.4:0}))}
 // --- мама: руки скрещены; читает; бумажка
 {const rd=on(L('g2')+.4,L('m3',1)+.4),tk=ramp(GIVE+.35,GIVE+.7,t),holdP=t>GIVE+.42,q=[m[0]-.27,.86,m[2]+.27],cross=t<23.6;
  if(t>7)add(M.draw(t,{see:step(t,[[0,[p[0],p[2]]],[7.4,'cam'],[L('m1')-.05,[p[0]-.5,p[2]+1.6]],[L('n4')+.4,'cam'],[14,[5.5,-1]],[23.8,[g[0],g[2]]],[L('g2')+.42,[g[0],g[2]+.1]],[L('n6')-.2,[a[0],a[2]]],[L('n7')-.2,[b[0],b[2]]],[L('n8')-.3,[de[0],de[2]]],[GIVE-.4,[g[0],g[2]]],[GIVE+2.3,[g[0]-.4,g[2]]],[50.8,[5.1,-2.4]]]),body:t<23?[4.6,3]:t>GIVE+1?[4.0,2]:[g[0]+.2,g[2]+.9],
   emo:step(t,[[0,'grit'],[L('m1')-.1,'calm'],[L('m1',1),'grit'],[14.2,'calm'],[24,'sus'],[L('g2')+.4,'awe'],[27.3,'sus'],[L('m3')-.1,'sus'],[L('n6')-.1,'shock'],[L('n8')-.5,'smirk'],[GIVE-.3,'sus'],[GIVE+.6,'awe'],[GIVE+1.0,'warm'],[51,'awe']]),
   ...(cross?{L:HW([m[0]+.06,.80,m[2]+.27],{hand:'over',len:1.25}),R:HW([m[0]-.08,.86,m[2]+.3],{hand:'over',len:1.25})}:{L:HIP,R:holdP?grab(q,sheetD,{hand:'pinch',len:1.5}):tk>0?HW(mv([m[0]-.3,.7,m[2]+.2],[3.72,.92,.44],tk),{hand:'open',len:1.7}):rd&&t>L('m3')-.1?{fk:[26,136+5*Math.sin(t*7),0],hand:'point'}:HIP}),
   f:{pitch:rd?-13:holdP&&t<GIVE+1.6?14:0,yaw:0,lid:t>L('m1')&&t<L('m1',1)?.5:undefined}},{}))}
 // --- папа: осторожно спрашивает → засыпает в кресле → рука на плече → «это лук»
 {const sl=ramp(SITP+.3,SITP+1,t)*(1-ramp(UP-.35,UP,t)),hand=ramp(L('p2')-.75,L('p2')-.35,t)*(1-ramp(L('p2',1)+.1,L('p2',1)+.5,t)),turn=t>L('p2',1)+.25,hug=ramp(HUGT+.2,HUGT+.6,t)*(1-ramp(48,48.4,t)),wipe=ramp(L('n10')-.55,L('n10')-.25,t)*(1-ramp(L('n10',1)+.5,L('n10',1)+.9,t)),pat=ramp(HUGT+.75,HUGT+1.15,t)*(1-ramp(47.8,48.2,t));
  if(t>6.6)add(PA.draw(t,{see:step(t,[[0,[m[0],m[2]]],[L('n4')-.05,'cam'],[14,[4,-.6]],[SITP,[3.6,1.6]],[UP,[g[0],g[2]]],[L('p2',1)+.25,[1.4,1.6]],[48,[g[0],g[2]]],[L('s1')+.3,[5,-2.4]]]),body:t<14?[4.6,3]:t<UP?[AR[0]+3*fw[0],AR[1]+3*fw[1]]:turn&&t<48?[.6,1.7]:[3.6,2.6],emo:step(t,[[0,'worry'],[L('n4')-.1,'glad'],[14,'calm'],[UP,'awe'],[L('p2')-.4,'warm'],[L('p2',1)+.3,'worry'],[HUGT+.4,'awe'],[L('n10')-.6,'hurt'],[48.3,'glad']]),
   L:sl>.3?{to:[-1.16,2.0+.03*Math.sin(t*2),1.0],hd:[.3,.2,1],pn:[0,-1,.1],hand:'over'}:wipe>0?{fk:[mix(20,34,wipe),mix(20,146,wipe)+4*Math.sin(t*12)*wipe,0],hand:'fist'}:on(L('n3')-.2,L('n3',1)+.1)?{fk:[34,60,0],hand:'open'}:DN.L,
   R:sl>.3?{to:[1.16,2.0+.03*Math.sin(t*2),1.0],hd:[-.3,.2,1],pn:[0,-1,.1],hand:'over'}:hand>0?HW(mv([p[0]+.36,.9,p[2]+.2],[g[0]-.12,.78,g[2]+.1],hand),{hand:'over',len:1.5}):pat>0?HW(mv([p[0]+.3,.8,p[2]+.2],[g[0]+.02,1.34+.02*Math.sin(t*7),g[2]+.14],pat),{hand:'over',len:1.6}):on(L('n4')-.1,L('n4',1)+.3)?{fk:[24,132,0],hand:'open'}:DN.R,
   mod:c=>{if(sl>0)c.bow=(c.bow||0)-5*sl},f:{...(sl>.4?{lid:1,blink:1,mouth:'scream',open:.12+.2*Math.max(0,Math.sin(t*2)),ms:1.15,pitch:6}:{}),...(t>L('n10')-.6&&t<48?{drops:[[30,-10-20*((t*.6)%1),.8]]}:{}),tilt:sl>.4?8:0}},{}))}
 // --- бабушка кормит супом С ВИЛКИ: миска в дальней руке, вилка в ближней
 {const yl=row&&t>L('n6')-.3,has=t<31.2,bw=[b[0]-.4,.66,b[2]+.16],mo=[g[0]+.24,.93,g[2]+.27],pt=K(t,[[14.3,[b[0]-.3,1.0,b[2]+.34]],[14.65,[bw[0]+.12,.92,bw[2]+.12]],[14.95,[bw[0]+.12,.84,bw[2]+.12]],[15.6,[mo[0]+.2,mo[1],mo[2]+.05]],[16.05,[mo[0]+.2,mo[1],mo[2]+.05]],[16.55,[b[0]-.3,1.0,b[2]+.34]]]);
  if(on(12.6,39.5))add(B.draw(t,{see:step(t,[[0,[g[0],g[2]]],[17,[de[0],de[2]]],[19.8,[4,.4]],[31.3,[a[0],a[2]]],[36.5,[de[0],de[2]]]]),body:t<31?[b[0]-2,b[2]+.9]:[a[0]+.6,a[2]+1.4],emo:step(t,[[0,'warm'],[15.6,'joy'],[31.4,'shock'],[L('n6')-.05,'yell'],[L('n7')-.5,'smirk'],[L('n8'),'glad']]),
   R:yl?HW([b[0]-.52+.04*Math.sin(t*13),1.02+.06*Math.sin(t*13),b[2]+.3],{hand:'point',len:1.5}):has?grab(pt,(g_,w)=>{g_.save();g_.rotate(-1.35);forkD(g_,w);g_.restore()},{len:2.2,hand:'pinch'}):DN.R,L:has?grab(bw,(g_,w)=>{g_.translate(0,-.2);bowlD(g_,w)},{len:1.5,hand:'cup'}):HIP,sh:yl},{}))}
 // --- стол: миска, вилки (ложек больше нет)
 if(on(12.6,40.5)||t>50.5){add(D2(5.6,TY+.09,-1.25,(g_,w)=>bowlD(g_,w),{u:.27,key:'bw1',ord:.25}),D2(6.15,TY+.09,-1.3,(g_,w)=>bowlD(g_,w,'#e8323e',.9),{u:.27,key:'bw2',ord:.25}));for(const[i,x,z,r]of[[0,5.8,-1.1,1.2],[1,6.05,-1.06,1.9],[2,5.9,-1.04,1.5]])add(D2(x,TY+.02,z,(g_,w)=>{g_.scale(1,.45);forkD(g_,w,r)},{u:.25,key:'fk'+i,ord:.26}));
  for(let i=0;i<3;i++){const q=(t*.35+i/3)%1;add(D2(b[0]-.42+.05*Math.sin(q*6+i),.95+q*.3,b[2]+.16,g_=>{g_.globalAlpha=.35*Math.sin(q*PI);g_.beginPath();g_.arc(0,0,.12+.14*q,0,7);g_.fillStyle='#fff';g_.fill();g_.globalAlpha=1},{u:.27,key:'st'+i,ord:.3}))}}
 // капли с вилки: суп утекает сквозь зубцы
 for(let i=0;i<4;i++){const q=(t-15.15-i*.14)/.4;if(q>0&&q<1){const x=mix(b[0]-.42,g[0]+.4,cl(.1+i*.22));add(D2(x,mix(.92,.03,q*q),b[2]+.3,(g_,w)=>{g_.beginPath();g_.ellipse(0,0,.06,.1,0,0,7);fi(g_,'#e8323e',w*.7)},{u:.27,key:'dr'+i,ord:.5}))}}
 // --- дед: «во-о-от такого»
 {const big=ramp(L('d1')+.2,L('d1')+.7,t)*(1-ramp(L('d1')+1.15,L('d1')+1.6,t)),yl=t>L('n8')-.15&&t<L('n8',1)+.3;if(on(14,40))add(DE.draw(t,{see:step(t,[[0,[g[0],g[2]]],[35,[m[0],m[2]]],[38.3,[4,.5]]]),body:t<30?[6.0,1.6]:[4.4,1.6],emo:step(t,[[0,'smirk'],[L('d1')-.05,'joy'],[L('d1',1)+.1,'smirk'],[20,'glad'],[35.1,'shock'],[L('n8')-.1,'yell'],[38.4,'grit']]),
   L:yl?{fk:[60+12*Math.sin(t*12),40,0],hand:'fist'}:on(L('d1')-.1,20)?{fk:[mix(16,124,big),mix(6,14,big),0],hand:'open'}:DN.L,R:yl?{fk:[40,96,0],hand:'open'}:on(L('d1')-.1,20)?{fk:[mix(16,138,big),mix(6,8,big),0],hand:'open'}:DN.R,sh:yl},{}))}
 // --- сестра: скачет у окна
 if(t>47.4){const h=t>L('s1')-.3?.09*Math.abs(Math.sin((t-L('s1'))*7.5)):0;add(S.draw(t,{y:h,see:t<L('s1')+.9?[5.0,-2.4]:'cam',body:[4.9,.2],emo:'joy',R:t>L('s1')-.3?{fk:[110,18+10*Math.sin(t*9),0],hand:'point'}:DN.R,L:{fk:[40,50,0],hand:'open'}},{}))}
 // --- ГОША
 {const pin=ramp(.9,1.02,t)*(1-ramp(2.8,2.95,t)),press=on(-1,CK+.35)||t>CK2-.55,own=on(L('g2')+.4,L('n5')+.95),jp=[L('g2')+.62,L('g2')+1.02,L('n5')+.1].map(q=>cl((t-q)/.36)).find(q=>q>0&&q<1),y=jp?.26*4*jp*(1-jp):0,salt=ramp(16.3,16.7,t)*(1-ramp(19.3,19.6,t)),gv=ramp(SHEET,SHEET+.4,t),gv2=ramp(GIVE,GIVE+.38,t),rp=t>47&&!press?[g[0]+.05,mix(.62,.56,ramp(48.3,48.8,t)),g[2]+.3]:[g[0]+.1,.72,g[2]+.28],hug=G.pos(t).r&&t>HUGT+.3&&t<L('g3')-1.25;
  const yaw=Math.atan2(cam.p[0]-g[0],cam.p[2]-g[2]);
  const carry={fk:[15,4,0],hand:'wrap',r:.08,obj:rem({r:.05,s:.8})};
  let R=carry,L_=DN.L;
  if(press){const dn=ramp(CK-.14,CK-.03,t)*(1-ramp(CK+.12,CK+.28,t))+(t>CK2-.6?ramp(CK2-.14,CK2-.02,t):0),u=.268*.85;R=grab(rp,rem({r:.04,s:.85}),{len:1.2});L_=PT([rp[0]-.03*(1-dn)+.0,rp[1]+.4*u-.03*(1-dn),rp[2]+.05+.03*(1-dn)],[.9,.32,-.1],yaw)}
  else if(pin>.3)L_={fk:[34,60,0],hand:'open'};
  else if(on(L('n1')-.1,L('n1',1)+.2))L_={fk:[24,140,0],hand:'point'};
  else if(on(16.35,19.4))L_={fk:[30+8*Math.sin(t*20)*salt,140,0],hand:'open'};
  else if(on(L('g1')-.1,L('g1',1)+.3))L_={fk:[40,92,0],hand:'open'};
  else if(own||jp){L_={fk:[150,16,0],hand:'open'}}
  else if(on(L('n5')+.95,L('n5',1)+.3))L_={fk:[52,70+10*Math.sin(t*14),0],hand:'open'};
  else if(t>=SHEET&&t<GIVE+.42)L_=grab(mv(mv([g[0]+.02,.62,g[2]+.24],[g[0]+.05,.74,g[2]+.3],gv),[3.72,.9,.42],gv2),t>SHEET+.18?sheetD:undefined,{hand:'pinch',len:1.75});
  else if(t>=GIVE+.42&&t<GIVE+.9)L_=HW(mv([3.72,.9,.42],[g[0]+.1,.6,g[2]+.2],ramp(GIVE+.44,GIVE+.85,t)),{hand:'open',len:1.6});
  else if(hug){L_=HW([p[0]+.1,.68,p[2]+.32],{hand:'over',len:1.5});R=t<HUGT+.3?carry:HW([p[0]+.1,.66,p[2]+.42],{hand:'wrap',len:1.4,obj:rem({r:.05,s:.8})})}
  if(on(L('g3')-.75,CK2-.55)){const fl=ramp(L('g3')-.45,L('g3')-.15,t),un=ramp(L('g3',1)+.6,L('g3',1)+.95,t),c=Math.cos(PI*(fl-un));R=grab(rp,(g_,w)=>{g_.save();g_.translate(0,-.5*(fl-un));g_.scale(Math.max(.08,Math.abs(c)),1);(c<0?back:rem({r:0,s:.85}))(g_,w);g_.restore()},{len:1.25});L_=t<L('g3',1)+.5?PT([rp[0]-.09,rp[1]-.02,rp[2]+.06],[.9,.3,-.1],yaw,1.4):DN.L}
  add(G.draw(t,{y,see:step(t,[[0,[g[0]+.1,g[2]+1]],[CK+.2,[a[0],a[2]]],[2.75,[a[0],a[2]]],[L('n1',1)-.1,[a[0],a[2]]],[7,'cam'],[13,[b[0],b[2]]],[17,[de[0],de[2]]],[19.8,[p[0],p[2]]],[L('g1')-.1,'cam'],[24.2,[m[0],m[2]]],[L('g2')-.05,'cam'],[L('g2')+.55,'cam'],[L('n5')+.25,[m[0],m[2]]],[L('n6')-.2,[a[0],a[2]]],[L('n7')-.2,[b[0],b[2]]],[L('n8')-.2,[de[0],de[2]]],[SHEET-.5,[m[0],m[2]]],[L('p2')-.4,[p[0],p[2]]],[L('p2',1)+.4,[p[0]-.1,p[2]]],[L('g3')-1,'cam'],[L('g3')-.6,[g[0]+.08,g[2]+1]],[L('s1')-.05,'cam'],[CK2-.7,[g[0]+.08,g[2]+1]]]),
   body:t<13?[3.35,3]:on(13,19.6)?[5.9,.1]:on(39,L('p2')-.4)?[4,2]:hug?[p[0],p[2]]:[3.55,3],emo:step(t,[[0,'smirk'],[CK+.05,'awe'],[.95,'shock'],[1.6,'grit'],[2.85,'awe'],[L('n1')-.15,'smirk'],[L('n2',1),'joy'],[13.3,'glad'],[14.8,'worry'],[16.0,'shock'],[L('d1')+.9,'smirk'],[20,'smirk'],[L('g1')-.3,'awe'],[24.5,'glad'],[L('g2')+.4,'shock'],[L('n5')-.1,'fear'],[L('n5',1),'fear'],[L('n6')-.2,'shock'],[SHEET-.9,'worry'],[GIVE-.1,'sad'],[GIVE+.8,'awe'],[L('p2')-.3,'awe'],[L('p2',1)+.6,'awe'],[L('n9')-.2,'warm'],[HUGT+.3,'glad'],[L('g3')-.7,'awe'],[L('s1')+1.4,'glad'],[CK2-.6,'smirk']]),L:L_,R,
   mod:c=>{if(jp){c.feet3=c.feet3||undefined;c.hip=[0,1.76]}if(pin>0)c.bow=(c.bow||0)-5*pin;if(t>SHEET-.8&&t<GIVE)c.bow=(c.bow||0)+7*ramp(SHEET-.8,SHEET-.3,t)},bend:pin*.05*Math.sin(t*15),
   f:{ears:own?.6:pin>.5?.3+.2*Math.sin(t*15):.1,pitch:own?-26:on(SHEET-.8,GIVE)?10:on(L('g3')-.6,L('g3',1)+.3)||press?16:0,tilt:5*Math.sin(t*15)*pin,...(pin>.5?{mouth:'flat',open:.3,ms:1.32}:{}),...(salt>.1&&!spk('G',t)?{mouth:'scream',open:.35+.25*Math.sin(t*9),ms:1.25}:{})},sh:on(L('n5'),L('n5',1))},{noShadow:y>.05?1:0}));
  // пересолено: пар из ушей
  if(salt>.05&&salt<.99||on(16.6,18.0))for(const q of[-1,1])add(burst(g[0]+q*.3,1.2,g[2],((t*2.2+(q>0?.4:0))%1)*.6,5,{v:4,w:.4,a:q>0?-.5:PI+.5,g:-3,fade:1.6,key:'ste'+q,draw:g_=>{g_.beginPath();g_.arc(0,0,.14,0,7);g_.fillStyle='#fff';g_.fill()}}));
  if(own||jp||on(L('n5')+.9,L('n5',1)+.3))for(let i=0;i<3;i++){const e=((t*1.8+i/3)%1);add(D2(g[0]+(i-1)*.34,1.35-e*.25,g[2]+.2,(g_,w)=>{g_.globalAlpha=1-e;g_.beginPath();g_.ellipse(0,0,.05,.09,0,0,7);fi(g_,'#a8e4ff',w*.6);g_.globalAlpha=1},{u:.27,key:'sw'+i,ord:.5}))}}
 // --- зритель читает мысли
 const hud=g_=>{click(g_,t,CK,560,1150);click(g_,t,CK2,560,1150);for(const[a_,b_,k,txt,o]of SB){if(t<a_||t>b_+.2)continue;const[h,y0]=HD[k],q=h.pos(t).p,sit=k=='papa'&&t>SITP+.3&&t<UP,own=o.own&&t<L('n5')+.8;let y=q[1]+(sit?1.78:y0);const s_=proj(cam,[q[0]+(o.dx||0),y,q[2]]);let dy=0;if(own)for(const j of[L('g2')+.8,L('g2')+1.2,L('n5')+.28])dy-=ring(t,j,58,3.2,6);const r=own?.1*ring(t,L('g2')+.8,1,3,5):0;sub(g_,s_[0],Math.max(215,s_[1]+dy),txt,t-a_,{out:b_-a_,...o,r})}
  if(t>L('s1')+1.0&&t<CK2+.1){const s_=proj(cam,[5.05,2.5,-2.7]);if(s_[0]>-300&&s_[0]<1500&&t<END-1.35)sub(g_,s_[0],Math.max(170,s_[1]),'НЕ НАЖИМАЙ!!!',t-L('s1')-1.0,{size:78,c:'#9fe4ff',out:END-1.55-L('s1')-1.0})}};
 // --- снеговик: заглядывает, потом колотит в стекло
 const kn=t>L('s1')-.5,sm=kn?[5.05,.34,-2.95,0,.0,.9,.5+.5*Math.sin(t*15),.55+.45*Math.sin(t*15+2),0]:t<14?[4.7,.32,-4.2,0,-.5,.4,.1,.1,0]:t<32?[5.5+.1*Math.sin(t),.32,-3.9,0,.2,.5,.15,.1,0]:[5.0,.32,-3.6,0,-.3,.6,.2,.15,0];
 return{cam,mood:['glamp'],sc:[mix(cam.l[0],4.2,.4),0,-.2],sbi:6.5,props:{arm:[AR[0],0,AR[1],AY,-(ring(t,SITP+.45,.1,1.9,3.5)),0],tab:TAB},st:{sm:1,hour:19.1+t/3600,dusk:1,tv:0,lv:{fix:1,tb:[.42,-.72],sm}},snow:0,flash:t>CK&&t<CK+.12?.2*(1-(t-CK)/.12):t>CK2&&t<CK2+.12?.2*(1-(t-CK2)/.12):0,insert:hud,itint:[1,1,1],actors:Ac}};
export const{DUR,SHOTS,shotAt}=shots(f,END);export{REG,proj as PROJ}from'./gkit.js';
