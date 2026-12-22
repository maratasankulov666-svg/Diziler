// Рисованные персонажи: суставы в 3D (поворот yaw настоящий), формы — вектор на canvas. Единицы — метры, y вверх.
const {sin,cos,abs,PI,max,min,hypot,atan2,sign}=Math;
export const clamp=(x,a=0,b=1)=>max(a,min(b,x)), lerp=(a,b,k)=>a+(b-a)*k, sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const memo=new Map();
/** l<0 — в холодную тень, l>0 — в тёплый свет */
export const tone=(h,l)=>{l=Math.round(l*24)/24;const k=h+l;let r=memo.get(k);if(r)return r;const c=hex(h),t=l<0?[c[0]*.36+20,c[1]*.22+8,c[2]*.42+44]:[min(255,c[0]*1.12+70),min(255,c[1]*1.03+36),min(255,c[2]*1.0+26)];
  const a=abs(l);r=`rgb(${c.map((v,i)=>Math.round(lerp(v,min(255,t[i]),a))).join()})`;memo.set(k,r);return r};
const rotY=(p,a)=>[p[0]*cos(a)+p[2]*sin(a),p[1],-p[0]*sin(a)+p[2]*cos(a)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const ik=(a,b,l1,l2,dir)=>{let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=hypot(...d)||1e-4;const m=(l1+l2)*.985;if(L>m){b=a.map((v,i)=>v+d[i]*m/L);d=d.map(v=>v*m/L);L=m}
  const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(max(0,l1*l1-x*x)),u=d.map(v=>v/L),k=dir[0]*u[0]+dir[1]*u[1]+dir[2]*u[2];let n=dir.map((v,i)=>v-u[i]*k);const nl=hypot(...n)||1;
  return [a,a.map((v,i)=>v+u[i]*x+n[i]/nl*h),b]};
/** труба переменной толщины по кривой через сустав */
function tube(c,P,W,col,sh=.45){const N=14,L=[],R=[],M=[];const q=(i,u)=>{const a=P[0][i],m=P[1][i],b=P[2][i],cc=2*m-.5*(a+b),k=lerp(cc,m,.45);return (1-u)*(1-u)*a+2*u*(1-u)*k+u*u*b};
  for(let i=0;i<=N;i++){const u=i/N,x=q(0,u),y=q(1,u),dx=q(0,u+.01)-q(0,u-.01),dy=q(1,u+.01)-q(1,u-.01),l=hypot(dx,dy)||1,w=u<.5?lerp(W[0],W[1],u*2):lerp(W[1],W[2],u*2-1);
    L.push([x-dy/l*w,y+dx/l*w]);R.push([x+dy/l*w,y-dx/l*w]);M.push([x,y])}
  const path=(A,B)=>{c.beginPath();A.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));for(let i=B.length;i--;)c.lineTo(...B[i]);c.closePath()};
  c.fillStyle=tone(col,0);path(L,R);c.fill();for(const i of[0,N]){c.beginPath();c.arc(M[i][0],M[i][1],W[i?2:0],0,7);c.fill()}
  const dark=(L[7][0]+L[7][1]*.3>R[7][0]+R[7][1]*.3)?L:R;c.fillStyle=tone(col,-sh);path(M,dark);c.fill()}
