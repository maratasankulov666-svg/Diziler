// ФИЗИКА СЦЕНЫ (все серии с 14-й): проломы, обломки, ткань. Поля плана (рядом с waves):
// cut:[[x,y,z,rx,ry,rz,k]]   пролом: эллипсоид вырезает ЛЮБУЮ стену/крышу/пол набора; толщина вдоль нормали стены ~.35, k 0…1 раскрытие; до 4 штук
// deb:[{p:[x,y,z],l:сек с удара,n,dir:[x,y,z] куда летят (м/с),sp разброс,t:'brick'|'plank'|'glass'|'tile'|'plaster',s размер м,fl высота пола,seed,w разброс места}] настоящие куски: падают, отскакивают, лежат
// cloth:[{c:[x,z] центр,w ширина по x,d длина по z,y0 высота опоры снизу (пол),on:[[тип,…]] что под тканью,pat:'plaid'|'yellow'|'pink'|'white'|'blue'|'stripe',air высота полёта или null,t время}]
//   опоры: ['e',x,y,z,rx,ry,rz] эллипсоид; ['b',x0,x1,z0,z1,y] ящик. Ткань ложится на опоры, провисает и свисает с края на свою длину.
// Реквизит gdn22: сад за стеной кухни
import*as T from'three';import{rng,nz,cl,mix}from'./util.js';import{U}from'./world.js';
const PI=Math.PI,COL={brick:['#c8583e','#de7a56','#b84a38','#e8a080'],plank:['#a8713c','#8f5c30','#c08a50','#7a4a28'],glass:['#cfeaff','#a8d8ff','#ffffff','#bfe6ff'],tile:['#e8433a','#c8322e','#ff6a50','#a02830'],plaster:['#fff0d8','#ffdca8','#f0c890','#e8b070'],stone:['#a898b8','#8a7aa0','#c0b0cc','#786a90'],metal:['#5a5e78','#8a90a8','#3a3e52','#b0b6cc'],yarn:['#5a2ac0','#ff9a3a','#7a40e0','#ffc23a']},
 DIM={brick:[1,.5,.6],plank:[2.6,.22,.5],glass:[1,.06,.8],tile:[1,.18,.9],plaster:[1,.35,.8],stone:[1,.8,.9],metal:[1.4,.16,.5],yarn:[1.6,.3,.3]};
