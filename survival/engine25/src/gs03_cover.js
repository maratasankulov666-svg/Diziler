// ОБЛОЖКА шортса №3 (ep=gs3c): папа ищет кетчуп, а бутылка-великан прямо за спиной, с неба тянется рука мамы. Без текста.
import*as A from'./ep11u.js';import{CAMP}from'./holod_k.js';import{arm}from'./gs03.js';
const{P,part,fly,W}=A,cy=-49.3,Z=-171;
const f=()=>({cam:fly([[0,-.1,cy+.95,Z+4.6,.05,cy+2.35,Z,56]],{hand:0,blur:2,foc:4.4}),mood:['gice'],sc:[0,cy,Z],sbi:14,sb:14,st:{fr:1,frd:2.4,gl:0,hour:19,av:null,lid:0},props:{ket:[.75,cy-.1,Z-5.2,-.05,0,-.03,9.2]},
 actors:[arm(.85,cy+8.15,Z-4,.62,0,.4),
 P('a_papa',-.62,Z+.5,{say:'',body:[-.4,Z+6],see:'cam',emo:'worry',L:{fk:[58,72,0],hand:'open'},R:{fk:[58,72,0],hand:'open'},f:{pitch:-2,mouth:'flat',open:.35,ms:1.5,my:.2}},{y:cy,key:'papa'}),
 P('goshaU1',.72,Z+.95,{say:'',body:[.5,Z+6],see:'cam',emo:'shock',R:{fk:[60,20,0],hand:'open'},L:{fk:[150,14,0],hand:'point'},f:{ears:.4,mouth:'scream',open:.8,ms:1.6}},{y:cy,key:'g'})]});
const SH=[{b:1,ph:'обложка',set:'flat',fx:[],f}];export const DUR=1,SHOTS=SH,shotAt=part(SH,1,[]);
