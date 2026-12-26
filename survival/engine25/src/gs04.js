// ШОРТС «ГОША» №4 «Я НЕ СПЛЮ, Я СМОТРЮ» (ep=gs4): ОДИН ДУБЛЬ без склеек: зал → верёвка → вилка → двор → грузовик → корабль и шторм → обратно в зал (петля). Сценарий: gosha_shorts/videos/s04_smotryu/SCRIPT.md
import{LN,WL,W as WD,END,ENV}from'./words_gs4.js';import*as A from'./ep11u.js';import{sm,runner}from'./gs01.js';import{path3}from'./cine.js';import{PIER,ROAD,DK,SEA,sea,loc}from'./more_k.js';
const{P,K,mix,cl,nz,ink,D2,PI,fly,HIP,W,dust,burst,dropl,part,cord,it,zzz,stickO}=A,I='#2c0865',D=PI/180,L=(n,e=0)=>LN[n][e];
const envA=(c,t)=>{const q=ENV[c];if(!q)return 0;const x=t*25,i=x|0;return mix(+q[i]||0,+q[i+1]||0,x-i)/9};
const spk=(c,t)=>Object.entries(LN).some(([n,[a,b]])=>WL[n]==c&&t>a-.05&&t<b+.06),LP={G:[1.7,0],M:[1.95,0],P:[1.9,.2],D:[1.9,.2],B:[1.9,0]};
const lip=(c,t,o={})=>{const[ms,my]=LP[c],v={ms:1.15,my,sb:.03};if(!spk(c,t))return v;const e=envA(c,t),w=.5+.5*Math.sin(t*2*PI*5.6);return{...v,ms,sb:.2,mouth:o.sh?'scream':'flat',happy:0,open:cl(.16+.62*e+.3*w*(.3+e),.16,1)}};
const nod=(c,t)=>spk(c,t)?7*envA(c,t):0,ss=(a,b,x)=>sm((x-a)/(b-a)),mv=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const avg=(f,t,w)=>{let q=null,n=0;for(let i=-4;i<=4;i++){const g=Math.exp(-i*i/5),v=f(t+i*w/4);n+=g;q=q?q.map((a,j)=>a+v[j]*g):v.map(a=>a*g)}return q.map(a=>a/n)};
// ===== ВРЕМЕНА (те же формулы в mix.py)
export const P1=L('p1'),P1E=L('p1',1),DSC=L('b1',1)+.05,SWP=L('p2')-.55,FALL=L('p2',1)-.2,FLR=FALL+.42,CLK=L('m1')-.35,LIFT=L('b2',1)+.1,RUN=LIFT+.4,TOSS=LIFT+4.0,TL=TOSS+.75,TS=TL+.25,BRK=L('b3',1)+.45,JF=BRK+.5,SL=JF+1.15,TVS=L('p4',1)-.1,TVX=TVS+1.0,LA=L('g3')-.6,HL=LA+2.55,TVH=HL+.45,SIT=L('g4',1)+.05,RCH=L('g5')-1.35;
const CX=2.85,CZ=-1.12,uP=A.ROLE.a_papa[2],uG=A.ROLE.goshaU1[2],uM=A.ROLE.m3[2],uB=A.ROLE.a_baba[2],uD=A.ROLE.a_ded[2],SEAT=.42/uP;
// храп: фаза 0…1 (вдох до .55, выдох дальше), пауза, когда папа «смотрит» и когда выключили телевизор
export const SNP=2.1;export const snOn=t=>!(t>P1-.45&&t<P1E+.35||t>L('p2')-.5&&t<L('p2',1)+.4||t>CLK-.05&&t<L('m2')+.6||t>L('p4')-.45&&t<L('p4',1)+.3||t>L('p5')-.4&&t<L('p5',1)+.3||t>HL-.1&&t<HL+.9||t>RCH-.2);
const snP=t=>((t+.75)%SNP)/SNP,snA=t=>snOn(t)?Math.sin(PI*cl(snP(t)/.55)):0;
const memo=f=>{const m=new Map();return t=>{const k=Math.round(t*1e5);let v=m.get(k);if(!v){if(m.size>4000)m.clear();m.set(k,v=f(t))}return v}};
// ===== ТРАНСПОРТ
const TK=[[0,3.2],[TS,3.2],[TS+1.1,6.2],[BRK,41.5],[BRK+.62,46],[99,46]],trX=t=>path3(TK,t)[0];
export const trk=memo(t=>{const v=(trX(t+.04)-trX(t-.04))/.08,b=v>.5?1:0;return[trX(t),b*(.025*Math.sin(t*19)+.02*Math.sin(t*31)),ROAD,0,.012*b*Math.sin(t*13),-.075*Math.exp(-(((t-BRK-.5)/.28)**2))+.03*Math.exp(-(((t-TS-.4)/.35)**2))]});
const SK=[[0,58.6],[SL+.1,58.6],[SL+1.6,60.4],[LA,78],[LA+2,81],[99,82]],shX=t=>path3(SK,t)[0],strm=t=>K(t,[[0,.05],[SL+.6,.08],[L('g1')-.2,.8,'io'],[TVS,1,'io'],[99,1]]),gw=t=>t>L('p5')-.6?[mix(shX(LA)+46,shX(LA)-2,cl((t-L('p5')+.6)/(LA-L('p5')+.6)))-cl(t-LA,0,3)*20,7.4*ss(L('p5')-.6,LA-.3,t)*(1-.7*ss(LA+.4,LA+1.6,t))]:null;
const SEA_=(x,z,t)=>sea(x,z,t,strm(t),gw(t)),shp0=t=>{const x=shX(t),z=ROAD,h=(a,b)=>SEA_(x+a,z+b,t);return[x,(h(0,0)*2+h(3.4,0)+h(-3.4,0))/4+DK,z,0,-Math.atan((h(0,1.3)-h(0,-1.3))/2.6)*.6,Math.atan((h(3.4,0)-h(-3.4,0))/6.8)*.8]},shp=memo(t=>avg(shp0,t,.12));
// перелёт домой: общая дорожка, k — место в строю
const HP=[[0,78,7,13],[LA,78,7,13],[LA+.75,55,14.5,16],[LA+1.45,25,10.5,18],[LA+1.95,7,4.6,14.5],[LA+2.25,3.2,1.5,7.4],[HL,CX,0,CZ],[99,CX,0,CZ]];
const home=(t,lag)=>avg(q=>path3(HP,q-lag).slice(0,3),t,.1);
// ===== КРЕСЛО: [x,y,z,ry,rx,rz], вращение вокруг середины (y=.6)
const chR=runner([[RUN,TOSS,[CX,CZ],[2.9,3.2],[3.05,10.5]]],uM,1.75),arc=(k,h)=>4*h*k*(1-k);
const spin=(p,rz)=>{const s=Math.sin(rz),c=Math.cos(rz);return[p[0]+.6*s,p[1]+.6-.6*c,p[2],p[3]||0,p[4]||0,(p[5]||0)+rz]};
const onT=(t,l)=>{const b=trk(t);return[...loc(b,l),0,b[4],b[5]]},onS=(t,l)=>{const b=shp(t);return[...loc(b,l),0,b[4],b[5]]},cS=t=>{const s=strm(t);return[.55+.22*s*Math.sin(t*1.3),0,-.12+.12*s*Math.sin(t*1.7+1)]};
export const chair=memo(t=>{if(t<TOSS){const g=chR(t),u=ss(LIFT,RUN-.05,t),b=t>RUN?.05*Math.abs(Math.sin(t*9.5)):0;return[g.x,.4*u+b*u,g.z,mix(-.12,0,ss(RUN,RUN+1,t)),0,(t>LIFT?.05*Math.sin(t*9.5)*u:0)]}
 if(t<TL){const k=(t-TOSS)/(TL-TOSS),a=chair(TOSS-.001),b=onT(t,[-.1,.9,-.15]);const p=mv(a,b,k);p[1]+=arc(k,1.35);return spin(p,-2*PI*sm(k))}
 if(t<JF){const b=onT(t,[-.1,.9,-.15]);b[1]+=.12*Math.abs(Math.sin((t-TL)*9))*Math.exp(-(t-TL)*5)+(t>TS?.015*Math.abs(Math.sin(t*17)):0);return b}
 if(t<SL){const k=(t-JF)/(SL-JF),p=mv(onT(t,[-.1,.9,-.15]),onS(t,cS(t)),k);p[1]+=arc(k,2.7);return spin(p,-2*PI*sm(k))}
 if(t<LA){const p=onS(t,cS(t));p[1]+=.2*Math.abs(Math.sin((t-SL)*8))*Math.exp(-(t-SL)*4);return p}
 if(t<HL){const h=home(t,0),k=ss(LA,LA+.45,t),a=onS(t,cS(t)),e=mv(a,[...h,0,0,0],k);return spin(e,2*PI*sm((t-LA-.2)/1.75)+.1*Math.sin(t*6)*(1-ss(HL-.5,HL,t)))}
 return[CX,.16*Math.abs(Math.sin((t-HL)*8.5))*Math.exp(-(t-HL)*5),CZ,-.12*ss(HL,HL+.3,t),0,.04*Math.sin((t-HL)*20)*Math.exp(-(t-HL)*5)]});
