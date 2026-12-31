// Обложки эп.13 v2: чистый 2D-холст, без событий из серии. node cov2.mjs <папка> [номера]
import*as A from'./ep13k.js';import{hand}from'./body.js';import{fontReady}from'./num12.js';const{P,HIP}=A;const PI=Math.PI,W=1920,H=1080,INK='#1c0838';
export const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const hero=(g,role,x,y,s,o,k={})=>{const a=P(role,0,0,{see:0,turn:0,...o,f:{blink:0,...o.f}},{});const[c,q]=mk();q.translate(x,y);if(k.flip)q.scale(-1,1);if(k.rot)q.rotate(k.rot);q.scale(s,s);globalThis.LX=k.lx??.6;a.draw(q,{lw:k.lw??.062});q.resetTransform();
 if(k.sat){q.globalCompositeOperation='saturation';const[z,zz]=mk();zz.filter='saturate(.45)';zz.drawImage(c,0,0);q.globalCompositeOperation='copy';q.drawImage(z,0,0)}
 if(k.tint){q.globalCompositeOperation='source-atop';q.fillStyle=k.tint;q.fillRect(0,0,W,H)}
 if(k.rim){const[d,r]=mk();r.drawImage(c,0,0);r.globalCompositeOperation='source-in';r.fillStyle=k.rim;r.fillRect(0,0,W,H);g.save();g.shadowColor=k.rim;g.shadowBlur=k.rb??50;for(const[X,Y]of[[-7,0],[7,0],[0,-7],[5,-5],[-5,-5]])g.drawImage(d,X,Y);g.restore()}
 g.drawImage(c,0,0);return c};
const tx=(g,s,x,y,z,o={})=>{g.save();g.translate(x,y);g.rotate(o.rot||0);g.font=`${z}px Titan`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if('letterSpacing'in g)g.letterSpacing=(o.ls||0)+'px';
 if(o.glow){g.save();g.shadowColor=o.glow;g.shadowBlur=z*.35;g.fillStyle=o.glow;for(let i=0;i<4;i++)g.fillText(s,0,0);g.restore()}
 const d=o.ex??z*.05;g.lineWidth=z*.17;g.strokeStyle=o.out||'#fff';g.strokeText(s,0,d*.6);g.lineWidth=z*.085;g.strokeStyle=INK;g.strokeText(s,0,0);g.strokeText(s,0,d);g.fillStyle=o.side||'#700';for(let i=d;i>0;i--)g.fillText(s,0,i);
 const q=g.createLinearGradient(0,-z*.4,0,z*.4);o.c.forEach((c,i)=>q.addColorStop(i/(o.c.length-1),c));g.fillStyle=q;g.fillText(s,0,0);if(o.in){g.lineWidth=z*.022;g.strokeStyle=o.in;g.strokeText(s,0,0)}g.restore()};
