// Обложка шортса Гоши №1 (ep=gs1c): взрослый Гоша с усами в детской ушанке и куртке на пороге, сын тянет за руку. Без текста
import*as A from'./ep11u.js';const{P,W,part}=A,gy=.012,z=.42,h=[-.12,.6,z+.18];
const f=l=>{globalThis.POP=true;return{set:'porch',mood:['gporch'],sc:[0,0,0],st:{door:1.75},props:{sledU:[.64,gy+.07,z,-.08]},cam:{p:[.0,1.1,3.95],l:[-.04,.86,.4],fov:40,foc:3.5,blur:4},actors:[
 P('goshaBig',.16,z,{body:[.4,6],see:'cam',emo:'bored',f:{blink:0,ears:[.22,.22],pitch:-3,ms:1.5,my:.12,mouth:'sad'},L:W(h,{hand:'relax'}),R:W([.62,.925,z+.1],{len:1.15})},{y:gy}),
 P('goshaSon',-.38,z+.26,{body:[-.1,2.5],see:[.35,.4],emo:'joy',f:{blink:0,ears:[.25,.2],pitch:16,mouth:'flat',open:.6,ms:1.9},R:W([h[0]-.03,h[1]-.03,h[2]+.03],{hand:'wrap',len:1.1}),L:{fk:[60,70,0],fw:[6,18],hand:'open'}},{y:gy})]}};
export const DUR=2,SHOTS=[{b:DUR,ph:'обложка',fx:[],f}],shotAt=part(SHOTS,DUR,[]);