// точка в осях кресла → мир
const inC=(t,l)=>loc(chair(t),l);
// ===== ЛЮДИ
const legs=(u,ps)=>runner(ps,u,1.75),OF={B:[-1.02,.12],G:[-.95,.68],M:[1.02,.42],D:[.98,1.12]},rl=(o)=>[RUN,TOSS,[CX+o[0],CZ+o[1]],[2.9+o[0],3.2+o[1]],[3.05+o[0],10.5+o[1]]],TO_=(c,a,b,f)=>[a,b,f,[CX+OF[c][0],CZ+OF[c][1]]];
const RN={B:legs(uB,[TO_('B',L('b2',1)-.75,LIFT+.05,[1.05,.42]),rl(OF.B)]),
 M:legs(uM,[[DSC+.4,DSC+1.6,[.3,-.75],[.3,1.1]],[L('p2',1)+.1,CLK-.45,[5.5,-.5],[4.02,.7]],TO_('M',L('b2')-.05,L('b2')+.9,[4.02,.7]),rl(OF.M)]),
 D:legs(uD,[[FLR+1.0,FLR+1.8,[.42,-.1],[.6,.9]],[L('m2')-.1,L('b2')+.6,[1.2,1.2],[3.0,.95],[3.95,.72]],TO_('D',L('b2')+.8,LIFT+.1,[3.95,.72]),rl(OF.D)]),
 G:runner([[P1E+.45,P1E+1.35,[2.0,-.36],[1.72,.32]],[L('b1')+.9,DSC,[1.72,.32],[1.2,.9],[.1,1.0]],[L('m2')+.2,L('b2'),[1.98,.24],[2.05,.25]],TO_('G',L('b2',1)-.6,LIFT+.05,[2.05,.25]),rl(OF.G)],uG)};
const TKS={B:[1.15,.9,.3],G:[1.72,.9,-.45],M:[3.02,.42,.05],D:[-1.72,.9,.1]},SHS={B:[1.72,0,-.35],G:[-.45,0,.62],M:[-3.6,0,-.02],D:[-1.95,0,.35]},HO={B:[.5,.75,-.5,.03],G:[-1.02,.25,.45,0],M:[-.7,1.75,-.7,.04],D:[.2,2.1,-.9,.06]},HS_={B:[4.55,-.75],G:[2.05,.42],M:[5.35,-.35],D:[4.0,-.2]},SG={B:1,G:-1,M:1,D:-1};
// где человек: {p:[x,y,z], rz, air, r: бег}
const who=(c,t)=>{const lag={B:.05,G:.1,M:.12,D:.0}[c];if(t<TOSS+lag){const r=RN[c](t);return{p:[r.x,0,r.z],rz:0,r}}
 const a1=TOSS+lag,b1=TL+lag*.8;if(t<b1){const k=(t-a1)/(b1-a1),r=RN[c](TOSS+1);const p=mv([r.x,0,r.z],loc(trk(t),TKS[c]),k);p[1]+=arc(k,c=='M'?.9:1.1);return{p,rz:0,air:1}}
 const l2={B:.06,G:.12,M:.02,D:.18}[c],a2=JF+l2,b2=SL+l2;if(t<a2){const b=trk(t);return{p:loc(b,TKS[c]),rz:b[5],on:'t'}}
 if(t<b2){const k=(t-a2)/(b2-a2),p=mv(loc(trk(t),TKS[c]),loc(shp(t),SHS[c]),k);p[1]+=arc(k,c=='M'?3.3:2.5);return{p,rz:SG[c]*2*PI*sm(k),air:1}}
 if(t<LA+.02){const b=shp(t);return{p:loc(b,SHS[c]),rz:b[5],on:'s'}}
 const o=HO[c],h1=HL+o[3]*1.1;if(t<h1){const h=home(t,o[3]),k=ss(LA,LA+.5,t),e=ss(LA+1.7,h1,t),p=mv(loc(shp(t),SHS[c]),[h[0]+mix(o[0],HS_[c][0]-CX,e),h[1]+o[1]*(1-e),h[2]+mix(o[2],HS_[c][1]-CZ,e)],k);return{p,rz:c=='G'?0:SG[c]*2*PI*ss(LA+.3,h1,t)+.3*Math.sin(t*5+o[0])*(1-e),air:1}}
 return{p:[HS_[c][0],0,HS_[c][1]],rz:0,on:'h'}};
