// Лист героев шортс-каналов. ep=kids. l=0..5 повороты, 6..11 эмоции (порядок N), 12 состав RU, 13 состав IT
import*as A from'./ep11k.js';import{HIP}from'./cast11.js';const{P}=A;
export const N=['gosha','batya','mamag','nico','giulia','ferri'];
const REST={R:{fk:[21,-13,0]},L:{fk:[21,-12,0]}};
export const POSE={gosha:{L:{fk:[14,-18,0]},R:{fk:[52,96,0],fw:[6,18],hand:'open'},emo:'glad'},batya:{L:HIP,R:{fk:[22,-16,0]},emo:'smirk'},mamag:{L:HIP,R:{fk:[26,112,0],fw:[10,30],hand:'point'},emo:'glad'},nico:{L:{fk:[14,-18,0]},R:HIP,emo:'smirk'},giulia:{R:{fk:[14,-20,0]},L:{fk:[52,96,0],fw:[6,18],hand:'open'},emo:'glad'},ferri:{L:HIP,R:{fk:[30,122,0],fw:[8,20],hand:'point'},emo:'sus'}};
const BG={set:'ward',indoor:1,mood:['ward'],sc:[0,0,.3]},E={gosha:['joy','smirk','shock','worry'],batya:['smirk','grit','shock','joy'],mamag:['joy','grit','shock','worry'],nico:['joy','smirk','shock','worry'],giulia:['joy','smirk','shock','sus'],ferri:['sus','grit','yell','warm']};
const f=l=>{const i=Math.floor(l+1e-4),n=N[i%6];
 if(i<6)return{...BG,cam:{p:[0,1.12,6.6],l:[0,1.06,1.2],fov:31,foc:5.4,blur:6},actors:[0,45,90,180,-62].map((a,j)=>P(n,-2+j,1.2,{...(j?(n=='batya'?{R:{fk:[27,-16,0]},L:{fk:[27,-14,0]}}:REST):POSE[n]),emo:POSE[n].emo,f:{blink:0},turn:a*.5,see:a},{key:n+j}))};
 if(i<12)return{...BG,cam:{p:[0,1.5,5.2],l:[0,n=='ferri'||n=='batya'?1.42:1.2,1.2],fov:33,foc:4,blur:6},actors:E[n].map((e,j)=>P(n,-1.65+j*1.1,1.2,{...REST,turn:[-14,10,-8,14][j],see:[-22,18,-6,24][j],emo:e},{key:n+e}))};
 const r=i==12?[['batya',-.86,.95,16],['gosha',0,1.22,0],['mamag',.8,.95,-16]]:[['giulia',-.84,1.2,14],['ferri',-.06,.75,0],['nico',.92,1.2,-14]];return{...BG,cam:{p:[0,1.2,5.9],l:[0,i==12?1.04:1.0,1.2],fov:27,foc:4,blur:6},actors:r.map(([n,x,z,a])=>P(n,x,z,{...POSE[n],turn:a*.5,see:a*.4},{}))}};
export const DUR=14,SHOTS=[{b:DUR,ph:'герои',fx:[],f}],shotAt=A.part(SHOTS,DUR,[]);
