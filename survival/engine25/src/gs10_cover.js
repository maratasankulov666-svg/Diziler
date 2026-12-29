// ОБЛОЖКА №10 (ep=gs10c): ваза в воздухе, Гоша тянется и не достаёт, сзади мама. Без текста, только знак ◀◀
import{shotAt as film,vaseD}from'./gs10.js';import{P,D2,fly,grab,HW,remote,shots,vhs}from'./gkit.js';
const G=[2.88,.8];export const f=()=>{const s=film(1),cam=fly([[0,3.35,1.15,4.35,3.36,1.1,0,48]],{hand:0,blur:.2,foc:3});
 return{...s,flash:0,cam,props:{tab:[5.3,0,-.8]},insert:g=>{g.save();g.lineJoin='round';for(const x of[430,620]){g.beginPath();g.moveTo(x-80,330);g.lineTo(x+75,235);g.lineTo(x+75,425);g.closePath();g.lineWidth=34;g.strokeStyle='#2c0865';g.stroke();g.lineWidth=12;g.strokeStyle='#ffe45a';g.stroke();g.fillStyle='#ffe45a';g.fill()}g.restore()},actors:[
  P('m3',3.95,-.35,{say:'',body:[3.6,3],see:[3.75,1.1],emo:'yell',L:{fk:[104,60,0],hand:'open'},R:{fk:[104,60,0],hand:'open'},f:{mouth:'scream',open:.8,ms:1.25}},{y:0,key:'mama'}),
  P('goshaU1',G[0],G[1],{say:'',body:[4.4,2.6],see:[3.95,1.4],emo:'shock',fw:['sock',undefined],L:HW([3.4,.92,1.2],{hand:'open',len:1.8}),R:HW([3.32,.66,1.05],{hand:'open',len:1.8}),f:{ears:.35,mouth:'scream',open:.8,ms:1.25},mod:c=>{c.bow=(c.bow||0)+10}},{y:0,key:'g',ord:.4}),
  D2(3.78,.98,1.35,(g,w)=>{g.rotate(.75);vaseD(g,w)},{u:.34,key:'v',ord:.7})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
