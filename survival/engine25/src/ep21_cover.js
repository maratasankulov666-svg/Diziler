// обложки серии 21 (ep=cov21): 0 над тобой смеются за «0», а за спиной ты прячешь работу на 1000 · 1 гении под столом перед красной машиной с вопросом, у тебя чёрное пламя SSS · 2 ты сдвигаешь значок «0», под ним горит SSS, палец у губ
import*as A from'./ep21k.js';
const{P,K,D2,PI,ink,INK,fi,ME,LEO,FIN,PRI,GEN,GIR,PRF,KDS,SYB,SCR,RK3,tstI,bdg,OBJ,hold,hOb}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const PNT=(s=1,y=3.1)=>({to:[s*1.5,y,1.0],hd:[s*.9,.1,.4],hand:'point',len:1.15}),FS={L:{fk:[16,20,0],hand:'fist'},R:{fk:[16,20,0],hand:'fist'}},LG=(s=0)=>({emo:'joy',f:{open:.6,big:1.1},lean:s});
const F=[
()=>({set:'cls19',near:0,indoor:1,mood:['day'],st:{nd:1,bd:'c'},sc:[0,0,0],cam:C([.12,1.2,3.3],[.12,1.25,0],35,3.2,1,.015),actors:[
 KDS(0,-1.25,-.3,{see:[0,.2],...LG(-4),R:PNT(1,3.3),L:{fk:[30,30,0],hand:'fist'}},{u:.3}),
 PRI(1.5,-.6,{see:[0,.2],emo:'yell',f:{big:1.1},L:PNT(-1,3.3),R:{fk:[30,30,0],hand:'fist'}},{u:.3}),
 KDS(1,-.62,-.9,{see:[0,.2],...LG(3)},{u:.28}),
 ME(.05,.3,{see:'cam',emo:'smirk',f:{big:1.25},L:{to:[-.28,3.35,1.5],hd:[.35,.9,.2],hand:'point'},R:{to:[1.75,2.3,.5],hd:[.7,-.3,-.1],hand:'fist',len:1.3}},{u:.33}),
 OBJ(.86,.95,.28,(g,w)=>{tstI(null,1.05)(g,w);g.font='.86px Titan';g.textAlign='center';g.lineJoin='round';g.lineWidth=.22;g.strokeStyle='#fff';g.strokeText('1000',0,.42);g.fillStyle='#18a84a';g.fillText('1000',0,.42)},.3,'sec',{r:.16,ord:.3})]}),
()=>({set:'ahl21',near:0,indoor:1,mood:['hit13'],st:{sc:2,hm:1,dr:1},sc:[0,0,-1],cam:C([.05,.95,3.6],[.05,1.42,0],44,3.4,.6,-.03),flash:0,actors:[
 SYB(0,3.5,-5.55,.8,{em:'cold',say:null}),...[-1,0,1].map(i=>RK3(.0+i*.55,0,-.75+.1*Math.abs(i),2.3-.5*Math.abs(i),{key:'rk'+i})),
 ME(.05,.35,{see:'cam',emo:'smirk',f:{big:1.2},...FS},{u:.34}),
 GEN(-1.35,.1,{see:[0,-3],emo:'shock',f:{big:1.3},L:{to:[-1.2,4.6,.9],hd:[.1,.9,0],hand:'5'},R:{to:[1.2,4.6,.9],hd:[-.1,.9,0],hand:'5'}},{u:.28}),
 PRF(1.45,.1,{see:'cam',emo:'shock',f:{big:1.3},L:{to:[-1.2,4.6,.9],hd:[.1,.9,0],hand:'5'},R:{to:[1.2,4.6,.9],hd:[-.1,.9,0],hand:'5'}},{u:.28})]}),
()=>({set:'ahl21',near:0,indoor:1,mood:['ward'],st:{sc:0,ls:1},sc:[0,0,0],wcol:[.7,.54,1],cam:C([.15,1.25,2.9],[.15,1.33,0],40,2.8,1.1,.02),actors:[
 RK3(.1,0,-.35,1.15,{key:'rk'}),KDS(0,-1.15,-.9,{see:[3,-4],emo:'bored'},{u:.28}),PRI(1.35,-.95,{see:[3,-2],emo:'bored',L:{fk:[20,20,0],hand:'fist'},R:{fk:[20,20,0],hand:'fist'}},{u:.3}),
 ME(.1,.35,{n:null,see:'cam',emo:'smirk',f:{big:1.2},L:{to:[-.25,3.3,1.5],hd:[.3,.9,.2],hand:'point'},R:{to:[1.7,2.7,1.2],hd:[.4,.6,.3],hand:'pinch',len:1.3,obj:hOb((g,w)=>{g.save();g.scale(1.55,1.55);bdg(g,w,0);g.restore()},1,.1,-.5)},pre:(g,c)=>{const q=c.T(0,.4);g.save();g.translate(...q);g.scale(1.9,1.9);bdg(g,c.lw,0,{sss:1});g.restore()}},{u:.34})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
