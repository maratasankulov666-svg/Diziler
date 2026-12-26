// ЧИСЛА над головой (эпизод 12). Образец — videos/ep12_yoops4/ranks.html: толстые объёмные цифры, каста видна по цвету.
import{TITAN}from'./titan.js';const O='#2a1038',PI=Math.PI;
export const fontReady=typeof FontFace=='undefined'?Promise.resolve():new FontFace('Titan',`url(${TITAN})`).load().then(f=>document.fonts.add(f));
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const T0={c:['#d9d6c4','#a29d84'],side:'#77725c',ex:.06,dirt:1,rot:-.13},T1={c:['#ecebf0','#bab8c6'],side:'#85849a',ex:.07},T100={c:['#ffffff','#aeb7ca'],side:'#717b92',ex:.1,gloss:.25},T200={c:['#ffd0a0','#e4702a'],side:'#95400f',ex:.1,gloss:.35},
 T500={c:['#ffffff','#cfe8ff','#5aa6f2'],side:'#2560b4',ex:.11,gloss:.45,rim:'#ffffff',glow:'#bfe4ff'},T900={c:['#fffbd0','#ffd83a','#ff9400'],side:'#c42e18',ex:.13,gloss:.5,rim:'#fff6c0',glow:'#ffd85a',rays:'#fff0a0',crown:1,stars:1},
 Z0={c:['#3a2f4c','#0e0818'],side:'#050309',ex:.12,rim:'#a45cf8',rw:.055},Z1={c:['#ffffff','#e39bff','#8a22f0'],side:'#4a0a9c',ex:.13,rim:'#ffffff',rw:.055,glow:'#c04dff',rays:'#d79bff',crack:1};
export const tier=n=>{if(n=='000')return Z0;n=+n;return n<1?T0:n<100?T1:n<200?T100:n<500?T200:n<900?T500:T900};
const mem=new Map(),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
// спрайт числа: z — кегль в пикселях; прописная высота цифр CAP·z
export const CAP=.735;const spr=(s,k,q,z)=>{const id=s+k+z;let r=mem.get(id);if(r)return r;const m=mk(8,8)[1];m.font=`${z}px Titan`;const w=m.measureText(s).width-z*.02*s.length,W=Math.ceil(w+z*1.1),H=Math.ceil(z*1.9),[c,g]=mk(W,H),X=W/2,Y=z*1.32,lw=z*.13,ex=z*q.ex;g.font=m.font;g.textAlign='center';g.letterSpacing=(-z*.02)+'px';g.lineJoin='round';const tx=(d,fill,st,sw)=>{if(st){g.strokeStyle=st;g.lineWidth=sw;g.strokeText(s,X,Y+d)}if(fill){g.fillStyle=fill;g.fillText(s,X,Y+d)}};
 if(q.glow){g.save();g.filter=`blur(${z*.1}px)`;tx(0,q.glow,q.glow,lw*2);g.restore()}
 const n=Math.max(4,Math.round(ex/2));for(let i=n;i>=0;i--)tx(ex*i/n,O,O,lw);for(let i=n;i>=0;i--)tx(ex*i/n,q.side);
 // лицо рисуется отдельно и обрезается по буквам
 const[f,h]=mk(W,H);h.font=m.font;h.textAlign='center';h.letterSpacing=g.letterSpacing;h.lineJoin='round';const gr=h.createLinearGradient(0,Y-z*CAP,0,Y);q.c.forEach((a,i)=>gr.addColorStop(i/(q.c.length-1),a));h.fillStyle=gr;h.fillText(s,X,Y);h.globalCompositeOperation='source-atop';
 if(q.rim){h.strokeStyle=q.rim;h.lineWidth=z*(q.rw||.05);h.strokeText(s,X,Y)}
 if(q.gloss){h.globalAlpha=q.gloss;h.fillStyle='#fff';h.beginPath();h.moveTo(0,0);h.lineTo(W,0);h.lineTo(W,Y-z*.47);h.quadraticCurveTo(X,Y-z*.34,0,Y-z*.47);h.fill();h.globalAlpha=1}
 if(q.dirt){h.strokeStyle='#5d594c';h.lineWidth=z*.035;h.beginPath();h.moveTo(X+z*.1,Y-z*.8);h.lineTo(X+z*.03,Y-z*.6);h.lineTo(X+z*.12,Y-z*.5);h.lineTo(X+z*.06,Y-z*.36);h.stroke();h.globalAlpha=.5;h.fillStyle='#6a644e';h.beginPath();h.ellipse(X-z*.22,Y-z*.08,z*.2,z*.09,0,0,7);h.fill();h.beginPath();h.ellipse(X+z*.24,Y-z*.6,z*.08,z*.12,0,0,7);h.fill();h.globalAlpha=1}
 if(q.crack){h.strokeStyle='#fff';h.lineWidth=z*.03;const w3=w/3;for(let i=0;i<3;i++){const x=X-w/2+w3*(i+.32);h.beginPath();h.moveTo(x,Y-z*.8);h.lineTo(x+z*.1*(i%2?-1:1),Y-z*.5);h.lineTo(x,Y-z*.36);h.lineTo(x+z*.12*(i%2?-1:1),Y);h.stroke()}}
 g.drawImage(f,0,0);r={c,W,H,X,Y,w,z};mem.set(id,r);return r};
