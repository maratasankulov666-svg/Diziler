// Новое тело героев (24.12) — пропорции сняты с образца. Единица = радиус головы, y вверх от земли; холст y вниз.
import{cl,mix,nz}from'./util.js';import{dedHead,dedVest,boot}from'./ded.js';import{flame}from'./looks.js';import{beastArm}from'./zoo.js';import{castFit,castCollar}from'./cast.js';
const I='#2c0865',D=Math.PI/180,SK='#f7f0fb',SK2='#ddd0ea';
const ink=(g,w,c=I)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()},fi=(g,c,w)=>{g.fillStyle=c;g.fill();ink(g,w)};
// рост: таз, торс (таз→шея), плечи, подол, плечо+предплечье, рукав, штанина
export const RIG={hero:{hip:1.02,tor:1.24,sw:.71,hw:.86,arm:.53,sl:.235,lg:.33,hs:.92},teen:{hip:1.72,tor:1.62,sw:.77,hw:.93,arm:.77,sl:.262,lg:.36,hs:1},adult:{hip:2.08,tor:1.84,sw:.82,hw:.98,arm:.87,sl:.275,lg:.38,hs:1.02},ded:{hip:1.96,tor:1.9,sw:.84,hw:.98,arm:.87,sl:.285,lg:.37,hs:1.05}};
// ломаная трубка: снаружи сгиб круглый, внутри острый
// радиус сгиба не длиннее сегмента: иначе при сильно согнутом локте дуга вылетает лучом
const safeR=(Q,r)=>{const a=[Q[0][0]-Q[1][0],Q[0][1]-Q[1][1]],b=[Q[2][0]-Q[1][0],Q[2][1]-Q[1][1]],A=Math.hypot(...a),B=Math.hypot(...b);if(A<1e-3||B<1e-3)return 0;const h=Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1])/A/B)))/2;return Math.max(0,Math.min(r,.85*Math.min(A,B)*Math.tan(h)))};
function tube(g,P,w,col,dk,hi,lw,cap){const pl=(Q,c,W,cp)=>{g.beginPath();g.moveTo(...Q[0]);if(Q.length==3){g.arcTo(...Q[1],...Q[2],safeR(Q,rr));g.lineTo(...Q[2])}else Q.slice(1).forEach(p=>g.lineTo(...p));g.lineCap=cp;g.lineJoin='round';g.strokeStyle=c;g.lineWidth=W;g.stroke();g.lineCap='round'};
 let rr=.02;const n=P.length,u=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]},e=u(P[n-2],P[n-1]);if(n==3){const a=u(P[0],P[1]);rr=mix(1.1,.03,cl(Math.abs(a[0]*e[1]-a[1]*e[0])*1.5+(a[0]*e[0]+a[1]*e[1]<0?1:0),0,1));/* сильный сгиб: касательная дуги не дальше середины звена, иначе штрих улетает лучом */const c=-(a[0]*e[0]+a[1]*e[1]),ml=Math.min(Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]));rr=Math.min(rr,.4*ml*Math.sqrt(Math.max(0,1-c)/Math.max(1e-6,1+c)))}
 const Q=P.map(p=>[...p]);if(cap=='butt'){Q[n-1]=[P[n-1][0]+e[0]*lw*.5,P[n-1][1]+e[1]*lw*.5]}
 pl(Q,I,2*w+lw,cap);if(cap=='butt'){Q[n-1]=[P[n-1][0]-e[0]*lw*.5,P[n-1][1]-e[1]*lw*.5]}pl(Q,col,2*w-lw,cap);
 // продольные полосы тени и света: сторона тени всегда справа/снизу кадра
 const off=o=>P.map((p,i)=>{const a=i?u(P[i-1],p):u(p,P[1]),b=i<n-1?u(p,P[i+1]):a,na=[-a[1],a[0]],nb=[-b[1],b[0]];let m=[na[0]+nb[0],na[1]+nb[1]];const l2=(m[0]*na[0]+m[1]*na[1])||1,k=cl(1/l2,0,.9);return[p[0]+m[0]*k*o,p[1]+m[1]*k*o]});
 const s=e[1]>0?-1:e[1]<0?1:1,sd=(-e[1]*s>0?1:-1);const nx=-e[1],side=(nx+e[0]*.6)>0?1:-1,tr=(R)=>{const Z=R.map(p=>[...p]);const a=u(R[0],R[1]),b=u(R[n-2],R[n-1]);Z[0]=[R[0][0]+a[0]*w*.25,R[0][1]+a[1]*w*.25];Z[n-1]=[R[n-1][0]-b[0]*lw*.7,R[n-1][1]-b[1]*lw*.7];return Z};
 g.globalAlpha=.62;pl(tr(off(side*w*.62)),dk,w*.62,'butt');g.globalAlpha=.42;pl(tr(off(-side*w*.26)),hi,w*.34,'butt');g.globalAlpha=1;
 // острая складка внутри сгиба
 if(n==3){const a=u(P[0],P[1]),b=u(P[1],P[2]),cr=a[0]*b[1]-a[1]*b[0];const bn=Math.abs(Math.atan2(cr,a[0]*b[0]+a[1]*b[1])),kr=cl((bn-.6)/.5,0,1);if(kr>.02){const k=cr>0?1:-1,m=[(-a[1]-b[1]),(a[0]+b[0])],l=Math.hypot(...m)||1,c=[m[0]/l*k,m[1]/l*k],r0=w*.98/Math.max(.55,Math.sqrt((1+a[0]*b[0]+a[1]*b[1])/2));g.beginPath();g.moveTo(P[1][0]+c[0]*r0,P[1][1]+c[1]*r0);g.lineTo(P[1][0]+c[0]*(r0-w*.75*kr),P[1][1]+c[1]*(r0-w*.75*kr));g.lineCap='round';ink(g,lw*.75)}}}
