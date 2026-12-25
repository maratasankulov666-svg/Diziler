// ДЕД — главный герой №2. Всё волосяное и кепка построены в 3D на шаре головы, поэтому поворачиваются вместе с ней.
import{cl,mix,nz}from'./util.js';import{eye,mouth,EC}from'./looks.js';
const I='#2c0865',D=Math.PI/180,H0='#cbc2d8',H1='#f4f1f8',H2='#aaa0ba',HL='#8d82a3';
const ink=(g,w,c=I)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const poly=(g,p,close=1)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));close&&g.closePath()};
// гладкая кривая через точки
const spl=(g,p,mv=1)=>{if(mv)g.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}};
export function dedHead(g,x,y,f,P,lw,t=0){const yaw=(f.yaw||0)*D,pit=(f.pitch||0)*D,cp=Math.cos(pit),sp=Math.sin(pit),cy=Math.cos(yaw),sy=Math.sin(yaw),ay=Math.abs(f.yaw||0);
 g.save();g.translate(x,y);g.rotate((f.tilt||0)*D);const sq=f.sq||0;g.scale(1+sq*.5,1-sq);g.lineCap='round';g.lineJoin='round';
 const R=(X,Y,Z)=>{const a=X*cy+Z*sy,b=Z*cy-X*sy;return[a,-(Y*cp+b*sp),b*cp-Y*sp]},S=(lo,la,r=1)=>{lo*=D;la*=D;return R(r*Math.cos(la)*Math.sin(lo),r*Math.sin(la),r*Math.cos(la)*Math.cos(lo))},
  limb=(q,r=1)=>{if(q[2]>=0)return q;const h=Math.hypot(q[0],q[1])||1;return[q[0]/h*r,q[1]/h*r,0]};
  // точки за горизонтом прижать к краю головы
 const pull=(q,r)=>{const k=cl(-q[2]*4,0,1),h=Math.hypot(q[0],q[1])||1;return k?[mix(q[0],q[0]/h*r,k),mix(q[1],q[1]/h*r,k),q[2]]:q};
 const jaw=(f.open||0)*.07,sw=nz(t*1.1,7)*.02,smile=f.mouth=='smirk'||f.mouth=='smile'||f.happy?1:0;
 // --- борода: верхний край на щеках, нижний — пряди с объёмом вперёд и вниз
 // r3: точки, ушедшие за край, прижаты к СВОЕМУ краю — иначе борода рвётся через лицо на поворотах 100–130°
 const Sb=P.r3?(lo,la,r)=>S(cl(lo+(f.yaw||0),-90,90)-(f.yaw||0),la,r):S;
 const beard=()=>{const top=[[-80,14],[-73,-2],[-63,-16],[-49,-25],[-35,-26],[-21,-21],[-8,-17],[8,-17],[21,-21],[35,-26],[49,-25],[63,-16],[73,-2],[80,14]].map(([a,b])=>limb(Sb(a,b,1.015)));
  const tips=[[-82,-14,1.06,.0],[-66,-33,1.1,.05],[-47,-47,1.12,.12],[-27,-56,1.14,.21],[-6,-60,1.15,.31],[15,-58,1.14,.25],[35,-52,1.13,.16],[55,-41,1.11,.08],[73,-25,1.08,.02],[84,-10,1.05,0]];
  const V=([a,b,r,d],k=1)=>{const q=Sb(a,b,r*k);return pull([q[0]+sw*d*4,q[1]+d*cp*k+jaw*Math.cos(a*D),q[2]],1.02)};
  const T=tips.map(q=>V(q)),N=tips.slice(1).map((q,i)=>{const p=tips[i];return V([(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2-.055,(p[3]+q[3])/2-.035])});
  const path=()=>{g.beginPath();spl(g,top);let q=T[T.length-1];g.quadraticCurveTo((top[top.length-1][0]+q[0])/2+.03*Math.sign(q[0]||1),(top[top.length-1][1]+q[1])/2,q[0],q[1]);
   for(let i=T.length-2;i>=0;i--){const n=N[i],p=T[i],o=T[i+1];g.quadraticCurveTo(mix(o[0],n[0],.55),mix(o[1],n[1],.1)+.012,n[0],n[1]);g.quadraticCurveTo(mix(n[0],p[0],.35),mix(n[1],p[1],.95)+.02,p[0],p[1])}
   g.quadraticCurveTo((T[0][0]+top[0][0])/2-.03,(T[0][1]+top[0][1])/2,top[0][0],top[0][1]);g.closePath()};
  path();g.fillStyle=H0;g.fill();g.save();path();g.clip();
  const c=Sb(0,-30),z=g.createRadialGradient(c[0]*.7+.1,c[1]-.05,.08,c[0]*.6,c[1]+.05,1.05);z.addColorStop(0,H1);z.addColorStop(.45,'rgba(240,236,246,.6)');z.addColorStop(1,'rgba(160,147,184,.5)');g.fillStyle=z;g.fillRect(-2,-1,4,3.4);
  // пряди: от щеки к кончикам, вперемешку тёмные и светлые
  const root=a=>{const k=Math.abs(a);return Sb(a,k<12?-30:k<40?-33:k<62?-26:-10,1.03)};
  tips.forEach((q,i)=>{for(const[o,cx,w]of[[-5,HL,.032],[4,'#ffffff',.045]]){const a=root(q[0]*.93+o),b=V([q[0]+o*.5,q[1],q[2],q[3]],.96),m=V([q[0]*.97+o,mix(q[1],-24,.45),q[2],q[3]*.3],1);if(a[2]<-.1&&b[2]<-.1)continue;g.beginPath();g.moveTo(mix(a[0],m[0],.35),mix(a[1],m[1],.35));g.quadraticCurveTo(m[0]+.02*(i%2?1:-1),m[1],mix(m[0],b[0],.82),mix(m[1],b[1],.82));g.globalAlpha=cx=='#ffffff'?.85:.55;ink(g,w,cx)}});
  for(let i=0;i<N.length;i++){const n=N[i],q=tips[i],a=V([(q[0]+tips[i+1][0])/2,(q[1]+tips[i+1][1])/2+9,1.08,.03]);g.globalAlpha=.8;g.beginPath();g.moveTo(n[0],n[1]);g.quadraticCurveTo(mix(n[0],a[0],.5)-.02,mix(n[1],a[1],.4),a[0],a[1]);ink(g,lw*.6)}
  // тень под усами
  g.globalAlpha=.5;const u=Sb(0,-34);g.beginPath();g.ellipse(u[0],u[1]+.03,.34,.12,0,0,7);g.fillStyle='#a99cc0';g.filter='none';g.globalAlpha=.28;g.fill();g.globalAlpha=1;g.restore();path();ink(g,lw);
 };
 const hair=()=>{for(const s of(sy>0?[1,-1]:[-1,1])){let v=[];for(let a=66;a<=181;a+=1)if(S(s*a,2,1)[2]>=0)v.push(a);if(v.length<3)continue;const a0=v[0],a1=v[v.length-1],r=1.03,bot=a=>a<92?mix(-4,-16,cl((a-76)/16,0,1)):mix(-16,-47,cl((a-92)/45,0,1))+3.2*Math.sin(a*.32);
  const e=[];if(a0<=67)for(const[a,b]of[[66,44],[65,34],[69,25],[66,15],[72,7],[75,-3]])a>=a0&&a<=a1&&e.push(limb(S(s*a,b,r),r));for(let a=Math.max(80,a0);a<=a1;a+=6)e.push(limb(S(s*a,bot(a),r),r));if(e.length<2)continue;const lim=[];for(let b=bot(a1);b<46;b+=7)lim.push(limb(S(s*a1,b,r),r));const up=[];for(let a=a1;a>=a0;a-=6)up.push(limb(S(s*a,46,r),r));if(a0>67)for(let b=46;b>bot(a0);b-=7)up.push(limb(S(s*a0,b,r),r));
  const pt=()=>{g.beginPath();spl(g,e);for(const q of[...lim,...up])g.lineTo(q[0],q[1]);g.closePath()};pt();g.fillStyle=H0;g.fill();g.save();pt();g.clip();
  const z=g.createLinearGradient(0,-.6,0,.7);z.addColorStop(0,'rgba(150,136,176,.55)');z.addColorStop(.45,'rgba(244,241,248,.55)');z.addColorStop(1,'rgba(170,158,190,.35)');g.fillStyle=z;g.fillRect(-2,-2,4,4);
  let i=0;for(let a=71;a<180;a+=9){const p=[];for(let b=44;b>=bot(a)+6;b-=7){const q=S(s*(a+(44-b)*.05),b,r);if(q[2]>.02)p.push(q)}if(p.length>2){g.beginPath();spl(g,p);g.globalAlpha=i%2?.5:.85;ink(g,i%2?.03:.04,i%2?HL:'#fff')}i++}g.globalAlpha=1;g.restore();
  g.beginPath();spl(g,e);ink(g,lw*.9);if(a1<175){g.beginPath();spl(g,[e[e.length-1],...lim]);ink(g,lw)}if(a0>67){g.beginPath();spl(g,[...up.slice(-8),e[0]]);ink(g,lw)}}};
 if(ay>112&&!P.r3)beard();
 // --- голова
 g.beginPath();g.arc(0,0,1,0,7);g.fillStyle='#fffdff';g.fill();g.save();g.clip();let q=g.createLinearGradient(-1,0,.6,0);q.addColorStop(0,'rgba(222,186,238,.95)');q.addColorStop(.5,'rgba(232,206,244,.55)');q.addColorStop(1,'rgba(232,206,244,.15)');g.beginPath();g.arc(0,0,1.2,0,7);g.arc(.16,.05,.99,0,7,true);g.fillStyle=q;g.fill('evenodd');
 // тень от козырька
 {const p=[];for(let a=-88;a<=88;a+=11){const c=S(a,23-3*Math.cos(a*D));if(c[2]>-.05)p.push(c)}if(p.length>2){g.beginPath();spl(g,p);g.lineTo(1.2,-1.2);g.lineTo(-1.2,-1.2);g.closePath();g.fillStyle='rgba(176,150,214,.42)';g.fill()}}
 // морщины
 const W=(pts,w=.03,al=.5)=>{const p=pts.map(([a,b])=>S(a,b));if(p.some(q=>q[2]<.12))return;g.beginPath();spl(g,p);g.globalAlpha=al;ink(g,w,'#7d6aa6');g.globalAlpha=1};
 for(const s of[-1,1]){W([[s*39,3],[s*46,8]]);W([[s*40,-1],[s*49,0]]);W([[s*39,-5],[s*46,-9]]);W([[s*14,-17],[s*21,-19.5],[s*28,-17.5]],.03,.42)}
 W([[-15,13.5],[-6,12],[4,13.2]],.028,.3);
 // глаза
 const lid=f.lid??.45,op=1-(f.blink||0),lx=f.look?.[0]||0,ly=f.look?.[1]||0;
 for(const s of[-1,1]){const e=S(s*20.5,-2.5);if(e[2]<.34)continue;g.save();g.translate(e[0],e[1]+.01);g.scale(cl(e[2]*1.12,.16,1)*.95,.95);eye(g,f,lid,op,lx,ly,s);g.restore()}
 g.restore();g.beginPath();g.arc(0,0,1,0,7);ink(g,lw*1.12);
 hair();
 // уши
 for(const s of[-1,1]){const e=S(s*91,-5,1.0);if(e[2]<.1)continue;g.save();g.translate(e[0],e[1]);g.scale(cl(e[2]*1.2,.35,1)*(e[0]*s<0?-1:1)*s,1);g.beginPath();g.moveTo(.07,-.12);g.bezierCurveTo(.02,-.24,-.17,-.22,-.16,-.04);g.bezierCurveTo(-.15,.08,-.07,.1,-.05,.16);g.bezierCurveTo(-.02,.23,.08,.2,.07,.1);g.closePath();g.fillStyle='#fdf6ff';g.fill();ink(g,lw*.85);g.beginPath();g.moveTo(.0,-.11);g.bezierCurveTo(-.09,-.14,-.11,-.03,-.03,.04);ink(g,lw*.5);g.restore()}
 if(ay<=112||P.r3&&ay<121)beard();
 // --- рот и усы
 const m=S(f.mx||0,-33,1.06);if(m[2]>.02&&ay<100){const o=f.open||0;g.save();g.translate(m[0]*.97,m[1]+.015);g.scale(cl(m[2]*1.25,.6,1),1);if(o>.12||f.mouth=='big')mouth(g,f.mouth,o);else{g.beginPath();g.moveTo(-.13,.0);g.quadraticCurveTo(0,.075+smile*.05,.13,0);ink(g,.065,EC)}g.restore()}
 for(const s of(sy>0?[1,-1]:[-1,1])){const l=smile*3+(f.open||0)*2,A=[[0,-14],[s*10,-13.5],[s*21,-18+l],[s*32,-25+l],[s*41,-23+l*1.4],[s*45,-17+l*1.5]],B=[[s*43,-28+l*1.2],[s*33,-34+l],[s*21,-33+l*.5],[s*9,-28],[0,-24.5]];const c=S(s*20,-24,1.1);if(c[2]<-.05)continue;const a=A.map(q=>pull(S(q[0],q[1],1.1),.985)),b=B.map(q=>pull(S(q[0],q[1],1.12),.985)),pt=()=>{g.beginPath();spl(g,a);spl(g,[a[a.length-1],...b],0);g.closePath()};
  pt();const z=g.createLinearGradient(0,c[1]-.2,0,c[1]+.2);z.addColorStop(0,'#ffffff');z.addColorStop(1,'#d9d1e4');g.fillStyle=z;g.fill();g.save();pt();g.clip();for(const[k,al,cc]of[[.33,.5,HL],[.62,.5,HL]]){const p=[1,2,3,4].map(i=>{const u=a[i],v=b[4-i]||b[0];return[mix(u[0],v[0],k),mix(u[1],v[1],k)]});g.beginPath();spl(g,p);g.globalAlpha=al;ink(g,.026,cc)}g.restore();g.globalAlpha=1;pt();ink(g,lw*.85)}
 // --- брови: густые, с торчащими волосками
 for(const s of[-1,1]){const i=s<0?0:1,b=(f.brow||[0,0])[i],an=(f.browA||[0,0])[i],w=S(s*21,11.5+b*4.5,1.03);if(w[2]<.3)continue;g.save();g.translate(w[0],w[1]);g.scale(cl(w[2]*1.12,.3,1)*s,1);g.rotate(an*.42);const k=cl(b*1.4,0,1);g.beginPath();g.moveTo(-.23,.045);g.quadraticCurveTo(-.24,-.05,-.12,-.075-.02*k);g.quadraticCurveTo(.04,-.12-.05*k,.17,-.08-.03*k);g.lineTo(.285,-.085+.01*k);g.lineTo(.245,-.025+.02*k);g.lineTo(.315,.0+.04*k);g.lineTo(.24,.02+.05*k);g.lineTo(.26,.075+.05*k);g.quadraticCurveTo(.12,.02,.0,.02-.02*k);g.quadraticCurveTo(-.12,.03,-.23,.045);g.closePath();g.fillStyle='#a89dbb';g.fill();ink(g,lw*.72);g.globalAlpha=.8;for(const q of[-.08,.05,.16]){g.beginPath();g.moveTo(q-.05,.005);g.lineTo(q+.03,-.06-.03*k);ink(g,.022,'#efeaf5')}g.globalAlpha=1;g.restore()}
 // --- кепка: купол-эллипсоид на ободе + козырёк
 // --- без кепки: лысина с бликом и три волоска
 if(f.nocap){const g0=S(-28,58);if(g0[2]>.1){g.save();g.beginPath();g.ellipse(g0[0],g0[1],.24,.1,-.35,0,7);g.globalAlpha=.75;g.fillStyle='#fff';g.fill();g.restore()}for(const[a0,b0]of[[-8,86],[4,88],[15,85]]){const q=R(Math.cos(b0*D)*Math.sin(a0*D),Math.sin(b0*D),Math.cos(b0*D)*Math.cos(a0*D));g.beginPath();g.moveTo(q[0],q[1]);g.quadraticCurveTo(q[0]+a0*.008,q[1]-.22,q[0]+a0*.03+.06*Math.sin(t*2+a0),q[1]-.3);ink(g,.075);ink(g,.03,H1)}g.restore();return}
 const RX=1.02,Y0=.51+.05*cl(Math.max(...(f.brow||[0])),0,1),C=(a,b,k=1)=>{a*=D;b*=D;const c=Math.pow(Math.cos(b),.62);return R(RX*k*c*Math.sin(a),Y0-.0+Math.sin(b)*.73*k+.05*Math.cos(a)*c,RX*k*c*Math.cos(a)+.06)};
 const ring=[];for(let a=-180;a<=180;a+=6)ring.push([a,C(a,0)]);
 const dome=()=>{const p=[];for(let u=0;u<=36;u++){const a=Math.PI*u/36,b=Math.sin(a),c=-Math.cos(a);p.push([Math.sign(c)*Math.pow(Math.abs(c),.72)*RX*1.03+sy*.07*b,-(Y0*cp+Math.pow(b,.8)*.75+.02)-sp*.05*b])}const lo=[];for(let u=-90;u<=90;u+=6)lo.push(C(u-(f.yaw||0),0));g.beginPath();spl(g,p);spl(g,[p[p.length-1],...lo.reverse(),p[0]],0);g.closePath()};
 dome();g.fillStyle=P.hat;g.fill();g.save();dome();g.clip();
 const run=(fn,a,b,st)=>{let on=0;g.beginPath();for(let u=a;u<=b;u+=st){const q=fn(u);if(q[2]>-.02){on?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);on=1}else on=0}};
 for(const[o,cc,w,al]of[[0,'#4a2f22',.055,.42],[7,'#e7a35a',.03,.5],[-6,'#2f5a48',.022,.55]]){for(let a=0;a<360;a+=30){run(b=>C(a+o,b),0,88,6);g.globalAlpha=al;ink(g,w,cc)}for(const b of[12,32,52,70]){run(a=>C(a,b+o*.8),-180,180,6);g.globalAlpha=al;ink(g,w,cc)}}
 g.globalAlpha=1;q=g.createLinearGradient(-1.1,0,1.1,-.5);q.addColorStop(0,'rgba(52,22,44,.55)');q.addColorStop(.32,'rgba(52,22,44,.05)');q.addColorStop(.62,'rgba(255,214,150,.28)');q.addColorStop(1,'rgba(52,22,44,.15)');g.fillStyle=q;g.fillRect(-2,-2,4,3);
 for(const a of[0,60,120,180,240,300]){run(b=>C(a,b),0,86,6);g.globalAlpha=.7;ink(g,lw*.55)}g.globalAlpha=1;g.restore();
 dome();ink(g,lw);{const b=C(0,90);if(b[2]>-.6){g.beginPath();g.ellipse(b[0]+sy*.05,b[1]-.045,.1,.05,0,0,7);g.fillStyle=P.hat2;g.fill();ink(g,lw*.7)}}
 if(cy>-.45){const inn=[],out=[];for(let a=-66;a<=66;a+=6){const k=Math.pow(Math.cos(a/66*Math.PI/2),.6),c=C(a,0),r=a*D;inn.push(C(a,3,1.005));out.push(R(RX*Math.sin(r)*1.02,Y0-.01-.13*k,(RX+.42*k)*Math.cos(r)+.06))}
  const pt=()=>{g.beginPath();spl(g,inn);spl(g,[inn[inn.length-1],...out.slice().reverse(),inn[0]],0);g.closePath()};pt();g.fillStyle=P.hat2;g.fill();g.save();pt();g.clip();const z=g.createLinearGradient(-1,0,1,0);z.addColorStop(0,'rgba(40,14,40,.45)');z.addColorStop(.55,'rgba(255,190,120,.28)');z.addColorStop(1,'rgba(40,14,40,.1)');g.fillStyle=z;g.fillRect(-2,-2,4,4);const md=inn.map((a,i)=>[mix(a[0],out[i][0],.72),mix(a[1],out[i][1],.72)]);g.beginPath();spl(g,md);g.setLineDash([.06,.05]);g.lineCap='butt';ink(g,.024,'#e7a35a');g.setLineDash([]);g.restore();g.lineCap='round';pt();ink(g,lw)}
 for(const d of f.drops||[]){const c=S(d[0],d[1],1.03),k=d[2]||1;if(c[2]<.1)continue;g.beginPath();g.moveTo(c[0],c[1]-.09*k);g.quadraticCurveTo(c[0]+.06*k,c[1]+.01,c[0],c[1]+.06*k);g.quadraticCurveTo(c[0]-.06*k,c[1]+.01,c[0],c[1]-.09*k);g.fillStyle='rgba(170,222,255,.95)';g.fill();ink(g,lw*.4,'rgba(60,90,190,.8)')}
 g.restore()}