// ===== ТЕЛЕВИЗОР
const TVST=[4.75,.53,1.5,-2.45,0,0],tvD=t=>{const d=who('D',t).p;return[d[0]+.02,.66+.03*Math.sin(t*9.5),d[2]+.44,-2.75,0,.05*Math.sin(t*9.5)]};
const tvL=t=>{const s=strm(t),k=cl((t-TVS)/.72);return[2.5+.12*s*Math.sin(t*1.3+.6)-.35*k,0,.1+.1*Math.sin(t*1.9)*s*(1-k)+1.75*k*k]};
const tvP=t=>{if(t<L('b2',1)-.35)return TVST;if(t<TOSS)return mv(TVST,tvD(t),ss(L('b2',1)-.35,LIFT+.25,t));if(t<TL){const k=(t-TOSS)/(TL-TOSS),p=mv(tvD(TOSS),[...loc(trk(t),[-1.12,.9,.62]),1.2,0,0],k);p[1]+=arc(k,1.1);return p}
 if(t<JF+.1){const b=trk(t);return[...loc(b,[-1.12,.9,.62]),1.2,b[4],b[5]]}if(t<SL+.1){const k=(t-JF-.1)/(SL-JF),b=shp(t),p=mv([...loc(trk(t),[-1.12,.9,.62]),1.2,0,0],[...loc(b,tvL(t)),-1.1,b[4],b[5]],k);p[1]+=arc(k,2.2);p[5]-=2*PI*sm(k);return p}
 if(t<TVS+.72){const b=shp(t);return[...loc(b,tvL(t)),-1.1,b[4],b[5]]}if(t<TVX+.25){const q=TVS+.72,e=t-q,b=shp(q),p=loc(b,tvL(q));return[p[0]+e*1.9,p[1]+.35*e*6*.5-9*e*e,p[2]+2.6*e,-1.1,1.6*e,-1.4*e]}
 if(t>HL-.12&&t<TVH){const k=(t-HL+.12)/(TVH-HL+.12),p=mv([5.2,2.3,6.5,-2.45,0,2*PI],TVST,k);p[1]+=arc(k,.35);return p}
 if(t>=TVH)return[TVST[0],TVST[1]+.09*Math.abs(Math.sin((t-TVH)*11))*Math.exp(-(t-TVH)*6),TVST[2],TVST[3],0,.05*Math.sin((t-TVH)*24)*Math.exp(-(t-TVH)*6)];return null};
// ===== ВЕЩИ
const pult=(g,w,q)=>{g.save();g.rotate(q?.ax||0);g.beginPath();g.roundRect(-.2,-.72,.4,1.25,.1);g.fillStyle='#3a3358';g.fill();ink(g,w);g.beginPath();g.arc(0,-.55,.085,0,7);g.fillStyle='#ff3a3a';g.fill();for(let j=0;j<4;j++)for(let i=0;i<2;i++){g.beginPath();g.arc(-.08+i*.16,-.34+j*.16,.052,0,7);g.fillStyle=['#fff6ea','#ffc23a','#8ad0ff','#fff6ea'][j];g.fill()}g.restore()};
const cuke=(g,w,q)=>{g.save();g.rotate((q?.ax||0));g.beginPath();g.ellipse(0,-.1,.2,.66,0,0,7);g.fillStyle='#58b040';g.fill();ink(g,w);for(const[x,y]of[[-.06,-.4],[.07,-.15],[-.05,.1],[.06,.3]]){g.beginPath();g.arc(x,y,.035,0,7);g.fillStyle='#d4f0a0';g.fill()}g.beginPath();g.ellipse(-.09,-.2,.03,.26,0,0,7);g.fillStyle='rgba(255,255,255,.45)';g.fill();g.restore()};
const fish=(x,y,z,t,r=0,u=.24)=>D2(x,y,z,(g,w)=>{g.rotate(r+.35*Math.sin(t*22));g.beginPath();g.moveTo(-.62,0);g.lineTo(-1.1,-.4);g.lineTo(-1.0,0);g.lineTo(-1.1,.4);g.closePath();g.fillStyle='#ff9a3a';g.fill();ink(g,w);g.beginPath();g.ellipse(0,0,.72,.4,0,0,7);g.fillStyle='#ffb84a';g.fill();ink(g,w);g.beginPath();g.arc(.4,-.08,.13,0,7);g.fillStyle='#fff';g.fill();ink(g,w*.7);g.beginPath();g.arc(.43,-.08,.06,0,7);g.fillStyle=I;g.fill();g.beginPath();g.ellipse(-.05,.04,.18,.1,.5,0,7);ink(g,w*.7)},{u,key:'fish',ord:.4});
const puff=(x,y,z,t,s=1)=>D2(x,y,z,g=>{for(let i=0;i<4;i++){const q=cl((snP(t)-.55)/.45)+i*.0,k=cl(q*1.25-i*.12);if(k<=0||k>=1)continue;g.globalAlpha=.75*(1-k);g.beginPath();g.arc(s*(k*1.9+i*.12),-.5*k-.12*i,.12+.26*k,0,7);g.fillStyle='#fff';g.fill()}g.globalAlpha=1},{u:.27,key:'puff',ord:.5});
const spl=(x,y,z,l,n=26,v=9,o={})=>l>0&&l<1.4&&burst(x,y,z,l,n,{v,w:1.0,floor:9,g:13,draw:(g,i)=>{g.beginPath();g.arc(0,0,.12+.07*(i%3),0,7);g.fillStyle=i%3?'#ffffff':'#a8e0ff';g.fill()},...o});
const wv=(t,s,a=66)=>({L:{fk:[a+13*Math.sin(t*6.1+s),18,0],hand:'open'},R:{fk:[a+13*Math.cos(t*5.3+s),18,0],hand:'open'}}),DN={L:{fk:[14,-10,0]},R:{fk:[14,-10,0]}};
const sway=(t,s,k)=>p=>{p.feet3=[[-.5,0,-.15,1,0,-.35],[.5,0,.15,1,0,.35]];p.hip=[.1*k*Math.sin(t*2.6+s),1.62+.05*Math.sin(t*5+s)];p.bow=(p.bow||0)+5*k*Math.sin(t*2.1+s)};
const sitF=(t,s=0)=>({hip:[0,.62],feet3:[[-.52,0,1.0,1,0,-.35],[.52,0,1.0,1,0,.35]]});
// ===== КАМЕРА: ключи относительно кресла (в комнате — обычные координаты через R)
const R=(t,x,y,z,a,b,c,f)=>[t,x-CX,y,z-CZ,a-CX,b,c-CZ,f],hk=[2.6,1.22,1.5,2.58,1.06,-.75,51];
const F=[R(0,...hk),R(P1-.1,2.62,1.22,1.36,2.6,1.08,-.75,49),R(P1E+.2,2.56,1.24,1.5,2.52,1.08,-.75,51),R(P1E+1.3,2.15,1.3,2.5,1.95,1.05,-.3,52),R(L('n1')+2.6,.75,1.35,3.0,1.35,1.05,-.2,52),R(L('b1')-.1,.7,1.32,2.55,1.05,1.1,.2,49),R(L('b1',1)-.1,.95,1.3,2.3,1.1,1.12,.2,48),
 R(DSC+1.0,2.3,1.35,2.75,2.45,1.25,-.5,52),R(SWP-.3,2.35,1.25,2.45,2.42,1.16,-.5,51),R(FALL,2.4,1.22,2.35,2.45,1.12,-.5,51),R(FLR+.3,2.7,1.3,2.8,2.5,.9,-.4,51),R(CLK-.35,2.7,1.45,3.8,4.35,1.02,.7,54),R(L('m1',1),2.9,1.42,3.7,4.4,1.08,.7,53),R(L('p3')-.05,2.7,1.3,2.35,2.8,1.12,-.7,48),R(L('p3',1)-.1,2.75,1.28,2.1,2.8,1.12,-.7,47),R(L('m2')+.35,2.7,1.38,3.7,4.1,1.08,.5,53),R(L('b2')+.1,2.1,1.38,3.9,1.75,1.02,-.2,54),R(L('b2',1)-.3,2.45,1.35,3.9,2.3,1.02,-.4,54),R(LIFT,2.8,1.35,4.1,2.85,1.1,-.6,55),
 [RUN+.6,-.35,1.5,5.7,0,1.1,.5,56],[RUN+1.9,-1.9,2.2,6.9,.1,1.3,0,58],[TOSS-.5,-2.2,3.3,8.8,.3,.9,0,57],[TOSS+.4,-1.0,2.7,7.6,.2,.8,0,57],[TL+.6,.2,1.7,6.9,.15,.9,0,54],[L('d1')+.2,-1.0,.95,6.2,-.55,.95,0,52],[L('b3')+.2,.9,.95,5.6,.3,.95,0,51],[BRK-.1,1.6,1.1,6.8,.9,1.0,0,55],
 [JF+.5,-.8,.4,9.0,.5,.4,0,58],[SL+.4,-1.9,2.3,8.2,-.5,1.1,0,57],[SL+1.6,1.6,2.6,6.9,-.5,1.0,0,56],[L('g1')+.2,-.9,2.1,4.9,-.3,.95,0,52],[L('p4')+.2,-.2,1.9,4.1,-.05,.95,0,48],[TVS+.4,.5,2.6,5.7,1.0,.4,.3,56],[TVX+.05,.7,2.4,5.9,1.25,.1,.5,57],[L('g2')+.3,-.5,2.1,4.7,.05,.9,0,52],[L('p5')+.3,-.8,1.8,4.1,0,.95,0,49],[L('p5',1)+.5,-3.6,1.2,7.8,1.2,1.7,0,62],[LA-.2,-3.4,2.0,8.4,.6,1.2,0,62],
 [LA+.5,-1.2,1.3,6.6,-.1,1.0,0,56],[LA+1.2,-1.0,1.1,5.6,-.2,1.0,0,54],[LA+1.95,.3,1.5,6.0,-.2,1.0,0,56],[HL+.05,.1,1.6,5.3,.0,.95,.5,55],[HL+.8,-.1,1.55,4.9,-.2,.92,.6,53],R(L('g4')+.2,2.4,1.5,3.5,2.35,.98,-.3,51),R(SIT+.5,2.65,1.3,2.0,2.66,1.05,-.7,50),R(RCH+.5,2.66,1.2,1.62,2.6,1.05,-.75,51),R(L('g5')-.1,2.62,1.2,1.42,2.6,1.06,-.75,50),R(END,...hk)];
