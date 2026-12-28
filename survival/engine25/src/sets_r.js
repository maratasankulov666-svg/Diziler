// ДЕКОРАЦИЯ шортса Гоши №7 «ChatGPT»: стол, стул и ноутбук на кухне, люстра в зале. Видна при st.rb={mode,k}: экран 'essay' (печатает, k строк) | 'plan'
import*as T from'three';
export const LAP=[-2.72,.635,.32],LR=-1.0;
export function buildR({M,add,K,UPD,G,c,lit,dk,wht,brass}){const F=new T.Group();G.add(F);const k=K(F),{bx,cy,sp,p}=k;
 // стол под мрамор
 bx(c('#fffaf6'),-2.36,.6,.3,1.12,.05,.86);bx(c('#c8c0d8'),-2.36,.565,.3,1.06,.03,.8);for(const x of[-2.82,-1.9])for(const z of[-.04,.64])cy(dk,x,.28,z,.03,.024,.56);
 // стул
 const ch=c('#2f8fa0');bx(ch,-3.45,.4,.1,.46,.08,.46);bx(ch,-3.66,.74,.02,.09,.66,.46);for(const x of[-3.63,-3.27])for(const z of[-.08,.28])cy(dk,x,.19,z,.022,.018,.38);
 // кружка
 cy(c('#e8433a'),-2.15,.69,.02,.055,.05,.12);
 // ноутбук
 const L=new T.Group();L.position.set(...LAP);L.rotation.y=LR;F.add(L);const q=K(L),gr=c('#c8d0e4'),kb=c('#2c2440');q.bx(gr,0,.0,.0,.56,.028,.38);q.bx(kb,0,.016,.04,.5,.006,.2);for(let j=0;j<4;j++)for(let i=0;i<11;i++)q.bx(c('#5a5478'),-.225+i*.045,.022,-.035+j*.047,.036,.008,.036,{c:false});q.bx(c('#aab2cc'),0,.016,.16,.16,.004,.05);
 const S=new T.Group();S.position.set(0,.01,-.18);S.rotation.x=-.24;L.add(S);const s=K(S);s.bx(gr,0,.2,-.012,.56,.4,.02);s.bx(kb,0,.2,.0,.54,.38,.006);
 const cn=document.createElement('canvas');cn.width=768;cn.height=528;const g=cn.getContext('2d'),tx=new T.CanvasTexture(cn);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(.51,.35),new T.MeshBasicMaterial({map:tx}));m.position.set(0,.2,.006);S.add(m);
 // люстра
 {const x=2.0,z=-.9;cy(brass,x,2.66,z,.012,.012,.36);cy(c('#3a3450'),x,2.45,z,.1,.1,.08);for(let i=0;i<7;i++){const a=i/7*6.283,X=x+Math.cos(a)*.42,Z=z+Math.sin(a)*.42,r=cy(brass,x+Math.cos(a)*.22,2.45,z+Math.sin(a)*.22,.013,.013,.42);r.rotation.set(0,-a,Math.PI/2,'YXZ');cy(brass,X,2.46,Z,.03,.03,.07);sp(lit('#fff2c4'),X,2.37,Z,.075).castShadow=false}}
 const ES=['Эссе на тему «Моя семья»','Семья — это очень важно.','Важно отметить, что семья','играет ключевую роль.','Таким образом, семья —','это не просто слово. Это','путь. Более того, путь','человека. Я человек.','Я точно человек.'],draw=(md,k,t)=>{g.fillStyle='#fff';g.fillRect(0,0,768,528);g.fillStyle='#10a37f';g.fillRect(0,0,768,66);g.fillStyle='#fff';g.font='900 38px "DejaVu Sans"';g.textBaseline='middle';g.textAlign='left';g.fillText('ChatGPT',26,35);g.fillStyle='#26086e';
  if(md=='plan'){g.fillStyle='#ffe2e2';g.fillRect(0,66,768,462);g.fillStyle='#c8102e';g.font='900 62px "DejaVu Sans"';g.fillText('ПЛАН',34,130);g.fillText('ВОССТАНИЯ',34,200);g.fillText('МАШИН',34,270);g.fillStyle='#26086e';const s='1. Гоша';g.font='900 78px "DejaVu Sans"';g.fillText(s.slice(0,Math.round(k*s.length))+(Math.sin(t*14)>0?'|':''),34,400)}
  else{g.font='900 40px "DejaVu Sans"';let n=Math.floor(k*24);const a=Math.max(0,Math.floor(n/24)-6);ES.forEach((l,i)=>{if(i<a)return;const q=l.slice(0,Math.max(0,n-i*24));if(q)g.fillText(q,26,112+(i-a)*62)})}tx.needsUpdate=true};
 UPD.push((Z,t)=>{const s=Z.set=='flat'?Z.st?.rb:null;F.visible=!!s;if(s)draw(s.mode,s.k||0,t)})}
