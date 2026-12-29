// ГЕРОИ ШОРТС-КАНАЛОВ (25.12): «Гоша» (RU) и школа Нико (IT). Рисовка YOOPS (body3), но свои лица (носы), причёски и одежда. Семью YOOPS не трогает.
// Крючки: P.wear(g,S,P,lw) одежда; P.over(g,P,f,lw,t,K) поверх лица (нос, веснушки, шапка); P.hback позади головы; P.slv рукав; P.lgp штанина; P.skp юбка; P.pk рюкзак.
import{cl,mix,nz,HIM,mouthIn}from'./util.js';const I='#2c0865',D=Math.PI/180;
const ink=(g,w,c=I)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()},fi=(g,c,w)=>{g.fillStyle=c;g.fill();if(w)ink(g,w)};
const path=(g,Q,z)=>{g.beginPath();Q.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));z&&g.closePath()};
// точка на шаре без прижатия к краю
const raw=f=>{const y=(f.yaw||0)*D,p=(f.pitch||0)*D,cp=Math.cos(p),sp=Math.sin(p);return(lo,la,r=1)=>{lo=lo*D+y;la*=D;const X=Math.cos(la)*Math.sin(lo),Y=Math.sin(la),Z=Math.cos(la)*Math.cos(lo);return[r*X,-r*(Y*cp+Z*sp),r*(Z*cp-Y*sp)]}};
const tube=(g,Q,r,c,lw)=>{path(g,Q);ink(g,r*2+lw*2);path(g,Q);ink(g,r*2,c)};
// НОС: маленький, торчит в профиль; w — размер, c — цвет
const nose=(g,f,lw,w,c,c2)=>{const R=raw(f),b=R(0,-10,1),e=R(0,-11,1+w*.75);if(e[2]<-.12)return;const a=Math.atan2(e[1]-b[1],e[0]-b[0]),d=Math.hypot(e[0]-b[0],e[1]-b[1]);g.save();g.translate(mix(b[0],e[0],.5),mix(b[1],e[1],.5));g.rotate(d>.03?a:0);g.beginPath();g.ellipse(0,0,w*.62+d*.42,w*.6,0,0,7);const q=g.createRadialGradient(d*.3,-w*.2,.01,0,0,w*1.1);q.addColorStop(0,c);q.addColorStop(1,c2);fi(g,q,lw*.75);g.restore();g.beginPath();g.ellipse(mix(b[0],e[0],.75)-w*.12,mix(b[1],e[1],.75)-w*.24,w*.17,w*.11,-.5,0,7);g.fillStyle='rgba(255,255,255,.9)';g.fill()};
const freck=(g,f,c='#e08a62')=>{const R=raw(f);for(const s of[-1,1])for(const[a,b]of[[29,-17],[36,-14],[34,-22],[42,-19]]){const e=R(s*a,b);if(e[2]<.15)continue;g.beginPath();g.ellipse(e[0],e[1],.026*Math.max(.4,e[2]),.026,0,0,7);g.fillStyle=c;g.fill()}};
// купол шапки от линии la вверх; r — радиус
const dome=(f,R,la,r)=>{const y=f.yaw||0,A=[];for(let v=-90;v<=90;v+=6)A.push(R(v-y,la,r));const e=A[A.length-1],b=A[0];return{A,p:g=>{path(g,A);g.arc(0,0,Math.hypot(e[0],e[1]),Math.atan2(e[1],e[0]),Math.atan2(b[1],b[0]),true);g.closePath()}}};
const line=(f,R,la,r)=>{const y=f.yaw||0,A=[];for(let v=-90;v<=90;v+=6)A.push(R(v-y,la,r));return A};
const grad=(g,a,b,c)=>{const q=g.createLinearGradient(-1,-1,1.1,.3);q.addColorStop(0,b);q.addColorStop(.5,a);q.addColorStop(.75,c);q.addColorStop(1,a);return q};
// ---- ШАПКА-ПЕТУШОК: гребень от лба к затылку, полосы, отворот
function petushok(g,P,f,lw,t,K){const R=K.R,W=raw(f),c=Math.cos((f.yaw||0)*D);
 K.mass(g,P,R,f.yaw||0,a=>a<70?60:a<96?mix(56,-2,(a-70)/26):mix(-2,-32,Math.min(1,(a-96)/34)),1.035,lw);
 // вихор из-под шапки
 for(const L of[[[-20,46],[-30,38],[-26,27],[-14,34],[-8,46]],[[-6,46],[-12,35],[-2,24],[7,34],[10,46]],[[12,46],[10,36],[24,28],[27,38],[28,46]]])K.lockS(g,P,R,L,1.04,lw*.8,0);
 const B=line(f,R,43,1.1),s_=Math.sin((f.yaw||0)*D),e=B[B.length-1],b=B[0],pt=Math.sin((f.pitch||0)*D),tx=pt*.25*c*-1,H=-1.5,sw=nz(t*1.1,3)*.03;
 // гребень: спереди узкий, сбоку высокий веер от лба к затылку
 const w=mix(P.crest?.3:.2,.9,Math.abs(s_)),n=9,C=[];for(let q=0;q<=n;q++){const k=q/n,a=Math.PI*(1-k),z=(q%2?.05:-.02)*Math.abs(s_);C.push([Math.cos(a)*w+sw,H+.3-((P.crest||.95)+z)*Math.sin(a)**.75+tx])}
 g.beginPath();g.moveTo(-w,H+.6);C.forEach(q=>g.lineTo(q[0],q[1]));g.lineTo(w,H+.6);g.closePath();fi(g,grad(g,P.capc,P.capc2,P.caph),lw);g.save();g.clip();for(let q=1;q<n;q++){g.beginPath();g.moveTo(C[q][0]*.55,H+.5);g.lineTo(C[q][0]*.96,C[q][1]+.07);g.globalAlpha=.5;ink(g,lw*.55)}g.globalAlpha=1;path(g,C.map(q=>[q[0]*.93,q[1]+.06]));ink(g,.07,'#fff6ea');g.restore();
 // купол
 const dm=()=>{path(g,B);g.bezierCurveTo(e[0]+.05,e[1]-.5,.72,H+tx,0,H+tx);g.bezierCurveTo(-.72,H+tx,b[0]-.05,b[1]-.5,b[0],b[1]);g.closePath()};dm();fi(g,grad(g,P.capc,P.capc2,P.caph),lw);g.save();dm();g.clip();for(const[y,w_,col]of[[.36,.17,'#fff6ea'],[.55,.15,P.cap3]]){path(g,B.map(q=>[q[0],q[1]-y+tx*.5]));ink(g,w_+lw*1.2);path(g,B.map(q=>[q[0],q[1]-y+tx*.5]));ink(g,w_,col)}for(let q=0;q<24;q++){const a=R(q*15,43,1.1);if(a[2]<.02)continue;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(a[0]*.98,a[1]-.5,a[0]*.45,H);g.globalAlpha=.3;ink(g,lw*.5)}g.restore();
 // отворот
 const V=B.map(q=>[q[0]*1.02,q[1]-.03]);tube(g,V,.125,P.capc,lw);for(let q=-9;q<=9;q++){const lo=q*10-(f.yaw||0),a=R(lo,38,1.14),z=R(lo,49,1.13);g.beginPath();g.moveTo(a[0],a[1]-.03);g.lineTo(z[0],z[1]-.03);g.globalAlpha=.5;ink(g,lw*.55);g.globalAlpha=1}
 path(g,V.map(q=>[q[0],q[1]-.06]));g.globalAlpha=.6;ink(g,.035,P.caph);g.globalAlpha=1}
