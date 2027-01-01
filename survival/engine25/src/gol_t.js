// проба наборов: ep=gt — правь L
import*as A from'./ep15k.js';const{P}=A;
const L=[['ear15',[0,1.6,5,0,1.2,-2,56],{}],['sq15',[0,1.6,5,0,1.5,-2,56],{erx15:[0,0,-2]}],['sq15',[0,1.6,5,0,1.5,-2,56],{alm15:[0,0,-3]}],['home',[0,1.6,3.6,0,1.2,-1,56],{}],['bdg',[0,1.6,4.6,0,1.2,-1,56],{}],['cls13',[0,1.6,4.6,0,1.2,-1,56],{}]];
export const DUR=6,SHOTS=[{b:6,ph:'x',fx:[],f:l=>{const q=L[Math.min(5,Math.floor(l))];return{set:q[0],mood:['day'],st:{sea:1},props:q[2],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:[P('son12',0,0,{see:'cam'}),P('h1',1,-1,{see:'cam'})]}}}],shotAt=A.part(SHOTS,DUR,[]);
