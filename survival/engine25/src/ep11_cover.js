// Обложки эпизода 11 (ep=cov11): 0 роддом: младенец на потолке, врач кричит, мама спокойна · 1 мама ведёт сына на верёвке, полицейский в шоке · 2 падение в небо (правая половина «1 SEC / 14 ANNI») · 3 левая половина. Текст ставит cover11.py
import*as A from'./ep11u.js';const{P,D2,PI,fly,baby,kite,W,HIP,burst,CE,part,hang}=A;const BA=[.85,.85],CM=(p,l,f,o={})=>fly([[0,...p,...l,f]],{hand:0,blur:.8,...o});
const UP={L:{to:[-1.35,4.3,1.0],hd:[-.2,1,.1],pn:[.2,0,1],hand:'open',len:1.15},R:{to:[1.35,4.3,1.0],hd:[.2,1,.1],pn:[-.2,0,1],hand:'open',len:1.15}};
const F=[
()=>({set:'ward',mood:['ward'],indoor:1,sc:[2.2,0,-.8],cam:CM([2.15,1.72,1.35],[2.2,1.86,-1.2],56),actors:[
 P('mama',2.95,-1.2,{see:'cam',body:[2.2,3],emo:'bored',hip:[0,1.75],L:{to:[-.34,2.35,1.0],hd:[1,-.1,.1],pn:[0,-1,-.3],hand:'relax'},R:{to:[.4,2.42,1.05],hd:[-1,-.1,.1],pn:[0,-1,-.3],hand:'relax'}},{y:.3,noShadow:1}),
 P('doc3',1.35,-.6,{see:[2.2,2.4],body:[1.9,3],emo:'yell',f:{browA:BA,open:.95,ms:1.5,pitch:14},...UP}),
 baby(2.25,2.38,-.62,PI,{e:'joy',arms:1,kick:.3,look:[0,.1]},{u:.29,ord:.4})]}),
()=>{const h=[-.52,1.02,.55],X=.12,Y=1.62;return{set:'yard',mood:['sky11'],sc:[0,0,0],cam:CM([.35,1.35,3.0],[.3,1.42,.3],50),actors:[
 P('mama',-.92,.2,{see:'cam',body:[-.5,4],emo:'calm',R:W(h),L:HIP}),
 ...kite('son',X,Y,.75,h,{see:'cam',body:[.5,5],emo:'bored'}),
 P('cop',1.62,.1,{see:[.6,1.6],body:[.6,3],emo:'shock',f:{browA:BA},arms:['scare','scare']})]}},
()=>({set:'fair',mood:['sky11'],sc:[0,0,0],cam:CM([.2,1.25,3.0],[.2,2.05,.6],60),actors:[
 P('son',.25,.7,{flip:2,see:'cam',body:'cam',emo:'yell',fw:'sock',f:{open:.95,ms:1.5,blink:0},feet3:[[-.5,.1,0,1,18,.3],[.5,.3,0,1,22,-.3]],L:{fk:[118,20,0],hand:'open'},R:{fk:[112,20,0],hand:'open'}},{y:3.35,noShadow:1}),
 P('mama',-.35,1.0,{see:[.2,2.4],body:[.3,3],emo:'fear',f:{browA:BA,pitch:26},...UP})]}),
()=>({set:'ward',mood:['ward'],indoor:1,sc:[0,0,0],cam:CM([.1,1.55,3.0],[.1,1.95,.2],52),actors:[
 P('doc3',-.38,.35,{see:[.2,2.6],body:[.3,4],emo:'yell',f:{browA:BA,open:.95,ms:1.5,pitch:22},...UP}),baby(.4,2.42,.42,PI,{e:'shock',arms:1,kick:.3},{u:.34,ord:.4})]})];
export const DUR=F.length,SHOTS=F.map((f,i)=>({b:i+1,ph:'обложка'+i,fx:[],f})),shotAt=part(SHOTS,DUR,[]);
