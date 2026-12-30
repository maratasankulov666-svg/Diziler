// ОБЩЕЕ эпизода 13: ранги над головой, взрыв буквы, ударная волна, конфетти
export*from'./ep12k.js';import*as A from'./ep12k.js';export*from'./items13.js';import*as A13 from'./items13.js';export{aura,rocks}from'./aura13.js';import{wr,num,bolt}from'./rank13.js';export{wr,num,bolt};const{P,D2,burst,cl,nz,ink,INK,PI,fi}=A;
// R(ранг, роль, x, z, поза, карточка, параметры ранга)
export const R=(n,role,x,z,o={},k={},q={})=>wr(P(role,x,z,o,k),n,q);
// буква сама по себе в мире, h метров
export const rk=(x,y,z,v,h,o={},k={})=>D2(x,y,z,g=>num(g,0,0,h/.3,v,{t:A.T(),...o}),{u:.3,...k});
// клочья картонной F
export const shredF=(x,y,z,l)=>burst(x,y,z,l,18,{w:3.1,v:9,g:9,floor:60,fade:1.1,draw:(g,i)=>{g.rotate(i*1.7+l*9);g.beginPath();g.moveTo(-.2,-.12);g.lineTo(.16,-.18);g.lineTo(.22,.1);g.lineTo(-.08,.2);g.closePath();fi(g,i%3?'#d8c8a8':'#a89878',.05)}});
// кольцо по земле и столб света
export const wave=(x,z,l,o={})=>D2(x,o.y??.06,z,g=>{if(l<0||l>.9)return;const k=1-(1-l/.9)**3,R_=k*Math.min(8.5,(o.r||13)*.6);for(const[c,w]of[['rgba(130,60,255,.55)',.9],['rgba(225,190,255,.95)',.25]]){g.globalAlpha=1-l/.9;g.beginPath();g.ellipse(0,0,R_,R_*.07,0,0,7);g.strokeStyle=c;g.lineWidth=w*(1-k*.6);g.stroke()}g.globalAlpha=1},{u:.62,ord:-.3});
export const conf=(x,y,z,l,n=44,W=9,s=1)=>D2(x,y,z,g=>{for(let i=0;i<n;i++){const k=((l*.34*(1+.4*nz(i,3))+i*.618)%1+1)%1,X=(nz(i*3.7,1)*W+Math.sin(l*2.4+i)*.5)/2,Y=-4.5+k*6.5;g.save();g.translate(X,Y);g.rotate(l*4+i);g.scale(1,Math.cos(l*7+i*2));g.fillStyle=['#ffd23c','#ff5a7a','#4ac8ff','#ffffff','#a86aff'][i%5];g.fillRect(-.075*s,-.04*s,.15*s,.08*s);g.restore()}},{u:.6,ord:.3});
// линии скорости вдоль полёта машины
export const speed=(x,y,z,l,n=12,dx=1)=>D2(x,y,z,g=>{for(let i=0;i<n;i++){const k=((l*2.6+i*.37)%1+1)%1,Y=nz(i*4.1,1)*3.4,X=(6-k*13)*dx,L=1.6+1.6*Math.abs(nz(i,2));g.globalAlpha=Math.sin(k*PI)*.75;g.fillStyle='#fff6e0';g.beginPath();g.moveTo(X,Y-.05);g.lineTo(X+L*dx,Y);g.lineTo(X,Y+.05);g.fill()}g.globalAlpha=1},{u:.3,ord:-.4});
export const medalS=(g,w)=>{g.beginPath();g.moveTo(-.75,-2.2);g.lineTo(0,0);g.lineTo(.75,-2.2);ink(g,.5+w*2);ink(g,.5,'#7a3cff');g.beginPath();g.arc(0,.55,1,0,7);const q=g.createLinearGradient(-1,-.4,1,1.5);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#b8c4ee');q.addColorStop(1,'#eef4ff');fi(g,q,w);g.beginPath();g.arc(0,.55,.78,0,7);ink(g,.05,'#7a86b8');g.fillStyle='#1a0838';g.font='.72px Titan';g.textAlign='center';g.textBaseline='middle';g.fillText('SSS',0,.6)};
// Дот с рюкзаком: карточка рюкзака за спиной + лямки спереди
export const dot=(n,x,z,o={},k={},q={},b={})=>[A.it(x-(b.dx||0),(k.y||0)+.17,z-.07,A13.bpack(),b.r||0,b.u||.21,{ord:-.06,key:'bp'}),R(n,'dot13',x,z,{L:{to:[-.52,2.05,.85],hd:[.3,.8,.2],hand:'fist'},R:{to:[.52,2.05,.85],hd:[-.3,.8,.2],hand:'fist'},...o},k,{h:.75,...q})];
// ученик за партой (props не нужны: парта — карточка)
export const pdesk=(x,z,k={})=>D2(x,0,z,(g,w)=>{g.beginPath();g.roundRect(-1.75,-2.05,3.5,.28,.06);fi(g,'#e0a058',w);g.beginPath();g.rect(-1.55,-1.77,3.1,1.35);fi(g,'#b87840',w);for(const s of[-1,1]){g.beginPath();g.rect(s*1.45-.1,-1.77,.2,1.77);fi(g,'#4a4e66',w)}},{u:.3,ord:.05,...k});
// класс F рядами: rows [[роль,x,z,поза]…]
export const kidsF=(L,o={})=>L.flatMap(([r,x,z,p={}],i)=>[R('F',r,x,z,{see:'cam',...o,...p},{y:-.16,noShadow:1,key:'k'+i+r}),pdesk(x,z+.3,{key:'d'+i})]);
