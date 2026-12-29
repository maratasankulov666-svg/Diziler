import{camera,shots,mix}from'./gkit.js';
const Q=[['mast','glamp',0,1.4,4.5,0,1.1,0,55],['mast','glamp',-2.5,1.4,3,-3,1.1,-2,60],['mast','glamp',2.5,1.4,3,3,1.1,-2,60],['flat','gdusk',0,1.4,17,0,1.2,5,50],['flat','gdusk',-6,1.6,17,-12,1.2,12,50],['flat','gdusk',6,1.6,17,14,1.2,12,50],['flat','gdusk',2,1.6,8,0,1.0,16,55]];
const f=(l,d,t)=>{const [s,m,...q]=Q[Math.min(6,Math.floor(t))];return{set:s,cam:camera([[0,...q],[9,...q]],{hand:0}),mood:[m],sc:[q[3],0,q[5]],sbi:6.5,props:{},st:{sm:1,hour:18.6,dusk:1,on:1,lv:{fix:1,tb:[1.7,-1.3]}},insert:()=>{},itint:[1,1,1],actors:[]}};
export const{DUR,SHOTS,shotAt}=shots(f,9,undefined,[['mast',3],['flat',9]]);