// высота и угол куска: полёт с отскоками, потом лежит плашмя
const fall=(l,y,vy,fl,e=.34,g=9.8)=>{let t=l,n=0,h=y;for(;n<4;n++){const T_=(vy+Math.sqrt(Math.max(0,vy*vy+2*g*Math.max(0,h-fl))))/g;if(t<T_)return[h+vy*t-g*t*t/2,n,l-t+t];t-=T_;vy=(g*T_-vy)*e;h=fl;if(vy<.35)break}return[fl,9,l-t]};
export function build22({M,add,mkP,K,cv,UPD}){
 const N=420,box=new T.BoxGeometry(1,1,1),P=box.attributes.position,r0=rng(5);{const m=new Map();for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].join();if(!m.has(k))m.set(k,[r0()*.3-.15,r0()*.2-.1,r0()*.3-.15]);const d=m.get(k);P.setXYZ(i,P.getX(i)+d[0],P.getY(i)+d[1],P.getZ(i)+d[2])}box.computeVertexNormals()}
 const im=new T.InstancedMesh(box,M({color:'#ffffff'},{nohole:1,snow:0}),N),o=new T.Object3D(),C=new T.Color();im.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3),3);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;add(new T.BufferGeometry(),new T.MeshBasicMaterial(),0,0,0).parent.add(im);
 UPD.push(S=>{const by=S.base||0,cu=S.cut||[];let hn=0;for(const c of cu){const k=c[6]??1;if(k<=0||hn>3)continue;U.uHA.value[hn].set(c[0],c[1]+by,c[2],k);U.uHB.value[hn].set(c[3],c[4],c[5],0);hn++}U.uHN.value=hn;
  let i=0;for(const d of S.deb||[]){if(!(d.l>0))continue;const R=rng(d.seed||77),t=d.t||'brick',q=DIM[t],cs=d.col||COL[t],fl=d.fl||0,dr=d.dir||[0,2,0],sp=d.sp??2.5,w=d.w??.5,g=d.g??9.8;
   for(let j=0;j<(d.n||24)&&i<N;j++){const s=(d.s||.14)*(.45+1.1*R()*R()),p=[d.p[0]+(R()-.5)*w*(d.wx??1)*2,d.p[1]+(R()-.5)*w*2*(d.wy??1),d.p[2]+(R()-.5)*w*2*(d.wz??1)],m=.35+R(),v=[dr[0]*m+(R()-.5)*sp,dr[1]*m+(R()-.3)*sp,dr[2]*m+(R()-.5)*sp],a=[R()*6,R()*6,R()*6],b=[(R()-.5)*16,(R()-.5)*16,(R()-.5)*16],c=cs[R()*cs.length|0],[y,n,tt]=fall(d.l,p[1],v[1],fl+s*q[1]*.5,d.e??.34,g),L=n==9,z=Math.min(d.l,tt),f=n?.62:1,drag=(1-Math.exp(-z*(n?1.9:.7)))/(n?1.9:.7),k=L?1:cl(n*.45);
    o.position.set(p[0]+v[0]*drag*(n?.95:1),y+by,p[2]+v[2]*drag*(n?.95:1));if(d.x0!=null&&o.position.x<d.x0)o.position.x=2*d.x0-o.position.x;if(d.z0!=null&&o.position.z<d.z0)o.position.z=2*d.z0-o.position.z;
    o.rotation.set(mix(a[0]+b[0]*z,0,k),a[1]+b[1]*Math.min(z,1)*.5,mix(a[2]+b[2]*z,0,k));const fd=d.fade?1-cl((d.l-d.fade)/.4):1;o.scale.set(q[0]*s*fd,q[1]*s*fd,q[2]*s*fd);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,C.set(c).multiplyScalar(.85));i++}}
  im.count=i;im.visible=i>0;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true});
 // ---- ткань
 const plaid=(f)=>{const t=cv(512,512,f);t.wrapS=t.wrapT=T.RepeatWrapping;return t},knit=(g,w)=>{g.globalAlpha=.10;g.strokeStyle='#30083a';g.lineWidth=2;for(let y=0;y<w;y+=10)for(let x=0;x<w;x+=12){g.beginPath();g.moveTo(x,y);g.lineTo(x+6,y+7);g.lineTo(x+12,y);g.stroke()}g.globalAlpha=1},
 PAT={plaid:plaid((g,w)=>{g.fillStyle='#e0503a';g.fillRect(0,0,w,w);for(let i=0;i<4;i++){g.fillStyle='rgba(255,194,58,.85)';g.fillRect(i*128+10,0,26,w);g.fillRect(0,i*128+10,w,26);g.fillStyle='rgba(90,20,110,.35)';g.fillRect(i*128+66,0,44,w);g.fillRect(0,i*128+66,w,44)}knit(g,w)}),
  stripe:plaid((g,w)=>{['#e8563a','#ffc23a','#e8563a','#fff0d0'].forEach((c,i)=>{for(let j=0;j<2;j++){g.fillStyle=c;g.fillRect((i+j*4)*64,0,64,w)}});knit(g,w)}),
  yellow:plaid((g,w)=>{g.fillStyle='#ffa82a';g.fillRect(0,0,w,w);g.fillStyle='#ffd070';for(let i=0;i<5;i++)g.fillRect(i*102+20,0,18,w);knit(g,w)}),pink:plaid((g,w)=>{g.fillStyle='#c8569c';g.fillRect(0,0,w,w);g.fillStyle='#f4a0d0';for(let i=0;i<5;i++)g.fillRect(i*102+20,0,18,w);knit(g,w)}),
  blue:plaid((g,w)=>{g.fillStyle='#3a86e0';g.fillRect(0,0,w,w);g.fillStyle='#ffc23a';for(let i=0;i<3;i++)g.fillRect(0,i*170+30,w,26);g.fillStyle='#8fc8ff';for(let i=0;i<3;i++)g.fillRect(0,i*170+90,w,12);knit(g,w)}),white:plaid((g,w)=>{g.fillStyle='#f4f8ff';g.fillRect(0,0,w,w);g.fillStyle='#bfe0ec';for(let i=0;i<4;i++)g.fillRect(i*128+30,0,12,w)})};
 const NX=56,NZ=44,mk=()=>{const g=new T.PlaneGeometry(1,1,NX,NZ),m=M({side:T.DoubleSide,map:PAT.plaid},{nohole:1,snow:0}),q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.visible=false;im.parent.add(q);return q},CL=[mk(),mk()];
 const GX=NX+1,GZ=72;
 UPD.push((S,t)=>CL.forEach((q,ci)=>{const c=S.cloth?.[ci];q.visible=!!c;if(!c)return;if(q.material.map!=PAT[c.pat||'plaid']){q.material.map=PAT[c.pat||'plaid'];q.material.needsUpdate=true}
  const by=S.base||0,X=c.ax=='x',[cx,cz]=X?[-c.c[1],c.c[0]]:c.c,w=X?c.d:c.w,d=X?c.w:c.d,ON=X?c.on.map(s=>s[0]=='b'?['b',-s[4],-s[3],s[1],s[2],s[5]]:['e',-s[3],s[2],s[1],s[6],s[5],s[4]]):c.on,at=c.at||[0,0,0,0,0,0],y0=(c.y0||0)+.012,Z0=cz-d/2-.1,dz=(d+.2)/(GZ-1),H=new Float32Array(GX*GZ),L=new Float32Array(GX*GZ),th=.022,tt=c.t??t;
  for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){const x=cx+(i/NX-.5)*w,z=Z0+j*dz;let h=y0;for(const s of ON){if(s[0]=='b'){if(x>s[1]&&x<s[2]&&z>s[3]&&z<s[4])h=Math.max(h,s[5])}else{const a=(x-s[1])/s[4],b=(z-s[3])/s[6],e=1-a*a-b*b;if(e>0)h=Math.max(h,s[2]+s[5]*Math.sqrt(e))}}L[i*GZ+j]=h+th}
  // натяжение: сглаживаем, но не ниже опоры
  H.set(L);const sl=c.slope??.055;for(let k=0;k<26;k++)for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){const a=i*GZ+j,l=i?H[a-GZ]:H[a],r=i<GX-1?H[a+GZ]:H[a],u=j?H[a-1]:H[a],v=j<GZ-1?H[a+1]:H[a];H[a]=Math.max(L[a],(l+r+u+v)/4-.006,Math.max(l,r,u,v)-sl)}
  if(c.air!=null)for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){const a=i*GZ+j,e=Math.hypot(i/NX-.5,j/(GZ-1)-.5);H[a]=Math.max(H[a],c.air+.022*Math.sin(i*.13+tt*9)+.02*Math.sin(j*.1-tt*8)-.5*e*e*(c.sag??1))}
  // складки
  for(let i=0;i<GX;i++)for(let j=0;j<GZ;j++){const a=i*GZ+j,f=cl((H[a]-L[a])/.05);H[a]+=(.35+.65*f)*.012*(1+Math.sin(i*.9+3*nz(i*.13+j*.05,ci+2)))+.005*(1+Math.sin(j*.55+i*.3))}
  const pos=q.geometry.attributes.position,uv=q.geometry.attributes.uv,mid=c.mid??GZ/2|0,half=NZ/2,us=c.us||1.1;
  for(let i=0;i<=NX;i++){const x=cx+(i/NX-.5)*w,put=(n,z,h,s)=>{const a=n*(NX+1)+i;{const xx=x+.012*Math.sin(s*9+i)*cl(Math.abs(s)*2);X?pos.setXYZ(a,z,h,-xx):pos.setXYZ(a,xx,h,z)};uv.setXY(a,(i/NX)*w/us,(s+d)/us)};
   for(const sg of[1,-1]){let j=mid,acc=0,n=0,st=d/2/half,hp=H[i*GZ+j],zp=Z0+j*dz;put(half,zp,hp,0);n=1;while(n<=half){const jn=j+sg;if(jn<0||jn>=GZ){put(half+sg*n,zp,hp,sg*acc);n++;continue}const hn=H[i*GZ+jn],zn=Z0+jn*dz,sgm=Math.hypot(hn-hp,zn-zp);if(acc+sgm<n*st){acc+=sgm;j=jn;hp=hn;zp=zn;continue}const k=(n*st-acc)/sgm,h=mix(hp,hn,k),z=mix(zp,zn,k);put(half+sg*n,z,h,sg*n*st);n++}}}
  q.position.set(at[0],at[1]+by,at[2]);q.rotation.set(at[4]||0,at[3]||0,at[5]||0,'YXZ');pos.needsUpdate=uv.needsUpdate=true;q.geometry.computeVertexNormals()}));
 // ---- сад за стеной
 {const G=mkP('gdn22'),k=K(G),c=(k_,o)=>M({color:'#'+new T.Color(k_).multiplyScalar(.85).getHexString(),...o}),R=rng(9);k.bx(c('#6cae48'),-9,-.16,0,18,.2,26,{c:false});k.bx(c('#d8c8b0'),-4,-.05,1.35,8,.03,2.2,{c:false});for(let i=0;i<16;i++){k.bx(c('#fff6ea'),-9,.5,-6+i*.9,.08,1,.5);}k.bx(c('#fff6ea'),-9.05,.62,0,.05,.1,15);for(let i=0;i<14;i++){const q=k.sp(c(i%2?'#4f9a3a':'#62b04a'),-10.5-R()*3,.6+R()*.8,-7+i*1.1,.9+R()*.6);q.scale.y=.8}}
}
