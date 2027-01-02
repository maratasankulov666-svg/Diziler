// Герои: рисуются вектором каждый кадр. Единица = радиус головы. y вверх от земли в позе, холст y вниз.
import{cl,mix,ss,nz,HIM,mouthIn}from'./util.js';import{person}from'./body.js';import{person3}from'./body3.js';import{dedHead}from'./ded.js';import{castBack,castHead}from'./cast.js';import{back11,head11}from'./cast11.js';import{LOOKS,hat,hatBack,fit,fitBack,collar,eye,flame,brow,mouth,hood}from'./looks.js';
export const INK='#2c0865';const D=Math.PI/180;
const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
export const PAL={hero:{top:'#0052ef',top2:'#0a44c4',hi:'#3d86ff',leg:'#2b3a78',legh:'#44559c',shoe:'#e8e4f4',hat:'#ffc21f',hat2:'#e89a10',string:'#46d4ee'},
 teen:{top:'#0052ef',top2:'#0a44c4',hi:'#3d86ff',leg:'#2b3a78',legh:'#44559c',shoe:'#e8e4f4',hat:'#ffc21f',hat2:'#e89a10',string:'#46d4ee'},
 ded:{top:'#c8372d',top2:'#97221f',hi:'#ec6a55',vest:'#2f6b4c',vest2:'#235340',leg:'#6a4b38',legh:'#8a6750',shoe:'#4a3026',hair:'#d9d4e2',hair2:'#b5adc6',hat:'#7a5a3c',hat2:'#5e432c',eye:1}};
