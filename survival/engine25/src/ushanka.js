// УШАНКА ГОШИ (25.12), подробная. f.ears = число или [лево,право]: 0 опущены, .5 торчат крыльями, 1 подвязаны наверх. Цвета: P.uc/uc2/uch ткань, P.uf/uf2/ufh мех, P.ut завязки.
import{cl,mix,nz}from'./util.js';import{ink,fi,path,raw}from'./kids.js';
const I='#2c0865',D=Math.PI/180,T=()=>globalThis.NOW||0,rn=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
// ровно n точек по длине контура
const res=(Q,n,z)=>{const P=z?[...Q,Q[0]]:Q,d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=d[d.length-1],R=[];let j=1;for(let i=0;i<n;i++){const s=L*i/(z?n:n-1);while(j<P.length-1&&d[j]<s)j++;const k=(s-d[j-1])/((d[j]-d[j-1])||1);R.push([mix(P[j-1][0],P[j][0],k),mix(P[j-1][1],P[j][1],k)])}return R};
// МЕХ: пушистый контур из n вихров длиной h, внутри ворсинки двух тонов
export const fluff=(g,Q,n,h,P,lw,sd=0,dens=1)=>{const A=res(Q,n,1);let cx=0,cy=0,ar=0;A.forEach((a,i)=>{const b=A[(i+1)%n];cx+=a[0]/n;cy+=a[1]/n;ar+=a[0]*b[1]-b[0]*a[1]});const o=ar>0?1:-1,t=T(),p=new Path2D(),tip=[];A.forEach((a,i)=>{const b=A[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=dy/l*o,ny=-dx/l*o,q=h*(.65+.7*rn(i+sd)),w=nz(t*1.2,i+sd)*.015,X=(a[0]+b[0])/2+nx*q+dx*.42+w,Y=(a[1]+b[1])/2+ny*q+dy*.42+q*.18;tip.push([X,Y,nx,ny]);if(!i)p.moveTo(a[0],a[1]);p.quadraticCurveTo(a[0]+nx*q*.75,a[1]+ny*q*.75,X,Y);p.quadraticCurveTo(b[0]+nx*q*.12-dx*.1,b[1]+ny*q*.12-dy*.1,b[0],b[1])});p.closePath();
 let y0=1e9,y1=-1e9;A.forEach(a=>{y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1])});const q=g.createLinearGradient(-.3,y0-h,.25,y1+h);q.addColorStop(0,P.ufh);q.addColorStop(.45,P.uf);q.addColorStop(1,P.uf2);g.lineJoin='round';g.strokeStyle=I;g.lineWidth=lw*2;g.stroke(p);g.fillStyle=q;g.fill(p);g.save();g.clip(p);
 for(let r=0;r<3;r++)for(let i=0;i<n*dens;i++){const j=i%n,a=tip[j],k=.93-r*.27-.16*rn(i*3+r+sd),x=mix(cx,A[j][0],k)+(rn(i+r*7)-.5)*.1,y=mix(cy,A[j][1],k)+(rn(i*5+r)-.5)*.1,L=h*(.75+.6*rn(i+r*13)),dx=a[2]*.55+(rn(i*7+r)-.5)*.7,dy=a[3]*.4+.55;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*L*.6,y+dy*L*.35,x+dx*L,y+dy*L);const c=(i+r)%3;ink(g,c?.026:.042,c==1?P.uf3||P.uf2:c?P.uf2:P.ufh)}g.restore()};
