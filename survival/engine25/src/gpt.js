// CHATGPT — живой логотип (шортс Гоши №7): голова — зелёный значок с белым узлом, крупные глаза, рот; футболка. Рисуется поверх обычной головы (крючок over).
// f.gp={k:'calm|talk|worry|fear|cry', open 0…1, lx,ly взгляд, spin поворот узла, cry 0…1 слёзы}
const I='#2c0865',D=Math.PI/180,G1='#12b184',G2='#0a7d62',GH='#7af0c8';
const KNOT='M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z';
let kp;export const knot=(g,s,c,rot=0)=>{kp??=new Path2D(KNOT);g.save();g.rotate(rot);g.scale(s/12,s/12);g.translate(-12,-12);g.fillStyle=c;g.fill(kp,'evenodd');g.restore()};
const st=(g,w,c=I)=>{g.lineCap=g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()},fl=(g,c,w)=>{g.fillStyle=c;g.fill();if(w)st(g,w)};
const E={calm:{e:.3,lid:.3,b:0,ba:.1},talk:{e:.3,lid:.2,b:.08,ba:.16},worry:{e:.34,lid:.05,b:.12,ba:.55},fear:{e:.39,lid:0,b:.2,ba:.75},cry:{e:.31,lid:.5,b:.06,ba:.95}};
export const gptHead=(g,P,f,lw,t)=>{const q=f.gp||{},e=E[q.k]||E.calm,yw=Math.max(-75,Math.min(75,f.yaw||0))*D,s=Math.sin(yw),c=Math.cos(yw),p=(f.pitch||0)*D,py=Math.sin(p)*-.5,cry=q.cry||0,op=q.open||0,R=1.3;
 g.save();g.translate(0,-.2);const w=lw*1.15;
 // значок с толщиной
 g.beginPath();g.arc(-s*.14,.04,R,0,7);fl(g,G2,w);
 g.beginPath();g.arc(0,0,R,0,7);const G=g.createRadialGradient(-.45,-.6,.1,0,0,R*1.15);G.addColorStop(0,'#3fe0b0');G.addColorStop(.5,G1);G.addColorStop(1,G2);fl(g,G,w);
 g.save();g.beginPath();g.arc(0,0,R-.02,0,7);g.clip();
 g.save();g.translate(s*.2,py*.5);g.scale(Math.max(.82,c),1);knot(g,1.13,'rgba(4,70,54,.55)',(q.spin||0));g.translate(-.02,-.05);knot(g,1.13,'#fff',(q.spin||0));g.restore();
 if(cry){const z=g.createLinearGradient(0,.1,0,1.3);z.addColorStop(0,'rgba(120,200,255,0)');z.addColorStop(1,'rgba(120,200,255,.55)');g.fillStyle=z;g.fillRect(-2,-2,4,4)}
 g.beginPath();g.ellipse(-.62,-.88,.3,.1,-.65,0,7);g.fillStyle='rgba(255,255,255,.7)';g.fill();g.restore();
 // лицо
 g.save();g.translate(s*.72,py+.04);const xs=Math.max(.5,c);g.scale(xs,1);
 const tr=q.tr??(cry?.02*Math.sin(t*41):0);g.translate(tr,0);
 // красный след ладони на щеке
 if(q.red){g.save();g.translate(-.83,.42);g.rotate(.5);g.scale(.62,.62);g.globalAlpha=.88*q.red;g.beginPath();g.roundRect(-.26,-.18,.52,.5,.18);for(const[x,a,l]of[[-.2,-.3,.34],[-.07,-.1,.44],[.07,.1,.44],[.2,.3,.36]]){const m=new DOMMatrix().translate(x,-.16).rotate(a/D),p2=new Path2D();p2.roundRect(-.06,-l,.12,l+.06,.06);const q2=new Path2D();q2.addPath(p2,m);g.fillStyle='#ff4c62';g.fill(q2)}g.fillStyle='#ff4c62';g.fill();g.restore()}
 // рот
 {const y=.52,k=q.k;g.save();g.translate(0,y);if(k=='cry'){const W=.4+.1*op,H=.2+.42*op;const m=()=>{g.beginPath();g.moveTo(-W,.24);g.bezierCurveTo(-W*1.05,-.1,-W*.5,-.2,0,-.2);g.bezierCurveTo(W*.5,-.2,W*1.05,-.1,W,.24);g.bezierCurveTo(W*.7,.24+H*.55,W*.3,.12+H*.6+.03*Math.sin(t*37),0,.12+H*.6);g.bezierCurveTo(-W*.3,.12+H*.6+.03*Math.cos(t*33),-W*.7,.24+H*.55,-W,.24);g.closePath()};m();fl(g,'#3a0a4c',w*1.1);g.save();m();g.clip();g.fillStyle='#fff';g.fillRect(-W,-.24,2*W,.16);g.beginPath();g.ellipse(0,.2+H*.6,W*.62,.2,0,0,7);fl(g,'#ff6f86',w*.5);g.restore();m();st(g,w*1.1)}
  else if(op>.12){const W=.17+.1*(1-op),H=.12+.34*op;g.beginPath();g.ellipse(0,.06,W+.05,H*.6,0,0,7);fl(g,'#3a0a4c',w);g.save();g.clip();g.beginPath();g.ellipse(0,.06+H*.5,W,H*.32,0,0,7);g.fillStyle='#ff6f86';g.fill();g.restore()}
  else{const b=k=='calm'||k=='talk'?.1:-.09;g.beginPath();g.moveTo(-.22,-b*.4);if(k=='fear'||k=='worry')g.bezierCurveTo(-.1,b*1.6+.03*Math.sin(t*30),.08,b*.6-.03*Math.sin(t*30),.22,-b*.4);else g.quadraticCurveTo(0,b*1.6,.22,-b*.4);st(g,.115+w*.6);st(g,.075,'#3a0a4c')}g.restore()}
 // глаза
 for(const k of[-1,1]){const x=k*.42,r=e.e,bl=q.blink??(((t*.7+.3)%2.7)<.1?1:0);g.save();g.translate(x,-.1);
  if(q.k=='cry'){// зажмурен
   g.beginPath();g.ellipse(0,0,r*1.02,r*.85,0,0,7);fl(g,'#eafff6',w);g.beginPath();g.moveTo(-k*r*.72,-.14);g.quadraticCurveTo(k*r*.3,-.06,k*r*.62,.05);g.quadraticCurveTo(k*r*.2,.06,-k*r*.66,.17);st(g,.1)}
  else{g.beginPath();g.ellipse(0,0,r,r*1.18,0,0,7);fl(g,'#fff',w);g.save();g.clip();const L=(q.lx||0)*r*.42,Y=(q.ly||0)*r*.5,pr=r*(q.k=='fear'?.36:.56);g.beginPath();g.ellipse(L,Y+.02,pr,pr*1.15,0,0,7);g.fillStyle='#26086e';g.fill();g.beginPath();g.arc(L-pr*.3,Y-pr*.42,pr*.34,0,7);g.arc(L+pr*.35,Y+pr*.4,pr*.16,0,7);g.fillStyle='#fff';g.fill();
   if(q.wet){g.beginPath();g.ellipse(0,r*1.05,r,r*.42,0,0,7);g.fillStyle='rgba(120,205,255,.85)';g.fill()}
   const ld=bl?1:e.lid;if(ld>0){g.beginPath();g.rect(-1,-r*1.3,2,r*2.45*ld*(bl?1:.75));fl(g,G1,w*.9)}g.restore();g.beginPath();g.ellipse(0,0,r,r*1.18,0,0,7);st(g,w)}
  // бровь
  g.save();g.translate(0,-r*1.18-.13-e.b);g.rotate(-k*-e.ba*.55);g.beginPath();g.moveTo(-.25,.04);g.quadraticCurveTo(0,-.08,.25,.04);st(g,.17+w*.4);st(g,.12,'#0a4a3c');g.restore();g.restore();
  // слёзы: ручей и капли
  if(cry>0){const n=t*2.2;g.save();g.globalAlpha=Math.min(1,cry*1.4);const tw=.1+.05*cry;g.beginPath();g.moveTo(x+k*.12-tw,.05);g.bezierCurveTo(x+k*.2-tw,.4,x+k*.34-tw*1.2,.6,x+k*.3-tw*1.4,1.0+.05*Math.sin(t*19));g.lineTo(x+k*.3+tw*1.4,1.0+.05*Math.cos(t*17));g.bezierCurveTo(x+k*.34+tw*1.2,.6,x+k*.24+tw,.4,x+k*.12+tw,.05);g.closePath();fl(g,'#8fdcff',w*.8);g.save();g.clip();for(let i=0;i<4;i++){const u=(n+i/4)%1;g.beginPath();g.ellipse(x+k*(.14+.17*u),.05+.95*u,.03,.11,0,0,7);g.fillStyle='rgba(255,255,255,.85)';g.fill()}g.restore();g.restore()}}
 g.restore();g.restore()};
