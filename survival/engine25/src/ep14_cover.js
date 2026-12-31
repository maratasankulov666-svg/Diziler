// обложки серии 14 (ep=cov14): 0 завтрак двух F, за ними чёрный огонь SSS · 1 армрестлинг с бабушкой · 2 бабушка держит машину одним пальцем
import*as A from'./ep14k.js';import{R}from'./ep13k.js';
const{P,D2,aura,rocks,burst,it,PI,ink,nz,LAP,HIP,cookie}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const SSS=(x,y,z,u=.2,key='sss')=>D2(x,y,z,g=>A.num(g,0,1.1,2.9,'SSS',{t:1.3}),{u,ord:-.2,noShadow:1,key});
const F=[
()=>({set:'gran',mood:['home','sss13',.55],indoor:1,sc:[0,0,0],cam:C([0,1.3,1.5],[0,1.47,-.6],50,2.1,1.2),haze:[[-.6,1.7,-1.2,1.2,.5],[.7,1.7,-1.2,1.2,.5]],actors:[
 {...aura(-.72,-1.05,{k:1,H:2.3}),key:'a1'},{...aura(.74,-1.05,{k:1,H:2.4}),key:'a2'},
 R('F','son12',-.62,-.6,{see:'cam',body:[-.2,4],emo:'joy',f:{browA:.3,tilt:6}},{key:'k1'},{h:1.5,up:.1}),R('F','gmb14',.62,-.6,{see:'cam',body:[.2,4],emo:'warm',f:{tilt:-5}},{key:'k2'},{h:1.5,up:.1}),
 SSS(-1.36,1.76,-.9,.115,'s1'),SSS(1.46,1.76,-.9,.115,'s2')]}),
()=>({set:'gran',mood:['home','dusk11',.4],indoor:1,quake:.2,sc:[0,0,0],cam:C([0,1.3,1.45],[.02,1.3,-.5],50,1.9,1.0,.03),actors:[
 {...aura(.5,-1.0,{k:1,H:2.0}),key:'a2'},
 R('F','son12',-.5,-.55,{see:'cam',body:[.4,3],emo:'yell',lean:10,f:{big:1.1},L:{wt:[-.05,1.0,.02],hd:[.5,.5,.2],hand:'fist',len:1.4},R:{wt:[-.06,.92,.07],hd:[.5,.5,.2],hand:'fist',len:1.4}},{key:'k1'},{h:1.4,up:.1}),
 R('F','gmb14',.5,-.55,{see:'cam',body:[-.2,3],emo:'smirk',R:{wt:[.09,.97,.03],hd:[-1,.1,.1],hand:'point',len:1.25},L:{to:[.15,2.75,1.35],hd:[-.3,.5,.3],hand:'pinch'}},{key:'k2'},{h:1.4,up:.1}),
 it(.54,1.13,-.2,(g,w)=>cookie(g,w,1),0,.13,{key:'ck',ord:.3}),
 D2(0,.9,.28,(g,w)=>{g.scale(1,.42);for(let i=0;i<11;i++){const a=i/11*PI*2;g.beginPath();g.moveTo(0,0);for(let j=1;j<5;j++)g.lineTo(Math.cos(a+nz(i*5+j,1)*.4)*j*.8,Math.sin(a+nz(i*5+j,1)*.4)*j*.8);ink(g,.2-.02*(i%4))}},{u:.12,key:'crk',ord:.2})]}),
()=>({set:'city',near:0,mood:['sky11'],st:{crush:.55,spin:3},sc:[0,0,0],cam:C([-.4,.95,2.35],[-.12,1.52,0],58,2.2,1.0,.04),props:{car13:[.85,2.12,-.1,0,0,-.1]},waves:[[.6,1.9,0,.12,1.1,8]],actors:[
 R('F','gmb14',.35,.35,{see:'cam',body:[.2,4],emo:'smirk',L:{to:[-.3,2.4,1.35],hd:[.3,.3,.3],hand:'pinch'},R:{grip:[1.2,5.9,.2],r:0,hd:[0,1,.1],pn:[0,.1,1],hand:'point',len:1.3}},{},{h:1.05,up:.05,dx:-.5}),
 it(.28,.98,.8,(g,w)=>cookie(g,w,1),0,.14,{key:'ck',ord:.3}),
 R('F','son12',-1.0,.75,{see:[.9,1.2],body:[-.5,4],emo:'shock',arms:['scare','scare'],f:{big:1.25}},{},{h:1.4,up:.05})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
