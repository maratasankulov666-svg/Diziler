// смотр ролей серии 17: ep=c17
import*as A from'./ep16k.js';const{P}=A;
const L=[[['pj17',-1.6,{emo:'calm'}],['pip17',-.9,{emo:'joy'}],['ben17',-.2,{emo:'smirk'}],['sam17',.5,{emo:'warm'}],['wil17',1.2,{emo:'warm'}],['tvl17',1.9,{emo:'glad'}]],[['cap17',-1.5,{emo:'glad'}],['kev17',-.5,{emo:'worry'}],['brz17',.6,{emo:'focus'}],['pj17',1.7,{see:[3,0],emo:'awe'}]],[['gia17',0,{emo:'joy'}],['pj17',-1.8,{see:[-1,-3],body:[-1,-3]}]]];
export const DUR=L.length,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>{const i=Math.min(DUR-1,Math.floor(l));return{set:'city',near:0,mood:['home'],cam:{p:[0,1.3,i==2?9:4.2],l:[0,i==2?2.4:1.05,0],fov:i==2?50:46,foc:5,blur:0},sc:[0,0,0],actors:L[i].map(([r,x,o],j)=>P(r,x,0,{see:'cam',...o},{key:r+j}))}}}],shotAt=A.part(SHOTS,DUR,[]);
