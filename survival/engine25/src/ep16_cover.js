// обложки серии 16 (ep=cov16): 0 монстр «бьёт» тебя, а сзади берёт печенье, Макс в ужасе · 1 касса: монстры в очереди за зарплатой, ты SSS · 2 Макс-C держит пасть, а SSS привязан к часам
import*as A from'./ep16k.js';
const{P,D2,aura,PI,ink,INK,fi,R,hOb,Y,GL,FG,KA,MX,TIED,ropeB,holdJ,pileC,hold,capeH}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const SSS=(x,y,z,u=.2,key='sss')=>D2(x,y,z,g=>A.num(g,0,1.1,2.9,'SSS',{t:1.3}),{u,ord:-.2,noShadow:1,key});
const ck=(g,w)=>{g.beginPath();g.arc(0,0,.5,0,7);fi(g,'#e0a050',w*1.2);for(const[a,b]of[[-.18,-.16],[.2,-.04],[-.04,.22],[.1,-.3]]){g.beginPath();g.arc(a,b,.09,0,7);g.fillStyle='#5a2c14';g.fill()}};
const F=[
()=>({set:'city',near:0,mood:['day','sss13',.2],sc:[0,0,0],cam:C([.1,1.2,3.3],[.1,1.42,0],50,3.1,1,-.03),actors:[
 GL(-.15,-.25,{key:'g',see:'cam',body:[.2,3],emo:'yell',f:{big:1.1},R:{to:[2.05,4.1,.9],hd:[.7,.5,0],hand:'wrap',len:1.3},L:{to:[-1.7,4.6,.7],hd:[-.4,.9,0],hand:'open'},l2:[-1.9,1.75],r2:[1.3,1.95]}),
 Y(.98,.25,{see:'cam',emo:'smirk',f:{blink:0,big:1.1},rot:.12,piv:5,L:{wt:[.62,.98,.62],hd:[-.8,-.3,.2],hand:'pinch',obj:hOb(ck,1.25)},R:{fk:[30,14,0],hand:'relax'}},{y:.52,noShadow:1}),
 MX(-1.45,.3,{see:[.6,.3],body:[-.6,2],emo:'shock',cp:1,cw:.6,f:{big:1.15},L:{to:[-1.45,3.5,.9],hd:[.2,.9,0],hand:'open'},R:{to:[1.45,3.5,.9],hd:[-.2,.9,0],hand:'open'}}),SSS(1.95,1.5,-.1,.14,'s1')]}),
()=>({set:'city',near:0,mood:['day','sss13',.2],sc:[0,0,0],cam:C([-.1,1.25,3.1],[.05,1.28,0],52,2.9,1,.03),props:{},actors:[
 D2(-.95,0,.55,(g,w)=>{g.beginPath();g.rect(-2.3,-2.3,4.6,2.3);fi(g,'#c8783c',w*1.3);g.beginPath();g.rect(-2.5,-2.6,5,.4);fi(g,'#e8a050',w*1.3);g.beginPath();g.rect(-1.75,-1.85,3.5,1.45);fi(g,'#fff6dc',w);g.save();g.translate(-.95,-1.1);ck(g,w);g.restore();g.fillStyle='#3a1a6a';g.font='1.0px Titan';g.textAlign='center';g.fillText('=',.12,-.75);g.save();g.translate(1.05,-1.1);g.beginPath();g.roundRect(-.3,.1,.6,.55,.08);fi(g,'#ffb020',w);g.beginPath();g.roundRect(-.55,-.5,1.1,.75,.24);fi(g,'#fff',w*1.2);for(const x of[-.26,.02,.3]){g.beginPath();g.moveTo(x,-.46);g.lineTo(x,-.06);ink(g,.07)}g.beginPath();g.roundRect(-.5,-.08,.72,.26,.12);fi(g,'#fff',w);g.restore()},{u:.33,ord:1,key:'dsk'}),
 Y(-.95,.12,{see:'cam',emo:'bored',f:{big:1.1},R:{wt:[-.33,1.0,.62],hd:[.8,.2,.1],hand:'pinch',obj:hOb(ck,1.1)},L:{wt:[-1.45,.9,.5],hd:[.3,.2,.5],hand:'flat'}},{y:.25}),
 D2(-1.5,.86,.62,(g,w)=>{for(const[x,y]of[[-.5,0],[.1,0],[.7,0],[-.2,-.5],[.4,-.5],[.1,-1]]){g.save();g.translate(x,y-.3);g.scale(.75,.75);ck(g,w);g.restore()}},{u:.24,key:'pl',ord:1.2}),
 SSS(-.95,1.98,-.1,.13,'s1'),
 GL(.45,-.1,{key:'g',see:[-.5,.6],body:[.1,2],emo:'glad',f:{big:1.1},L:{wt:[.0,1.0,.55],hd:[-.6,.2,.3],hand:'open'},R:{to:[1.3,2.2,.6],hd:[.4,-.6,0],hand:'relax'},l2:[-1.55,1.95],r2:[1.9,1.3]}),
 FG(1.45,-.45,{key:'f',see:[-.8,.6],body:[.9,2],emo:'glad',f:{big:1.1}}),
 P('mr1',2.25,-.75,{see:[-.8,.6],emo:'glad'}),MX(1.78,.55,{see:'cam',body:[1,2],emo:'sad',cp:1,cw:.5,f:{big:1.05}},{y:-.35})]}),
()=>({set:'city',near:0,mood:['dusk11'],sc:[0,0,0],st:{},cam:C([-.15,.8,4.5],[.1,1.85,0],52,4.3,.5,.03),props:{},wcol:[.6,.3,1],actors:[...holdJ(-.75,.2,1.3,.9,{}),
 Y(1.4,1.55,{see:[-.6,.4],body:[1.2,3],emo:'shock',f:{big:1.15},...TIED,...ropeB(3)}),SSS(2.25,1.95,.6,.16,'s1'),
 D2(.15,2.1,.7,g=>A.num(g,0,1,2.6,'C',{t:1.3}),{u:.16,ord:.5,noShadow:1,key:'cc'})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