// футболка: светлая, как у оригинала; на груди маленький узел
export const gptWear=(g,S,P,lw)=>{S.line([[-20,.99],[0,.9],[20,.99]],.06,'#b8a88c');S.put(-26,.66,g=>{knot(g,.2,'#0a7d62')})};
export const GPT=(B,SK,rig)=>({...B,...SK,wear:gptWear,over:gptHead,fit:'tee',st:'#d8ccb4',bare:1,slv:(g,Q,lw)=>{const n=Math.round((Q.length-1)*.42);g.save();g.lineCap='butt';g.lineJoin='round';g.beginPath();Q.slice(0,n+1).forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.lineWidth=Q[0][2]*2.1;g.strokeStyle='#efe6d2';g.stroke();const a=Q[n-1],b=Q[n],u=Math.atan2(b[1]-a[1],b[0]-a[0]),r=b[2]+.04;g.beginPath();g.moveTo(b[0]-Math.sin(u)*r,b[1]+Math.cos(u)*r);g.lineTo(b[0]+Math.sin(u)*r,b[1]-Math.cos(u)*r);g.lineWidth=lw;g.strokeStyle=I;g.stroke();g.restore()},top:'#efe6d2',top2:'#b8a88c',hi:'#fffaf0',leg:'#5a6078',legh:'#8a92b0',leg2:'#343850',turn:'#8a92b0',shoe:'#fff',toe:1,cp:1,hair:G1,hair2:G2,hairh:GH,blush:0,rig});