const F_=(g,x,y,z,rot=-.12)=>tx(g,'F',x,y,z,{rot,c:['#ff7a6a','#f01818','#b80012'],side:'#6a0010'});
const S_=(g,x,y,z,o={})=>tx(g,'SSS',x,y,z,{c:['#fffbe0','#ffe13a','#ff9a00'],side:'#a83a00',glow:'#ff9a1e',...o});
const rad=(g,x,y,L)=>{const q=g.createRadialGradient(x,y,20,x,y,1500);L.forEach(([k,c])=>q.addColorStop(k,c));g.fillStyle=q;g.fillRect(0,0,W,H)};
const rays=(g,x,y,n,c,r=0)=>{g.save();g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*2*PI+r,w=PI/n*.55;g.beginPath();g.moveTo(x,y);g.lineTo(x+2400*Math.cos(a-w),y+2400*Math.sin(a-w));g.lineTo(x+2400*Math.cos(a+w),y+2400*Math.sin(a+w));g.fill()}g.restore()};
const flames=(g,x,y,w,h,n,c,seed=1)=>{const r=i=>{const v=Math.sin(i*127.1+seed*311.7)*43758.5;return v-Math.floor(v)};g.fillStyle=c;for(let i=0;i<n;i++){const u=(i+.5)/n,X=x-w/2+u*w,hh=h*(.35+.65*Math.sin(u*PI))*(.72+.4*r(i)),b=w/n*1.15,l=(r(i+9)-.5)*b*1.5+(u-.5)*b;g.beginPath();g.moveTo(X-b,y);g.bezierCurveTo(X-b*1.25,y-hh*.42,X-b*.1+l*.2,y-hh*.55,X+l,y-hh);g.bezierCurveTo(X+l*.6+b*.25,y-hh*.7,X+b*1.35,y-hh*.42,X+b,y);g.fill()}};
const C={
// тест поз
0:g=>{g.fillStyle='#4aa8ff';g.fillRect(0,0,W,H);['calm','sad','smirk','bored','joy','grit'].forEach((e,i)=>hero(g,'son12',170+i*315,900,130,{emo:e,...[{arms:['chest','chest']},{arms:['down','down']},{L:{fk:[13,-17,0]},R:A.ARM?.nose||'nose'},{arms:['chin','chin']},{L:HIP,R:'point'},{arms:['fist','fist']}][i]}))},
};
// листок с F, приклеенный к голове
const note=(g,x,y,z,rot)=>{g.save();g.translate(x,y);g.rotate(rot);g.shadowColor='rgba(30,0,60,.45)';g.shadowBlur=24;g.shadowOffsetY=12;const h=z/2;g.beginPath();g.moveTo(-h,-h);g.lineTo(h,-h);g.lineTo(h,h*.62);g.lineTo(h*.62,h);g.lineTo(-h,h);g.closePath();const q=g.createLinearGradient(0,-h,0,h);q.addColorStop(0,'#fff36b');q.addColorStop(1,'#ffd21f');g.fillStyle=q;g.fill();g.shadowColor='transparent';g.lineJoin='round';g.lineWidth=z*.05;g.strokeStyle=INK;g.stroke();g.beginPath();g.moveTo(h,h*.62);g.lineTo(h*.6,h*.6);g.lineTo(h*.62,h);g.closePath();g.fillStyle='#e0a400';g.fill();g.lineWidth=z*.035;g.stroke();
 g.font=`${z*.98}px Titan`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=z*.05;g.strokeStyle='#8a0010';g.strokeText('F',0,z*.03);g.fillStyle='#f01020';g.fillText('F',0,z*.03);g.restore()};
