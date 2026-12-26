// ОФОРМЛЕНИЕ канала Гоши (ep=gsb, 16:9): l=0 сцена шапки, l=1..4 голова Гоши для аватарки (вырезка без фона в window.CUTS)
import*as A from'./ep11u.js';const{P,HIP,part}=A;
const LO={fk:[16,-10,0]},WV={fk:[52,96,0],fw:[6,18],hand:'open'};
const ban=()=>({set:'flat',mood:['gday'],sc:[0,0,0],st:{hour:19,door:0},cam:{p:[.6,1.3,6.6],l:[.6,1.12,0],fov:31,foc:6.0,blur:5},actors:[
 P('a_ded',-2.2,.1,{body:[0,6],see:'cam',emo:'warm',L:LO,R:HIP,f:{blink:0}},{key:'ded'}),
 P('a_baba',-1.6,.6,{body:[0,6],see:'cam',emo:'glad',L:LO,R:LO,f:{blink:0}},{y:.012,key:'baba'}),
 P('goshaU1',-.63,.75,{body:[.1,6],see:'cam',emo:'glad',L:HIP,R:LO,f:{blink:0,ears:[.12,.12],mouth:'smirk'}},{y:.012,key:'g'}),
 P('m3',2.05,.3,{body:[.3,6],see:[-.7,1.6],emo:'glad',L:HIP,R:{fk:[62,96,0],hand:'open'},f:{blink:0,mouth:'big',open:.8,ms:1.4}},{key:'m'}),
 P('a_papa',2.86,-.1,{body:[1.4,6],see:'cam',emo:'calm',L:LO,R:HIP,f:{blink:0}},{key:'p'}),
 P('a_sis',2.72,.95,{body:[1.6,6],see:'cam',emo:'joy',L:WV,R:WV,f:{blink:0}},{y:.012,key:'s'}),
 P('b3',3.5,.2,{body:[2.2,6],see:'cam',emo:'bored',L:LO,R:LO,f:{blink:0}},{key:'b'})]});
const AV=[{emo:'glad',f:{ears:[.18,.3],mouth:'big',open:.6,ms:1.4}},{emo:'smirk',f:{ears:[.12,.5]}},{emo:'joy',f:{ears:[.3,.3],open:.8,ms:1.5}},{emo:'shock',f:{ears:[.5,.5],mouth:'scream',open:.8,ms:1.4}}];
const av=i=>{const q=AV[i],a=P('goshaU1',0,0,{body:[0,6],see:'cam',L:{fk:[16,-10,0]},R:{fk:[16,-10,0]},...q,f:{blink:0,...q.f}},{key:'g'}),d=a.draw;a.draw=(g,o)=>{d(g,o);(globalThis.CUTS=globalThis.CUTS||{}).av=g.canvas};return{set:'flat',mood:['gday'],sc:[0,0,0],st:{hour:19},cam:{p:[0,1.1,2.0],l:[0,1.1,0],fov:36,foc:2.5,blur:0},actors:[a]}};
// l=5..11: семья в полный рост вырезками (шапка v2, фон без места действия)
const FM=[['goshaU1','glad',HIP,WV,{ears:[.0,.06],mouth:'big',open:.6,ms:1.4}],['a_papa','smirk',LO,HIP,{}],['m3','glad',HIP,WV,{}],['a_baba','glad',LO,WV,{}],['a_ded','warm',HIP,LO,{}],['a_sis','joy',WV,WV,{}],['b3','smirk',LO,HIP,{}]];
const full=i=>{const[n,e,L,R,q]=FM[i],a=P(n,0,0,{body:[0,9],see:'cam',emo:e,L,R,f:{blink:0,...q}},{key:n}),d=a.draw;a.draw=(g,o)=>{d(g,o);(globalThis.CUTS=globalThis.CUTS||{}).av=g.canvas};return{set:'flat',mood:['gday'],sc:[0,0,0],st:{hour:19},cam:{p:[0,1.0,4.6],l:[0,.95,0],fov:30,foc:4.6,blur:0},actors:[a]}};
const f=l=>{globalThis.POP=true;const i=Math.floor(l+.02);return i>4?full(i-5):i?av(i-1):ban()};
export const DUR=13,SHOTS=[{b:DUR,ph:'бренд',fx:[],f}],shotAt=part(SHOTS,DUR,[]);
