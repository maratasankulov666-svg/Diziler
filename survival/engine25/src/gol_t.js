// проба наборов: ep=gt — правь L
import*as A from'./ep15k.js';const{P}=A;
const L=[['yard',[0,1.6,5,0,1.2,-2,56]],['yard',[2,1.6,3,-1,1.2,-4,56]],['yard',[-3,1.4,6,0,1.2,-3,56]],['flat',[0,1.6,4.6,0,1.2,-1,56]]];
export const DUR=4,SHOTS=[{b:4,ph:'x',fx:[],f:l=>{const q=L[Math.min(3,Math.floor(l))];return{set:q[0],mood:['nightout'],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:[P('son12',0,0,{see:'cam'}),P('mrb15',1,-2,{see:'cam'}),P('mrb15',-1,-3,{see:'cam'},{key:'b'})]}}}],shotAt=A.part(SHOTS,DUR,[]);
