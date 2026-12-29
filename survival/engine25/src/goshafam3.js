// СЕМЬЯ ГОШИ, круг 3 (25.12): без крайностей. Гоша k1..k3 красивый главный герой, мама m3 с длинными волосами, брат b3 — молодой папа.
import{cl,mix,nz,HIM,mouthIn}from'./util.js';import{ink,fi,path,raw,freck,grad,WEAR,stripeLeg,SK,BASE_ as B,I,D}from'./kids.js';
import{GF as G2,GROLE as GR2,rG}from'./goshafam2.js';import{HAIR as H,ears,stache,hoodW,J,SOCK,R0,no}from'./goshafam.js';
import{ushBack,ushFront}from'./ushanka.js';import{GPT}from'./gpt.js';
const T=()=>globalThis.NOW||0;
// ВОЛОСЫ ОБЪЁМОМ: шапка + лепестки [lo,la, lo2,la2,r2, ширина, изгиб]; общий контур, без швов. back — часть позади головы
const hairU=(g,P,f,lw,K,o,back)=>{const W=raw(f),y=f.yaw||0,L=[];const t=T();
 if(!back){const A=[],n=40,r=o.r||1.06;for(let i=0;i<=n;i++){const v=-90+180*i/n,lo=v-y;A.push(K.R(lo,o.hl(Math.abs(((lo+540)%360)-180),((lo+540)%360)-180),r))}const p=new Path2D();A.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));const a=A[n],b=A[0];p.arc(0,0,r,Math.atan2(a[1],a[0]),Math.atan2(b[1],b[0]),true);p.closePath();L.push({p})}
 o.pt.forEach((q,i)=>{const[lo,la,l2,a2,r2,w,k=.18]=q,b=W(lo,la,1.0),e=W(l2,a2,r2),m=W((lo+l2)/2,(la+a2)/2,(1+r2)/2*1.03);const bk=(b[2]+e[2])/2<-.12;if(bk!=!!back)return;const s=nz(t*1.2,i)*.025,E=[e[0]+s,e[1]],dx=E[0]-b[0],dy=E[1]-b[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,X=m[0]+nx*k*d,Y=m[1]+ny*k*d,p=new Path2D();p.moveTo(b[0]-nx*w,b[1]-ny*w);p.quadraticCurveTo(X-nx*w*1.05,Y-ny*w*1.05,E[0],E[1]);p.quadraticCurveTo(X+nx*w*.85,Y+ny*w*.85,b[0]+nx*w,b[1]+ny*w);p.quadraticCurveTo(b[0]-dx/d*w,b[1]-dy/d*w,b[0]-nx*w,b[1]-ny*w);L.push({p,b,E,X,Y,nx,ny,w,z:e[2],i})});
 const st=()=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=I;g.lineWidth=lw*2};L.forEach(l=>{st();g.stroke(l.p)});const c=g.createLinearGradient(-.9,-1.5,.9,.4);c.addColorStop(0,P.hairh);c.addColorStop(.28,P.hair);c.addColorStop(.7,P.hair);c.addColorStop(1,P.hair2);g.fillStyle=back?P.hair2:c;L.forEach(l=>g.fill(l.p));if(back)return;
 // пряди: кромка и блик
 for(const l of L){if(!l.b)continue;const{b,E,X,Y,nx,ny,w}=l,q=(o_,a,c_,wd,k0=.25,k1=.95)=>{const A=[];for(let i=0;i<=10;i++){const k=mix(k0,k1,i/10),u=1-k,ww=w*(1-k*k)*o_;A.push([u*u*b[0]+2*u*k*X+k*k*E[0]+nx*ww,u*u*b[1]+2*u*k*Y+k*k*E[1]+ny*ww])}g.save();g.globalAlpha=a;path(g,A);ink(g,wd,c_);g.restore()};q(-1,1,I,lw*.62,.42,1);q(-.35,.8,P.hair2,.032);q(.32,.85,P.hairh,.055,.3,.75)}};