// клетка на рукаве и кожаная заплатка на локте
function plaid(g,[A,E,H],w,dk,hi,lw){g.save();for(const[a,b,s0]of[[A,E,.12],[E,H,.3]]){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],r=w-lw*.55;for(let q=s0;q<l-.12;q+=.23){const x=a[0]+u[0]*q,y=a[1]+u[1]*q;g.beginPath();g.moveTo(x-n[0]*r,y-n[1]*r);g.quadraticCurveTo(x+u[0]*.05,y+u[1]*.05,x+n[0]*r,y+n[1]*r);g.lineCap='butt';g.globalAlpha=.6;ink(g,.055,dk);g.globalAlpha=.35;g.translate(u[0]*.07,u[1]*.07);ink(g,.025,'#ffd0a8');g.translate(-u[0]*.07,-u[1]*.07)}for(const k of[-.35,.35]){g.beginPath();g.moveTo(a[0]+u[0]*.12+n[0]*w*k,a[1]+u[1]*.12+n[1]*w*k);g.lineTo(b[0]-u[0]*.14+n[0]*w*k,b[1]-u[1]*.14+n[1]*w*k);g.globalAlpha=.4;ink(g,.05,dk)}}
 g.globalAlpha=1;const m=[E[0]-(A[0]+H[0])/2,E[1]-(A[1]+H[1])/2],d=Math.hypot(...m)||1,k=cl(d/.08,0,1)*w*.45;g.translate(E[0]+m[0]/d*k,E[1]+m[1]/d*k);g.rotate(Math.atan2(H[1]-A[1],H[0]-A[0]));g.beginPath();g.ellipse(0,0,.2,.115,0,0,7);g.fillStyle='#c07a35';g.fill();ink(g,lw*.75);g.beginPath();g.ellipse(0,0,.145,.07,0,0,7);g.setLineDash([.04,.035]);ink(g,.02,'#ffd58a');g.setLineDash([]);g.restore()}
