import * as T from 'three';import*as X from'./tex.js';import{rng,mix,fbm,cl,ss,vn}from'./util.js';import{buildRoom}from'./room.js';import{buildSets}from'./sets.js';export const yard=new T.Group(),flora=new T.Group();
export const scene=new T.Scene();
export const U={snow:{value:0},wet:{value:0},time:{value:0},
 // тени героев: плоская фигура между точкой и солнцем (карта теней мира при этом постоянная)
 aN:{value:0},aL:{value:new T.Vector3(0,1,0)},aC:{value:[0,1,2,3].map(()=>new T.Vector4())},aW:{value:new T.Vector2(1,1)},a0:{value:null},a1:{value:null},a2:{value:null},a3:{value:null}};
const ASH=`uniform int aN;uniform vec3 aL;uniform vec4 aC[4];uniform vec2 aW;uniform sampler2D a0,a1,a2,a3;
vec2 aUV(int i,vec3 n){vec4 c=aC[i];float s=dot(c.xyz-vWP,n)/dot(aL,n);vec3 q=vWP+aL*s-c.xyz;return s<.03?vec2(-1.):vec2(dot(q,vec3(n.z,0.,-n.x))/(aW.x*c.w)+.5,q.y/(aW.y*c.w)+.5);}
float aS(sampler2D t,vec2 u){return any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?1.:1.-smoothstep(.15,.85,textureLod(t,u,.7).a);}
float aSh(){if(aN==0)return 1.;vec3 n=normalize(vec3(aL.x,0.,aL.z));float k=aS(a0,aUV(0,n));if(aN>1)k*=aS(a1,aUV(1,n));if(aN>2)k*=aS(a2,aUV(2,n));if(aN>3)k*=aS(a3,aUV(3,n));return k;}`;
const LFB=T.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap','aSh()*getShadow( directionalShadowMap');if(!LFB.includes('aSh()'))throw Error('three: другой код теней');
// снег ложится на всё, что смотрит вверх; дождь темнит
function M(p,o={}){const m=new T.MeshLambertMaterial({color:'#fff',...p});if(m.bumpMap)m.bumpScale=p.bumpScale??3;
 m.onBeforeCompile=s=>{s.uniforms.uS=U.snow;s.uniforms.uW=U.wet;s.uniforms.uT=U.time;for(const k of['aN','aL','aC','aW','a0','a1','a2','a3'])s.uniforms[k]=U[k];
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWN;varying vec3 vWP;uniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
   mat4 wIM=modelMatrix;\n#ifdef USE_INSTANCING\n wIM=modelMatrix*instanceMatrix;\n#endif
   vWN=normalize(mat3(wIM)*normal);vWP=(wIM*vec4(position,1.)).xyz;${o.sway?`transformed.xz+=vec2(sin(uT*1.7+vWP.x*.8),cos(uT*1.3+vWP.z*.9))*${o.sway}*max(position.y,0.);`:''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWN;varying vec3 vWP;uniform float uS,uW;\n'+ASH).replace('#include <lights_fragment_begin>',LFB).replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=mix(1.,.72,uW*${o.dry?'0.':'1.'});
   float up=${o.up?'1.':'smoothstep(.25,.65,normalize(vWN).y)'};float sn=uS*up*${Number(o.snow??1).toFixed(3)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,1.),clamp(sn*.96,0.,1.));`)};
 m.customProgramCacheKey=()=>JSON.stringify(o);return m}
const add=(g,m,x=0,y=0,z=0,o={})=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);if(o.r)q.rotation.set(...o.r);q.castShadow=o.c??true;q.receiveShadow=true;(o.p||scene).add(q);return q};
const rep=(t,x,y)=>Object.fromEntries(Object.entries(t).map(([k,v])=>{const c=v.clone();c.repeat.set(x,y);c.needsUpdate=true;return[k,c]}));
export const FIRE=[2.1,0,1.7];
export const hgt=(x,z)=>{const r=Math.hypot(x,z+2),a=Math.atan2(z,x);const k=ss(15,75,r);let h=k*k*(2+11*fbm(x*.02+4,z*.02+9,4))-(z>14?ss(14,60,z)*13:0);h+=ss(10,20,r)*(fbm(x*.12,z*.12,3)-.45)*1.1;return h};
export const sun=new T.DirectionalLight('#fff',3),hemi=new T.HemisphereLight('#fff','#888',1),fire=new T.PointLight('#ff9a3c',0,14,1.6),fill=new T.DirectionalLight('#fff0dc',0);
export const dress=new T.Group();export let holeP;
export let glass;const DOOR=[],KNOB=[];export const setDoor=k=>{DOOR.forEach((d,i)=>d.visible=i==k);if(KNOB[0])KNOB[0].visible=k<2;if(holeP)holeP.position.z=k>4?1.1:1.98};
export const TY=90;export let town;
// улица города: стоит на высоте TY, видна только в планах с town:1. Улица вдоль z, дома по бокам, в конце площадь с часами
function buildTown(R){const G=town=new T.Group();G.position.y=TY;G.visible=false;scene.add(G);const p={p:G};
 add(new T.PlaneGeometry(240,240),M({...rep(X.grass(),40,40),color:'#c8d8b0'}),0,-.03,0,{...p,r:[-Math.PI/2,0,0],c:false});
 add(new T.PlaneGeometry(6.4,70),M({...rep(X.pebbles(),2.4,26),bumpScale:5,color:'#cfc6d2'}),0,0,-18,{...p,r:[-Math.PI/2,0,0],c:false});
 const st=X.stones(3),slab=M({...rep(st,18,.6),bumpScale:3});for(const s of[-1,1])add(new T.BoxGeometry(1.3,.16,70),M({...rep(st,.7,30),bumpScale:3}),s*3.75,.05,-18,p);
 const dk=M({...X.wood(14,[[104,64,40],[92,56,36],[118,74,46]],6,true)}),tr=M({color:'#f2e6cf'}),roofT=X.shingles(),teal=X.wood(15,[[40,128,132],[34,116,122],[48,138,140]],5,true);
 const lit=new T.MeshBasicMaterial({color:'#ffd27a'});TWIN.push(lit);
 const house=(x,z,rot,w,h,d,wall,roof,door)=>{const H=new T.Group();H.position.set(x,0,z);H.rotation.y=rot;G.add(H);const q={p:H},wm=M({color:wall}),rm=M({...rep(roofT,w/2,1.6),color:roof,bumpScale:5}),dm=M({color:door}),zf=d/2;
  add(new T.BoxGeometry(w,h,d),wm,0,h/2,0,q);add(new T.BoxGeometry(w+.12,.5,d+.12),M({...rep(st,w/3,.25),bumpScale:4}),0,.25,0,q);
  for(const X0 of[-w/2,w/2])add(new T.BoxGeometry(.16,h,.16),dk,X0,h/2,zf,q);for(const y of[h*.5,h-.08])add(new T.BoxGeometry(w+.1,.16,.14),dk,0,y,zf+.02,q);
  const g=new T.Shape();g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(0,w*.52);add(new T.ExtrudeGeometry(g,{depth:d,bevelEnabled:false}),wm,0,h,-d/2,q);
  for(const s of[-1,1]){const a=Math.atan2(w*.52,w/2),L=Math.hypot(w*.52,w/2)+.45,m=add(new T.BoxGeometry(L,.14,d+.7),rm,s*(w/4+.1),h+w*.26-.04,0,q);m.rotation.z=-s*a}
  for(const s of[-1,1]){const a=Math.atan2(w*.52,w/2),L=Math.hypot(w*.52,w/2)+.2,m=add(new T.BoxGeometry(L,.14,.12),dk,s*(w/4),h+w*.26-.1,zf+.06,q);m.rotation.z=-s*a}
  add(new T.BoxGeometry(.95,2.0,.1),dm,-w*.22,1.05,zf+.03,q);add(new T.BoxGeometry(1.2,2.2,.07),tr,-w*.22,1.1,zf+.01,q);add(new T.SphereGeometry(.05,8,6),M({color:'#f0c04a'}),-w*.22+.33,1.05,zf+.12,q);add(new T.BoxGeometry(1.3,.16,.5),dk,-w*.22,.08,zf+.25,q);
  const win=(X0,Y,k=1)=>{add(new T.PlaneGeometry(.9*k,1*k),lit,X0,Y,zf+.05,{...q,c:false});for(const[a,b,c,e]of[[0,.53,1.1,.1],[0,-.53,1.2,.12],[-.5,0,.1,1.1],[.5,0,.1,1.1],[0,0,.05,1],[0,.05,.9,.05]])add(new T.BoxGeometry(c*k,e*k,.1),tr,X0+a*k,Y+b*k,zf+.09,q);for(const s of[-1,1])add(new T.BoxGeometry(.42*k,1.06*k,.06),M({map:teal.map}),X0+s*.78*k,Y,zf+.07,q)};
  win(w*.22,1.35);if(h>4){win(-w*.22,3.45,.9);win(w*.22,3.45,.9)}return H};
 const C=[['#f3d9a4','#d4614a','#3b7a8c'],['#e9b5a0','#8a5a7c','#5d8a4a'],['#bcd6cf','#c8553c','#a8452e'],['#f0e4cf','#5b7ca8','#c9882c'],['#e6c3d4','#b8503a','#4a6da0'],['#d9e0b0','#a34a3c','#7a4a8c']];
 for(let i=0;i<7;i++)for(const s of[-1,1]){const c=C[(i*2+(s>0?3:0))%6],w=4.2+(i*7%3)*.4,h=[4.6,3.1,4.8,4.4,3.2][(i+(s>0?2:0))%5];house(s*(4.4+2.4),2-i*5.3,-s*Math.PI/2,w,h,4.6,...c)}
 // ратуша с часами в конце улицы
 {const z=-41;house(0,z,0,9,5.2,5,'#efe3cc','#5b7ca8','#7a3b2a');add(new T.BoxGeometry(2.6,11,2.6),M({color:'#e8d9bd'}),0,5.5,z+1.6,p);add(new T.ConeGeometry(2.3,3.2,4),M({...rep(roofT,3,1.4),color:'#5b7ca8'}),0,12.5,z+1.6,{...p,r:[0,Math.PI/4,0]});const f=add(new T.CylinderGeometry(.95,.95,.1,30),lit,0,9.2,z+2.95,{...p,r:[Math.PI/2,0,0],c:false});add(new T.TorusGeometry(.98,.09,8,30),dk,0,9.2,z+3,p);add(new T.BoxGeometry(.09,.7,.06),dk,0,9.5,z+3.04,p);add(new T.BoxGeometry(.5,.09,.06),dk,-.22,9.2,z+3.04,p)}
 for(let i=0;i<6;i++)for(const s of[-1,1]){const x=s*3.35,z=-.6-i*7.5;add(new T.CylinderGeometry(.05,.08,3.1,8),M({color:'#3a3550'}),x,1.55,z,p);add(new T.BoxGeometry(.3,.4,.3),lit,x,3.25,z,{...p,c:false});add(new T.ConeGeometry(.3,.25,4),M({color:'#3a3550'}),x,3.57,z,{...p,r:[0,.78,0]})}
 // бочки, лавка, перевёрнутый столик
 for(const[x,z]of[[-3.5,-3.2],[3.6,-9],[-3.6,-16]]){add(new T.CylinderGeometry(.3,.27,.8,14),dk,x,.5,z,p)}}
export const TWIN=[];
export function build(){
 const R=rng(77);
 sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=2.2;scene.add(sun,sun.target,hemi,fire);fire.position.set(FIRE[0],.6,FIRE[2]);
 // земля
 {const N=170,g=new T.PlaneGeometry(2,2,N,N),p=g.attributes.position,uv=g.attributes.uv,c=[];for(let i=0;i<p.count;i++){let u=p.getX(i),v=p.getY(i);const f=q=>Math.sign(q)*(Math.abs(q)*14+Math.pow(Math.abs(q),3)*116);const x=f(u),z=f(v);p.setXYZ(i,x,hgt(x,z),z);uv.setXY(i,x/5,z/5);const n=fbm(x*.06,z*.06,3),k=.72+n*.55;c.push(k*(1+.16*vn(x*.2,z*.2)),k,k*.82)}g.index.array.forEach((_,i,a)=>{if(i%3==0){const t=a[i+1];a[i+1]=a[i+2];a[i+2]=t}});g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();add(g,M({...X.grass(),vertexColors:true}),0,0,0,{c:false})}
 // двор из гальки: неровный край
 {const s=new T.Shape(),n=90;for(let i=0;i<n;i++){const a=i/n*6.283,r=1+.12*Math.sin(a*3+1)+.09*Math.sin(a*7)+.04*Math.sin(a*17),x=1.1+Math.cos(a)*r*5,y=-1.9+Math.sin(a)*r*2.7;i?s.lineTo(x,y):s.moveTo(x,y)}const g=new T.ShapeGeometry(s,4);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.6,p.getY(i)/2.6);const m=M({...X.pebbles(),bumpScale:5});m.polygonOffset=true;m.polygonOffsetFactor=-2;add(g,m,0,.025,0,{r:[-Math.PI/2,0,0],c:false,p:yard});
  const pg=new T.SphereGeometry(1,9,7),im=new T.InstancedMesh(pg,M({color:'#d8c3a0'}),420),o=new T.Object3D(),cc=new T.Color();for(let i=0;i<420;i++){const a=R()*6.283,r=i<230?.94+R()*.12:Math.sqrt(R());o.position.set(1.1+Math.cos(a)*r*5.1,.03,1.9+Math.sin(a)*r*2.8);const k=.03+R()*R()*.08;o.scale.set(k*1.3,k*.7,k);o.rotation.y=R()*6;o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,cc.setHSL(.09,.25+R()*.15,.5+R()*.3))}im.castShadow=im.receiveShadow=true;yard.add(im)}
 // горы: гребни со снегом и скалой
 {const nA=300,nR=34,pos=[],col=[],idx=[];for(let j=0;j<=nR;j++)for(let i=0;i<=nA;i++){const a=i/nA*6.283,r=105+j*4.2,e=j/nR;let x=Math.cos(a)*r,z=Math.sin(a)*r-10;let rd=0,am=1,f=.021;for(let o=0;o<4;o++){rd+=am*(1-Math.abs(2*vn(x*f+o*9+40,z*f+o*5+40)-1));am*=.48;f*=2.1}const env=Math.sin(Math.min(1,e*1.25)*1.57)*(.62+.5*vn(Math.cos(a)*3+5,Math.sin(a)*3+5));const h=5+env*rd*30-(z>40?25:0);pos.push(x,h,z);const s=ss(30,43,h+(fbm(x*.16,z*.16,3)-.45)*34);const q=.82+.3*vn(x*.4,z*.2);const rock=mix(.22,.36,vn(x*.07,h*.2));const gr=1-ss(9,19,h+(vn(x*.2,z*.2)-.5)*9);col.push(mix(mix(rock,.2,gr),.60,s)*q,mix(mix(rock*.98,.36,gr),.645,s)*q,mix(mix(rock*1.18,.13,gr),.76,s)*q)}
  for(let j=0;j<nR;j++)for(let i=0;i<nA;i++){const a=j*(nA+1)+i,b=a+nA+1;idx.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=M({vertexColors:true,side:T.DoubleSide});add(g,m,0,0,0,{c:false}).receiveShadow=false}
 // ели: юбки с зубцами
 {const parts=[],cs=[];const L=6,seg=22;for(let l=0;l<L;l++){const y0=.55+l*.62,r=1.25*(1-l/(L+.6)),top=y0+1.05;for(let i=0;i<seg;i++){const a=i/seg*6.283,b=(i+1)/seg*6.283,m=(a+b)/2;const ro=r*(i%2?1:.92);const A=[Math.cos(a)*r*.8,y0+.1,Math.sin(a)*r*.8],B=[Math.cos(b)*r*.8,y0+.1,Math.sin(b)*r*.8],C=[Math.cos(m)*ro*1.08,y0-.13,Math.sin(m)*ro*1.08],D=[0,top,0];parts.push(...D,...B,...A,...A,...B,...C);const k=.75+.25*l/L;for(const q of[.5,.95,.95,.95,.95,1.35])cs.push(q*k,q*k,q*k)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(parts,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();
  const tr=new T.CylinderGeometry(.13,.18,.8,7);const P=[];for(let i=0;i<5200&&P.length<1500;i++){const a=R()*6.283,r=16+Math.pow(R(),.75)*88,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>5&&Math.abs(x-3)<9+z*.12&&z<60)continue;if(vn(x*.06+3,z*.06)<.36)continue;if(z<0&&r<62&&Math.abs(x-(-z*.42))<4-z*.2)continue;if(x>-9&&x<8&&z>-10&&z<8)continue;P.push([x,z])}
  for(const near of[1,0]){const Q=P.filter(p=>(Math.hypot(...p)<27)==!!near);const im=new T.InstancedMesh(g,M({color:'#3c7f3a',vertexColors:true,side:T.DoubleSide},{sway:near?'.012':0}),Q.length),it=new T.InstancedMesh(tr,M({color:'#6b4a30'}),Q.length),o=new T.Object3D(),c=new T.Color();Q.forEach(([x,z],i)=>{const s=(near?1.0:.95)+R()*.7;o.position.set(x,hgt(x,z)-.1,z);o.rotation.set(0,R()*6,0);o.scale.set(s*(.85+R()*.25),s*(1+R()*.35),s*(.85+R()*.25));o.updateMatrix();im.setMatrixAt(i,o.matrix);it.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHSL(.29+R()*.07,.38+R()*.14,.30+R()*.12))});im.castShadow=im.receiveShadow=!!near;im.frustumCulled=it.frustumCulled=false;scene.add(im,it)}}
 const nF=scene.children.length;
 // лиственные: кроны из карточек
 {const tx=X.leaves(),q=new T.PlaneGeometry(1,1),bark=M({...X.barkTex()});const tree=(x,z,s,hue)=>{const h=hgt(x,z);add(new T.CylinderGeometry(.13*s,.24*s,2.2*s,9),bark,x,h+1.05*s,z);for(const a of[.7,2.8,4.6])add(new T.CylinderGeometry(.05*s,.1*s,1.3*s,7),bark,x+Math.cos(a)*.4*s,h+2.2*s,z+Math.sin(a)*.4*s,{r:[Math.sin(a)*.7,0,-Math.cos(a)*.7]});
   const B=[[0,3.2,0,1.25],[1,2.75,.3,.85],[-1,2.8,.1,.9],[.2,2.7,.9,.85],[-.2,2.9,-.9,.9],[.3,4,.1,.8]],n=460,im=new T.InstancedMesh(q,M({map:tx,alphaTest:.45,side:T.DoubleSide},{sway:'.03'}),n),o=new T.Object3D(),c=new T.Color(),v=new T.Vector3();const nn=[];for(let i=0;i<n;i++){const b=B[i%B.length];v.randomDirection&&v.set(R()*2-1,R()*2-1,R()*2-1).normalize();const r=b[3]*(.72+R()*.32);o.position.set(x+(b[0]+v.x*r)*s,h+(b[1]+v.y*r*.85)*s,z+(b[2]+v.z*r)*s);o.lookAt(o.position.x+v.x+(R()-.5)*.9,o.position.y+v.y+(R()-.5)*.9,o.position.z+v.z+(R()-.5)*.9);o.rotateZ(R()*6);const k=(.62+R()*.35)*s;o.scale.set(k,k,k);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHSL(hue+(R()-.5)*.03,.5,.62+v.y*.16+(R()-.5)*.1))}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)};
  tree(-9.4,-1.5,1.35,.2);tree(5.8,-6.2,1.5,.21);tree(9.6,-1.4,1.15,.17);tree(-1.2,-10.5,1.6,.2);tree(12,-8,1.5,.22);
  // кусты
  for(const[x,z,s]of[[-7.9,-.6,.6],[3.2,-4.5,.7],[4.6,-4.9,.55],[7.4,-3.7,.65],[-8.4,1.4,.5],[8.6,.9,.55],[0,-5.4,.6]]){const n=110,im=new T.InstancedMesh(q,M({map:tx,alphaTest:.45,side:T.DoubleSide},{sway:'.02'}),n),o=new T.Object3D(),c=new T.Color(),v=new T.Vector3();for(let i=0;i<n;i++){v.set(R()*2-1,R()*1.2-.1,R()*2-1).normalize();o.position.set(x+v.x*s*1.15,hgt(x,z)+.1+v.y*s,z+v.z*s);o.lookAt(o.position.x+v.x+(R()-.5)*.8,o.position.y+v.y+.4,o.position.z+v.z);o.rotateZ(R()*6);const k=s*(.6+R()*.3);o.scale.set(k,k,k);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHSL(.24+R()*.03,.42,.5+v.y*.2))}im.castShadow=im.receiveShadow=true;scene.add(im)}}
 // трава и цветы
 {const b=[],c=[];for(let k=0;k<5;k++){const a=k*1.26,x=Math.cos(a)*.05,z=Math.sin(a)*.05,w=.016,lx=Math.cos(a)*.07,lz=Math.sin(a)*.07,h=.075+.03*(k%3);b.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+lx,h,z+lz);c.push(.5,.5,.5,.5,.5,.5,1.25,1.25,1.1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.map((_,i)=>i%3==1?1:0),3));
  const n=9000,im=new T.InstancedMesh(g,M({vertexColors:true,side:T.DoubleSide},{sway:'.25'}),n),o=new T.Object3D(),cc=new T.Color();let i=0;while(i<n){const x=(R()-.5)*26,z=-9+R()*20,e=((x-1.1)/5.2)**2+((z-1.9)/2.9)**2;if(e<1.02)continue;if(x>-7.7&&x<-.8&&z>-6.4&&z<.4)continue;if(vn(x*.7,z*.7)<.32)continue;const s=.7+R()*.9;o.position.set(x,hgt(x,z)-.01,z);o.rotation.y=R()*6;o.scale.set(s,s,s);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i++,cc.setHSL(.23+R()*.05,.52,.32+R()*.13))}im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
  const f=new T.InstancedMesh(new T.SphereGeometry(.035,7,5),M({},{sway:0}),420),st=[];const cs=['#fff6e8','#ffd23c','#f28bb0','#b58be8'];for(let k=0;k<420;k++){let x,z,e;do{x=(R()-.5)*22;z=-7+R()*16;e=((x-1.1)/5.2)**2+((z-1.9)/2.9)**2}while(e<1.1||(x>-7.7&&x<-.8&&z>-6.4&&z<.4)||vn(x*.5+8,z*.5)<.55);o.position.set(x,hgt(x,z)+.08+R()*.05,z);o.scale.setScalar(.7+R()*.7);o.updateMatrix();f.setMatrixAt(k,o.matrix);f.setColorAt(k,cc.set(cs[vn(x*.6,z*.6)*4|0]))}scene.add(f)}
 for(const m of scene.children.slice(nF))flora.add(m);scene.add(flora);const nY=scene.children.length;cabin(R);props(R);{const q=scene.children.slice(nY);scene.add(yard);for(const m of q)if(m!=dress)yard.add(m);yard.add(dress)}sky();buildTown(R);fill.position.set(-1.5,2.2,4);scene.add(fill);buildRoom({scene,M,add,rep});buildSets({scene,M,add,rep})}
function cabin(R){const G=new T.Group();G.position.set(-4.2,0,-4);scene.add(G);const p={p:G};const W=6,D=4.4,H=2.75,lg=X.wood(21,[[226,166,100],[212,150,88],[236,180,114]],5,true),end=M({map:X.logEnd()});const logM=M({...rep(lg,2,1),bumpScale:2});
 const st=X.stones(3),sM=(x,y)=>M({...rep(st,x,y),bumpScale:4});
 add(new T.BoxGeometry(W+.3,.45,D+.3),sM(3,.22),0,.2,0,p);
 const r=.165;for(let i=0;i<8;i++){const y=.55+r+i*r*1.92;for(const s of[-1,1]){for(const[x,w]of s>0?[[-1.9,2.6],[1.2,1.0],[2.9,.5]]:[[0,W+.5]]){/* фасад: проём двери и окна */}
   const seg=s>0&&i<7?(i>=2&&i<6?[[-W/2-.25,-2.35],[-1.15,.45],[1.45,W/2+.25]]:[[-W/2-.25,.45],[1.45,W/2+.25]]):[[-W/2-.25,W/2+.25]];for(const[a,b]of seg){const g=new T.CylinderGeometry(r,r,b-a,14);const q=add(g,[logM,end,end],(a+b)/2,y,s*D/2,{...p,r:[0,0,Math.PI/2]})}
   add(new T.CylinderGeometry(r,r,i>6?D-.4:D+.5,14),[logM,end,end],s*W/2,y+r*.9,0,{...p,r:[Math.PI/2,0,0]})}}
 const tr=M({...rep(X.wood(8,[[238,214,170],[226,200,154]],2),1,1),bumpScale:1}),dk=M({...X.wood(14,[[120,74,42],[104,62,36],[136,86,50]],6,true)}),teal=M({...X.wood(15,[[40,128,132],[34,116,122],[48,138,140]],5,true)}),red=M({...X.wood(16,[[186,58,40],[170,50,36],[198,68,46]],5,true)});
 // интерьер за стеклом
 glass=new T.MeshBasicMaterial({color:'#ffcf7a'});const zf=D/2;add(new T.PlaneGeometry(1.2,1.3),glass,-1.75,1.85,zf-.05,{...p,c:false});
 for(const[x,y,w,h]of[[-2.38,1.85,.12,1.42],[-1.12,1.85,.12,1.42],[-1.75,2.52,1.4,.13],[-1.75,1.2,1.5,.12],[-1.75,1.85,.06,1.3],[-1.75,1.9,1.2,.06]])add(new T.BoxGeometry(w,h,.16),tr,x,y,zf+.1,p);
 for(const x of[-2.82,-.68]){add(new T.BoxGeometry(.72,1.36,.07),teal,x,1.85,zf+.2,p);for(const y of[1.4,2.3])add(new T.BoxGeometry(.66,.1,.05),teal,x,y,zf+.25,p)}
 add(new T.BoxGeometry(1.3,.24,.3),dk,-1.75,1.02,zf+.3,p);
 {const im=new T.InstancedMesh(new T.IcosahedronGeometry(.05,1),M({}),190),o=new T.Object3D(),c=new T.Color();for(let i=0;i<190;i++){o.position.set(-1.75+(R()-.5)*1.3,1.16+R()*.2,zf+.3+(R()-.5)*.3);o.scale.setScalar(.6+R()*.7);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(i%3?(i%2?'#e8483a':'#ff7a4a'):'#5c9a35'))}im.castShadow=true;G.add(im)}
 {const dw=.46,dh=1.025,bite=(sh,x0,y0,x1,y1,n)=>{for(let i=0;i<n;i++){const a=[mix(x0,x1,i/n),mix(y0,y1,i/n)],b=[mix(x0,x1,(i+1)/n),mix(y0,y1,(i+1)/n)],dx=b[0]-a[0],dy=b[1]-a[1];sh.quadraticCurveTo(a[0]+dx*.1+dy*.75,a[1]+dy*.1-dx*.75,(a[0]+b[0])/2+dy*.5,(a[1]+b[1])/2-dx*.5);sh.quadraticCurveTo(b[0]-dx*.1+dy*.75,b[1]-dy*.1-dx*.75,b[0],b[1])}};
  const V=[s=>{s.moveTo(-dw,-dh);s.lineTo(dw,-dh);s.lineTo(dw,dh);s.lineTo(-dw,dh)},s=>{s.moveTo(-dw,-dh);s.lineTo(-.05,-dh);bite(s,-.05,-dh,dw,-.25,3);s.lineTo(dw,dh);s.lineTo(-dw,dh)},s=>{s.moveTo(-dw,-.55);bite(s,-dw,-.55,dw,.2,4);s.lineTo(dw,dh);s.lineTo(-dw,dh)},s=>{s.moveTo(-dw,.55);bite(s,-dw,.55,.1,dh,3);s.lineTo(-dw,dh)}];
  V.forEach((f,i)=>{const sh=new T.Shape();f(sh);const g=new T.ExtrudeGeometry(sh,{depth:.09,bevelEnabled:false});const q=add(g,red,.95,1.5,zf-.02,p);q.visible=!i;DOOR.push(q)});holeP=add(new T.PlaneGeometry(1.6,2.6),new T.MeshBasicMaterial({color:'#2b1326'}),.95,1.55,zf-.22,{...p,c:false})}for(const[x,y,w,h]of[[.42,1.55,.13,2.25],[1.48,1.55,.13,2.25],[.95,2.62,1.2,.14]])add(new T.BoxGeometry(w,h,.2),tr,x,y,zf+.08,p);KNOB[0]=add(new T.SphereGeometry(.05,10,8),M({color:'#f0c04a'}),1.24,1.62,zf+.13,p);
 // крыльцо
 add(new T.BoxGeometry(W+.2,.14,1.7),M({...rep(X.wood(18,[[190,136,84],[174,122,74]],7),2,1)}),0,.36,zf+.95,p);for(let i=0;i<2;i++)add(new T.BoxGeometry(1.5,.13,.36),dk,.95,.08+i*.13,zf+2.1-i*.22,p);
 for(const x of[-2.9,-.25,2.9]){add(new T.CylinderGeometry(.085,.1,2.35,10),dk,x,1.55,zf+1.62,p);}add(new T.CylinderGeometry(.1,.1,W+.5,10),dk,0,2.72,zf+1.62,{...p,r:[0,0,Math.PI/2]});
 for(const[a,b]of[[-2.9,-.25]]){for(const y of[.72,1.12])add(new T.BoxGeometry(b-a,.07,.07),dk,(a+b)/2,y,zf+1.62,p);for(let x=a+.3;x<b;x+=.3)add(new T.BoxGeometry(.05,.45,.05),dk,x,.92,zf+1.62,p)}
 // крыша: конёк вдоль x
 const sh=X.shingles(),A=.66,Lr=3.5,ridge=2.85+Math.tan(A)*(D/2)*1.02;for(const s of[-1,1]){const L=s>0?4.55:Lr,t=rep(sh,3.2,L/2.2);const g=new T.BoxGeometry(W+1.1,.13,L);const q=add(g,M({...t,bumpScale:5}),0,0,0,p);const a=s>0?.56:A;q.rotation.x=s*a;q.position.set(0,ridge-Math.sin(a)*L/2,s*Math.cos(a)*L/2)}
 for(const s of[-1,1]){const g=new T.Shape();g.moveTo(-D/2-.1,0);g.lineTo(D/2+.1,0);g.lineTo(0,ridge-3.0);const q=add(new T.ExtrudeGeometry(g,{depth:.12,bevelEnabled:false}),M({...rep(X.wood(18,[[186,124,70],[170,110,62]],8,true),.5,.5)}),s*W/2-.06,2.95,0,{...p,r:[0,Math.PI/2,0]})}
 add(new T.CylinderGeometry(.11,.11,W+1.15,10),dk,0,ridge+.06,0,{...p,r:[0,0,Math.PI/2]});
 add(new T.BoxGeometry(.8,2.6,.75),sM(.8,2),-1.9,ridge+.2,-.5,p);add(new T.BoxGeometry(.98,.16,.93),sM(1,.2),-1.9,ridge+1.5,-.5,p);
 // фонарь
 add(new T.BoxGeometry(.16,.24,.16),glass,1.85,2.05,zf+.25,p);add(new T.ConeGeometry(.17,.14,4),dk,1.85,2.24,zf+.25,p)}
function props(R){const lg=X.barkTex(),bark=M({...rep(lg,1,1)}),end=M({map:X.logEnd()});const log=(x,y,z,l,r,rot)=>add(new T.CylinderGeometry(r,r,l,12),[bark,end,end],x,y,z,{r:rot});
 // поленница у стены
 for(let j=0;j<5;j++)for(let i=0;i<8-j%2;i++)log(-.75+i*.3+(j%2)*.15,.17+j*.255,-3.1+(R()-.5)*.1,1.05,.14+R()*.012,[Math.PI/2,R()*6,0]);
 for(const x of[-.95,1.75])add(new T.CylinderGeometry(.05,.06,1.6,8),bark,x,.8,-2.65);
 scene.add(dress);const add0=add;{const add=(g,m,x,y,z,o={})=>add0(g,m,x,y,z,{...o,p:dress});const log=(x,y,z,l,r,rot)=>add(new T.CylinderGeometry(r,r,l,12),[bark,end,end],x,y,z,{r:rot});
 // кострище
 const st=M({color:'#a8a0a0',});for(let i=0;i<11;i++){const a=i/11*6.283,s=.15+R()*.05;const g=new T.DodecahedronGeometry(s,2),q=add(g,st,FIRE[0]+Math.cos(a)*.62,.07,FIRE[2]+Math.sin(a)*.62);q.scale.set(1.15,.8,1);q.rotation.y=a}
 for(let i=0;i<7;i++){const a=i/7*6.283+.2,q=log(FIRE[0]+Math.cos(a)*.2,.3,FIRE[2]+Math.sin(a)*.2,.78,.052+R()*.012,[0,0,0]);q.rotation.set(-Math.sin(a)*-.62*-1,0,0);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-Math.cos(a)*.62,1,-Math.sin(a)*.62).normalize())}
 // колода с топором
 log(4.7,.24,.2,.48,.32,[0,.4,0]);{const h=add(new T.CylinderGeometry(.028,.034,.8,8),M({color:'#c98f50'}),4.95,.8,.25,{r:[0,0,-.75]}),b=add(new T.BoxGeometry(.24,.13,.05),M({color:'#b9c2cc'}),4.67,.54,.25,{r:[0,0,-.75]})}
 log(3.6,.13,.7,1.1,.13,[0,.8,Math.PI/2]);log(-.6,.15,3.5,1.6,.17,[0,.5,Math.PI/2]);}
 // бочка
 {const w=M({...rep(X.wood(19,[[176,112,60],[190,124,68]],9,true),1.5,1)});const pts=[[.0,0],[.27,0],[.33,.25],[.35,.42],[.33,.6],[.28,.85],[0,.85]].map(q=>new T.Vector2(...q));add(new T.LatheGeometry(pts,22),w,-.65,0,-1.3);for(const y of[.18,.66])add(new T.TorusGeometry(.33,.018,6,26),M({color:'#6a6f7a'}),-.65,y,-1.3,{r:[Math.PI/2,0,0]})}
 // забор
 const fm=M({...rep(X.wood(23,[[176,124,78],[160,110,68]],3),1,1)});for(let i=0;i<13;i++){const x=1.2+i*.95,z=-6.9+Math.max(0,i-7)*.75;const y=hgt(x,z);add(new T.BoxGeometry(.13,1.1,.13),fm,x,y+.5,z);if(i<12){const x2=1.2+(i+1)*.95,z2=-6.9+Math.max(0,i-6)*.75,y2=hgt(x2,z2);for(const h of[.4,.82]){const q=add(new T.BoxGeometry(Math.hypot(x2-x,z2-z)+.1,.11,.05),fm,(x+x2)/2,(y+y2)/2+h,(z+z2)/2+.07);q.rotation.y=-Math.atan2(z2-z,x2-x)}}}
 // камни
 for(const[x,z,s]of[[6.7,1.6,.4],[7.2,2.2,.25],[-6.6,2.6,.35],[5.7,5.2,.3],[-2.6,5.8,.22]]){const g=new T.IcosahedronGeometry(s,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+(vn(p.getX(i)*4+x,p.getY(i)*4+p.getZ(i)*3)-.5)*.35;p.setXYZ(i,p.getX(i)*k*1.2,p.getY(i)*k*.8,p.getZ(i)*k)}g.computeVertexNormals();add(g,M({color:'#a9a3a6'}),x,hgt(x,z)+s*.25,z)}}
export const SKY={a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},cov:{value:.5},t:U.time};
export let skyM;function sky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{A:SKY.a,B:SKY.b,C:SKY.c,cov:SKY.cov,t:SKY.t},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 A,B,C;uniform float cov,t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float F(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.1+3.;a*=.5;}return s;}
 void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(B,A,pow(smoothstep(0.,.75,y),.6));vec2 p=vec2(atan(q.x,-q.z)*3.2,q.y*7.5);p.x+=t*.03;float f=F(p),g=F(p+vec2(.1,.3));float k=smoothstep(1.-cov,1.-cov+.07,f+.12*smoothstep(.1,.3,y)*(1.-smoothstep(.5,.9,y)));vec3 w=mix(C,C*vec3(.72,.78,.9),smoothstep(-.02,.12,g-f+.03));c=mix(c,w,k*smoothstep(.02,.12,y));gl_FragColor=vec4(c,1.);}`});const s=skyM=new T.Mesh(new T.SphereGeometry(300,40,24),m);s.renderOrder=-10;s.frustumCulled=false;scene.add(s)}
