// ОБЛОЖКА №11 (ep=gs11c): папа-повар и папа-«снег» вокруг Гоши с пультом. Без текста
import{shotAt as film}from'./gs11.js';import{STAT}from'./papa_ch.js';import{P,fly,grab,PT,remote,shots,HW}from'./gkit.js';
const G=[3.1,1.0];export const f=()=>{const s=film(4.4),cam=fly([[0,3.1,1.2,4.7,3.1,1.12,0,48]],{hand:0,blur:.2,foc:3.6});STAT.k=1;
 return{...s,flash:0,cam,insert:()=>{},props:{},actors:[
  P('p_chef',2.42,.05,{say:'',body:[2.9,3],see:'cam',emo:'yell',L:{fk:[120,40,0],hand:'open'},R:{fk:[30,60,0],hand:'open'},f:{mouth:'scream',open:.7,ms:1.2}},{y:0,key:'a'}),
  P('p_dark',3.86,.05,{say:'',body:[3.4,3],see:[3.1,1.4],emo:'yell',R:{fk:[122,46,0],hand:'claw'},L:{fk:[60,60,0],hand:'claw'},f:{mouth:'scream',open:.8,ms:1.25}},{y:0,key:'b'}),
  P('goshaU1',G[0],G[1],{say:'',body:'cam',see:'cam',emo:'shock',fw:['sock',undefined],R:grab([G[0]+.08,.72,G[1]+.42],remote({burnt:4,r:.04,s:1.05}),{len:1.3}),L:PT([G[0]+.04,.86,G[1]+.52],[.9,.25,-.1],0,1.35),f:{ears:.3,mouth:'scream',open:.7,ms:1.2}},{y:0,key:'g',ord:.5})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