const blob=(c,x,y,rx,ry,a=0)=>{c.beginPath();c.ellipse(x,y,max(.001,rx),max(.001,ry),a,0,7)};
/** колокол юбки/туники из освещённых складок */
function bell(c,o){const{x0,y0,r0,x1,y1,r1,col,yaw,tw=0,pl=9,amp=.12,n=40,rows=4,t=0,hem,wave=.02,sq=.24,band}=o;
  const pt=(a,v)=>{const e=v*v*.55+v*.45,pa=a-yaw+tw*v*v,r=lerp(r0,r1,e)*(1+amp*v*sin(pl*pa)),X=lerp(x0,x1,v*v),Y=lerp(y0,y1,v)+v*v*wave*sin(3*pa+t);return[X+cos(a)*r,Y-sin(a)*r*sq*v]};
  // изнанка
  c.beginPath();for(let i=0;i<=n;i++){const p=pt(PI+PI*i/n,1);i?c.lineTo(...p):c.moveTo(...p)}for(let i=0;i<=n;i++){c.lineTo(...pt(PI*i/n,1))}c.closePath();c.fillStyle=tone(hem||col,-.8);c.fill();
  o.under&&o.under();
  c.lineWidth=.006;
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n,v=j/rows,w=(j+1)/rows,m=(a+b)/2,pa=m-yaw+tw*w*w;
    const f=cos(pl*pa)*amp*5.2*w, l=clamp(-cos(m)*.62+.02+f*.55-.18*(1-w),-.8,.72);
    const k=band&&w>.86?band:col;
    c.fillStyle=c.strokeStyle=tone(k,l);const A=pt(a,v),B=pt(b,v),C=pt(b,w),D=pt(a,w);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.lineTo(...D);c.closePath();c.fill();c.stroke()}
  if(o.front){const F=o.front,m=10;for(let j=0;j<rows*2;j++){const v=j/rows/2*F.v,w=(j+1)/rows/2*F.v;for(let i=0;i<m;i++){const A=(u,q)=>yaw-tw*q*q+PI/2+(u*2-1)*F.w,nz=x=>x-2*PI*Math.floor((x+PI/2)/(2*PI)),a0=nz(A((i+.5)/m,w)),d=A((i+.5)/m,w)-a0;if(a0<0||a0>PI)continue;
    const cl=x=>clamp(x-d,0,PI),l=clamp(-cos(a0)*.5+.08+cos(pl*(a0-yaw+tw*w*w))*amp*3*w,-.7,.6);c.fillStyle=c.strokeStyle=tone(F.col,l);c.beginPath();c.moveTo(...pt(cl(A(i/m,v)),v));c.lineTo(...pt(cl(A((i+1)/m,v)),v));c.lineTo(...pt(cl(A((i+1)/m,w)),w));c.lineTo(...pt(cl(A(i/m,w)),w));c.closePath();c.fill();c.stroke()}}}
}
function hand(c,E,H,skin,open){const a=atan2(H[1]-E[1],H[0]-E[0]);c.save();c.translate(H[0],H[1]);c.rotate(a);c.fillStyle=tone(skin,0);blob(c,.025,0,.042,.032);c.fill();
  c.strokeStyle=tone(skin,0);c.lineCap="round";c.lineWidth=.017;for(let i=0;i<4;i++){const f=(i-1.5)*.24*open;c.beginPath();c.moveTo(.045,(i-1.5)*.013);c.lineTo(.045+cos(f)*.05,(i-1.5)*.013+sin(f)*.05);c.stroke()}
  c.lineWidth=.018;c.beginPath();c.moveTo(.015,.02);c.lineTo(.045,.058);c.stroke();c.restore()}

export const HERO={sex:"f",skin:"#f3bd97",hair:"#b4491f",dress:"#d3152f",bodice:"#7d0f2b",sleeve:"#fff0d8",apron:"#ffe9c4",hem:"#ffb63d",hat:"kerchief",hatc:"#fff4e2",braids:1,hero:1,h:1,eye:"#2f8f6b"};
const SK=["#f3c19b","#eab089","#f7cdae","#dc9f78","#c98a63"],HA=["#6b3a1f","#3a2420","#c98a3a","#8d4a22","#dcb35e","#7a7078"],
 DR=["#e8842a","#1f8f8a","#f2b632","#3d63c9","#8a3fa8","#e2577a","#4f9a3c","#c93f2a","#2aa6c4","#f0d9a8"],
 HF=["wimple","coif","kerchief","none"],HM=["hood","feather","cap","straw","none"];
export function spec(i){const r=k=>{const x=sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)},p=(A,k)=>A[Math.floor(r(k)*A.length)],sex=r(1)<.5?"f":"m",d=p(DR,2);let e=p(DR,3);if(e===d)e=DR[(DR.indexOf(d)+3)%DR.length];
  return{sex,skin:p(SK,4),hair:p(HA,5),dress:d,bodice:e,sleeve:r(6)<.5?"#fbeed6":e,apron:r(7)<.6?"#f8ead0":null,hem:r(8)<.6?p(DR,9):null,hat:p(sex=="f"?HF:HM,10),hatc:sex=="f"?p(["#fff4e2","#f7dcb0","#cfe6ea"],11):p(DR,12),braids:sex=="f"&&r(13)<.5,beard:sex=="m"&&r(14)<.45,h:.93+.14*r(15),fat:.95+.28*r(16),hose:p(DR,17),hose2:r(18)<.4?p(DR,19):null,style:Math.floor(r(20)*5),eye:p(["#4a6fae","#5a7a3a","#6b4326"],21)}}

