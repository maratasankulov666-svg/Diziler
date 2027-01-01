// проба наборов: ep=gt — правь L
import*as A from'./ep15k.js';const{P}=A;
const L=[['hse16',[0,1.8,9,-.5,2.6,-3,60],{},{}],['hse16',[1.2,1.4,3.4,1.2,2.8,-2.4,54],{},{wb:1}],['hse16',[-3.5,3,2,-3.5,4.4,-4,50],{},{lt:1}],['city',[0,1.4,5,0,1.4,0,54],{bstop:[0,0,0]}],['home',[0,1.4,4,0,1.1,-1,54],{}],['kitchen',[0,1.4,4,0,1.1,-1,54],{}]];
export const DUR=L.length,SHOTS=[{b:L.length,ph:'x',fx:[],f:l=>{const q=L[Math.min(L.length-1,Math.floor(l))];return{set:q[0],mood:['day'],st:{...(q[3]||{})},props:q[2],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:[P('son12',0,0,{see:'cam'}),P('h1',1,-1,{see:'cam'})]}}}],shotAt=A.part(SHOTS,DUR,[]);