const eyes=(g,x,y,s,c='#c04bff')=>{for(const k of[-1,1]){const X=x+k*.35*s,Y=y+.1*s;g.save();g.shadowColor=c;g.shadowBlur=s*.35;for(let i=0;i<3;i++){g.fillStyle=c;g.beginPath();g.ellipse(X,Y,.2*s,.23*s,0,0,PI);g.lineTo(X-.2*s,Y-.03*s);g.lineTo(X+.2*s,Y-.03*s);g.fill()}g.fillStyle='#fff';g.shadowBlur=s*.1;g.beginPath();g.ellipse(X,Y,.12*s,.15*s,0,0,PI);g.fill();g.restore()}};
const sparks=(g,n,c,x0,x1,y0,y1,r=9,seed=3)=>{for(let i=0;i<n;i++){const q=k=>{const v=Math.sin(i*91.7+k*47.3+seed)*9999;return v-Math.floor(v)};g.fillStyle=c[i%c.length];g.beginPath();g.arc(x0+q(1)*(x1-x0),y0+q(2)*(y1-y0),r*(.4+q(3)),0,7);g.fill()}};
const boom=(g,x,y,r,n,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=i/n*PI,R=i%2?r*.62:r*(.9+.2*Math.sin(i*5));g.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))}g.closePath();g.fill()};
Object.assign(C,{
// 1. На лбу F, а под худи SSS
1:g=>{rad(g,960,700,[[0,'#ffe9ff'],[.12,'#d46bff'],[.45,'#6a14e0'],[1,'#22065e']]);rays(g,960,760,18,'rgba(255,190,255,.17)',.1);
 const s=292,x=960,y=1545;hero(g,'son12',x,y,s,{emo:'smirk',shr:.05,L:{to:[-1.32,2.74,.3],hd:[.9,.1,.2],hand:'fist'},R:{to:[1.32,2.74,.3],hd:[-.9,.1,.2],hand:'fist'},
  after:(q,o)=>{}},{rim:'#fff',rb:60});
 // разрез худи: чёрная грудь с горящими буквами
 const Y=v=>y-v*s,X=v=>x+v*s,P_=()=>{g.beginPath();g.moveTo(X(-.3),Y(3.06));g.quadraticCurveTo(x,Y(2.92),X(.3),Y(3.06));g.quadraticCurveTo(X(.62),Y(2.92),X(1.02),Y(2.62));g.quadraticCurveTo(X(.92),Y(2.05),X(.4),Y(1.4));g.lineTo(X(-.4),Y(1.4));g.quadraticCurveTo(X(-.92),Y(2.05),X(-1.02),Y(2.62));g.quadraticCurveTo(X(-.62),Y(2.92),X(-.3),Y(3.06));g.closePath()};
 g.save();P_();g.lineJoin='round';g.lineWidth=58;g.strokeStyle=INK;g.stroke();g.lineWidth=36;g.strokeStyle='#ff8a12';g.stroke();g.lineWidth=14;g.strokeStyle=INK;g.stroke();const q=g.createRadialGradient(x,Y(2.4),10,x,Y(2.4),300);q.addColorStop(0,'#7a22ff');q.addColorStop(.6,'#2a0878');q.addColorStop(1,'#0c0226');g.fillStyle=q;g.fill();g.clip();rays(g,x,Y(2.4),14,'rgba(255,200,90,.3)');g.restore();
 S_(g,x,Y(2.2),246,{ls:-10});
 for(const k of[-1,1]){g.save();g.translate(X(k*1.4),Y(2.74));g.scale(k*s*1.25,s*1.25);hand(g,[0,0],PI+.25,'fist',.05,1,-1);g.restore()}
 note(g,1205,135,270,.2)},
// 2. Тень слабака
2:g=>{const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'#ffb52e');q.addColorStop(1,'#ff7a1a');g.fillStyle=q;g.fillRect(0,0,W,H);rad(g,760,520,[[0,'rgba(255,250,190,1)'],[.45,'rgba(255,214,90,.75)'],[1,'rgba(214,60,20,.35)']]);
 // кирпичи стены намёком
 g.strokeStyle='rgba(170,60,0,.16)';g.lineWidth=6;for(let j=0;j<11;j++){g.beginPath();g.moveTo(0,j*92);g.lineTo(W,j*92);g.stroke();for(let i=0;i<12;i++){g.beginPath();g.moveTo(i*190+(j%2)*95,j*92);g.lineTo(i*190+(j%2)*95,j*92+92);g.stroke()}}
 g.fillStyle='#5a2a86';g.fillRect(0,960,W,120);g.fillStyle='#3a1462';g.fillRect(0,960,W,14);
 const sh=(c,b)=>{g.save();g.filter=b?`blur(${b}px)`:'none';g.fillStyle=c;
  g.beginPath();g.arc(1230,300,190,0,7);g.fill();
  g.beginPath();g.moveTo(950,965);g.bezierCurveTo(950,860,900,750,890,610);g.bezierCurveTo(960,470,1100,430,1230,430);g.bezierCurveTo(1360,430,1500,470,1560,610);g.bezierCurveTo(1560,750,1510,860,1510,965);g.fill();
  g.lineCap=g.lineJoin='round';g.strokeStyle=c;const el=(x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};
  for(const k of[-1,1]){const X=v=>1230+k*v;el(X(260),535,190,130,k*.25);g.lineWidth=170;g.beginPath();g.moveTo(X(280),570);g.lineTo(X(480),590);g.stroke();el(X(395),505,125,98,k*-.1);g.lineWidth=136;g.beginPath();g.moveTo(X(505),585);g.quadraticCurveTo(X(570),430,X(520),240);g.stroke();el(X(545),440,88,130,k*.05);g.beginPath();g.roundRect(X(505)-98,75,196,176,70);g.fill()}
  g.restore()};
 sh('#a02cff',60);sh('#a02cff',34);sh('#c060ff',12);sh('#12031f',0);
 // глаза и ухмылка тени
 for(const k of[-1,1]){g.save();g.translate(1230+k*80,290);g.scale(k,1);g.shadowColor='#d05cff';g.shadowBlur=60;for(let i=0;i<3;i++){g.fillStyle='#f3c4ff';g.beginPath();g.moveTo(-52,18);g.quadraticCurveTo(10,-6,66,-46);g.quadraticCurveTo(62,42,0,46);g.quadraticCurveTo(-36,44,-52,18);g.fill()}g.restore()}
 g.save();g.shadowColor='#d05cff';g.shadowBlur=40;g.strokeStyle='#f3c4ff';g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(1140,388);g.quadraticCurveTo(1230,450,1325,378);g.stroke();g.restore();
 S_(g,1230,735,350,{ls:-10});
 g.fillStyle='rgba(30,0,50,.45)';g.beginPath();g.ellipse(500,1036,400,24,0,0,7);g.fill();
 hero(g,'son12',330,1040,158,{emo:'sad',f:{look:[0,0],wet:0},hy:0},{rim:'#fff',rb:36});F_(g,125,170,270)},
// 3. Качели: один слабак тяжелее всех чемпионов
3:g=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#0a8dff');q.addColorStop(.75,'#8fe0ff');g.fillStyle=q;g.fillRect(0,0,W,H);rays(g,560,900,20,'rgba(255,255,255,.2)',.05);
 g.fillStyle='#fff';for(const[x,y,r]of[[1000,140,60],[1070,120,80],[1150,150,56],[90,420,50],[150,400,70],[230,425,46]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 g.fillStyle='#2f9c2f';g.beginPath();g.ellipse(960,1190,1500,280,0,0,7);g.fill();g.fillStyle='#5fd43c';g.beginPath();g.ellipse(960,1215,1500,280,0,0,7);g.fill();
 const a=[250,985],b=[1790,690],ang=Math.atan2(b[1]-a[1],b[0]-a[0]),at=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],m=at(.5);
 const ch=(r,k,s,o,rot,dy=0)=>{const[X,Y]=at(k);hero(g,r,X,Y+dy,s,{emo:'shock',...o},{rot,rim:'#ffe23a',rb:40});};
 for(const[r,k,sz,o,ro,dy]of[['rex13',.63,92,{arms:['scare','scare']},-.2,8],['val13',.79,90,{arms:['scare','scare']},-.05,6],['may',.95,90,{arms:['scare','scare']},.14,6]]){ch(r,k,sz,{...o,f:{big:1.3}},ro,dy);const[X,Y]=at(k);tx(g,'S',X+Math.sin(ro)*sz*5.9,Y-sz*6.55,160,{rot:ro,c:['#fffbe0','#ffe13a','#ff9a00'],side:'#a83a00',glow:'#ff9a1e'})}
 g.lineJoin='round';g.beginPath();g.moveTo(m[0],m[1]+6);g.lineTo(m[0]-120,1075);g.lineTo(m[0]+120,1075);g.closePath();g.fillStyle='#ff3b30';g.fill();g.lineWidth=16;g.strokeStyle=INK;g.stroke();
 g.save();g.translate(...a);g.rotate(ang);const L=Math.hypot(b[0]-a[0],b[1]-a[1]);g.beginPath();g.roundRect(-190,-8,L+290,56,24);const w=g.createLinearGradient(0,-8,0,48);w.addColorStop(0,'#ffd06a');w.addColorStop(1,'#d8761c');g.fillStyle=w;g.fill();g.stroke();g.restore();
 boom(g,150,1010,240,13,'#fff');boom(g,150,1010,190,13,'#ffd21f');
 hero(g,'son12',330,985,176,{emo:'bored',L:'pocket',R:'pocket',arms:['pocket','pocket']},{rim:'#fff',rb:40});
 F_(g,650,180,320,.1);},
// 4. Половина лица слабак, половина SSS
4:g=>{const X=960,Y=520,s=430,y=Y+4.2*s;
 const half=(k,f)=>{g.save();g.beginPath();if(k<0){g.moveTo(0,0);g.lineTo(1040,0);g.lineTo(880,H);g.lineTo(0,H)}else{g.moveTo(1040,0);g.lineTo(W,0);g.lineTo(W,H);g.lineTo(880,H)}g.clip();f();g.restore()};
 half(-1,()=>{g.fillStyle='#8fb0c8';g.fillRect(0,0,W,H);rad(g,500,400,[[0,'#dcebf5'],[1,'#6f8fac']]);hero(g,'son12',X,y,s,{emo:'sad',f:{browA:[1,1]}},{rim:'#fff',rb:30,sat:1});F_(g,235,330,520,-.14)});
 half(1,()=>{rad(g,1300,560,[[0,'#d02cff'],[.4,'#5a0cd0'],[1,'#12032e']]);flames(g,1450,1110,1150,1080,11,'#9a30ff',2);flames(g,1450,1110,1100,800,11,'#1a0436',5);
  hero(g,'son12',X,y,s,{emo:'smirk',f:{browA:[-.9,-.9],brow:[0,0]}},{rim:'#e88aff',rb:90,tint:'rgba(50,0,130,.5)'});g.fillStyle='#8f7fc0';g.beginPath();g.ellipse(X+.35*s,Y+.1*s,.38*s,.34*s,0,0,7);g.save();g.clip();{const q=g.createRadialGradient(X+.35*s,Y+.1*s,10,X+.35*s,Y+.1*s,.38*s);q.addColorStop(0,'#8d7cbf');q.addColorStop(.8,'#8d7cbf');q.addColorStop(1,'#8d7cbf00');g.fillStyle=q;g.fillRect(0,0,W,H)}g.restore();g.save();g.translate(X+.37*s,Y+.13*s);g.scale(s*.0052,s*.0052);g.shadowColor='#ffae00';g.shadowBlur=90;for(let i=0;i<4;i++){g.fillStyle=i<3?'#ffb300':'#fff6c0';if(i==3){g.scale(.62,.62);g.translate(3,4)}g.beginPath();g.moveTo(-62,14);g.quadraticCurveTo(10,-14,74,-56);g.quadraticCurveTo(76,50,4,58);g.quadraticCurveTo(-44,54,-62,14);g.fill()}g.restore();S_(g,1580,290,300,{ls:-14,rot:.06});sparks(g,40,['#ffd94a','#ff8aff','#fff'],1150,1900,450,1060,10)});
 g.save();g.shadowColor='#fff';g.shadowBlur=40;g.strokeStyle='#fff';g.lineWidth=18;g.beginPath();g.moveTo(1044,-20);g.lineTo(985,360);g.lineTo(1012,420);g.lineTo(900,760);g.moveTo(1044,-20);g.lineTo(876,H+20);g.restore();g.save();g.shadowColor='#fff';g.shadowBlur=30;g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.moveTo(1040,-10);g.lineTo(880,H+10);g.stroke();g.restore()},
});
window.go=async i=>{await fontReady;const[c,g]=mk();C[i](g);return c.toDataURL('image/png')};window.READY=1;
