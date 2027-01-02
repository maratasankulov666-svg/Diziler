// обложки серии 19 (ep=cov19): 0 богатые числа ржут над крошечной «1», а за спиной у тебя чёрное пламя ЕДИНИЦЫ на всё небо · 1 слон на одной ладони, тренер в ужасе, над головой серая «1» · 2 девочка «2» держит чёрный шар над детьми, ты трогаешь его одним пальцем
import*as A from'./ep19k.js';
const{P,D2,PI,ink,INK,fi,R,ME,VER,BAX,BXS,MAY,BET,GYM,KID,ELE,NW,NM,rub}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const PNT=(s=1,y=3.1)=>({to:[s*1.5,y,1.0],hd:[s*.9,.1,.4],hand:'point',len:1.15}),FS={L:{fk:[16,20,0],hand:'fist'},R:{fk:[16,20,0],hand:'fist'}};
const TEAR=(x,y,z,u,k,s=1)=>D2(x,y,z,(g,w)=>{g.beginPath();g.moveTo(0,-.5);g.quadraticCurveTo(.42,.15,0,.32);g.quadraticCurveTo(-.42,.15,0,-.5);fi(g,'#7ad0ff',w)},{u:u*s,key:k,noShadow:1,ord:.3});
const F=[
()=>({set:'city',near:0,mood:['dusk11'],sc:[0,0,1],cam:C([0,.95,5.1],[0,1.55,0],50,3.1,.8,.02),actors:[
 NW(0,2.55,-1.2,'!1',1.75,{fw:5}),
 ME(0,2.0,{see:'cam',emo:'sad',f:{big:1.3},...FS},{u:.34},{h:.95,up:.3}),
 BAX(-1.55,1.5,{see:[0,2.2],emo:'joy',f:{open:.8},R:PNT(1,3.3),L:{to:[-.5,2.3,1.1],hd:[.7,-.2,.3],hand:'flat'}},{u:.37},{h:.72}),
 MAY(1.62,1.35,{see:[0,2.2],emo:'joy',f:{open:.8},L:PNT(-1,3.0),R:{to:[.5,2.3,1.1],hd:[-.7,-.2,.3],hand:'flat'}},{u:.33},{h:.7})]}),
()=>({set:'schl',near:0,mood:['day'],sc:[0,0,0],cam:C([0,.7,4.25],[.2,1.62,0],54,3.4,1.2,-.03),actors:[
 ELE(-.05,2.02,-.25,{},{u:.34}),
 ME(-.35,.9,{see:'cam',emo:'worry',f:{big:1.3},L:{to:[-.85,6.0,.5],hd:[-.1,1,0],hand:'flat',len:1.35},R:{to:[1.2,2.6,1.1],hd:[-.2,.9,.2],hand:'open'}},{u:.36},{h:1.3,up:-1.5,dx:-2.0}),
 GYM(1.5,.55,{see:'cam',emo:'shock',f:{big:1.15},L:{to:[-1.5,3.9,.9],hd:[-.3,.8,0],hand:'open'},R:{to:[1.5,3.9,.9],hd:[.3,.8,0],hand:'open'}},{u:.38},{h:.72})]}),
()=>({set:'cls19',near:0,mood:['dusk11','hit13',.25],st:{rf:1,gc:3,bd:'b',ck:12},sc:[0,0,0],cam:C([-.1,.75,3.75],[-.1,1.62,-.3],58,2.9,.8,.03),props:{bal19:[0,4.35,-.6,0,0,0,2.75]},wcol:[.7,.3,1],waves:[[.55,1.72,.4,.12,1.2,7]],actors:[
 VER(-.85,.3,{see:'cam',emo:'grit',f:{big:1.1},ng:1,hip:-.35,L:{to:[-1.0,5.9,.5],hd:[-.2,1,.2],hand:'flat',len:1.45},R:{to:[1.0,5.9,.5],hd:[.2,1,.2],hand:'flat',len:1.45}},{u:.31},{h:1.5,up:-1.6,dx:-2.15}),
 ME(.62,.75,{see:'cam',emo:'bored',f:{big:1.3},R:{to:[.45,5.9,.6],hd:[0,1,.1],hand:'point',len:1.45},L:{fk:[14,20,0],hand:'relax'}},{u:.33},{h:1.35,up:-1.5,dx:1.95}),
 BXS(1.95,-.6,{see:[.5,.4],emo:'fear',L:{to:[-.9,2.8,1.1],hd:[.4,.8,0],hand:'open'},R:{to:[.9,2.8,1.1],hd:[-.4,.8,0],hand:'open'}},{},{nn:null})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