const crown=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(-.38,0);g.lineTo(-.47,-.42);g.lineTo(-.22,-.24);g.lineTo(0,-.56);g.lineTo(.22,-.24);g.lineTo(.47,-.42);g.lineTo(.38,0);g.closePath();g.lineJoin='round';g.strokeStyle=O;g.lineWidth=.16;g.stroke();const q=g.createLinearGradient(0,-.5,0,0);q.addColorStop(0,'#fff0a0');q.addColorStop(1,'#ffb81c');g.fillStyle=q;g.fill();g.beginPath();g.arc(0,-.15,.08,0,7);g.fillStyle='#e8304a';g.fill();g.restore()};
const star=(g,x,y,r)=>{if(r<.01)return;g.beginPath();for(let i=0;i<5;i++){const a=i*PI/2;g[i?'quadraticCurveTo':'moveTo'](...(i?[x,y]:[]),x+Math.sin(a)*r,y-Math.cos(a)*r)}g.fillStyle='#fff';g.fill()};
/* num(g,x,y,h,'991',{t,k,a,wake,rot,sx,mono}) — y: низ цифр, h: высота цифр в текущих единицах; k — появление 0…1, a — прозрачность, wake 0…1 — фиолетовый огонь у 000 */
export const num=(g,x,y,h,s,o={})=>{s=String(s);const q=tier(s),k=o.k??1,t=o.t||0;if(k<=.01||(o.a??1)<=.01)return;const z=h/CAP,px=Math.abs(Math.hypot(g.getTransform().a,g.getTransform().b))*z,Z=px>240?400:px>120?240:px>60?120:60;g.save();g.translate(x,y);g.rotate((o.rot??q.rot??0));g.scale(k*(o.sx||1),k*(2-(o.sx||1)));g.globalAlpha=o.a??1;
 const R=(c,r,al,n=14)=>{g.save();g.globalAlpha*=al;g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*2*PI+t*.35,L=r*(i%2?1:.74)*(1+.05*Math.sin(t*5+i*2)),w=.085;g.beginPath();g.moveTo(0,-h*.5);g.lineTo(Math.cos(a-w)*L*1.25,-h*.5+Math.sin(a-w)*L);g.lineTo(Math.cos(a+w)*L*1.25,-h*.5+Math.sin(a+w)*L);g.fill()}g.restore()};
 const put=(q,id,al=1)=>{const p=spr(s,id,q,Z),e=z/p.z;g.save();g.globalAlpha*=al;g.drawImage(p.c,-p.X*e,-p.Y*e,p.W*e,p.H*e);g.restore();return p.w*e};
 if(q.rays)R(q.rays,h*1.32,.42*(o.ray??1));let w;if(s=='000'){const v=cl(o.wake||0);if(v>.02)R('#d79bff',h*(1.0+.5*v),.55*v);w=put(q,'z');if(v>.02)put(Z1,'w',v)}else w=put(q,'n');
 if(q.crown&&o.crown!==0)crown(g,0,-h*1.1,h*.72);if(q.stars)for(const[a,b,r,f]of[[-.6,1.0,.16,0],[.62,1.05,.2,2],[.56,.1,.12,4]])star(g,a*w,-b*h,r*h*(.6+.4*Math.sin(t*4+f)));g.restore()};
// число над героем: едет за головой (и в поклоне, и лёжа), само остаётся ровным. N12(P(...),'991',{h,up,wake,k,dx,dy})
export const wear=(a,s,o={})=>{const d=a.draw,p=a.pose,af=p.after;let H=null;const inv=(m,p)=>{const D=m.a*m.d-m.b*m.c,x=p.x-m.e,y=p.y-m.f;return[(m.d*x-m.c*y)/D,(-m.b*x+m.a*y)/D]};p.after=(g,q)=>{const m=g.getTransform();H={x:m.a*q.hd[0]+m.c*q.hd[1]+m.e,y:m.b*q.hd[0]+m.d*q.hd[1]+m.f};af&&af(g,q)};
 a.draw=(g,q)=>{H=null;const m0=g.getTransform();d(g,q);if(!H)return;const e=inv(m0,H),t=(p.t||0)+a.x*3.7,h=o.h||1.3;num(g,e[0]+(o.dx||0)+.03*Math.sin(t*1.7),e[1]-1.0-(o.up??.34)-.05*Math.sin(t*2.3)-(o.dy||0),h,s,{rot:o.rot??((tier(s).rot||0)+.025*Math.sin(t*1.9)),...o,t:p.t||0})};return a};
