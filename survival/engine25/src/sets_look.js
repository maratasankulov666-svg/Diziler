// смотр декораций: ep=sets
import*as A from'./ep11u.js';const{P}=A;
const L=[['hallz','home',[0,1.6,4.4,0,1.2,0,60],{ev:.7}],['stair','ward',[2.2,2.6,4.6,2.2,2.2,0,50]],['closet','home',[0,1.3,3.4,0,1.2,0,50],{}],['closet','home',[0,1.3,1.6,0,1.1,-1,60],{wall:1}],['gran','ward',[0,1.5,3.6,0,1.1,0,52],{}],['base','lamp',[0,1.6,4.4,0,1.3,-.5,62],{}],['base','lamp',[-1.6,1.5,1.6,-4,1.2,-.3,55],{}],['cell','ward',[0,1.5,3.7,0,1.2,0,52],{bend:1}]];
export const DUR=L.length,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>{const[s,m,c,st]=L[Math.min(L.length-1,Math.floor(l))];return{set:s,mood:[m],sc:[0,0,0],st,cam:{p:c.slice(0,3),l:c.slice(3,6),fov:c[6],foc:6,blur:0},actors:[P('son12',s=='stair'?2.2:.9,s=='stair'?0:-.2,{see:'cam'},{y:s=='stair'?1.36:0})]}}}],shotAt=A.part(SHOTS,DUR,[]);