const mk=o=>({hback:(g,P,f,lw,t,K)=>hairU(g,P,f,lw,K,o,1),draw:(g,P,f,lw,K)=>hairU(g,P,f,lw,K,o)});
const side=(a,b,c)=>x=>x<a?b:x<a+34?mix(b,c,(x-a)/34):x<94?c:mix(c,-37,Math.min(1,(x-94)/14));
const nape=[180,150,-150,120,-120].map(l=>[l,-20,l*1.01,-42,1.08,.24,0]);
// Г1. Каштановая копна набок
const HA=mk({hl:side(48,47,4),pt:[...nape,[130,55,146,44,1.34,.3],[-130,55,-146,44,1.34,.3],[180,62,180,48,1.38,.34],[150,74,166,70,1.42,.32],[-150,74,-166,70,1.42,.32],
 [-84,46,-104,42,1.3,.27,-.2],[84,48,106,40,1.32,.28],[-62,64,-92,66,1.38,.3,-.25],[70,66,98,62,1.42,.32],[-20,84,-110,80,1.44,.34,-.2],[40,84,86,80,1.5,.36,.25],[0,82,28,86,1.56,.36,.3],
 [-88,22,-80,-10,1.08,.17,0],[88,22,80,-10,1.08,.17,0],[-34,70,-70,38,1.17,.24,-.3],[-30,72,-46,37,1.15,.2,-.25],[-26,72,66,33,1.2,.28,.34],[-26,74,42,35,1.26,.29,.34],[-28,74,14,37,1.28,.26,.3],[-30,72,-14,39,1.22,.2,.24]]});
// Г2. Светлая волна вверх
const HB=mk({hl:side(50,45,6),pt:[...nape,[180,62,180,46,1.24,.34],[140,58,150,46,1.22,.3],[-140,58,-150,46,1.22,.3],[-86,40,-98,30,1.18,.26,-.1],[86,40,98,30,1.18,.26],[-88,22,-82,-8,1.07,.16,0],[88,22,82,-8,1.07,.16,0],
 [170,80,150,72,1.4,.34],[110,74,112,64,1.4,.34],[-110,74,-130,66,1.34,.32],[70,60,84,58,1.44,.3,.2],[-60,56,-86,62,1.3,.28,-.2],
 [48,52,72,64,1.56,.3,-.35],[30,50,60,72,1.66,.32,-.42],[12,49,46,80,1.72,.33,-.46],[-8,49,26,86,1.74,.34,-.5],[-28,50,-10,88,1.66,.32,-.5],[-46,51,-60,84,1.5,.29,-.45]]});
// Г3. Медные волны, пробор, до ушей
const HC=mk({hl:side(40,50,-4),pt:[[180,-6,180,-46,1.2,.3,0],[150,-6,156,-44,1.22,.28,.1],[-150,-6,-156,-44,1.22,.28,-.1],[118,0,126,-38,1.24,.27,.12],[-118,0,-126,-38,1.24,.27,-.12],[180,60,180,40,1.28,.34],[130,56,140,36,1.3,.32],[-130,56,-140,36,1.3,.32],
 [-10,84,-100,66,1.34,.36,-.2],[14,84,100,66,1.36,.36,.2],[0,84,150,78,1.36,.36],[4,78,-20,88,1.42,.24,-.4],
 [84,40,112,12,1.3,.26,.25],[-84,40,-112,12,1.3,.26,-.25],[86,28,98,-22,1.24,.24,.22],[-86,28,-98,-22,1.24,.24,-.22],
 [8,74,82,6,1.2,.24,.3],[-6,74,-82,6,1.2,.24,-.3],[8,76,60,24,1.22,.28,.34],[-4,76,-58,24,1.22,.28,-.34],[8,76,34,30,1.24,.25,.38],[0,76,-32,31,1.22,.22,-.36]]});
