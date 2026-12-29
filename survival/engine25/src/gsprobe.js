import{camera,shots,mix}from'./gkit.js';
const Q=[['porch','gporch',0,1.3,3.5,0,1.1,0,50],['porch','gporch',1.5,1.6,5.5,0,1.1,0,55],['flat','gdusk',0,1.4,9,0,1.2,15,50],['flat','gdusk',1,1.6,20,1,1.2,8,50],['flat','gdusk',4,1.6,13,2,1.2,22,55],['flat','glamp',-3,1.3,3.6,-3.2,1.1,0,50],['flat','glamp',0,1.3,3.6,0,1.1,0,50]];
const f=(l,d,t)=>{const [s,m,...q]=Q[Math.min(6,Math.floor(t))];return{set:s,cam:camera([[0,...q],[9,...q]],{hand:0}),mood:[m],sc:[q[3],0,q[5]],sbi:6.5,props:{},st:{sm:1,hour:18.6,dusk:1,tv:0,door:t>6?1.2:0,lv:{fix:1,tb:[1.7,-1.3]}},insert:()=>{},itint:[1,1,1],actors:[]}};
export const{DUR,SHOTS,shotAt}=shots(f,9,undefined,[['porch',2],['flat',9]]);
