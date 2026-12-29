// ОБЛОЖКА №19 (ep=gs19c): мама смотрит на Гошу через цепочку и не узнаёт. Без текста
import{shotAt as film}from'./gs19.js';import{P,fly,shots,DN,remote,grab}from'./gkit.js';
export const f=()=>{const s=film(3.6),cam=fly([[0,.02,1.12,3.55,.02,1.0,0,48]],{hand:0,blur:.12,foc:3.0});
 const ac=s.actors.filter(a=>!['g1','m1'].includes(a.key)&&!/^sn/.test(a.key||''));
 return{...s,flash:0,cam,insert:()=>{},actors:[...ac,P('m3',.33,-.42,{say:'',fw:['sock',undefined],body:'cam',see:[-.4,1.2],emo:'sus',L:DN.L,R:DN.R},{y:0,key:'m1'}),P('goshaU1',-.32,.95,{say:'',body:[.3,3],see:'cam',emo:'hurt',fw:['sock',undefined],f:{ears:.2},L:{fk:[40,120,0],hand:'open'},R:grab([.02,.8,1.4],remote({burnt:12,r:.05,s:.9}),{len:1.4})},{y:0,key:'g1',ord:.3})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9,undefined,[['porch',9]]);
