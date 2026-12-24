import{shotAt,DUR}from'./shots.js';
const g=new Proxy(function(){},{get:(t,k)=>k==Symbol.toPrimitive?()=>0:g,apply:()=>g,set:()=>true});
let prev={},t0=-1,bad=[],mx=0;for(let n=0;n<DUR*25;n++){const s=shotAt(n/25);if(s.t0!=t0){prev={};t0=s.t0}
 (s.actors||[]).forEach((a,i)=>{globalThis.JNT=[];try{a.draw(g,{lw:.075})}catch(e){if(n%100==0)console.log('err',n,e.message)}
 for(const[w,sd,A,E,H]of JNT){const u=Math.atan2(E[1]-A[1],E[0]-A[0]),f=Math.atan2(H[1]-E[1],H[0]-E[0]),k=i+w+sd,W=q=>Math.atan2(Math.sin(q),Math.cos(q))*57.3,p=prev[k];if(p){const du=W(u-p[0]),df=W(f-p[1]);mx=Math.max(mx,Math.abs(du));if(Math.abs(du)>24||Math.abs(df)>45)bad.push([(n/25).toFixed(2),w,sd,du|0,df|0].join(' '))}prev[k]=[u,f]}})}
console.log('макс. поворот плеча за кадр',mx.toFixed(1));console.log(bad.join('\n')||'скачков нет');
