// ОБЛОЖКА шортса №6 (ep=gs6c): Гоша с невинным лицом держит телефон с сердечком, а за спиной с воплем влетает вся семья. Без текста.
import*as A from'./ep11u.js';import{THUMB as X,shotAt as film}from'./gs06.js';const{phone,heart,fi}=X,{P,fly,W,part,D2}=A;
const f=()=>{const s=film(30.12),G=[3.0,.3],fl=(role,x,y,z,rot,key,emo,a)=>P(role,x,z,{say:'',hip:[0,1.5],rot,body:'cam',see:G,emo,L:{fk:[92+a,18,0],hand:'open'},R:{fk:[88-a,18,0],hand:'open'},f:{mouth:'scream',open:.95,ms:1.8}},{y,key,noShadow:1});
 return{...s,insert:undefined,cam:fly([[0,3.0,1.35,-2.15,3.0,1.06,1,51]],{hand:0,blur:.25,foc:2.7}),actors:[
  fl('m3',3.42,.62,2.35,-.12,'mama','yell',10),fl('a_papa',2.55,.85,2.8,.3,'papa','yell',-8),fl('a_baba',4.0,.85,2.6,-.4,'baba','yell',5),fl('a_ded',1.98,-.1,2.2,.15,'ded','yell',0),
  P('goshaU1',G[0],G[1],{say:'',body:'cam',see:'cam',emo:'joy',L:W([3.44,.5,-.02],{obj:(g,w,q)=>{g.save();g.scale(1.25,1.25);phone('#3f8fe8',1)(g,w,q);g.restore()},len:1.3}),R:{fk:[30,20,0],hand:'open'},f:{ears:.05}},{y:0,key:'g',ord:.5}),
  ...[[2.45,1.62,.3,.34],[3.72,1.5,.3,.38],[2.45,.5,.1,.3]].map(([x,y,z,k],i)=>D2(x,y,z,g=>{g.rotate(.2*(i-1));heart(g,k);fi(g,'#ff2f5a',.07)},{u:.27,key:'ch'+i,ord:1}))]}};
const SH=[{b:9,ph:'обложка',set:'flat',fx:[],f}];export const DUR=9,SHOTS=SH,shotAt=part(SH,9,[]);
