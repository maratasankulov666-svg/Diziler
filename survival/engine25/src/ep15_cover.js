// обложки серии 15 (ep=cov15): 0 хулиган «летит», его держит куст · 1 один палец… две руки под ногой Голиафа, Бак впереди · 2 хулиган вытряхивает деньги из SSS
import*as A from'./ep15k.js';import{R}from'./ep13k.js';import{YB,Y,BK,S3,UP2}from'./ep15k.js';import{BKS,CRD,ROW}from'./ep15_b8.js';
const{P,D2,aura,rocks,burst,it,PI,ink,nz,fi}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const SSS=(x,y,z,u=.2,key='sss')=>D2(x,y,z,g=>A.num(g,0,1.1,2.9,'SSS',{t:1.3}),{u,ord:-.2,noShadow:1,key});
const F=[
()=>({set:'city',near:0,mood:['sky11'],sc:[0,0,0],cam:C([-.25,.75,3.0],[.05,1.42,0],50,3,.9,-.04),actors:[
 BK(.25,.15,{see:'cam',emo:'joy',cw:2.0,rot:1.2,piv:2.6,L:{fk:[150,18,0],hand:'fist'},R:{fk:[60,18,0],hand:'fist'},f:{big:1.15}},{y:1.05,noShadow:1}),
 YB(.05,.4,{see:'cam',emo:'bored',...UP2(5.9,.8)}),SSS(-.98,.98,.1,.13,'s1'),
 P('kidA',1.75,-.5,{see:[.2,1],emo:'awe'}),P('c1',-2.15,-.6,{see:'cam',body:[1,2],emo:'awe'}),P('c4',2.4,-1.1,{see:[.2,1],emo:'awe'})]}),
()=>({set:'sq15',near:0,mood:['sky11'],st:{sea:0},sc:[0,0,-2],cam:C([-1.3,.5,2.9],[-1.3,1.75,-3],58,4.4,.5,.04),props:{gft15:[-1.9,1.78,-5.6,0,0,0,1]},deb:[A.rub([-2,.05,-2],.45,{n:60,t:'stone',dir:[0,5,2],sp:6,s:.16,w:3,fl:0,seed:31})],actors:[
 {...aura(-1.9,-.9,{k:1,H:1.7}),key:'a1'},Y(-1.9,-.6,{see:'cam',emo:'grit',...UP2(6.15,.95),f:{big:1.15}}),SSS(-2.95,.95,-.3,.15,'s1'),
 BK(-.25,.75,{see:'cam',emo:'yell',body:[-.3,3],cw:1.2,f:{big:1.1},L:{fk:[140,18,0],hand:'open'},R:{fk:[140,18,0],hand:'open'}})]}),
()=>({set:'schl',mood:['day','sss13',.25],sc:[0,0,0],cam:C([.1,1.15,1.95],[.15,1.15,0],50,2,1.0,.03),actors:[
 BK(-.5,0,{see:'cam',body:[.2,3],emo:'joy',cw:.6,L:{to:[-1.3,2.4,.6],hd:[-.5,.2,.3],hand:'fist'},R:{to:[2.35,5.1,.6],hd:[.9,.3,.1],hand:'wrap',len:1.5},f:{big:1.1}}),
 {...aura(.6,-.75,{k:1,H:1.9}),key:'a1'},Y(.5,-.4,{see:'cam',emo:'bored',rot:PI,piv:3,L:{fk:[150,14,0],hand:'relax'},R:{fk:[150,14,0],hand:'relax'},f:{big:1.1}},{y:.28,noShadow:1}),
 SSS(1.3,.95,-.1,.13,'s1'),...[0,1,2,3,4].map(i=>D2(.25+.13*i,.42+.07*((i*3)%4),.7,(g,w)=>{g.rotate(i);g.beginPath();g.ellipse(0,0,.34,.24+.08*(i%2),0,0,7);fi(g,'#ffc23a',w*1.2)},{u:.17,key:'cn'+i}))]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
