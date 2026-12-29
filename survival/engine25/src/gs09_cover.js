// ОБЛОЖКА №9 (ep=gs9c): хитрый Гоша жмёт пульт, над головами взрослых всплыло то, что они думают (значки, без слов)
import{shotAt as film}from'./gs09.js';import{P,fly,grab,PT,remote,sub,shots,HIP}from'./gkit.js';
const G=[3.3,.75];export const f=()=>{const s=film(4),cam=fly([[0,3.32,1.2,4.35,3.34,1.18,0,48]],{hand:0,blur:.2,foc:2.6});
 return{...s,flash:0,cam,insert:g=>{sub(g,880,360,'@#!?!',2,{size:104,c:'#ff4a4a',r:.06});sub(g,190,420,'?!?',2,{size:104,c:'#ffe45a',r:-.07})},actors:[
  P('m3',4.0,-.1,{say:'',body:[3.4,2.5],see:[G[0]+.1,G[1]],emo:'yell',L:{fk:[62,40,0],hand:'fist'},R:HIP,f:{mouth:'scream',open:.8,ms:1.25}},{y:0,key:'mama'}),
  P('b_mama',2.62,-.15,{say:'',body:[3,2.5],see:'cam',emo:'shock',L:{fk:[40,120,0],hand:'open'},R:{fk:[34,120,0],hand:'open'},f:{mouth:'flat',open:.6,ms:1.2}},{y:0,key:'aunt'}),
  P('goshaU1',G[0],G[1],{say:'',body:'cam',see:'cam',emo:'smirk',fw:['sock',undefined],R:grab([G[0]+.08,.72,G[1]+.42],remote({burnt:2,r:.04,s:1.05}),{len:1.3}),L:PT([G[0]+.04,.86,G[1]+.52],[.9,.25,-.1],0,1.35),f:{ears:.2}},{y:0,key:'g',ord:.5})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