// палец-капсула
function fin(g,x,y,a,l,w,lw){const e=[x+Math.cos(a)*l,y+Math.sin(a)*l],p=(c,W,k=0)=>{g.beginPath();g.moveTo(x-Math.sin(a)*k,y+Math.cos(a)*k);g.lineTo(e[0]-Math.sin(a)*k,e[1]+Math.cos(a)*k);g.lineCap='round';g.strokeStyle=c;g.lineWidth=W;g.stroke()};p(I,2*w+lw);p(SK,2*w-lw);p('#e9deF3',w*.5,w*.38)}
// кисть: начало у запястья, пальцы вдоль +x, большой палец со стороны −y
export function hand(g,p,a,type,lw,s=1,flip=1,spread=0){g.save();g.translate(p[0],p[1]);g.rotate(a);g.scale(s,s*flip);lw=lw*.95/s;const w=.092,F=(x,y,k,l,ww=w)=>fin(g,x,y,k,l,ww,lw),palm=(x=.2,r=.205)=>{g.beginPath();g.ellipse(x,0,r,r*1.02,0,0,7);fi(g,SK,lw);g.beginPath();g.ellipse(x-.03,.06,r*.62,r*.5,0,0,7);g.fillStyle='rgba(206,190,226,.4)';g.fill()};
 if(type=='open'){const q=.12+spread*.1;F(.3,.13,.42+q,.2);F(.33,.02,.06,.27);F(.3,-.09,-.34-q,.26);palm();F(.17,-.06,-1.02-q,.27,.098)}
 else if(type=='point'){F(.28,-.09,-.03,.42);palm(.2,.2);for(const y of[.12,.02])F(.24,y,0,.1);F(.13,-.08,.35,.2,.095)}
 else if(type=='fist'||type=='hold'){palm(.19,.215);for(const y of[.14,.0,-.14])F(.2,y,0,.115,.088);F(.075,-.11,1.45,.22,.092)}
 else if(type=='thumb'){palm(.19,.215);for(const y of[.14,.02,-.1])F(.2,y,0,.115,.088);F(.13,-.12,-1.5,.26,.1)}
 else if(type=='pinch'){F(.28,.14,.55,.19);F(.31,.05,.18,.24);palm();F(.28,-.1,-.02,.27);F(.16,-.13,-.32,.33,.095)}
 else if(type>='0'&&type<='5'){const n=+type,G=[[.27,-.1,-.2,.3],[.31,.0,.0,.33],[.29,.09,.22,.3],[.24,.17,.48,.24]];for(let i=3;i>=0;i--)if(i<n)F(G[i][0]-.02,G[i][1],G[i][2],G[i][3]);palm(.19,.21);for(let i=n;i<4;i++)F(.2,-.12+i*.09,0,.1,.085);if(n==5)F(.12,-.12,-1.1,.27,.096);else F(.08,-.02,.25,.2,.09)}
 else{F(.27,.15,.2,.15,.1);F(.31,.0,.04,.2,.1);F(.28,-.14,-.1,.17,.1);palm(.18,.205);F(.1,-.15,.3,.2,.092)}
 g.restore()}
function shoe(g,P,x,y,dir,rot,lw,ded){g.save();g.translate(x,-y);if(rot)g.rotate(rot*D);const k=dir>=0?1:-1,d=Math.min(1,Math.abs(dir));if(ded){boot(g,P,k,d,lw);g.restore();return}const f=.34+.3*d,b=-.3+.02*d;const sh=()=>{g.beginPath();g.moveTo(k*b,0);g.lineTo(k*b*1.02,-.2);g.quadraticCurveTo(k*b*.9,-.42,-k*.02,-.42);g.quadraticCurveTo(k*(.12+.06*d),-.4,k*(.2+.1*d),-.27);g.quadraticCurveTo(k*f*1.02,-.25,k*f,0);g.closePath()};sh();g.fillStyle=P.shoe;g.fill();g.save();sh();g.clip();
 if(!ded){g.fillStyle='#fff';g.beginPath();g.ellipse(k*f*.98,-.06,.2,.17,0,0,7);g.fill();ink(g,lw*.45);g.strokeStyle='#fff';g.lineWidth=.045;for(const q of[0,.09,.18]){g.beginPath();g.moveTo(k*(.02+q),-.4+q*.9);g.lineTo(k*(.13+q*1.05),-.3+q*.55);g.stroke()}}
 g.fillStyle=ded?'#2a1810':'#fff';g.fillRect(-1,-.085,2,.1);g.restore();g.beginPath();g.moveTo(k*b,-.085);g.lineTo(k*f,-.085);ink(g,lw*.5);sh();ink(g,lw);g.restore()}