/** b — время в долях (удар = прыжок), e — выражение {tired, fear, mouth} */
export function pose(s,b,{style=s.style||0,yaw=0,energy=1,e={}}={}){
  const w=PI*b,hop=abs(sin(w))**.8*.075*energy,L=sin(w),sl=sin(w/2),c2=cos(w/2);
  const P={hop,yaw,lean:.07*L*energy,sway:.05*L*energy,headTilt:-.13*L*energy+(e.headTilt||0),headYaw:yaw+.35*sl+(e.headYaw||0),e,b,tw:0,energy};
  const up=max(0,L),dn=max(0,-L);P.fl=[-.1-.05*up,.0+.2*up*energy,.05+.16*up];P.fr=[.1+.05*dn,.0+.2*dn*energy,.05+.16*dn];
  const A={0:[[-.42+.06*L,1.78+.07*L,.08],[.42+.06*L,1.78-.07*L,.08]],1:[[-.24,.98,.06],[.40+.1*L,1.80+.05*sl,.1]],
    2:[[-.44,1.22+.26*L,.2],[.44,1.22-.26*L,.2]],3:[[-.60,1.42+.09*L,.05],[.60,1.42-.09*L,.05]],5:[[-.25+.05*L,.80,.10],[.25+.05*L,.80,.10]],6:[[-.12,1.24,.24],[.24,.84,.12]],4:[[-.30-.1*L,1.70+.1*L,.2],[.55,1.15+.15*L,.12]]}[style];
  P.hl=A[0];P.hr=A[1];return P}