// пластырь на щеке
const band=(g,f,lw,lo,la)=>{const e=raw(f)(lo,la);if(e[2]<.2)return;g.save();g.translate(e[0],e[1]);g.scale(Math.max(.35,e[2]),1);g.rotate(-.5);g.beginPath();g.roundRect(-.15,-.055,.3,.11,.05);fi(g,'#ffc98a',lw*.7);g.beginPath();g.rect(-.05,-.055,.1,.11);fi(g,'#ffe6c0',lw*.3);g.restore()};
// дырка вместо переднего зуба, когда рот открыт в улыбке
const gap=(g,f)=>{if(f.mouth!='big'&&f.mouth!='scream')return;const m=raw(f)(0,-30);if(m[2]<.3)return;const o=f.open||0;if(f.mouth=='big'&&o<=.12)return;if(HIM){const q=mouthIn(m[0],m[1]+(f.my||0),m[2],f.mouth,o,f.ms||1);g.save();g.translate(q[0],q[1]);g.scale(q[2],q[3]);g.fillStyle='#26086e';g.fillRect(.005,f.mouth=='scream'?.12-.34*(.35+.65*o)*.93:-.045,.05,.09);g.restore();return}const y=m[1]+(f.mouth=='scream'?.12-.34*(.35+.65*o)*.93:-.045);g.fillStyle='#26086e';g.fillRect(m[0]+.005,y,.05,.09)};
// ---- КОСЫ
const braid=(g,P,e,lw,W,d)=>{const x=e[0],y=e[1],N=5;for(let i=N;i>=0;i--){const k=i/N,X=x+d*(.12+.2*Math.sin(k*2.2))+W*k*2,Y=y+.12+k*1.12,r=.235-.055*k;for(const s of[-1,1]){g.save();g.translate(X+s*r*.42,Y);g.rotate(s*.6);g.beginPath();g.ellipse(0,0,r*.66,r*.98,0,0,7);g.fillStyle=grad(g,P.hair,P.hair2,P.hairh);g.fillStyle=s>0?P.hair:mix(0,1,1)&&P.hairh2||P.hair;g.fill();ink(g,lw*.8);g.beginPath();g.moveTo(-r*.15,-r*.6);g.quadraticCurveTo(r*.25,0,-r*.05,r*.6);ink(g,.028,P.hair2);g.restore()}}
 const X=x+d*(.12+.2*Math.sin(2.2))+W*2,Y=y+1.36;g.beginPath();g.moveTo(X-.1,Y);g.quadraticCurveTo(X-.22,Y+.26,X-.06,Y+.36);g.quadraticCurveTo(X,Y+.27,X+.07,Y+.37);g.quadraticCurveTo(X+.22,Y+.22,X+.1,Y);g.closePath();fi(g,P.hair,lw*.8);for(const s of[-1,1]){g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+s*.1,Y-.2,X+s*.3,Y-.16,X+s*.26,Y);g.bezierCurveTo(X+s*.3,Y+.16,X+s*.1,Y+.17,X,Y);fi(g,P.bow,lw*.7)}g.beginPath();g.arc(X,Y,.075,0,7);fi(g,P.bow,lw*.7)};
