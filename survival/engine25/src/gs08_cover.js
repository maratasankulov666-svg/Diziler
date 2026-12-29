// ОБЛОЖКА шортса №8 (ep=gs8c): довольный Гоша жмёт на пульте «паузу» (красную НЕ трогает), за спиной застыли в воздухе мама с тапком и папа. Без текста.
import*as A from'./ep11u.js';import{THUMB as X,shotAt as film}from'./gs08.js';const{P,fly,W,part,D2}=A;
const f=()=>{const s=film(3.3),G=[3.2,.9];
 const keep=s.actors.filter(a=>/^su|^baba$/.test(a.key||''));
 return{...s,insert:undefined,flash:0,mood:['glamp','gpause',.72],cam:fly([[0,3.2,1.2,3.7,3.24,1.1,0,48]],{hand:0,blur:.2,foc:2.6}),actors:[
  ...keep.filter(a=>a.key!='slip'),
  P('m3',3.86,-.1,{say:'',hip:[0,1.72],rot:-.14,body:[3.2,2.2],see:G,emo:'yell',L:{fk:[150,24,0],hand:'open'},R:{fk:[104,30,0],hand:'wrap',r:.08,obj:(g,w)=>{g.save();g.rotate(-.5);X.slipD(g,w);g.restore()}},f:{mouth:'scream',open:.95,ms:1.8}},{y:.62,key:'mama',noShadow:0}),
  P('a_papa',2.62,-.35,{say:'',body:[2.9,3],see:G,emo:'yell',L:{fk:[140,16,0],hand:'open'},R:{fk:[96,24,0],hand:'open'},f:{mouth:'scream',open:.9,ms:1.6}},{y:0,key:'papa'}),
  D2(3.12,2.02,.55,(g,w)=>{g.save();g.rotate(-2.75);g.scale(1.25,1.25);X.slipD(g,w*.7);g.restore()},{u:.29,key:'slip',ord:.6}),
  P('goshaU1',G[0],G[1],{say:'',body:'cam',see:'cam',emo:'joy',L:W([3.02,.76,1.3],{obj:X.remote(3.05,{r:-.12,s:1.15}),len:1.3}),R:W([3.06,.875,1.42],{hand:'point',len:1.35}),f:{ears:.1}},{y:0,key:'g',ord:.5})]}};
const SH=[{b:9,ph:'обложка',set:'flat',fx:[],f}];export const DUR=9,SHOTS=SH,shotAt=part(SH,9,[]);