const cloth=(g,P,a=-1,b=.6)=>{const q=g.createLinearGradient(-1,a,.95,b);q.addColorStop(0,P.uc);q.addColorStop(.32,P.uch);q.addColorStop(.52,P.uc);q.addColorStop(1,P.uc2);return q};
const stitch=(g,A,c)=>{g.save();path(g,A);g.setLineDash([.07,.055]);g.lineCap='butt';g.strokeStyle=c;g.lineWidth=.026;g.stroke();g.restore()};
const earA=(f,s)=>{const e=f.ears??0;return Array.isArray(e)?e[s<0?0:1]:e};
// УХО: язык ткани с меховой опушкой, крутится вокруг места пришива
const flap=(g,P,f,lw,s)=>{const W=raw(f),y=(f.yaw||0)*D,t=T(),a=earA(f,s),q=W(s*86,24,1.12),fc=Math.abs(Math.sin(s*86*D+y)),edge=1-Math.abs(Math.cos(s*86*D+y)),hw=mix(.27,.44,cl(Math.abs(Math.cos(s*86*D+y)),0,1))*(q[2]<-.12?.68:1),d=Math.abs(q[0])<.25?s*Math.sign(Math.cos(y)||1)*.35:Math.sign(q[0]),X=q[0]*mix(1.11,.99,a),Y=q[1]+.02,rot=-d*(mix(.1,2.75,a)*mix(.35,1,Math.min(1,Math.abs(q[0])*1.3)))+nz(t*1.3,s+4)*.05-(f.pom||0)*.5,L=1.28;
 g.save();g.translate(X,Y);g.rotate(rot);const up=a>.45;
 // завязки
 if(a<.8)for(const k of[-1,1]){const w=nz(t*1.5,s*3+k)*.09;g.beginPath();g.moveTo(k*.03,L-.02);g.bezierCurveTo(k*.05,L+.22,k*.16+w,L+.3,k*.1+w*1.4,L+.58+k*.06);ink(g,.062+lw*1.5);ink(g,.06,P.ut);g.beginPath();g.ellipse(k*.1+w*1.4,L+.61+k*.06,.05,.075,0,0,7);fi(g,P.ut,lw*.7)}
 const S=(w,l,o=0)=>[[-w*.3,-.19+o],[-w*.86,-.1+o],[-w,.2],[-w*1.06,l*.5],[-w*.92,l*.78],[-w*.55,l*.96],[0,l*1.01],[w*.55,l*.96],[w*.92,l*.78],[w*1.06,l*.5],[w,.2],[w*.86,-.1+o],[w*.3,-.19+o]];
 fluff(g,S(hw,L-.04),24,.12,P,lw,s*50+60);
 if(!up){const C=S(hw*.64,L*.84,.1),p=()=>{g.beginPath();g.moveTo(...C[0]);for(let i=1;i<C.length-1;i++)g.quadraticCurveTo(C[i][0],C[i][1],(C[i][0]+C[i+1][0])/2,(C[i][1]+C[i+1][1])/2);g.lineTo(...C[C.length-1]);g.closePath()};p();fi(g,cloth(g,P,-.2,1.2),lw);g.save();p();g.clip();g.beginPath();g.ellipse(-hw*.3,L*.35,.05,L*.3,.06,0,7);g.fillStyle='rgba(255,255,255,.16)';g.fill();g.restore();const Z=S(hw*.5,L*.77,.16);stitch(g,Z,P.uch)}
 g.restore()};