const anc=memo(t=>{const g=q=>chair(q).slice(0,3),k=ss(LA+.2,LA+.7,t)*(1-ss(HL-.5,HL-.1,t)),c=mv(avg(g,t,.3),k>0?avg(q=>home(q,0),t,.12):[0,0,0],k);if(t>LIFT&&t<RUN)c[1]*=.6;return[c[0],c[1]*(t<JF?.7:1),c[2]]}),camK=memo(t=>{const a=anc(t),v=path3(F,t);const p=[a[0]+v[0],a[1]+v[1],a[2]+v[2]];if(p[0]>PIER-2&&t>JF)p[1]=Math.max(p[1],SEA_(p[0],p[2],t)+.75);return[...p,a[0]+v[3],a[1]+v[4],a[2]+v[5],v[6]]});
const f=(l,d,t)=>{const cv=avg(camK,t,.14),out=ss(RUN+.9,RUN+2,t)*(1-ss(HL-.45,HL-.1,t)),cam=fly([[0,...camK(t)],[1,...camK(t)]],{hand:out?.2:.12,blur:t>RUN&&t<HL?3:4.5,sm:.01,kick:[[FLR,.03],[TL,.05],[SL,.06],[HL,.06],[TVH,.02]]});{const a=camK(t);for(let i=0;i<3;i++){cam.p[i]+=cv[i]-a[i];cam.l[i]+=cv[i+3]-a[i+3]}cam.fov=cv[6]}
 const st_=strm(t),onShip=t>SL&&t<LA;cam.roll=(cam.roll||0)+(onShip?-.35*shp(t)[5]*ss(SL,SL+1,t)*(1-ss(LA-.3,LA,t)):0)+(t>LA&&t<HL?.12*Math.sin(PI*cl((t-LA)/(HL-LA)))*Math.sin(t*2.4):0);
 const Ac=[],add=(...a)=>Ac.push(...a.filter(Boolean)),C=chair(t),gap=t>HL?0:0;
 const tvOn=t<CLK||t>TVH+.45,fl=.35+.35*Math.sin(t*5.1)*Math.sin(t*2.3)+.2*nz(t*7,3);
 // --- папа: поза сна в кресле; рука с пультом на животе
 const asl=t<RCH-.6,pa=snOn(t)?snP(t):.5,sa=snA(t),fell=ss(HL-.02,HL+.5,t),tk=t>=LA+.32,sayP=spk('P',t);
 const breath=.05*sa,swp=t>SWP-.5&&t<L('p2')+.12,hB=[.12,SEAT+1.12+breath,1.02];
 if(t<HL-.02||fell<1&&0){const pc=loc(C,[.02,3*uP,.44]),pp=[pc[0],pc[1]-3*uP,pc[2]];const sq=t>L('p2')-.02&&t<L('p2')+.4;
  add(P('a_papa',pp[0],pp[2],{say:'',hip:[0,SEAT-.22],feet3:[[-.8,.05,1.15,1,0,-.4],[.8,.05,1.25,1,0,.4]],body:[pp[0]+(t<RUN?-.25:0),pp[2]+6],see:[pp[0]+(t<RUN?-.6:.2),pp[2]+6],emo:'calm',L:{to:[-1.16,SEAT+.75+breath,1.0],hd:[.3,.2,1],pn:[0,-1,.1],hand:'over'},
   R:tk?{fk:[34,10,0],hand:'open'}:{grip:swp&&!sq?[.42,SEAT+.78+breath,1.1]:hB,hd:[-.9,.1,.3],pn:[0,-.2,-1],r:.1,hand:'wrap',...(swp?{}:{obj:pult})},
   rot:-C[5],piv:3,mod:p=>{p.bow=-3+3*breath*10},f:{lid:1,blink:1,pitch:(sayP?-4+nod('P',t):-13+9*(1-sa)),tilt:sayP?0:5,...lip('P',t),...(sayP?{}:snOn(t)?{mouth:'scream',ms:1.25+.35*sa,open:.12+.55*sa}:{})}},{y:pp[1],key:'papa'}));
  if(snOn(t)&&t<LA){const m=loc(C,[.12,1.42,.8]);add(puff(m[0]+.12,m[1],m[2],t,1),zzz(m[0]+.3,m[1]+.32,m[2]-.1))}}
 else if(t>=HL-.02){// слетел на ковёр, спит; потом сам крадётся к пульту
  const X0=CX,k=cl((t-HL+.02)/.5),up=ss(RCH-.55,RCH+.15,t),lie=[2.12,.42,.28],hc=3*uP,x=up>0?mix(2.12,1.98,up)-.8*Math.sin(PI*up):mix(X0,lie[0],k),z=up>0?mix(.28,-.36,up):mix(CZ+.44,lie[2],k),y=(up>0?mix(.42,hc,up):mix(hc,.42,k)+arc(k,.6))-hc,r=up>0?PI/2*(1-up):PI/2*sm(k);
  const rc=ss(RCH+.05,RCH+.8,t),frz=t>L('g5')-.02;
  add(P('a_papa',x,z,{say:'',body:up>.4?[2.95,-.9]:'cam',see:up>.4?frz?'cam':[2.9,-.7]:'cam',emo:frz?'shock':up>.3?'smirk':'calm',...(up<.5?{...DN,rot:r,piv:3}:{rot:r,piv:3,R:rc>0?W(mv([2.3,.7,-.2],[2.62,.84,-.32],rc-(frz?.35:0)),{hand:'open',len:1.35}):DN.R,L:DN.L}),mod:p=>{if(up>.5)p.bow=16*rc},f:{pitch:up>.5?4:0,...(up<.5?{lid:1,blink:1,mouth:'scream',ms:1.2,open:.12+.5*sa}:{ms:1.15,my:.2,blink:0})}},{y,key:'papa',noShadow:1}));
  if(up<.1&&t>HL+.9)add(zzz(x+.95,1.0,z+.1))}
 // --- верёвка, подмена огурцом, падение
 const HX=2.12,HZ=-.1,hang=t>DSC+.35&&t<FALL,fall=t>=FALL&&t<FLR,pv=2.9,FY=K(t,[[DSC+.35,4.7],[SWP-.55,2.24,'io'],[FALL,2.24]])+.015*Math.sin(t*3);
 const sayG=o=>({ears:.12+.06*Math.sin(t*7),pitch:nod('G',t),...lip('G',t,o)});
 const beltW=[CX-.1,.8,-.4];
 if(hang||fall){const k=fall?1-cl((t-FALL)/(FLR-FALL)):1,rk=[mix(HX,1.98,1-k),mix(HZ,.24,1-k)],y=fall?mix(0,2.24-2*pv*uG,k*(2-k)):FY-2*pv*uG,lf=K(t,[[0,0],[SWP,0],[SWP+.4,.16,'io'],[99,.16]]),got=t>SWP&&t<L('p2')+.1;
  if(!fall)add(P('goshaU1',rk[0]+.03*Math.sin(t*2.1),rk[1],{say:'',see:'cam',body:'cam',fw:'sock',feet3:[[-.12,0,0,1,0,-.1],[.12,0,0,1,0,.1]],emo:[[0,'focus'],[SWP+.2,'smirk'],[L('p2')-.02,'shock']],
    L:t>SWP-.5?W([beltW[0]+.12-lf*.6,beltW[1]+lf*1.0+.02,beltW[2]+.16],{len:1.25,...(got?{obj:pult}:{})}):{fk:[120,20,0],hand:'open'},R:t>SWP-.7&&t<L('p2')+.25?W([beltW[0]-.2,beltW[1]+K(t,[[0,.34],[SWP-.1,.34],[SWP+.35,.06,'io']]),beltW[2]+.1],{len:1.25,obj:cuke}):{fk:[120,20,0],hand:'open'},f:{ears:.45,...(t>L('p2')?{mouth:'scream',open:.5,ms:1.5}:{})},flip:2},{y:FY,key:'gh'}),cord(HZ-.02,[[HX,3.6],[HX,FY-.05]],.13,{key:'rp',ord:-.1}));
  else add(P('goshaU1',rk[0],rk[1],{say:'',see:'cam',body:'cam',emo:'shock',...wv(t,0,80),hip:[0,1.4],rot:PI*k,f:{mouth:'scream',open:.8,ms:1.6,ears:.6}},{y,key:'gh',noShadow:1}))}
 // --- Гоша
 const g=who('G',t),sitG=t>SIT-.35,hasR=t>=LA+.32;
 if(!(hang||fall||t>=DSC&&t<DSC+.35)){const r=g.r,run=t>RUN&&t<TOSS+.1,rm=r&&r.mv,dir=rm?[g.p[0]+3*Math.sin(r.th*D),g.p[2]+3*Math.cos(r.th*D)]:null,flo=t>=FLR&&t<L('m2')-.1;
  if(flo){const up=ss(CLK-.1,CLK+.45,t);add(P('goshaU1',1.98,.24,{say:'',...(up<1?{hip:[0,mix(.62,1.72,up)],feet3:[[mix(-.52,-.3,up),0,mix(1,0,up),1,0,-.3],[mix(.52,.3,up),0,mix(1,0,up),1,0,.3]]}:{}),body:[2.2,4],see:[[0,'cam'],[CLK-.4,[4.9,.9]],[L('m1',1)+.1,[2.9,-.8]],[L('p3')+.1,'cam']],emo:[[0,'shock'],[FLR+.5,'bored'],[CLK-.3,'glad'],[L('p3')-.05,'shock']],...DN,f:sayG()},{y:.17*(1-ss(CLK-.1,CLK+.45,t))+.12*Math.abs(Math.sin((t-FLR)*9))*Math.exp(-(t-FLR)*6),key:'g'}))}
  else if(sitG){// сел в кресло и сразу уснул
   const k=ss(SIT-.35,SIT+.12,t),sl=ss(SIT+.55,SIT+.85,t),x=mix(HS_.G[0],CX+.02,k),z=mix(HS_.G[1],CZ+.44,k),sg=t>SIT+.8&&t<L('g5')-.4?Math.sin(PI*cl((((t-SIT-.8)%1.7)/1.7)/.55)):0,GS=.42/uG,say=spk('G',t);
   add(P('goshaU1',x,z,{say:'',hip:[0,mix(1.7,GS+.05,k)],feet3:k>.5?[[-.5,.12,.35,1,0,.95],[.5,.12,.45,1,0,1.0]]:undefined,body:[CX-.25,6],see:[CX-.6,6],emo:sl>.5?'calm':'joy',L:{to:[-.95,GS+.62,1.0],hd:[.3,.2,1],pn:[0,-1,.1],hand:'over'},R:{grip:[.1,GS+.98+.05*sg,1.0],hd:[-.9,.1,.3],pn:[0,-.2,-1],r:.1,hand:'wrap',obj:pult},f:{ears:.1+.12*sg,lid:sl>.05?mix(.3,1,sl):0,...(sl>.6?{blink:1}:{}),pitch:say?-3+nod('G',t):-12*sl+8*(1-sg)*sl,tilt:5*sl*(say?0:1),...lip('G',t),...(!say&&sl>.8&&t<L('g5')-.4?{mouth:'scream',ms:1.2+.3*sg,open:.12+.5*sg}:{})}},{y:arc(k,.35),key:'g'}));
   if(sl>.9&&t<L('g5')-.3)add(zzz(CX+.35,1.55,-.45))}
  else{const rch=t<P1+.05,gr=t>LIFT-.05&&t<TOSS,fly_=g.air&&t>LA,sn=t>LA+.05&&t<LA+.5,ship=g.on=='s';
   add(P('goshaU1',g.p[0],g.p[2],{say:'',mod:p=>{if(r){r.mod(p);if(t<P1E)p.bow=14}else if(ship)sway(t,2,st_)(p)},rot:g.rz?-g.rz:0,piv:g.air?undefined:0,...(g.air?{hip:[0,1.45]}:{}),
    body:rm?dir:t<P1E+.4?[2.95,-.7]:t<DSC?[1.6,4]:run?[g.p[0],20]:g.on=='h'?[2.6,5]:ship||g.on=='t'?[g.p[0]+(ship?.4:-.6),g.p[2]+3]:'cam',
    see:t<P1E+1.4?[[0,[2.85,-.6]],[P1-.02,'cam'],[P1+.5,[2.85,-.7]],[P1E+.1,'cam'],[P1E+.5,dir||[1.1,.5]]]:t<DSC?[[0,[1.0,.4]],[L('n1')+2.4,'cam'],[L('b1')-.1,[1.05,.42]]]:run?'cam':ship?[[0,[g.p[0]+1,g.p[2]-.6]],[SL+1.4,'cam'],[L('g1')-.1,'cam'],[L('p4')-.1,[g.p[0]+1,g.p[2]-.7]],[TVS,[g.p[0]+4,g.p[2]+1.5]],[L('g2')+.1,'cam'],[L('p5')-.05,[g.p[0]+1,g.p[2]-.7]],[L('p5',1)+.1,[g.p[0]+20,g.p[2]]]]:'cam',
    emo:[[0,'focus'],[P1-.02,'shock'],[P1E+.7,'worry'],[L('n1')+2.4,'sus'],[L('b1')+.4,'grit'],[L('b2'),'shock'],[LIFT,'grit'],[TOSS,'joy'],[TL+.6,'glad'],[BRK+.1,'shock'],[SL+.6,'glad'],[L('g1')-.6,'fear'],[L('p4')+.3,'bored'],[TVS+.1,'shock'],[L('p5')+.3,'sad'],[L('p5',1)+.2,'shock'],[LA+.3,'grit'],[LA+.5,'joy'],[HL+.2,'joy']],
    ...(rch?{R:W([beltW[0]-.02+.02*Math.sin(t*9),beltW[1]+.16-.1*ss(0,P1-.1,t),beltW[2]+.12],{hand:'open',len:1.3}),L:{fk:[30,60,0],hand:'open'}}:t<P1E+.3?wv(t,0,58):gr?{R:W(loc(C,[-.63,.42,.36]),{len:1.25}),L:run?{fk:[30,50,0],hand:'open'}:DN.R}:hasR?{R:W([g.p[0]+.46+.05*Math.sin(t*8),g.p[1]+1.6+.05*Math.sin(t*11),g.p[2]+.1],{obj:pult,len:1.3}),L:{fk:[t<HL?90:60,30,0],hand:'open'}}:sn?{R:W(loc(C,[-.1,.86,.8]),{len:1.6}),L:{fk:[70,20,0],hand:'open'}}:g.air?wv(t,2,88):ship?(t>L('g2')-.1&&t<L('g2',1)+.1?{R:{fk:[74,10,0],hand:'point'},L:{fk:[60,50,0],hand:'open'}}:t>L('p5',1)+.1?wv(t,1,84):{R:W(loc(C,[-.63,.62,.3]),{len:1.25}),L:wv(t,1,mix(24,64,st_)).L}):g.on=='t'?wv(t,2,22):DN),
    f:{...sayG({sh:t>SL&&t<HL}),...(g.air&&!spk('G',t)?{mouth:hasR?'big':'scream',open:.75,ms:1.5}:{}),ears:g.air||run?.4+.12*Math.sin(t*14):ship?.2+.3*st_*Math.abs(Math.sin(t*6)):.1}},{y:g.p[1],key:'g',noShadow:g.air}))}}
 // --- остальные трое
 const man=(role,c,key,o)=>{const q=who(c,t),r=q.r,rm=r&&r.mv,dir=rm?[q.p[0]+3*Math.sin(r.th*D),q.p[2]+3*Math.cos(r.th*D)]:null,run=t>RUN&&t<TOSS+.1,ship=q.on=='s',s={B:0,M:1.4,D:2.9}[c],home_=q.on=='h',zz=home_&&t>SIT+.6;
  add(P(role,q.p[0],q.p[2],{say:'',rot:q.rz?-q.rz:0,piv:q.air?undefined:0,...(q.air?{hip:[0,1.45]}:home_?sitF(t):{}),mod:p=>{if(r)r.mod(p);else if(ship)sway(t,s,st_)(p)},body:dir&&!run?dir:run?[q.p[0],30]:q.on||q.air?[q.p[0]+(o.bx||0),q.p[2]+4]:o.body,see:run?'cam':q.air?'cam':dir&&t<L('b2')?dir:o.see(q),emo:[...o.emo,[TOSS-.05,'yell'],[TL+.5,'glad'],...(o.emoT||[]),[BRK+.05,'shock'],[SL+.6,'glad'],[SL+2.2,'worry'],[L('p5',1)+.1,'shock'],[LA,'yell'],[HL+.6,'worry'],[HL+1.3,'glad'],[SIT+.7,'calm']],
   ...(q.air?wv(t,s,86):run||t>LIFT-.05&&t<TOSS?o.carry(q):ship?(o.ship?o.ship(q):t>L('p5',1)+.05?wv(t,s,84):wv(t,s,mix(16,52,st_))):q.on=='t'?wv(t,s,20):home_?DN:o.arms(q)),f:{gl:c=='M'?1:undefined,pitch:nod(c,t),...lip(c,t),...(q.air?{mouth:'scream',open:.8,ms:1.7}:{}),...(zz?{lid:1,blink:1}:{})}},{y:q.p[1],key,noShadow:q.air}))};
 const near=[2.85,-.7],camAt=(a,b)=>t>a&&t<b;
 if(t<HL+9){man('a_baba','B','baba',{body:[1.9,4],see:q=>q.on=='t'?(camAt(L('b3')+.5,L('b3',1)+.2)?'cam':[q.p[0]-3,q.p[2]+.1]):q.on=='s'?(t>L('p5',1)?[q.p[0]+20,q.p[2]]:t>TVS&&t<L('g2',1)?[q.p[0]+1.5,q.p[2]+2]:'cam'):q.on?[2.4,.5]:step(t,[[0,near],[L('n1')+2.2,'cam'],[L('b1')+1.1,[1.7,.35]],[DSC,near],[L('m1'),[5,1]],[L('p3')+.1,near],[L('b2')-.1,'cam']]),emo:[[0,'sus'],[L('b1')-.1,'grit'],[DSC+.1,'focus'],[L('p2')+.1,'shock'],[L('m1'),'glad'],[L('p3')+.2,'shock'],[L('b2')-.15,'grit']],emoT:[[L('d1')+.7,'sus'],[L('b3')-.1,'yell'],[L('b3',1)+.1,'warm']],
   arms:q=>({R:{fk:t>L('b1')-.3&&t<DSC+.2?[70+12*Math.sin(t*5)*envA('B',t),70,0]:t>L('b2')-.2?[88,40,0]:[26,70,0],fw:[10,10],hand:'wrap',r:.08,obj:lad},L:t>L('b2')-.2?{fk:[60,60,0],hand:'point'}:HIP}),carry:q=>({L:{fk:[60,30,0],hand:'open'},R:W(loc(C,[-.63,.36,.1]),{len:1.25})})});
  man('m3','M','mama',{body:t<DSC+1?[1.9,4]:[3.6,3],see:q=>q.on=='t'?(t>L('d1',1)?'cam':[q.p[0]+9,q.p[2]+.6]):q.on=='s'?(t>L('p5',1)?[q.p[0]+20,q.p[2]]:'cam'):q.on?[2.4,.5]:step(t,[[0,near],[L('n1')+2.6,[1.05,.42]],[FLR,[4.8,1.5]],[L('m1')-.05,'cam'],[L('p3')-.2,near],[L('m2')+.7,'cam']]),emo:[[0,'worry'],[FLR,'smirk'],[L('m1')-.1,'glad'],[L('p3')+.1,'shock'],[L('m2')-.05,'yell'],[L('b2'),'sus'],[LIFT,'grit']],emoT:[[TS+.5,'joy']],
   arms:q=>t>CLK-.6&&t<L('m2')?{L:W([q.p[0]-.4,mix(.62,1.62,ss(CLK-.05,CLK+.3,t)),q.p[2]+.2],{obj:t>CLK?plug:undefined,len:1.3}),R:HIP}:t>=L('m2')&&t<L('b2')+.35?{L:{fk:[56,60,0],hand:'open'},R:{fk:[56,60,0],hand:'open'}}:{L:HIP,R:HIP},ship:q=>t>L('p5',1)+.2?wv(t,1,84):({R:W(loc(shp(t),[-3.6+.3,1.08+.2*Math.sin(t*2),.42]),{len:1.2}),L:W(loc(shp(t),[-3.6-.3,1.08-.2*Math.sin(t*2),.42]),{len:1.2})}),carry:q=>({L:W(loc(C,[.63,.36,.1]),{len:1.25}),R:{fk:[60,30,0],hand:'open'}})});
  man('a_ded','D','ded',{body:t>L('m2')?[4.4,4]:[1.9,4],see:q=>q.on=='t'?(camAt(L('d1')+.5,L('d1',1)+.15)?'cam':t<L('d1')?[q.p[0]+2,q.p[2]-.3]:[q.p[0]+3,q.p[2]+.1]):q.on=='s'?(t>L('p5',1)?[q.p[0]+20,q.p[2]]:'cam'):q.on?[2.4,.5]:step(t,[[0,near],[L('b1')-.2,[1.05,.42]],[DSC,near],[L('b2'),TVST_]]),emo:[[0,'calm'],[DSC,'focus'],[L('p2')+.05,'shock'],[L('b2'),'focus'],[LIFT,'grit']],emoT:[[L('d1')-.3,'think'],[L('d1')+.2,'worry'],[L('b3')+.2,'shock'],[L('b3',1),'sad']],
   arms:q=>t>L('n1')+2&&t<FALL?{L:W([q.p[0]+.26,1.1+.05*Math.sin(t*4),q.p[2]+.24],{len:1.2}),R:W([q.p[0]+.27,.86+.05*Math.sin(t*4),q.p[2]+.26],{len:1.2})}:t>L('b2')+.6?tvA(t):DN,carry:q=>tvA(t)});}
 const TV=tvP(t),props={arm:C,tv:TV};
 if(t>L('n1')+2&&t<FALL+.15){const q=who('D',t).p;add(cord(q[2]+.27,[[q[0]+.28,.7],[q[0]+.26,1.2],[q[0]+.5,3.6]],.13,{key:'rpd',ord:.2}))}
 // шнур телевизора и вилка
 if(t<CLK+3.4&&t>FLR){const m=who('M',t).p,py=t>L('m2')?.7:mix(.2,1.56,ss(CLK-.05,CLK+.3,t));if(t<L('b2')+.35)add(cord(1.2,[[4.6,.66],[4.35,.1],[m[0]-.5,.12],[m[0]-.4,py-.05]],.07,{col:'#3a3358',hi:0,key:'crd',ord:t>CLK?.3:-.3}))}
 if(t>L('p2')+.25&&t<L('p2')+1.1){const e=t-L('p2')-.25;add(it(2.7-1.5*e,1.0+2.4*e-5.2*e*e,-.05+1.0*e,(g,w)=>cuke(g,w,{ax:0}),9*e,.27,{key:'ck',ord:.5}))}
 // эффекты
 add(t>FLR&&t<FLR+1&&dust(1.98,.3,t-FLR,10,{c:'#ffe8c8',v:3}),t>TL&&t<TL+.9&&burst(3.1,.95,ROAD+.3,t-TL,14,{v:5,w:2.6,g:3,fade:1.5,floor:9,draw:(g,i)=>{g.beginPath();g.arc(0,0,.18+.05*(i%3),0,7);g.fillStyle='#fff';g.fill()}}));
 if(t>TS+.3&&t<BRK+.5)for(let i=0;i<3;i++){const q=(t*2+i/3)%1,x=trX(t)-2.6-q*2.6;add(D2(x,.25+q*.5,ROAD+1.0,(g,w)=>{g.globalAlpha=.8*(1-q);for(let j=0;j<5;j++){g.beginPath();g.arc(Math.cos(j*2.4+i)*.6*q,-Math.sin(j*1.7+i)*.4*q,.25+.35*q,0,7);g.fillStyle='#fff';g.fill()}g.globalAlpha=1},{u:.4,key:'sn'+i}))}
 {const X=shX(SL);add(spl(X+1,SEA+.1,ROAD+2.3,t-SL,26,10,{key:'s1'}));const q=tvP(TVX);q&&add(spl(q[0]+.1,SEA_(q[0],q[2],Math.min(t,TVX+.2)),q[2]+.2,t-TVX-.02,28,11,{key:'s2'}));const h=shp(LA);add(spl(h[0]-1.5,h[1]-.3,ROAD+2.0,t-LA,40,15,{key:'s3'}),spl(h[0]+2.5,h[1]-.3,ROAD+1.6,t-LA-.08,34,14,{key:'s4'}),spl(CX,.1,.9,t-HL,34,9,{key:'s5'}),spl(4.7,.9,1.8,t-TVH,18,6,{key:'s6'}))}
 if(onShip&&st_>.4){const b=shp(t),q=((t*.62)%1);add(spl(...loc(b,[5.6,.2,1.2]),q*1.4,16,8,{key:'bow',a:-1.9}))}
 if(t>HL&&TV)add(fish(TV[0]-.05,TV[1]+.74,TV[2]+.05,t<SIT?t:t*.35,.2));
 // свет, погода
 const flash=[L('g1')-.75,TVS+.45,L('p5',1)+.45].reduce((s,q)=>s+(t>=q?.3*Math.exp(-(t-q)*9)*(1+.6*Math.sin((t-q)*55)):0),0);
 let mood=t<CLK?['glamp','gtv',cl(fl+.25)]:t<RUN+.5?['glamp']:t<JF?['glamp','gdusk',ss(RUN+.55,RUN+1.7,t)]:t<LA+.4?['gdusk','gstorm',ss(JF+.3,L('g1')-.3,t)]:t<LA+1.6?['gstorm','gdusk',ss(LA+.4,LA+1.3,t)]:t<HL?['gdusk','glamp',ss(HL-.6,HL-.1,t)]:['glamp','gtv',tvOn?cl(fl+.25)*ss(TVH+.45,TVH+.6,t):0];
 const a=anc(t),big=ss(RUN+.4,RUN+1.8,t)*(1-ss(HL-.6,HL-.15,t)),st={sm:1,hour:21.4+t/60*.1,dusk:1,tv:tvOn?1:0,sail:.35+.65*sa+.25*st_*Math.sin(t*3),helm:.8*Math.sin(t*1.6),trk:t>RUN-.2&&t<LA+1.6?trk(t):null,whl:trX(t),shp:t>TS+1.5&&t<LA+1.8?shp(t):null,sea:t>TS+1.5&&t<HL-.3?[st_,gw(t)]:null,glow:ss(RUN+.5,RUN+1.6,t)*(1-ss(HL-.9,HL-.4,t)),lamp:t>RUN||t<FALL?undefined:.12*Math.exp(-(t-FLR)*1.5)*Math.sin((t-FLR)*9)};
 cam.foc=Math.max(1.2,Math.hypot(cam.p[0]-C[0],cam.p[1]-C[1]-1,cam.p[2]-C[2]-.5));if(t>L('n1')+1.5&&t<DSC+.4){const q=who('B',t).p;cam.foc=mix(cam.foc,Math.hypot(cam.p[0]-q[0],cam.p[1]-1.1,cam.p[2]-q[2]),ss(L('n1')+1.5,L('n1')+2.3,t)*(1-ss(DSC-.2,DSC+.4,t)))}
 return{cam,mood,sc:[mix(3,a[0],big),mix(0,a[1],big),mix(-.2,a[2],big)],sbi:mix(6.5,12,big),sb:mix(6.5,12,big),props,st,snow:.45*ss(RUN+1.2,RUN+2,t)*(1-ss(JF,SL+.5,t)),rain:.55*ss(SL+1.6,L('g1'),t)*(1-ss(LA,LA+.6,t)),flash,actors:Ac}};
