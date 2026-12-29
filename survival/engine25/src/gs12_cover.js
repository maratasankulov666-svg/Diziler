// ОБЛОЖКА №12 (ep=gs12c): красный Гоша в шубе тает, хозяин с бородой до пояса и паутиной, мама болтает
import{shotAt as film,brdD,web}from'./gs12.js';import{HEAT}from'./roles_c.js';import{P,fly,HIP,DN,D2,fi,ink,shots,remote}from'./gkit.js';
const G=[.05,.75];export const f=()=>{const s=film(27.6),cam=fly([[0,.05,1.2,4.3,.05,1.08,0,48]],{hand:0,blur:.2,foc:3.4});
 HEAT.k=1;
 return{...s,flash:0,cam,insert:()=>{},actors:[D2(-.76,1.3,.3,brdD(1,0),{u:.3,key:'brd',ord:.05}),D2(-.5,1.95,.0,g=>{g.rotate(.5);web(g,1.7)},{u:.3,key:'w1',ord:.06}),
  P('b_papa',-.72,-.1,{say:'',body:[-.4,3],see:'cam',emo:'fear',L:{fk:[30,150,0],hand:'open'},R:{fk:[30,150,0],hand:'open'},f:{mouth:'flat',open:.5}},{y:0,key:'host'}),
  P('m3',.86,-.1,{say:'',body:[.4,3],see:[2,.8],emo:'joy',L:{fk:[40,110,0],hand:'open'},R:{fk:[50,100,0],hand:'open'},f:{mouth:'flat',open:.7,ms:1.25}},{y:0,key:'mama'}),
  D2(G[0],.02,G[1]+.1,(g,w)=>{g.beginPath();g.ellipse(0,0,1.6,.4,0,0,7);g.fillStyle='rgba(140,215,255,.8)';g.fill();ink(g,.03,'rgba(60,120,220,.6)')},{u:.3,key:'pu',ord:-.3}),
  P('g_fur',G[0],G[1],{say:'',body:'cam',see:'cam',emo:'hurt',fw:['sock',undefined],R:{fk:[13,2,0],hand:'wrap',r:.08,obj:remote({burnt:5,r:.05,s:.9})},L:DN.L,f:{ears:.02,lid:.3,drops:[[34,-14,1.3],[-32,6,1.2],[14,24,1],[-20,-26,1]]},mod:c=>{c.bow=(c.bow||0)+8}},{y:0,key:'g',ord:.4})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
