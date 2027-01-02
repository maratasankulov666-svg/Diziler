// обложки серии 20 (ep=cov20): 0 выставка кошек: дракон с бантом среди котят, судья в шоке, ты потеешь · 1 спишь в обнимку с малышом, а гора за окном-забором открыла глаза · 2 лёд: замороженный дракон в витрине, хранитель целится, за спиной у него огромная мама
import*as A from'./ep20k.js';
const{P,D2,PI,ink,INK,fi,DG,MAMA,KIT,ME,ADA,NOR,JUD,RK,GLS,EYES,GRD,FIRE,HAT,babI,hold,hOb}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const PNT=(s=1,y=3.1)=>({to:[s*1.5,y,1.0],hd:[s*.9,.1,.4],hand:'point',len:1.15}),FS={L:{fk:[16,20,0],hand:'fist'},R:{fk:[16,20,0],hand:'fist'}};
const DROP=(x,y,z,u,k)=>D2(x,y,z,(g,w)=>{g.beginPath();g.moveTo(0,-.7);g.quadraticCurveTo(.5,.15,0,.4);g.quadraticCurveTo(-.5,.15,0,-.7);fi(g,'#7ad0ff',w)},{u,key:k,noShadow:1,ord:.4});
const SIGN=(x,y,z,t,u,r=0)=>D2(x,y,z,(g,w)=>{g.rotate(r);g.beginPath();g.roundRect(-3.4,-1.5,6.8,3,.4);fi(g,'#fffbe8',w*1.6);g.font='2.5px Titan';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1f9a5a';g.fillText(t,0,.1)},{u,key:'sg',noShadow:1,fw:9,fh:7,ord:.35});
const F=[
()=>({set:'shw20',near:0,indoor:1,mood:['party13'],st:{rf:1},sc:[0,0,0],cam:C([.15,1.0,3.75],[.15,1.33,0],47,3.5,1,.02),actors:[
 DG(.25,0,-.1,.6,{emo:'worry',look:[-.6,.5],hw:0},{u:.33}),SIGN(.25,.74,.28,'CAT',.17,-.06),
 KIT(0,-.55,0,1.0,0,{em:'shock'},{u:.15}),KIT(3,1.15,0,.8,0,{em:'shock'},{u:.16}),
 ME(-1.25,.6,{see:'cam',emo:'fear',f:{big:1.2},R:{to:[2.2,3.6,.3],hd:[.9,.3,0],hand:'flat',len:1.3},L:{fk:[16,20,0],hand:'fist'}},{u:.33}),DROP(-1.72,1.95,.9,.16,'d1'),DROP(-.82,2.0,.9,.12,'d2'),
 JUD(1.75,-.1,{see:[.3,.2],emo:'sus',L:{to:[-.9,3.6,1.1],hd:[-.3,.9,.2],hand:'fist'},R:{fk:[30,30,0],hand:'fist'}},{u:.33})]}),
()=>({set:'yrd20',near:0,mood:['night11'],st:{nm:1},sc:[0,0,0],cam:C([.1,1.0,3.9],[.1,1.95,0],54,3.1,.8,-.02),actors:[
 MAMA(.5,-3.5,-5.6,1,{emo:'sus',look:[-.35,-.75]},{u:1.7}),
 ME(-.65,.7,{see:'cam',emo:'joy',f:{big:1.2},...hold([0,2.2,1.5],hOb(babI(.3,{emo:'joy'}),1),.72,{dy:.1})},{u:.3}),
 NOR(1.35,.7,{see:'cam',emo:'shock',f:{big:1.25},L:{to:[-1.3,4.6,.9],hd:[-.3,.8,0],hand:'5'},R:{to:[1.3,4.6,.9],hd:[.3,.8,0],hand:'5'}},{u:.31})]}),
()=>({set:'hll20',near:0,mood:['night11'],st:{nm:1},sc:[0,0,0],cam:C([.2,.7,4.0],[.25,1.72,0],54,3.3,.9,.03),wcol:[1,.5,.2],waves:[[.4,1.6,-.3,.14,1.5,7]],actors:[
 DG(1.0,0,-.5,.6,{bow:0,v:'side',m:-1,emo:'roar',open:1,hr:-.12,look:[.9,.2],wing:.9},{u:.4}),RK(.75,2.95,-.6,'SSS',.95,{pow:1}),...[0,1,2].map(i=>FIRE(-.45-i*1.6,1.95+i*.2,-.45+.02*i,PI-.12,9,2+i*.31,{k:1,w:2.3,u:.42,key:'cf'+i})),
 NOR(-1.2,.7,{see:'cam',emo:'shock',f:{big:1.25},lean:-8,L:{to:[-1.3,4.6,.9],hd:[-.3,.8,0],hand:'5'},R:{to:[1.3,4.6,.9],hd:[.3,.8,0],hand:'5'}},{u:.3}),
 ME(1.75,.75,{see:'cam',emo:'smirk',f:{big:1.2},...FS},{u:.3})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
