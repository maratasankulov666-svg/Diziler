// ОБЛОЖКА шортса №7 (ep=gs7c): Гоша нависает и орёт, оживший логотип ChatGPT рыдает в три ручья за ноутбуком. Без текста.
import*as A from'./ep11u.js';import{shotAt as film}from'./gs07.js';const{P,fly,W,part}=A;
const f=()=>{const s=film(23.75),c=fly([[0,-3.2,1.12,2.2,-3.3,1.17,.16,56,-5]],{hand:0,blur:.2,foc:2.05});c.auto=0;
 const g=P('goshaU1',-3.62,.0,{say:'',body:'cam',see:[-3.2,.3],emo:'yell',L:W([-3.98,1.95,.2],{hand:'fist'}),R:{fk:[78,12,0],hand:'point'},lean:9,f:{yaw:20,pitch:-12,tilt:9,mouth:'scream',open:1,ms:1.8,my:.06,ears:.5}},{y:.62,key:'g',ord:-1,noShadow:1});
 return{...s,insert:undefined,cam:c,sc:[-3.2,0,.16],actors:[g,P('gpt',-3.16,.56,{say:'',hip:[0,.62],feet3:[[-.35,.1,1.05,1,0,-.2],[.35,.1,1.05,1,0,.2]],body:'cam',see:'cam',emo:'calm',L:{fk:[30,112,0],hand:'fist'},R:{fk:[12,130,0],hand:'fist'},f:{yaw:-6,pitch:4,tilt:-8,gp:{k:'cry',open:.85,lx:0,ly:0,cry:1,wet:1,spin:0}}},{y:.02,key:'c',ord:1,noShadow:1})]}};
const SH=[{b:9,ph:'обложка',set:'flat',fx:[],f}];export const DUR=9,SHOTS=SH,shotAt=part(SH,9,[]);
