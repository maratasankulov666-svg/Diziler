// проба наборов и ролей серии 19
import*as A from'./ep18k.js';
const{P}=A;const C=(p,l,fov)=>({p,l,fov,foc:5,blur:0});
const Y=(x,z,o={})=>P('you19',x,z,{see:'cam',...o});
const Q=[['cls19','home',1,[0,1.5,5],[0,1.5,0],55,{}],['cls19','home',1,[2,1.5,4],[-2,1.5,-2],55,{gc:3,bd:'b',ck:12}],['cls19','day',0,[0,1.5,5],[0,1.9,0],60,{ru:1,rf:1,nd:1}],['rof19','day',0,[0,1.7,5],[0,1.3,0],52,{}],['hol19','night11',0,[0,1.6,5.4],[0,1.6,0],58,{}],['stn19','day',0,[0,1.5,5],[0,1.3,0],55,{tx:0,td:1}],['bed19','lamp',1,[0,1.6,4.2],[0,1.5,0],55,{}],['mnt19','day',0,[0,2,7],[0,2.6,0],55,{up:1,tp:1}],['end19','night11',0,[0,1.6,5],[0,1.6,0],55,{sn:1}],
['city','day',0,[0,1.5,6],[0,1.2,0],55,{},{pno19:[-2.5,0,0],tbl19:[-1,0,0],bds19:[2.6,0,-.5],frg19:[4.4,0,-.5]}],['city','day',0,[0,1.5,6],[0,1.2,0],55,{},{car19:[-2,0,0],bal19:[2,1.6,0]}],['hill','day',0,[0,2.5,10],[0,2.5,0],55,{hr:0},{hsp19:[2.5,0,-3]}]];
const RL=[['you19',-3.2],['ver19',-2.4],['bax19',-1.6],['bxs19',-.8],['mum19',0],['may19',.85],['bet19',1.65],['cnt19',2.4],['tch19',3.2]],R2=[['gym19',-3],['dad19',-2],['no319',-1.2],['no419',-.4],['no519',.4],['no619',1.1],['agt19',1.9]];
const F=[...Q.map(([set,m,ind,p,l,fov,st,props])=>()=>({set,near:0,indoor:ind,mood:[m],sc:[0,0,0],st,props,cam:C(p,l,fov),actors:[Y(0,0)]})),...[RL,R2].map(L=>()=>({set:'city',near:0,mood:['day'],sc:[0,0,0],cam:C([0,1.2,4.3],[0,1,0],50),actors:L.map(([r,x],i)=>P(r,x,0,{see:'cam',emo:i%2?'joy':'calm'},{key:r}))}))];
export const DUR=F.length,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(F.length-1,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
