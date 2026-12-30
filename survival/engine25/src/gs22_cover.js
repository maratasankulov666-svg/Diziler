// ОБЛОЖКА сборника «Все 14 серий» (ep=gs22c&land=1): Гоша занёс палец над красной кнопкой, вся семья за спиной кричит «нет!». Место для текста слева
import{shotAt as film}from'./gs08.js';import{P,fly,D2,HW,DN,remote,shots,fi}from'./gkit.js';
const Y='yell',up=(a,b)=>({fk:[a,b,0],hand:'open'}),scr={mouth:'scream',open:.8,ms:1.25};
export const f=()=>{const s=film(3.0),cam=fly([[0,3.1,1.12,4.7,3.1,1.02,0,35]],{hand:0,blur:.25,foc:2.7}),G=[3.42,1.7],g=[3.4,1.6];
 return{...s,flash:0,mood:['glamp'],cam,insert:()=>{},props:{},actors:[
  P('a_ded',5.2,-.2,{say:'',body:[4,3],see:g,emo:Y,L:up(140,20),R:up(120,30),f:scr},{y:0,key:'d'}),
  P('a_papa',2.1,-.2,{say:'',body:[3,3],see:g,emo:Y,L:up(140,16),R:up(110,24),f:scr},{y:0,key:'p'}),
  P('m3',4.42,.45,{say:'',body:[4,3],see:g,emo:Y,L:up(150,20),R:up(116,30),f:scr},{y:0,key:'m'}),
  P('a_baba',2.72,.5,{say:'',body:[3.2,3],see:g,emo:'shock',L:up(130,24),R:up(130,24),f:{mouth:'scream',open:.7,ms:1.2}},{y:0,key:'b'}),
  P('goshaU1',G[0],G[1],{say:'',body:'cam',see:'cam',emo:'smirk',R:HW([G[0]+.33,.8,G[1]+.4],{hand:'wrap',len:1.5,obj:remote({burnt:13,r:.12,s:1.55})}),L:{fk:[34,128,0],hand:'point'}},{y:0,key:'g',ord:.5})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
