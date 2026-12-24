// БИСКВИТ — главный герой №3 (медведь, «собака»). Всё задано точками в 3D (x вправо, y вверх, z вперёд) и поворачивается на любой yaw.
// единица = радиус головы взрослого. p: {pose:'stand'|'sit'|'rear'|'sleep', yaw, cub:0..1, old:0..1, tag, legs:{fl,fr,hl,hr:[x,y,z]}, f:{yaw,pitch,tilt,lid,open,rage,happy,brow,browA,look,blink,ear}}
import{cl,mix,nz}from'./util.js';import{eye,EC}from'./looks.js';
const I='#2c0865',D=Math.PI/180;
const lerpC=(a,b,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const p=h(a),q=h(b);return`rgb(${p.map((v,i)=>mix(v,q[i],k)|0).join()})`};
const spl=(g,p,mv=1)=>{if(mv)g.moveTo(p[0][0],p[0][1]);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}};
const ink=(g,w,c=I)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
// выпуклая оболочка кругов [x,y,r] (экран, y вниз), по часовой, с верхней точки
function hull(C,n=44){const P=[];for(const[x,y,r]of C)for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),L=[],U=[];
 for(const p of P){while(L.length>1&&cr(L[L.length-2],L[L.length-1],p)<=0)L.pop();L.push(p)}for(const p of P.reverse()){while(U.length>1&&cr(U[U.length-2],U[U.length-1],p)<=0)U.pop();U.push(p)}
 const H=L.slice(0,-1).concat(U.slice(0,-1));let k=0;H.forEach((p,i)=>{if(p[1]<H[k][1])k=i});return H.slice(k).concat(H.slice(0,k))}
// n точек поровну по длине
function even(H,n){const Q=[...H,H[0]],S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const T=S[S.length-1],o=[];let j=0;for(let i=0;i<n;i++){const s=i/n*T;while(S[j+1]<s)j++;const k=(s-S[j])/(S[j+1]-S[j]||1);o.push([mix(Q[j][0],Q[j+1][0],k),mix(Q[j][1],Q[j+1][1],k)])}return o}
// мохнатый контур: клочки ложатся вниз; amp(x,y) — длина клочка
function fur(g,C,n,amp){const v=even(hull(C),n);g.moveTo(...v[0]);for(let i=0;i<n;i++){const a=v[i],b=v[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],A=amp(m[0],m[1])*[1.35,.7,1.1,.5,1.2,.85,.55][(i*3+(n>>2))%7],dn=dy/l,e=cl(.5+dn*.62,.08,.92),t=[mix(a[0],b[0],e)+nx*A+dx/l*dn*A*.5,mix(a[1],b[1],e)+ny*A+Math.abs(dn)*A*.5];
  if(A<.012){g.lineTo(...b);continue}g.quadraticCurveTo(mix(a[0],t[0],.5)+nx*A*(dn>0?.38:-.05),mix(a[1],t[1],.5)+ny*A*(dn>0?.38:-.05),...t);g.quadraticCurveTo(mix(b[0],t[0],.5)+nx*A*(dn>0?-.05:.38),mix(b[1],t[1],.5)+ny*A*(dn>0?-.05:.38),...b)}g.closePath()}
const PRE={
 stand:{hip:[0,2.05,-1.75],hr:1.3,chest:[0,2.3,.55],cr:1.42,hump:[0,3.12,.05,.86],head:[0,3.05,2.15],legs:{fl:[-.78,0,1.0],fr:[.78,0,.8],hl:[-.8,0,-1.75],hr:[.8,0,-2.1]}},
 sit:{hip:[0,1.28,-.75],hr:1.45,chest:[0,2.75,.05],cr:1.28,hump:[0,3.45,-.3,.8],head:[0,4.35,.72],legs:{fl:[-.62,0,1.15],fr:[.62,0,1.15],hl:[-1.35,.12,.75],hr:[1.35,.12,.75]}},
 rear:{hip:[0,2.2,-.3],hr:1.4,chest:[0,4.35,.1],cr:1.4,hump:[0,5.1,-.3,.8],head:[0,6.15,.62],legs:{fl:[-2.0,5.35,1.5],fr:[2.0,5.35,1.5],hl:[-.85,0,.1],hr:[.85,0,.1]}},
 sleep:{hip:[0,1.12,-1.7],hr:1.36,chest:[0,1.05,.35],cr:1.25,hump:[0,1.65,-.1,.8],head:[0,.86,2.05],legs:{fl:[-1.0,0,2.2],fr:[1.0,0,2.2],hl:[-1.3,.05,-.9],hr:[1.3,.05,-.9]}}};
