// УСЫ ИЗ ОБУВНОЙ ЩЁТКИ (шортс Гоши №2). f.br — размер (0 нет), f.brT — отклеился правый край 0…1, f.brY — выше/ниже, f.brD — сполз вниз
import{raw}from'./kids.js';import{nz}from'./util.js';
const I='#2c0865';
export const brushD=(g,w,k=1)=>{const n=17,top=[],bot=[];for(let i=0;i<=n;i++){const u=i/n*2-1,x=u*.62;top.push([x,-.12-.05*(1-u*u)]);bot.push([u*(.74+.02*(i%2)),.17+.05*(i%2?1:-.4)+.06*(1-u*u)-.03*Math.abs(u)])}
 const p=()=>{g.beginPath();top.forEach((q,i)=>g[i?'lineTo':'moveTo'](...q));for(const q of[...bot].reverse())g.lineTo(...q);g.closePath()};p();g.fillStyle='#2a2036';g.fill();g.lineJoin='round';g.lineWidth=w;g.strokeStyle=I;g.stroke();
 g.save();p();g.clip();g.lineCap='round';for(let i=0;i<26;i++){const u=i/25*2-1;g.beginPath();g.moveTo(u*.6,-.1);g.lineTo(u*.74+.02*nz(i,2),.24);g.lineWidth=i%3?.018:.03;g.strokeStyle=i%3==0?'#7a6a92':'#120a24';g.stroke()}g.restore();
 // деревянная колодка сверху
 g.beginPath();g.moveTo(-.66,-.1);g.quadraticCurveTo(0,-.2,.66,-.1);g.lineTo(.62,-.22);g.quadraticCurveTo(0,-.36,-.62,-.22);g.closePath();g.fillStyle='#e08a3a';g.fill();g.lineWidth=w;g.stroke();g.beginPath();g.moveTo(-.5,-.2);g.quadraticCurveTo(0,-.3,.5,-.2);g.lineWidth=.03;g.strokeStyle='#ffd08a';g.stroke()};
export const brushM=(g,f,lw)=>{const W=raw(f),y=-22+(f.brY||0),c=W(0,y,1.04);if(c[2]<.05)return;const a=W(-34,y,1.04),b=W(34,y,1.04),sx=Math.max(.35,Math.min(1,(b[0]-a[0])/1.05)),T=f.brT||0,o=(f.open||0)*.06;g.save();g.translate(c[0],c[1]+(f.brD||0)-o);g.scale(sx*f.br,f.br);if(T){g.translate(-.6,0);g.rotate(T*1.15);g.translate(.6,0)}else g.rotate(.05*Math.sin((f.open||0)*9));brushD(g,lw);g.restore()};

// ОЧКИ НА ВОЛОСАХ (шортс Гоши №3, мама): f.gl — размер
export const glassM=(g,f,lw)=>{const W=raw(f),c=W(0,58,1.22);if(c[2]<-.1)return;const a=W(-24,56,1.2),b=W(24,56,1.2);g.save();g.lineCap='round';g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(c[0],c[1]-.12,b[0],b[1]);g.lineWidth=.07+lw;g.strokeStyle=I;g.stroke();for(const q of[a,b]){const w=.27*f.gl*Math.max(.45,Math.min(1,Math.abs(b[0]-a[0])/.72));g.beginPath();g.ellipse(q[0],q[1],w,.22*f.gl,0,0,7);g.fillStyle='rgba(190,232,255,.88)';g.fill();g.lineWidth=.075+lw;g.strokeStyle=I;g.stroke();g.lineWidth=.07;g.strokeStyle='#e8323e';g.stroke();g.beginPath();g.moveTo(q[0]-w*.45,q[1]+.05);g.lineTo(q[0]-w*.05,q[1]-.11);g.lineWidth=.045;g.strokeStyle='#fff';g.stroke()}g.restore()};