const TVST_=[4.75,1.5],step=(t,k)=>{let v=k[0][1];for(const[a,b]of k)if(t>=a)v=b;return v};
const tvA=t=>{const q=tvP(t);return q?{R:W([q[0]+.4,q[1]+.24,q[2]+.05],{len:1.25,hand:'open'}),L:W([q[0]-.4,q[1]+.24,q[2]+.05],{len:1.25,hand:'open'})}:DN};
const lad=(g,w,q)=>{g.save();g.rotate(q?.ax||0);g.beginPath();g.moveTo(0,.35);g.lineTo(0,-1.35);ink(g,.12+w*2);ink(g,.12,'#dfe6f6');g.beginPath();g.arc(0,-1.5,.32,0,PI);g.closePath();g.save();g.fillStyle='#c8d4e8';g.fill();ink(g,w);g.restore();g.restore()};
const plug=(g,w,q)=>{g.save();g.rotate(q?.ax||0);for(const x of[-.09,.09]){g.beginPath();g.moveTo(x,-.5);g.lineTo(x,-.82);ink(g,.07+w*1.5);ink(g,.07,'#ffd070')}g.beginPath();g.roundRect(-.22,-.55,.44,.6,.12);g.fillStyle='#fff6ea';g.fill();ink(g,w);g.restore()};
const SH=[{b:END,ph:'один дубль',take:'one',set:'flat',fx:[],f}];
export const DUR=END,SHOTS=SH,shotAt=part(SH,DUR,WD);
