// ОБЛОЖКА №14 (ep=gs14c): пять Гош в ряд, мама с прищуром сзади. Без текста
import{shotAt as film}from'./gs14.js';import{P,fly,remote,shots,DN,grab}from'./gkit.js';
export const f=()=>{const s=film(30),cam=fly([[0,3.33,1.25,5.6,3.33,1.02,0,46]],{hand:0,blur:.2,foc:4});const r={fk:[13,2,0],hand:'wrap',r:.08,obj:remote({burnt:7,r:.05,s:.8})};
 const g=(role,x,z,k,o,sc)=>{const a=P(role,x,z,{say:'',body:'cam',see:'cam',fw:['sock',undefined],L:DN.L,R:r,...o},{y:0,key:k});if(sc){const d=a.draw;a.draw=(q,w)=>{q.save();q.scale(...sc);d(q,w);q.restore()}}return a};
 return{...s,flash:0,cam,insert:()=>{},actors:[
  P('m3',3.33,-.9,{say:'',body:'cam',see:[3.4,3],emo:'shock',L:{fk:[130,24,0],hand:'open'},R:{fk:[130,24,0],hand:'open'},f:{mouth:'scream',open:.75,ms:1.3}},{y:.55,key:'m',u:.34}),
  g('g_ok',2.78,-.2,'a',{emo:'joy',L:{fk:[150,12,0],hand:'open'}}),g('g_ok',3.85,-.2,'b',{emo:'smirk'}),g('g_ok',2.45,.9,'c',{emo:'yell',f:{mouth:'flat',open:.6,ms:1.2},L:{fk:[84,4,0],hand:'point'}}),g('g_ok',4.2,.9,'d',{emo:'joy',f:{ears:[.9,.05]}},[1.2,.84]),
  g('g_cr',3.36,1.6,'e',{emo:'shock',R:grab([3.58,.74,1.98],remote({burnt:7,r:.08,s:1}),{len:1.3}),f:{mouth:'o',open:.4}})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
