// ОБЛОЖКА №13 (ep=gs13c): котлета-гора катится на Гошу и сестру. Без текста
import{shotAt as film,cutD}from'./gs13.js';import{P,fly,grab,remote,shots,D2}from'./gkit.js';
export const f=()=>{const s=film(33),cam=fly([[0,3.3,.75,23.9,3.3,1.3,19,54]],{hand:0,blur:.2,foc:4.4});
 return{...s,flash:0,cam,insert:()=>{},actors:[D2(3.3,2.25,16.6,cutD(2,{fl:1,rot:.5}),{u:1.12,key:'cut'}),
  P('a_papa',2.15,18.9,{say:'',body:[2.4,24],see:'cam',emo:'yell',L:{fk:[130,30,0],hand:'open'},R:{fk:[130,30,0],hand:'open'},f:{mouth:'scream',open:.8,ms:1.25}},{y:0,key:'p',run:1}),
  P('m3',3.78,18.6,{say:'',body:[4.2,24],see:'cam',emo:'fear',L:{fk:[130,30,0],hand:'open'},R:{fk:[130,30,0],hand:'open'},f:{mouth:'scream',open:.8,ms:1.25}},{y:0,key:'m'}),
  P('goshaU1',2.92,20.6,{say:'',body:'cam',see:'cam',emo:'shock',fw:['sock',undefined],L:{fk:[60,60,0],hand:'open'},R:grab([3.22,.78,20.95],remote({burnt:6,r:.08,s:.95}),{len:1.3}),f:{ears:.4,mouth:'scream',open:.8,ms:1.2}},{y:.1,key:'g',ord:.3}),
  P('a_sis',3.98,20.9,{say:'',body:'cam',see:'cam',emo:'joy',L:{fk:[150,10,0],hand:'open'},R:{fk:[150,10,0],hand:'open'},f:{mouth:'scream',open:.6,ms:1.2}},{y:.05,key:'s',ord:.4})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
