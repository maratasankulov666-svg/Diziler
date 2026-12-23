import * as THREE from "three";import {build,FOG,LAMPS} from "./world.js";import {paint,pose,mixPose,spec,HERO,sm,lerp,clamp,CW,CH,CF} from "./people.js";import {rng,canvas,tex} from "./tex.js";
const W=1080,H=1920,FPS=60;window.NF=15*FPS;const {sin,cos,PI,abs,max,min,exp,hypot}=Math;const BPS=1.7;
const lin=h=>new THREE.Color(h),V=(a,b,c)=>new THREE.Vector3(a,b,c);
const q=new URLSearchParams(location.search),SC=+(q.get("s")||1);
const gl=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:"high-performance"});gl.setSize(W*SC,H*SC,false);gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.toneMapping=THREE.NoToneMapping;gl.outputColorSpace=THREE.LinearSRGBColorSpace;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,W/H,.15,900);
const U={lamp:{value:0},skyLow:{value:lin("#ffb080")},sunI:{value:1},time:{value:0},fogU:{fCool:{value:lin("#000")},fWarm:{value:lin("#000")},sunD:{value:V(0,0,-1)},fDen:{value:.011}}};
// наш туман (тёплый к солнцу, холодный от него) во всех стандартных материалах
const patch=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U.fogU);s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 fW;").replace("#include <project_vertex>","#include <project_vertex>\nfW=(modelMatrix*vec4(transformed,1.)).xyz;");s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 fW;\n"+FOG).replace("#include <opaque_fragment>","#include <opaque_fragment>\ngl_FragColor.rgb=applyFog(gl_FragColor.rgb,fW);")}};
const mats=build(scene,U);Object.values(mats).forEach(patch);
// ---------- свет
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1),sun=new THREE.DirectionalLight(0xffffff,1),moon=new THREE.DirectionalLight(0x8fb0ff,0);scene.add(hemi,sun,sun.target,moon,moon.target);
sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-34,right:34,top:44,bottom:-34,near:1,far:190});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2.5;sun.target.position.set(0,0,-20);moon.position.set(8,14,16);
const near=LAMPS.filter(l=>l[2]<8&&l[2]>-17).sort((a,b)=>abs(a[2]+2)-abs(b[2]+2)).slice(0,5);const pts=near.map(l=>{const p=new THREE.PointLight(0xff9a3c,0,11,1.5);p.position.set(l[0]*.86,l[1]+.1,l[2]);scene.add(p);return p});
const key=new THREE.PointLight(0xffa04a,0,16,1.3);key.position.set(-1.6,4.2,-1.5);scene.add(key);
// ---------- небо
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sunD:U.fogU.sunD,n:{value:0},t:U.time},vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,fragmentShader:`varying vec3 d;uniform vec3 sunD;uniform float n,t;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sunD),0.);
 vec3 a=mix(vec3(1.,.56,.20),vec3(1.,.50,.34),smoothstep(0.,.10,y));a=mix(a,vec3(.26,.46,.86),smoothstep(.07,.25,y));a=mix(a,vec3(.03,.20,.72),smoothstep(.20,.55,y));
 vec3 b=mix(vec3(.62,.17,.26),vec3(.22,.10,.38),smoothstep(0.,.17,y));b=mix(b,vec3(.045,.05,.24),smoothstep(.12,.42,y));b=mix(b,vec3(.012,.018,.10),smoothstep(.38,.9,y));
 vec3 c=mix(a,b,n);c+=vec3(1.,.55,.20)*(pow(s,14.)*.38+pow(s,90.)*.9)*(1.-n);c+=vec3(9.,5.6,2.4)*smoothstep(.99915,.99945,s)*(1.-n);
 vec2 p=v.xz/(v.y+.16)*1.15+vec2(t*.012,0.);float f=fb(p*vec2(1.,1.9)),f2=fb(p*vec2(1.,1.9)+normalize(sunD.xz)*-.16);float m=smoothstep(.47,.66,f)*smoothstep(.0,.10,v.y);float lit=clamp((f-f2)*5.+.45,0.,1.);
 vec3 cl=mix(mix(vec3(.50,.22,.50),vec3(1.5,.72,.36),lit),mix(vec3(.05,.045,.19),vec3(.42,.16,.36),lit),n);c=mix(c,cl,m*.82);
 vec2 g=v.xz/(v.y+.3)*70.;vec2 gi=floor(g);float st=step(.965,h(gi))*smoothstep(.30,.0,length(fract(g)-.5-.3*(vec2(h(gi+3.),h(gi+7.))-.5)));c+=st*n*(1.-m)*smoothstep(.12,.4,v.y)*vec3(1.1,1.15,1.5)*(.6+.4*sin(t*3.+h(gi)*40.));
 gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
// горы
for(const [z,h0,c,sd] of[[-330,46,.55,1],[-250,30,.3,4]]){const s=new THREE.Shape();s.moveTo(-400,-10);for(let i=0;i<=80;i++){const x=i*10-400;s.lineTo(x,h0*(.62+.25*sin(x*.013+sd)+.13*sin(x*.041+sd*2)))}s.lineTo(400,-10);const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.ShaderMaterial({uniforms:{...U.fogU,k:{value:c}},vertexShader:`varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec3 w;uniform float k;${FOG}void main(){vec3 d=normalize(w-cameraPosition);float s=pow(max(dot(d,sunD),0.),5.);gl_FragColor=vec4(mix(fCool*.62,fWarm,.35*s+k*.35),1.);}`}));m.position.z=z;scene.add(m)}
// ---------- люди: один шейдер, инстансы из атласа
const cardVS=`attribute vec3 iP;attribute vec4 iR;attribute float iS;uniform float mode,shLen;uniform vec3 sunD;varying vec2 u;varying vec3 w;varying float up;void main(){u=iR.xy+uv*iR.zw;vec3 q=position;up=q.y;vec3 d=cameraPosition-iP;vec3 f=normalize(vec3(d.x,0.,d.z));vec3 r=vec3(f.z,0.,-f.x);
 if(mode<.5){float pt=atan(d.y-1.,length(d.xz))*.62;vec3 U_=vec3(-f.x*sin(pt),cos(pt),-f.z*sin(pt));w=iP+(r*q.x+U_*q.y)*iS;}
 else{vec3 s=normalize(vec3(-sunD.x,0.,-sunD.z));vec3 sr=vec3(s.z,0.,-s.x);if(dot(sr,r)<0.)sr=-sr;w=iP+(sr*q.x+s*q.y*shLen)*iS;w.y=.03;}
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const cardFS=`uniform sampler2D m;uniform vec3 tint,warm;uniform float mode,shA,hero;varying vec2 u;varying vec3 w;varying float up;${FOG}void main(){vec4 t=texture2D(m,u,mode>.5?1.5:-.4);if(t.a<.03)discard;if(hero>.5){if(t.a<.5)discard;gl_FragColor=vec4(0.);return;}
 if(mode>.5){float a=t.a*shA*(1.-smoothstep(.4,2.2,up)*.65);gl_FragColor=vec4(vec3(.055,.018,.12)*a,a);return;}
 vec3 c=t.rgb/t.a;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12)*(tint+warm*(.55+.45*smoothstep(0.,1.6,up)));gl_FragColor=vec4(applyFog(c,w)*t.a,t.a);}`;
const quad=()=>{const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(CW,CH);p.translate(0,CH/2-CF,0);g.index=p.index;g.attributes.position=p.attributes.position;g.attributes.uv=p.attributes.uv;return g};
const tint={value:lin("#fff")},warm={value:lin("#000")},shA={value:.5},shLen={value:2};
const crowd=(n,t,ro)=>{const g=quad(),a={};for(const[k,s]of[["iP",3],["iR",4],["iS",1]]){a[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a[k])}g.instanceCount=n;
  const mk=(mode,dep=0)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{m:{value:t},mode:{value:mode},tint,warm,shA,shLen,hero:{value:dep},...U.fogU},vertexShader:cardVS,fragmentShader:cardFS,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:!!dep,colorWrite:!dep,polygonOffset:!!mode,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.frustumCulled=false;m.renderOrder=mode?1:ro+dep*.1;scene.add(m)};mk(1);mk(0);mk(0,1);return{a,g,set(list){list.forEach((o,i)=>{a.iP.setXYZ(i,o.x,o.y||0,o.z);a.iR.setXYZW(i,...o.r);a.iS.setX(i,o.s||1)});g.instanceCount=list.length;for(const k in a)a[k].needsUpdate=true}}};
