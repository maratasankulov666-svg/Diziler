// «ГОША» №10 (сезон 1, серия 3) «ЗАСТРЯЛ В ДЕСЯТИ СЕКУНДАХ» (ep=gs10). ОДИН ДУБЛЬ. Сцена живёт кругами: rd(t) → {i круг, u своё время}; перемотка = u бежит назад, поэтому всё возвращается без скачка.
import*as WR from'./words_gs10.js';import{voice,gvoice,CLK,vhs,who,grab,PT,remote,sub,click,slipD,camera,shots,mv,step,fi,DN,legsF,one,I,P,K,mix,cl,nz,ink,D2,PI,HIP,HW,dust,burst,ramp,ring,D,LN}from'./gkit.js';
const V0=voice(WR),{L}=V0,V=gvoice(V0),{END}=WR;
export const CK=4.75,T=[0,6.0,11.9,17.3,28.6,32.0],E1=[5.1,5.0,4.6,10.5];const RW0=END-.45,UE=RW0-32;
export const rd=t=>{for(let i=0;i<4;i++)if(t<T[i+1]){const u=t-T[i],w=T[i+1]-T[i]-E1[i];if(u<E1[i])return{i,u,rw:0};const q=(u-E1[i])/w,e=q*q*(3-2*q);return{i,u:E1[i]*(1-e),rw:Math.sin(PI*Math.min(1,q))**.4}}
 if(t<T[5]){const n=Math.floor((t-T[4])/.85),q=t-T[4]-n*.85;return q<.62?{i:4,u:q*2.8,rw:0,n}:{i:4,u:1.736*(1-(q-.62)/.23),rw:.8,n}}
 if(t<RW0)return{i:5,u:t-32,rw:0};const q=cl((t-RW0)/.43),e=q*q*(3-2*q);return{i:5,u:UE*(1-e),rw:Math.sin(PI*q)**.4}};
// ===== ВАЗА И МЯЧ (p — «физическое» время круга; в кругах 2–4 оно тянется, как в кино)
const PF=[u=>u,u=>u<3.1?K(u,[[0,0],[.4,.4],[1.0,.72],[2.7,1.22],[3.1,1.5]]):1.5+u-3.1,u=>u<2.05?K(u,[[0,0],[.4,.4],[1.1,.8],[2.05,1.2]]):1.2+u-2.05,u=>u<2.85?K(u,[[0,0],[.4,.4],[1.4,.8],[2.85,1.22]]):1.22+u-2.85,u=>u,u=>u];
const C1=[4.0,.22,.42],ARM=[1.2,0,.8],AY=.5,TAB=[4.6,0,-.55];
const vph=p=>{if(p<.42)return{p:[4.4,1.035,-.28],r:0};if(p<.95){const q=(p-.42)/.53;return{p:[mix(4.4,4.36,q)+.03*Math.sin(q*19)*q,1.035+.02*Math.abs(Math.sin(q*19)),mix(-.28,-.06,q)],r:-.26*Math.sin(q*17.3)*Math.sqrt(q)}}const q=Math.min(1,(p-.95)/.55);return{p:[mix(4.36,C1[0],q),1.035+.25*q-1.065*q*q,mix(-.06,C1[2],q)],r:.26*(1-q)-2.3*q}};
const seg=(q,a,b,h)=>[mix(a[0],b[0],q),mix(a[1],b[1],q)+4*h*q*(1-q),mix(a[2],b[2],q)];
const ball=p=>{const A=[3.42,.35,.45],H=[4.31,1.12,-.2],F=[[5.2,.11,.4],[5.9,.11,.5],[6.4,.11,.55],[6.7,.11,.55]];if(p<.42)return seg(p/.42,A,H,.12);if(p<.95)return seg((p-.42)/.53,H,F[0],.12);if(p<1.45)return seg((p-.95)/.5,F[0],F[1],.3);if(p<1.85)return seg((p-1.45)/.4,F[1],F[2],.12);return mv(F[2],F[3],ramp(1.85,2.9,p))};
const POT=[4.2,.66,.5],PALM=[4.0,.84,.86];
// ваза в круге i: {p,r} | {br:e,c:точка}
const vase=(i,u)=>{const p=PF[i](u),v=vph(p);
 if(i==1){if(u<3.1)return v;const q=(u-3.1)/1.3;if(q<1){const c=seg(q,[4.0,.3,.42],[2.55,.22,-.12],1.95);return{p:c,r:-2.3-5.2*q}}return{br:u-4.4,c:[2.55,.2,-.12]}}
 if(i==2){if(u<2.05){const k=ramp(1.8,2.05,u);return{p:mv(v.p,[POT[0],POT[1]+.24,POT[2]],k),r:v.r*(1-k)}}if(u<3.02)return{p:[POT[0],POT[1]+.24+ring(u,2.05,.05,3,5),POT[2]],r:.06*ring(u,2.05,1,3,5),pot:1};const q=(u-3.02)/.42;if(q<1)return{p:[POT[0]-.02+.12*q,POT[1]+.24+.18*q-.86*q*q,POT[2]+.12*q],r:.5+1.9*q};return{br:u-3.44,c:[4.32,.2,.66]}}
 if(i==3){if(u<2.85){const k=ramp(2.5,2.85,u);return{p:mv(v.p,[PALM[0],PALM[1]+.3,PALM[2]],k),r:v.r*(1-k)}}if(u<8.72){const tr=ramp(3.3,4.2,u)*(1-ramp(8.0,8.3,u));return{p:[PALM[0],PALM[1]+.3+.012*Math.sin(u*47)*tr,PALM[2]],r:.12*ring(u,2.85,1,2.2,4)+.05*Math.sin(u*39)*tr}}const q=(u-8.72)/.8;if(q<1)return{p:[PALM[0]-.05*q,PALM[1]+.3+1.5*q-2.44*q*q,PALM[2]+.2*q],r:-4.4*q};return{br:u-9.52,c:[3.95,.2,1.06]}}
 return p<1.5?v:{br:p-1.5,c:C1}};