const braids=(front)=>(g,P,f,lw,t,K)=>{const W=nz(t*1.2,4)*.04;for(const s of[-1,1]){const e=K.R(s*96,-6,1.03);if((e[2]>=.05)==front)braid(g,P,e,lw,W,e[0]>=0?1:-1)}};
// волосы по чашке: линия роста a(угол от лица) + пряди
const caphair=(g,P,f,lw,K,hl,L)=>{K.mass(g,P,K.R,f.yaw||0,hl,1.055,lw);for(const l of L)K.lockS(g,P,K.R,l,1.1,lw)};
// ---- ЗАЧЁС 90-х: высокая чёлка-волна, хвост на макушке с резинкой
const pony=(g,P,e,lw,W)=>{const d=e[0]>=0?1:-1,x=e[0],y=e[1];g.beginPath();g.moveTo(x-.12,y+.05);g.bezierCurveTo(x-.1,y-.55,x+d*.5,y-.6,x+d*.72+W,y-.22);g.bezierCurveTo(x+d*.98+W*2,y+.15,x+d*.9+W*2,y+.6,x+d*.7+W*2,y+.95);g.quadraticCurveTo(x+d*.68+W,y+.7,x+d*.56+W,y+.78);g.bezierCurveTo(x+d*.6,y+.35,x+d*.35,y+.1,x+d*.12,y+.16);g.closePath();fi(g,grad(g,P.hair,P.hair2,P.hairh),lw);for(const[k,c,w]of[[.2,P.hair2,.03],[.42,P.hairh,.05],[.6,P.hair2,.03]]){g.beginPath();g.moveTo(x+d*.05,y-.05);g.bezierCurveTo(x+d*k,y-.42+k*.2,x+d*(k+.3)+W,y,x+d*(k+.1)+W*2,y+.6);ink(g,w,c)}g.beginPath();for(let i=0;i<=48;i++){const a=i/48*6.283,r=.19+.018*Math.sin(a*7);g[i?'lineTo':'moveTo'](x+Math.cos(a)*r*1.2,y+.02+Math.sin(a)*r)}g.closePath();fi(g,P.bow,lw*.8)};
const mama90=(g,P,f,lw,t,K)=>{const R=K.R,W=nz(t*1.2,4)*.04;caphair(g,P,f,lw,K,a=>a<40?52:a<92?mix(48,-10,(a-40)/52):mix(-12,-46,Math.min(1,(a-92)/40)),[[[-52,56],[-70,34],[-76,4],[-86,-16],[-94,8],[-84,44]],[[52,56],[70,34],[76,4],[86,-16],[94,8],[84,44]]]);
 for(const s of[-1,1])for(const[lo,la,q]of[[70,34,.25],[80,12,.26],[86,-12,.25],[92,-34,.22],[112,24,.27],[112,-4,.27],[114,-30,.24],[142,20,.28],[142,-8,.28],[144,-34,.25]]){const e=R(s*lo,la,1.12);if(e[2]>-.12)K.curl(g,P,e[0]+W*.4,e[1],q,lo*.05+la,lw*.85)}{for(const la of[22,-8,-34]){const e=R(180,la,1.1);if(e[2]>0)K.curl(g,P,e[0],e[1],.28,la,lw*.85)}}
 // чёлка-волна валиком
 for(const[lo,la,r]of[[-46,50,.25],[-30,57,.3],[34,54,.27],[-10,60,.34],[14,58,.33]]){const e=R(lo,la,1.1);if(e[2]>0)K.curl(g,P,e[0],e[1],r,lo*.06+2,lw*.9)}
 const e=raw(f)(180,72,1.18);pony(g,P,e,lw,W)};
// серьги-кольца
const hoops=(g,f,lw,c)=>{const R=raw(f);for(const s of[-1,1]){const e=R(s*90,-16,1.0);if(e[2]<-.1)continue;g.beginPath();g.ellipse(e[0]+s*.02,e[1]+.15,.1,.14,0,0,7);ink(g,.05+lw*1.2);ink(g,.05,c)}};
// ---- УСЫ щёткой и лысина с волосами по бокам
const batHead=(g,P,f,lw,t,K)=>{const R=K.R,W=raw(f),c=Math.cos((f.yaw||0)*D);K.mass(g,P,R,f.yaw||0,a=>a<62?86:a<78?mix(86,22,(a-62)/16):a<100?mix(22,-14,(a-78)/22):-30,1.045,lw);
 // три волосины зачёсом
 for(const k of[0,1,2]){const A=[];for(let i=0;i<=10;i++)A.push(W(mix(-64,58,i/10),64+k*7+6*Math.sin(i/10*3.14),1.05));if(A[5][2]>-.05){path(g,A);ink(g,.075+lw*.6);path(g,A);ink(g,.05,P.hair)}}
 const h=W(-22,48);if(h[2]>.1){g.beginPath();g.ellipse(h[0],h[1],.17,.07,-.5,0,7);g.fillStyle='rgba(255,255,255,.95)';g.fill()}
 // щетина
 for(let i=0;i<34;i++){const e=W(-52+((i*37)%104),-36-((i*19)%26));if(e[2]<.12)continue;g.beginPath();g.moveTo(e[0],e[1]);g.lineTo(e[0]+.012,e[1]+.035);g.globalAlpha=.5;ink(g,.022,'#7a6a98')}g.globalAlpha=1;
 // усы
 const o=(f.open||0)*.02,sm=f.mouth=='smile'||f.mouth=='big'?-.03:0,V=[[-31,-29+0],[-27,-17],[-10,-13.5],[0,-15.5],[10,-13.5],[27,-17],[31,-29],[17,-25],[0,-23],[-17,-25]].map(q=>W(q[0],q[1],1.05));if(W(0,-20)[2]>-.05){K.smooth(g,V.map((q,i)=>[q[0],q[1]-o+(i==0||i==6?sm:0)]));fi(g,grad(g,P.hair,P.hair2,P.hairh),lw*.85);for(let i=-5;i<=5;i++){const a=W(i*4.6,-15.5,1.06),b=W(i*5.6,-24,1.06);if(b[2]<.05)continue;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);ink(g,.024,i%2?P.hair2:P.hairh)}}
 for(const s of[-1,1]){const e=W(s*90,-4,1.02);if(e[2]<-.2)continue;g.beginPath();g.ellipse(e[0]+s*.0,e[1],.13,.2,0,0,7);fi(g,'#fff6fb',lw*.85);g.beginPath();g.arc(e[0],e[1]+.01,.07,1,5);ink(g,lw*.5)}
 nose(g,f,lw,.21,'#ffd0c8','#f08a8a')};
