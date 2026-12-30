// обложки эпизода 13: 0 машина в скучающего F · 1 жалкие F, а за ними тени SSS · 2 F держит автобус одной рукой
import*as A from'./ep13k.js';const{R,P,K,D2,W,HIP,PI,ink,nz,aura,rocks,bricks,burst,it,P:_}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const F=[
()=>({set:'city',mood:['sky11'],st:{crush:1,spin:3},sc:[1.4,0,0],cam:C([2.45,.85,2.75],[2.15,1.17,0],48,2.9,1.0,-.04),props:{car13:[1.5,.86,-.55,0,0,.12]},waves:[[1.95,1.05,0,.1,1.0,8]],actors:[
 R('S','rex13',3.42,-.35,{see:[2.2,1],body:[2.6,3],emo:'shock',arms:['scare','scare'],f:{big:1.25}},{},{h:1.5}),R('F','son12',2.42,.3,{see:'cam',body:[2.3,4],emo:'bored',R:{fk:[8,30,0],hand:'relax'}},{},{h:1.35,up:.15}),
 burst(1.62,1.25,-.1,.16,26,{w:3.1,v:13,g:4,fade:.9,draw:(g,i)=>{g.rotate(i);g.beginPath();g.moveTo(-.22,-.12);g.lineTo(.2,-.1);g.lineTo(.05,.2);g.closePath();A.fi(g,['#12b4c4','#bfeeff','#f4f6ff','#ffcf3a'][i%4],.06)}})]}),
()=>({set:'stn13',mood:['nightout','sss13',.95],st:{},sc:[0,0,3],cam:C([0,.8,6.75],[-.02,1.38,3.4],49,3.4,.5),haze:[[0,1.8,2.4,2.2,.6]],actors:[
 ...[['moe13',-1.42,3.2,2.6],['pim13',-.74,3.5,2.2],['dot13',.72,3.7,2.0],['tw1',1.32,3.4,2.4]].flatMap(([r,x,z,H],i)=>[aura(x*1.2,2.3,{k:1,H,key:'a'+i}),R('F',r,x,z,{see:'cam',body:[x*.3,8],emo:['sad','worry','sad','fear'][i],f:{browA:.3}},{key:'k'+i},{h:.95})]),
 aura(0,2.4,{k:1,H:3.0,key:'aH'}),R('F','son12',0,3.9,{see:'cam',body:[0,8],emo:'smirk'},{},{h:1.1}),D2(0,2.62,2.5,g=>A.num(g,0,0,3.1,'SSS',{t:1.3}),{u:.3,ord:-.2,noShadow:1})]}),
()=>({set:'city',mood:['sky11'],sc:[0,0,0],cam:C([-.35,.45,3.5],[.05,1.5,0],56,3.2,1.0,.04),props:{bus:[.35,2.02,.1,0,0,.05]},actors:[
 R('S','val13',-1.5,-.5,{see:[0,2],body:[-.4,4],emo:'shock',arms:['scare','scare']},{u:.29},{h:1.1,up:.1}),R('S','rex13',1.7,-.35,{see:[0,2],body:[.4,4],emo:'fear',arms:['scare','scare']},{u:.29},{h:1.1,up:.1}),
 R('F','son12',.05,1.0,{see:'cam',body:[0,4],emo:'bored',L:{fk:[14,40,0],hand:'relax'},R:{grip:[1.15,6.6,.3],r:0,hd:[0,1,.1],pn:[0,.1,1],hand:'flat',len:1.25}},{u:.275},{h:1.1,up:.1,dx:-.7})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
