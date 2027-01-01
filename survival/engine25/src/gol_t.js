// проба наборов: ep=gt — правь L
import*as A from'./ep15k.js';const{P}=A;
const L=[['top16',[0,1.6,7,0,.6,-2,56],{}],['top16',[-3,1.4,4,0,.3,-1,56],{},{br:.5}],['pip16',[0,1,3.4,0,1,-2,60],{}],['jail16',[0,1.5,2.6,0,1.5,-3.5,60],{},{dr:1}]];
export const DUR=L.length,SHOTS=[{b:L.length,ph:'x',fx:[],f:l=>{const q=L[Math.min(L.length-1,Math.floor(l))];return{set:q[0],mood:['day'],st:{...(q[3]||{})},props:q[2],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:[P('son12',0,0,{see:'cam'}),P('h1',1,-1,{see:'cam'})]}}}],shotAt=A.part(SHOTS,DUR,[]);
