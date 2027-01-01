// проба наборов: ep=gt — правь L
import*as A from'./ep17k.js';const{P,KEV,ME,CAP}=A;
const L=[['city',[0,2.9,4.4,.2,2.7,0,54],{wnw17:[0,0,0]},{},()=>[KEV(1.35,.42,{bd:.5,emo:'sad',see:[0,1],L:{wt:[1.3,2.75,.3],hd:[.3,.8,0],hand:'wrap'},R:{wt:[1.4,3.05,.3],hd:[-.3,.8,0],hand:'wrap'}},{y:1.25}),ME(-.1,-.55,{see:[1.3,.3],sl:0,L:{wt:[-.4,2.05,.0],hd:[.3,-.5,.5],hand:'flat'}},{y:1.58})]],
['city',[0,1.2,7,1,1.4,-.5,56],{rls17:[0,0,-.6],trn17:[.9,0,-.6]},{},()=>[CAP(0,-.3,{})]],['stat',[0,1.4,7,0,1.2,-1,56],{},{},()=>[]],['std15',[0,1.4,6,0,1.2,-1,56],{},{},()=>[]],['mat17',[0,1.5,4,0,1.0,-1,56],{},{},()=>[]],['yard',[0,1.5,7,0,1.0,-1,56],{ladder:[1,0,0],tree:[-2,0,-1]},{},()=>[]]];
export const DUR=L.length,SHOTS=[{b:L.length,ph:'x',fx:[],f:l=>{const q=L[Math.min(L.length-1,Math.floor(l))];return{set:q[0],mood:['home'],st:{...(q[3]||{})},props:q[2],cam:{p:q[1].slice(0,3),l:q[1].slice(3,6),fov:q[1][6],foc:5,blur:0},sc:[0,0,0],actors:q[4]?q[4]():[]}}}],shotAt=A.part(SHOTS,DUR,[]);
