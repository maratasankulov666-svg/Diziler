// ОБЛОЖКА №21 (ep=gs21c): все положили руки на одну кнопку. Без текста
import{shotAt as film}from'./gs21.js';import{fly,shots}from'./gkit.js';
export const f=()=>{const s=film(15.35),cam=fly([[0,-.22,1.12,3.45,-.2,.97,0,49]],{hand:0,blur:.12,foc:2.9});return{...s,flash:0,cam,insert:()=>{},actors:s.actors.map(o=>Object.assign(Object.create(Object.getPrototypeOf(o)),o,{y:(o.y||0)-200}))}};
export const{DUR,SHOTS,shotAt}=shots(f,9,undefined,[['mast',9]]);