const near=(f,s)=>raw(f)(s*86,0,1)[2]>=-.12;
export const ushBack=(g,P,f,lw,t,K)=>{for(const s of[-1,1])if(!near(f,s))flap(g,P,f,lw,s)};
export const ushFront=(g,P,f,lw,t,K)=>{const W=raw(f),R=K.R,y=f.yaw||0,yr=y*D,c=Math.cos(yr),t_=T(),pt=Math.sin((f.pitch||0)*D),tx=-pt*c*.3,H=-1.56,wr=o=>Math.abs(((o+540)%360)-180);
 // НАЗАТЫЛЬНИК и бока: ткань по голове
 const hl=a=>a<58?44:a<80?mix(44,8,(a-58)/22):mix(8,-30,Math.min(1,(a-80)/34)),A=[];for(let i=0;i<=40;i++){const v=-90+i*4.5,lo=v-y;A.push(R(lo,hl(wr(lo)),1.1))}const e=A[40],b=A[0],sh=()=>{path(g,A);g.bezierCurveTo(e[0]+.1,-.75,.86,H+tx,0,H+tx);g.bezierCurveTo(-.86,H+tx,b[0]-.1,-.75,b[0],b[1]);g.closePath()};sh();fi(g,cloth(g,P,-1.5,.5),lw);
 g.save();sh();g.clip();
 // клинья купола: швы со строчкой
 for(let i=0;i<8;i++){const lo=i*45+22,m=W(lo,48,1.16),z=W(lo,48,1);if(z[2]<-.02)continue;const V=[];for(let k=0;k<=10;k++){const u=k/10,v=1-u;V.push([2*u*v*m[0]*1.02+u*u*m[0],v*v*(H+tx)+2*u*v*(H+tx+.12)+u*u*m[1]])}path(g,V);ink(g,lw*.75);for(const o of[-.045,.045])stitch(g,V.map(q=>[q[0]+o,q[1]]),P.uch)}
 // мягкие складки и блик
 for(const[x,yy,w,r]of[[-.42,-1.22,.24,-.5],[-.62,-.98,.12,-.75]]){g.beginPath();g.ellipse(x,yy+tx,w,.05,r,0,7);g.fillStyle='rgba(255,255,255,.34)';g.fill()}
 g.restore();
 // пуговица на макушке
 g.beginPath();g.ellipse(0,H+tx-.01,.13,.075,0,0,7);fi(g,P.uc,lw);g.beginPath();g.ellipse(-.03,H+tx-.03,.05,.022,0,0,7);g.fillStyle=P.uch;g.fill();
 // меховая кайма назатыльника
 {const E=[],U=[];for(let i=0;i<=26;i++){const lo=88+i*(184/26),q=W(lo,hl(wr(lo))-1,1.13),u=W(lo,hl(wr(lo))+17,1.13);if(q[2]<-.02)continue;E.push([q[0],q[1]]);U.unshift([u[0],u[1]])}if(E.length>3)fluff(g,[...E,...U],26,.1,P,lw,7)}
 // подвязанные уши: шнурок с бантом на макушке
 const ups=[-1,1].filter(s=>earA(f,s)>.8);
 // КОЗЫРЁК: большой меховой отворот
 {const E=[],U=[];for(let i=0;i<=20;i++){const v=-66+i*6.6,q=W(v,34+5*(Math.abs(v)/66)**3,1.17),k=Math.cos(v*D*1.12);if(q[2]<-.05)continue;const u=W(v,41,1.2);E.push([q[0],q[1]]);U.unshift([u[0]*1.02,u[1]-.52*Math.max(.12,k)])}if(E.length>4){fluff(g,[...E,...U],34,.12,P,lw,21,1.6);
  // тень меха на лбу
  g.save();g.globalAlpha=.16;path(g,E.map(q=>[q[0]*.97,q[1]+.09]));ink(g,.07,'#4a1a8a');g.restore()}}
 for(const s of[-1,1])if(near(f,s))flap(g,P,f,lw,s);
 if(ups.length==2){const w=nz(t_*1.3,2)*.05,X=0,Y=H+tx-.05;for(const s of[-1,1]){g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+s*.3,Y-.02,X+s*.55,Y+.12);ink(g,.06+lw*1.5);ink(g,.06,P.ut);g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+s*.1,Y-.3,X+s*.44,Y-.26,X+s*.34,Y-.04);g.quadraticCurveTo(X+s*.2,Y+.06,X,Y);ink(g,.055+lw*1.5);ink(g,.055,P.ut);g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+s*.1+w,Y+.12,X+s*.15+w,Y+.3);ink(g,.055+lw*1.5);ink(g,.055,P.ut)}g.beginPath();g.arc(X,Y,.07,0,7);fi(g,P.ut,lw*.8)}};
