// ОБЛОЖКА №20 (ep=gs20c): снеговик удирает с пультом, Гоша держит оторванную ветку. Без текста
import{shotAt as film}from'./gs20.js';import{P,fly,shots,remote,D2}from'./gkit.js';import{smn,armD,U}from'./smn.js';
export const f=()=>{const s=film(6.0),X=6,cam=fly([[0,X-3.65,1.12,11.42,X+.3,.95,11.36,50]],{hand:0,blur:.12,foc:2.9}),t=1,o={an:.9,look:-.3,l:[-.95,-.75],r:null,tilt:-.08,sc:1,sw:.4,open:0};
 return{...s,flash:0,cam,insert:()=>{},actors:[...s.actors.filter(a=>/^sn\d|^tr/.test(a.key||'')),...smn([X,.12,11.02],o,t),D2(X-.05,.12+U*(1.85+.85),11.02-1.0*U,remote({burnt:12,r:-.25,s:1.15}),{u:.27,key:'rem',ord:.4}),
  P('gosha1',X+.15,11.86,{say:'',body:'cam',see:'cam',emo:'yell',fw:['sock',undefined],f:{ears:.15},L:{fk:[70,40,0],hand:'open'},R:{fk:[40,100,0],hand:'wrap',r:.05,obj:(g,w)=>{g.save();g.scale(1.5,1.5);armD(g,w,0,.75,.05,-.75);g.restore()}}},{y:0,key:'g',ord:.3})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9,undefined,[['flat',9]]);