const boy=(h,o={})=>(g,P,f,lw,t,K)=>{if(o.fr)freck(g,f,'#e8925a');ears(g,f,lw);no(.12,'#ffd6cc','#f29a90')(g,f,lw);h.draw(g,P,f,lw,K)};
// ---- одежда Гоши
const varsity=(g,S,P,lw)=>{if(S.poly([[-24,1.02],[24,1.02],[20,-.08],[-20,-.08]],'#fffaf2',0))S.line([[-14,.97],[0,.9],[14,.97]],.05,'#c8b8d8');S.band(-.06,.17,'#fff6ea',lw*.9);for(const u of[.0,.07])S.line([[24,u],[100,u],[180,u],[260,u],[336,u]],.045,P.top);for(const s of[-1,1]){S.line([[s*24,1.02],[s*20,-.08]],lw*1.3);S.line([[s*28,1],[s*24,.12]],.03,P.hi,.8);S.line([[s*40,.36],[s*58,.22]],.07+lw,I);S.line([[s*40,.36],[s*58,.22]],.07,'#fff6ea')}for(const u of[.74,.5,.26])S.dot(27,u,.05,'#fff6ea');S.put(-46,.68,g=>{g.font='900 .44px DejaVu Sans, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=.13;g.strokeStyle=I;g.strokeText('Г',0,0);g.fillStyle='#ffd34d';g.fillText('Г',0,0)})};
const bolt=(g,S,P,lw)=>{hoodW()(g,S,P,lw);S.put(0,.62,g=>{path(g,[[.07,-.27],[-.17,.04],[-.02,.04],[-.09,.27],[.17,-.06],[.02,-.06]],1);g.lineJoin='round';fi(g,'#ffd34d',lw)})};
const denim=(g,S,P,lw)=>{S.poly([[-27,1.02],[27,1.02],[24,-.08],[-24,-.08]],'#ffcf3a',0);S.put(0,.56,g=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.095:.2;g[i?'lineTo':'moveTo'](Math.sin(a)*r,-Math.cos(a)*r)}g.closePath();g.lineJoin='round';fi(g,'#fffaf2',lw*.8)});for(const s of[-1,1]){S.line([[s*27,1.02],[s*24,-.08]],lw*1.3);S.line([[s*32,1],[s*29,0]],.026,'#ffd9a0');S.poly([[s*27,1.02],[s*58,.98],[s*50,.76],[s*27,.7]],P.hi);S.poly([[s*40,.6],[s*66,.6],[s*66,.42],[s*53,.37],[s*40,.42]],P.top2);S.dot(s*53,.54,.04,'#ffc23a')}S.line([[60,.84],[120,.82],[180,.8],[240,.82],[300,.84]],lw*.6);S.band(-.05,.1,P.top2,lw*.9)};
// ---- МАМА: длинные волны
const hg=(g,P)=>{const q=g.createLinearGradient(-1.2,-.6,1.1,1.9);q.addColorStop(0,P.hair);q.addColorStop(.35,P.hairh);q.addColorStop(.55,P.hair);q.addColorStop(1,P.hair2);return q};
// две волны по плечам (спереди шея и воротник открыты) либо сплошной плащ волос со спины
const longW=(g,P,f,lw,full)=>{const s=Math.sin((f.yaw||0)*D),c=Math.cos((f.yaw||0)*D),t=T(),w=(i,y)=>nz(t*.9,i)*.05*(y+.5),ox=-s*.2,Y=[-.5,-.05,.3,.68,1.02,1.36,1.68,1.95],O=[1.04,1.2,1.13,1.32,1.2,1.3,1.08,.8],N=[.3,.42,.6,.66,.62,.76,.7,.74];
 const dr=(Q,veins,op)=>{const p=()=>{g.beginPath();g.moveTo(...Q[0]);for(let i=1;i<Q.length-1;i++)g.quadraticCurveTo(Q[i][0],Q[i][1],(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);g.lineTo(...Q[Q.length-1]);op||g.closePath()};p();fi(g,hg(g,P),lw);g.save();p();g.clip();veins.forEach((V,i)=>{g.beginPath();g.moveTo(...V[0]);for(let i=1;i<V.length-1;i++)g.quadraticCurveTo(V[i][0],V[i][1],(V[i][0]+V[i+1][0])/2,(V[i][1]+V[i+1][1])/2);g.lineTo(...V[V.length-1]);ink(g,i%2?.075:.036,i%2?P.hairh:P.hair2)});g.restore()};
 if(full){const k=mix(.72,1,Math.abs(c)),e=(q,i)=>[ox+q*k*O[i]+w(i,Y[i]),Y[i]],A=Y.map((y,i)=>e(1,i)),Z=Y.map((y,i)=>e(-1,i)).reverse(),bot=[[ox+.5*k,1.72],[ox+.25*k,2.04],[ox,1.78],[ox-.25*k,2.04],[ox-.5*k,1.72]];dr([...A,...bot,...Z],[-.75,-.5,-.25,0,.25,.5,.75].map(q=>Y.map((y,i)=>[ox+q*k*O[i]+w(i,y)+.06*Math.sin(y*4.2),y]).slice(1)),1);return}
 const a=Math.abs(s)>.12?(s>0?[1,-1]:[-1,1]):[1,-1];for(const q of a){const m=q*s>0?mix(1,-.25,Math.min(1,Math.abs(s)*1.02)):1,X=(u,i)=>ox+q*u*m+w(i+q,Y[i]);const A=Y.map((y,i)=>[X(O[i],i),y]),Z=Y.map((y,i)=>[X(q*s<0?mix(N[i],-.1,Math.abs(s)):N[i]*(m<.5?.5:1),i),y-(i==7?.14:0)]).reverse();dr([...A,...Z],[.25,.5,.75].map(v=>Y.map((y,i)=>[X(mix(N[i],O[i],v),i),y])))}};
const HM=mk({r:1.07,hl:side(40,52,-30),pt:[[180,60,180,36,1.2,.4],[130,56,140,30,1.2,.36],[-130,56,-140,30,1.2,.36],[-24,82,-104,62,1.25,.36,-.2],[-20,82,102,64,1.3,.4,.2],[-20,84,150,78,1.28,.38],
 [-80,34,-94,-34,1.17,.25,-.12],[80,34,94,-34,1.17,.25,.12],[-26,76,-82,-26,1.17,.26,.3],[-22,76,84,-26,1.18,.28,-.3],[-26,78,-70,14,1.2,.24,.24],[-24,78,74,12,1.22,.3,-.22],[-24,78,60,34,1.25,.3,-.05]]});
const lips=(g,f,lw)=>{const m=raw(f)(0,-31,1.01);if(m[2]<.25||f.mouth!='smile')return;g.save();{const q=HIM?mouthIn(m[0],m[1],m[2],'big',0,1,.9):m;g.translate(q[0],q[1])};g.scale(cl(m[2]*1.05,.4,1),1);g.beginPath();g.moveTo(-.2,-.05);g.bezierCurveTo(-.1,-.05,-.05,-.075,0,-.035);g.bezierCurveTo(.05,-.075,.1,-.05,.2,-.05);g.bezierCurveTo(.12,.13,-.12,.13,-.2,-.05);fi(g,'#f0567a',lw*.55);g.beginPath();g.moveTo(-.17,-.04);g.quadraticCurveTo(0,.045,.17,-.04);ink(g,.026,'#9a1a48');g.restore()};
const pearls=(g,f,lw)=>{for(const s of[-1,1]){const e=raw(f)(s*88,-24,1.03);if(e[2]<-.1)continue;g.beginPath();g.arc(e[0],e[1],.085,0,7);fi(g,'#fffaf2',lw*.7)}};
// профиль: ближняя прядь закрывает срез и стекает волной за плечо; появляется плавно с поворотом головы
const sideW=(g,P,f,lw)=>{const s=Math.sin((f.yaw||0)*D),k=cl((Math.abs(s)-.6)/.3);if(k<=0)return;const b=s>0?-1:1,t=T(),w=(y,i)=>nz(t*.9,i)*.05*Math.max(0,y-.4),q=(x,y,i=0)=>[b*(mix(1.02,x,k))+w(y,i),y];
 const A=[q(.34,-.1),q(.2,.3),q(.13,.7),q(.34,1.02),q(.24,1.34),q(.46,1.66),q(.4,1.98)],Z=[q(.72,1.8),q(1.06,1.84),q(1.0,1.5),q(1.2,1.16),q(1.06,.8),q(1.0,.3),q(.9,-.1)],Q=[...A,...Z],p=()=>{g.beginPath();g.moveTo(...Q[0]);for(let i=1;i<Q.length-1;i++)g.quadraticCurveTo(...Q[i],(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);g.lineTo(...Q[Q.length-1])};
 const gr=(c,a,z)=>{const G=g.createLinearGradient(0,a,0,z);G.addColorStop(0,c+'00');G.addColorStop(1,c);return G},G=g.createLinearGradient(0,-.05,0,1.95);G.addColorStop(0,P.hair+'00');G.addColorStop(.3,P.hair);G.addColorStop(.6,P.hairh);G.addColorStop(.75,P.hair);G.addColorStop(1,P.hair2);p();g.fillStyle=G;g.fill();g.lineJoin='round';ink(g,lw,gr(I,.45,.72));g.save();p();g.clip();for(const[v,c,W]of[[.25,P.hair2,.036],[.45,P.hairh,.08],[.62,P.hair2,.036],[.82,P.hairh,.06]]){g.beginPath();for(let i=0;i<6;i++){const y=[.2,.6,1.0,1.35,1.65,1.95][i],x=b*mix(1.02,.2+v*.9+.07*Math.sin(y*5.2),k)+w(y,1);g[i?'lineTo':'moveTo'](x,y)}g.lineCap='round';ink(g,W,gr(c,.25,.75))}g.restore()};
const mamaH=(g,P,f,lw,t,K)=>{const c=Math.cos((f.yaw||0)*D);lips(g,f,lw);no(.1,'#ffe4dc','#f4aca4')(g,f,lw);HM.draw(g,P,f,lw,K);if(c<-.25)longW(g,P,f,lw,1);else sideW(g,P,f,lw);const e=raw(f)(58,40,1.24);if(e[2]>0){for(let i=0;i<5;i++){const a=i*1.257-.3;g.beginPath();g.ellipse(e[0]+Math.cos(a)*.13,e[1]+Math.sin(a)*.13,.12,.085,a,0,7);fi(g,'#fffaf6',lw*.7)}g.beginPath();g.arc(e[0],e[1],.075,0,7);fi(g,'#ffc23a',lw*.6)}};
const dressW=(g,S,P,lw)=>{for(const s of[-1,1])S.poly([[0,.9],[s*10,1.03],[s*62,1.03],[s*56,.86],[s*24,.76]],'#fffaf6');S.dot(0,.86,.07,'#ffc23a');S.band(.0,.12,P.c2,lw*.9);S.poly([[-9,.15],[9,.15],[9,-.03],[-9,-.03]],'#ffc23a');for(let i=0;i<12;i++)for(const u of[.26,.5,.7])if(!(u>.6&&(i<2||i>10)))S.dot(i*30+(u==.5?15:0),u,.045,'#ffd0e0',0)};
const dressK=(Z,y0)=>{for(let j=0;j<4;j++)for(let i=0;i<14;i++)Z.dot(i*25.7+(j%2)*12.8,-.1+j*(y0+.14)/3.4,.05,'#ffd0e0',0)};
// ---- БРАТ: молодой папа
const HBr=mk({hl:side(50,47,8),pt:[...nape,[180,62,180,44,1.16,.34],[140,58,150,44,1.16,.3],[-140,58,-150,44,1.16,.3],[-86,42,-96,26,1.13,.25,-.1],[86,42,96,26,1.13,.25],[-88,22,-84,-6,1.06,.16,0],[88,22,84,-6,1.06,.16,0],[-60,62,-92,64,1.2,.3,-.2],[60,62,92,60,1.24,.3,.2],[-10,84,-120,80,1.24,.36],[20,84,110,80,1.28,.36],
 [40,54,66,56,1.3,.24,-.2],[22,53,50,64,1.36,.26,-.3],[4,52,32,70,1.4,.27,-.34],[-14,52,10,74,1.38,.27,-.36],[-32,53,-20,74,1.32,.26,-.36],[-48,54,-58,70,1.24,.24,-.3]]});
const broH=(g,P,f,lw,t,K)=>{ears(g,f,lw);stache(g,P,f,lw,K,19,.62);no(.2)(g,f,lw);HBr.draw(g,P,f,lw,K)};
const BR=H('#8a4a22','#4e2410','#d88a4a'),BLO=H('#ffc23a','#c47a10','#fff0a0'),COP=H('#e8641e','#9a300a','#ffb060'),PB=H('#6a4028','#3a1c12','#b07848');
const JN={leg:'#3a55a8',legh:'#86a4ee',leg2:'#1c2a66',turn:'#86a4ee'};
const rK={hip:1.72,tor:1.38,sw:.7,hw:.8,arm:.68,sl:.235,lg:.31,hs:1};
export const GF={...G2,
 gosha1:{...B,wear:varsity,hback:HA.hback,over:boy(HA),...BR,fit:'track',top:'#e8323e',top2:'#981428',hi:'#ff8a80',arm:'#fff6ea',arm2:'#c0a8c8',armh:'#ffffff',...JN,shoe:'#e8323e',toe:1,blush:.65,cp:1,rig:rK},
 gosha2:{...B,wear:bolt,hback:HB.hback,over:boy(HB),...BLO,fit:'hoodie',string:'#fff6ea',top:'#12b0b8',top2:'#086070',hi:'#80f0ec',...JN,leg:'#34386e',legh:'#7a80c8',leg2:'#1a1c44',turn:'#7a80c8',shoe:'#ffc23a',toe:1,blush:.65,cp:1,rig:rK},
 gosha3:{...B,wear:denim,hback:HC.hback,over:boy(HC,{fr:1}),...COP,fit:'track',top:'#3f7fd8',top2:'#1f4a96',hi:'#8ec0ff',leg:'#5a4a8a',legh:'#9a88d0',leg2:'#302458',turn:'#9a88d0',shoe:'#e8323e',toe:1,blush:.6,cp:1,rig:rK},
 m3:{...B,wear:dressW,skp:dressK,hback:(g,P,f,lw,t,K)=>{if(Math.cos((f.yaw||0)*D)>=-.25)longW(g,P,f,lw);HM.hback(g,P,f,lw,t,K)},over:mamaH,lash:1,fit:'robe',skirt:.98,skw:1.02,hem:'#fffaf6',top:'#f0407e',top2:'#9e1650',hi:'#ff9ac0',c2:'#fffaf6',...SOCK,shoe:'#f0407e',shoe2:'#ff9ac0',...H('#f0a834','#b06a12','#ffe48a'),blush:.7,cp:1,rig:{...R0.mama,sw:.72,hw:.86}},
 b3:{...G2.a_papa,kid:1,hback:HBr.hback,over:broH,...PB,shoe:'#e8f0ff',shoe2:'#2f66b8',sole:'#c8d4f0',toe:1,dep:1.05,blush:.5,rig:{hip:2.08,tor:1.72,sw:.88,hw:.86,sl:.28,lg:.34,arm:.9,hs:1}}};
// ГОША В УШАНКЕ, три расцветки
const gU=o=>({...GF.gosha1,hback:ushBack,over:(g,P,f,lw,t,K)=>{no(.12,'#ffd6cc','#f29a90')(g,f,lw);if([].concat(f.ears??0).some(q=>q>.3))ears(g,f,lw);ushFront(g,P,f,lw,t,K)},blush:.85,...o});
Object.assign(GF,{goshaU1:gU({uc:'#2f6fe0',uc2:'#173a94',uch:'#8ab8ff',uf:'#fff0da',uf2:'#d8ae94',ufh:'#ffffff',ut:'#ffc23a'}),
 goshaU2:gU({uc:'#7a4424',uc2:'#42200e',uch:'#c08450',uf:'#e09a4c',uf2:'#9a5420',ufh:'#ffd89a',ut:'#ffe0a8'}),
 goshaU3:gU({uc:'#4a4a78',uc2:'#24244a',uch:'#9494c8',uf:'#b4b0cc',uf2:'#6e6890',ufh:'#f0eefc',ut:'#e8323e'})});
// ВЗРОСЛЫЙ ГОША (35 лет): та же ушанка и тот же бомбер, из которых он вырос; папины усы
const skin='#fffafa',tight=(g,S,P,lw)=>{S.band(-.1,.4,'#fffdf6',0);for(const s of[-1,1])S.line([[s*70,.3],[s*40,.24],[s*20,.26]],lw*.5,I,.35);
 // живот из-под майки
 {const A=[],B_=[];for(let a=-180;a<=180;a+=10){A.push([a,.1+.012*Math.sin(a*.09)]);B_.push(a)}S.band(-.1,.1,skin,0);S.line(A,lw*.9);S.line(A.map(q=>[q[0],q[1]+.03]),.03,'#c8b8d8',.8);S.dot(0,.035,.045,'#c890a0',lw*.5,.03)}
 S.poly([[-32,1.02],[32,1.02],[40,.28],[-40,.28]],'#fffdf6',0);S.line([[-14,.97],[0,.9],[14,.97]],.05,'#c8b8d8');
 // куртка кончается выше пояса
 for(const[a,b]of[[40,130],[130,230],[230,320]])S.poly([[a,.3],[b,.3],[b,.44],[a,.44]],'#fff6ea',0);S.line([[40,.3],[90,.3],[180,.3],[270,.3],[320,.3]],lw);S.line([[39,.44],[90,.44],[180,.44],[270,.44],[321,.44]],lw*.8);for(const u of[.345,.4])S.line([[41,u],[90,u],[180,u],[270,u],[319,u]],.05,P.top);
 for(const s of[-1,1]){S.line([[s*32,1.02],[s*40,.29]],lw*1.4);S.line([[s*36,1],[s*44,.46]],.03,P.hi,.8);
  // шов у плеча расходится: белая подкладка и стежки
  S.poly([[s*70,.93],[s*82,.8],[s*74,.68],[s*66,.8]],'#fffdf6',lw*.6);for(const q of[0,1,2])S.line([[s*(66+q*2),.88-q*.07],[s*(80-q),.84-q*.06]],.028,'#ffd34d')}
 for(const u of[.86,.66])S.dot(38,u,.055,'#ffd34d');if(!globalThis.POP)S.dot(41.5,.5,.055,'#ffd34d');else S.line([[40,.51],[45,.47]],.03,'#fff6ea');
 S.put(-56,.7,g=>{g.font='900 .5px DejaVu Sans, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=.13;g.strokeStyle=I;g.strokeText('Г',0,0);g.fillStyle='#ffd34d';g.fillText('Г',0,0)})};
const perp=(Q,i,k=1)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/d,(b[0]-a[0])/d],r=Q[i][2]*k;return[[Q[i][0]-n[0]*r,Q[i][1]-n[1]*r],[Q[i][0]+n[0]*r,Q[i][1]+n[1]*r]]};
const strip=(g,Q,a,b,c)=>{path(g,Q.slice(a,b+1));g.lineCap='butt';ink(g,Q[a][2]*2.3,c);g.lineCap='round'};
const shortS=(g,Q,lw)=>{g.save();g.lineCap='butt';strip(g,Q,10,16,skin);for(const[i,w,c]of[[9,.2+lw*1.6,I],[9,.2,'#e8323e'],[9,.05,'#fff6ea']]){path(g,perp(Q,i,1.2));g.lineCap='butt';g.strokeStyle=c;g.lineWidth=w;g.stroke()}for(let i=0;i<4;i++){const q=Q[12+i>>0],p=perp(Q,Math.min(15,12+i),.3)[i%2];g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+.05,p[1]+.09);g.lineCap='round';ink(g,.022,'#8a5a48')}g.restore()};
const shortL=(g,Q,lw)=>{g.save();strip(g,Q,12,16,'#fffaf0');for(const i of[13,15]){path(g,perp(Q,i,1.2));g.lineCap='butt';g.strokeStyle='#2f8fe0';g.lineWidth=.07;g.stroke()}for(const[w,c]of[[.17+lw*1.5,I],[.17,'#86a4ee']]){path(g,perp(Q,12,1.3));g.lineCap='butt';g.strokeStyle=c;g.lineWidth=w;g.stroke()}g.restore()};
GF.goshaBig={...GF.goshaU1,wear:tight,slv:shortS,lgp:shortL,noturn:1,bare:1,fit:'gosh',...PB,over:(g,P,f,lw,t,K)=>{if([].concat(f.ears??0).some(q=>q>.3))ears(g,f,lw);ushFront(g,P,f,lw,t,K);if((f.st??1)>.05)stache(g,P,f,lw,K,74*(.35+.65*(f.st??1)),1.75*(f.st??1));no(.24)(g,f,lw)},blush:.8,dep:1.25,rig:{hip:2.08,tor:1.8,sw:.98,hw:1.02,sl:.29,lg:.35,arm:.92,hs:1}};
// сын Гоши: та же ушанка, зелёный бомбер; мама через 25 лет: седина
GF.goshaSon={...GF.goshaU1,top:'#2fa866',top2:'#126a3c',hi:'#8ae8b0'};GF.mamaOld={...GF.m3,...H('#d8c4a8','#94806c','#fffaf0')};
// ChatGPT — живой логотип (шортс №7)
GF.gpt=GPT(B,SK,{...rK,hip:1.72});
const U={gpt:['teen',.275],goshaSon:['teen',.2],mamaOld:['adult',.29],goshaBig:['adult',.29],goshaU1:['teen',.268],goshaU2:['teen',.268],goshaU3:['teen',.268],gosha1:['teen',.268],gosha2:['teen',.268],gosha3:['teen',.268],m3:['adult',.29],b3:['adult',.285]};
export const GROLE={...GR2,...Object.fromEntries(Object.entries(U).map(([n,[w,u]])=>[n,[w,n,u]]))};