export const vaseD=(g,w)=>{g.beginPath();g.moveTo(-.2,-.82);g.quadraticCurveTo(-.12,-.55,-.2,-.42);g.bezierCurveTo(-.62,-.15,-.55,.45,-.26,.84);g.lineTo(.26,.84);g.bezierCurveTo(.55,.45,.62,-.15,.2,-.42);g.quadraticCurveTo(.12,-.55,.2,-.82);g.closePath();fi(g,'#fffaf0',w);g.save();g.clip();g.fillStyle='#3f8fe8';g.fillRect(-1,-.42,2,.1);g.fillRect(-1,.52,2,.12);g.fillStyle='rgba(120,100,190,.22)';g.beginPath();g.ellipse(.42,.1,.26,.8,.1,0,7);g.fill();g.fillStyle='#ff4f6e';g.beginPath();g.moveTo(0,.36);g.bezierCurveTo(-.5,.02,-.24,-.3,0,-.08);g.bezierCurveTo(.24,-.3,.5,.02,0,.36);g.fill();ink(g,w*.6);g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(-.3,-.02,.05,.2,.25,0,7);g.fill();g.restore();g.beginPath();g.ellipse(0,-.82,.23,.07,0,0,7);fi(g,'#dce8f8',w)};
const ballD=(g,w)=>{g.beginPath();g.arc(0,0,.4,0,7);fi(g,'#ff4a4a',w);g.save();g.clip();g.fillStyle='#fff';g.fillRect(-.5,-.09,1,.18);g.fillStyle='#3f8fe8';g.beginPath();g.arc(0,.42,.26,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(-.16,-.2,.09,.06,-.6,0,7);g.fill();g.restore();g.beginPath();g.arc(0,0,.4,0,7);ink(g,w)};
const pilD=q=>(g,w)=>{g.save();g.scale(1+.25*q,1-.45*q);g.beginPath();g.moveTo(-.95,.3);g.quadraticCurveTo(-1.05,-.32,-.8,-.34);g.quadraticCurveTo(0,-.62,.8,-.34);g.quadraticCurveTo(1.05,-.32,.95,.3);g.quadraticCurveTo(0,.5,-.95,.3);g.closePath();fi(g,'#ff9fc4',w);for(const[x,y]of[[-.5,-.1],[0,-.25],[.5,-.08],[-.2,.16],[.3,.18]]){g.beginPath();g.arc(x,y,.08,0,7);g.fillStyle='#fff';g.fill()}g.restore()};
const potD=(g,w)=>{g.beginPath();g.roundRect(-.62,-.32,1.24,.8,.12);fi(g,'#e8433a',w);g.beginPath();g.ellipse(0,-.32,.62,.13,0,0,7);fi(g,'#7a1c24',w);for(const s of[-1,1]){g.beginPath();g.roundRect(s*.74-.13,-.18,.26,.13,.05);fi(g,'#2c2440',w*.8)}g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.roundRect(-.48,-.1,.1,.42,.05);g.fill()};
const wheelD=r=>(g,w)=>{g.save();g.rotate(r);g.beginPath();g.arc(0,0,.62,0,7);ink(g,.17+w*1.4);ink(g,.17,'#4a3a5c');for(let i=0;i<3;i++){g.save();g.rotate(i*2.094);g.beginPath();g.moveTo(0,0);g.lineTo(0,-.56);ink(g,.1+w*1.3);ink(g,.1,'#8a86b0');g.restore()}g.beginPath();g.arc(0,0,.18,0,7);fi(g,'#ffc23a',w);g.restore()};
export const photoD=(g,w)=>{g.beginPath();g.roundRect(-.72,-.6,1.44,1.3,.04);fi(g,'#fff6e0',w);g.save();g.beginPath();g.rect(-.62,-.5,1.24,.92);g.clip();const s=g.createLinearGradient(0,-.5,0,.42);s.addColorStop(0,'#e0b880');s.addColorStop(1,'#b8865a');g.fillStyle=s;g.fillRect(-.7,-.6,1.5,1.2);g.fillStyle='#8a5a3c';g.fillRect(-.7,.26,1.5,.3);const o=.035,B='#4a2a24';
 g.beginPath();g.roundRect(-.52,.0,.5,.6,.16);fi(g,'#7a5a4a',0);ink(g,o,B);g.beginPath();g.arc(-.27,-.18,.2,0,7);fi(g,'#ffe6c8',0);ink(g,o,B);g.beginPath();g.moveTo(-.49,-.2);g.quadraticCurveTo(-.48,-.5,-.27,-.48);g.quadraticCurveTo(-.06,-.5,-.05,-.2);g.quadraticCurveTo(-.27,-.32,-.49,-.2);fi(g,'#6a4030',0);ink(g,o,B);for(const x of[-.34,-.2]){g.beginPath();g.arc(x,-.15,.025,0,7);g.fillStyle=B;g.fill()}g.beginPath();g.arc(-.27,-.1,.08,.2,PI-.2);ink(g,.025,B);
 // шарф уходит в пустоту, рука без хозяина лежит на плече
 g.beginPath();g.moveTo(-.46,.05);g.quadraticCurveTo(-.27,.14,-.06,.04);g.quadraticCurveTo(.12,-.02,.3,.06);ink(g,.15,B);ink(g,.1,'#3f8fe8');
 g.setLineDash([.05,.05]);g.beginPath();g.arc(.3,-.16,.2,0,7);g.moveTo(.06,.5);g.quadraticCurveTo(.06,.06,.3,.06);g.quadraticCurveTo(.54,.06,.54,.5);g.lineWidth=.025;g.strokeStyle='rgba(255,246,224,.95)';g.stroke();g.setLineDash([]);
 g.beginPath();g.ellipse(-.07,.12,.12,.075,-.2,0,7);fi(g,'#ffe6c8',0);ink(g,o,B);for(const a of[-.13,-.07,-.01]){g.beginPath();g.moveTo(a,.1);g.lineTo(a-.03,.16);ink(g,.02,B)}g.restore();g.fillStyle='#5a3a30';g.font='900 .19px "DejaVu Sans"';g.textAlign='center';g.textBaseline='middle';g.fillText('1987',.36,.56)};
// осколки: разлёт с тяжестью, лежат кольцом; e — время от удара
const shard=(i,e,c)=>{const a=i*2.39996+.4,sp=.45+.75*Math.abs(nz(i*1.7,3)),r=.13+.3*Math.abs(nz(i*2.3,5)),tf=.28+.22*Math.abs(nz(i*3.1,2)),q=Math.min(1,e/tf);return{x:c[0]+Math.cos(a)*r*mix(q,1-(1-q)**2,.5),z:c[2]+Math.sin(a)*r*.7*q,y:.03+(c[1]-.03)*(1-q)+4*sp*.32*q*(1-q),r:a*3+q*(6+3*nz(i,7)),q}};
const shards=(e,c,tag)=>{const o=[];for(let i=0;i<11;i++){const s=shard(i,e,c),z=.13+.1*Math.abs(nz(i,9));o.push(D2(s.x,s.y,s.z,(g,w)=>{g.scale(1,mix(1,.5,s.q));g.rotate(s.r);g.beginPath();g.moveTo(-z*1.4,z);g.lineTo(z*1.5,z*.7);g.lineTo(z*.5,-z*1.5);g.closePath();fi(g,i%4==1?'#ff4f6e':i%3==1?'#3f8fe8':'#fffaf0',w*.75)},{u:.3,key:'sh'+i,ord:.02}))}return o};
const PHO=c=>[c[0]-.42,.03,c[2]+.42];
// ===== КТО ГДЕ (время круга u; off — начало круга)
const at0=[3.0,.45],mkG=(i,legs,o={})=>who(V,'goshaU1','g','G',{at:at0,legs,off:T[i],till:E1[i]??1e9,...o});
const GO=[mkG(0,[[.5,1.3,at0,[3.46,.5]]]),mkG(1,[[.25,.9,at0,[3.46,.44]]]),mkG(2,[[.35,.95,at0,[3.32,.45]]]),mkG(3,[[.45,2.1,at0,[3.45,1.1],[4.55,.8]]]),mkG(4,[[.02,.42,at0,[3.2,1.2]],[2.85,3.36,[3.2,1.2],[3.02,.47]]]),
 mkG(5,[[10.35,10.85,at0,[3.52,.5]],[17.98,18.4,[3.52,.5],[3.2,.66]]],{sits:[{t0:.2,t1:.75,u0:7.65,u1:8.25,p:[3.0,0,.45],from:at0,to:at0,feet:legsF()}]})];
const BA=who(V,'a_baba','baba','B',{legs:[[.2,1.55,[LN?7.9:6.9,.3],[4.74,.42]]],off:T[2],till:E1[2]}),MA=who(V,'m3','mama','M',{legs:[[9.95,11.1,[6.9,.85],[5.4,.75],[4.42,.55]]],off:T[5]}),DE=who(V,'a_ded','ded','D',{legs:[[17.9,19.9,[-1.0,1.5],[1.2,1.75],[2.35,.72]]],off:T[5]});
// грузовик: нос по x; кресло едет на бампере
const TS=.8,NX=u=>{const q=cl((u-3.35)/4.85);return mix(-6.6,2.2,1-(1-q)**2.1)},chX=u=>Math.max(ARM[0],NX(u)+.66);
// ===== КАМЕРА (общее время)
const C=[[0,3.75,1.15,3.75,3.8,.85,.1,46],[1.3,3.8,1.1,3.5,3.8,.72,.2,45],[1.9,3.75,1.15,3.3,3.72,.75,.3,45],[3.2,3.8,1.2,3.3,3.75,.95,.3,45],[4.2,3.5,1.15,2.75,3.5,.88,.4,42],[5.0,3.5,1.12,2.6,3.5,.85,.4,42],[6.0,3.75,1.15,3.75,3.8,.85,.1,46],
 [7.2,3.75,1.1,3.4,3.76,.78,.2,45],[9.0,3.65,1.2,3.6,3.7,.95,.1,46],[9.7,3.45,1.35,4.0,3.45,1.3,0,50],[10.4,3.2,1.2,3.9,3.25,.95,0,48],[11.0,3.15,1.15,3.7,3.2,.85,0,46],[11.9,3.75,1.15,3.75,3.8,.85,.1,46],
 [13.0,4.05,1.2,3.9,4.12,.95,.2,47],[14.6,4.0,1.2,3.4,4.02,.95,.3,46],[15.4,4.02,1.15,3.3,4.04,.8,.4,46],[16.5,4.02,1.15,3.4,4.04,.75,.4,46],[17.3,3.75,1.15,3.75,3.8,.85,.1,46],
 [18.8,3.95,1.2,3.6,4.02,.98,.4,45],[20.3,4.15,1.2,3.3,4.2,1.02,.5,44],[20.8,4.0,1.25,3.6,3.9,1.0,.5,46],[21.6,3.4,1.5,5.0,1.0,1.0,.4,56],[23.2,3.4,1.5,5.2,1.6,1.05,.6,54],[25.4,3.3,1.4,5.0,2.9,1.0,.7,50],[26.0,3.5,1.35,4.7,3.4,1.0,.8,49],[26.9,3.85,1.2,4.1,3.85,.85,.8,46],[27.7,4.1,1.2,3.6,4.12,.95,.8,45],
 [28.6,3.6,1.2,3.9,3.62,.95,.3,46],[29.2,3.5,1.15,3.9,3.52,.9,.4,46],[31.3,3.5,1.15,3.75,3.52,.9,.4,46],[32.0,3.5,1.1,3.7,3.55,.8,.1,46],[33.0,3.45,.9,3.3,3.45,.62,.3,45],[36.0,3.3,.85,3.0,3.32,.64,.3,44],[39.0,3.2,.95,2.85,3.22,.72,.3,43],[40.2,3.2,1.1,2.75,3.2,.95,.4,42],[41.8,3.22,1.12,2.6,3.24,.98,.4,41],
 [42.6,3.8,1.25,3.6,3.9,1.02,.3,46],[43.4,3.9,1.25,3.3,3.95,1.0,.4,45],[44.6,3.92,1.15,2.9,3.94,.95,.5,42],[47.0,3.92,1.2,2.95,3.95,1.02,.5,43],[48.4,3.95,1.15,3.2,3.98,1.12,.4,45],[49.8,3.9,1.2,3.4,3.92,1.1,.4,46],[50.9,3.4,1.1,3.4,3.42,.72,.6,45],[51.55,3.2,1.0,2.7,3.25,.8,.8,38],[52.6,3.18,.98,2.6,3.24,.82,.8,36],[53.2,3.0,1.2,3.7,2.95,1.0,.5,46],[54.6,2.95,1.2,3.4,2.85,1.05,.5,45],[RW0,2.9,1.2,3.1,2.75,1.1,.4,44],[END,3.75,1.15,3.75,3.8,.85,.1,46]];
const kicks=[[1.5,.03],[T[1]+3.1,.02],[T[1]+4.4,.03],[T[2]+3.44,.03],[T[3]+3.6,.05],[T[3]+4.1,.03],[T[3]+8.2,.04],[T[3]+8.72,.035],[T[3]+9.52,.03],[33.5,.02],...[0,1,2,3].map(n=>[T[4]+n*.85+.5,.02])];
const f=(l,d,t)=>{CLK.t=t;const{i,u,rw,n}=rd(t),Ac=[],add=(...a)=>Ac.push(...a.filter(Boolean)),cam=camera(C,{kick:kicks,hand:.2});globalThis.PMAX=t>50.8&&t<53||t>39.8&&t<42?620:430;
 const rb=T[3]+3.5;if(t>rb&&t<T[3]+8.3)cam.p=cam.p.map((v,k)=>v+.016*nz(t*31+k*9,k)*(1-ramp(T[3]+6.5,T[3]+8.3,t)));
 const G=GO[i],g=G.pos(u).p,p=PF[i](u),v=vase(i,u),on=(a,b)=>u>a&&u<b,B0=t>CK&&t<RW0+.2?4:3;
 const rem=(o={})=>remote({burnt:B0,smoke:CK,press:i==0&&u>CK-.06&&u<CK+.12?1:0,...o}),carry={fk:[15,4,0],hand:'wrap',r:.08,obj:rem({r:.05,s:.8})};
 // --- мяч
 {const b=ball(p);add(D2(b[0],b[1],b[2],(g_,w)=>{g_.rotate(b[0]*6);ballD(g_,w)},{u:.27,key:'ball',ord:.03}))}
 // --- ваза / осколки / фото
 const gotPh=i==5&&u>18.85;
 if(!v.br&&v.br!==0)add(D2(v.p[0],v.p[1],v.p[2],(g_,w)=>{g_.rotate(v.r);vaseD(g_,w)},{u:.3,key:'vase',ord:v.pot?.06:i==3&&u>2.4?.3:.05}));
 else{add(...shards(v.br,v.c));if(v.br<.7)add(burst(v.c[0],.2,v.c[2],v.br,9,{v:4.5,a:-1.57,w:1.4,fade:1.7,key:'sp',draw:(g_,j)=>{g_.beginPath();g_.arc(0,0,.05+.03*(j%3),0,7);g_.fillStyle='#fff';g_.fill()}}),dust(v.c[0],v.c[2],v.br,7,{key:'vd'}));
  if(!gotPh){const c=PHO(v.c),e=Math.min(1,v.br/1.1),q=mv(v.c,c,e);add(D2(q[0]+.12*Math.sin(e*9)*(1-e),mix(.45,.03,e)+.5*Math.sin(PI*Math.min(1,e*1.4))*(1-e),q[2],(g_,w)=>{g_.rotate(.35*Math.sin(e*8)*(1-e)-.18);g_.scale(1,mix(1,.5,e));photoD(g_,w)},{u:.2,key:'pho',ord:.04}))}}
 // --- подушка
 {const mvd=i==1?ramp(.95,1.6,u):0,sq=i==1&&u>3.1?Math.max(0,ring(u,3.1,1,2.6,4.5))+Math.exp(-(u-3.1)*9):0,q=mv([3.86,.13,.02],[4.02,.13,.44],mvd);if(!(i==5&&u>9.5)||1)add(D2(q[0],q[1],q[2],pilD(cl(sq)),{u:.27,key:'pil',ord:-.1}))}
 // --- ГРУЗОВИК, дед за рулём, папа на бампере
 const N=NX(u),tr=i==3&&u>3.3,cx=i==3?chX(u):ARM[0],push=tr&&N+.66>ARM[0]&&u<8.2;let trk;
 if(tr){trk=[N-5.05*TS,.0+.02*Math.abs(Math.sin(u*13))*(u<8.2?1:0),.95,0,0,.012*Math.sin(u*17)*(u<8.2?1:0),TS];const X=trk[0]+3.12*TS;
  add(P('a_ded',X,.95,{say:'',body:[X+2,2.2],see:u<8.3?[X+3,2]:[4.5,.8],emo:step(u,[[0,'shock'],[5.75,'joy'],[8.25,'awe'],[8.7,'joy']]),L:HW([X+.3,1.1,1.25],{hand:'wrap',len:1.4}),R:HW([X+.1,1.08,1.3],{hand:'wrap',len:1.4}),f:{...V.lip('D',0,{sh:1})}},{y:-.02+trk[1],key:'dedT'}));
  for(let j=0;j<5;j++){const e=(u*1.5+j/5)%1;if(u<8.3)add(dust(N-.6-j*.7,1.75,e*.8,4,{key:'td'+j,v:3}))}
  const e=u-3.55;if(e>0&&e<2.2)for(let j=0;j<3;j++)add(burst(-4.9+j*.5,1.1,.4+j*.5,e,9,{v:9,a:-.6,w:1.1,g:13,floor:0,stay:0,key:'br'+j,draw:(g_,k,l_)=>{g_.beginPath();g_.roundRect(-.3,-.16,.6,.32,.04);fi(g_,['#d46a52','#b84c40','#ffe9b0'][k%3],.06)}}),dust(-4.8+j*.6,.6+j*.4,e*.6,10,{key:'bd'+j,v:6}))}
 {const sl=i==3?1-ramp(5.0,5.3,u):1,wo=1-sl,sh=push?.03*Math.sin(u*29):0;if(i!=5||1)add(P('a_papa',cx+.16*Math.sin(AY),ARM[2]+.16*Math.cos(AY),{say:'',fw:one,hip:[0,1.12],feet3:[[-.55,.05,-.35,1,0,1.15],[.55,.05,.4,1,0,1.25]],body:[cx+3*Math.sin(AY),ARM[2]+3*Math.cos(AY)],see:sl>.5?[cx+1.5,ARM[2]+3]:u<6.6?'cam':[4.5,1],emo:sl>.5?'calm':step(u,[[0,'shock'],[4.4,'yell'],[8.2,'awe']]),bow:-5*sl,
   L:wo?{fk:[mix(40,150,wo)+9*Math.sin(u*15)*wo,20,0],hand:'open'}:{to:[-1.16,2.0,1.0],hd:[.3,.2,1],pn:[0,-1,.1],hand:'over'},R:wo?{fk:[150+9*Math.sin(u*14),20,0],hand:'open'}:{to:[1.16,2.0,1.0],hd:[-.3,.2,1],pn:[0,-1,.1],hand:'over'},
   f:{...V.lip('P',0,{sh:1}),...(sl>.5?{lid:1,blink:1,mouth:'scream',open:.12+.2*Math.max(0,Math.sin(t*2)),ms:1.15,tilt:8}:{})}},{y:Math.abs(sh),key:'papa'}))}
 // --- БАБУШКА с кастрюлей
 if(i==2){const b=BA.pos(u).p,hf=ramp(2.6,2.85,u)*(1-ramp(3.05,3.3,u)),drop=ramp(2.9,3.15,u),pt=[b[0]-.54,POT[1]+.03*Math.sin(u*14)*(u<1.55?1:0)+ring(u,2.05,-.05,3,5),b[2]+.08],pr=1.15*drop;
  add(D2(pt[0]+.12*drop,pt[1]-.12*drop,pt[2],(g_,w)=>{g_.rotate(-pr);potD(g_,w)},{u:.3,key:'pot',ord:.12}));
  add(BA.draw(u,{see:step(u,[[0,[4.2,.3]],[2.3,[g[0],g[2]]],[3.1,[4.3,.7]],[4.0,[g[0],g[2]]]]),body:[3.2,.9],emo:step(u,[[0,'yell'],[2.1,'joy'],[3.15,'shock'],[4.0,'worry']]),sh:1,
   L:HW([pt[0]+.24,pt[1]+.05-.05*drop,pt[2]-.06],{hand:'wrap',len:1.7}),R:hf>0?HW(mv([pt[0]+.2,pt[1]+.06,pt[2]+.1],[4.0,1.12,.68],hf),{hand:'open',len:1.9}):u<2.6?HW([pt[0]+.16,pt[1]+.06,pt[2]+.12],{hand:'wrap',len:1.7}):{fk:[40,110,0],hand:'open'}}))}
 // --- МАМА: руки сына, потом тапок
 if(i==5&&u>9.9){const m=MA.pos(u).p,tk=ramp(11.3,11.65,u)*(1-ramp(14.9,15.2,u)),sw=ramp(15.3,15.7,u),up=ramp(16.5,16.95,u)*(1-ramp(18.95,19.5,u));
  add(MA.draw(u,{see:step(u,[[0,[4.0,.5]],[11.2,[g[0],g[2]]],[11.45,[4.0,.75]],[13.0,[g[0],g[2]]],[19.2,[3.2,.8]]]),body:[3.3,1.2],emo:step(u,[[0,'shock'],[11.4,'worry'],[12.9,'warm'],[15.4,'smirk'],[17.7,'grit'],[19.1,'awe']]),
   L:tk>0?HW(mv([m[0]-.3,.8,m[2]+.1],[3.93,.82,.62],tk),{hand:'open',len:1.8}):HIP,
   R:tk>0?HW(mv([m[0]-.2,.7,m[2]+.25],[4.03,.7,.76],tk),{hand:'cup',len:1.7}):sw>0?{fk:[mix(mix(-34,24,sw),128+(u>17?8*Math.sin(u*9):0),up),mix(-30,40,Math.max(sw*.4,up)),0],hand:'wrap',r:.08,obj:(g_,w)=>{if(u<15.55)return;g_.save();g_.rotate(-.5);slipD(g_,w);g_.restore()}}:DN.R,sh:0}))}
 // --- ДЕД с рулём без машины
 if(i==5&&u>17.8){const q=DE.pos(u).p,r=DE.pos(u).r,go=u<19.9,to=ramp(22.5,22.95,u),w0=[q[0]+.44,1.0,q[2]+.46];
  add(DE.draw(u,{see:go?[q[0]+3,q[2]]:step(u,[[0,[3.2,.6]],[20.9,[3.0,1.0]],[22.7,'cam']]),body:[3.4,1.8],emo:step(u,[[0,'joy'],[19.9,'glad'],[20.8,'awe'],[22.4,'worry']]),L:to>0?HW(mv([w0[0]-.1,w0[1],w0[2]],[q[0]+.26,1.05,q[2]+.26],to),{hand:'over',len:1.7}):HW([w0[0]-.13,w0[1]+.05,w0[2]+.02],{hand:'wrap',len:1.5}),
   R:HW(to>0?mv(w0,[q[0]-.3,.62,q[2]+.2],to):w0,{hand:'wrap',len:1.5,obj:wheelD(go?.35*Math.sin(u*5):0)}),bend:go?.04:-.05*ring(u,19.9,1,1.6,4)}))}
 // --- ГОША
 {const o={R:carry,L:DN.L,f:{}};let see=[4.4,-.2],emo='joy',body=[g[0]+3,g[2]+.9],k={},mod,y=0,bend=0,sh=0;const kick=1-ramp(.0,.38,u);
  if(i==0){see=step(u,[[0,[4.4,-.2]],[1.95,[7,.6]],[3.95,[g[0]+.1,g[2]+1]],[4.9,'cam']]);emo=step(u,[[0,'joy'],[.42,'shock'],[1.6,'fear'],[3.15,'glad'],[3.9,'smirk']]);sh=u<1.6;body=u<3.9?body:[g[0]+.4,g[2]+3];
   const rc=ramp(.55,.9,u)*(1-ramp(1.75,2.0,u));if(rc>0)o.L=HW(mv([g[0]+.3,.6,g[2]+.25],[3.95,.36,.62],rc),{hand:'open',len:1.8});else if(on(3.1,3.9))o.L={fk:[40,86,0],hand:'open'};mod=c=>{c.bow=(c.bow||0)+16*rc};
   if(u>4.0){const q=[g[0]+.1,.74,g[2]+.3],dn=ramp(CK-.14,CK-.03,u)*(1-ramp(CK+.12,CK+.28,u)),yaw=Math.atan2(.4,3);o.R=grab(q,rem({r:.04,s:.85}),{len:1.2});o.L=PT([q[0]-.03*(1-dn),q[1]+.085-.03*(1-dn),q[2]+.05+.03*(1-dn)],[.9,.32,-.1],yaw);o.f={pitch:14}}}
  if(i==1){const ps=ramp(.85,1.0,u)*(1-ramp(1.6,1.85,u)),q=mv([3.86,.13,.02],[4.02,.13,.44],ramp(.95,1.6,u));see=step(u,[[0,[4.4,-.2]],[.3,[3.9,.2]],[1.75,'cam'],[2.9,[4.0,.5]],[3.25,[3.6,.1]],[3.9,'cam'],[4.45,[2.4,.2]]]);emo=step(u,[[0,'joy'],[.35,'glad'],[1.7,'smirk'],[3.15,'awe'],[3.8,'glad'],[4.42,'shock']]);
   if(ps>0)o.L=HW(mv([g[0]+.3,.6,g[2]+.3],[q[0]-.2,q[1]+.14,q[2]+.12],ps),{hand:'over',len:1.95});else if(on(1.8,4.4))o.L={fk:[36,120,0],hand:'thumb'};mod=c=>{c.bow=(c.bow||0)+20*ps};o.f={pitch:u>3.2&&u<3.8?-26:0};body=u>3.8?[g[0]-.2,g[2]+3]:body}
  if(i==2){const hf=ramp(2.6,2.85,u)*(1-ramp(3.05,3.3,u));see=step(u,[[0,[4.4,-.2]],[1.0,[4.7,.4]],[3.1,[4.3,.6]],[3.9,'cam']]);emo=step(u,[[0,'joy'],[.42,'shock'],[2.1,'joy'],[3.15,'shock'],[3.9,'grit']]);if(hf>0)o.L=HW(mv([g[0]+.2,.9,g[2]+.25],[3.96,1.1,.7],hf),{hand:'open',len:1.95});else if(on(1.0,2.6))o.L={fk:[120,30,0],hand:'open'};y=.1*Math.sin(PI*cl((u-2.12)/.36))}
  if(i==3){const c=ramp(2.2,2.75,u)*(1-ramp(8.72,8.9,u)),sc=u>8.72;see=step(u,[[0,'cam'],[2.86,[4.0,.8]],[3.2,'cam'],[3.75,[1,1]],[8.75,[4,1.2]],[9.75,'cam']]);emo=step(u,[[0,'smirk'],[3.7,'shock'],[4.6,'fear'],[8.3,'awe'],[8.72,'shock'],[9.7,'grit']]);body='cam';y=.24*Math.sin(PI*cl((u-8.72)/.4));bend=u>5&&u<8.4?.05:0;
   o.L=c>0?HW(mv([g[0]-.3,.7,g[2]+.2],PALM,c),{hand:'cup',len:1.7}):sc&&u<9.6?{fk:[130,30,0],hand:'open'}:DN.L}
  if(i==4){see='cam';body='cam';emo='shock';o.L=on(.5,2.8)?{fk:[40+10*Math.sin(t*9),118+10*Math.sin(t*9),0],hand:'thumb'}:DN.L;bend=.03*Math.sin(t*16);o.f={drops:[[34,-20-20*((t*1.4)%1),.8]]}}
  const u5=i==4?t-T[4]:u;
  if(i==5){const tk=ramp(11.3,11.65,u)*(1-ramp(14.9,15.2,u)),pk=ramp(18.45,18.8,u)*(1-ramp(18.95,19.35,u)),hp=u>18.85;see=step(u,[[0,[4.4,-.2]],[.7,'cam'],[7.2,[4.0,.5]],[8.3,[6.5,.8]],[11.5,[4,.8]],[12.4,[4.42,.55]],[18.0,[2.5,.8]],[18.4,[3.4,1.2]],[20.4,[2.35,.72]]]);emo=step(u,[[0,'joy'],[.35,'grit'],[7.3,'sad'],[8.4,'worry'],[11.2,'sad'],[12.9,'awe'],[15.4,'awe'],[17.0,'fear'],[18.3,'awe'],[21,'awe']]);
   body=u<8.2?[g[0]+3,g[2]+2.3]:u<18?[g[0]+3,g[2]+.9]:u<20.4?[g[0]+.1,g[2]+3]:[2.2,1.4];if(on(.8,7.6))o.L={fk:[24,64+(on(1.6,3.7)?30*Math.abs(Math.sin(u*5)):0),0],hand:on(1.6,3.7)?'open':undefined};
   if(tk>0)o.L=HW(mv([g[0]+.25,.6,g[2]+.2],[3.98,.78,.78],tk),{hand:'open',len:1.7});
   if(pk>0||hp){const c=PHO(C1),q=hp?mv([c[0],.12,c[2]],mv([g[0]+.02,.66,g[2]+.42],[2.98,.52,1.02],ramp(20.4,20.9,u)),ramp(18.9,19.45,u)):mv([g[0]+.2,.6,g[2]+.3],[c[0],.12,c[2]],pk);o.L=hp?grab(q,(g_,w)=>{g_.save();g_.scale(.75,.75);g_.translate(0,-.55);photoD(g_,w);g_.restore()},{hand:'pinch',len:1.95}):HW(q,{hand:'pinch',len:2.05});bend=.0;mod=c=>{c.bow=(c.bow||0)+26*pk}}
   o.f={lid:on(.9,7.2)?.35:undefined,pitch:on(18.4,20.4)?12:0,...(on(12.6,15)?{drops:[[-14,18+20*((t*.5)%1),.7]]}:{})}}
  const m0=mod;add(G.draw(u5,{y,see,emo,body,L:o.L,R:o.R,f:o.f,sh,bend,mod:(c,q)=>{m0&&m0(c,q);if(kick>0&&i!=4){const st=c.feet3||[[-.316,0,-.35,1,0,-.02],[.316,0,.35,1,0,.02]];c.feet3=[st[0].map((w,j)=>mix(w,[-.9,.5,-.35,1,.5,.35][j],0)),st[1].map((w,j)=>mix(w,[1.0,.62,.35,1,-.5,.2][j],kick))];c.bow=(c.bow||0)-8*kick}}},{noShadow:y>.05?1:0}))}
 const lab=i==0?null:i==4?'ПОПЫТКА '+Math.min(46,5+Math.floor((t-T[4])*13)):i==5?(u<9.9?'ПОПЫТКА 47':null):'ПОПЫТКА '+(i+1);
 const hud=g_=>{click(g_,t,CK,560,1150);click(g_,t,RW0+.02,540,960);if(on(CK,5.1)&&i==0||0)sub(g_,540,420,'НАЗАД 10 СЕКУНД',u-CK,{size:84});vhs(g_,rw,t);
  if(lab)sub(g_,540,250,lab,i==4?1:t-T[i],{size:i==4?72:58,c:'#fff',bg:'rgba(44,8,101,.9)',out:i==5?9.9:99,r:i==4?.03*Math.sin(t*40):0});
  const ck=(e,out,num)=>{if(e<0||e>out)return;const k=e<.3?1-Math.exp(-e*13)*Math.cos(e*22):1-ramp(out-.2,out,e),pu=1+.12*(1-((e%1)))**6;g_.save();g_.translate(880,430);g_.scale(k*pu,k*pu);g_.beginPath();g_.arc(0,0,104,0,7);g_.fillStyle='rgba(44,8,101,.94)';g_.fill();g_.lineWidth=16;g_.strokeStyle=num<=3?'#ff4a4a':'#ffe45a';g_.stroke();g_.fillStyle=num<=3?'#ff6a5a':'#ffe45a';g_.font='900 118px "DejaVu Sans"';g_.textAlign='center';g_.textBaseline='middle';g_.fillText(String(num),0,6);g_.restore()};
  if(i==5&&!rw){ck(u-5,6.0,Math.max(0,10-Math.floor(u)));ck(u-16.95,1.55,10-Math.floor((u-16.95)/.5))}};
 const sm=i==0?[5.6,.32,-4.4,0,-.4,.5,.1,.1,0]:i==1?[4.7,.32,-3.9,0,-.3,.4,.1,.1,0]:i==2?[5.3,.3,-3.3,0,-.4,.8,.2,.3,0]:i==5&&u>17?[4.75,.34,-3.1,0,-.5,.0,.1,.62,0]:[5.0,.32,-4.0,0,-.4,.6,.1,.1,0];
 return{cam,mood:['glamp'],sc:[mix(cam.l[0],3.6,.4),0,0],sbi:6.5,props:{arm:[cx,push?.02*Math.abs(Math.sin(u*31)):0,ARM[2],AY,0,push?.03*Math.sin(u*23):0],tab:TAB},st:{sm:1,hour:18.4+(i<5?u:u)/360,dusk:1,tv:0,trk,whl:trk?trk[0]/TS:0,lamp:tr?.12*Math.sin(u*6)*(1-ramp(8.2,10,u)):undefined,lv:{fix:1,tb:[.9,-1.0],sm}},snow:0,flash:t>CK&&t<CK+.12?.2*(1-(t-CK)/.12):0,insert:hud,itint:[1,1,1],actors:Ac}};
export const{DUR,SHOTS,shotAt}=shots(f,END);export{REG,proj as PROJ}from'./gkit.js';
