// Обложка шортса Гоши №2 (ep=gs2c): вся семья за столом с одинаковыми усами-щётками, одна конфета в вазе. Без текста
import*as A from'./ep11u.js';import{vase}from'./gs02.js';const{P,W,HIP,part}=A,B=(o={})=>({br:1,blink:0,ms:1.2,ears:.1,...o});
const f=()=>{globalThis.POP=true;return{set:'flat',mood:['gtab'],sc:[5,0,-.8],st:{hour:18.6,dusk:1},props:{tab:[5.1,0,-.35]},cam:{p:[5.08,1.4,2.05],l:[5.08,1.12,-1],fov:47,foc:3.1,blur:3},actors:[
 P('a_ded',4.66,-1.95,{body:[4.9,3],see:[4.9,.4],emo:'sus',L:HIP,R:HIP,f:B({my:.26})},{y:.12,key:'ded'}),P('a_papa',5.5,-1.88,{body:[5.3,3],see:'cam',emo:'calm',L:HIP,R:HIP,f:B({brY:-1,my:.27})},{key:'papa'}),
 P('a_baba',4.5,-1.05,{body:[4.9,3],see:[5.2,.3],emo:'sus',L:W([4.4,.79,-.8]),R:W([4.72,.79,-.8]),f:B({my:.18})},{y:.06,key:'baba'}),
 P('goshaU1',5.08,-1.02,{body:[5.1,3],see:'cam',emo:'smirk',L:W([4.92,.79,-.72]),R:W([5.24,.95,-.42],{hand:'open',len:1.2}),f:B({my:.12,pitch:4})},{y:.08,key:'g'}),
 P('a_sis',5.72,-.98,{body:[5.4,3],see:[5.35,.2],emo:'grit',L:W([5.6,.79,-.76]),R:W([5.86,.79,-.76]),f:B({my:.12})},{y:.12,key:'sis'}),
 vase(5.2,.775,.02,1)]}};
export const DUR=2,SHOTS=[{b:DUR,ph:'обложка',fx:[],f}],shotAt=part(SHOTS,DUR,[]);
