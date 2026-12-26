// ДЕКОРАЦИИ эпизода 12, часть 4: bdg (сломанный мост над рекой; настил x<1.6, y=0; вода y=-4.2), реквизит: bush
import*as T from'three';import*as X from'./tex.js';import{rng,mix,cl}from'./util.js';import{sign,halo}from'./sets14.js';
export const BASE17={bdg:90};const H=Math.PI/2,PI=Math.PI;
export function build17({scene,M,add,rep,mkS,mkP,K,cv,UPD,SET}){const R=rng(1717),dim=(k,q=.8)=>'#'+new T.Color(k).multiplyScalar(q).getHexString(),c=(k,o)=>M({color:dim(k),...o}),lit=k=>new T.MeshBasicMaterial({color:k});const oak=M({...X.wood(61,[[176,112,62],[160,98,52],[190,126,74]],6)}),tex=(w,h,f,rx=1,ry=1)=>{const t=cv(w,h,f);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t};
 {const G=mkS('bdg'),k=K(G),k0=k,stn=(a,b)=>M({...rep(X.stones(3,[222,196,176]),a,b),color:'#e2ccc0'});
  const wt=tex(512,512,(g,w)=>{g.fillStyle='#2f9ad8';g.fillRect(0,0,w,w);const r=rng(6);for(let i=0;i<80;i++){const x=r()*w,y=r()*w,l=30+r()*90;g.strokeStyle=i%3?'rgba(190,240,255,.6)':'rgba(10,70,150,.4)';g.lineWidth=4+r()*5;g.lineCap='round';for(const d of[-w,0,w]){g.beginPath();g.moveTo(x+d,y);g.quadraticCurveTo(x+d+l/2,y-10,x+d+l,y);g.stroke()}}},9,9);k.bx(M({map:wt}),3.4,-4.4,0,14,.3,90,{c:false});UPD.push((S,t)=>{if(S.set=='bdg')wt.offset.y=t*.12});
  // берега
  for(const s of[-1,1]){const x=s<0?-15:22;k.bx(c('#7fae44'),x,-2.3,0,24,4.5,90,{c:false});k.bx(c('#b8865a'),x+(s<0?12:-12),-2.6,0,.6,4.2,90,{c:false})}
  // настил: левая часть до 1.6, правая от 6; рваный край
  const fr=new T.Group();G.add(fr);const kf=K(fr);UPD.push(S=>{if(S.set=='bdg')fr.visible=!!(S.front??0)});const deck=(x0,x1)=>{k.bx(stn((x1-x0)/2.2,2),(x0+x1)/2,-.3,0,x1-x0,.6,4.4);for(const s of[-1,1]){const k=s>0?kf:k0;k.bx(stn((x1-x0)/2.2,.5),(x0+x1)/2,.32,s*2.1,x1-x0,.64,.3);k.bx(c('#f0dcd0'),(x0+x1)/2,.68,s*2.1,x1-x0,.1,.42)}};deck(-22,1.6);deck(6.2,24);for(let i=0;i<13;i++){const z=-2+i*.33;for(const[x,d]of[[1.6,1],[6.2,-1]]){const q=k.bx(stn(.3,.3),x+d*R()*.18,-.12-R()*.4,z,.35+R()*.35,.3,.34);q.rotation.set(R()*.4,R(),R()*.4)}}
  for(const x of[-2.6,9.8]){k.bx(stn(1,2),x,-2.4,0,1.4,4.2,3.8);k.bx(c('#e0c8bc'),x,-.75,0,1.8,.35,4.2)}
  for(const[x,z,r]of[[-22,-30,11],[-9,-36,13],[8,-40,15],[24,-32,12],[36,-26,10]]){const q=k.sp(c('#74ac48'),x,-4,z,r);q.scale.y=.75}for(const[x,z,s]of[[-6,-5,1.2],[-10,-8,1.5],[-14,-5,1.3],[13,-5,1.3],[17,-8,1.6],[11.5,-10,1.4],[-7.6,-12,1.6]]){k.cy(oak,x,.8*s,z,.13*s,.2*s,1.7*s);for(const[a,b,d,r]of[[0,2.3,0,.95],[.6,1.9,.2,.62],[-.6,2,.1,.66],[.05,2.9,-.1,.62]])k.sp(c(a?'#74c24c':'#5fae3e'),x+a*s,b*s,z+d*s,r*s)}
  k.pl(sign('OLD BRIDGE','#ffcf3a','#2a1038',480,120,72),-5.2,1.5,-1.93,1.6,.4);k.bx(oak,-5.2,.95,-2.0,.09,1.2,.09)}
 {const g=mkP('bush'),k=K(g);for(const[x,y,z,r]of[[0,.42,0,.5],[.5,.34,.05,.38],[-.5,.36,.05,.4],[.22,.75,-.02,.36],[-.25,.72,.02,.34],[0,.3,.3,.4]])k.sp(c(x?'#74c24c':'#5fae3e'),x,y,z,r);for(let i=0;i<9;i++)k.sp(c('#ff5a7a'),-.6+i*.15,.45+.3*Math.sin(i*2.1),.42-.05*(i%3),.05)}
}