export function person(g,who,p,o,P,head){const lw=o.lw,ded=who=='ded',S=P.rig?{...RIG[who],...P.rig}:RIG[who],t=p.t||0,br=Math.sin(t*2.3)*.012,lean=(p.lean||0)*D,hip=p.hip||[0,S.hip],tor=S.tor*(1+br),yaw=(p.f?.yaw)||0,back=Math.abs(yaw)>118||p.backView,tn=(p.turn||0)*D,st=Math.sin(tn),ct=Math.cos(tn);
 const neck=[hip[0]+Math.sin(lean)*tor,hip[1]+Math.cos(lean)*tor],hd=[neck[0]+Math.sin(lean*1.1)*.75+st*.06+(p.hx||0),neck[1]+.89+(p.hy||0)+br],Y=q=>[q[0],-q[1]];
 // T(x, доля высоты торса): система туловища
 const T=(x,u)=>{const h=u*tor;return[hip[0]+Math.sin(lean)*h+x*Math.cos(lean),-(hip[1]+Math.cos(lean)*h-x*Math.sin(lean))]},N=(x,y)=>T(x,1+y/tor);
 // плечо живое: поднимается вслед за рукой и дыханием
 const up=s=>{const a=(s<0?p.L:p.R)||{};return cl(a.fk?(a.fk[0]-40)/75:a.to?(a.to[1]-(neck[1]-1.0))/1.5:0)},sh=s=>{const l=up(s)+(p.shr||0),q=N(s*(S.sw*mix(1,.6,Math.abs(st))-.05*l),-.42+.17*l+br*1.2);return[q[0],-q[1]]};
 const near=st>0?-1:1; // при повороте ближе к зрителю рука со стороны спины
 const ribs=(a,b,n,k)=>{g.globalAlpha=.55;for(let i=1;i<n;i++){const x=i/n,m=[mix(a[0],b[0],x),mix(a[1],b[1],x)];g.beginPath();g.moveTo(...m);g.lineTo(m[0]+k[0],m[1]+k[1]);ink(g,lw*.42)}g.globalAlpha=1};
 // Сустав. fk:[плечо°, локоть°, кисть°, укорот плеча, укорот предплечья]: плечо от вертикали вниз наружу, локоть + = предплечье наружу-вверх.
 // to:[x,y] — кисть в точке (предмет, чужое плечо): локоть ищется в 3D с «полюсом» вниз-наружу-назад, поэтому не перескакивает и не выворачивается.
 const solve0=(s,a)=>{const A=sh(s),L=S.arm,k=a.dir||s;let fk=a.fk;if(!fk&&!a.to)fk=[13,-17,0];
  if(fk){const u=fk[0]*D,f=u+cl(fk[1],-150,150)*D,lu=L*(fk[3]??1),lf=L*(fk[4]??1),E=[A[0]+k*Math.sin(u)*lu,A[1]-Math.cos(u)*lu],H=[E[0]+k*Math.sin(f)*lf,E[1]-Math.cos(f)*lf];return{a,A,E,H,fa:Math.atan2(Math.cos(f),k*Math.sin(f)),wr:-(fk[2]||0)*D*k}}
  let H=[...a.to];if(!a.raw)H[0]+=s*.2*cl((s*H[0]-.4)/.25,0,1)*cl((hip[1]+.75-H[1])/.4,0,1);let dx=H[0]-A[0],dy=H[1]-A[1],d=Math.hypot(dx,dy)||.01;if(d>L*1.97){const q=L*1.97/d;dx*=q;dy*=q;d=L*1.97;H=[A[0]+dx,A[1]+dy]}
  const z=a.z??L*.75*cl(1.55-d/L,0,1),dd=Math.max(.3,Math.hypot(d,z)),h=Math.sqrt(Math.max(0,L*L-dd*dd/4)),v=[dx/dd,dy/dd,z/dd],P0=[s*.5*ct-.5*st,-1,-.5*ct],q=P0[0]*v[0]+P0[1]*v[1]+P0[2]*v[2],w=[P0[0]-q*v[0],P0[1]-q*v[1],P0[2]-q*v[2]],wl=Math.hypot(...w)||1;
  const E=[A[0]+dx/2+w[0]/wl*h,A[1]+dy/2+w[1]/wl*h];return{a,A,E,H,fa:Math.atan2(-(H[1]-E[1]),H[0]-E[0]),wr:(a.rot||0)*D}};
 // смена схемы руки (висит → держит) — плавно по углам, а не скачком
 const solve=s=>{const a=(s<0?p.L:p.R)||{},r=solve0(s,a);if(!a.mix)return r;const q=solve0(s,a.mix.a||{}),k=a.mix.k,A=r.A,an=(x,y)=>Math.atan2(y[1]-x[1],y[0]-x[0]),ln=(x,y)=>Math.hypot(y[0]-x[0],y[1]-x[1]),da=(x,y)=>{let d=y-x;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return x+d*k},u=da(an(r.A,r.E),an(q.A,q.E)),f=da(an(r.E,r.H),an(q.E,q.H)),lu=mix(ln(r.A,r.E),ln(q.A,q.E),k),lf=mix(ln(r.E,r.H),ln(q.E,q.H),k),E=[A[0]+Math.cos(u)*lu,A[1]+Math.sin(u)*lu],H=[E[0]+Math.cos(f)*lf,E[1]+Math.sin(f)*lf];return{a,A,E,H,fa:Math.atan2(-(H[1]-E[1]),H[0]-E[0]),wr:mix(r.wr,q.wr,k)}};
 const arm=s=>{const{a,A,E,H,fa,wr}=solve(s);globalThis.JNT?.push([who,s,A,E,H]);
  const c=Math.cos(fa),n=Math.sin(fa),hy=-H[1];if(a.beast){const G=beastArm(g,{A:Y(A),E:Y(E),H:[H[0],hy],fa,ha:fa+wr,s,lw,top:P.top,top2:P.top2,w:S.sl,t,...a});a.post&&a.post(g,G,fa+wr,lw);return H}tube(g,[Y(A),Y(E),[H[0],hy]],S.sl,P.top,P.top2,P.hi,lw,'round');if(ded)plaid(g,[Y(A),Y(E),[H[0],hy]],S.sl,P.top2,P.hi,lw);
  // спрятать круглый конец рукава манжетой
  const ha=fa+wr,hp=[H[0]+c*(S.sl*.62),hy+n*(S.sl*.62)];const inw=Math.sin(ha),fl=a.flip??(Math.abs(inw)>.35?(inw*-s>0?1:-1):Math.cos(ha)>0?1:-1);
  const cuff=()=>{g.save();g.translate(H[0]+c*S.sl*.36,hy+n*S.sl*.36);g.rotate(fa);const w=S.sl*.9;g.beginPath();g.roundRect(-.07,-w,.17,2*w,.055);fi(g,P.top2,lw*.95);g.globalAlpha=.5;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(-.045,i*w*.34);g.lineTo(.075,i*w*.34);ink(g,lw*.4)}g.globalAlpha=1;g.restore()};
  a.pre&&a.pre(g,[hp[0]+Math.cos(ha)*.1,hp[1]+Math.sin(ha)*.1],ha,lw);hand(g,hp,ha,a.hand||'relax',lw,(a.s||1)*S.hs,fl,nz(t*1.1,s+4)*.6);cuff();a.post&&a.post(g,[hp[0]+Math.cos(ha)*.1,hp[1]+Math.sin(ha)*.1],ha,lw);return H};
 const front=s=>{const a=s<0?p.L:p.R;if(p.handsFront||a?.front)return true;if(!a?.to&&!a?.fk)return false;const{H}=solve(s);return Math.hypot(H[0]-hd[0],H[1]-hd[1])<1.4||(!!a.to&&a.to[1]>hd[1]-.75)};
 const far=Math.abs(st)>.42?-near:0;
 p.before&&p.before(g,{hd:[hd[0],-hd[1]],neck:[neck[0],-neck[1]],T,lw});
 // капюшон за головой
 if(!ded&&!back&&(!P.hd||P.fit=='hood2')){for(const[rx,ry,y]of[[.93,.46,.12],[.8,.36,.14]]){const c=N(-st*.28,y);g.beginPath();g.ellipse(c[0],c[1],rx*mix(1,.86,Math.abs(st)),ry,lean,0,7);fi(g,rx>.9?P.top:P.top2,lw*(rx>.9?1:.7))}}
 if(far&&!front(far))arm(far);if(p.back&&p.back!=far)arm(p.back);
 // ноги: кед, поверх — широкая прямая штанина
 const ft=p.feet||[[-S.lg*1.1,0,-.3],[S.lg*1.1,0,.3]];const Lg=S.hip/2-.1,ord=st<0?[0,1]:[1,0];
 for(const i of ord){const s=i?1:-1,A=[hip[0]+s*S.lg*1.06*mix(1,.5,Math.abs(st)),hip[1]+.12],q=ft[i],rot=(q[4]||0)*D,F=[q[0]-Math.sin(rot)*.1,q[1]+.2];let dx=F[0]-A[0],dy=F[1]-A[1],d=Math.hypot(dx,dy);const L=Lg+.06,h=Math.sqrt(Math.max(0,L*L-d*d/4)),b=q[3]??((q[2]??1)>0?1:-1),K=d<2*L?[(A[0]+F[0])/2-dy/d*h*b,(A[1]+F[1])/2+dx/d*h*b]:[(A[0]+F[0])/2,(A[1]+F[1])/2];
  shoe(g,P,q[0],q[1],q[2]??s*.25,q[4]||0,lw,ded);tube(g,[Y(A),Y(K),Y(F)],S.lg,P.leg,P.leg2||(ded?'#4a2f1e':'#26252e'),P.legh,lw,'butt');
  g.globalAlpha=.55;const k=Y(K);if(h>.12){for(const e of[-.1,.1]){g.beginPath();g.moveTo(k[0]-b*S.lg*.1,k[1]+e);g.lineTo(k[0]+b*S.lg*.55,k[1]+e*2.2);ink(g,lw*.5)}}g.globalAlpha=1}
 // туловище: колокол с острыми углами подола
 const sw=S.sw*.84*mix(1,.82,Math.abs(st)),hw=S.hw*mix(1,.8,Math.abs(st)),body=()=>{g.beginPath();g.moveTo(...N(-.3,.02));g.quadraticCurveTo(...N(-sw*.95,-.04),...N(-sw*1.08,-.3));g.bezierCurveTo(...T(-sw*1.18,.62),...T(-hw*.97,.3),...T(-hw*.985,.1));g.lineTo(...T(-hw*1.06,-.035));g.quadraticCurveTo(...T(0,-.1),...T(hw*1.06,-.035));g.lineTo(...T(hw*.985,.1));g.bezierCurveTo(...T(hw*.97,.3),...T(sw*1.18,.62),...N(sw*1.08,-.3));g.quadraticCurveTo(...N(sw*.95,-.04),...N(.3,.02));g.closePath()};
 body();g.fillStyle=ded?P.vest:P.top;g.fill();g.save();body();g.clip();const fx=st*.34;
 {const q=g.createLinearGradient(...T(-hw,.4),...T(hw,.4)),dk=ded?P.vest2:P.top2,hi=ded?'#4a8c67':P.hi;q.addColorStop(0,dk);q.addColorStop(.1,dk);q.addColorStop(.17,'rgba(0,0,0,0)');q.addColorStop(.3,'rgba(0,0,0,0)');g.globalAlpha=.55;g.fillStyle=q;g.fillRect(-7,-9,14,12);g.globalAlpha=.4;g.beginPath();g.moveTo(...T(-hw*.52,.12));g.lineTo(...T(-sw*.62,.8));g.lineCap='round';g.strokeStyle=hi;g.lineWidth=.16;g.stroke();g.globalAlpha=.6;const z=g.createLinearGradient(...N(0,.05),...N(0,-.5));z.addColorStop(0,dk);z.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=z;g.fillRect(-7,-9,14,12);g.globalAlpha=1}
 if(ded)dedVest(g,T,N,P,hw,fx,lw,back);
 else if(P.hd)castFit(g,P,T,N,fx,hw,lw,back,t);
 else if(!back){const w=hw*.62,pk=[T(fx-w*.78,.43),T(fx+w*.78,.43),T(fx+w*1.12,.14),T(fx-w*1.12,.14)];g.beginPath();pk.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.lineJoin='round';g.fillStyle='rgba(255,255,255,.07)';g.fill();ink(g,lw*.75);g.setLineDash([.065,.055]);g.beginPath();g.moveTo(...T(fx-w*.72,.39));g.lineTo(...T(fx-w*1.0,.18));g.moveTo(...T(fx+w*.72,.39));g.lineTo(...T(fx+w*1.0,.18));g.moveTo(...T(fx-w*.66,.4));g.lineTo(...T(fx+w*.66,.4));g.lineCap='butt';ink(g,lw*.5,P.hi);g.setLineDash([]);g.lineCap='round'}
 g.beginPath();g.moveTo(...T(-hw*1.1,.095));g.quadraticCurveTo(...T(0,.03),...T(hw*1.1,.095));ink(g,lw*.7);if(!ded)for(let i=1;i<16;i++){const x=(i/8-1)*hw,c=.03*(1-(x/hw)**2);g.globalAlpha=.45;g.beginPath();g.moveTo(...T(x,.085-c*1.1));g.lineTo(...T(x*1.03,-.03-c));ink(g,lw*.38);g.globalAlpha=1}
 g.restore();body();g.lineJoin='round';ink(g,lw);
 // капюшон спереди и шнурки
 if(P.hd)castCollar(g,P,N,fx,st,lw,back);if(!ded&&!back&&(!P.hd||P.fit=='hood2')){const a=p.scarf?0:1;if(a){if(!P.hd)flame(g,T(fx,.56),who=='hero'?.155:.2,lw);for(const s of[-1,1]){const w=nz(t*1.2,3+s)*.035-Math.sin(lean)*.2,Lk=mix(.6,1,(tor-1.2)/.65),P0=N(fx+s*.27,-.2),P1=N(fx+s*.37+w*.4,-.2-.27*Lk),P2=N(fx+s*.27+w,-.2-.5*Lk),P3=N(fx+s*.31+w*1.3,-.2-.74*Lk);for(const[c,l]of[[I,.1+lw],[P.string,.1-lw*.2]]){g.beginPath();g.moveTo(...P0);g.quadraticCurveTo(...P1,...P2);g.lineTo(...P3);ink(g,l,c)}for(const[c,l]of[[I,.135+lw],['#ffb27a',.135-lw*.2]]){g.beginPath();g.moveTo(mix(P2[0],P3[0],.7),mix(P2[1],P3[1],.7));g.lineTo(...P3);ink(g,l,c)}}}
  for(const s of[1,-1]){const k=s*(st<0?-1:1),p0=N(fx*.3+k*.82*mix(1,.9,Math.abs(st)),.16),p1=N(fx*.6+k*.62,-.1),p2=N(fx-k*.1,-.31);for(const[c,l]of[[I,.27+lw],[P.top,.27-lw]]){g.beginPath();g.moveTo(...p0);g.quadraticCurveTo(...p1,...p2);ink(g,l,c)}g.globalAlpha=.6;g.beginPath();g.moveTo(...N(fx*.3+k*.78,.12));g.quadraticCurveTo(...N(fx*.6+k*.58,-.07),...N(fx+k*.02,-.25));ink(g,.075,P.hi);g.globalAlpha=1}}
 if(p.scarf){const c=N(fx,-.14);g.beginPath();g.roundRect(c[0]-.62,c[1]-.17,1.24,.38,.18);fi(g,'#e2452f',lw)}
 const as=[-1,1].filter(s=>s!=far&&p.back!==s);if(st>0)as.reverse();as.forEach(s=>front(s)||arm(s));
 if(ded)dedHead(g,hd[0],-hd[1],p.f||{},P,lw,t);else head(g,hd[0],-hd[1],p.f||{},who,lw,P,t);
 if(back&&!ded&&(!P.hd||P.fit=='hood2')){const q=(x,y)=>N(x,y);g.beginPath();g.moveTo(...q(-.8,.36));g.quadraticCurveTo(...q(-.98,.2),...q(-.78,.02));g.bezierCurveTo(...q(-.5,-.42),...q(.5,-.42),...q(.78,.02));g.quadraticCurveTo(...q(.98,.2),...q(.8,.36));g.quadraticCurveTo(...q(0,.06),...q(-.8,.36));g.closePath();fi(g,P.top,lw);g.globalAlpha=.6;g.beginPath();g.moveTo(...q(0,.1));g.lineTo(...q(0,-.28));ink(g,lw*.55);g.beginPath();g.moveTo(...q(-.68,.2));g.quadraticCurveTo(...q(0,-.1),...q(.68,.2));ink(g,.07,P.hi);g.globalAlpha=1}
 p.mid&&p.mid(g,{hd:[hd[0],-hd[1]],neck:[neck[0],-neck[1]],T,lw});if(far&&front(far))arm(far);as.forEach(s=>front(s)&&arm(s));
 p.after&&p.after(g,{hd:[hd[0],-hd[1]],neck:[neck[0],-neck[1]],T,lw})}
