// Обложка шортса Гоши №2 (ep=gs2c): вся семья за столом с одинаковыми усами-щётками, одна конфета в вазе. Без текста
import*as A from'./ep11u.js';import{vase}from'./gs02.js';const{P,W,HIP,part}=A,B=(o={})=>({br:1,blink:0,ms:1.2,ears:.1,...o}),h2=x=>({L:W([x-.13,.79,-.84],{hand:'relax'}),R:W([x+.13,.79,-.84],{hand:'relax'}),f:B({my:.16})});const f=()=>{globalThis.POP=true;return{set:'flat',mood:['gtab'],sc:[5,0,-.8],st:{hour:18.6,dusk:1},props:{tab:[5.1,0,-.35]},cam:{p:[5.08,1.5,2.6],l:[5.08,1.0,-.9],fov:44,foc:3.4,blur:3},actors:[
 P('m3',4.44,-1.86,{body:[4.9,3],see:'cam',emo:'sus',L:HIP,R:HIP,f:B({my:.12})},{y:.24,key:'m3'}),P('a_ded',5.06,-2.0,{body:[5.1,3],see:'cam',emo:'sus',L:HIP,R:HIP,f:B({my:.26})},{y:.34,key:'ded'}),P('a_papa',5.68,-1.86,{body:[5.3,3],see:'cam',emo:'calm',L:HIP,R:HIP,f:B({brY:-1,my:.27})},{key:'papa'}),
 P('a_baba',4.46,-1.02,{body:[4.9,3],see:'cam',emo:'sus',L:{fk:[14,-10,0]},R:{fk:[14,-10,0]},f:B({my:.18})},{y:.04,key:'baba'}),
 P('goshaU1',5.06,-1.15,{body:[5.1,3],see:'cam',emo:'smirk',...h2(5.06),f:B({my:.12,pitch:4})},{y:.1,key:'g'}),
 P('a_sis',5.66,-.98,{body:[5.4,3],see:'cam',emo:'grit',L:{fk:[14,-10,0]},R:{fk:[14,-10,0]},f:B({my:.12})},{y:.26,key:'sis'}),
 vase(5.08,.775,-.12,1)]}};
export const DUR=2,SHOTS=[{b:DUR,ph:'обложка',fx:[],f}],shotAt=part(SHOTS,DUR,[]);
