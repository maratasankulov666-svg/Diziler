// проба наборов: ep=gt — правь L
import*as A from'./ep17k.js';const{P,KEV,ME,CAP}=A;
const L=[['kgn17',[0,1.4,4.4,0,1.2,-1,56],{chl17:[1.5,0,0]},{},()=>[A.PIP(0,0,{})]],['hlw17',[0,1.3,3.4,0,1.0,-1,52],{},{},()=>[ME(-.8,-.4,{})]],['hsp14',[1,1.5,3,0,.8,-1,56],{rbd17:[0,0,-.6,Math.PI/2]},{},()=>[]]];
export const DUR=L.length,SHOTS=[{b:L.length,ph:'x',fx:[],f:l=>{const q=L[Math.min(L.length-1,Math.floor(l))];return{set:q[0],mood:['home'],st:{...(q[3]||{})},props:q[2],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:q[4]?q[4]():[]}}}],shotAt=A.part(SHOTS,DUR,[]);
