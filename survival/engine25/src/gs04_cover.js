// ОБЛОЖКА шортса №4 (ep=gs4c): шторм, волна-великан, все в панике, а папа спит в кресле с пультом. Без текста.
import*as A from'./ep11u.js';import{ROAD,DK,sea,loc}from'./more_k.js';
const{P,fly,W,part,D2,ink,PI,zzz}=A,T0=3.1,X=74,GW=[X+8.6,9.4],b=[X,sea(X,ROAD,T0,.6,GW)+DK+.35,ROAD,0,.05,.2],uP=A.ROLE.a_papa[2],S=.42/uP;
const pult=(g,w,q)=>{g.save();g.rotate(q?.ax||0);g.beginPath();g.roundRect(-.22,-.8,.44,1.35,.1);g.fillStyle='#3a3358';g.fill();ink(g,w);g.beginPath();g.arc(0,-.6,.1,0,7);g.fillStyle='#ff3a3a';g.fill();for(let j=0;j<4;j++)for(let i=0;i<2;i++){g.beginPath();g.arc(-.09+i*.18,-.36+j*.17,.058,0,7);g.fillStyle=['#fff6ea','#ffc23a','#8ad0ff','#fff6ea'][j];g.fill()}g.restore()};
const at=l=>loc(b,l),wv={L:{fk:[96,20,0],hand:'open'},R:{fk:[96,20,0],hand:'open'}};
const f=()=>{const C=at([.25,0,-.1]),p=at([.27,3*uP,.34]),g=at([-.86,0,.5]),h=at([1.22,0,-.35]);
 return{cam:fly([[0,C[0]-.22,C[1]+1.9,C[2]+5.3,C[0]-.14,C[1]+1.42,C[2],50]],{hand:0,blur:2,foc:4}),mood:['gstorm','gdusk',.42],sc:[C[0],C[1],C[2]],sbi:9,sb:9,rain:.22,st:{sm:1,shp:b,sail:.9,sea:[.6,GW],tv:0,hour:21},props:{arm:[...C,0,b[4],b[5]]},
 actors:[P('a_papa',p[0],p[2],{say:'',hip:[0,S-.22],feet3:[[-.8,.05,1.15,1,0,-.4],[.8,.05,1.25,1,0,.4]],body:[p[0],p[2]+6],see:[p[0],p[2]+6],emo:'calm',L:{to:[-1.16,S+.75,1],hd:[.3,.2,1],pn:[0,-1,.1],hand:'over'},R:{grip:[.2,S+1.05,1.05],hd:[-.9,.1,.3],pn:[0,-.2,-1],r:.1,hand:'wrap',obj:pult},rot:-.2,piv:3,f:{lid:1,blink:1,pitch:-6,mouth:'scream',ms:1.5,open:.5,my:.2}},{y:p[1]-3*uP,key:'papa'}),
  P('goshaU1',g[0],g[2],{say:'',body:'cam',see:'cam',emo:'shock',rot:-.2,L:{fk:[110,20,0],hand:'open'},R:W([p[0]-.02,p[1]+.02,p[2]+.4],{hand:'open',len:1.35}),f:{mouth:'scream',open:.9,ms:1.7,ears:.6}},{y:g[1],key:'g'}),
  P('a_baba',h[0],h[2],{say:'',body:'cam',see:'cam',emo:'shock',rot:-.2,...wv,f:{mouth:'scream',open:.8,ms:1.7}},{y:h[1],key:'b'}),zzz(p[0]+.42,p[1]+.95,p[2])]}};
const SH=[{b:9,ph:'обложка',set:'flat',fx:[],f}];export const DUR=9,SHOTS=SH,shotAt=part(SH,9,[]);
