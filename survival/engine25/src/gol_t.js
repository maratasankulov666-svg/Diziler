// проба наборов: ep=gt — правь L
import*as A from'./ep15k.js';const{P}=A;
const L=[['alley16',[0,5,9,0,0,-2,60],{}],['alley16',[0,1.8,7,0,1.8,-2,60],{}],['alley16',[3,3,1,0,.5,-3,60],{}]];
export const DUR=L.length,SHOTS=[{b:L.length,ph:'x',fx:[],f:l=>{const q=L[Math.min(L.length-1,Math.floor(l))];return{set:q[0],mood:['day'],st:{...(q[3]||{})},props:q[2],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:[P('son12',0,0,{see:'cam'}),P('h1',1,-1,{see:'cam'})]}}}],shotAt=A.part(SHOTS,DUR,[]);
