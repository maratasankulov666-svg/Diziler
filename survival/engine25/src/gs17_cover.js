// ОБЛОЖКА №17 (ep=gs17c): за ковром — светящаяся дверь, Гоша и мама в шоке. Без текста
import{shotAt as film}from'./gs17.js';import{P,fly,shots}from'./gkit.js';
export const f=()=>{const s=film(30.95),cam=fly([[0,2.68,1.15,3.05,2.68,1.08,0,52]],{hand:0,blur:.15,foc:3.2});
 return{...s,flash:0,cam,mood:['glamp'],insert:()=>{},actors:[...s.actors.filter(a=>a.key=='lt'),
  P('m3',3.3,-.35,{say:'',body:'cam',see:[2.2,2.5],emo:'shock',L:{fk:[40,140,0],hand:'open'},R:{fk:[40,140,0],hand:'open'}},{y:0,key:'m'}),
  P('goshaU1',2.12,.05,{say:'',body:'cam',see:'cam',emo:'shock',fw:['sock',undefined],L:{fk:[60,110,0],hand:'open'},R:{fk:[104,6,0],hand:'point'},f:{ears:.35}},{y:0,key:'g',ord:.3})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