const SKIN='#fffdfd';
function ink(g,lw,c=INK){g.strokeStyle=c;g.lineWidth=lw;g.stroke()}
function path(g,f){g.beginPath();f(g)}
// рука/нога: изогнутая капсула с тканью
function limb(g,a,b,c,w0,w1,col,col2,hi,lw){const m=[2*b[0]-(a[0]+c[0])/2,2*b[1]-(a[1]+c[1])/2],q=lerp(b,m,.55),n=18,P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([(1-t)**2*a[0]+2*t*(1-t)*q[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*q[1]+t*t*c[1]])}
 const N=P.map((p,i)=>{const u=P[Math.max(0,i-1)],v=P[Math.min(n,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/l,(v[0]-u[0])/l]});const W=i=>mix(w0,w1,i/n);
 const dots=(e,cl)=>{g.fillStyle=cl;for(let i=0;i<n;i++){const r0=W(i)+e,r1=W(i+1)+e;g.beginPath();g.moveTo(P[i][0]+N[i][0]*r0,P[i][1]+N[i][1]*r0);g.lineTo(P[i+1][0]+N[i+1][0]*r1,P[i+1][1]+N[i+1][1]*r1);g.lineTo(P[i+1][0]-N[i+1][0]*r1,P[i+1][1]-N[i+1][1]*r1);g.lineTo(P[i][0]-N[i][0]*r0,P[i][1]-N[i][1]*r0);g.closePath();g.fill();g.beginPath();g.arc(P[i][0],P[i][1],r0,0,7);g.fill()}g.beginPath();g.arc(P[n][0],P[n][1],W(n)+e,0,7);g.fill()};
 dots(lw*.55,INK);dots(-lw*.45,col);
 const k=N[n>>1][1]>.05||(Math.abs(N[n>>1][1])<=.05&&N[n>>1][0]<0)?1:-1;const off=(o,w,cl,al,i0=0,i1=n)=>{g.globalAlpha=al;g.strokeStyle=cl;g.lineWidth=w;g.beginPath();for(let i=i0;i<=i1;i++){const x=P[i][0]+N[i][0]*k*o*W(i),y=P[i][1]+N[i][1]*k*o*W(i);i>i0?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.globalAlpha=1};
 off(.56,w1*.62,col2,.8);off(-.42,w1*.3,hi,.55,2,n-2);
 g.globalAlpha=.6;for(const i of[8,10]){g.beginPath();g.moveTo(P[i][0]+N[i][0]*k*W(i)*.8,P[i][1]+N[i][1]*k*W(i)*.8);g.quadraticCurveTo(P[i][0]+N[i][0]*k*.1,P[i][1],P[i+1][0]-N[i+1][0]*k*W(i)*.15,P[i+1][1]-N[i+1][1]*k*W(i)*.15);ink(g,lw*.5)}g.globalAlpha=1;return P[n]}
function finger(g,x,y,a,l,w,lw,bend=0){const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l,mx=x+Math.cos(a-bend)*l*.55,my=y+Math.sin(a-bend)*l*.55;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,ex,ey);g.strokeStyle=INK;g.lineWidth=w*2+lw*1.7;g.stroke();g.strokeStyle='#f6f0ff';g.lineWidth=w*2;g.stroke();g.strokeStyle='#ffffff';g.lineWidth=w*.9;g.stroke()}
export function hand(g,p,a,type,lw,s=1,flip=1){g.save();g.translate(p[0],p[1]);g.rotate(a);g.scale(s,s*flip);lw=lw*.85/s;const F=(...z)=>finger(g,...z);
 const palm=(rx=.2,ry=.19,x=.16)=>{g.beginPath();g.ellipse(x,0,rx,ry,0,0,7);g.fillStyle='#fbf7ff';g.fill();ink(g,lw);g.beginPath();g.ellipse(x-.02,.05,rx*.75,ry*.6,0,0,7);g.fillStyle='rgba(196,180,232,.35)';g.fill()};
 if(type=='open'){F(.16,-.12,-1.25,.2,.066,lw,.2);palm();[-.42,-.13,.15,.44].forEach((k,i)=>F(.28,-.11+i*.075,k,.25-.03*Math.abs(i-1.3),.062,lw))}
 else if(type=='point'){palm(.18,.17);[.06,.12].forEach((k,i)=>F(.26,.0+i*.09,1.2,.1,.062,lw));F(.26,-.09,0,.33,.06,lw);F(.14,-.04,.35,.17,.06,lw)}
 else if(type=='fist'||type=='hold'){palm(.2,.19);for(let i=3;i>=0;i--)F(.27,-.135+i*.088,1.5-i*.05,.07,.058,lw);F(.12,-.13,.35,.16,.062,lw,-.3)}
 else if(type=='pinch'){palm(.18,.17);[.1,.03].forEach((k,i)=>F(.24,.1-i*.05,.9-i*.2,.17,.058,lw,-.5));F(.26,-.07,.16,.26,.058,lw,-.5);F(.15,-.13,-.12,.35,.058,lw,-.45)}
 else{F(.12,-.13,-.2,.16,.062,lw,-.4);palm(.19,.18);[-.14,-.05,.04,.13].forEach((y,i)=>F(.27,y,.25+i*.07,.17-.02*Math.abs(i-1),.06,lw,-.35))}
 g.restore()}
// ---- голова
export function head(g,x,y,f,who,lw,LK,t=0){const P=LK||PAL[who],yaw=(f.yaw||0)*D,pit=(f.pitch||0)*D;g.save();g.translate(x,y);g.rotate((f.tilt||0)*D);const sq=f.sq||0;g.scale(1+sq*.5,1-sq);
 const pr=(lo,la)=>{lo=lo*D+yaw;la*=D;const X=Math.cos(la)*Math.sin(lo),Y=Math.sin(la),Z=Math.cos(la)*Math.cos(lo);return{x:X,y:-(Y*Math.cos(pit)+Z*Math.sin(pit)),z:Z*Math.cos(pit)-Y*Math.sin(pit)}};
 if(P.hatT)hatBack(g,P,f,lw,t);globalThis.PRO=P.pro;if(P.pro){f={...f,pro:1,shine:1,blush:f.blush??P.blush??.38};if(P.hd)back11(g,P,f,lw,t)}else if(P.hd)castBack(g,P,f,lw,t);
 const old=who=='ded';if(old&&Math.abs(f.yaw||0)<150){// волосы по бокам позади
  for(const s of[-1,1]){const e=pr(s*88,2);g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI*2,r=.2*(i%2?1.15:.95);g.lineTo(e.x+Math.cos(a)*r*.8,e.y+Math.sin(a)*r*1.25)}g.closePath();g.fillStyle=P.hair2;g.fill();ink(g,lw)}}
 g.beginPath();g.arc(0,0,1,0,7);g.fillStyle=globalThis.SKX||SKIN;g.fill();g.save();g.clip();
 let q=g.createRadialGradient(.22,-.2,.62,.12,-.1,1.17);q.addColorStop(0,'rgba(255,214,232,0)');q.addColorStop(.62,'rgba(255,205,226,.55)');q.addColorStop(1,'rgba(196,160,226,.85)');g.fillStyle=q;if(!P.eye)g.fillRect(-1.1,-1.1,2.2,2.2);else{g.beginPath();g.arc(0,0,1.2,0,7);g.arc(.16,.05,.99,0,7,true);q=g.createLinearGradient(-1,0,.6,0);q.addColorStop(0,'rgba(222,186,238,.95)');q.addColorStop(.5,'rgba(232,206,244,.55)');q.addColorStop(1,'rgba(232,206,244,.15)');g.fillStyle=q;g.fill('evenodd')}
 if(P.pro){q=g.createRadialGradient(P.r3?.34*(globalThis.LX??.6):.26,-.34,.2,.05,-.05,1.12);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.45,'rgba(255,240,236,.25)');q.addColorStop(.78,'rgba(255,196,206,.34)');q.addColorStop(1,'rgba(196,140,220,.62)');g.fillStyle=q;g.fillRect(-1.1,-1.1,2.2,2.2)}
 if(f.gloom){q=g.createLinearGradient(0,-1,0,.2);q.addColorStop(0,`rgba(70,60,150,${.5*f.gloom})`);q.addColorStop(1,'rgba(70,60,150,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2)}
 const lid=f.lid??.45,op=1-(f.blink||0),lx=(f.look?.[0]||0),ly=(f.look?.[1]||0);
 // румянец
 for(const s of[-1,1]){const c=pr(s*36,-21);if(c.z>.15){const b=g.createRadialGradient(c.x,c.y,0,c.x,c.y,.2);b.addColorStop(0,`rgba(255,120,160,${f.blush??(P.eye?0:.2)})`);b.addColorStop(1,'rgba(255,120,160,0)');g.fillStyle=b;g.fillRect(c.x-.2,c.y-.2,.4,.4)}}
 for(const s of[-1,1]){const e=pr(s*(P.eye?20.5:22),-1),sx=cl(e.z*1.12,.16,1);if(P.eye&&old&&0)continue;if(e.z<(P.eye?.34:.08))continue;g.save();g.translate(e.x,e.y+(P.eye?.03:0));g.scale(sx,1);const rx=.158*(f.big||1),ry=.225*(f.big||1),top=-ry+2*ry*lid*.92;
  if(P.eye){eye(g,f,lid,f.blinkR&&s>0?0:op,lx,ly,s)}
  else if(op<.18){g.beginPath();g.moveTo(-.2,.02);g.quadraticCurveTo(0,f.happy?-.12:.12,.2,.02);ink(g,.06)}
  else if(f.happy){g.beginPath();g.moveTo(-.18,.07);g.quadraticCurveTo(0,-.2,.18,.07);ink(g,.068)}
  else{const tp=mix(ry*.8,top,op);g.save();g.beginPath();g.rect(-.4,tp,.8,1);g.clip();g.beginPath();g.ellipse(lx*.055,ly*.05,rx,ry,0,0,7);g.fillStyle='#2a0a63';g.fill();g.save();g.clip();const z=g.createLinearGradient(0,-ry,0,ry);z.addColorStop(.35,'rgba(110,70,190,0)');z.addColorStop(1,'rgba(118,78,196,.6)');g.fillStyle=z;g.fillRect(-.3,-.3,.6,.6);g.restore();
   g.fillStyle='#fff';g.beginPath();g.ellipse(-.052+lx*.05,Math.max(tp+.07,-ry*.42)+ly*.04,.05,.062,0,0,7);g.fill();if(lid<.25){g.beginPath();g.arc(.055+lx*.05,ry*.42+ly*.04,.024,0,7);g.fill()}g.restore();
   if(f.wet){g.strokeStyle='rgba(150,215,255,.95)';g.lineWidth=.04;g.beginPath();g.ellipse(lx*.05,0,rx*.85,ry*.9,0,.5,2.6);g.stroke()}
   const sl=(f.lidA||0)*s;g.beginPath();g.moveTo(-.215,tp-sl*.05+.012);g.quadraticCurveTo(0,tp-.02-(lid<.25?.05:0),.215,tp+sl*.05+.012);ink(g,.066)}
  g.restore();
  // бровь
  const bi=s<0?0:1,b=(f.brow||[0,0])[bi],an=(f.browA||[0,0])[bi],w=pr(s*(P.eye?20.5:22),(P.eye&&!old?19.5+b*8:19+b*13));g.save();g.translate(w.x,w.y);g.scale(cl(w.z*1.15,.2,1),1);g.rotate(an*s*.42);if(old){g.beginPath();g.moveTo(-.27,.05);g.quadraticCurveTo(-.2,-.13,.02,-.12);g.quadraticCurveTo(.24,-.12,.28,.06);g.quadraticCurveTo(.12,.01,0,.035);g.quadraticCurveTo(-.14,.02,-.27,.05);g.fillStyle=P.hair;g.fill();ink(g,lw*.75)}else if(P.eye)brow(g,s,cl(b*1.6,0,1.2));else{g.beginPath();g.moveTo(-.19,.035);g.quadraticCurveTo(0,-.055,.19,.02);ink(g,.074)}g.restore()}
 // слёзы/капли на лице
 for(const d of f.drops||[]){const c=pr(d[0],d[1]);if(c.z<.1)continue;g.save();g.translate(c.x,c.y);const k=d[2]||1;g.beginPath();g.moveTo(0,-.09*k);g.quadraticCurveTo(.06*k,.01,0,.06*k);g.quadraticCurveTo(-.06*k,.01,0,-.09*k);g.fillStyle='rgba(170,222,255,.95)';g.fill();ink(g,lw*.4,'rgba(60,90,190,.8)');g.restore()}
 g.restore();
 // рот
 const mth=()=>{const m=pr((f.mx||0),-30),M=f.mouth||'flat',o=f.open||0;if(m.z<.05)return;if(HIM&&P.eye){const q=mouthIn(m.x,m.y+(f.my||0),m.z,M,o,f.ms||1);g.save();g.beginPath();g.arc(0,0,.96,0,7);g.clip();g.translate(q[0],q[1]);g.scale(q[2],q[3]);mouth(g,M,o);g.restore();return}g.save();g.translate(m.x*(P.eye?1-.16*Math.max(0,Math.abs(m.x)-.45):1),m.y);g.scale(cl(m.z*1.25,P.eye?.72:.25,1),1);if(f.my)g.translate(0,f.my);if(f.ms)g.scale(f.ms,f.ms);if(P.eye){mouth(g,M,o);g.restore();return}if(o>.12){const w=.085+.05*(1-Math.abs(o-.5)),h=.06+.17*o,mp=()=>{g.beginPath();g.moveTo(-w,-.03);g.quadraticCurveTo(0,-.075,w,-.03);g.bezierCurveTo(w*1.05,h,-w*1.05,h,-w,-.03);g.closePath()};mp();g.fillStyle='#2a0a63';g.fill();g.save();g.clip();g.fillStyle='#ff6f7f';g.beginPath();g.ellipse(0,h*.82,w*.85,h*.42,0,0,7);g.fill();g.restore();mp();ink(g,lw*.7)}
  else{g.beginPath();if(M=='smile'){g.moveTo(-.15,-.02);g.quadraticCurveTo(0,.12,.15,-.03)}else if(M=='smirk'){g.moveTo(-.11,.02);g.quadraticCurveTo(.04,.08,.15,-.05)}else if(M=='sad'){g.moveTo(-.12,.05);g.quadraticCurveTo(0,-.07,.12,.05)}else if(M=='big'){g.moveTo(-.24,-.05);g.quadraticCurveTo(0,.0,.24,-.05);g.quadraticCurveTo(.17,.2,0,.2);g.quadraticCurveTo(-.17,.2,-.24,-.05);g.fillStyle='#2a0a63';g.fill();g.save();g.clip();g.fillStyle='#fff';g.fillRect(-.3,-.07,.6,.075);g.fillStyle='#ff6f7f';g.beginPath();g.ellipse(0,.2,.13,.08,0,0,7);g.fill();g.restore()}else{g.moveTo(-.08,0);g.lineTo(.08,0)}ink(g,.056)}g.restore()};
 if(old){const c=pr(0,-52),l=pr(-80,-8),r=pr(80,-8);const j=f.open||0;if(Math.abs(f.yaw||0)<120){
   const pts=[];const n=11,cx=c.x*.55;for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n),k=(i%2?1.0:.86);pts.push([cx+Math.cos(a)*(.98-.0*k)+(.12*Math.cos(a)*(k-.86)),.12+Math.sin(a)*(1.2*k+.05+j*.06)])}
   g.beginPath();g.moveTo(l.x*.99,.02);for(let i=0;i<pts.length-1;i++){const p=pts[i],s=pts[i+1];g.quadraticCurveTo(p[0],p[1],(p[0]+s[0])/2,(p[1]+s[1])/2)}g.lineTo(r.x*.99,.02);const m=pr(0,-19);g.quadraticCurveTo(r.x*.72+m.x*.2,.42,m.x+.12,m.y+.03);g.quadraticCurveTo(m.x,m.y-.03,m.x-.12,m.y+.03);g.quadraticCurveTo(l.x*.72+m.x*.2,.42,l.x*.99,.02);g.closePath();const z=g.createLinearGradient(0,0,0,1.3);z.addColorStop(0,'#f4f0fa');z.addColorStop(1,P.hair2);g.fillStyle=z;g.fill();ink(g,lw);
   g.globalAlpha=.4;for(const k of[-.5,-.2,.15,.45]){g.beginPath();g.moveTo(cx+k,.72);g.quadraticCurveTo(cx+k*.9+.03,.9,cx+k*.75,1.06);ink(g,lw*.6)}g.globalAlpha=1;mth();
   for(const s of[-1,1]){const a=pr(s*4,-20),b=pr(s*27,-31);if(b.z<0)continue;g.beginPath();g.moveTo(a.x,a.y-.05);g.quadraticCurveTo((a.x+b.x)/2,a.y-.13,b.x,b.y+.03);g.quadraticCurveTo((a.x+b.x)/2,b.y+.06,a.x,a.y+.09);g.closePath();g.fillStyle='#faf7ff';g.fill();ink(g,lw*.75)}}}
 else mth();
 // нос у деда маленький, контур, шапка
 g.beginPath();g.arc(0,0,1,old?Math.PI*1.0:0,old?Math.PI*2:7);ink(g,lw*1.12);
 const hatY=-.36+Math.sin(pit)*-.42,ed=(la)=>{const p=[];for(let i=-10;i<=10;i++){const c=pr(-(f.yaw||0)+i*9,la);p.push([c.x*1.05,c.y])}return p};
 if(P.hd)(P.pro?head11:castHead)(g,P,f,lw,t);else if(P.hatT)hat(g,P,f,lw,yaw,pit,t);
 else if(!old&&!P.eye){const hw=[P.hat,P.hat2];g.beginPath();g.arc(0,-.04,1.075,Math.PI*1.2,Math.PI*1.8);const by=-.58-Math.sin(pit)*.35;g.quadraticCurveTo(0,by-.05*Math.cos(yaw)+(.3*Math.sin(-pit)),-Math.cos(.2*Math.PI)*1.075,-.04-Math.sin(.2*Math.PI)*1.075);g.closePath();g.fillStyle=hw[0];g.fill();g.save();g.clip();q=g.createLinearGradient(-1,-1,1,0);q.addColorStop(0,'rgba(200,110,20,.75)');q.addColorStop(.4,'rgba(255,240,140,.0)');q.addColorStop(.62,'rgba(255,246,170,.5)');q.addColorStop(1,'rgba(220,130,20,.2)');g.fillStyle=q;g.fillRect(-1.2,-1.3,2.4,1.5);g.globalAlpha=.42;for(let i=-5;i<=5;i++){const lo=(((i*15+(f.yaw||0))%180)+270)%180-90,k=Math.sin(lo*D);g.beginPath();g.moveTo(0,-1.12);g.quadraticCurveTo(k*1.0,-1,k*1.08,-.3);ink(g,lw*.6)}g.restore();g.beginPath();g.arc(0,-.04,1.075,Math.PI*1.2,Math.PI*1.8);ink(g,lw);
  // отворот
  const R=1.12,a0=Math.PI*1.185,a1=Math.PI*1.285;const p1=[Math.cos(a0)*R,-.02+Math.sin(a0)*R],p2=[Math.cos(a1)*R,-.02+Math.sin(a1)*R];const c1=by+.14,c2=by-.16;const band=()=>{g.beginPath();g.moveTo(p1[0],p1[1]);g.quadraticCurveTo(0,c1,-p1[0],p1[1]);g.quadraticCurveTo(-p1[0]*1.05,p2[1],-p2[0]*1.03,p2[1]);g.quadraticCurveTo(0,c2,p2[0]*1.03,p2[1]);g.quadraticCurveTo(p1[0]*1.05,p2[1],p1[0],p1[1]);g.closePath()};band();g.fillStyle='#ffd24d';g.fill();g.save();band();g.clip();g.globalAlpha=.5;for(let i=-9;i<=9;i++){const k=i/9;g.beginPath();g.moveTo(k*1.02,mix(c1,p1[1],k*k)+.1);g.lineTo(k*.95,mix(c2,p2[1],k*k)-.1);ink(g,lw*.55)}g.restore();band();ink(g,lw);
  // помпон
  g.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.283,r=.2+(i%2)*.035;g.lineTo(.03+Math.cos(a)*r+(f.pom||0),-1.24+Math.sin(a)*r*.92)}g.closePath();g.fillStyle='#fff3cf';g.fill();ink(g,lw*.9)}
 else if(old){// кепка
  const by=-.6-Math.sin(pit)*.3;g.beginPath();g.moveTo(-.9,by+.05);g.bezierCurveTo(-1.18,-1.05,-.5,-1.36,.05,-1.33);g.bezierCurveTo(.7,-1.34,1.18,-1.0,.9,by+.05);g.quadraticCurveTo(0,by-.12,-.9,by+.05);g.closePath();g.fillStyle=P.hat;g.fill();g.save();g.clip();q=g.createLinearGradient(-1,-1,1,-.4);q.addColorStop(0,'rgba(50,25,20,.5)');q.addColorStop(.6,'rgba(240,190,130,.35)');q.addColorStop(1,'rgba(60,30,20,.15)');g.fillStyle=q;g.fillRect(-1.3,-1.4,2.6,1.4);g.globalAlpha=.35;for(let i=-4;i<5;i++){g.beginPath();g.moveTo(i*.07,-1.3);g.quadraticCurveTo(i*.24,-1,i*.25,-.3);ink(g,lw*.6)}for(const y of[-1.05,-.8,-.6]){g.beginPath();g.moveTo(-1.1,y);g.quadraticCurveTo(0,y-.12,1.1,y);ink(g,lw*.5)}g.restore();g.beginPath();g.moveTo(-.9,by+.05);g.bezierCurveTo(-1.18,-1.05,-.5,-1.36,.05,-1.33);g.bezierCurveTo(.7,-1.34,1.18,-1.0,.9,by+.05);g.quadraticCurveTo(0,by-.12,-.9,by+.05);g.closePath();ink(g,lw);
  const v=pr(0,26),vs=Math.sin(yaw),vc=Math.cos(yaw);if(vc>-.2){g.beginPath();const cx=vs*.72,w=.62+.26*Math.abs(vc);g.moveTo(cx-w,by+.02);g.quadraticCurveTo(cx+vs*.25,by-.2,cx+w,by+.02);g.quadraticCurveTo(cx+vs*.45,by+.24*Math.max(.35,vc)+.03,cx-w,by+.02);g.closePath();g.fillStyle=P.hat2;g.fill();ink(g,lw)}}
 g.restore()}