export const bearWalk=(u,L=.75,h=.42)=>{const f=o=>{const c=((u/(2*L)/2+o)%1+1)%1;return c<.62?[0,L*(1-2*c/.62)]:[h*Math.sin((c-.62)/.38*Math.PI),L*(-1+2*(c-.62)/.38)]},m=(x,z,q)=>[x,q[0],z+q[1]];return{fl:m(-.74,.85,f(0)),hr:m(.76,-1.9,f(.25)),fr:m(.74,.85,f(.5)),hl:m(-.76,-1.9,f(.75))}};
export function bear(g,p,o){const lw=o.lw*1.12,t=p.t||0,k=p.cub||0,old=p.old||0,f=p.f||{},B=PRE[p.pose||'stand'],by=(p.yaw||0)*D,cy=Math.cos(by),sy=Math.sin(by),rage=f.rage||0,br=Math.sin(t*(p.pose=='sleep'?1.3:2.1))*(p.pose=='sleep'?.05:.018);
 // щенок: тело короче и ниже, голова крупнее
 const sc=1-k*.42,hs=mix(1,1.06,k),W3=([x,y,z])=>[x*sc,y*sc,z*sc],V=([x,y,z])=>[x*cy+z*sy,-y,z*cy-x*sy];
 const col={a:lerpC(lerpC('#b9702f','#c98443',k)==''?'#b9702f':'#bd7432','#9a8a86',old*.55),b:lerpC('#7d431d','#6d5c62',old*.5),h:lerpC('#df9d55','#cfc3c0',old*.6),far:lerpC('#6b3820','#574a55',old*.5),m:lerpC('#e8bd84','#e4dcd8',old*.8),leg:lerpC('#5e311d','#4f4350',old*.5)};
 const off=p.off||[0,0,0],add=(a,b)=>a.map((v,i)=>v+b[i]),hip=W3(add(B.hip,p.dh||off)),ch=W3(add(B.chest,p.dc||off)),hump=W3(add(B.hump,p.dc||off)),hd=W3(add(B.head,p.dn||off));hd[1]+=k*(p.pose=='sleep'?.12:.16);
 const hipR=B.hr*sc*(1+br*.6),chR=B.cr*sc*(1+br);
 const H2=V(hip),C2=V(ch),U2=V(hump);
 const top=-Math.max(ch[1]+chR,hip[1]+hipR),bot=0,grad=(a,b,c)=>{const q=g.createLinearGradient(0,top,0,bot);q.addColorStop(0,a);q.addColorStop(.42,b);q.addColorStop(1,c);return q},body=grad(col.h,col.a,col.b),farG=grad(col.a,col.b,col.far);
 // --- лапы
 const leg=(id)=>{const fr=id[0]=='f',s=id[1]=='l'?-1:1,rear=p.pose=='rear',q=W3((p.legs&&p.legs[id])||B.legs[id]),r0=W3(fr?add([s*(rear?1.0:.72),B.chest[1]+(rear?.35:-.15),B.chest[2]+.1],p.dc||off):add([s*.72,B.hip[1]-.1,B.hip[2]+.05],p.dh||off));
  const sitH=!fr&&(p.pose=='sit'||p.pose=='sleep'),R0=(fr?.66:.84)*sc,R1=(fr?.5:.56)*sc,R2=(fr?.46:.45)*sc,dy=r0[1]-q[1],L=Math.hypot(r0[0]-q[0],dy,r0[2]-q[2]),full=(fr?(rear?2.5:2.35):2.25)*sc,bend=Math.sqrt(Math.max(0,full*full-L*L))*.5+.06;
  const kn=sitH?[s*1.25*sc,(p.pose=='sit'?1.05:.6)*sc,.25*sc+(p.pose=='sleep'?-1.6*sc:0)]:[(r0[0]+q[0])/2+(rear&&fr?s*.25*sc:0),(r0[1]+q[1])/2-(rear&&fr?.35*sc:0),(r0[2]+q[2])/2+(fr?-1:1)*bend*.55];
  const a=V(r0),b=V(kn),w=[q[0],q[1]+R2*(rear&&fr?0:.92),q[2]],c=V(w),dep=(a[2]+b[2]+c[2])/3;return{id,fr,s,q,a,b,c,w,R0,R1,R2,dep,far:0,sitH,rear}};
 const drawLeg=(l,behind)=>{const{a,b,c,R0,R1,R2,fr,q,rear}=l,fill=behind?farG:body,up=()=>{g.beginPath();fur(g,[[a[0],a[1],R0],[b[0],b[1],R1]],26,()=>.045*sc)},lo=()=>{g.beginPath();fur(g,[[b[0],b[1],R1],[c[0],c[1],R2*.93]],26,(x,y)=>y>c[1]?0:.04*sc)};
  // лапа: подошва/пальцы/когти
  const paw=()=>{const air=(rear&&fr)||(p.show==l.id),fw=V([0,0,1]),side=V([1,0,0]),P0=c,rx=R2*1.16,dir=fw[0];
   if(air){// ладонь к зрителю: подушечки и когти
    const R=R2*1.22,face=fw[2];g.beginPath();g.arc(P0[0],P0[1],R,0,7);g.fillStyle=behind?farG:body;for(let i=-2;i<=2;i++){}ink(g,lw*2);g.fill();
    for(let i=-2;i<=2;i++){const an=-Math.PI/2+i*.46+(p.pawA||0)*D,x=P0[0]+Math.cos(an)*R*1.18,y=P0[1]+Math.sin(an)*R*1.18;claw(x,y,an,R*.75)}
    for(let i=-2;i<=2;i++){const an=-Math.PI/2+i*.46+(p.pawA||0)*D,x=P0[0]+Math.cos(an)*R*1.02,y=P0[1]+Math.sin(an)*R*1.02;g.beginPath();g.arc(x,y,R*.29,0,7);g.fillStyle=col.b;g.fill();ink(g,lw*.8);if(face>.2){g.beginPath();g.arc(x,y+.01,R*.15,0,7);g.fillStyle='#efb0a0';g.fill()}}
    g.beginPath();g.arc(P0[0],P0[1],R*.8,0,7);g.fillStyle=behind?farG:body;g.fill();if(face>.2){g.beginPath();g.ellipse(P0[0],P0[1]+R*.2,R*.5,R*.38,0,0,7);g.fillStyle='#efb0a0';g.fill();ink(g,lw*.7,'#8a3f3a')}return}
   const x0=c[0]+dir*R2*.42,y0=-q[1],h=R2*.95,w=R2*mix(1.22,1.5,Math.abs(dir));const sh=()=>{g.beginPath();g.moveTo(x0-w,y0);g.bezierCurveTo(x0-w*1.12,y0-h*.75,x0-w*.7,y0-h*1.15,x0,y0-h*1.18);g.bezierCurveTo(x0+w*.7,y0-h*1.15,x0+w*1.12,y0-h*.75,x0+w,y0);g.closePath()};
   sh();ink(g,lw*2);sh();g.fillStyle=behind?col.far:col.leg;g.fill();
   // пальцы и когти по передней дуге
   const n=4,T=[];for(let i=0;i<n;i++){const u=(i-(n-1)/2)/(n-1)*2,v=V([u*.8,0,Math.sqrt(1-u*u*.55)]);if(v[2]<-.25)continue;T.push([x0+v[0]*w*.82,v])}T.sort((a,b)=>a[1][2]-b[1][2]);
   if(fw[2]>-.35)for(const[x,v]of T){g.beginPath();g.ellipse(x,y0-h*.36,w*.27,h*.4,0,0,7);g.fillStyle=behind?col.far:col.leg;g.fill();ink(g,lw*.75);claw(x+v[0]*w*.12,y0-h*.36,Math.PI/2-v[0]*1.05,R2*(k>.5?.3:.95))}
   };
  if(l.sitH&&p.pose=='sit'){up();ink(g,lw*2);up();g.fillStyle=body;g.fill();// согнутая задняя лапа: ступня подошвой вперёд
   const face=cy;if(face>.35){const x=c[0]+l.s*.06,y=c[1]-.1*sc,R=R2*1.2;for(let i=-1.5;i<=1.5;i++){const an=-Math.PI/2+i*.45;claw(x+Math.cos(an)*R*.95,y+Math.sin(an)*R*.95,an,R*(k>.5?.25:.42))}g.beginPath();g.ellipse(x,y,R*.95,R*1.08,0,0,7);ink(g,lw*2);g.fillStyle=col.leg;g.fill();g.beginPath();g.ellipse(x,y+R*.3,R*.52,R*.42,0,0,7);g.fillStyle='#efb0a0';g.fill();ink(g,lw*.7,'#7a3340');for(let i=-1.5;i<=1.5;i++){const an=-Math.PI/2+i*.5;g.beginPath();g.ellipse(x+Math.cos(an)*R*.62,y+Math.sin(an)*R*.62,R*.17,R*.19,0,0,7);g.fillStyle='#efb0a0';g.fill();ink(g,lw*.6,'#7a3340')}}else paw();return}
  if(l.sitH){up();ink(g,lw*2);up();g.fillStyle=body;g.fill();paw();return}
  paw0();function paw0(){up();ink(g,lw*2);lo();ink(g,lw*2);up();g.fillStyle=fill;g.fill();lo();g.fill();
   // к лапам шерсть темнеет
   g.save();lo();g.clip();const z=g.createLinearGradient(b[0],b[1],c[0],c[1]);z.addColorStop(.1,'rgba(94,49,29,0)');z.addColorStop(1,behind?col.far:col.leg);g.fillStyle=z;g.fillRect(-9,-9,18,18);g.restore()}
  paw();
  for(const[k1,dx,l,h]of[[.25,-.22,.34,0],[.45,.18,.3,1],[.62,-.1,.34,0],[.85,.2,.3,0],[1.05,-.2,.28,1],[1.2,.05,.3,0]]){const u=k1<1?[mix(a[0],b[0],k1),mix(a[1],b[1],k1)]:[mix(b[0],c[0],k1-1),mix(b[1],c[1],k1-1)];lock(u[0]+dx*sc,u[1],dx*.4,l*sc,l*.3*sc,h?lerpC('#e9ab62','#ddd3cf',old*.7):lerpC('#7d3b15','#6d5c62',old*.6),behind?.18:.36)}
  // верх лапы сливается с телом
  if(!behind){g.save();g.beginPath();g.arc(a[0],a[1]-R0*.12,R0*1.08,0,7);g.clip();tor();g.clip();g.fillStyle=body;g.fillRect(-9,-9,18,18);g.restore()}};
 const claw=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-l*.1,-l*.24);g.quadraticCurveTo(l*.65,-l*.28,l,l*.1);g.quadraticCurveTo(l*.45,l*.12,-l*.1,l*.24);g.closePath();g.fillStyle='#f3ecdf';g.fill();ink(g,lw*.75);g.restore()};
 // --- туловище
 const Hd=V(hd),nk=[mix(U2[0],Hd[0],.45),mix(U2[1],Hd[1],.5),0];
 const tor=()=>{g.beginPath();fur(g,[[H2[0],H2[1],hipR],[C2[0],C2[1],chR],[U2[0],U2[1],B.hump[3]*sc]],46,(x,y)=>(y<-ch[1]-chR*.3?.05:.1)*sc);fur(g,[[mix(C2[0],Hd[0],.2),mix(C2[1],Hd[1],.35),1.02*sc],[Hd[0],Hd[1]+.12,.86*mix(1,1.15,k)]],30,()=>.09*sc)};
 const torso=()=>{tor();ink(g,lw*2);tor();g.fillStyle=body;g.fill();g.save();tor();g.clip();g.translate(-.05*sc,.075*sc);g.globalAlpha=.75;tor();g.restore();g.save();tor();g.clip();
  // мягкая тень снизу и слева
  const s=g.createRadialGradient(C2[0]+.5,C2[1]-.9,.4*sc,C2[0]+.2,C2[1],4.2*sc);s.addColorStop(0,'rgba(255,210,140,.28)');s.addColorStop(.45,'rgba(120,50,40,0)');s.addColorStop(1,'rgba(70,14,70,.42)');g.fillStyle=s;g.fillRect(-9,-9,18,18);
  // мохнатая тень слева-снизу
  const sh=new Path2D,rec=()=>{};g.save();g.beginPath();g.rect(-9,-9,18,18);const ox=.34*sc,oy=-.38*sc;fur(g,[[H2[0]+ox,H2[1]+oy,hipR*.97],[C2[0]+ox,C2[1]+oy,chR*.97],[U2[0]+ox*.6,U2[1]+oy*.4,B.hump[3]*sc]],30,()=>.13*sc);g.fillStyle='rgba(74,18,62,.24)';g.fill('evenodd');g.restore();
  coat();
  // светлая грудь
  if(cy>.1){const c=V([ch[0],ch[1]+.1*sc,ch[2]+chR*.8]);g.globalAlpha=cl(cy*1.2);g.beginPath();fur(g,[[c[0],c[1],.62*sc*cl(cy+.2)],[c[0],c[1]+.75*sc,.4*sc*cl(cy+.2)]],22,()=>.08*sc);g.fillStyle=lerpC('#d99a57','#c9bdb9',old*.7);g.fill();g.globalAlpha=1}
  g.restore()};
 // прядь: заострённый локон длиной l, направление a (0 = вниз)
 const lock=(x,y,a,l,w,c,al)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-w,-l*.12);g.quadraticCurveTo(-w*.75,l*.55,w*.25,l);g.quadraticCurveTo(w*.25,l*.4,w*.9,-l*.1);g.quadraticCurveTo(w*.35,l*.22,0,l*.12);g.quadraticCurveTo(-w*.4,l*.2,-w,-l*.12);g.closePath();g.globalAlpha=al;g.fillStyle=c;g.fill();g.globalAlpha=1;g.restore()};
 const coat=()=>{const dk=lerpC('#8a4519','#6d5c62',old*.6),lt=lerpC('#e9ab62','#ddd3cf',old*.7),vert=p.pose=='sit'||p.pose=='rear';
  for(let row=0;row<6;row++)for(let j=0;j<22;j++){const u=(row+.5+(j%2)*.32)/6,m=mixP(ch,hip,u*1.08-.06),R=mix(chR,hipR,u),th=(j/22*360+row*7)*D;let P0,N0;
   if(vert){N0=[Math.sin(th),0,Math.cos(th)];P0=[m[0]+N0[0]*R*.96,m[1],m[2]+N0[2]*R*.96]}else{N0=[Math.sin(th),Math.cos(th),0];P0=[m[0]+N0[0]*R*.96,m[1]+N0[1]*R*.96,m[2]]}
   const n=V(N0),v=V(P0);if(n[2]<.12)continue;const h=((j*37+row*53)%17)/17;if(h<.28)continue;const bk=V([0,0,-1]),ang=vert?-n[0]*.35:Math.atan2(-bk[0]*.8,1)*.9,l=(.24+.16*h)*sc,al=cl((n[2]-.12)*2.2);lock(v[0],v[1],ang,l,l*.3,h>.72?lt:dk,(h>.72?.42:.34)*al)}};
 const mixP=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 const tail=()=>{const v=V([0,hip[1]+hipR*.42,hip[2]-hipR*.95]);g.beginPath();fur(g,[[v[0],v[1],.3*sc]],14,()=>.09*sc);ink(g,lw*2);g.fillStyle=farG;g.fill()};
 // --- ошейник: кольцо вокруг шеи
 const ring=(front)=>{if(p.tag===0)return;const n0=mixP(hump,hd,.62),c=[n0[0],n0[1]-(p.pose=='sit'||p.pose=='rear'?.4:.2)*k-(p.pose=='sit'||p.pose=='rear'?.42:.55)*sc,n0[2]+(p.pose=='sit'||p.pose=='rear'?.1:.05)*sc],tl=(p.pose=='sit'||p.pose=='rear')?18*D:58*D,rr=(p.pose=='sit'||p.pose=='rear'?1.12:1.1)*mix(sc,.82,k*.6),P=[];for(let a=0;a<=360;a+=8){const x=Math.sin(a*D)*rr,z=Math.cos(a*D)*rr;P.push(V([c[0]+x,c[1]-z*Math.sin(tl)*1,c[2]+z*Math.cos(tl)]))}
  const c0=V(c)[2],seg=[];let cur=[];const N=P.length-1;let st=0;for(let i=0;i<N;i++)if((P[i][2]>=c0)!=(P[(i+N-1)%N][2]>=c0)&&P[i][2]>=c0)st=i;for(let j=0;j<=N;j++){const q=P[(st+j)%N];if((q[2]>=c0)==front)cur.push(q);else if(cur.length){seg.push(cur);cur=[]}}if(cur.length)seg.push(cur);
  g.save();tor();g.lineWidth=0;g.clip();for(const s of seg)if(s.length>2){const W=.3*mix(sc,.85,k*.5);g.lineCap='butt';g.beginPath();spl(g,s);ink(g,W+lw*2);g.beginPath();spl(g,s);ink(g,W,'#e0202c');g.beginPath();spl(g,s.map(q=>[q[0],q[1]-W*.24]));ink(g,W*.2,'#ff7a6e');g.lineCap='round'}g.restore();
  if(front){const v=P[0];if(v[2]>=c0-.15*rr)bone(v[0],v[1]+.12,cl(Math.abs(cy)*1.1+.12,.35,1))}};
 const bone=(x,y,wx)=>{const s=(p.tagS||.62)*mix(1,.8,k),sw=(p.sw||0)+nz(t*1.3,5)*.05;g.save();g.translate(x,y);g.rotate(sw);g.beginPath();g.arc(0,.06*s,.13*s,0,7);ink(g,lw*2.3);ink(g,lw*.9,'#cfc8dc');g.translate(0,.55*s);g.scale(s*wx,s);const b=()=>{g.beginPath();g.moveTo(-.62,-.27);g.bezierCurveTo(-.7,-.62,-1.2,-.5,-1.06,-.1);g.bezierCurveTo(-1.32,.12,-1.02,.62,-.64,.32);g.quadraticCurveTo(0,.24,.64,.32);g.bezierCurveTo(1.02,.62,1.32,.12,1.06,-.1);g.bezierCurveTo(1.2,-.5,.7,-.62,.62,-.27);g.quadraticCurveTo(0,-.2,-.62,-.27);g.closePath()};
  b();const z=g.createLinearGradient(0,-.5,0,.5);z.addColorStop(0,'#ffe871');z.addColorStop(1,'#f5ab17');g.fillStyle=z;g.fill();ink(g,lw/s*1.05);g.fillStyle=I;g.font='900 .52px Arial Black, DejaVu Sans, sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.scale(.01,.01);g.font='900 50px "DejaVu Sans",Arial';if(p.tag!=='')g.fillText(p.tag||'DOG',0,5,150);g.restore();g.restore()};
 // --- голова
 const headD=()=>{const y0=(f.yaw??p.yaw??0)*D,pt=(f.pitch||0)*D,cY=Math.cos(y0),sY=Math.sin(y0),cp=Math.cos(pt),sp=Math.sin(pt);
  g.save();g.translate(Hd[0]+(f.dx||0),Hd[1]+(f.dy||0));g.rotate((f.tilt||0)*D);g.scale(hs*(p.cub?1:1),hs);if(k)g.scale(.9,.9);
  const R=(X,Y,Z)=>{const y=Y*cp+Z*sp,z=Z*cp-Y*sp;return[X*cY+z*sY,-y,z*cY-X*sY]},sph=(lo,la,r=1)=>R(r*Math.cos(la*D)*Math.sin(lo*D),r*Math.sin(la*D),r*Math.cos(la*D)*Math.cos(lo*D));
  const op=f.open||0,oo=cl(op*1.6),ez=f.ear||0,mz=mix(1,.78,k);
  const ears=(front)=>{for(const s of(sY>0?[1,-1]:[-1,1])){const e=R(s*.74,.76-ez*.12,-.12),nrm=R(s*.25,.1,.95),fr=nrm[2];if(front!=(e[2]>.1))continue;g.beginPath();g.arc(e[0],e[1],.37*mix(1,1.12,k),0,7);ink(g,lw*2);const z=g.createLinearGradient(0,e[1]-.4,0,e[1]+.4);z.addColorStop(0,col.h);z.addColorStop(1,col.a);g.fillStyle=z;g.fill();if(fr>.1){const w=cl(fr*1.15,.2,1);g.beginPath();g.ellipse(e[0]+nrm[0]*.1,e[1]+.05,.22*w,.23,0,0,7);g.fillStyle='#8a4a3a';g.fill();g.beginPath();g.ellipse(e[0]+nrm[0]*.12,e[1]+.11,.14*w,.15,0,0,7);g.fillStyle='#d58d84';g.fill();for(const q of[-.1,.0,.1])lock(e[0]+nrm[0]*.1+q*w,e[1]+.3,Math.PI+q*2.2,.24,.06,col.h,.95)}}};
  ears(false);ears(true);
  const ck=[R(-.42,-.28,.12),R(.42,-.28,.12)],sk=()=>{g.beginPath();fur(g,[[0,0,1],[ck[0][0],ck[0][1],.69],[ck[1][0],ck[1][1],.69]],34,(x,y)=>y<-.45?.035:y<-.1?.06:.088)};
  sk();ink(g,lw*2);sk();let z=g.createLinearGradient(0,-1.05,0,1.05);z.addColorStop(0,col.h);z.addColorStop(.5,col.a);z.addColorStop(1,lerpC('#8e4d20','#75656c',old*.5));g.fillStyle=z;g.fill();
  g.save();sk();g.clip();const mk=R(0,-.02,.42);g.beginPath();g.rect(-3,-3,6,6);fur(g,[[mk[0]*.8,mk[1]-.06,.83],[mk[0]*.95+(ck[0][0]-mk[0])*.55,ck[0][1]*.62,.6],[mk[0]*.95+(ck[1][0]-mk[0])*.55,ck[1][1]*.62,.6]],26,(x,y)=>y<-.5?.05:.13);g.fillStyle=lerpC('rgba'==''?'#000000':'#8d4a1c','#6d5c62',old*.6);g.globalAlpha=.5;g.fill('evenodd');g.globalAlpha=1;
  g.beginPath();g.rect(-3,-3,6,6);fur(g,[[.2,-.1,1.0],[ck[0][0]+.2,ck[0][1]-.12,.72],[ck[1][0]+.2,ck[1][1]-.12,.72]],26,()=>.09);g.fillStyle='rgba(74,18,62,.24)';g.fill('evenodd');
  // локоны на лбу, щеках и подбородке
  for(const[lo,la,l,h]of[[-14,66,.26,1],[4,70,.3,1],[20,64,.25,0],[-34,52,.2,0],[38,54,.21,1],[-62,-6,.3,0],[62,-6,.3,0],[-54,-30,.34,1],[54,-30,.34,1],[-74,18,.24,1],[74,18,.24,0],[-44,-44,.28,0],[44,-44,.28,0],[-84,-20,.3,0],[84,-20,.3,1],[-6,48,.16,0],[9,50,.15,0]]){const v=sph(lo,la);if(v[2]<.12)continue;lock(v[0],v[1]-.04,la>40?-v[0]*.5:-v[0]*.55,l,l*.3,h?lerpC('#eeb36c','#ddd3cf',old*.7):lerpC('#7d3b15','#6d5c62',old*.6),(h?.55:.5)*cl(v[2]*3))}
  // светлая полоса от носа ко лбу
  {const a=sph(0,38),b=R(0,.02,1.02*mz);if(a[2]>.2){const w=.2*cl(a[2]*1.2);g.beginPath();g.moveTo(b[0]-.3,b[1]+.1);g.quadraticCurveTo(b[0]-.17,mix(a[1],b[1],.5),a[0]-w*.6,a[1]);g.lineTo(a[0]-w*.15,a[1]+.09);g.lineTo(a[0]+w*.05,a[1]-.05);g.lineTo(a[0]+w*.25,a[1]+.08);g.lineTo(a[0]+w*.6,a[1]+.0);g.quadraticCurveTo(b[0]+.17,mix(a[1],b[1],.5),b[0]+.3,b[1]+.1);g.closePath();g.fillStyle=lerpC('#e2a763','#d6cbc8',old*.8);g.globalAlpha=.8;g.fill();g.globalAlpha=1}}
  g.restore();
  // глаза
  for(const s of[-1,1]){const e=sph(s*mix(25,27,k),mix(14,4,k)+oo*mix(5+rage*5,3,k),1);if(e[2]<.3)continue;const wx=cl(e[2]*1.15,.2,1);g.save();g.translate(e[0],e[1]);
   if(rage){g.scale(wx,1);const gl=g.createRadialGradient(0,0,.02,0,0,.55);gl.addColorStop(0,`rgba(255,60,30,${.8*rage})`);gl.addColorStop(1,'rgba(255,40,20,0)');g.fillStyle=gl;g.beginPath();g.arc(0,0,.55,0,7);g.fill();g.scale(1.15,1.15);g.beginPath();g.moveTo(-s*.25,-.03+.0);g.quadraticCurveTo(-s*.02,-.02,s*.22,-.17);g.quadraticCurveTo(s*.2,.13,-s*.02,.13);g.quadraticCurveTo(-s*.18,.12,-s*.25,-.03);g.closePath();g.fillStyle='#ff2a1c';g.fill();ink(g,lw*.8);g.beginPath();g.arc(-s*.02,.03,.055,0,7);g.fillStyle='#fff3c8';g.fill()}
   else{const q=mix(.66,.98,k);g.scale(wx*q,q);g.save();g.beginPath();g.ellipse(0,.0,.27,.36,0,0,7);g.fillStyle='rgba(255,226,170,.28)';g.fill();g.restore();eye(g,f,f.lid??.3,1-(f.blink||0),f.look?.[0]||0,f.look?.[1]||0,s)}g.restore();
   // бровь — тёмный клочок
   const b=sph(s*mix(25,26,k),mix(33,32,k)+oo*(4+rage*5)+(f.brow?.[s<0?0:1]||0)*9-rage*9,1.02);if(b[2]>.25){g.save();g.translate(b[0],b[1]);g.scale(wx,1);g.rotate(s*((f.browA?.[s<0?0:1]||0)*-.7-(rage?.52:0)));g.beginPath();g.moveTo(-.2,.03);g.quadraticCurveTo(-.05,-.12,.2,-.02);g.quadraticCurveTo(.05,.02,-.2,.03);g.closePath();g.fillStyle='#4a2222';g.fill();ink(g,lw*.8,'#4a2222');g.restore()}}
  // --- пасть: дуги губ в 3D, челюсть вращается от шарнира
  const MUP=[R(-.27*mz,-.3+.27*oo,.62*mz),R(.27*mz,-.3+.27*oo,.62*mz),R(0,-.16+.14*oo,.98*mz),R(0,-.28+.24*oo,1.02*mz)],MU=()=>[[MUP[0][0],MUP[0][1],mix(.36,.29,oo)*mz],[MUP[1][0],MUP[1][1],mix(.36,.29,oo)*mz],[MUP[2][0],MUP[2][1],.25*mz],[MUP[3][0],MUP[3][1],mix(.29,.25,oo)*mz]];
  const JA=op*58*D,lip=(low,rx,rz,y,j=0)=>{const o=[];for(let a=-88;a<=88;a+=11){let X=rx*Math.sin(a*D),Z=.42*mz+rz*Math.cos(a*D),Y=y;if(low){const hz=.3,dz=Z-hz,hy=-.36;const yy=Y-hy;Y=hy+yy*Math.cos(JA)-dz*Math.sin(JA);Z=hz+dz*(.45+.55*Math.cos(JA))+yy*Math.sin(JA)*-.3}o.push(R(X*mz,Y,Z))}return o};
  const up=lip(0,mix(.42,.5,oo),.84,-.44+.24*oo),lo=lip(1,mix(.41,.45,oo),.8,-.5-.04*oo);
  if(op>.05){const jw=lip(1,.44,.76,-.66),c=jw.filter((_,i)=>i%2==0).map(q=>[q[0],q[1],.17*mz]);const J=()=>{g.beginPath();fur(g,[...MU().map(q=>[q[0],q[1],q[2]]),...c],30,(x,y)=>y>c[4][1]?.05:0)};J();ink(g,lw*1.8);J();{const q=g.createLinearGradient(0,-.1,0,lo[8][1]+.2);q.addColorStop(0,lerpC('#e8bd84','#e4dcd8',old*.8));q.addColorStop(1,lerpC('#c4874a','#b8a9a8',old*.6));g.fillStyle=q}g.fill();
   const mo=()=>{g.beginPath();spl(g,up);g.lineTo(...lo[lo.length-1]);spl(g,lo.slice().reverse(),0);g.closePath()};mo();ink(g,lw*1.5);mo();{const q=g.createLinearGradient(0,up[8][1],0,lo[8][1]);q.addColorStop(0,'#2c0217');q.addColorStop(1,'#7d0f2e');g.fillStyle=q}g.fill();g.save();mo();g.clip();
   g.beginPath();spl(g,up);ink(g,.13,'#c93a55');g.beginPath();spl(g,lo);ink(g,.1,'#c93a55');const m=lo[8],bk=lip(1,.3,.2,-.45)[8];g.beginPath();g.moveTo(mix(bk[0],m[0],.0)-.2,mix(bk[1],m[1],.2));g.bezierCurveTo(m[0]-.34,m[1]-.22*op,m[0]-.26,m[1]+.02,m[0],m[1]+.0);g.bezierCurveTo(m[0]+.26,m[1]+.02,m[0]+.34,m[1]-.22*op,mix(bk[0],m[0],.0)+.2,mix(bk[1],m[1],.2));g.closePath();g.fillStyle='#f2596f';g.fill();ink(g,lw*.7,'#8d1230');g.beginPath();g.moveTo(mix(bk[0],m[0],.35),mix(bk[1],m[1],.45));g.lineTo(mix(bk[0],m[0],.8),mix(bk[1],m[1],.82));ink(g,lw*.6,'#b72a49');g.restore();
   const tooth=(q,d,w,h)=>{g.beginPath();g.moveTo(q[0]-w,q[1]);g.quadraticCurveTo(q[0]-w*.5,q[1]+d*h*.7,q[0]+w*.1,q[1]+d*h);g.quadraticCurveTo(q[0]+w*.8,q[1]+d*h*.5,q[0]+w,q[1]);g.closePath();g.fillStyle='#fffaf0';g.fill();ink(g,lw*.6)};
   const T=cl(op*2,.3,1)*mix(1,.45,k);for(const i of[5,7,8,9,11]){const q=lo[i];if(q[2]>.15)tooth(q,-1,i==5||i==11?.09:.055,(i==5||i==11?.33:.11)*T)}for(const i of[4,6,7,8,9,10,12]){const q=up[i];if(q[2]>.42&&(k<.5||(i!=4&&i!=12)))tooth([q[0],q[1]-.03],1,i==4||i==12?.1:.06,(i==4||i==12?.42+.1*rage:.15)*T)}}
  // морда
  const mu=MUP,M=()=>{g.beginPath();fur(g,[[mu[0][0],mu[0][1],mix(.36,.29,oo)*mz],[mu[1][0],mu[1][1],mix(.36,.29,oo)*mz],[mu[2][0],mu[2][1],.25*mz],[mu[3][0],mu[3][1],mix(.29,.25,oo)*mz]],24,(x,y)=>y>.3&&op<.05?.03:0)};
  if(op>.05){g.save();g.beginPath();g.rect(-2,mu[0][1]+.02,4,3);g.clip();M();ink(g,lw*1.5);g.restore()}else{M();ink(g,lw*1.7)}M();z=g.createLinearGradient(0,-.1,0,.7);z.addColorStop(0,lerpC('#f0cb95','#f2ecea',old));z.addColorStop(1,lerpC('#cf955a','#bdb0b4',old*.8));g.fillStyle=z;g.fill();
  g.save();M();g.clip();{const h=R(0,-.02,1.0*mz);const q=g.createRadialGradient(h[0]+.1,h[1]-.02,.02,h[0],h[1]+.1,.62);q.addColorStop(0,'rgba(255,246,222,.75)');q.addColorStop(.5,'rgba(255,240,210,.12)');q.addColorStop(1,'rgba(120,50,60,.3)');g.fillStyle=q;g.fillRect(-2,-2,4,4)}
  for(const s of[-1,1])for(const[a,b]of[[.2,-.24],[.29,-.17],[.3,-.3]]){const v=R(s*a*mz,b*mz-.06+.26*oo,1.05*mz-a*.35);if(v[2]<.35)continue;g.beginPath();g.arc(v[0],v[1],.022,0,7);g.fillStyle='#8a4f35';g.fill()}g.restore();
  if(rage)for(const s of[-1,1]){for(const j of[0,1]){const a=R(s*(.17+.1*j),.17-.08*j,.95),b=R(s*(.36+.06*j),.1-.11*j,.75);if(a[2]<.1||b[2]<.1)continue;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2-.05,b[0],b[1]);ink(g,lw*.75,'#8a4a2c')}}
  const n=R(0,-.03+.13*oo,1.17*mz),nw=cl(Math.hypot(n[2],.55),.5,1);if(n[2]>-.05){
   if(op<=.05){const a=R(0,-.22,1.24*mz),b=R(0,-.42,1.16*mz),l=R(-.27,-.47+(f.happy||f.smile?.06:0),.95*mz),r=R(.27,-.47+(f.happy||f.smile?.06:0),.95*mz);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);if(l[2]>.1){g.moveTo(b[0],b[1]);g.quadraticCurveTo(mix(b[0],l[0],.6),b[1]+.12,l[0],l[1])}if(r[2]>.1){g.moveTo(b[0],b[1]);g.quadraticCurveTo(mix(b[0],r[0],.6),b[1]+.12,r[0],r[1])}ink(g,lw*1.05)}
   g.save();g.translate(n[0],n[1]);g.scale(nw*mix(1,.86,k),mix(1,.86,k));g.beginPath();g.moveTo(-.25,-.1);g.bezierCurveTo(-.2,-.2,.2,-.2,.25,-.1);g.bezierCurveTo(.28,.05,.1,.17,0,.18);g.bezierCurveTo(-.1,.17,-.28,.05,-.25,-.1);g.closePath();{const q=g.createLinearGradient(0,-.18,0,.18);q.addColorStop(0,'#5a3350');q.addColorStop(.5,'#2a1030');q.addColorStop(1,'#1b0a22');g.fillStyle=q}g.fill();ink(g,lw*.7);for(const s of[-1,1]){g.beginPath();g.ellipse(s*.11,.03,.045,.032,s*.5,0,7);g.fillStyle='#0d0412';g.fill()}g.beginPath();g.ellipse(-.07,-.09,.1,.04,-.1,0,7);g.fillStyle='rgba(255,255,255,.75)';g.fill();g.restore()}
  if(op>.5&&rage)for(const i of[4,12]){const q=lo[i];g.beginPath();g.moveTo(q[0],q[1]);g.quadraticCurveTo(q[0]+.03,q[1]+.12,q[0],q[1]+.2+.06*Math.sin(t*5+i));ink(g,.05,'#cfe9f7')}
  g.restore()};
 // --- порядок по глубине
 const L=['hl','hr','fl','fr'].map(leg),mid=V(mixP(hip,ch,.5))[2],isB=l=>{if(l.sitH)return l.dep<mid-.35;if(p.pose=='rear')return!l.fr?0:cy<0;const near=V([l.s,0,0])[2]*.8+(l.fr?1:-1)*cy*.9;return near<-.05};
 L.sort((a,b)=>a.dep-b.dep);const hf=V([0,0,1])[2]>-.25;if(!hf){headD();ring(true)}else tail();L.filter(isB).forEach(l=>drawLeg(l,1));ring(false);torso();if(!hf)tail();L.filter(l=>!isB(l)&&!(p.show==l.id)).forEach(l=>drawLeg(l,0));if(hf){ring(true);headD();if(p.pose!='sleep'||cy>.3){}}L.filter(l=>p.show==l.id).forEach(l=>drawLeg(l,0));if(p.post)p.post(g,{head:Hd,lw,V,W3})}