export function mixPose(A,B,k){if(k<=0)return A;if(k>=1)return B;const m=(a,b)=>Array.isArray(a)?a.map((v,i)=>lerp(v,b[i],k)):lerp(a,b,k),P={...B};for(const q of["hop","lean","sway","headTilt","energy","hl","hr","fl","fr"])P[q]=m(A[q],B[q]);return P}
export function draw(c,s,P){
  const Y=P.yaw,fat=s.fat||1,f=s.sex=="f",off=[P.sway,P.hop,0],hero=s.hero,e=P.e,t=P.b;
  const R=p=>{const q=rotY(p,Y);return[q[0]+P.sway*(p[1]/1.2)+P.lean*(p[1]-.8)*.6,q[1]+P.hop,q[2]]};
  const F=p=>{const q=rotY(p,Y);return[q[0],q[1]+P.hop*.55,q[2]]};
  const sh=f?.155:.185*fat, SL=R([-sh,1.27,0]),SR=R([sh,1.27,0]);
  const aim=(S,h,sx)=>{const T=R(h);return ik(S,T,.285,.28,rotY([sx*.5,-1,-.35],Y))};
  const AL=aim(SL,P.hl,-1),AR=aim(SR,P.hr,1);
  const leg=(sx,ft)=>{const H=R([sx*.085,.80,0]),A=F([ft[0],ft[1]+.07,ft[2]]);return ik(H,A,.40,.40,rotY([sx*.25,0,1],Y))};
  const legs=[[leg(-1,P.fl),0],[leg(1,P.fr),1]].sort((a,b)=>a[0][1][2]-b[0][1][2]);
  const drawLeg=([G,k])=>{const col=f?(hero?s.skin:"#e9d6bd"):(k&&s.hose2||s.hose);tube(c,G,f?[.06,.052,.034]:[.085,.066,.042],col,.5);const A=G[2],d=rotY([k?.35:-.35,0,1],Y);
    c.save();c.translate(A[0],A[1]-.03);c.fillStyle=tone(hero?"#c41230":"#5a3423",0);blob(c,d[0]*.06,-.012,.045+abs(d[0])*.055,.036);c.fill();c.fillStyle=tone(hero?"#c41230":"#5a3423",-.6);c.fillRect(d[0]*.06-.05-abs(d[0])*.05,-.05,.1+abs(d[0])*.1,.012);c.restore()};
  const arm=(A)=>{const puff=f?1:1;tube(c,A,f?[.068,.062,.034]:[.072*fat,.056,.042],s.sleeve,.5);
    const m=A[1],h=A[2],x=lerp(m[0],h[0],.86),y=lerp(m[1],h[1],.86),a=atan2(h[1]-m[1],h[0]-m[0]);c.save();c.translate(x,y);c.rotate(a);c.fillStyle=tone(f?s.bodice:s.dress,0);c.beginPath();c.roundRect(-.028,-.045,.056,.09,.015);c.fill();c.restore();
    hand(c,m,h,s.skin,hero?1.3:1)};
  const arms=[AL,AR].sort((a,b)=>(a[1][2]+a[2][2])-(b[1][2]+b[2][2])), back=arms.filter(a=>a[2][2]+a[1][2]<-.02),front=arms.filter(a=>!back.includes(a));
  const N=R([0,1.34,0]),HC=[N[0]+P.headTilt*.16+P.lean*.02,N[1]+.205,0],hy=P.headYaw,fc=cos(hy);
  // ---- голова
  const HR=()=>{c.translate(HC[0],HC[1]);c.rotate(-P.headTilt)};
  const braid=(sx,behind)=>{if(!s.braids)return;const a=rotY([sx*.15,-.05,-.075],hy);if((a[2]<0)!=behind)return;const n=13;for(let i=0;i<n;i++){const u=i/(n-1),lag=t-u*.55,sw=sin(PI*lag)*.16*u+sx*u*(.05+.34*(P.fling||0)),x=a[0]+sw,y=a[1]-u*(.44-.26*(P.fling||0))+abs(sin(PI*lag))*.10*u*u;
      c.fillStyle=tone(s.hair,i%2?-.28:.08);blob(c,x,y,.036*(1-.45*u),.034,i%2?.5:-.5);c.fill();if(i==n-2){c.fillStyle=tone(hero?"#ffcf4a":s.dress,0);blob(c,x,y,.026,.018);c.fill()}}};
  const backHair=()=>{c.save();HR();if(f||s.hat=="none"){c.fillStyle=tone(s.hair,-.45);blob(c,-sin(hy)*.03,-.01,.172,.2);c.fill()}
    if(hero){c.lineCap="round";for(let i=0;i<9;i++){const u=(i-4)/4,sw=sin(PI*(t-.35)+u)*.06+(P.fling||0)*sign(u||1)*.12;c.strokeStyle=tone(s.hair,i%3?-.4:-.15);c.lineWidth=.045;c.beginPath();c.moveTo(u*.13,-.02);c.quadraticCurveTo(u*.19+sw*.4,-.16,u*.17+sw,-.29-.03*cos(i*2.1)+abs(sw)*.5);c.stroke()}}
    if(s.hat=="wimple"){c.fillStyle=tone(s.hatc,-.35);c.beginPath();c.moveTo(-.17,.06);c.quadraticCurveTo(-.25,-.2,-.2+.03*sin(PI*t),-.32);c.lineTo(.2+.03*sin(PI*t),-.32);c.quadraticCurveTo(.25,-.2,.17,.06);c.fill()}
    braid(-1,true);braid(1,true);c.restore()};
  const head=()=>{c.save();HR();const pt=(az,y)=>{const a=az+hy,k=Math.sqrt(max(0,1-(y/.21)**2*.6));return[sin(a)*.158*k,y,cos(a)]};
    // лицо
    c.beginPath();c.moveTo(-.152,.03);c.bezierCurveTo(-.158,.24,.158,.24,.152,.03);c.bezierCurveTo(.152,-.08,.09+sin(hy)*.03,-.185,sin(hy)*.035,-.188);c.bezierCurveTo(-.09+sin(hy)*.03,-.185,-.152,-.08,-.152,.03);
    c.fillStyle=tone(s.skin,0);c.fill();c.save();c.clip();c.fillStyle=tone(s.skin,-.24);blob(c,.135,-.05,.10,.26,.15);c.fill();c.fillStyle=tone(s.skin,-.2);c.fillRect(-.2,.085,.4,.03);
    if(fc>-.1){
      const ck=.55+.3*(e.tired||0);for(const q of[-.62,.62]){const p=pt(q,-.055);if(p[2]>0){const g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],.055);g.addColorStop(0,`rgba(232,70,60,${ck})`);g.addColorStop(1,"rgba(232,70,60,0)");c.fillStyle=g;blob(c,p[0],p[1],.055*max(.3,p[2]),.05);c.fill()}}
      if(s.beard){c.fillStyle=tone(s.hair,-.1);c.beginPath();const a=pt(-1.25,-.02),b=pt(1.25,-.02),m=pt(0,-.075);c.moveTo(...a.slice(0,2));c.quadraticCurveTo(m[0]-.07,-.05,m[0],m[1]+.018);c.quadraticCurveTo(m[0]+.07,-.05,b[0],b[1]);c.lineTo(.2,-.25);c.lineTo(-.2,-.25);c.fill()}
      const blink=e.blink??(((t*.37+(s.h*37))%2.3)<.09?1:0),op=clamp((1-blink)*(1-.42*(e.tired||0))+.12*(e.fear||0),.06,1.15);
      for(const q of[-.42,.42]){const p=pt(q,.018);if(p[2]<.12)continue;const w=.036*(.35+.65*p[2]),h=.047*op;
        if(e.tired){c.fillStyle=`rgba(120,50,90,${.38*e.tired})`;blob(c,p[0],p[1]-.034,w*1.15,.022);c.fill()}
        c.fillStyle="#fffaf0";blob(c,p[0],p[1],w,h);c.fill();c.save();blob(c,p[0],p[1],w,h);c.clip();const ix=p[0]+(e.lx||0)*.012+sin(hy)*.006,iy=p[1]+(e.ly||0)*.012,ir=.0245-(e.fear||0)*.004;
        c.fillStyle=s.eye;blob(c,ix,iy,ir,ir*1.08);c.fill();c.fillStyle="#1c0f1e";blob(c,ix,iy,ir*.56,ir*.6);c.fill();c.fillStyle="rgba(40,10,50,.22)";c.fillRect(p[0]-.05,p[1]+h*.45,.1,.05);c.fillStyle="#fff";blob(c,ix-.009,iy+.011,.0068,.0075);c.fill();blob(c,ix+.008,iy-.01,.0032,.0035);c.fill();c.restore();
        c.strokeStyle="#3b1522";c.lineCap="round";c.lineWidth=.0095;c.beginPath();c.ellipse(p[0],p[1]-.002,w*1.04,h*1.03,0,.18,PI-.18);c.stroke();
        if(f){const o=sign(q);c.lineWidth=.007;c.beginPath();c.moveTo(p[0]+o*w*.9,p[1]+h*.45);c.lineTo(p[0]+o*(w+.014),p[1]+h*.45+.014);c.stroke()}
        const o=sign(q),wr=(e.fear||0)*.015+(e.tired||0)*.007,by=p[1]+.068+(e.brow||0)*.02+(e.fear||0)*.012;c.strokeStyle=tone(s.hair,-.35);c.lineWidth=.0135;c.beginPath();c.moveTo(p[0]-o*w*.95,by+wr);c.quadraticCurveTo(p[0],by+.014,p[0]+o*w*1.15,by-.008-wr*.4);c.stroke()}
      const n=pt(0,-.035);if(n[2]>0){c.strokeStyle=tone(s.skin,-.5);c.lineWidth=.009;c.beginPath();const d=sin(hy)>=0?1:-1;c.moveTo(n[0]+d*.004,n[1]+.03);c.quadraticCurveTo(n[0]+d*.026,n[1]-.006,n[0]-d*.002,n[1]-.008);c.stroke();c.fillStyle="rgba(255,240,215,.6)";blob(c,n[0]-d*.004,n[1]+.004,.006,.008);c.fill()}
      const m=pt(0,-.098);if(m[2]>.05){const w=(.05-.012*(e.fear||0))*(.45+.55*m[2]),o=e.mouth??.5,sm_=(e.smile??.8);c.fillStyle="#6b1027";c.beginPath();c.moveTo(m[0]-w,m[1]+.016*sm_);c.quadraticCurveTo(m[0],m[1]+.004-.006*sm_+.014*(e.tired||0),m[0]+w,m[1]+.016*sm_);c.quadraticCurveTo(m[0]+w*.75,m[1]-.055*o-.008,m[0],m[1]-.06*o-.008);c.quadraticCurveTo(m[0]-w*.75,m[1]-.055*o-.008,m[0]-w,m[1]+.016*sm_);c.fill();
        c.save();c.clip();c.fillStyle="#fff6e8";c.fillRect(m[0]-.06,m[1]-.008,.12,.02);c.fillStyle="#e0525e";blob(c,m[0],m[1]-.062*o-.004,w*.6,.024);c.fill();c.restore()}
    }c.restore();
    // пот и слеза
    if(e.sweat)for(let i=0;i<3;i++){const u=(t*.45+i*.37)%1,p=pt([-.9,.75,-.2][i],.085-u*.17);if(p[2]>0){c.fillStyle=`rgba(205,238,255,${e.sweat*.95*(1-u*u)})`;blob(c,p[0],p[1],.0075,.012);c.fill()}}
    if(e.tear){const u=clamp(e.tear),p=pt(.44,-.028-u*.09);c.strokeStyle="rgba(215,240,255,.42)";c.lineWidth=.0055;c.beginPath();const q=pt(.42,-.022);c.moveTo(q[0],q[1]);c.lineTo(p[0],p[1]);c.stroke();c.fillStyle="#e4f6ff";blob(c,p[0],p[1],.0085,.0125);c.fill()}
    // волосы и убор
    const tx=sin(hy)*.03;
    if(fc<=-.1){c.fillStyle=tone(s.hair,-.15);blob(c,0,.0,.165,.2);c.fill()}
    else if(s.hat!="hood"&&s.hat!="wimple"){c.fillStyle=tone(s.hair,0);c.beginPath();c.moveTo(-.163,-.05);c.bezierCurveTo(-.2,.27,.2,.27,.163,-.05);c.bezierCurveTo(.15,.03,.14,.07,.1+tx,.1);const px=tx*2.2-.03;c.quadraticCurveTo(px+.06,.105,px,.15);c.quadraticCurveTo(px-.05,.09,-.1+tx,.09);c.bezierCurveTo(-.14,.07,-.15,.03,-.163,-.05);c.fill();
      c.strokeStyle=tone(s.hair,.4);c.lineWidth=.006;for(let i=0;i<4;i++){c.beginPath();c.moveTo(px-.01,.155+i*.006);c.quadraticCurveTo(-.09-.015*i,.155-i*.01,-.145-.004*i,.05-i*.016);c.stroke()}
      if(hero){c.strokeStyle=tone(s.hair,.05);c.lineWidth=.012;for(const q of[-1,1]){c.beginPath();c.moveTo(q*.13,.07);c.quadraticCurveTo(q*(.17+.02*sin(PI*t)),-.02,q*.145+.02*sin(PI*(t-.3)),-.11);c.stroke()}}}
    const H=s.hatc;
    if(s.hat=="kerchief"){c.fillStyle=tone(H,-.08);c.beginPath();c.moveTo(-.168,.045);c.bezierCurveTo(-.2,.29,.2,.29,.168,.045);c.bezierCurveTo(.12,.17,-.12,.17,-.168,.045);c.fill();c.fillStyle=tone(H,-.38);c.beginPath();c.moveTo(.168,.045);c.bezierCurveTo(.19,.2,.12,.235,.04,.225);c.bezierCurveTo(.1,.18,.13,.13,.168,.045);c.fill();if(hero){c.fillStyle=tone("#d3152f",0);for(let i=-3;i<=3;i++){blob(c,i*.042,.178-i*i*.0052,.0075,.0075);c.fill()}}}
    if(s.hat=="coif"){c.fillStyle=tone(H,0);c.beginPath();c.moveTo(-.17,-.09);c.bezierCurveTo(-.21,.28,.21,.28,.17,-.09);c.bezierCurveTo(.13,.13,-.13,.13,-.17,-.09);c.fill();c.strokeStyle=tone(H,-.4);c.lineWidth=.008;c.beginPath();c.moveTo(-.165,-.06);c.bezierCurveTo(-.14,.14,.14,.14,.165,-.06);c.stroke()}
    if(s.hat=="wimple"){c.fillStyle=tone(H,0);c.beginPath();c.moveTo(-.18,-.16);c.bezierCurveTo(-.22,.28,.22,.28,.18,-.16);c.bezierCurveTo(.15,.15,-.15,.15,-.18,-.16);c.fill();c.strokeStyle=tone(s.dress,0);c.lineWidth=.018;c.beginPath();c.moveTo(-.158,.07);c.bezierCurveTo(-.1,.155,.1,.155,.158,.07);c.stroke()}
    if(s.hat=="hood"){c.fillStyle=tone(H,0);c.beginPath();c.moveTo(-.18,-.17);c.bezierCurveTo(-.23,.3,.1,.27,.16,.24+.02*L_(t));c.quadraticCurveTo(.27,.2,.29+.03*sin(PI*(t-.3)),.04);c.quadraticCurveTo(.2,.13,.185,-.17);c.bezierCurveTo(.15,.16,-.15,.16,-.18,-.17);c.fill();c.fillStyle=tone(H,-.35);c.beginPath();c.moveTo(-.18,-.17);c.bezierCurveTo(-.17,.18,.17,.18,.185,-.17);c.bezierCurveTo(.15,.14,-.15,.14,-.18,-.17);c.fill()}
    if(s.hat=="cap"){c.fillStyle=tone(H,0);blob(c,-.02,.145,.2,.07,.12);c.fill();c.fillStyle=tone(H,-.4);c.beginPath();c.roundRect(-.16,.075,.32,.035,.015);c.fill()}
    if(s.hat=="feather"||s.hat=="straw"){const S=s.hat=="straw"?"#eec25a":H;c.fillStyle=tone(S,-.35);blob(c,0,.09,.265,.042,.05);c.fill();c.fillStyle=tone(S,0);c.beginPath();c.moveTo(-.145,.1);c.bezierCurveTo(-.13,.3,.12,.3,.145,.1);c.closePath();c.fill();blob(c,-.02,.1,.25,.026,.05);c.fill();c.fillStyle=tone(s.dress,-.1);c.fillRect(-.14,.108,.28,.026);
      if(s.hat=="feather"){c.fillStyle="#fff6e0";c.beginPath();c.moveTo(.1,.12);c.bezierCurveTo(.16,.3,.27,.33,.33+.03*sin(PI*t),.28);c.bezierCurveTo(.25,.25,.2,.17,.12,.11);c.fill()}}
    braid(-1,false);braid(1,false);c.restore()};
  // ---- сборка
  backHair();back.forEach(arm);
  const W=R([0,.98,0]),HI=R([0,.8,0]);
  const torso=()=>{const w=f?.125*fat:.17*fat,sx=lerp(1,.82,abs(sin(Y))),T=[SL[0],SR[0]].sort((a,b)=>a-b),mx=(T[0]+T[1])/2,tw=(f?.165:.2*fat)*sx,y1=N[1]-.045,y0=W[1]-.02;
    const body=()=>{c.beginPath();c.moveTo(mx-tw*.55,y1+.02);c.quadraticCurveTo(mx-tw,y1,mx-tw*1.03,y1-.07);c.quadraticCurveTo(W[0]-w*1.12,y1-.2,W[0]-w,y0);c.lineTo(W[0]+w,y0);c.quadraticCurveTo(W[0]+w*1.12,y1-.2,mx+tw*1.03,y1-.07);c.quadraticCurveTo(mx+tw,y1,mx+tw*.55,y1+.02);c.closePath()};
    body();c.fillStyle=tone(f?s.bodice:s.dress,0);c.fill();c.save();body();c.clip();c.fillStyle=tone(f?s.bodice:s.dress,-.45);blob(c,mx+tw*.95,y1-.15,tw*.7,.3);c.fill();
    const fx=mx+sin(Y)*tw*.95;if(cos(Y)>0){if(f){c.fillStyle=tone(s.sleeve,-.06);c.beginPath();c.moveTo(fx-tw*.62*cos(Y),y1+.04);c.quadraticCurveTo(fx,y1-.14,fx+tw*.62*cos(Y),y1+.04);c.fill();c.strokeStyle=hero?"#ffc94a":tone(s.sleeve,-.1);c.lineWidth=.009;for(let i=0;i<5;i++){const y=y1-.10-i*.036,d=.034*cos(Y);c.beginPath();c.moveTo(fx-d,y);c.lineTo(fx+d,y-.03);c.moveTo(fx+d,y);c.lineTo(fx-d,y-.03);c.stroke()}}
      else{c.strokeStyle=tone(s.bodice,0);c.lineWidth=.03;c.beginPath();c.moveTo(fx,y1+.05);c.lineTo(fx,y0);c.stroke();c.fillStyle="#ffd36b";for(let i=0;i<5;i++){blob(c,fx,y1-.05-i*.055,.009,.009);c.fill()}}}
    c.restore()};
  const neck=()=>{c.fillStyle=tone(s.skin,-.35);c.beginPath();c.moveTo(N[0]-.05,N[1]-.07);c.lineTo(N[0]+.05,N[1]-.07);c.lineTo(HC[0]+.045,HC[1]-.12);c.lineTo(HC[0]-.045,HC[1]-.12);c.fill()};
  const fl=P.flare||0;
  if(f){bell(c,{x0:W[0],y0:W[1]+.01,r0:.128*fat,x1:HI[0]*.3+P.sway*-1.1*P.energy,y1:.2+P.hop*1.35+fl*.17,r1:(.36+.03*abs(sin(PI*t)))*fat+fl*.2,col:s.dress,hem:s.hem||s.dress,band:s.hem,yaw:Y,tw:P.tw,t:PI*t,pl:hero?10:8,amp:.13-.05*fl,n:hero?84:26,rows:hero?16:5,wave:.028,front:s.apron&&{w:.62,col:s.apron,v:.75},under:()=>{c.save();c.beginPath();c.rect(-2,-1,4,1.3+P.hop*1.35+fl*.17);c.clip();legs.forEach(drawLeg);c.restore()}});
    c.strokeStyle=tone(hero?"#ffb63d":s.sleeve,-.1);c.lineWidth=.03;c.beginPath();c.ellipse(W[0],W[1]+.005,.13*fat,.022,0,PI,2*PI);c.stroke();torso()}
  else{legs.forEach(drawLeg);bell(c,{x0:W[0],y0:W[1]+.01,r0:.17*fat,x1:HI[0]*.6,y1:.6+P.hop*1.2,r1:.25*fat,col:s.dress,yaw:Y,t:PI*t,pl:7,amp:.1,n:22,rows:4,band:s.hem,wave:.015});torso();c.strokeStyle="#4a2a1c";c.lineWidth=.04;c.beginPath();c.moveTo(W[0]-.168*fat,W[1]);c.quadraticCurveTo(W[0],W[1]-.025,W[0]+.168*fat,W[1]);c.stroke();c.fillStyle="#ffcf5a";c.beginPath();c.roundRect(W[0]+sin(Y)*.12-.025,W[1]-.035,.05,.05,.01);c.fill()}
  neck();head();front.forEach(arm);
}
const L_=t=>sin(PI*t);
let T1,T2;const cv=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
/** персонаж + свет: холодная тень справа-снизу, тёплый контровой кант слева-сверху. Прямоугольник (x,y,w,h) на G; мир 1.7×2.2 м, стопы на 0.12 м */
export const CW=1.7,CH=2.25,CF=.12;
export function paint(G,x,y,w,h,s,P,{rim="#ffc65c",rimA=1,shade=.27}={}){
  if(!T1||T1.width<w||T1.height<h){T1=cv(Math.max(w,T1?.width||0),Math.max(h,T1?.height||0));T2=cv(T1.width,T1.height)}
  const c=T1.getContext("2d"),d=T2.getContext("2d");c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.clearRect(0,0,w,h);
  const k=h/CH*(s.h||1);c.setTransform(k,0,0,-k,w/2,h-CF/CH*h);c.lineJoin="round";draw(c,s,P);c.setTransform(1,0,0,1,0,0);
  c.globalCompositeOperation="source-atop";let g=c.createLinearGradient(w*.3,h*.2,w*.72,h*.95);g.addColorStop(0,"rgba(60,20,110,0)");g.addColorStop(1,`rgba(50,18,105,${shade})`);c.fillStyle=g;c.fillRect(0,0,w,h);
  // кант: силуэт минус сдвинутый силуэт
  const r=h/CH*.0115;d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation="source-over";d.clearRect(0,0,w,h);d.drawImage(T1,0,0,w,h,0,0,w,h);d.globalCompositeOperation="destination-out";d.drawImage(T1,0,0,w,h,r*1.05,r*.75,w,h);d.globalCompositeOperation="source-in";d.fillStyle=rim;d.fillRect(0,0,w,h);
  c.globalAlpha=rimA;c.drawImage(T2,0,0,w,h,0,0,w,h);c.globalAlpha=1;
  G.clearRect(x,y,w,h);G.drawImage(T1,0,0,w,h,x,y,w,h)}
