// РОЛИ серии 14 «Ты и бабушка оба SSS». Постоянные герои: son (ты), mamy (бабушка) — их маски: Варежка (носок с уточкой) и Шаль. Доктор Слива, дедушка Генри, молодая бабушка, невеста.
import{FAMILY}from'./cast11.js';import{CAST12}from'./cast12.js';const I='#2c0865',PI=Math.PI;
const ink=(g,w,c=I)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()},fi=(g,c,w)=>{g.fillStyle=c;g.fill();if(w)ink(g,w)};
const pth=(g,R,L)=>{L.forEach((q,i)=>{const e=R(...q);g[i?'lineTo':'moveTo'](e[0],e[1])})};
const seg=(g,R,L,w,c)=>{g.beginPath();let on=0;for(const q of L){const e=R(...q);if(e[2]<.02){on=0;continue}g[on?'lineTo':'moveTo'](e[0],e[1]);on=1}ink(g,w,c)};
// уточка: 0,0 центр, r размер
export const duck=(g,x,y,r,lw)=>{g.save();g.translate(x,y);g.scale(r,r);const w=lw/r;g.beginPath();g.moveTo(-1.0,-.05);g.quadraticCurveTo(-.75,.75,.1,.72);g.quadraticCurveTo(.9,.68,.72,-.1);g.quadraticCurveTo(.3,.1,-.1,-.02);g.quadraticCurveTo(-.5,.2,-1.0,-.05);g.closePath();fi(g,'#ffd23c',w);g.beginPath();g.arc(.45,-.45,.46,0,7);fi(g,'#ffd23c',w);g.beginPath();g.moveTo(.82,-.55);g.lineTo(1.3,-.38);g.lineTo(.82,-.22);g.closePath();fi(g,'#ff7a1f',w);g.beginPath();g.arc(.52,-.55,.09,0,7);g.fillStyle=I;g.fill();g.beginPath();g.arc(-.05,.32,.28,.2,2.6);ink(g,w*.8,'#d8960c');g.restore()};
// НОСОК на голове: дыры для глаз, резинка у шеи, мысок свисает набок, пятка-заплата; уточка на лбу
const sock=(g,P,f,lw,t,K)=>{const R=K.R,yaw=(f.yaw||0)*PI/180,c=Math.cos(yaw),s=Math.sin(yaw),B='#2fb8d8',B2='#127a9c',W='#fff6ea',Rd='#ff5a4a',r=1.075,sw=.1*Math.sin(t*2.1);
 // мысок
 const tp=R(-12,78,1.05),d=s>.1?-1:1;const T=()=>{g.beginPath();g.moveTo(tp[0]-.52,tp[1]+.16);g.bezierCurveTo(tp[0]-.42,tp[1]-.62,tp[0]+d*.55,tp[1]-.72,tp[0]+d*(1.02+sw*.4),tp[1]-.02);g.bezierCurveTo(tp[0]+d*(1.28+sw),tp[1]+.42,tp[0]+d*(.86+sw),tp[1]+.6,tp[0]+d*.72,tp[1]+.22);g.quadraticCurveTo(tp[0]+d*.58,tp[1]-.05,tp[0]+.5,tp[1]+.2);g.closePath()};T();fi(g,B,lw);g.save();T();g.clip();g.beginPath();g.arc(tp[0]+d*(1.02+sw),tp[1]+.32,.42,0,7);fi(g,Rd,lw*.7);for(const k of[.05,.5]){g.beginPath();g.moveTo(tp[0]+d*k-.1,tp[1]-.9);g.lineTo(tp[0]+d*k+.02,tp[1]+.4);ink(g,.12,W)}g.restore();
 const eye=q=>{const e=R(q*21,-1,1.02),z=e[2];return z>.12?[e[0],e[1],.4*Math.max(.3,Math.min(1,z*1.1)),.42]:null},E=[eye(-1),eye(1)].filter(Boolean);
 const body=()=>{g.beginPath();g.arc(0,0,r,0,7);for(const[x,y,a,b]of E){g.moveTo(x+a,y);g.ellipse(x,y,a,b,0,0,PI*2)}};
 g.save();body();g.clip('evenodd');const q=g.createLinearGradient(-1,-.8,1,.6);q.addColorStop(0,B2);q.addColorStop(.4,B);q.addColorStop(.7,'#7ae4f6');q.addColorStop(1,B);g.fillStyle=q;g.fillRect(-1.3,-1.3,2.6,2.6);
 for(const la of[56,-34]){const L=[];for(let lo=-180;lo<=180;lo+=8)L.push([lo,la,r]);seg(g,R,L,.17,W)}
 for(let k=0;k<26;k++){const lo=k*14;seg(g,R,[[lo,78,r],[lo,40,r],[lo,0,r],[lo,-46,r]],.02,'rgba(10,70,100,.55)')}for(let la=-42;la<76;la+=9){const L=[];for(let lo=-180;lo<=180;lo+=5)L.push([lo,la+(lo%10?1.6:-1.6),r]);seg(g,R,L,.016,'rgba(255,255,255,.32)')}
 {const h=R(168,10,r);if(h[2]>.05){g.beginPath();g.ellipse(h[0],h[1],.42*h[2],.38,0,0,7);fi(g,Rd,lw*.7)}}g.restore();
 for(const[x,y,a,b]of E){g.beginPath();g.ellipse(x,y,a,b,0,0,PI*2);ink(g,lw*1.1);g.beginPath();g.ellipse(x,y,a+.05,b+.05,0,0,PI*2);ink(g,.045,W)}
 // край у шеи: резинка
 g.save();g.beginPath();g.arc(0,0,r+.01,0,7);g.clip();for(const[w,cc]of[[.34+lw*2,I],[.34,Rd]]){g.beginPath();g.ellipse(0,.62,1.02,.34,0,.12,PI-.12);ink(g,w,cc)}for(let i=0;i<13;i++){const a=.2+i/12*(PI-.4);g.beginPath();g.moveTo(Math.cos(a)*1.0,.62+Math.sin(a)*.34-.14);g.lineTo(Math.cos(a)*.98,.62+Math.sin(a)*.34+.16);ink(g,.03,'#a82018')}g.restore();
 g.beginPath();g.arc(0,0,r,0,7);ink(g,lw);const D=R(26,46,r+.02);if(D[2]>.02){g.save();g.translate(D[0],D[1]);g.scale(Math.max(.25,D[2]*1.2),1);duck(g,0,0,.24,lw*.75);g.restore()}};
