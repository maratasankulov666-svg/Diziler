// Эпизод 9, первая минута: щенок, ящик, съеденная дверь, канат, стог. Планы привязаны к словам (words_m1.js).
import{puppet,INK,gait}from'./puppet.js';import{K,cl,mix,ss,nz}from'./util.js';import{badge}from'./inserts.js';import{W}from'./words_m1.js';import{TY}from'./world.js';import{bear,bearWalk}from'./bear.js';
export const DUR=61.6;const PI=Math.PI;
const SP={ded:[[11.7,14.3],[34.0,35.6]],boy:[[28.0,30.3],[57.6,58.75]]};
const talk=(t,who)=>{if(!SP[who].some(([a,b])=>t>=a&&t<b))return 0;const w=W.find(q=>t>=q[0]-.02&&t<q[1]+.03);return w?.3+.45*Math.abs(Math.sin((t-w[0])*15+.5)):0};
const blink=(t,a)=>a.reduce((m,b)=>Math.max(m,1-cl(Math.abs(t-b)/.09)),0);
const A=(who,x,z,pose,k={})=>({x,z,u:.31,draw:(g,o)=>puppet(g,who,{look:who=='ded'?0:'boy',...pose},o),...k});
const BOY=(x,z,p,k={})=>A('hero',x,z,p,{u:.26,...k});
const BR=(x,z,p,k={})=>({x,z,u:.6,draw:(g,o)=>bear(g,p,o),...k}),CUB=(x,z,p,k={})=>BR(x,z,{cub:1,tag:0,...p},{u:.2,...k});
const J=(l,ks)=>{const c=(i,lag,d)=>K(l-lag,ks.map(k=>[k[0],k[1][i]??d,...(k[2]?[k[2]]:[])]));return[c(0,0,0),c(1,.05,0),c(2,.1,0),c(3,0,1),c(4,.05,1)]};
const HIP={fk:[47,-97,-8],hand:'fist'},REST={fk:[13,-17,0]},ST=[13,-17,0,1,1],LIFT=[20,45,-15,.88,.72],FING=[25,126,6,.8,.96];
const legs2=q=>({hip:[0,1.72+.05*Math.cos(2*q)]});
const armW=(q,k=1)=>({dir:1,hand:'relax',fk:[3+25*k*Math.cos(q),20+17*k*Math.cos(q-.55),6*Math.cos(q-1.1)]});
const ink=(g,w,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
// провод/поводок/канат: точки в мире [x,y]
const wire=(z,P,w,col,hi,k={})=>{const cx=P[0][0];return{x:cx,z,u:.31,noShadow:1,draw:(g,o)=>{const Q=P.map(q=>[(q[0]-cx)/.31,-q[1]/.31]),p=()=>{g.beginPath();g.moveTo(...Q[0]);if(Q.length==3)g.quadraticCurveTo(...Q[1],...Q[2]);else g.lineTo(...Q[1])};p();ink(g,w+o.lw*2);p();ink(g,w,col);if(hi){p();g.setLineDash([.12,.13]);g.lineCap='butt';ink(g,w*.5,hi);g.setLineDash([]);g.lineCap='round'}},...k}};
// ящик с медведем
const crate=(x,z,s=1,k={})=>({x,z,u:.31*s,draw:(g,o)=>{const lw=o.lw,W2=1.25,H=2.1;const B=(a,b,w,h,c)=>{g.beginPath();g.rect(a,b,w,h);g.fillStyle=c;g.fill();ink(g,lw)};B(-W2,-H,2*W2,H,'#c98b4c');for(let i=1;i<4;i++){g.beginPath();g.moveTo(-W2,-H+i*H/4);g.lineTo(W2,-H+i*H/4);ink(g,lw*.8,'#7a4526')}B(-W2,-H,.3,H,'#e0a767');B(W2-.3,-H,.3,H,'#e0a767');B(-W2,-H,2*W2,.28,'#e8b478');B(-W2,-.28,2*W2,.28,'#d99c5c');for(const[a,b]of[[-W2+.15,-H+.14],[W2-.15,-H+.14],[-W2+.15,-.14],[W2-.15,-.14]]){g.beginPath();g.arc(a,b,.05,0,7);g.fillStyle='#7a4526';g.fill()}
  // листок с медведем
  g.save();g.translate(.02,-H/2);g.rotate(-.05);g.beginPath();g.rect(-.78,-.72,1.56,1.44);g.fillStyle='#fff8e6';g.fill();ink(g,lw*.9);g.beginPath();g.rect(-.68,-.62,1.36,1.24);ink(g,lw*.8,'#d8352c');g.fillStyle='#8a4a1e';for(const q of[-1,1]){g.beginPath();g.arc(q*.3,-.3,.15,0,7);g.fill();ink(g,lw*.7)}g.beginPath();g.ellipse(0,0,.44,.42,0,0,7);g.fill();ink(g,lw*.8);g.beginPath();g.ellipse(0,.14,.24,.18,0,0,7);g.fillStyle='#e8bd84';g.fill();ink(g,lw*.6);g.beginPath();g.ellipse(0,.05,.09,.06,0,0,7);g.fillStyle=INK;g.fill();for(const q of[-1,1]){g.beginPath();g.arc(q*.17,-.1,.05,0,7);g.fill()}g.beginPath();for(const q of[-1,1]){g.moveTo(q*.27,-.24);g.lineTo(q*.09,-.16)}ink(g,lw*.9);for(const q of[-1,1]){g.beginPath();g.moveTo(q*.1-.04,.2);g.lineTo(q*.1,.33);g.lineTo(q*.1+.04,.2);g.closePath();g.fillStyle='#fff';g.fill();ink(g,lw*.5)}g.restore()},...k});
// стог сена
const hay=(x,z,sq=0,k={})=>({x,z,u:.42,draw:(g,o)=>{const lw=o.lw,h=3.2*(1-sq),w=2.9*(1+sq*.5),P=()=>{g.beginPath();g.moveTo(-w,0);const n=22;for(let i=0;i<=n;i++){const a=PI-i/n*PI,e=1+.05*((i*7)%5-2)/2,X=Math.cos(a)*w*(.98),Y=-Math.pow(Math.sin(a),.72)*h*e;const A=a-.06;g.lineTo(X+Math.cos(A)*.16,Y-Math.sin(A)*.2);g.lineTo(Math.cos(a-.09)*w*.95,-Math.pow(Math.max(0,Math.sin(a-.09)),.72)*h*.97)}g.lineTo(w,0);g.closePath()};P();const q=g.createLinearGradient(-1,-h,1.5,0);q.addColorStop(0,'#ffe27a');q.addColorStop(.55,'#efb93c');q.addColorStop(1,'#b97a22');g.fillStyle=q;g.fill();ink(g,lw*1.3);g.save();P();g.clip();for(let i=0;i<90;i++){const a=nz(i*3.1,1)*2.7,b=-(nz(i*1.7,5)*.5+.5)*h,s=nz(i,9)*.9;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+s*.2,b+.22,a+s*.55,b+.42);ink(g,lw*(i%3?.55:.8),i%3?(i%2?'#fff0a8':'#c98a26'):'#8f5a1c')}g.restore()},...k});
const straws=(g,l,x,y,n=16)=>{for(let i=0;i<n;i++){const a=-PI/2+nz(i*2.3,3)*1.5,v=5+3*nz(i,4),X=x+Math.cos(a)*v*l*.8,Y=y+Math.sin(a)*v*l+6*l*l;if(Y>0||l>1.6)continue;g.save();g.translate(X,Y);g.rotate(i+l*7);g.beginPath();g.moveTo(-.2,0);g.lineTo(.2,.04);ink(g,.15);ink(g,.075,i%2?'#ffe27a':'#e0a52e');g.restore()}};
const chips=(g,l,x,y)=>{for(let i=0;i<9;i++){const a=nz(i*3.3,1)*PI,v=3.4+nz(i,2);const q=(l*3.2+i*.111)%1;g.save();g.translate(x+Math.cos(a)*v*q*.8,y-Math.abs(Math.sin(a))*v*q*.8+3*q*q);g.rotate(i+q*8);g.beginPath();g.moveTo(-.16,-.05);g.lineTo(.14,-.09);g.lineTo(.18,.06);g.lineTo(-.1,.09);g.closePath();g.fillStyle=i%2?'#c43f2c':'#e58a4e';g.fill();ink(g,.06);g.restore()}};
const wetDrops=(t,s=1)=>(g,q)=>{for(let i=0;i<5;i++){const c=(t*.8+i*.23)%1,x=[-.9,.8,-.45,1.0,.35][i]*s,y=q.head[1]+[.3,.2,.8,.7,.95][i]*s+c*1.3;g.globalAlpha=1-c*c;g.beginPath();g.moveTo(x,y-.16);g.bezierCurveTo(x+.13,y,x+.08,y+.12,x,y+.12);g.bezierCurveTo(x-.08,y+.12,x-.13,y,x,y-.16);g.closePath();g.fillStyle='#9fd9ff';g.fill();ink(g,q.lw*.7);g.globalAlpha=1}};
const big=(txt,x,y,s,l,col='#fff',rot=0)=>g=>{const k=K(l,[[0,0],[.12,1.25,'out'],[.2,1]]);if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(k*s,k*s);g.font='900 100px "DejaVu Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=30;g.strokeStyle=INK;g.strokeText(txt,0,0);g.fillStyle=col;g.fillText(txt,0,0);g.restore()};
const lines=(l,cx=960,cy=520,r0=560,a=1)=>g=>{const s=Math.floor(l*12);g.globalAlpha=a;for(let i=0;i<46;i++){const an=i/46*PI*2+nz(i*3+s*7,1)*.07,r=r0*(1+.35*Math.abs(nz(i*2+s*3,2))),w=.012+.012*Math.abs(nz(i+s,4));g.beginPath();g.moveTo(cx+Math.cos(an)*r*1.35,cy+Math.sin(an)*r*.8);g.lineTo(cx+Math.cos(an-w)*2200,cy+Math.sin(an-w)*2200);g.lineTo(cx+Math.cos(an+w)*2200,cy+Math.sin(an+w)*2200);g.closePath();g.fillStyle='#fff';g.fill()}g.globalAlpha=1};
const both=(...f)=>g=>f.forEach(q=>q&&q(g));
const DX=-3.25; // дверь дома
const wood=[1,1,1];
const S=[
// 0 дед врёт: крупно, хитрый взгляд
{a:0,b:1.95,f:(l,d,t)=>({mood:['sun'],cam:{p:[K(l,[[0,1.6],[d,1.35]]),1.42,K(l,[[0,5.6],[d,4.5]])],l:[.95,1.32,1.5],fov:25,foc:3.4,blur:13},
 actors:[A('ded',.9,1.5,{t,turn:14,lean:3,f:{yaw:K(l,[[.75,-14],[1.05,16]]),pitch:-3,lid:.42,look:[K(l,[[.75,-.8],[1.0,.6]]),0],brow:[.1,K(l,[[.9,.2],[1.15,.85]])],mouth:'smirk',happy:0,blink:blink(l,[.8,1.7])},L:HIP,R:{fk:J(l,[[.55,ST],[.8,LIFT],[1.05,[16,150,8,.86,1]]]),hand:l>.6?'point':'relax'}})]})},
// 1 кадр обложки: зевает и ведёт гигантского «пса»
{a:1.95,b:3.05,f:(l,d,t)=>{const u=t*2.1,c=PI*u,x=.75-l*.6,bx=2.85-l*.6;return{mood:['sun'],cam:{p:[2.0-l*.55,1.05,9.4],l:[1.95-l*.55,1.2,2.5],fov:26,foc:6.4,blur:10},
 actors:[BR(bx,2.2,{t,yaw:-52,legs:bearWalk(u*.5),f:{yaw:-36,pitch:2+2*Math.sin(c*.5),lid:.3},sw:.12*Math.sin(c*.5)}),wire(2.75,[[x+.3,.78],[mix(x+.3,bx-.9,.5),.62],[bx-.86,1.18]],.11,'#e0202c'),A('teen',x,2.8,{t,turn:-30,hip:[0,1.68+.05*Math.cos(2*c)],feet:gait(-u,1,.3),lean:-2,f:{yaw:-20,pitch:7,blink:.8,lid:.3,mouth:'scream',open:.75,brow:[.8,.8]},L:{to:[-.95,2.75],hand:'open',rot:-10},R:{to:[1.0,2.45],hand:'fist'}})]}}},
// 2 бирка → рёв
{a:3.05,b:4.3,f:(l,d,t)=>{const k=K(l,[[.38,0],[.62,1,'out']]),sh=l>.6?.03*Math.exp(-(l-.6)*2):0;return{mood:['sun'],cam:{p:[1.2+nz(t*22,1)*sh,mix(1.75,2.45,k)+nz(t*22,2)*sh,7.2],l:[1.18+nz(t*20,3)*sh,mix(1.62,2.3,k)+nz(t*20,4)*sh,2],fov:mix(7.5,18.5,k),foc:4.8,blur:15},
 actors:[BR(1.2,2.3,{t,pose:'sit',yaw:6,sw:.1*Math.sin(t*9)*(1-k*.4),f:{yaw:8,pitch:mix(-4,6,k),lid:.3,rage:l>.5?1:0,open:k*(1+.06*Math.sin(t*50))},dn:[0,.0,.25*k]})],insert:l>.55?lines(l,960,470,640,.55):null}}},
// 3 «и ты ничего не знал»
{a:4.3,b:6.9,f:(l,d,t)=>{const h=K(l,[[1.35,0],[1.6,1,'back']]);return{mood:['sun'],cam:{p:[1.0,1.35,K(l,[[0,8.6],[d,7.7]])],l:[1.02,1.62,2.4],fov:30,foc:5.6,blur:12},
 actors:[BR(1.75,2.2,{t,pose:'sit',yaw:-12,f:{yaw:-24,pitch:-8+3*Math.sin(t*9)*(l>1.3),happy:l>.7,smile:1,open:l>1.2?.42:0,lid:.3,tilt:K(l,[[.9,0],[1.3,-9]])},sw:.1*Math.sin(t*6)}),
 A('teen',-.15,2.7,{t,turn:10,f:{yaw:K(l,[[.2,22],[.5,-6]]),lid:.42,mouth:'smirk',brow:[K(l,[[1.0,0],[1.3,.8]]),.5],blink:blink(l,[.4,1.9]),tilt:4*h},L:{fk:J(l,[[1.0,ST],[1.3,[38,92,10,.9,1]],[2.0,[36,88,6,.9,1]]]),hand:l>1.1?'open':'relax'},R:{to:[mix(1.0,1.75,K(l,[[.3,0],[.7,1]])),3.35+.12*Math.sin(t*9)*(l>.6)],hand:'relax',rot:-20}})]}}},
// 4 «тебе шесть»
{a:6.9,b:8.05,f:(l,d,t)=>({mood:['sun'],cam:{p:[K(l,[[0,-.7],[d,-.95]]),1.05,K(l,[[0,7.3],[d,6.6]])],l:[-1.15,1.05,0],fov:29,foc:5.3,blur:10},
 actors:[A('ded',-1.95,1.0,{t,turn:20,f:{yaw:34,pitch:-10,lid:.42,mouth:'smirk',brow:[.1,.5]},R:{to:[-.35,1.95],hand:'relax'},L:{to:[-.6,1.9],hand:'relax'}}),
 BOY(-.35,1.4,{t,turn:-16,hip:[0,1.02+.14*Math.abs(Math.sin(l*9))],f:{yaw:-32,pitch:14,lid:0,big:1.1,happy:0,mouth:'big',open:.35,brow:[.8,.8]},L:{fk:[62,98+8*Math.sin(t*16),6],hand:'open'},R:{fk:[62,98+8*Math.cos(t*16),6],hand:'open'}},{y:.26*.16*Math.abs(Math.sin(l*9))})],insert:g=>{g.save();g.translate(90,10);badge(g,'6 YEARS',l,d+.6);g.restore()},itint:wood})},
// 5 дед достаёт из-за спины
{a:8.05,b:9.95,f:(l,d,t)=>{const k=K(l,[[.95,0],[1.4,1,'back']]);return{mood:['sun'],cam:{p:[-1.55,1.35,K(l,[[0,5.7],[d,4.9]])],l:[-1.75,1.22,1],fov:25,foc:4,blur:13},
 actors:[A('ded',-1.95,1.0,{t,turn:12,lean:3*k,f:{yaw:K(l,[[.2,24],[.5,-20],[.75,-20],[1.0,14]]),pitch:K(l,[[1,0],[1.4,-10]]),lid:.42,look:[K(l,[[.2,.5],[.5,-.8],[.8,-.8],[1,.4]]),0],mouth:'smirk',brow:[.3,K(l,[[1.0,.2],[1.3,.8]])],blink:blink(l,[.95])},L:{to:[mix(-.75,-.5,k),mix(1.9,2.35,k)],hand:'hold'},R:{to:[mix(.75,.55,k),mix(1.9,2.35,k)],hand:'hold'}}),
 ...(k>.02?[CUB(-1.93,1.2,{t,pose:'sit',yaw:14,f:{yaw:10,blink:1,lid:.6,tilt:nz(t*9,1)*10},post:wetDrops(t)},{y:mix(.3,.5,k),u:.165,noShadow:1})]:[])]}}},
// 6 мокрый и пушистый — в руки
{a:9.95,b:11.7,f:(l,d,t)=>{const k=K(l,[[0,0],[.5,1,'io']]),b=.03*Math.sin(l*20)*Math.exp(-Math.max(0,l-.5)*5)*(l>.5),q=l>1.1?nz(t*30,2)*9*Math.max(0,1-(l-1.1)*1.8):0;return{mood:['sun'],cam:{p:[-.55,.98,K(l,[[0,4.9],[d,4.3]])],l:[-.6,.68,1.3],fov:23,foc:3.1,blur:14},
 actors:[A('ded',-1.75,.9,{t,turn:28,lean:14,f:{yaw:44,pitch:-20,lid:.42,mouth:'smirk'},R:{to:[mix(2.4,1.3,k),mix(1.9,2.1,k)],hand:'open'},L:{to:[mix(1.6,.4,k),1.9],hand:'open'}}),
 BOY(-.55,1.35,{t,hip:[0,1.02-.12*k+b*3],f:{yaw:-4,pitch:-18*k,lid:0,big:1.15,open:.4,brow:[.8,.8]},L:{to:[-.62,1.25],hand:'hold'},R:{to:[.62,1.25],hand:'hold'}}),
 CUB(mix(-1.1,-.55,k),1.55,{t,pose:'sit',yaw:mix(40,4,k),f:{yaw:q*2+4,tilt:q*2,lid:0,big:1.15,blink:l<.75||q?1:0},post:wetDrops(l>1.1?t*2.4:t,l>1.1?1.35:1)},{y:mix(.5,.13+b,k),u:.15,noShadow:1})]}}},
// 7 «С днём рождения!»
{a:11.7,b:13.35,f:(l,d,t)=>({mood:['sun'],cam:{p:[-1.75,1.5,K(l,[[0,4.35],[d,4.0]])],l:[-1.85,1.42,1],fov:23,foc:3,blur:15},
 actors:[A('ded',-1.95,1.0,{t,turn:16,lean:4+2*Math.sin(l*8)*(l<1),f:{yaw:20+nz(t,1)*6,pitch:-8,tilt:4*Math.sin(l*7),happy:l<1.1,lid:.42,open:talk(t,'ded'),brow:[.6,.7]},L:{fk:J(l,[[0,ST],[.2,[58,96,6,.9,1]],[1.1,[54,90,0,.9,1]],[1.4,ST]]),hand:l<1.2?'open':'relax'},R:{fk:J(l,[[0,ST],[.2,[58,96,6,.9,1]],[1.1,[54,90,0,.9,1]],[1.4,[24,120,6,.85,.95]]]),hand:'open'}})]})},
// 8 «Это... щенок»
{a:13.35,b:14.8,f:(l,d,t)=>({mood:['sun'],cam:{p:[-.5,.66,K(l,[[0,3.2],[d,2.8]])],l:[-.54,.62,1.5],fov:22,foc:1.45,blur:18},
 actors:[BOY(-.55,1.3,{t,f:{yaw:6,pitch:-14,lid:0,big:1.15,mouth:'big',open:.3,brow:[.8,.8],happy:l>.8},L:{to:[-.62,1.25],hand:'hold'},R:{to:[.62,1.25],hand:'hold'}}),
 CUB(-.55,1.55,{t,pose:'sit',yaw:4,f:{yaw:K(l,[[.2,-12],[.45,6]]),tilt:K(l,[[.5,0],[.8,14,'back']]),lid:0,big:1.2,blink:blink(l,[.3,1.2]),smile:1,brow:[.3,.3]},post:wetDrops(t)},{y:.13,u:.15,noShadow:1})]})},
// 9 за спиной толкает ящик ногой
{a:14.8,b:18.45,f:(l,d,t)=>{const push=[1.35,1.95,2.55],s=push.reduce((m,p)=>m+K(l,[[p,0],[p+.22,.34,'out']]),0),kk=push.reduce((m,p)=>Math.max(m,K(l,[[p-.2,0],[p,1],[p+.3,0]])),0);return{mood:['sun'],cam:{p:[K(l,[[0,-1.6],[1.2,-2.25],[d,-2.7]]),.78,K(l,[[0,6.4],[1.2,5.9]])],l:[K(l,[[0,-1.75],[1.2,-2.35],[d,-2.85]]),.82,.6],fov:29,foc:5,blur:10},
 actors:[crate(-2.75-s,.35,.78),A('ded',-1.95,.75,{t,turn:12,lean:3+4*kk,feet:[[-.42-.85*kk,.34*kk,-1,1,0],[.42,0,1]],f:{yaw:K(l,[[.9,18],[1.2,8]]),pitch:-2,lid:.42,mouth:'smile',happy:l>.4&&l<1.15,look:[K(l,[[1.1,.4],[1.3,-.9],[2.9,-.9],[3.1,.6]]),K(l,[[1.1,0],[1.3,.5],[2.9,.5],[3.1,0]])],brow:[.5+.3*kk,.6+.2*kk],blink:blink(l,[1.2,3.05]),drops:l>1.6?[[40,30-7*(l-1.6),1.2]]:[]},L:HIP,R:{fk:[13+4*kk,-17,0]}})]}}},
// 10 картинка с медведем
{a:18.45,b:20.45,f:(l,d,t)=>{const k=K(l,[[.75,0],[1.0,1,'out']]);return{mood:['sun'],cam:{p:[-3.05,.62,4.2],l:[-3.05,mix(.42,.46,k),.6],fov:mix(25,13.5,k),foc:3.6,blur:13},actors:[crate(-3.05+.02*Math.sin(t*40)*Math.exp(-l*7),.6,1.25)],insert:k>.5?both(lines(l,960,520,700,.5),big('!',1560,330,2.4,l-1.0,'#ffd23c',.15)):null,itint:wood}}},
// 11 ты смотришь на щенка
{a:20.45,b:23.0,f:(l,d,t)=>({mood:['sun'],cam:{p:[K(l,[[0,.35],[d,.1]]),.82,4.35],l:[-.32,.74,1.4],fov:23,foc:2.9,blur:14},
 actors:[BOY(-.62,1.35,{t,turn:20,f:{yaw:36,pitch:-10,happy:l>.9,lid:.05,big:1.1,mouth:'big',brow:[.7,.7],tilt:4*Math.sin(t*3)},L:{to:[.3,1.2],hand:'hold'},R:{to:[1.15,1.3],hand:'hold'}}),
 CUB(-.08,1.5,{t,pose:'sit',yaw:-22,f:{yaw:K(l,[[1.7,-40],[2.1,30]]),lid:0,big:1.12,blink:blink(l,[.7,1.8]),smile:1},post:wetDrops(t*.8)},{y:.2,u:.17,noShadow:1})]})},
// 12 щенок смотрит на дверь
{a:23.0,b:24.1,f:(l,d,t)=>({mood:['sun'],cam:{p:[-.1,.74,K(l,[[0,2.95],[d,2.55]])],l:[-.12,.7,1.5],fov:21,foc:1.35,blur:18},
 actors:[CUB(-.12,1.5,{t,pose:'sit',yaw:-10,f:{yaw:-30,pitch:6,lid:K(l,[[.35,0],[.7,.42]]),big:1.15,look:[-.8,-.3],brow:[K(l,[[.4,.2],[.7,.8]]),-.2]}},{y:.24,noShadow:1})]})},
// 13 дверь
{a:24.1,b:25.15,f:(l,d,t)=>({mood:['sun'],cam:{p:[mix(-2.2,-2.7,l/d),1.35,K(l,[[0,5.2],[d,2.7,'in']])],l:[DX,1.45,-1.8],fov:27,foc:6.2,blur:5},sc:[-2,0,-1],actors:[],insert:l>.55?lines(l,960,540,760,.45):null,itint:wood})},
// 14 СЪЕДАЕТ ДВЕРЬ: камера стоит
{a:25.15,b:28.0,f:(l,d,t)=>{const st=l<.62?0:l<1.0?1:l<1.38?2:l<1.72?3:4,x=K(l,[[0,-1.4],[.5,DX+.12,'lin'],[1.0,DX-.1],[1.7,DX],[2.0,DX]]),y=.43,ch=l>.5&&l<2.35,hop=l<.5?.12*Math.abs(Math.sin(l*19)):K(l,[[.95,0],[1.1,.35],[1.3,.3],[1.42,.55],[1.7,.5],[1.85,0,'in']]);return{mood:['sun'],door:st,sc:[-2,0,-1],cam:{p:[-2.75,1.35,5.6],l:[-2.95,1.18,-1.5],fov:28.5,foc:6.8,blur:4},
 actors:[CUB(x,-1.3,{t,pose:l<.5?'stand':'sit',yaw:l<.5?-80:K(l,[[1.8,165],[2.05,10]]),legs:l<.5?bearWalk(l*9):undefined,f:{yaw:l<.5?-70:K(l,[[1.8,165],[2.05,14]]),open:ch&&l<1.8?.5+.5*Math.sin(l*34):l>1.95&&l<2.4?.12+.12*Math.sin(l*26):0,lid:K(l,[[2.0,0],[2.2,.35]]),big:1.1,happy:l>2.45},post:ch&&l<1.8?(g,q)=>chips(g,l,0,q.head[1]+.2):undefined},{y:y+hop,u:.24}),
 A('ded',-1.42,.2,{t,f:{yaw:-40,pitch:-4,lid:K(l,[[.6,.42],[.75,0]]),big:1.1,open:l>.7&&l<2?.5:0,mouth:'flat',brow:[.8,.8],look:[-.6,0]},turn:-15}),BOY(-4.5,.45,{t,turn:20,f:{yaw:46,pitch:4,lid:0,big:1.15,open:l>.6&&l<2.1?.6:0,brow:[.8,.8],happy:l>2.1,mouth:l>.6&&l<2.1?'scream':'big'},...(l>2.0?{L:{fk:[60,96+10*Math.sin(t*20),0],hand:'open'},R:{fk:[60,96+10*Math.sin(t*20),0],hand:'open'}}:{})})]}}},
// 15 «Какой он породы?»
{a:28.0,b:31.0,f:(l,d,t)=>({mood:['sun'],door:4,sc:[-2,0,-1],cam:{p:[K(l,[[0,-2.1],[d,-2.35]]),1.0,K(l,[[0,5.3],[d,4.8]])],l:[-2.72,.83,.8],fov:26,foc:4.3,blur:11},
 actors:[BOY(-2.95,.95,{t,turn:14,f:{yaw:K(l,[[.6,12],[.9,34]]),pitch:K(l,[[.6,-6],[.9,18]]),lid:.1,big:1.12,open:talk(t,'boy'),mouth:'smile',brow:[.6,.8],tilt:nz(t,2)*4,blink:blink(l,[.7,2.4])},R:{fk:J(l,[[.6,ST],[.85,LIFT],[1.1,[30,60,-10,.9,1]],[2.2,[28,56,-6,.9,1]]]),hand:l>.7?'point':'relax'}}),
 CUB(-2.15,1.15,{t,pose:'sit',yaw:-8,f:{yaw:K(l,[[1.2,-20],[1.6,14]]),open:l<2.2?.1+.1*Math.sin(t*22):0,lid:.12,big:1.08,happy:l>2.3},post:(g,q)=>{if(l<2.2)chips(g,l*.4,0,q.head[1]+1.1)}},{u:.22})]})},
// 16 дед думает слишком долго
{a:31.0,b:34.0,f:(l,d,t)=>({mood:['sun'],door:4,cam:{p:[-1.35,1.5,K(l,[[0,4.9],[d,3.25]])],l:[-1.5,1.44,.9],fov:24,foc:3,blur:15},
 actors:[A('ded',-1.55,.9,{t,turn:8,f:{yaw:K(l,[[.5,-22],[.8,-8],[1.7,-8],[2.0,10]]),pitch:K(l,[[.5,-14],[.8,5]]),lid:K(l,[[0,.42],[.6,.2]]),look:[K(l,[[.7,-.4],[.9,-.9],[1.6,-.9],[1.8,.9],[2.5,.9],[2.65,0]]),-.4],brow:[K(l,[[.9,.2],[1.2,.9]]),.4],mouth:'flat',blink:blink(l,[.6,1.7,2.55,2.75]),drops:l>.9?[[38,32-9*(l-.9),1.2]].concat(l>1.9?[[-40,30-10*(l-1.9),1]]:[]):[]},L:HIP,R:{fk:J(l,[[.4,ST],[.65,LIFT],[.95,[18,146+3*Math.sin(t*9),10,.86,1]]]),hand:l>.5?'pinch':'relax'}})]})},
// 17 «Э-э... Бурой!»
{a:34.0,b:35.85,f:(l,d,t)=>{const w=K(l,[[.75,0],[.9,1,'back']]);return{mood:['sun'],door:4,cam:{p:[-1.4,1.42,K(l,[[0,4.5],[.8,4.4],[1.0,3.95,'out']])],l:[-1.5,1.4,.9],fov:25,foc:3.4,blur:14},
 actors:[A('ded',-1.55,.9,{t,turn:14,lean:3*w,f:{yaw:mix(-6,16,w),pitch:mix(4,-6,w),lid:.1,big:1+.1*w,happy:l>1.35,open:talk(t,'ded'),brow:[mix(.3,.9,w),mix(.3,.9,w)],drops:[[38,20-6*l,1.2]]},L:HIP,R:{fk:J(l,[[.6,[18,146,10,.86,1]],[.72,LIFT],[.92,[28,136,16,.8,.96]],[1.1,FING]]),hand:l>.7?'point':'pinch'}})]}}},
// 18 ошейник «DOG»: щёлк
{a:35.85,b:37.65,f:(l,d,t)=>{const on=l>1.0,b=on?.12*Math.sin((l-1.0)*22)*Math.exp(-(l-1.0)*4):0;return{mood:['sun'],door:4,cam:{p:[-2.0,.6,K(l,[[0,3.6],[d,3.15]])],l:[-2.05,.5,1.2],fov:22,foc:2.1,blur:16},
 actors:[CUB(-2.05,1.2,{t,pose:'sit',tag:on?'DOG':0,sw:b*3,yaw:4,f:{yaw:K(l,[[.9,-8],[1.1,6]]),tilt:b*90+K(l,[[1.3,0],[1.5,10]]),lid:0,big:1.18,blink:blink(l,[.5,1.02]),happy:l>1.35,smile:1,open:l>1.3?.35:0}},{u:.22}),
 ...(on?[]:[{x:-2.05,z:1.4,u:.22,noShadow:1,y:K(l,[[.25,.75],[.95,.0,'in']]),draw:(g,o)=>{for(const s of[-1,1]){g.beginPath();g.arc(s*.0,-2.55,1.0,s>0?-.2:PI-1.2,s>0?1.2:PI+.2);ink(g,.2+o.lw*2);ink(g,.2,'#e0202c')}for(const s of[-1,1]){g.beginPath();g.ellipse(s*1.12,-2.5,.36,.42,s*.4,0,7);g.fillStyle='#f7f0fb';g.fill();ink(g,o.lw*1.3);for(const j of[-.18,.02,.2]){g.beginPath();g.moveTo(s*.95,-2.5+j);g.lineTo(s*1.2,-2.46+j);ink(g,o.lw*.8)}}}}])],insert:on&&l<1.6?big('CLICK!',1480,300,1.1,l-1.0,'#ffd23c',.1):null,itint:wood}}},
// 19 город через десять лет: пустая улица
{a:37.65,b:40.35,f:(l,d,t)=>({mood:['rain'],rain:.8,town:1,sc:[0,TY,-6],flash:.5*Math.max(0,1-Math.abs(l-.5)/.1)+.35*Math.max(0,1-Math.abs(l-.72)/.07),cam:{p:[K(l,[[0,.9],[d,.35]]),TY+K(l,[[0,3.6],[d,1.5]]),K(l,[[0,9.5],[d,4.2]])],l:[0,TY+2.1,-12],fov:38,foc:14,blur:2},actors:[]})},
// 20 запертые двери: глаза в окне
{a:40.35,b:42.6,f:(l,d,t)=>{const X=-4.39,Zw=-3.3-4.0*.22+.0;const f=(dx,look,yy,i)=>({x:X+.13,z:-3.3-.92+dx,u:.27,y:TY+.52,noShadow:1,draw:(g,o)=>{g.save();g.beginPath();g.rect(-1.62-dx/.27,-5.0,3.24,3.7);g.clip();g.translate(0,yy);puppet(g,'hero',{t:t+i*3,look,f:{yaw:[10,-14][i]+8*Math.sin(t*2+i),lid:0,big:1.25,open:.35+.1*Math.sin(t*20),brow:[.9,.9],browA:[.9,.9],look:[.4*Math.sin(t*3),0],drops:[[-40,30-(t*20+i*9)%26,1],[34,26-(t*22+9)%26,1]]},L:{to:[-.7,2.35],hand:'fist'},R:{to:[.7,2.35],hand:'fist'}},o);g.restore()}});
 return{mood:['rain'],rain:.7,town:1,sc:[0,TY,-3],flash:.4*Math.max(0,1-Math.abs(l-1.5)/.09),cam:{p:[K(l,[[0,.6],[d,.0]]),TY+1.65,-4.2],l:[X,TY+1.38,-4.1],fov:24,foc:4.6,blur:8},actors:[f(-.2,'fox',.05,0),f(.24,'coon',.15,1)]}}},
// 21 щенок → гигант
{a:42.6,b:44.05,f:(l,d,t)=>({mood:['sun'],cam:{p:[1.1,.55,K(l,[[0,4.4],[d,3.7]])],l:[1.1,.5,1.5],fov:23,foc:2.4,blur:15},actors:[CUB(1.1,1.5,{t,pose:'sit',tag:'DOG',yaw:0,f:{yaw:0,lid:0,big:1.2,tilt:8*Math.sin(l*3),blink:blink(l,[.6]),smile:1}},{u:.22})]})},
{a:44.05,b:46.35,f:(l,d,t)=>{const sh=.03*Math.exp(-l*2.5),r=K(l,[[.25,0],[.55,1,'out'],[1.7,1],[2.0,.3]]);return{mood:['rain'],rain:.9,town:1,sc:[0,TY,0],flash:.9*Math.exp(-l*7)+.5*Math.max(0,1-Math.abs(l-.6)/.09),cam:{p:[nz(t*22,1)*sh,TY+.75,K(l,[[0,6.6],[d,7.6]])],l:[0,TY+1.75,0],fov:31,foc:6.6,blur:5},
 actors:[BR(.45,-.3,{t,pose:'stand',yaw:-4,f:{yaw:-6,pitch:6*r,rage:1,open:r*(.95+.05*Math.sin(t*45))}},{y:TY,u:.68}),A('teen',-1.35,.7,{t,turn:14,f:{yaw:14,lid:.5,brow:[-.1,-.1],browA:[-.55,-.55],mouth:'flat'},L:{fk:[16,-22,0],hand:'fist'},R:{to:[1.0,2.0],hand:'fist'}},{y:TY}),wire(.65,[[-1.0,TY+.62],[-.6,TY+.55],[-.15,TY+1.0]],.11,'#e0202c')]}}},
// 22 нужна новая дверь
{a:46.35,b:49.0,f:(l,d,t)=>{const sp=K(l,[[1.55,0],[1.95,1,'lin']]);return{mood:['sun'],door:4,sc:[-2,0,-1],cam:{p:[-2.4,1.2,K(l,[[0,6.3],[d,6.8]])],l:[-2.75,1.12,-1],fov:28,foc:6,blur:7},
 actors:[A('ded',-1.75,.7,{t,turn:-10,f:{yaw:K(l,[[.9,-32],[1.2,-4]]),lid:.5,mouth:'flat',brow:[.1,.7],blink:blink(l,[1.0,2.0])},L:HIP,R:HIP}),BOY(-4.35,.8,{t,turn:10,f:{yaw:K(l,[[.9,34],[1.2,14]]),lid:.42,mouth:'flat',brow:[0,.6],blink:blink(l,[1.1])}}),
 CUB(DX,.95,{t,pose:'sit',tag:'DOG',yaw:6,f:{yaw:10,lid:.35,big:1.05,open:l>1.4&&l<1.75?.5:0,happy:l>1.9,smile:1}},{u:.23}),
 {x:DX+.1+.55*sp,z:1.1,u:.31,y:Math.max(0,.62+.9*sp-1.6*sp*sp),noShadow:1,draw:(g,o)=>{if(sp<=0)return;g.beginPath();g.arc(0,-.16,.17,0,7);g.fillStyle='#f0c04a';g.fill();ink(g,o.lw);g.beginPath();g.arc(-.05,-.22,.05,0,7);g.fillStyle='#fff6c8';g.fill()}}],insert:l>1.98?big('*ding*',1080,870,.5,l-1.98,'#ffd23c',-.06):null,itint:wood}}},
// 23 каждое утро до завтрака
{a:49.0,b:52.95,f:(l,d,t)=>{const h=Math.abs(Math.sin(l*7.5)),st=K(l,[[2.2,0],[2.5,1],[3.3,1],[3.6,0]]);return{mood:['sun'],cam:{p:[K(l,[[0,.6],[d,1.0]]),1.0,K(l,[[0,8.4],[d,7.4]])],l:[1.0,.82,2.4],fov:25,foc:5.4,blur:12},
 actors:[BOY(.35,2.6,{t,turn:14,hip:[0,1.02],f:{yaw:26,lid:.42,happy:l<1.9,mouth:'smile',open:st*.8,brow:[.3,.6],pitch:8*st},L:{fk:[mix(13,70,st),mix(-17,96,st),0],hand:st>.5?'fist':'relax'},R:st>.05?{fk:[mix(13,70,st),mix(-17,96,st),0],hand:'fist'}:{to:[.95,1.35],hand:'fist',post:(g,p,a,lw)=>{for(const r of[.34,.24]){g.beginPath();g.ellipse(p[0]+.1,p[1]+.3,r,r*1.25,.2,0,7);ink(g,.13+lw*2);ink(g,.13,'#e2c08a')}}}},{y:.03*h*(l<1.9)}),
 CUB(1.75,2.6,{t,tag:'DOG',pose:'stand',yaw:-42,f:{yaw:-34,lid:0,big:1.12,open:.28,happy:l>1.0&&l<2.1,smile:1,tilt:8*Math.sin(l*4)},sw:.3*Math.sin(l*15)},{u:.23,y:.13*h*(l<2.2)})]}}},
// 24 ты берёшь конец
{a:52.95,b:55.65,f:(l,d,t)=>{const k=K(l,[[1.55,0],[1.8,1,'back']]);return{mood:['sun'],cam:{p:[.35,.95,K(l,[[0,6.0],[d,5.2]])],l:[.45,.72,2.5],fov:22,foc:3.2,blur:14},
 actors:[BOY(.2,2.5,{t,turn:18,lean:-4*k,feet:[[-.55-.2*k,0,-1],[.55+.2*k,0,1]],hip:[0,1.02-.12*k],f:{yaw:28,lid:mix(.3,.45,k),brow:[mix(.3,-.05,k),mix(.6,-.05,k)],browA:[-.5*k,-.5*k],mouth:'smirk',blink:blink(l,[.8,1.9])},L:{to:[mix(.3,.75,k),mix(1.0,1.45,k)],hand:'fist'},R:{to:[mix(.9,1.25,k),mix(1.0,1.5,k)],hand:'fist'}}),
 wire(2.62,[[.2+.26*mix(.5,.85,k),mix(.3,.39,k)],[1.1,.1+.05*k],[2.0,.05]],.15,'#d9b277','#f4dcaa')]}}},
// 25 Бисквит берёт другой
{a:55.65,b:56.95,f:(l,d,t)=>{const c=l>.42,e=c?.05*Math.sin((l-.42)*30)*Math.exp(-(l-.42)*5):0;return{mood:['sun'],cam:{p:[1.6,.62,K(l,[[0,4.6],[d,4.2]])],l:[1.62,.45,2.5],fov:21,foc:2.4,blur:16},
 actors:[CUB(2.05,2.5,{t,tag:'DOG',yaw:-50,f:{yaw:-40,pitch:c?2:-10,open:c?0:.7,lid:K(l,[[.45,.05],[.7,.4]]),big:1.1,browA:c?[-.4,-.4]:[0,0],brow:[0,0],tilt:e*200}},{u:.23}),wire(2.75,[[.6,.4],[1.1,.30+e],[c?1.835:1.74,c?.325+e:.2]],.15,'#d9b277','#f4dcaa')]}}},
// 26 «Давай!»
{a:56.95,b:57.82,f:(l,d,t)=>({mood:['sun'],cam:{p:[1.1,.85,K(l,[[0,8.0],[d,7.2]])],l:[1.1,.72,2.5],fov:22,foc:5.2,blur:12},
 actors:[BOY(.2,2.5,{t,turn:20,lean:-7,feet:[[-.8,0,-1],[.75,0,1]],hip:[0,.9],f:{yaw:30,lid:.35,open:talk(t,'boy'),brow:[-.05,-.05],browA:[-.5,-.5]},L:{to:[.75,1.4],hand:'fist'},R:{to:[1.25,1.45],hand:'fist'}}),wire(2.6,[[.42,.37],[1.1,.34],[1.63,.335]],.15,'#d9b277','#f4dcaa'),
 CUB(2.0,2.5,{t,tag:'DOG',yaw:-72,f:{yaw:-58,lid:.42,big:1.05}},{u:.23})]})},
// 27 полёт
{a:57.82,b:58.78,f:(l,d,t)=>{const k=l/d,x=mix(.6,8.4,k),y=.4+4.6*k*(1-k)*1.55+.6*k,a=k*8.2;return{mood:['sun'],cam:{p:[mix(1.2,6.2,k),1.35,9.6],l:[mix(1.0,7.3,k),mix(.95,2.0,Math.sin(k*PI)),2.4],fov:32,foc:7,blur:5},
 actors:[{x,z:2.5,y:y-.55,u:.27,draw:(g,o)=>{g.save();g.translate(0,-2.1);g.rotate(a);g.translate(0,2.1);puppet(g,'hero',{t,look:'boy',feet:[[-1.0,.35,-1],[1.0,.5,1]],f:{yaw:4,lid:0,big:1.25,mouth:'scream',open:.9+.1*Math.sin(t*40),brow:[.9,.9],browA:[.6,.6]},L:{fk:[95+20*Math.sin(t*30),30,0],hand:'open'},R:{fk:[95-20*Math.sin(t*30),30,0],hand:'open'}},o);g.restore()}},
 CUB(2.0,2.5,{t,tag:'DOG',yaw:40,f:{yaw:55,pitch:14*Math.sin(k*PI),lid:0,big:1.1}},{u:.23})],insert:lines(l,960,520,620,.7),itint:wood}}},
// 28 стог
{a:58.78,b:61.7,f:(l,d,t)=>{const im=Math.exp(-l*7),sh=.05*Math.exp(-l*6),kick=l<1.35,pop=K(l,[[1.45,0],[1.65,1,'back']]);return{mood:['sun'],cam:{p:[8.9+nz(t*25,1)*sh,1.15+nz(t*25,2)*sh,K(l,[[0,9.8],[d,8.9]])],l:[8.8,.98,2.5],fov:25,foc:6.6,blur:11},
 actors:[...(kick?[{x:8.75,z:2.35,y:.5,u:.3,noShadow:1,draw:(g,o)=>{g.save();g.translate(0,-2.6);g.rotate(PI+.12*Math.sin(t*5));g.translate(0,2.6);const w=Math.sin(t*(l<.5?24:11))*.35;puppet(g,'hero',{t,look:'boy',feet:[[-.6+w*.5,.1,-1],[.6+w*.5,.1+.2*Math.max(0,w),1]],f:{yaw:0},L:{fk:[150,10,0]},R:{fk:[150,10,0]}},o);g.restore()}}]:[]),
 hay(8.75,2.5,.12*im*Math.cos(l*24)),...(kick?[]:[{x:8.75,z:2.35,y:mix(.0,.92,pop),u:.27,noShadow:1,draw:(g,o)=>{g.save();g.beginPath();g.rect(-4,-9,8,9-2.0);g.clip();puppet(g,'hero',{t,look:'boy',f:{yaw:K(l,[[1.9,-30],[2.2,-34]]),pitch:2,lid:K(l,[[1.8,0],[2.2,.42]]),big:1.1,mouth:'flat',brow:[.2,.7],blink:blink(l,[1.75,1.9])},L:{fk:[20,10,0]},R:{fk:[20,10,0]}},o);for(let i=0;i<7;i++){const a=-2.6+i*.36;g.save();g.translate(Math.cos(a)*.93,-3.15+Math.sin(a)*.93);g.rotate(a+nz(i*4,1)*.9);g.beginPath();g.moveTo(-.1,0);g.lineTo(.42,.03);ink(g,.14);ink(g,.07,'#ffe27a');g.restore()}g.restore()}},]),
 {x:8.75,z:3.0,u:.4,noShadow:1,draw:g=>{straws(g,l,0,-2.8,18);if(l>1.45)straws(g,l-1.45,-.4,-2.6,10)}}],insert:l<.5?big('POOF!',1330,250,1.25,l,'#fff',.08):null,itint:wood}}}];
export const shotAt=t=>{t=Math.min(t,DUR-1e-3);const s=S.find(q=>t<q.b);return{t0:s.a,...s.f(t-s.a,s.b-s.a,t)}};