// ---- УЧИТЕЛЬНИЦА: гладкие волосы, высокий узел, седая прядь, ручка в узле
const knotB=(g,P,f,lw)=>{const e=raw(f)(180,68,1.22);g.save();g.translate(e[0],e[1]);for(const[a,c]of[[-.7,'#e8334a']]){g.save();g.rotate(a);g.beginPath();g.roundRect(-.72,-.055,1.44,.11,.05);fi(g,c,lw*.8);g.beginPath();g.moveTo(.72,-.055);g.lineTo(.88,0);g.lineTo(.72,.055);g.closePath();fi(g,'#fff6ea',lw*.7);g.restore()}g.beginPath();g.ellipse(0,0,.4,.44,0,0,7);fi(g,grad(g,P.hair,P.hair2,P.hairh),lw);for(const[r,q]of[[.29,.4],[.19,1.6],[.09,2.6]]){g.beginPath();g.ellipse(0,.02,r,r*1.1,q,.2,5.2);ink(g,.03,P.hairh)}g.restore()};
const prof=(g,P,f,lw,t,K)=>{const R=K.R;K.mass(g,P,R,f.yaw||0,a=>a<20?52+a*.1:a<90?mix(54,-2,(a-20)/70):mix(-2,-40,Math.min(1,(a-90)/36)),1.05,lw);
 for(const[a,b]of[[4,13]]){const A=[],B=[];for(let i=0;i<=8;i++){const k=i/8;A.push(R(mix(a,-2,k),mix(53,88,k),1.06));B.unshift(R(mix(b,4,k),mix(53,88,k),1.06))}if(A[0][2]>.02){path(g,[...A,...B],1);fi(g,'#f2ecfa',lw*.5)}}
 knotB(g,P,f,lw);{const Q=raw(f);for(const s of[-1,1]){const e=Q(s*88,-17,1.02);if(e[2]>-.2){g.beginPath();g.arc(e[0],e[1]+.05,.075,0,7);fi(g,'#fffaf0',lw*.7)}}}nose(g,f,lw,.16,'#fff0f2','#e8b0c8');
 // очки-половинки на кончике носа с цепочкой
 const W=raw(f),O=[];for(const s of[-1,1]){const e=W(s*19,-9,1.06);if(e[2]>.25)O.push([s,e])}const m=W(0,-7,1.1);for(const[s,e]of O){const w=.25*cl(e[2]*1.08,.3,1),h=W(s*84,-2,1.03);g.beginPath();g.moveTo(m[0],m[1]);g.lineTo(e[0]-s*w,e[1]-.02);ink(g,.05+lw);ink(g,.045,P.gl);if(h[2]>-.1){g.beginPath();g.moveTo(e[0]+s*w,e[1]-.04);g.lineTo(h[0],h[1]);ink(g,.05+lw);ink(g,.045,P.gl)}g.beginPath();g.moveTo(e[0]-w,e[1]-.05);g.lineTo(e[0]+w,e[1]-.05);g.bezierCurveTo(e[0]+w,e[1]+.26,e[0]-w,e[1]+.26,e[0]-w,e[1]-.05);g.closePath();g.fillStyle='rgba(200,235,255,.3)';g.fill();ink(g,.055+lw*.7);ink(g,.05,P.gl)}};
// ---- НИКО: копна тёмных кудрей, выбрит низ
const nicoHead=(g,P,f,lw,t,K)=>{const R=K.R,W=raw(f),w=nz(t*1.2,4)*.03;K.mass(g,{...P,hair:P.hair2,hairh:P.hair},R,f.yaw||0,a=>a<40?50:a<84?mix(48,4,(a-40)/44):mix(4,-26,Math.min(1,(a-84)/30)),1.03,lw);
 const L=[];for(const[la,n,o,r]of[[18,12,0,.24],[38,11,14,.29],[60,8,0,.32],[82,3,20,.36]])for(let i=0;i<n;i++){const lo=((i*360/n+o+540)%360)-180;if(la<20&&Math.abs(lo)<76||la<45&&Math.abs(lo)<48)continue;L.push([lo,la,r])}for(const q of[[-44,42,.23],[-26,44,.25],[-7,41,.27],[14,45,.25],[31,43,.23],[46,38,.21],[3,32,.17]])L.push(q);
 L.map(q=>[R(q[0],q[1],1.12),q]).filter(q=>q[0][2]>-.05).sort((a,b)=>a[0][2]-b[0][2]).forEach(([e,q])=>K.curl(g,P,e[0]+w,e[1],q[2],q[0]*.05+q[1],lw*.85));
 for(const s of[-1,1]){const e=W(s*90,-5,1.02);if(e[2]<-.15)continue;g.beginPath();g.ellipse(e[0],e[1],.12,.18,0,0,7);fi(g,'#fff6fb',lw*.85);g.beginPath();g.arc(e[0],e[1]+.01,.06,1,5);ink(g,lw*.5)}
 nose(g,f,lw,.13,'#fff0ee','#f0b0b8')};
