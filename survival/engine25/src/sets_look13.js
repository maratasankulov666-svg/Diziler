// смотр декораций для эпизода 13 (ep=s13): кадр = секунда
import*as A from'./ep13k.js';const{R}=A;const L=[
['cls13','lamp',[0,1.5,4.4,0,1.3,-1,62],{v:0}],['cls13','lamp',[1,1.5,3.8,0,1.4,-3,60],{v:1,brd:'TODAY|FALLING DOWN'}],['ltr13','lamp',[0,1.5,4.2,0,1.4,-1,60],{}],['whl13','train13',[0,1.8,7,0,2.2,-4,58],{}],['sea13','nightout',[0,1.4,6,0,1.6,-8,56],{}],
['city','sky11',[0,1.6,6,0,1.5,0,50],{ak:.8},{arch13:[0,0,-.5]}],['city','nightout',[-7,1.6,1,4,1.4,0,60],{lb:.8},{lamps13:[0,0,0]}],['sport','night11',[0,1.0,5,0,1.6,0,60],{},{slab13:[0,1.9,-1],prints13:[0,2.15,.36]}],['stn13','nightout',[0,1.2,5,0,1.6,0,56],{},{wtow13:[0,0,0]}],['stn13','train13',[8,1,4,0,1.4,0,56],{},{trn13:[0,0,0]}]];
export const DUR=L.length,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>{const q=L[Math.floor(l)],c=q[2];return{set:q[0],mood:[q[1]],st:q[3],props:q[4]||{},cam:{p:c.slice(0,3),l:c.slice(3,6),fov:c[6],foc:4,blur:0},sc:[0,0,0],actors:[R('F','son12',0,1,{see:'cam'})]}}}],shotAt=A.part(SHOTS,DUR,[]);
