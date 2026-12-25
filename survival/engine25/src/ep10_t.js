// проверочные листы зверинца: ?ep=z10, целая секунда = лист
import*as A from'./act.js';import*as Q from'./zoo.js';import*as BE from'./beast.js';const{cam,P,B,Z}=A;
export const DUR=40;const S=[];const s=f=>S.push({b:S.length+1,set:undefined,mood:'day',f:(l,d,t)=>f(l,d,t)});
const c=(y=1.3,z=7,f=32)=>cam([y+.3,y,z,0,y,0,f].map((v,i)=>i==0?0:v));
s(()=>{c();return{actors:[Z(Q.gorilla,-1.5,0,{yaw:0,f:{smile:.5}},{u:.4}),Z(Q.gorilla,1.5,0,{yaw:35,specs:1,R:{to:[2.4,3.6],hand:'point',front:1},f:{lid:.45}},{u:.4,key:'g2'})]}});
s(()=>{c(1.5,9);return{actors:[Z(Q.elephant,-.6,0,{},{u:.52}),P('boy',2.6,1,{see:[0,0]})]}});
s(()=>{c(1.4,9);return{actors:[Z(Q.elephant,-.3,0,{tr:[3.4,5.6],ear:1,f:{open:.5}},{u:.5})]}});
s(()=>{c(.9,6);return{actors:[Z(Q.sloth,-1.2,0,{},{u:.4}),Z(Q.sloth,1.2,0,{yaw:25,cap:1,R:{to:[1.2,2.9],front:1},f:{lid:.5,smile:1}},{u:.4,key:'s2'})]}});
s(()=>{c(1.2,7.5);return{actors:[Z(Q.eagle,-2.3,0,{yaw:30},{u:.4}),Z(Q.eagle,1,0,{fly:25,f:{open:.6}},{u:.4,key:'e2'})]}});
s(()=>{c(.9,6);return{actors:[Z(Q.pigeon,-1.7,0,{},{u:.4}),Z(Q.pigeon,.1,0,{f:{lid:.45,open:.5},dir:-1},{u:.4,key:'p2'}),Z(Q.pigeon,2,0,{fly:30},{u:.36,key:'p3'})]}});
s(()=>{c(.9,6);return{actors:[Z(Q.ant,-2,0,{},{u:.35}),Z(Q.ant,-.5,0,{stand:1,case:1},{u:.35,key:'a2'}),Z(Q.frog,1,0,{},{u:.35}),Z(Q.mosquito,2.2,0,{},{u:.35})]}});
s(()=>{c(.9,6);return{actors:[Z(Q.bat,-1.3,0,{fly:10,f:{open:.4}},{u:.4}),Z(Q.fish,1.3,0,{},{u:.4})]}});
const an=(fn,u=.42)=>[()=>{c(1.1,6.2);return{actors:[Z(fn,-1.45,0,{pose:'sit',yaw:12,f:{lid:.1}},{u,key:'x1'}),Z(fn,1.2,0,{},{u,key:'x2'})]}},()=>{c(1.1,6.2);return{actors:[Z(fn,-1.5,0,{pose:'up',f:{lid:.3,open:.4}},{u,key:'x1'}),Z(fn,1.2,0,fn==BE.cheetah?{run:.3}:{pose:'lie'},{u,key:'x2'})]}}];
for(const fn of[BE.cat,BE.cheetah,BE.lion,BE.dog,BE.skunk])an(fn).forEach(f=>s(f));
const pw=(a,b,o={},q={})=>()=>{c(1.3,5.6);return{actors:[P('boy',-1.1,0,{see:'cam',pow:a,emo:'glad',arms:'open',...o}),P('boy',1.1,0,{see:[4,3],pow:b,emo:'awe',arms:'open',...q},{key:'h2'})]}};
s(pw('cat','cheetah'));s(pw('gorilla','gorilla',{R:'up'},{R:'fist'}));s(pw('lion','elephant',{emo:'yell'}));s(pw('sloth','frog',{emo:'bored'}));s(pw('mosquito','ant'));s(pw('bat','fish'));s(pw('skunk','pigeon'));
s(()=>{c(1.6,8);return{actors:[P('boy',0,0,{see:'cam',pow:'eagle',emo:'joy',arms:'wide',wing:25})]}});
s(pw('cheetah','lion',{see:[4,3],run:1,go:[[0,[-2,0]],[2,[2,0]]]},{see:[-9,-3],body:[0,-9]}));
export const shotAt=A.part(S,DUR,[]);
