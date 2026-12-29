// Снеговик-герой (Лёва) для крупных планов: рисованный, говорит угольками, тает. smn(p,o) → актёр; hand(p,o,'l'|'r') → точка ветки
import{D2,ink,fi,cl,nz}from'./gkit.js';
export const U=.45;const B='#6e4228';
export const armD=(g,w,x0,y0,x,y)=>{const mx=(x0+x)/2,my=(y0+y)/2+.12,a=Math.atan2(y-my,x-mx),L=()=>{g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx,my,x,y);for(const q of[-.55,0,.55]){g.moveTo(x,y);g.lineTo(x+Math.cos(a+q)*.3,y+Math.sin(a+q)*.3)}g.moveTo(mx,my-.02);g.lineTo(mx+Math.cos(a-.9)*.2,my+Math.sin(a-.9)*.2)};L();ink(g,.13+w*1.8);L();ink(g,.13,B)};
export const strip=(g,w,L,o={})=>{const s=o.s||0;g.beginPath();g.moveTo(-.2,0);g.quadraticCurveTo(-.24+s*.4,L/2,-.2+s,L);for(let i=0;i<=5;i++)g.lineTo(-.2+s+i*.08,L+(i%2?.13:0));g.quadraticCurveTo(.24+s*.4,L/2,.2,0);g.closePath();fi(g,'#2f7fd0',w);for(let y=.2;y<L-.08;y+=.32){const k=s*(y/L)**1.6;g.beginPath();g.moveTo(-.18+k,y);g.lineTo(.18+k,y);ink(g,.09,'#8ac4ff')}};
export const hand=(p,o,k,R=[1,0,0])=>{const h=o[k]||[1.4,.2],m=o.m||0,X=1+.16*m,Y=1-.26*m;return[p[0]+R[0]*h[0]*U*X,p[1]+(1.85-(1.85-h[1])*Y+ -1.85+ (0))*0+U*(1.85-h[1])*Y,p[2]+R[2]*h[0]*U*X]};
export const smD=(o,t)=>(g,w)=>{const m=o.m||0,an=o.an||0,lk=o.look||0,op=cl(o.open||0),lo=o.ly||0;g.save();g.translate(0,1.85);g.scale((1+.16*m)*(1+(o.sq||0)),(1-.26*m)*(1-(o.sq||0)));g.rotate((o.tilt||0));g.translate(0,-1.85);
 if(m>.05){g.beginPath();g.ellipse(0,1.84,1.0+.5*m,.13+.05*m,0,0,7);fi(g,'#a8dcff',w*.6)}
 if(o.back)for(const k of o.back)armD(g,w,k=='l'?-.5:.5,.0,...o[k]);
 const ball=(x,y,r,e=1)=>{g.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,d=r*(1+m*.045*Math.sin(a*5+y*3)+m*.05*Math.max(0,Math.sin(a))*Math.sin(a*9));g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d*e)}g.closePath();fi(g,'#f7f9ff',w);g.save();g.clip();g.beginPath();g.arc(x-r*.28,y-r*.3,r*1.12,0,7);g.rect(x+r*2,y-r*2,-r*4,r*4);g.fillStyle='rgba(120,130,210,.26)';g.fill('evenodd');g.beginPath();g.ellipse(x-r*.42,y-r*.5,r*.26,r*.14,-.6,0,7);g.fillStyle='#fff';g.fill();g.restore()};
 ball(0,1.08,.82,.95);ball(0,.02,.6,.95);for(const y of[-.02,.34]){g.beginPath();g.arc(.02+lk*.06,y+.12,.07,0,7);fi(g,'#3a2a5a',w*.5)}
 // шарф
 {const f=o.sc||1;g.save();g.translate(.3,-.33);strip(g,w,f>1?1.45:.72,{s:.1*Math.sin(t*3)+(o.sw||0)});if(f>1){g.beginPath();for(let i=0;i<5;i++){g.moveTo(-.2+i*.09,.66);g.lineTo(-.15+i*.09,.8)}ink(g,.05,'#ffe06a')}g.restore();g.beginPath();g.moveTo(-.58,-.5);g.quadraticCurveTo(0,-.2,.58,-.5);g.quadraticCurveTo(.66,-.3,.5,-.2);g.quadraticCurveTo(0,.08,-.5,-.2);g.quadraticCurveTo(-.66,-.3,-.58,-.5);g.closePath();fi(g,'#2f7fd0',w);for(const x of[-.36,-.12,.12,.36]){g.beginPath();g.moveTo(x,-.36+.0*x);g.lineTo(x*.92,-.1-.1*Math.abs(x));ink(g,.08,'#8ac4ff')}}
 // голова
 g.save();g.translate(0,-.42);g.rotate(o.hr||0);g.translate(0,.42);ball(0,-.88,.62,.93);const hx=lk*.16,hy=-.9+lo*.1;
 for(const s of[-1,1]){const ex=hx+s*.23;g.beginPath();g.ellipse(ex,hy-.02,.1,o.blink?.02:.135,0,0,7);g.fillStyle='#2a1c48';g.fill();if(!o.blink){g.beginPath();g.arc(ex-.035+lk*.03,hy-.07,.036,0,7);g.arc(ex+.03,hy+.05,.018,0,7);g.fillStyle='#fff';g.fill()}
  const by=hy-.25-.05*Math.max(0,-an);g.beginPath();g.moveTo(ex-s*.14,by+.09*an);g.lineTo(ex+s*.14,by-.09*an);ink(g,.085)}
 for(const s of[-1,1]){g.beginPath();g.ellipse(hx+s*.42,hy+.17,.1,.06,0,0,7);g.fillStyle='rgba(255,130,170,.35)';g.fill()}
 // пластырь
 g.save();g.translate(hx-.46,hy-.06);for(const a of[.7,-.7]){g.save();g.rotate(a);g.beginPath();g.roundRect(-.13,-.045,.26,.09,.03);fi(g,'#f0a060',w*.45);g.restore()}g.restore();
 // рот из угольков
 const n=o.co??7;for(let i=0;i<7;i++){if(i>=n)continue;const e=i/6*2-1,sad=o.sad?-1:1,x=hx+e*.27,y=hy+.36+sad*.07*(1-e*e)-(op>.1?(i%2?.055:-.075)*op:0);g.beginPath();g.ellipse(x,y,.042,.036,i,0,7);g.fillStyle='#2a1c48';g.fill()}
 if(op>.1){g.beginPath();g.ellipse(hx,hy+.38,.17,.09*op,0,0,7);g.fillStyle='#3a1a4a';g.fill();for(let i=0;i<6;i++){const a=i/6*6.283;g.beginPath();g.ellipse(hx+Math.cos(a)*.2,hy+.38+Math.sin(a)*.11*op,.04,.035,i,0,7);g.fillStyle='#2a1c48';g.fill()}}
 // морковка
 g.save();g.translate(hx+lk*.05,hy+.13);g.rotate((lk>=0?.12:PI-.12)+ .35*m*(lk>=0?1:-1));g.beginPath();g.moveTo(-.07,-.085);g.quadraticCurveTo(.2,-.08,.36,.02);g.quadraticCurveTo(.2,.1,-.07,.085);g.closePath();fi(g,'#ff8a3a',w*.8);g.restore();
 // ведро-феска
 const H=o.hat||{};g.save();g.translate((H.x||0)+lk*.04,-1.38+(H.y||0));g.rotate((H.r||0)+.06);g.beginPath();g.moveTo(-.42,.06);g.lineTo(-.3,-.5);g.lineTo(.3,-.5);g.lineTo(.42,.06);g.quadraticCurveTo(0,.16,-.42,.06);g.closePath();fi(g,'#e8323e',w);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-.24,-.42,.09,.38);g.beginPath();g.moveTo(-.36,-.08);g.quadraticCurveTo(0,.02,.36,-.08);ink(g,.06,'#ffc23a');g.beginPath();g.moveTo(0,-.5);g.quadraticCurveTo(.3,-.6,.4,-.3);ink(g,.045);g.beginPath();g.ellipse(.4,-.22,.045,.1,0,0,7);fi(g,'#ffc23a',w*.5);g.restore();
 if(m>.05&&o.drip!==0){const e=(t*1.1)%1;g.beginPath();g.ellipse(hx+(lk>=0?.42:-.42),hy+.2+e*1.2*e,.045,.07,0,0,7);g.fillStyle='#6ac8ff';g.fill();ink(g,.03)}
 g.restore();
 for(const k of['l','r'])if(o[k]&&!(o.back||[]).includes(k))armD(g,w,k=='l'?-.5:.5,.0,...o[k]);else if(!o[k]){const z=k=='l'?-1:1;for(const[W,c]of[[.15+w*1.8],[.15,B]]){g.beginPath();g.moveTo(z*.46,.0);g.lineTo(z*.74,-.05);ink(g,W,c)}}
 g.restore()};const PI=Math.PI;
export const smn=(p,o,t,key='smn',ord=0)=>[D2(p[0],p[1]+.02,p[2],g=>{g.beginPath();g.ellipse(0,0,.9,.16,0,0,7);g.fillStyle='rgba(60,30,90,.28)';g.fill()},{u:U,key:key+'s',ord:ord-.1}),D2(p[0],p[1]+U*1.85,p[2],smD(o,t),{u:U,key,ord})];