const ptex=c=>{const t=tex(c,false);t.premultiplyAlpha=true;t.anisotropy=4;return t};
const NP=24,NS=24,cw=128,ch=170,far=canvas(NP*cw,NS*ch,g=>{for(let s=0;s<NS;s++){const S=spec(s+101);for(let p=0;p<NP;p++)paint(g,p*cw,s*ch,cw,ch,S,pose(S,p/NP*2,{yaw:.5*sin(PI*p/NP*2)+((s%5)-2)*.25,e:{smile:.7,mouth:.6}}),{shade:.3})}});
const farT=ptex(far);const R0=rng(77);const FAR=[];for(let i=0;i<460;i++){const gx=i%23,gz=Math.floor(i/23),x=(gx-11)*1.85+(R0()-.5)*1.5,z=-20.5-gz*2.35+(R0()-.5)*1.9;if(hypot(x+8,z+31)<2.3||(abs(x)>12&&R0()<.35))continue;const early=R0()<.05;FAR.push({x,z,s:.95+R0()*.12,sp:Math.floor(R0()*NS),ph:R0()*.5,a:early?-9:7.6+R0()*2.9+(z<-45?.3:0),dx:(x<0?-1:1)*(5+R0()*5),dz:(R0()-.5)*8,r:[0,0,1,1]})}
const farC=crowd(FAR.length,farT,2);
const NN=36,nw=256,nh=340,nc=canvas(8*nw,5*nh,()=>{}),ng=nc.getContext("2d"),nT=ptex(nc),R1=rng(31);const NEAR=[];
{const S=[[-1.55,-1.9],[1.5,-1.6],[-2.75,-.4],[2.8,-.3],[.15,-3.4],[-1.1,-4.6],[1.45,-4.3],[-2.6,-3.4],[2.75,-3.3],[-.2,-6.2],[1.3,-7.3],[-1.7,-7.1],[2.8,-5.8],[-2.9,-6],[.4,-9],[-1.2,-9.8],[1.9,-9.6],[-2.7,-9],[3,-8.6],[0,-11.7],[-1.9,-12.2],[1.6,-12.4],[3,-11.5],[-3,-13.6],[.4,-14.3],[-1.2,-15.4],[2.1,-15],[-2.4,-17],[.8,-17],[2.6,-17.6],[-3.1,1.0],[3.1,1.3],[-.5,-18.6],[1.5,-19],[-2.6,3.4],[2.7,3.9]];
 S.forEach(([x,z],i)=>{const on=[0,1,2,3,7,8,13,12,30,31].includes(i);NEAR.push({x,z,S:spec(i+3+(i>20?40:0)),ph:(R1()-.5)*.5,on,a:on?6.75+R1()*.9:7.0+(z<-8?0:.5)+R1()*1.3,x0:on?Math.sign(x)*(3.35+R1()*.35):x*1.1,z0:on?z*1.15:z-(z>0?-13:15),st:Math.floor(R1()*5),yaw:(R1()-.5)*.8,r:[(i%8)/8,1-(Math.floor(i/8)+1)/5,1/8,1/5]})})}