// ШАЛЬ: капюшон на голову, тень на лице, вуаль до носа; видны только глаза
const hood=(g,P,f,lw,t,K)=>{const R=K.R,yaw=(f.yaw||0)*PI/180,c=Math.cos(yaw),r=1.2,A='#1fa39c',A2='#0b5f5c',H='#8af0e4',o=[];for(let i=0;i<=40;i++){const a=i/40*PI*2;o.push([Math.cos(a)*56,4+Math.sin(a)*(Math.sin(a)>0?42:46),1.12])}
 const face=o.map(q=>R(...q)),vis=c>-.15;
 // тень под капюшоном и вуаль поверх лица
 if(vis){g.save();g.beginPath();g.arc(0,0,1.02,0,7);g.clip();const v=()=>{g.beginPath();pth(g,R,[[-74,-10,1.06],[-40,-15,1.08],[0,-17,1.1],[40,-15,1.08],[74,-10,1.06]]);g.lineTo(1.3,1.3);g.lineTo(-1.3,1.3);g.closePath()};v();fi(g,A,lw*.8);v();g.save();g.clip();for(let i=0;i<6;i++){g.beginPath();pth(g,R,[[-70,-22-i*9,1.06],[0,-30-i*9,1.09],[70,-22-i*9,1.06]]);ink(g,.035,i%2?A2:H)}g.restore();g.beginPath();pth(g,R,[[-90,60,1.02],[-60,30,1.02],[-30,38,1.02],[0,41,1.02],[30,38,1.02],[60,30,1.02],[90,60,1.02]]);g.lineTo(0,-1.4);g.closePath();g.fillStyle='rgba(20,6,60,.5)';g.fill();g.restore()}
 const out=()=>{g.beginPath();g.moveTo(-1.24,.95);g.bezierCurveTo(-1.62,-.1,-1.2,-1.32,0,-1.36);g.bezierCurveTo(1.2,-1.32,1.62,-.1,1.24,.95);g.quadraticCurveTo(0,1.42,-1.24,.95);g.closePath()};
 g.save();out();if(vis){face.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath()}g.clip('evenodd');const q=g.createLinearGradient(-1.2,-.8,1.2,.6);q.addColorStop(0,A2);q.addColorStop(.42,A);q.addColorStop(.7,H);q.addColorStop(1,A);g.fillStyle=q;g.fillRect(-1.8,-1.6,3.6,3.2);for(let j=0;j<9;j++)for(let i=0;i<30;i++){const lo=i*12+(j%2)*6,e=R(lo,70-j*14,1.24);if(e[2]<.02)continue;g.beginPath();g.moveTo(e[0]-.07,e[1]-.03);g.lineTo(e[0],e[1]+.04);g.lineTo(e[0]+.07,e[1]-.03);ink(g,.026,j%2?A2:H)}g.restore();
 out();ink(g,lw);if(vis){g.beginPath();face.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();ink(g,.16+lw);ink(g,.15,H);g.setLineDash([.09,.08]);ink(g,.05,A2);g.setLineDash([])}
 // хвосты узла под подбородком
 const k=R(0,-62,1.2);if(k[2]>-.4){const w=.06*Math.sin(t*2.3);for(const s of[-1,1]){g.beginPath();g.moveTo(k[0],1.12);g.quadraticCurveTo(k[0]+s*.3,1.3,k[0]+s*.38+w,1.78);g.lineTo(k[0]+s*.1+w,1.7);g.closePath();fi(g,A,lw*.9)}g.beginPath();g.ellipse(k[0],1.13,.17,.13,0,0,7);fi(g,H,lw*.9)}};