// ======== одежда
const sleeve=(k,c,c2,band_)=>(g,Q,lw)=>{const n=Math.round((Q.length-1)*k),z=Q[0],y=Q[2];path(g,[[z[0]-(y[0]-z[0])*3,z[1]-(y[1]-z[1])*3],...Q.slice(0,n+1)]);g.lineCap='butt';const w=Q[0][2]*2+.06;g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';g.stroke();const a=Q[n-1],b=Q[n],u=Math.atan2(b[1]-a[1],b[0]-a[0]);const X=(o,col,W)=>{const x=b[0]+Math.cos(u)*o,y=b[1]+Math.sin(u)*o,r=b[2]+.05;g.beginPath();g.moveTo(x-Math.sin(u)*r,y+Math.cos(u)*r);g.lineTo(x+Math.sin(u)*r,y-Math.cos(u)*r);g.strokeStyle=col;g.lineWidth=W;g.lineCap='butt';g.stroke()};if(band_)X(-.09,band_,.13);X(0,I,lw)};
const shade2=(g,Q,c2,LX=globalThis.LX??.6)=>{const m=Q[0][2],s=LX>0?-1:1;path(g,Q.map(q=>[q[0]+s*m*.8,q[1]]));g.globalAlpha=.3;ink(g,m*.9,c2);g.globalAlpha=1};
const stripeLeg=(n,col)=>(g,Q,lw,l,c)=>{const e=l.k*c>0?1:-1,v=Math.abs(c);for(let i=0;i<n;i++){path(g,Q.map(q=>[q[0]+e*q[2]*(.72-i*.3)*Math.max(.12,v)+(1-v)*q[2]*(i-.5)*.36,q[1]]));ink(g,.055,col)}};
const SK={arm:'#fff8fb',arm2:'#c8a8dc',armh:'#ffffff'};
const wavy=(S,u0,u1,a0,a1,col,lw)=>S.poly([[a0,u0],[mix(a0,a1,.5),u0],[a1,u0],[a1,u1],[mix(a0,a1,.5),u1],[a0,u1]],col,lw);
const WEAR={
 // ветровка 90-х: три цвета углом, молния
 gosha(g,S,P,lw){for(const s of[-1,1])for(const[a,b,A,B,col]of[[0,100,.62,.62,P.c2],[80,180,.62,.62,P.c2]])S.poly([[s*a,a?.62:.5],[s*(a+b)/2,.62],[s*b,.62],[s*b,.36],[s*(a+b)/2,.36],[s*a,a?.36:.24]],col,lw*.6);
  for(const s of[-1,1]){const L=[[0,.24],[s*50,.36],[s*90,.36],[s*140,.36],[s*180,.36]],L2=[[0,.5],[s*50,.62],[s*90,.62],[s*140,.62],[s*180,.62]];S.line(L,.09+lw,I);S.line(L,.08,P.c3);S.line(L2,.09+lw,I);S.line(L2,.08,'#fff6ea')}
  S.line([[0,1],[0,-.08]],.1+lw,I);S.line([[0,1],[0,-.08]],.085,'#fff6ea');for(let i=0;i<13;i++)S.line([[-2.4,.96-i*.08],[2.4,.96-i*.08]],.022,I,.6);S.poly([[-3.5,.8],[3.5,.8],[3,.68],[-3,.68]],'#ffc23a',lw*.6);
  for(const s of[-1,1])S.line([[s*34,.26],[s*58,.1]],.05,I,.8)},
 // тельняшка-майка
 batya(g,S,P,lw){const skin='#fff8fb';for(let i=0;i<8;i++){const w=[],u=.86-i*.125;for(let a=0;a<=360;a+=15)w.push([a,u+.012*Math.cos(a*D)]);S.line(w,.105,P.st)}
  // вырезы: шея и плечи
  if(S.poly([[-30,1.02],[-27,.86],[0,.72],[27,.86],[30,1.02]],skin,0)){S.line([[-30,1.02],[-27,.86],[0,.72],[27,.86],[30,1.02]],.07+lw,I);S.line([[-30,1.02],[-27,.86],[0,.72],[27,.86],[30,1.02]],.06,P.st);for(const[x,u]of[[-7,.83],[0,.79],[7,.83],[-3,.88],[4,.88]])S.line([[x,u],[x+2,u+.04]],.028,'#8a5a3a')}
  for(const s of[-1,1]){const q=[[s*56,1.02],[s*62,.82],[s*78,.66],[s*96,.6],[s*114,.66],[s*122,.84],[s*124,1.02]];if(S.poly(q,skin,0)){S.line(q,.07+lw,I);S.line(q,.06,P.st)}}
 },
 // халат в цветах, запах и пояс
 mama(g,S,P,lw){flow(S,P,lw,[[30,.8],[-40,.62],[62,.5],[-72,.86],[110,.72],[-116,.5],[150,.86],[-160,.7],[180,.45],[-48,.3],[70,.24],[130,.35]]);
  if(S.poly([[-24,1.02],[4,.52],[24,1.02]],'#fffaf4',0)){for(const u of[.74,.88])S.line([[-16,u],[16,u]],.04,'#ff9ab8',.8)}
  S.line([[24,1.02],[4,.5],[-14,.16]],.17+lw,I);S.line([[24,1.02],[4,.5],[-14,.16]],.16,P.c2);S.line([[-24,1.02],[2,.54]],.17+lw,I);S.line([[-24,1.02],[2,.54]],.16,P.c2);
  S.band(.04,.19,P.c2,lw*.8,.02);S.put(-16,.1,g=>{for(const s of[-1,1]){g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*.1,-.22,s*.36,-.2,s*.32,0);g.bezierCurveTo(s*.34,.16,s*.1,.16,0,0);fi(g,P.c2,lw*.75);g.beginPath();g.moveTo(0,.04);g.quadraticCurveTo(s*.06,.25,s*.12,.5);ink(g,.11+lw);ink(g,.1,P.c2)}g.beginPath();g.arc(0,.02,.09,0,7);fi(g,P.c2,lw*.75)})},
 // футбольная форма
 nico(g,S,P,lw){for(const a of[-60,-36,36,60,120,144,168,192,216,240])S.line([[a,1],[a,-.1]],.085,P.hi,.6);for(const s of[-1,1])S.line([[s*90,.7],[s*90,-.08]],.16,'#fff6ea');
  const num=(b,h)=>g=>{g.font=`900 ${h}px Arial Black, DejaVu Sans, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=.13;g.strokeStyle=I;g.strokeText('10',0,b);g.fillStyle='#fff';g.fillText('10',0,b)};S.put(0,.46,num(0,.62));S.put(180,.5,num(0,.92));S.line([[152,.86],[180,.84],[208,.86]],.11,'#fff');
  S.put(36,.78,g=>{g.beginPath();g.moveTo(-.12,-.12);g.lineTo(.12,-.12);g.lineTo(.12,.03);g.quadraticCurveTo(.1,.13,0,.18);g.quadraticCurveTo(-.1,.13,-.12,.03);g.closePath();fi(g,'#ffc23a',lw*.7);g.beginPath();g.arc(0,0,.05,0,7);g.fillStyle='#e8433a';g.fill()});
  // лямки рюкзака
  for(const s of[-1,1]){const q=[[s*40,1.02],[s*42,.7],[s*58,.4],[s*84,.22]];S.line(q,.17+lw,I,1,.02);S.line(q,.16,P.pack,1,.02);S.line(q,.035,P.packh,.9,.03)}},
 // комбинезон, карман с маркерами
 giulia(g,S,P,lw){for(let i=0;i<8;i++){const w=[];for(let a=0;a<=360;a+=20)w.push([a,.95-i*.11]);S.line(w,.055,P.st)}S.band(-.1,.36,P.leg,lw*.8,.01);if(S.poly([[-38,.78],[38,.78],[44,.32],[-44,.32]],P.leg)){}for(const s of[-1,1]){S.line([[s*31,.76],[s*36,1.02]],.15+lw,I);S.line([[s*31,.76],[s*36,1.02]],.15,P.leg);S.dot(s*31,.74,.075,'#ffc23a');S.line([[180+s*12,.34],[180+s*32,1.02]],.15+lw,I);S.line([[180+s*12,.34],[180+s*32,1.02]],.15,P.leg)}
  for(const[a,c]of[[-15,'#ff5a7a'],[-7.5,'#ffc23a'],[0,'#35c47a'],[7.5,'#2f9fe8'],[15,'#a05ae8']]){S.line([[a,.5],[a,.78+.03*Math.cos(a)]],.105+lw*1.1,I,1,.02);S.line([[a,.5],[a,.7]],.1,'#fffaf4',1,.02);S.line([[a,.72],[a,.79+.03*Math.cos(a)]],.1,c,1,.02)}
  S.poly([[-24,.6],[24,.6],[22,.36],[-22,.36]],P.legh,lw*.8,.02);S.line([[-22,.57],[22,.57]],.025,'#fff6ea',.9,.03);S.put(0,.47,g=>{g.beginPath();g.moveTo(0,.1);g.bezierCurveTo(-.2,-.04,-.1,-.17,0,-.06);g.bezierCurveTo(.1,-.17,.2,-.04,0,.1);g.closePath();fi(g,'#ff5a7a',lw*.6)})},
 // жакет, жабо, брошь, часы на цепочке
 ferri(g,S,P,lw){if(S.poly([[-24,1.02],[0,.4],[24,1.02]],'#fffaf4',0)){for(const u of[.88,.76,.64,.54])S.line([[-9,u+.03],[-4,u-.03],[0,u+.03],[4,u-.03],[9,u+.03]],.1+lw,I);for(const u of[.88,.76,.64,.54])S.line([[-9,u+.03],[-4,u-.03],[0,u+.03],[4,u-.03],[9,u+.03]],.09,'#fffaf4')}
  for(const s of[-1,1]){S.poly([[s*24,1.02],[s*46,.84],[s*34,.75],[s*38,.66],[s*1,.38]],P.c2);S.poly([[s*34,.24],[s*62,.24],[s*62,.15],[s*34,.15]],P.c2)}S.line([[0,.4],[-2,-.1]],lw*.9);for(const u of[.3,.14])S.dot(5,u,.055,'#ffc23a');S.dot(-40,.6,.09,'#ffc23a',lw*.7);S.dot(-40,.6,.045,'#e8334a',lw*.3);S.line([[180,.7],[180,-.1]],lw*.6)}};
function flow(S,P,lw,L){for(const[a,u]of L)S.put(a,u,g=>{for(let i=0;i<5;i++){const q=i*1.257;g.beginPath();g.arc(Math.cos(q)*.085,Math.sin(q)*.085,.068,0,7);g.fillStyle=P.fl;g.fill()}g.beginPath();g.arc(0,0,.055,0,7);g.fillStyle='#ffd34d';g.fill()})}
// шорты и гольфы
const shorts=(P0)=>(g,Q,lw)=>{const n=Math.round((Q.length-1)*.52),w=Q[0][2]*2.3;path(g,Q.slice(0,n+1));g.strokeStyle=P0.sh;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';g.stroke();shade2(g,Q.slice(0,n),P0.sh2);const b=Q[n];g.beginPath();g.moveTo(b[0]-1,b[1]);g.lineTo(b[0]+1,b[1]);ink(g,lw);const m=Math.round((Q.length-1)*.74),h=Q[m];g.beginPath();g.rect(h[0]-1,h[1],2,2);g.fillStyle=P0.sock;g.fill();shade2(g,Q.slice(m),'#7a9ad0');for(const o of[.07,.19]){g.beginPath();g.moveTo(h[0]-1,h[1]+o);g.lineTo(h[0]+1,h[1]+o);g.lineCap='butt';g.strokeStyle=P0.top;g.lineWidth=.07;g.stroke()}g.beginPath();g.moveTo(h[0]-1,h[1]);g.lineTo(h[0]+1,h[1]);ink(g,lw*.8)};
// рюкзак за спиной
const pack=(g,{B,c,s,tor,lw},P)=>{const e=B(0,.52,-.92),w=mix(.42,.78,Math.abs(c)),h=tor*.47;g.beginPath();g.roundRect(e[0]-w,e[1]-h,w*2,h*2,.34);fi(g,grad(g,P.pack,P.pack2,P.packh),lw);g.save();g.clip();if(c<.2){g.beginPath();g.roundRect(e[0]-w*.72,e[1]+h*.02,w*1.44,h*.78,.16);fi(g,P.pack2,lw*.8);g.beginPath();g.moveTo(e[0]-w*.55,e[1]+h*.18);g.lineTo(e[0]+w*.55,e[1]+h*.18);ink(g,.045,'#ffc23a');g.beginPath();g.moveTo(e[0]-w,e[1]-h*.38);g.quadraticCurveTo(e[0],e[1]-h*.2,e[0]+w,e[1]-h*.38);ink(g,lw*.8)}g.restore();g.beginPath();g.moveTo(e[0]-.18,e[1]-h);g.quadraticCurveTo(e[0],e[1]-h-.26,e[0]+.18,e[1]-h);ink(g,.08+lw);ink(g,.07,P.pack2);if(c<.2){const y=e[1]+h*.36,x=e[0]+w*.5;g.beginPath();g.arc(x,y+.16,.12,0,7);fi(g,'#fff',lw*.7);g.beginPath();g.arc(x,y+.16,.045,0,7);g.fillStyle=I;g.fill()}};
const B={eye:1,sole:'#fff',pro:1,r3:1,hd:'x'};
export const KIDS={
 // ---------- РУССКИЙ КАНАЛ «ГОША»
 gosha:{...B,wear:WEAR.gosha,over:(g,P,f,lw,t,K)=>{freck(g,f);gap(g,f);band(g,f,lw,-44,-20);petushok(g,P,f,lw,t,K);nose(g,f,lw,.15,'#ffb0a8','#f0606a')},top:'#1fb5a8',top2:'#0c6f70',hi:'#8af4e4',c2:'#7a4ad0',c3:'#ffc23a',leg:'#3a4a9a',legh:'#7a8ae0',leg2:'#1e2660',turn:'#3a4a9a',lgp:stripeLeg(2,'#fff6ea'),shoe:'#fff3e2',toe:1,fit:'track',hair:'#b8702a',hair2:'#74400f',hairh:'#f0b060',capc:'#e8433a',capc2:'#a01c30',caph:'#ff9a80',cap3:'#2f7fe0',blush:.62,cp:1,rig:{hip:1.26,tor:1.36,sw:.74,hw:.9,arm:.6,sl:.25,lg:.35}},
 batya:{...B,wear:WEAR.batya,over:batHead,top:'#fffaf4',top2:'#b8a8d0',hi:'#ffffff',st:'#2f66b8',...SK,bare:1,leg:'#2b4fa8',legh:'#6a90e8',leg2:'#16296a',turn:'#2b4fa8',lgp:stripeLeg(3,'#fff6ea'),shoe:'#8a4a2a',shoe2:'#c07a44',sole:'#3a2016',fit:'tank',hair:'#5a3626',hair2:'#331a14',hairh:'#9a6a48',blush:.5,cp:-1,dep:1.42,rig:{hip:1.9,tor:1.92,sw:.98,hw:1.2,sl:.3,lg:.4}},
 mamag:{...B,wear:WEAR.mama,over:(g,P,f,lw,t,K)=>{mama90(g,P,f,lw,t,K);hoops(g,f,lw,'#ffc23a');nose(g,f,lw,.12,'#fff0ee','#f0a8b8')},lash:1,top:'#5f9df0',top2:'#2a58b0',hi:'#bcdcff',c2:'#ff7aa8',fl:'#fff6fa',leg:'#fff0f2',legh:'#ffffff',leg2:'#d8b0cc',turn:'#fff0f2',shoe:'#ff7aa8',shoe2:'#ffb8d0',sole:'#fff',fit:'robe',skirt:.98,skw:.94,hem:'#ff7aa8',skp:(Z,y0,P,lw)=>flow(Z,P,lw,[[-30,-.1],[26,-.22],[-62,-.3],[64,-.08],[0,-.42],[100,-.25],[-104,-.12],[150,-.3],[-150,-.4],[180,-.12]]),hair:'#f2b83a',hair2:'#b87414',hairh:'#fff0a0',bow:'#ff5a8a',blush:.6,cp:1,rig:{sw:.78,hw:.96,sl:.262,lg:.34}},
 // ---------- ИТАЛЬЯНСКИЙ КАНАЛ: школа
 nico:{...B,wear:WEAR.nico,over:nicoHead,pk:pack,slv:sleeve(.42,'#2f9ff0','#155fa8','#fff6ea'),top:'#2f9ff0',top2:'#1258a0',hi:'#a8e0ff',st:'#fff6ea',...SK,bare:1,leg:'#fff8fb',leg2:'#c8a8dc',legh:'#ffffff',turn:'#fff',noturn:1,lgp:shorts({sh:'#2a3f9a',sh2:'#141c58',sock:'#fff6ea',top:'#2f9ff0'}),shoe:'#ff6a2a',toe:1,fit:'tee',hair:'#4a2f3e',hair2:'#24142a',hairh:'#96657a',pack:'#e8433a',pack2:'#a01c30',packh:'#ff8a70',blush:.5,cp:-1,rig:{hip:1.4,tor:1.4,sw:.74,hw:.86,arm:.64,sl:.225,lg:.31}},
 giulia:{...B,wear:WEAR.giulia,hback:braids(false),over:(g,P,f,lw,t,K)=>{freck(g,f,'#e0705a');caphair(g,P,f,lw,K,a=>a<34?48:a<92?mix(46,-6,(a-34)/58):-34,[[[2,80],[-14,66],[-36,44],[-50,18],[-60,14],[-58,44],[-30,72]],[[-2,80],[14,66],[36,44],[50,18],[60,14],[58,44],[30,72]],[[-2,78],[-18,60],[-30,38],[-27,28],[-14,34],[-3,56]],[[-3,78],[-8,58],[-13,34],[-6,27],[4,34],[5,58]],[[2,78],[6,58],[8,34],[16,27],[24,36],[17,60]]]);braids(true)(g,P,f,lw,t,K);nose(g,f,lw,.115,'#fff0ee','#f0a8b0')},specs11:'#1fa39c',lash:1,top:'#fff6ea',top2:'#c8a8c8',hi:'#ffffff',st:'#ff8a5a',leg:'#7a52c8',legh:'#a888f0',leg2:'#452a88',turn:'#a888f0',shoe:'#ffc23a',toe:1,fit:'bib',slv:(g,Q,lw)=>{for(let i=1;i<Q.length;i+=2){const a=Q[i-1],b=Q[Math.min(i+1,Q.length-1)],q=Q[i],u=Math.atan2(b[1]-a[1],b[0]-a[0]),r=q[2]+.05;g.beginPath();g.moveTo(q[0]-Math.sin(u)*r,q[1]+Math.cos(u)*r);g.quadraticCurveTo(q[0]+Math.cos(u)*.08,q[1]+Math.sin(u)*.08,q[0]+Math.sin(u)*r,q[1]-Math.cos(u)*r);ink(g,.06,'#ff8a5a')}},hair:'#c8481e',hair2:'#7a220c',hairh:'#ff9a58',hairh2:'#e0662c',bow:'#35c47a',blush:.6,cp:1,rig:{hip:1.42,tor:1.38,sw:.7,hw:.84,arm:.62,sl:.222,lg:.31}},
 ferri:{...B,wear:WEAR.ferri,over:prof,gl:'#ffc23a',lash:1,top:'#1f8a68',top2:'#0c4a40',hi:'#7ae0b8',c2:'#166a54',leg:'#5a3a6a',legh:'#8a6aa0',leg2:'#331a44',shoe:'#e8334a',shoe2:'#ff6a7a',sole:'#5a1a2a',turn:'#5a3a6a',fit:'suit',skirt:.86,skw:.66,hem:'#166a54',in:'#fffaf4',hair:'#3a3054',hair2:'#1c1434',hairh:'#7a70a8',blush:.38,cp:-1,rig:{hip:2.2,tor:1.98,sw:.74,hw:.84,sl:.24,lg:.3,arm:.9}}};
export const KROLE={gosha:['teen','gosha',.262],batya:['adult','batya',.318],mamag:['adult','mamag',.29],nico:['teen','nico',.262],giulia:['teen','giulia',.258],ferri:['adult','ferri',.29]};

export{shorts,sleeve,ink,fi,path,raw,tube,nose,freck,band,gap,line,grad,petushok,hoops,WEAR,stripeLeg,flow,SK,B as BASE_,I,D};
