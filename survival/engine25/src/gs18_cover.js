// ОБЛОЖКА №18 (ep=gs18c): дед рассыпается на квадратики, Гоша тянет к нему руку. Без текста
import{shotAt as film}from'./gs18.js';import{P,fly,D2,fi,nz,HW,shots}from'./gkit.js';
export const f=()=>{const s=film(39.0),cam=fly([[0,4.0,1.2,3.7,4.0,1.05,0,48]],{hand:0,blur:.15,foc:4.0});
 const d=P('a_ded',4.45,-.35,{say:'',body:'cam',see:[3.4,1.5],emo:'fear',L:{fk:[84,4,0],hand:'open'},R:{fk:[60,60,0],hand:'open'}},{y:0,key:'d'}),d0=d.draw;
 d.draw=(g,q)=>{g.save();g.beginPath();for(let i=0;i<18;i++)for(let j=0;j<24;j++){const x=-4.2+i*.5,h=((i*7+j*13)*.618)%1;if(h>(x-.35)/1.9)g.rect(x,-10.4+j*.46,.51,.47)}g.clip();d0(g,q);g.restore()};
 const px=[...Array(34)].map((_,i)=>D2(4.75+.55*((i*.618)%1)+.12*nz(i,3),.35+1.5*((i*.37)%1),-.3,(g,w)=>{g.save();g.rotate(i);g.beginPath();g.rect(-.13,-.13,.26,.26);fi(g,['#5a6a8a','#d8b890','#fff','#8a5a34'][i%4],w*.5);g.restore()},{u:.3*(1-.5*((i*.618)%1)),key:'px'+i,ord:.6}));
 return{...s,flash:0,cam,insert:()=>{},actors:[d,...px,P('goshaU1',3.42,.25,{say:'',body:'cam',see:[4.2,1.0],emo:'shock',fw:['sock',undefined],L:{fk:[40,120,0],hand:'open'},R:{fk:[88,4,0],hand:'open'},f:{ears:.3}},{y:0,key:'g',ord:.3})]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