// --- одежда: вязаный жилет поверх клетчатой рубахи, цепочка часов
export function dedVest(g,T,N,P,hw,fx,lw,back){const L=(p,w,c=I,al=1)=>{g.globalAlpha=al;g.beginPath();spl(g,p);ink(g,w,c);g.globalAlpha=1};
 // косы-зигзаги
 for(const x of[-.78,-.5,.5,.78].concat(back?[-.2,.2]:[])){const p=[];for(let i=0;i<=16;i++)p.push(T(x*hw+(i%2?.05:-.05)+fx*.6*(1-Math.abs(x)),.98-i*.055));g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.globalAlpha=.6;ink(g,.03,P.vest2);g.globalAlpha=1;g.save();g.translate(.035,0);g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.globalAlpha=.5;ink(g,.022,'#5fa37c');g.restore()}
 g.globalAlpha=1;if(back)return;
 // ворот: рубаха в клетку, кант, уголки воротника
 const V=()=>{g.beginPath();g.moveTo(...T(fx-.42,1.06));g.lineTo(...T(fx,.5));g.lineTo(...T(fx+.42,1.06));g.closePath()};V();g.fillStyle=P.top;g.fill();g.save();V();g.clip();for(let i=-4;i<5;i++){L([T(fx+i*.11,1.1),T(fx+i*.11,.4)],.035,P.top2,.8);L([T(fx-.6,.5+i*.07+.28),T(fx+.6,.5+i*.07+.28)],.035,P.top2,.8)}g.restore();
 for(const[w,c]of[[.13+lw,I],[.13-lw*.3,'#3d8460']]){g.beginPath();g.moveTo(...T(fx-.44,1.04));g.lineTo(...T(fx,.49));g.lineTo(...T(fx+.44,1.04));ink(g,w,c)}
 for(const s of[-1,1]){g.beginPath();g.moveTo(...T(fx+s*.05,.98));g.lineTo(...T(fx+s*.42,1.04));g.lineTo(...T(fx+s*.38,.8));g.closePath();g.fillStyle=P.hi;g.fill();ink(g,lw*.75)}
 L([T(fx,.47),T(fx,-.1)],lw*.85);for(const y of[.38,.25,.12]){g.beginPath();g.arc(...T(fx+.1,y),.058,0,7);g.fillStyle='#c98b3c';g.fill();ink(g,lw*.55);g.beginPath();g.arc(T(fx+.085,y)[0],T(0,y+.008)[1],.018,0,7);g.fillStyle='#ffe3a8';g.fill()}
 for(const s of[-1,1]){const x=fx+s*.52;g.beginPath();const p=[T(x-.21,.3),T(x+.21,.3),T(x+.2,.12),T(x-.2,.12)];p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=P.vest;g.fill();ink(g,lw*.7);g.beginPath();g.moveTo(...T(x-.21,.285));g.lineTo(...T(x+.21,.285));ink(g,.07,P.vest2);L([T(x-.21,.262),T(x+.21,.262)],lw*.45)}
 // цепочка часов
 const c=[T(fx+.1,.25),T(fx+.26,.185),T(fx+.42,.215),T(fx+.5,.285)];L(c,.05+lw*.55);L(c,.045,'#ffcf4a');g.setLineDash([.03,.045]);L(c,.045,'#c98b1f');g.setLineDash([])}
export function boot(g,P,k,d,lw){const f=.4+.26*d,b=-.31;const sh=()=>{g.beginPath();g.moveTo(k*b,0);g.lineTo(k*b,-.46);g.lineTo(k*(.16+.04*d),-.46);g.quadraticCurveTo(k*(.17+.08*d),-.31,k*(.27+.1*d),-.28);g.quadraticCurveTo(k*f*1.04,-.25,k*f,0);g.closePath()};sh();g.fillStyle='#7a4a2c';g.fill();g.save();sh();g.clip();g.globalAlpha=.6;g.fillStyle='#b97843';g.beginPath();g.ellipse(k*f*.68,-.2,.13,.05,k*.3,0,7);g.fill();g.globalAlpha=1;for(const q of[0,.08,.16]){g.beginPath();g.moveTo(k*(.0+q*.6),-.4+q);g.lineTo(k*(.17+q*.9),-.38+q*.85);ink(g,.035,'#ffd58a')}g.fillStyle='#2b1712';g.fillRect(-1,-.1,2,.12);g.restore();g.beginPath();g.moveTo(k*b,-.1);g.lineTo(k*f,-.1);ink(g,lw*.5);sh();ink(g,lw)}