// ---- тело целиком. pose: {hip:[x,y], lean, legs:[[knee],[foot]]…} в радиусах головы, y вверх
export const SZ={hero:{leg:.95,torso:1.15,sw:.52,arm:.62,h:3.95},teen:{leg:1.75,torso:1.5,sw:.62,arm:.82,h:5.1},ded:{leg:1.95,torso:1.75,sw:.72,arm:.95,h:5.7}};
export function puppet(g,who,p,o){const s0=globalThis.SKX;globalThis.SKX=LOOKS[p.look]?.skin;try{return puppet0(g,who,p,o)}finally{globalThis.SKX=s0}}
function puppet0(g,who,p,o){const lw=o.lw,LK=LOOKS[p.look??(who=='ded'?0:'boy')],P=LK?.ded?{...PAL.ded,...LK}:LK||PAL[who];if(P.r3)return person3(g,who,p,o,P,head,dedHead);if(who=='ded'||P.eye&&!p.old)return person(g,who,p,o,P,head);const S=SZ[who],br=Math.sin((p.t||0)*2.3)*.012;const Y=q=>[q[0],-q[1]];const lean=(p.lean||0)*D,hip=p.hip||[0,S.leg],tor=S.torso*(1+br),neck=[hip[0]+Math.sin(lean)*tor,hip[1]+Math.cos(lean)*tor];const turn=Math.sin((p.turn||0)*D);const old=who=='ded';
 const hd=[neck[0]+Math.sin(lean*1.1)*.6+(p.hx||0),neck[1]+.84+(p.hy||0)+br];
 const sh=s=>[neck[0]+s*S.sw*(1-.35*Math.abs(turn))*Math.cos(lean)-Math.sin(lean)*.3,neck[1]-.27-s*S.sw*Math.sin(lean)];
 const armD=(s,a)=>{if(!a)return;const A=sh(s),L=S.arm*(P.eye&&who=='hero'?.82:1);let H=a.to?[a.to[0],a.to[1]]:[A[0]+s*.3,A[1]-L*1.75];let dx=H[0]-A[0],dy=H[1]-A[1],d=Math.hypot(dx,dy);const mx=L*1.98;if(d>mx){H=[A[0]+dx/d*mx,A[1]+dy/d*mx];dx=H[0]-A[0];dy=H[1]-A[1];d=mx}const hh=Math.sqrt(Math.max(.0,L*L-d*d/4)),el=b=>[(A[0]+H[0])/2-dy/d*hh*b,(A[1]+H[1])/2+dx/d*hh*b],sc=q=>-q[1]+s*q[0]*.7;let E=el(1);if(sc(el(-1))>sc(E))E=el(-1);limb(g,Y(A),Y(E),Y(H),old?.25:.235,old?.2:.19,P.top,P.top2,P.hi,lw);const fa=Math.atan2(-(H[1]-E[1]),H[0]-E[0]);
  // манжета
  g.save();g.translate(H[0],-H[1]);g.rotate(fa);g.beginPath();g.roundRect(-.05,-.2,.15,.4,.05);g.fillStyle=P.top2;g.fill();ink(g,lw*.9);g.restore();
  const hp=[H[0]+Math.cos(fa)*.08,-H[1]+Math.sin(fa)*.08];a.pre&&a.pre(g,hp,fa+(a.rot||0)*D,lw);hand(g,hp,fa+(a.rot||0)*D,a.hand||'relax',lw,a.s||1.12,a.flip??(s>0?1:-1));a.post&&a.post(g,hp,fa+(a.rot||0)*D,lw)};
 // капюшон позади
 if(!old&&(!LK||LK.fit=='hoodie'||LK.fit=='anorak'||LK.hatT=='hood')){const c=Y([neck[0]-.08*turn-Math.sin(lean)*.1,neck[1]+.1]);g.beginPath();g.ellipse(c[0]-turn*.3,c[1],LK?.84:.66,LK?.46:.4,0,0,7);g.fillStyle=P.top2;g.fill();ink(g,lw)}
 if(p.back)armD(p.back,p.back<0?p.L:p.R);
 // ноги
 const ft=p.feet||[[-.3,0],[.3,0]],lg=S.leg;[0,1].forEach(i=>{const s=i?1:-1,A=[hip[0]+s*.25,hip[1]],F=[ft[i][0],ft[i][1]+.17];let dx=F[0]-A[0],dy=F[1]-A[1],d=Math.hypot(dx,dy);const L=(lg-.17)/2*1.012,hh=Math.sqrt(Math.max(0,L*L-d*d/4)),b=ft[i][3]??((ft[i][2]??1)>0?1:-1),K=d<2*L?[(A[0]+F[0])/2-dy/d*hh*b,(A[1]+F[1])/2+dx/d*hh*b]:[(A[0]+F[0])/2,(A[1]+F[1])/2];
  const dir=ft[i][2]??s*.4;g.save();g.translate(F[0],-F[1]);if(ft[i][4])g.rotate(ft[i][4]*D);g.beginPath();const k=dir>=0?1:-1,w=.33+.2*Math.min(1,Math.abs(dir));g.moveTo(-k*.27,.17);g.quadraticCurveTo(-k*.3,-.02,-k*.22,-.12);g.lineTo(k*.18,-.12);g.quadraticCurveTo(k*w*1.12,-.08,k*w*1.2,.17);g.closePath();g.fillStyle=P.shoe;g.fill();if(P.toe){g.save();g.clip();g.fillStyle='#fff';g.fillRect(-1,.1,2,.2);g.beginPath();g.ellipse(k*w*1.08,.1,.17,.17,0,0,7);g.fill();g.lineWidth=.035;g.strokeStyle='#fff';for(const q of[.02,.12]){g.beginPath();g.moveTo(k*q,-.1);g.lineTo(k*(q+.1),-.02);g.stroke()}g.restore()}ink(g,lw*.95);g.beginPath();g.moveTo(-k*.27,.1);g.lineTo(k*w*1.15,.1);ink(g,lw*.6,(P.toe?INK:P.sole)||(old?'#2a1810':'#1b56d8'));g.restore();
  limb(g,Y(A),Y(K),Y([F[0],F[1]+.22]),old?.27:.25,old?.22:.205,P.leg,P.toe?'#24232b':'#1c2456',P.legh,lw)});
 // туловище
 const w0=S.sw*(1-.2*Math.abs(turn)),w1=S.sw*1.12;const T=(x,y)=>{const u=y;const bx=mix(hip[0],neck[0],u),by=mix(hip[1],neck[1],u);return[bx+x*Math.cos(lean),-(by-x*Math.sin(lean))]};
 const body=()=>{g.beginPath();g.moveTo(...T(-w0*.55,1.02));g.quadraticCurveTo(...T(-w0*1.12,.98),...T(-w0*1.05,.72));g.quadraticCurveTo(...T(-w1*1.02,.3),...T(-w1*1.08,-.1));g.quadraticCurveTo(...T(0,-.2),...T(w1*1.08,-.1));g.quadraticCurveTo(...T(w1*1.02,.3),...T(w0*1.05,.72));g.quadraticCurveTo(...T(w0*1.12,.98),...T(w0*.55,1.02));g.closePath()};
 if(LK)fitBack(g,P,T,turn,lw);
 body();g.fillStyle=old?P.vest:P.top;g.fill();g.save();body();g.clip();let q=g.createLinearGradient(...T(-w1,.4),...T(w1,.4));q.addColorStop(0,'rgba(20,10,90,.42)');q.addColorStop(.32,'rgba(20,10,90,0)');q.addColorStop(.62,'rgba(150,200,255,.26)');q.addColorStop(1,'rgba(150,200,255,.02)');g.fillStyle=q;g.fillRect(-6,-9,12,12);q=g.createLinearGradient(...T(0,1.05),...T(0,.62));q.addColorStop(0,'rgba(20,5,70,.55)');q.addColorStop(1,'rgba(20,5,70,0)');g.fillStyle=q;g.fillRect(-6,-9,12,12);
 const fx=turn*.3;if(old){// рубаха и пуговицы
   g.beginPath();g.moveTo(...T(fx-.26,1.05));g.lineTo(...T(fx,.45));g.lineTo(...T(fx+.26,1.05));g.closePath();g.fillStyle='#e9b44a';g.fill();ink(g,lw*.8);g.beginPath();g.moveTo(...T(fx,.45));g.lineTo(...T(fx,-.2));ink(g,lw*.8);for(const y of[.34,.16,0]){g.beginPath();g.arc(...T(fx+.09,y),.042,0,7);g.fillStyle='#ffd76a';g.fill();ink(g,lw*.5)}for(const s of[-1,1]){g.beginPath();g.moveTo(...T(fx+s*.24,.2));g.lineTo(...T(fx+s*.62,.22));ink(g,lw*.7);g.globalAlpha=.4;g.beginPath();g.moveTo(...T(s*.5,.72));g.quadraticCurveTo(...T(s*.42,.5),...T(s*.55,.36));ink(g,lw*.6);g.globalAlpha=1}}
 else if(LK&&LK.fit!='hoodie')fit(g,P,T,fx,w1,lw);
 else{g.globalAlpha=.9;g.beginPath();g.moveTo(...T(fx-.36,.36));g.lineTo(...T(fx+.36,.36));g.lineTo(...T(fx+.48,.02));g.lineTo(...T(fx-.48,.02));g.closePath();ink(g,lw*.7);g.setLineDash([.06,.05]);g.beginPath();g.moveTo(...T(fx-.3,.31));g.lineTo(...T(fx+.3,.31));ink(g,lw*.45,P.hi);g.setLineDash([]);g.globalAlpha=.5;for(const[x,y,z,w]of[[-.46,.66,-.3,.5],[.42,.62,.28,.46],[-.5,.18,-.42,.05]]){g.beginPath();g.moveTo(...T(x,y));g.quadraticCurveTo(...T((x+z)/2,y-.02),...T(z,w));ink(g,lw*.6)}g.globalAlpha=1;if(LK)flame(g,T(fx,.185),.145,lw)}
 g.restore();body();ink(g,lw);
 if(!old){// низ-резинка, ворот капюшона, шнурки
  g.beginPath();g.moveTo(...T(-w1*1.06,.0));g.quadraticCurveTo(...T(0,-.1),...T(w1*1.06,.0));ink(g,lw*.7);
  if(LK&&LK.fit=='hoodie')hood(g,T(fx*.7,1.0),P,turn,lw,p.t||0);else if(LK&&LK.fit!='hoodie')collar(g,P,T,fx,lean,lw,p.t||0);else{const c=T(fx*.7,.98);g.beginPath();g.ellipse(c[0],c[1]+.02,.5,.2,-lean,0,Math.PI);g.quadraticCurveTo(c[0],c[1]-.16,c[0]+.5,c[1]+.02);g.fillStyle=P.top;g.fill();ink(g,lw*.9);const sw=nz((p.t||0)*1.2,3)*.03;if(!P.nostr)for(const s of[-1,1]){const a=[c[0]+s*.17,c[1]+.17],e=[a[0]+s*.03+sw,a[1]+.36];g.beginPath();g.moveTo(...a);g.quadraticCurveTo(a[0]+s*.06,a[1]+.2,...e);g.strokeStyle=INK;g.lineWidth=.075+lw;g.stroke();g.strokeStyle=P.string;g.lineWidth=.075;g.stroke()}}}
 else if(1){g.save();}
 if(old)g.restore();
 const order=p.handsFront;if(!order){for(const s of[-1,1])if(p.back!==s)armD(s,s<0?p.L:p.R)}
 head(g,hd[0],-hd[1],p.f||{},who,lw,LK,p.t||0);
 if(order)for(const s of[-1,1])if(p.back!==s)armD(s,s<0?p.L:p.R);
 if(p.scarf){const c=[neck[0]+.02,-(neck[1]-.2)];g.beginPath();g.roundRect(c[0]-.6,c[1]-.16,1.2,.36,.17);g.fillStyle='#e2452f';g.fill();ink(g,lw)}
 p.after&&p.after(g,{hd:[hd[0],-hd[1]],neck:[neck[0],-neck[1]],T,lw})}
export{gait}from'./motion.js';
