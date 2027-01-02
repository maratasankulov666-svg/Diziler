// обложки серии 17 (ep=cov17): 0 статуя и слава чужому, а ты держишь астероид · 1 школьная сцена: ты второе дерево, сквозь крышу летит астероид · 2 Пип примеряет тапочку — капитан потеет
import*as A from'./ep17k.js';
const{P,D2,PI,ink,INK,fi,R,ME,PIP,BEN,CAP,STA,MY,BRH,FT,BCP,slpI}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const SSS=(x,y,z,u=.2,key='sss',ord=-.2)=>D2(x,y,z,g=>A.num(g,0,1.1,2.9,'SSS',{t:1.3}),{u,ord,noShadow:1,key});
const UP=(w=1.5,y=5.5)=>({L:{to:[-w,y,.6],hd:[-.1,1,0],hand:'open',len:1.3},R:{to:[w,y,.6],hd:[.1,1,0],hand:'open',len:1.3}});
const F=[
()=>({set:'city',near:0,mood:['dusk11','day',.35],sc:[0,0,0],st:{ah:1,ar:[.5,.3]},wcol:[1,.6,.25],cam:C([0,.9,3.7],[.15,1.72,0],53,3.5,.6,-.03),props:{ast17:[1.25,4.3,-.5,0,0,0,1.55]},actors:[
 CAP(-.95,.3,{see:'cam',body:[-.6,5],emo:'smirk',f:{big:1.1},L:{to:[-1.5,2.0,.8],hd:[.9,-.1,.3],hand:'fist'},R:{to:[1.5,5.3,.6],hd:[.2,1,0],hand:'thumb',len:1.2}}),
 P('c1',-2.35,-.3,{see:[-.9,.6],emo:'joy',...UP()}),P('c2',.05,-1.3,{see:[-.9,.6],emo:'joy',...UP()},{key:'zz'}),P('lady',-1.75,-1.1,{see:[-.9,.6],emo:'joy',...UP()}),
 FT(1.25,1.8,.2,.05,{fr:.9,see:'cam',emo:'grit',f:{big:1.15}},{u:.24}),SSS(2.3,1.5,.3,.14,'s1')]}),
()=>({set:'hal17',mood:['lamp','dusk12',.25],indoor:1,sc:[0,0,-.4],st:{ok:1,ah:1,ar:[.5,.3]},cut:[[.9,5.75,.6,2.0,.9,1.8]],wcol:[1,.6,.25],cam:C([.05,.95,2.45],[.05,1.32,-.5],56,2.6,.6,.02),props:{ast17:[-.35,3.15,-2.2,0,0,0,1.0]},actors:[
 BCP(0,-1.2,-.5,{see:'cam',emo:'glad',f:{big:1.05},L:{to:[-1.3,2.1,.7],hd:[.9,-.1,.3],hand:'fist'},R:{to:[1.4,5.0,.6],hd:[.2,1,0],hand:'fist',len:1.2}}),
 ME(.95,-.35,{tr:{fr:0,nb:0},sl:2,see:'cam',emo:'bored',f:{big:1.2},...BRH,body:[1.1,9]},{y:0}),SSS(1.62,2.15,-.5,.13,'s1'),
 PIP(-.1,-.15,{b1:1,see:[1.4,2.2],emo:'shock',f:{big:1.15},R:{to:[1.9,3.6,.9],hd:[.9,.3,0],hand:'point',len:1.1},L:{to:[-1.1,3.3,1],hd:[.5,.8,0],hand:'open'}})]}),
()=>({set:'city',near:0,mood:['day','sss13',.2],sc:[0,0,0],cam:C([.05,.95,2.75],[.1,1.05,0],54,2.6,.8,.02),props:{puf17:[1.15,0,-.05]},actors:[
 ME(1.15,.05,{sl:1,see:'cam',emo:'fear',f:{big:1.25},hip:[0,1.1],feet3:[[-.55,.75,1.5,1,0,.15],[.45,0,1.1,1,0,-.1]],L:{wt:[.78,.42,.4],hd:[.1,-.8,.3],hand:'flat'},R:{to:[1.35,3.3,.9],hd:[-.5,.8,0],hand:'open'}},{y:.12}),
 PIP(-.15,.55,{b1:1,see:'cam',emo:'sus',f:{big:1.15},R:{to:[2.0,2.6,1.1],hd:[.8,.2,.2],hand:'wrap',len:1.1,obj:(g,w)=>{g.save();g.translate(.15,-.25);g.scale(2.1,2.1);slpI(1)(g,w);g.restore()}},L:{to:[-.9,2.0,.6],hd:[.7,.2,.3],hand:'fist'}}),
 CAP(-1.25,-.1,{see:'cam',body:[-.9,4],emo:'fear',f:{big:1.15},L:{to:[-1.7,3.9,.8],hd:[.2,.9,0],hand:'open'},R:{to:[1.7,3.9,.8],hd:[-.2,.9,0],hand:'open'}}),
 P('c1',2.75,-.9,{see:[.2,.6],emo:'shock'}),SSS(1.2,1.96,-.2,.14,'s1')]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