const nearC=crowd(NN,nT,3);
const HW=1024,HH=1356,hc=canvas(HW,HH,()=>{}),hg=hc.getContext("2d"),hT=ptex(hc);const heroC=crowd(1,hT,4);
// ---------- гирлянды: флажки и бумажные фонари
const FC=["#ff3d4f","#ffc42e","#17a89a","#ff7f2a","#4a6fe0","#fff3dc"].map(lin);
{const P=[],Cc=[],Ph=[],bulbs=[];const tri=(a,b,c,k,p)=>{for(const v of[a,b,c]){P.push(...v);Cc.push(k.r,k.g,k.b);Ph.push(p,v===c?1:.12)}};const rope=lin("#5a3550");
 const line=(x0,y0,z0,x1,y1,z1,sag,flags,n)=>{const at=u=>[lerp(x0,x1,u),lerp(y0,y1,u)-sag*4*u*(1-u),lerp(z0,z1,u)];for(let i=0;i<n*2;i++){const a=at(i/n/2),b=at((i+1)/n/2),h=.016;tri(a,b,[b[0],b[1]+h,b[2]],rope,0);tri(a,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],rope,0)}
  for(let i=0;i<n;i++){if(flags){const a=at((i+.12)/n),b=at((i+.88)/n),c=at((i+.5)/n);tri(a,b,[c[0],c[1]-.46,c[2]],FC[i%6],i*.8+z0)}else{const c=at((i+.5)/n);bulbs.push([c[0],c[1]-.17,c[2],i])}}};
 line(-4.6,6.6,-2.6,4.7,6.9,-4.6,.75,1,17);line(-4.6,7.4,-9,4.6,6.7,-7.4,.8,1,17);line(-4.7,6.9,-13.6,4.7,7.2,-15,.7,1,17);line(-4.6,7.2,20.5,4.6,6.9,18.8,.7,1,17);
 line(-4.6,5.4,-6,4.7,5.6,-5.6,.55,0,8);line(-4.6,5.4,-11.6,4.7,5.6,-11,.5,0,8);line(-4.6,5.5,-16.8,4.7,5.4,-17,.5,0,8);for(let i=0;i<6;i++)line(-22,8,-24-i*7.5,22,8,-27-i*7.5+(i%2)*4,2.2,i%2,i%2?46:20);
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(Cc,3));g.setAttribute("ph",new THREE.Float32BufferAttribute(Ph,2));
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,uniforms:{t:U.time,tint,...U.fogU},vertexShader:`attribute vec2 ph;uniform float t;varying vec3 c,w;varying float s;void main(){c=color;vec3 p=position;float a=sin(t*2.1+ph.x)*.5+sin(t*3.3+ph.x*1.7)*.2;p.z+=ph.y*a*.24*step(.01,ph.x*ph.x);s=a;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 c,w;varying float s;uniform vec3 tint;${FOG}void main(){gl_FragColor=vec4(applyFog(c*tint*(1.05+.35*s),w),1.);}`}));m.frustumCulled=false;scene.add(m);
 const bg=new THREE.IcosahedronGeometry(.17,2);bg.scale(1,1.12,1);const bm=new THREE.InstancedMesh(bg,new THREE.ShaderMaterial({uniforms:{on:U.lamp,tint,...U.fogU},vertexShader:`varying vec3 c,w,n;void main(){c=instanceColor;n=normal;w=(instanceMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,fragmentShader:`varying vec3 c,w,n;uniform float on;uniform vec3 tint;${FOG}void main(){float f=max(dot(n,normalize(cameraPosition-w)),0.);vec3 d=c*tint*(.65+.35*n.y);vec3 e=mix(c*1.6,vec3(3.4,1.9,.7),f*f*.75);gl_FragColor=vec4(applyFog(mix(d,e,on),w),1.);}`}),bulbs.length);
 bulbs.forEach((b,i)=>{bm.setMatrixAt(i,new THREE.Matrix4().makeTranslation(b[0],b[1],b[2]));bm.setColorAt(i,[lin("#ffb12e"),lin("#ff5a3c"),lin("#ffd87a")][i%3])});bm.frustumCulled=false;scene.add(bm);
 bulbs.forEach(b=>LAMPS.push([b[0],b[1],b[2],b[2]<-20?.9:.75]))}
// ---------- ореолы ламп, пылинки, светлячки, птицы
const sprite=(n,fs,extra={})=>{const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(2,2);g.index=p.index;g.attributes.position=p.attributes.position;const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute("a",a);g.setAttribute("b",b);g.instanceCount=n;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{on:U.lamp},vertexShader:`attribute vec4 a,b;varying vec2 u;varying vec4 c;void main(){u=position.xy;c=b;vec4 v=viewMatrix*vec4(a.xyz,1.);v.xy+=position.xy*a.w;v.z+=.25;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec2 u;varying vec4 c;uniform float on;void main(){float r=length(u);${fs}}`,...extra}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);return{a,b}};
const glow=sprite(LAMPS.length,`float g=exp(-r*r*7.)*.55+exp(-r*r*60.)*1.6;gl_FragColor=vec4(c.rgb*g*on*smoothstep(1.,.7,r),1.);`);LAMPS.forEach((l,i)=>{glow.a.setXYZW(i,l[0],l[1],l[2],l[3]*1.25);glow.b.setXYZW(i,1.25,.52,.14,1)});
const ND=170,dust=sprite(ND,`gl_FragColor=vec4(c.rgb*exp(-r*r*5.)*smoothstep(1.,.6,r),1.);`),R2=rng(5),DU=[...Array(ND)].map(()=>[R2()*9-4.5,R2()*6+.1,R2()*26-15,R2()*7,R2()]);
const birds=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:lin("#3a1f4a"),side:THREE.DoubleSide}));birds.geometry.setAttribute("position",new THREE.BufferAttribute(new Float32Array(11*12*3),3));birds.frustumCulled=false;scene.add(birds);
// ---------- камера: натуральный кубический сплайн через ключи — скорость и ускорение непрерывны
const K=[ // t, pos, look, fov, диафрагма(px)
 [0,  [ 1.6,14.6,31], [-.9,12.4,-14], 50, 0],[1.5,[1.6,10.4,23.5],[-.6,6.4,-12],48,0],[3.2,[1.35,4.1,12],[-.8,1.6,-2],46,1.5],[4.7,[1.15,1.55,5.2],[-.15,1.12,0],44,6],
 [6.2,[-.55,1.22,3.7],[0,1.10,0],43,8],[7.6,[-1.35,1.45,4.9],[.05,1.25,-1.2],44,5],[8.9,[-.7,4.4,8.8],[.1,.75,-4],47,1.5],[10.4,[.35,10.0,12.2],[.1,.7,-12.5],49,0],[11.5,[.75,9.9,11.8],[.1,.9,-12.5],49,0],
 [12.8,[.75,3.5,5.6],[.05,1.5,-1.5],45,4],[14.0,[.36,1.58,2.45],[.0,1.42,0],42,10],[15,[.22,1.54,1.95],[.0,1.45,0],41,11]];
const spl=v=>{const n=K.length,x=K.map(k=>k[0]),y=K.map(v),a=Array(n).fill(0),l=Array(n).fill(1),m=Array(n).fill(0),z=Array(n).fill(0),h=x.map((_,i)=>x[i+1]-x[i]);for(let i=1;i<n-1;i++){const al=3*((y[i+1]-y[i])/h[i]-(y[i]-y[i-1])/h[i-1]);l[i]=2*(x[i+1]-x[i-1])-h[i-1]*m[i-1];m[i]=h[i]/l[i];z[i]=(al-h[i-1]*z[i-1])/l[i]}for(let j=n-2;j>=0;j--)a[j]=z[j]-m[j]*a[j+1];return t=>{let j=0;while(j<n-2&&t>x[j+1])j++;const d=t-x[j],b=(y[j+1]-y[j])/h[j]-h[j]*(a[j+1]+2*a[j])/3;return y[j]+b*d+a[j]*d*d+(a[j+1]-a[j])/(3*h[j])*d*d*d}};
const S=[0,1,2].map(i=>spl(k=>k[1][i])),L=[0,1,2].map(i=>spl(k=>k[2][i])),SF=spl(k=>k[3]),SA=spl(k=>k[4]);
window.camAt=t=>({p:S.map(f=>f(t)),l:L.map(f=>f(t)),f:SF(t)});
// ---------- пост
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.round(w*SC),Math.round(h*SC),{type:THREE.HalfFloatType,...o});
const A=rt(W,H,{samples:4,depthTexture:new THREE.DepthTexture(W*SC,H*SC,THREE.UnsignedIntType)}),B=rt(W/2,H/2),BR=rt(W/4,H/4),RY=rt(W/4,H/4),mip=[2,3,4,5,6].map(i=>[rt(W>>i,H>>i),rt(W>>i,H>>i)]);
const fsq=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),ocam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);fsq.frustumCulled=false;const fss=new THREE.Scene();fss.add(fsq);
const pass=(u,f)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;${f}`});
const run=(m,t)=>{fsq.material=m;gl.setRenderTarget(t);gl.render(fss,ocam)};
const COC=`uniform sampler2D z;uniform float fo,ap,nr,fr;float dz(vec2 p){float d=texture2D(z,p).r;return nr*fr/(fr-d*(fr-nr));}float coc(vec2 p){float d=dz(p);return clamp(ap*(d-fo)/d*1.0,-ap*1.3,ap);}`;
const pDof=pass({c:A.texture,z:A.depthTexture,fo:3,ap:0,nr:.15,fr:900,px:new THREE.Vector2(1/W,1/H)},`uniform sampler2D c;uniform vec2 px;${COC}void main(){float me=abs(coc(u));vec3 s=texture2D(c,u).rgb;float w=1.;float R=ap;for(int i=1;i<30;i++){float k=float(i),r=sqrt(k/29.)*R,a=k*2.39996;vec2 p=u+vec2(cos(a),sin(a))*r*px;float q=coc(p);float cc=abs(q);if(q>0.)cc=min(cc,me*1.2+.01);float m=smoothstep(r-1.,r+1.,cc);s+=mix(s/w,min(texture2D(c,p).rgb,vec3(6.)),m);w+=1.;}gl_FragColor=vec4(s/w,1.);}`);
const pBr=pass({c:A.texture},`uniform sampler2D c;void main(){vec3 s=min(texture2D(c,u).rgb,vec3(8.));float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.95,1.9,l),1.);}`);
const pBl=pass({c:null,d:new THREE.Vector2()},`uniform sampler2D c;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=texture2D(c,u+d*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`);
const pRy=pass({c:A.texture,z:A.depthTexture,sp:new THREE.Vector2(),k:1,asp:W/H},`uniform sampler2D c,z;uniform vec2 sp;uniform float k,asp;float h(vec2 p){return fract(52.98*fract(dot(p,vec2(.0671,.00584))));}void main(){vec2 d=(sp-u)/34.*.92;vec2 p=u+d*h(gl_FragCoord.xy);float s=0.,w=1.;for(int i=0;i<34;i++){vec2 e=(p-sp)*vec2(asp,1.);s+=step(.9999,texture2D(z,p).r)*w*exp(-dot(e,e)*5.);p+=d;w*=.965;}gl_FragColor=vec4(vec3(1.,.55,.22)*s/20.*k,1.);}`);
const pOut=pass({c:A.texture,b:B.texture,z:A.depthTexture,fo:3,ap:0,nr:.15,fr:900,ry:RY.texture,m0:null,m1:null,m2:null,m3:null,m4:null,n:0},`uniform sampler2D c,b,ry,m0,m1,m2,m3,m4;uniform float n;${COC}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
 void main(){vec3 s=mix(texture2D(c,u).rgb,texture2D(b,u).rgb,ap>.3?smoothstep(.5,1.6,max(abs(coc(u)),0.)):0.);
 s+=texture2D(m0,u).rgb*.10+texture2D(m1,u).rgb*.10+texture2D(m2,u).rgb*.12+texture2D(m3,u).rgb*.13+texture2D(m4,u).rgb*.13;s+=texture2D(ry,u).rgb;
 float l=dot(s,vec3(.25,.65,.10));s=max(mix(vec3(l),s,1.13),0.);
 // мягкое плечо по максимуму: цвета в светах не выгорают в белое
 float p=max(s.r,max(s.g,s.b)),a=.62;if(p>a){float q=a+(1.-a)*(1.-exp(-(p-a)/(1.-a)*.85));s*=q/p;s=mix(s,vec3(q),.42*(1.-1./(1.+.35*(p-q))));}
 s=mix(s*12.92,1.055*pow(max(s,1e-5),vec3(1./2.4))-.055,step(.0031308,s));
 s=mix(s,s*s*(3.-2.*s),.62);s+=vec3(.012,.0,.026)*(1.-s)*(1.-s);vec2 v=(u-.5)*vec2(.85,1.);s*=1.-.34*pow(dot(v,v)*2.1,1.6);
 gl_FragColor=vec4(s+(h(gl_FragCoord.xy)-.5)/255.,1.);}`);
// ---------- субтитры
const CAP=window.CAPS=[["Страсбург,",0,2],["*1518* год",1,3],["Женщина|выходит на улицу",3,7],["и начинает|*танцевать*",7,10],["Через неделю|с ней пляшут",10,15],["*30 человек*",15,17],["Через месяц —",17,19],["*сотни!*",19,20],["И никто…",20,22],["не может",22,24],["*остановиться*",24,25]];
const out=document.getElementById("o");out.width=W*SC;out.height=H*SC;const og=out.getContext("2d");
let WD,OFF=.35;
function caption(t){let i=CAP.findIndex(c=>t<c.b);if(i<0)return;const c=CAP[i];if(t<c.a)return;const k=1-exp(-(t-c.a)*16),al=min(1,(t-c.a)*12)*clamp((c.b-t)*12);og.save();og.scale(SC,SC);og.globalAlpha=al;og.translate(W/2,c.y||1430);og.scale(.86+.14*k,.86+.14*k);og.textAlign="center";og.textBaseline="middle";og.lineJoin="round";const L=c.s.split("|"),fs=L.length>1||c.s.length>12?82:c.s.length>8?100:118;
  L.forEach((s,j)=>{const hot=s.includes("*");og.font=`${fs}px Cap`;const y=(j-(L.length-1)/2)*fs*1.12;let parts=s.split("*"),w=og.measureText(s.replaceAll("*","")).width,x=-w/2;og.textAlign="left";for(const pas of[0,1]){let X=x;parts.forEach((p,q)=>{if(pas){og.fillStyle=q%2?"#ffd23f":"#fff";og.fillText(p,X,y)}else{og.shadowColor="rgba(30,5,50,.55)";og.shadowBlur=22;og.strokeStyle="#2a0f3d";og.lineWidth=fs*.2;og.strokeText(p,X,y);og.shadowBlur=0}X+=og.measureText(p).width})}});og.restore()}
// ---------- героиня
const turn=(t,a,b)=>sm(a,b,t)*2*PI,bump=(t,a,b)=>{const u=clamp((t-a)/(b-a));return sin(PI*u)**2};
function hero(t){const b=t*BPS,go=sm(2.1,4.75,t),x=lerp(-3.3,0,go),z=lerp(-2.4,0,go),walk=(1-sm(4.3,5.0,t))*sm(2.0,2.4,t),n=sm(10.5,13,t),dance=sm(4.5,5.5,t);
  const yaw=lerp(lerp(.5,1.15,sm(1.8,2.4,t)),0,sm(4.2,5.0,t))+turn(t,5.95,7.05)+turn(t,8.3,9.4)+turn(t,11.3,12.4)+.32*sin(PI*b/4)*dance;
  const e={smile:lerp(.95,-.05,n),mouth:lerp(.25,.62,dance)+.12*sin(PI*b)*dance,fear:lerp(.12,.75,n),tired:n*.9,sweat:n,tear:n*sm(12.9,14.6,t),lx:n?-.5+.6*n:0,ly:.1,headYaw:dance?-.0:0};
  if(t>12.9)e.blink=bump(t,13.75,13.98)>.4?1:0;
  const wp=pose(HERO,b,{style:5,yaw,energy:.35,e}),st=[pose(HERO,b,{style:1,yaw,e}),pose(HERO,b,{style:3,yaw,e}),pose(HERO,b,{style:0,yaw,e}),pose(HERO,b,{style:3,yaw,e}),pose(HERO,b,{style:0,yaw,energy:.8,e})];
  let P=mixPose(wp,st[0],dance);[[5.8,6.25],[7.0,7.6],[8.1,8.6],[9.4,9.9]].forEach(([a,c],i)=>P=mixPose(P,st[i+1],sm(a,c,t)));
  const sp=bump(t,5.95,7.15)+bump(t,8.3,9.5)+bump(t,11.3,12.5);P.yaw=yaw;P.headYaw=yaw+.22*sin(PI*b/2)*dance*(1-.7*n);P.e=e;P.b=b;P.flare=.95*sp;P.tw=.75*sp;P.fling=.8*sp;
  if(n>0){P.hl=P.hl.map((v,i)=>lerp(v,[-.44,1.70+.05*sin(PI*b),.1][i],n));P.hr=P.hr.map((v,i)=>lerp(v,[.45,1.66-.05*sin(PI*b),.1][i],n))}
  paint(hg,0,0,HW,HH,HERO,P,{shade:.2+.08*n,rimA:.95});return{x,z,r:[0,0,1,1]}}
function people(t){
  const b=t*BPS;
  NEAR.forEach((o,i)=>{const k=sm(o.a,o.a+2.0,t),en=o.on?sm(o.a-.3,o.a+.5,t):1;o.cx=lerp(o.x0,o.x,k)+.1*sin(PI*b/2+i)*en;o.cz=lerp(o.z0,o.z,k);o.vis=o.on||k>0;if(!o.vis)return;const e={smile:lerp(o.on?.1:.7,lerp(.8,.05,sm(10,12.5,t)),en),mouth:.2+.45*en,fear:lerp(o.on?.7:.1,.1+.4*sm(10,12,t),en),tired:.6*sm(10.5,12.5,t),ly:.1},hx=0-o.cx,face=clamp(Math.atan2(hx,3),-.9,.9);
    const P=mixPose(pose(o.S,b*.25+i,{style:i%2?6:5,yaw:face,energy:.12,e}),pose(o.S,b+o.ph,{style:o.st,yaw:o.yaw+.45*sin(PI*b/4+i),energy:1,e}),en);P.yaw=lerp(face,o.yaw+.45*sin(PI*b/4+i)+(i%4==0?2*PI*sm(o.a+1.2,o.a+2.3,t):0),en);P.headYaw=P.yaw;P.e=e;P.b=lerp(b*.25+i,b+o.ph,1);
    paint(ng,(i%8)*nw,Math.floor(i/8)*nh,nw,nh,o.S,P,{shade:.26})});
  nT.needsUpdate=true;const d=o=>-hypot(cam.position.x-(o.cx??o.x),cam.position.z-(o.cz??o.z));
  nearC.set(NEAR.filter(o=>o.vis).sort((a,b)=>d(a)-d(b)).map(o=>({x:o.cx,z:o.cz,r:o.r})));
  const l=[];for(const o of FAR){const k=o.a<0?1:sm(o.a,o.a+2.6,t);if(k<=0)continue;const p=((b+o.ph)%2)/2*NP|0;l.push({x:o.x+o.dx*(1-k),z:o.z+o.dz*(1-k),s:o.s*min(1,k*14),r:[p/NP,1-(o.sp+1)/NS,1/NP,1/NS]})}l.sort((a,b)=>d(a)-d(b));farC.set(l)}
const c3=(a,b,k)=>lin(a).lerp(lin(b),k);
window.renderFrame=(f,noPost)=>{const t=f/FPS;U.time.value=t;const n=sm(7.0,11.2,t),lamp=sm(7.8,10.4,t);U.lamp.value=lamp;
  const p=S.map(g=>g(t)),l=L.map(g=>g(t));cam.position.set(...p);cam.up.set(.018*sin(t*.5),1,0);cam.lookAt(...l);cam.fov=SF(t);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const el=lerp(.40,.03,sm(4.5,11,t)),az=lerp(-.235,-.17,t/15),D=V(sin(az)*cos(el),sin(el),-cos(az)*cos(el));U.fogU.sunD.value.copy(D);sun.position.copy(sun.target.position).addScaledVector(D,95);sun.color.copy(c3("#ffd09a","#ff7a4a",sm(5.5,9.5,t)));sun.intensity=6.4*(1-sm(8.2,10.6,t))*1.12;
  hemi.color.copy(c3("#b4c8ff","#5f7cf0",n));hemi.groundColor.copy(c3("#ffc09c","#5a55b8",n));hemi.intensity=lerp(3.4,2.5,n);moon.intensity=1.0*n;pts.forEach((q,i)=>q.intensity=lamp*(15+1.2*sin(t*7+i*2)));key.intensity=lamp*17;
  U.fogU.fCool.value.copy(c3("#9db4ee","#2b3696",n));U.fogU.fWarm.value.copy(c3("#ffc27c","#7a3f8e",n));U.fogU.fDen.value=lerp(.0030,.0052,n);U.skyLow.value.copy(c3("#ff9d86","#4b3a9a",n));sky.material.uniforms.n.value=n;
  tint.value.setRGB(lerp(1.06,.36,n),lerp(.98,.35,n),lerp(.98,.62,n));warm.value.setRGB(.62*lamp,.36*lamp,.12*lamp);shA.value=.62*(1-sm(7.6,9.8,t))+.12*lamp;shLen.value=min(2.3,.62/Math.tan(max(el,.1)));mats.ground.specular.copy(c3("#ffb070","#4a4f90",n)).multiplyScalar(lerp(.85,.7,n));
  const h=hero(t);heroC.set([h]);hT.needsUpdate=true;people(t);
  DU.forEach((d,i)=>{const n2=lamp,x=d[0]+.5*sin(t*.5+d[3])+.18*t*(d[4]-.3),y=(d[1]+t*(.06+.1*d[4])*(n2>.5?1.3:1)+.2*sin(t*.9+d[3]*3))%6.2,z=d[2]+.4*cos(t*.4+d[3]),tw=.45+.55*sin(t*(1+d[4]*2)+d[3]*5)**2,k=(.5+1.1*lamp)*tw,dc=hypot(x-p[0],y-p[1],z-p[2]);dust.a.setXYZW(i,x,y,z,.013+.016*d[4]);const fade=clamp((dc-.9)/1.2);dust.b.setXYZW(i,1.5*k*fade,.85*k*fade,.3*k*fade,1)});dust.a.needsUpdate=dust.b.needsUpdate=true;
  {const a=birds.geometry.attributes.position;let j=0;for(let i=0;i<11;i++){const o=i*1.7,cx=-16+t*3.4+(i%4)*2.6+sin(o)*3,cy=23+sin(o*2)*4+sin(t*.8+o)*.7,cz=-42-(i%5)*4,fl=sin(t*9+o)*.6,s=.75;const v=(x,y,z)=>a.setXYZ(j++,cx+x*s,cy+y*s,cz+z*s);for(const q of[-1,1]){v(0,0,.12);v(q*.5,fl*.55,0);v(0,0,-.16);v(q*.5,fl*.55,.05);v(q*1.05,fl*.4,-.16);v(q*.45,fl*.5,-.12)}}a.needsUpdate=true;birds.visible=n<.8}
  gl.setRenderTarget(A);gl.clear();gl.render(scene,cam);
  const ap=max(0,SA(t)),fo=hypot(p[0]-h.x,p[1]-1.3,p[2]-h.z);for(const m of[pDof,pOut]){m.uniforms.fo.value=fo;m.uniforms.ap.value=ap}
  if(ap>.3)run(pDof,B);run(pBr,BR);let src=BR;mip.forEach(([a,b],i)=>{pBl.uniforms.c.value=src.texture;pBl.uniforms.d.value.set(1/a.width,0);run(pBl,a);pBl.uniforms.c.value=a.texture;pBl.uniforms.d.value.set(0,1/a.height);run(pBl,b);src=b;pOut.uniforms["m"+i].value=b.texture});
  const sp=cam.position.clone().addScaledVector(D,400).project(cam);pRy.uniforms.sp.value.set(sp.x*.5+.5,sp.y*.5+.5);pRy.uniforms.k.value=sp.z<1?.17*(1-n):0;run(pRy,RY);
  run(pOut,null);og.drawImage(gl.domElement,0,0);if(!q.get("nocap"))caption(t)};
window.grab=async(type="image/jpeg",qual=.96)=>{const b=await new Promise(r=>out.toBlob(r,type,qual));const a=new Uint8Array(await b.arrayBuffer());let s="";for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)};
(async()=>{const ff=new FontFace("Cap","url(../../gosha_shorts/stick3d/engine3d/fonts/RussoOne.ttf)");document.fonts.add(await new FontFace("Cap",`url(/font)`).load().catch(()=>ff.load()));WD=await(await fetch("vo/t2.json")).json();CAP.forEach((c,i)=>{c.s=c[0];c.y=i>=5&&i<=8?520:1430;c.a=WD[c[1]][0]+OFF-.04;c.b=(i+1<CAP.length?min(WD[CAP[i+1][1]][0]+OFF-.04,WD[c[2]-1][1]+OFF+.55):15.2)});window.__ready=1})();
