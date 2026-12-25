// СЕМЬЯ КАНАЛА: лист поворотов и пробный облёт. ep=fam. 0–5 с: повороты каждого (лист), 10+ — облёт.
import*as A from'./ep11k.js';const{P,K,mix,cl,ink,INK,fly,take}=A;
export const mug=(col='#fff6ea')=>(g,w,q={c:1,s:0})=>{const k=q.c;g.save();g.beginPath();g.arc(-k*.0-.34*k,0,.17,0,7);ink(g,.1+w*2);ink(g,.1,col);g.beginPath();g.moveTo(-.34,-.36);g.lineTo(-.28,.28);g.quadraticCurveTo(-.26,.38,-.14,.38);g.lineTo(.14,.38);g.quadraticCurveTo(.26,.38,.28,.28);g.lineTo(.34,-.36);g.closePath();g.fillStyle=col;g.fill();ink(g,w);g.beginPath();g.ellipse(0,-.36,.34,.09,0,0,7);g.fillStyle='#8a4a2a';g.fill();ink(g,w*.9);g.restore()};
export const pie=(g,lw)=>{g.beginPath();g.ellipse(0,.1,.95,.26,0,0,7);g.fillStyle='#fff6ea';g.fill();ink(g,lw);g.beginPath();g.moveTo(-.76,.04);g.quadraticCurveTo(-.7,-.42,0,-.44);g.quadraticCurveTo(.7,-.42,.76,.04);g.quadraticCurveTo(0,.32,-.76,.04);g.closePath();const q=g.createLinearGradient(-.7,-.4,.7,.2);q.addColorStop(0,'#ffcf7a');q.addColorStop(1,'#c9742a');g.fillStyle=q;g.fill();ink(g,lw);for(const x of[-.36,0,.36]){g.beginPath();g.moveTo(x-.06,-.3+Math.abs(x)*.2);g.quadraticCurveTo(x+.04,-.18,x-.02,-.05);ink(g,lw*1.1,'#a02a3a')}};
export const POSE={son:{R:{fk:[52,96,0],fw:[6,18],hand:'open'},L:{fk:[22,-30,0],fw:[-8,16],hand:'fist'},emo:'glad'},
 mama:{R:{grip:[.42,2.95],z:1.05,ha:155,hz:.1,hand:'wrap',obj:mug('#fff6ea')},L:{fk:[40,-92,0],fw:[-14,22],hand:'fist'},emo:'glad'},
 papa:{L:{fk:[40,-92,0],fw:[-14,24],hand:'fist'},R:{fk:[14,-12,0]},emo:'glad'},
 papy:{R:{to:[.5,2.62],z:.92,hd:[-.75,.35,.3],hand:'pinch'},L:{fk:[24,-40,0],fw:[-34,-20]},emo:'warm'},
 mamy:{L:{to:[-.98,2.14],z:1.0,hd:[.9,.15,.35],hand:'over',front:1},R:{to:[.98,2.14],z:1.0,hd:[-.9,.15,.35],hand:'over',front:1},emo:'glad'}};
const pieMid=k=>(g,q)=>{const c=q.V(0,2.28,1.36);if(c[2]<0==k)return;g.save();g.translate(c[0],c[1]);g.scale(.82,.9);pie(g,q.lw);g.restore()};
export const who=(n,x,z,o={},k={})=>{const s=POSE[n];return P(n,x,z,{...s,...(n=='mamy'?{before:pieMid(false),pre:pieMid(true)}:{}),...o},k)};
const N=['son','mama','papa','papy','mamy'],GY=.22,SL={slab:[0,0,0,.3]};
// лист: t = номер героя (0..4) + вид
const sheet=(l)=>{const i=Math.min(4,Math.floor(l%5)),n=N[i],A_=[0,45,90,180,-62],E_=['joy','warm','shock','worry'],BG={set:'ward',indoor:1,mood:['ward'],sc:[0,0,.3]};
 if(l<5)return{...BG,cam:{p:[0,1.12,6.6],l:[0,.98,1.2],fov:29,foc:5.4,blur:6},actors:A_.map((a,j)=>who(n,-2+j*1,1.2,{turn:a*.5,see:a,...(n=='son'?{R:{fk:[14,-22,0]}}:{})},{key:n+j}))};
 return{...BG,cam:{p:[0,1.5,5.2],l:[0,1.34,1.2],fov:33,foc:4,blur:6},actors:E_.map((e,j)=>who(n,-1.65+j*1.1,1.2,{turn:[-14,10,-8,14][j],see:[-22,18,-6,24][j],emo:e,...(n=='son'?{R:{fk:[14,-22,0]}}:{})},{key:n+e}))}};
export const DUR=35.2;
export const T0=10,D1=18;
const row=[['papy',-1.95,.0],['mamy',-1.0,.22],['son',.0,.55],['mama',.98,.2],['papa',2.0,-.05]];
export const F1=[[0,.0,1.2,3.5,.0,1.22,.3,35],[1.8,2.3,1.2,3.3,.15,1.15,.2,37],[4.2,4.3,1.5,-.4,.1,1.1,.1,40],[6.2,1.6,1.95,-3.7,.0,1.1,.1,43],[8,-2.3,1.8,-3.3,.0,1.1,.1,43],[9.8,-4.3,1.4,.2,-.2,1.12,.1,41],[11.4,-2.9,1.35,2.2,-1.7,1.36,.1,37],[12.8,-1.2,1.4,2.2,-1.1,1.36,.2,36],[14.2,.35,1.42,2.6,.25,1.33,.3,36],[15.4,1.5,1.4,2.3,1.35,1.36,.1,37],[16.8,.5,1.1,3.9,.15,1.12,.1,40],[18,.0,1.0,4.6,.0,1.1,.1,41]];
const S=[{b:T0,ph:'лист',fx:[],f:l=>sheet(l)},{b:T0+D1,ph:'облёт',fx:[],f:(q,d,t)=>{const c=fly(F1,{sm:.4,blur:2.2});return{cam:c,take:'fam',set:'hill',mood:['sky11'],sc:[0,0,0],actors:row.map(([n,x,z])=>who(n,x,z,{body:[x*1.25,4],see:[[0,'cam'],[1.6,[x*1.2,4]],[9.6,'cam']],...(q>16.3?{emo:'joy'}:{}),...(n=='son'?{R:{fk:[52+4*Math.sin(t*5),96+20*Math.sin(t*5),0],fw:[6,18],hand:'open'}}:{})},{y:.07}))}}},
 // проверка: полный оборот при неподвижной камере (ep=fam, 28–35.2 с) — искать перещёлкивания
 {b:DUR,ph:'оборот',fx:[],f:l=>({set:'ward',indoor:1,mood:['ward'],sc:[0,0,.3],cam:{p:[0,1.12,6.6],l:[0,.98,1.2],fov:30,foc:5.4,blur:6},actors:N.map((n,j)=>who(n,-2+j,1.2,{turn:l*25,see:l*50},{key:n}))})}];
export const SHOTS=S,shotAt=A.part(S,DUR,[]);