// блёстки звёздной пыли в бороде
const stard=(g,P,f,lw,t,K)=>{};
const starB=(g,P,f,lw,t,K)=>{for(let i=0;i<11;i++){const e=K.R(-52+i*10.4,-46-((i*7)%3)*11,1.07);if(e[2]<.1)continue;const k=.5+.5*Math.sin(t*4+i*2.1),r=.05+.06*k;g.beginPath();for(let j=0;j<8;j++){const a=j*PI/4,q=j%2?r*.3:r;g[j?'lineTo':'moveTo'](e[0]+Math.sin(a)*q,e[1]-Math.cos(a)*q)}g.closePath();g.fillStyle=i%2?'#fff6b0':'#a8f0ff';g.fill()}};
// синяк под глазом
const bruise=(g,P,f,lw,t,K)=>{const e=K.R(20,-2,1.0);if(e[2]<0)return;g.save();g.globalCompositeOperation='multiply';g.beginPath();g.ellipse(e[0],e[1],.36,.4,0,0,7);const q=g.createRadialGradient(e[0],e[1],.1,e[0],e[1],.4);q.addColorStop(0,'rgba(120,60,190,.75)');q.addColorStop(.7,'rgba(150,90,210,.6)');q.addColorStop(1,'rgba(200,160,240,0)');g.fillStyle=q;g.fill();g.restore()};
const M=FAMILY.mamy,S=FAMILY.son,slip={slip:'#ff86b0',slip2:'#c03a6a'};Object.assign(M,slip);
const noh={hd:'x',flower:undefined,specs11:undefined,ear:undefined,wr:0};
export const CAST14={
 sob14:{...S,hd:'x',over:bruise},mit14:{...S,hd:'x',over:sock},shw14:{...M,...noh,over:hood,top:'#5a3a9a',top2:'#33206a'},
 gmb14:{...M,burn:1},shb14:{...M,...noh,over:hood,top:'#5a3a9a',top2:'#33206a',burn:1},
 gmy14:{...M,...noh,slip:undefined,ear:'#fffaf4',shoe:'#e8433a',hd:'bun11',hair:'#9a4a22',hair2:'#5a240c',hairh:'#e0904a',top:'#ff7a9a',top2:'#b03a60',hi:'#ffc8d8',sh:'#ffd23c',sh2:'#c8900c',shh:'#fff0a0',bow:0},
 plm14:{...FAMILY.doc3,top:'#f6f0ff',top2:'#9a86cc',in:'#c8a0f0',tie:'#6a1a9a',leg:'#4a2a7a',legh:'#7a56b0',leg2:'#2a1450',shoe:'#2a1038',sole:'#8a6ab0',btn:'#8a2ac0',pens:0,hd:'quiff11',hair:'#4a1a6a',hair2:'#24083a',hairh:'#a060d0',specs11:'#8a2ac0',stache:undefined,blush:.35,rig:{hw:.86,sw:.86,sl:.26,lg:.34,arm:.98}},
 plk14:{...S,hd:'quiff11',hair:'#4a1a6a',hair2:'#24083a',hairh:'#a060d0',specs11:'#8a2ac0',top:'#c8a0f0',top2:'#7a4ac0',hi:'#e8d0ff'},
 dsn14:{...FAMILY.doc3,hd:'x',beard:undefined,specs11:undefined,stache:'#4a2e1a',stache2:'#2e1a0c',hair:'#4a2e1a',hair2:'#2e1a0c',hairh:'#8a5a34'},
 hen14:{...FAMILY.doc3,over:starB,top:'#6a4a34',top2:'#38221a',hi:'#b08a60',in:'#e8433a',tie:'#fff2dc',hem:'#e8d8b0',leg:'#3a4a7a',legh:'#6a80b8',leg2:'#1c2648',shoe:'#4a2e1a',sole:'#c89a5a',btn:'#ffcf3a',pens:0,steth:0,hd:'tuft11',hair:'#cfc8e4',hair2:'#8a80ac',hairh:'#f6f2ff',beard:'#c6bee0',stache:'#dcd6ee',specs11:undefined,blush:.7,rig:{sw:1.04,hw:1.06,sl:.33,lg:.38}},
 heny14:{...FAMILY.doc3,top:'#8a5a34',top2:'#4a2c18',hi:'#d0a070',in:'#fff2dc',tie:'#2f8fe0',leg:'#3a4a7a',legh:'#6a80b8',leg2:'#1c2648',shoe:'#4a2e1a',btn:'#ffcf3a',pens:0,steth:0,hd:'curl11',hair:'#5a3018',hair2:'#2e140a',hairh:'#a06a3c',beard:'#5a3018',stache:'#5a3018',specs11:undefined,blush:.7,rig:{sw:1.04,hw:1.02,sl:.32,lg:.38}},
 bri14:{...CAST12.c1,top:'#ffffff',top2:'#b8b0d8',hi:'#ffffff',sh:'#fff6ff',sh2:'#c8b8e0',shh:'#ffffff',skirt:1.25,leg:'#fff',shoe:'#fff',hd:'bun11',hair:'#c8702a',hair2:'#7a3a0c',hairh:'#ffb868',lash:1,flower:'#ff8ab0'}};
for(const k in CAST14)for(const q in CAST14[k])if(CAST14[k][q]===undefined)delete CAST14[k][q];
export const ROLE14={mit14:['teen','mit14',.262],sob14:['teen','sob14',.262],plk14:['teen','plk14',.23],dsn14:['adult','dsn14',.262],shw14:['adult','shw14',.283],gmb14:['adult','gmb14',.283],shb14:['adult','shb14',.283],gmy14:['adult','gmy14',.29],plm14:['adult','plm14',.33],hen14:['adult','hen14',.325],heny14:['adult','heny14',.33],bri14:['adult','bri14',.29]};
