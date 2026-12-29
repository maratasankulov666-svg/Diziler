// ОБЛОЖКА №15 (ep=gs15c): мама с Гошиным ужасом и Гоша по-маминому строгий, между ними два шара-души. Без текста
import{shotAt as film}from'./gs15.js';import{P,fly,HIP,D2,shots}from'./gkit.js';
const orb=(x,y,c)=>D2(x,y,1.0,g=>{for(let i=3;i>=0;i--){g.globalAlpha=[1,.55,.3,.16][i];g.beginPath();g.arc(0,0,.42+.2*i,0,7);g.fillStyle=c;g.fill()}g.globalAlpha=1;g.beginPath();g.arc(0,0,.24,0,7);g.fillStyle='#fff';g.fill()},{u:.3,key:c,ord:.8});
export const f=()=>{const s=film(5.5),cam=fly([[0,.02,1.15,4.5,.02,1.04,0,48]],{hand:0,blur:.2,foc:3.3});
 return{...s,flash:0,cam,insert:()=>{},actors:[
  P('m3',-.44,.5,{say:'',body:'cam',see:[.2,3],emo:'shock',L:{fk:[130,24,0],hand:'open'},R:{fk:[110,30,0],hand:'open'},f:{mouth:'scream',open:.85,ms:1.3}},{y:0,key:'m'}),
  P('goshaU1',.5,.85,{say:'',body:'cam',see:'cam',emo:'grit',fw:['sock',undefined],L:HIP,R:HIP},{y:0,key:'g',ord:.3}),orb(-.02,1.62,'#6ac8ff'),orb(.42,1.86,'#ff8fc8')]}};
export const{DUR,SHOTS,shotAt}=shots(f,9);
