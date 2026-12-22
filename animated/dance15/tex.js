// Рисованные текстуры (canvas): штукатурка, дерево, черепица, камень, брусчатка — чистые цвета, мазки.
import * as THREE from "three";
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const canvas=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);return c};
export const tex=(c,rep=true)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
const wrap=(w,h,x,y,r,f)=>{for(const i of[-w,0,w])for(const j of[-h,0,h])if(x+i>-r&&x+i<w+r&&y+j>-r&&y+j<h+r)f(x+i,y+j)};
export const plaster=()=>tex(canvas(1024,1024,(c,w,h)=>{const r=rng(3);c.fillStyle="#f6f1ea";c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const l=r();wrap(w,h,r()*w,r()*h,120,(x,y)=>{c.fillStyle=l<.5?hsl(270,30,70,.05):hsl(40,90,96,.09);c.beginPath();c.ellipse(x,y,20+l*80,7+l*16,(l-.5)*.9,0,7);c.fill()})}
  c.lineWidth=2;for(let i=0;i<16;i++){let x=r()*w,y=r()*h;c.strokeStyle=hsl(280,20,45,.28);c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++)c.lineTo(x+=(r()-.5)*38,y+=r()*30);c.stroke()}
  for(let i=0;i<6;i++){const x=r()*w,y=r()*h;for(let k=0;k<5;k++){c.fillStyle=hsl(16,45,58+r()*14,.55);c.beginPath();c.roundRect(x+(k%2)*34+(k>2?17:0),y+(k>>1)*19,31,16,4);c.fill()}}}));
export const wood=()=>tex(canvas(512,512,(c,w,h)=>{const r=rng(5);c.fillStyle="#cfc4bc";c.fillRect(0,0,w,h);for(let i=0;i<240;i++){const x=r()*w,l=r();c.strokeStyle=l<.6?hsl(285,18,30,.25):hsl(35,70,92,.35);c.lineWidth=1+l*4;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+(r()-.5)*16,h*.3,x+(r()-.5)*16,h*.6,x,h);c.stroke()}}));
export const tiles=()=>tex(canvas(1024,1024,(c,w,h)=>{const r=rng(9);c.fillStyle="#6a4560";c.fillRect(0,0,w,h);const n=16,tw=w/n,th=h/16;for(let j=-1;j<17;j++)for(let i=-1;i<=n;i++){const x=(i+(j&1)*.5)*tw,y=j*th,rr=rng(((j+16)%16)*97+((i+(j&1)+n)%n)*13+1),v=rr();const L=76+v*20;
    c.fillStyle=hsl(20+rr()*24,22+rr()*26,L);c.beginPath();c.moveTo(x+2,y);c.lineTo(x+tw-2,y);c.lineTo(x+tw-2,y+th*.8);c.quadraticCurveTo(x+tw/2,y+th*1.45,x+2,y+th*.8);c.fill();
    const g=c.createLinearGradient(0,y,0,y+th*1.1);g.addColorStop(0,"rgba(70,25,95,.6)");g.addColorStop(.45,"rgba(70,25,95,0)");g.addColorStop(.85,"rgba(255,245,220,.35)");c.fillStyle=g;c.fill()}}));
export const stone=()=>tex(canvas(1024,1024,(c,w,h)=>{const r=rng(12);c.fillStyle="#8c7f97";c.fillRect(0,0,w,h);for(let j=0;j<12;j++){let x=-(j&1)*50;while(x<w){const q=70+r()*70,L=80+r()*14;c.fillStyle=hsl(20+r()*30,20,L);c.beginPath();c.roundRect(x+3,j*h/12+3,q-6,h/12-6,9);c.fill();c.strokeStyle="rgba(255,248,230,.6)";c.lineWidth=4;c.beginPath();c.moveTo(x+12,j*h/12+7);c.lineTo(x+q-12,j*h/12+7);c.stroke();x+=q}}}));
// брусчатка: [цвет, рельеф]; 1 плитка = 5 м
export const cobble=()=>{const N=2048,A=canvas(N,N,()=>{}),B=canvas(N,N,()=>{}),a=A.getContext("2d"),b=B.getContext("2d"),r=rng(21);a.fillStyle="#5b5570";a.fillRect(0,0,N,N);b.fillStyle="#000";b.fillRect(0,0,N,N);
  const rows=26,th=N/rows;for(let j=0;j<rows;j++){const n=20,tw=N/n;for(let i=0;i<n;i++){const x=(i+(j&1)*.5+.5+(r()-.5)*.14)*tw,y=(j+.5+(r()-.5)*.14)*th,rx=tw*(.44+r()*.06),ry=th*(.41+r()*.07),v=r(),H=v<.42?212+r()*28:28+r()*18,S=8+r()*16,L=62+r()*24,rot=(r()-.5)*.24;
    wrap(N,N,x,y,tw,(x,y)=>{const p=(c,k)=>{c.beginPath();c.save();c.translate(x,y);c.rotate(rot);c.roundRect(-rx*k,-ry*k,rx*2*k,ry*2*k,ry*.75*k);c.restore()};
      p(a,1);a.fillStyle=hsl(H,S,L-13);a.fill();a.save();a.clip();p(a,.86);a.translate(0,-ry*.14);a.fillStyle=hsl(H,S,L);a.fill();a.restore();a.fillStyle="rgba(255,250,235,.28)";a.beginPath();a.ellipse(x-rx*.2,y-ry*.45,rx*.45,ry*.14,rot,0,7);a.fill();
      for(let k=0;k<7;k++){p(b,1-k*.09);b.fillStyle=`rgb(${(k+2)*28},${(k+2)*28},${(k+2)*28})`;b.fill()}})}}
  const B2=canvas(N,N,c=>{c.filter='blur(5px)';for(const i of[-N,0,N])for(const j of[-N,0,N])c.drawImage(B,i,j)});const t=tex(A),u=tex(B2);u.colorSpace=THREE.NoColorSpace;return[t,u]};
