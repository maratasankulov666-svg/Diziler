import * as T from 'three';import{scene,build,U,SKY,sun,hemi,fire,glass,FIRE,hgt,setDoor,town,TWIN,fill,dress,yard,flora}from'./world.js';import{setSets}from'./sets.js';import{room,setRoom,crate,hay,cakeFlame,RY}from'./room.js';import*as X from'./tex.js';import{cl,mix,ss,K}from'./util.js';
import*as S0 from'./shots.js';import*as M1 from'./ep09_m1.js';import*as M2 from'./ep09_m2.js';import*as TT from'./ep09_t.js';import*as P2 from'./ep09_p2.js';import*as P3 from'./ep09_p3.js';import*as P4 from'./ep09_p4.js';import*as P5 from'./ep09_p5.js';const EP={m1:M1,m2:M2,t:TT,p2:P2,p3:P3,p4:P4,p5:P5}[new URLSearchParams(location.search).get('ep')]||S0,shotAt=EP.shotAt,DUR=EP.DUR;
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1920),H=W*9/16,noChar=Q.has('nochar');
// ws — масштаб 3D-фона (герои, руки, снег, дождь всегда в полном размере W×H)
const ws=+(Q.get('ws')||2/3),Ww=Math.round(W*ws/2)*2,Hw=Math.round(H*ws/2)*2;
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=false;document.body.appendChild(r.domElement);
build();
const cam=new T.PerspectiveCamera(35,16/9,.1,400);
const RT=(w,h,o)=>new T.WebGLRenderTarget(w,h,{type:T.UnsignedByteType,depthBuffer:false,...o});
const A=RT(Ww,Hw,{type:T.HalfFloatType,depthBuffer:true,samples:4});A.depthTexture=new T.DepthTexture(Ww,Hw,T.UnsignedIntType);
const AO=RT(Ww/2,Hw/2),E=RT(Ww,Hw,{type:T.HalfFloatType}),B=RT(Ww/2,Hw/2,{type:T.HalfFloatType}),G=RT(Ww,Hw),C=RT(W,H),D=RT(W/4,H/4),D2=RT(W/4,H/4);
const fsc=new T.Scene(),fcam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;fsc.add(quad);
const COM=`varying vec2 v;uniform sampler2D tD;uniform vec2 px;uniform float foc,ap,mx;
float Z(vec2 u){float d=texture2D(tD,u).x*2.-1.;return 2.*.1*400./(400.1-d*399.9);}
float coc(float z){return clamp((z-foc)/z*ap,-mx,mx);}`;
const P=(fs,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:COM+fs});
const V=x=>({value:x}),dof={tD:V(A.depthTexture),foc:V(5),ap:V(20),mx:V(20)};
const pAO=P(`uniform float tf;void main(){float z=Z(v);if(z>60.){gl_FragColor=vec4(1.);return;}float rnd=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283;float o=0.;float R=.38/(z*tf);
 vec2 e=vec2(px.x*2.,0.),f=vec2(0.,px.y*2.);float zx=abs(Z(v+e)-z)<abs(Z(v-e)-z)?Z(v+e)-z:z-Z(v-e),zy=abs(Z(v+f)-z)<abs(Z(v-f)-z)?Z(v+f)-z:z-Z(v-f);
 for(int i=0;i<14;i++){float a=rnd+float(i)*2.399,q=sqrt((float(i)+.5)/14.);vec2 d=vec2(cos(a)*.5625,sin(a))*q*min(R,.12);float ex=z+zx*d.x/e.x+zy*d.y/f.y;float dz=ex-Z(v+d);o+=smoothstep(.02,.12,dz)*(1.-smoothstep(.35,.9,dz));}
 gl_FragColor=vec4(vec3(1.-o/14.),1.);}`,{tD:dof.tD,px:V(new T.Vector2(1/Ww,1/Hw)),tf:V(.3)});
const pE=P(`uniform sampler2D tA,tO;uniform vec3 fogc;uniform float fogd,expo;vec3 col(vec2 u){float z=Z(u);float o=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)o+=texture2D(tO,u+(vec2(float(i),float(j))-1.5)*px*2.).x;o/=16.;vec3 c=texture2D(tA,u).rgb;c*=mix(vec3(.32,.25,.42),vec3(1.),z>60.?1.:pow(o,1.25));float f=1.-exp(-max(z-9.,0.)*fogd);if(z<290.)c=mix(c,fogc,f);return c*expo;}void main(){gl_FragColor=vec4(col(v),coc(Z(v)));}`,null);
const TONE=`uniform sampler2D tE;
vec3 tone(vec3 c){c=max(c,0.);c=c*(1.+c*.12)/(1.+c*.32);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const u0={...dof,tE:V(E.texture),tA:V(A.texture),tO:V(AO.texture),px:pAO.uniforms.px,fogc:V(new T.Color()),fogd:V(.004),expo:V(1)};pE.uniforms=u0;
const pB=P(TONE+`void main(){vec4 e0=texture2D(tE,v);float c0=e0.a;vec3 s=e0.rgb;float w=1.;for(int i=0;i<44;i++){float q=sqrt((float(i)+.5)/44.),a=float(i)*2.399963;vec2 u=v+vec2(cos(a),sin(a))*q*mx*px;vec4 e=texture2D(tE,u);float cz=e.a;float ww=smoothstep(q*mx-1.5,q*mx+1.5,cz<0.?-cz:min(cz,max(abs(c0),cz<c0?cz:c0)));if(ww>0.){vec3 k=e.rgb;ww*=1.+dot(k,vec3(.4));s+=k*ww;w+=ww;}}gl_FragColor=vec4(s/w,1.);}`,u0);
const pC=P(TONE+`uniform sampler2D tB;void main(){vec4 e0=texture2D(tE,v);float c=abs(e0.a);vec3 a=e0.rgb,b=texture2D(tB,v).rgb;float near=0.;for(int i=0;i<8;i++){float g=float(i)*.785;near=max(near,-texture2D(tE,v+vec2(cos(g),sin(g))*mx*.5*px).a);}gl_FragColor=vec4(tone(mix(a,b,smoothstep(.6,2.4,max(c,near)))),1.);}`,{...u0,tB:V(B.texture)});
// увеличение фона до полного размера: бикубика (Catmull-Rom), чёткие края
const pU=P(`uniform sampler2D tA;uniform vec2 sz;void main(){vec2 p=v*sz-.5,f=fract(p),b=floor(p)+.5;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;
 vec2 a=(b-1.)/sz,m=(b+o)/sz,z=(b+2.)/sz;vec3 c=texture2D(tA,m).rgb*w.x*w.y+texture2D(tA,vec2(a.x,m.y)).rgb*w0.x*w.y+texture2D(tA,vec2(z.x,m.y)).rgb*w3.x*w.y+texture2D(tA,vec2(m.x,a.y)).rgb*w.x*w0.y+texture2D(tA,vec2(m.x,z.y)).rgb*w.x*w3.y;float s=w.x*w.y+(w0.x+w3.x)*w.y+w.x*(w0.y+w3.y);gl_FragColor=vec4(clamp(c/s,0.,1.),1.);}`,{tA:V(G.texture),sz:V(new T.Vector2(Ww,Hw)),px:pAO.uniforms.px,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const pxF=V(new T.Vector2(1/W,1/H));
const pD=P(`uniform sampler2D tA;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=texture2D(tA,v+(vec2(float(i),float(j))-1.5)*px).rgb;c/=16.;gl_FragColor=vec4(c*smoothstep(.72,1.05,max(c.r,max(c.g,c.b)))*mix(.06,1.,smoothstep(.12,.45,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)))),1.);}`,{tA:V(C.texture),px:pxF,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const blur=P(`uniform sampler2D tA;uniform vec2 dir;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/36.);c+=texture2D(tA,v+dir*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`,{tA:V(null),dir:V(new T.Vector2()),px:pAO.uniforms.px,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const fin=P(`uniform sampler2D tA,tB;uniform float rain,snow,t,vig,flash,bl;uniform vec3 grade,lift;uniform float sat,con;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
void main(){vec3 c=texture2D(tA,v).rgb+texture2D(tB,v).rgb*bl;vec2 a=vec2(v.x*1.7778,v.y);
 if(rain>0.)for(int l=0;l<3;l++){float s=1.+float(l)*.9;vec2 p=a*vec2(34.*s,2.6*s);p.x+=a.y*4.*s;float id=floor(p.x);p.y+=t*(9.+2.*float(l))+h(vec2(id,float(l)))*20.;float cy=floor(p.y);float k=h(vec2(id,cy+float(l)*7.));vec2 q=fract(p);float st=smoothstep(.07/s+.05,0.,abs(q.x-.5))*smoothstep(0.,.35,q.y)*smoothstep(.62,.35,q.y)*step(1.-.42*rain,k);c=mix(c,vec3(.86,.92,1.),st*(.42-.1*float(l)));}
 if(snow>0.)for(int l=0;l<5;l++){float s=5.+float(l)*4.5;vec2 p=a*s;p.x+=t*(4.6+float(l)*.7)+sin(t*1.3+float(l))*.4;p.y+=t*(2.4+float(l)*.3);vec2 id=floor(p),q=fract(p)-.5;float k=h(id+float(l)*13.);q-=vec2(h(id+3.)-.5,h(id+9.)-.5)*.6;q.x-=q.y*.8;float rr=.05+.11*h(id+5.);c=mix(c,vec3(.93,.96,1.),smoothstep(rr,rr*.35,length(q*vec2(.75,1.)))*step(.45,k)*snow*(.85-.1*float(l)));}
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,sat)*grade;c=mix(c,c*c*(3.-2.*c),con);c=c+lift*(1.-c)*(1.-c);vec2 e=v-.5;c*=1.-vig*smoothstep(.25,.85,length(e*vec2(1.1,1.)));c+=flash;gl_FragColor=vec4(c,1.);}`,{tA:V(C.texture),tB:V(D.texture),rain:V(0),snow:V(0),t:V(0),vig:V(.3),flash:V(0),bl:V(.35),grade:V(new T.Vector3(1,1,1)),lift:V(new T.Vector3()),sat:V(1.1),con:V(.22),px:pAO.uniforms.px,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const pass=(m,t)=>{quad.material=m;r.setRenderTarget(t);r.render(fsc,fcam)};
// настроения: солнце, дождь, ночная метель
const c3=(...a)=>a.map(x=>new T.Color(x));
const MOOD={
 night:{s:c3('#9fb6ff')[0],si:2.2,h:c3('#7f9ae8')[0],hg:c3('#4a5a86')[0],hi:2.7,sky:c3('#10204e','#3a5a9e','#5a78b8'),cov:.35,fog:c3('#35508e')[0],fd:.02,ex:1.05,gl:c3('#ffc46a')[0],gi:2.0,wet:0,snow:0,tint:[.72,.8,1.08],pos:[-7,10,8],vig:.3,bl:.7,sat:1.1,con:.14,lift:[.02,.03,.1]},
 fog:{s:c3('#c4d2f4')[0],si:1.3,h:c3('#a4b8ec')[0],hg:c3('#5f6c96')[0],hi:3.0,sky:c3('#33457c','#8398cc','#a8b8e0'),cov:.7,fog:c3('#92a6d8')[0],fd:.06,ex:1.45,gl:c3('#ffc46a')[0],gi:2.0,wet:.8,snow:0,tint:[.8,.87,1.05],pos:[-7,10,8],vig:.25,bl:.6,sat:1.05,con:.12,lift:[.04,.05,.12]},
 mem:{s:c3('#ffe6c0')[0],si:2.2,h:c3('#f4e6d8')[0],hg:c3('#d8c4b0')[0],hi:2.6,sky:c3('#c8b49a','#f2e2c8','#fff6e6'),cov:.7,fog:c3('#f2e4d0')[0],fd:.05,ex:.95,gl:c3('#ffc46a')[0],gi:1.6,wet:0,snow:1,tint:[1.0,.94,.84],pos:[7,10,8],vig:.35,bl:.7,sat:.55,con:.1,lift:[.09,.06,.04]},
 lamp:{s:c3('#ffd9a0')[0],si:2.6,h:c3('#ffdfb8')[0],hg:c3('#c08a5a')[0],hi:2.3,fi:1.5,sky:c3('#10204e','#3a5a9e','#5a78b8'),cov:.35,fog:c3('#6a4a5a')[0],fd:0,ex:.92,gl:c3('#ffc46a')[0],gi:1.6,wet:0,snow:0,tint:[1.0,.93,.86],pos:[2,9,5],vig:.32,bl:.65,sat:1.02,con:.12,lift:[.05,.025,.07]},sun:{s:c3('#ffe2ae')[0],si:5.4,h:c3('#a9c6ff')[0],hg:c3('#8c7a48')[0],hi:2.1,sky:c3('#1c62c8','#9fd0f5','#ffffff'),cov:.5,fog:c3('#a9cdea')[0],fd:.0024,ex:1.12,gl:c3('#ffbf6a')[0],gi:.75,wet:0,snow:0,tint:[1.02,1,.97],pos:[9,11,7.5],vig:.22,bl:.3},
 // светлые, как у образца: день во дворе, рассвет, комната
 autumn:{s:c3('#ffd08a')[0],si:5.6,h:c3('#cfe0ff')[0],hg:c3('#c9b07a')[0],hi:3.5,sky:c3('#3d86e0','#b5defa','#ffffff'),cov:.5,fog:c3('#c4e2f4')[0],fd:.003,ex:1.2,gl:c3('#ffd48a')[0],gi:.9,wet:0,snow:0,tint:[1.13,.97,.78],pos:[9,11,7.5],vig:.1,bl:.42,sat:1.0,con:.1,lift:[.055,.035,.075]},
 day:{s:c3('#ffeac4')[0],si:5.6,h:c3('#cfe0ff')[0],hg:c3('#c9b07a')[0],hi:3.5,sky:c3('#3d86e0','#b5defa','#ffffff'),cov:.5,fog:c3('#c4e2f4')[0],fd:.003,ex:1.2,gl:c3('#ffd48a')[0],gi:.9,wet:0,snow:0,tint:[1.02,1,.98],pos:[9,11,7.5],vig:.1,bl:.42,sat:1.0,con:.1,lift:[.055,.035,.075]},
 dawn:{s:c3('#ffc98a')[0],si:6.6,h:c3('#ffd9e2')[0],hg:c3('#c99a72')[0],hi:3.1,sky:c3('#7fa6e8','#ffd9b0','#fff2e0'),cov:.55,fog:c3('#ffdcb8')[0],fd:.008,ex:1.18,gl:c3('#ffd48a')[0],gi:1.1,wet:0,snow:0,tint:[1.04,.985,.92],pos:[10,6.2,6.5],vig:.12,bl:.5,sat:1.0,con:.1,lift:[.07,.035,.07]},
 room:{s:c3('#ffe3ae')[0],si:9,h:c3('#fff2e2')[0],hg:c3('#e8bd8e')[0],hi:3.6,fi:1.5,sky:c3('#7fc0ff','#d9f0ff','#ffffff'),cov:.4,fog:c3('#fff2dc')[0],fd:.0,ex:.8,gl:c3('#ffd48a')[0],gi:1,wet:0,snow:0,tint:[1.02,1,.965],pos:[-4.2,7.1,-9.2],vig:.1,bl:.5,sat:.98,con:.08,lift:[.075,.045,.085]},
 storm:{s:c3('#b9c8f0')[0],si:1.4,h:c3('#9fb4ea')[0],hg:c3('#5a6590')[0],hi:3.0,sky:c3('#2c3a66','#7488bd','#8f9fc8'),cov:.8,fog:c3('#7f93c6')[0],fd:.016,ex:1.7,gl:c3('#ffb050')[0],gi:1.6,wet:1,snow:0,tint:[.74,.81,1.04],pos:[9,11,7.5],vig:.3,bl:.5,sat:1.1,con:.2,lift:[.03,.03,.09]},
 rain:{s:c3('#9fb4e0')[0],si:1.0,h:c3('#8ea6dc')[0],hg:c3('#4a5570')[0],hi:2.7,sky:c3('#2c3a5c','#6d7fa6','#7f8db0'),cov:.8,fog:c3('#7487b0')[0],fd:.017,ex:1.95,gl:c3('#ffb050')[0],gi:1.5,wet:1,snow:0,tint:[.72,.79,1.03],pos:[9,11,7.5],vig:.34,bl:.4},
 snowday:{s:c3('#fff2dc')[0],si:2.6,h:c3('#dbe6ff')[0],hg:c3('#b8c4e8')[0],hi:2.6,sky:c3('#8fa9d8','#cbd9f2','#eaf0fb'),cov:.8,fog:c3('#cfdcf2')[0],fd:.03,ex:.95,gl:c3('#ffb050')[0],gi:1.6,wet:0,snow:1,tint:[.93,.96,1.05],pos:[9,11,7.5],vig:.15,bl:.45,sat:1.05,con:.12,lift:[.04,.04,.09]},
 snow:{s:c3('#7f9ae8')[0],si:2.0,h:c3('#5c78c8')[0],hg:c3('#3a4878')[0],hi:2.5,sky:c3('#0c1534','#2f437c','#3d5088'),cov:.7,fog:c3('#33477f')[0],fd:.02,ex:.95,gl:c3('#ffb050')[0],gi:1.8,wet:0,snow:1,tint:[.52,.62,.98],pos:[-6,11,8],vig:.42,bl:.6}};
const lerpC=(a,b,k)=>a.clone().lerp(b,k);
function mood(m){const a=MOOD[m[0]],b=MOOD[m[1]||m[0]],k=m[2]||0,n=q=>mix(a[q],b[q],k);sun.color=lerpC(a.s,b.s,k);sun.intensity=n('si');hemi.color=lerpC(a.h,b.h,k);hemi.groundColor=lerpC(a.hg,b.hg,k);hemi.intensity=n('hi');SKY.a.value=lerpC(a.sky[0],b.sky[0],k);SKY.b.value=lerpC(a.sky[1],b.sky[1],k);SKY.c.value=lerpC(a.sky[2],b.sky[2],k);SKY.cov.value=n('cov');u0.fogc.value=lerpC(a.fog,b.fog,k);u0.fogd.value=n('fd');u0.expo.value=n('ex');glass.color=lerpC(a.gl,b.gl,k).multiplyScalar(n('gi'));U.wet.value=n('wet');U.snow.value=n('snow');fin.uniforms.vig.value=n('vig');fin.uniforms.bl.value=n('bl');const d=(q,v)=>mix(a[q]??v,b[q]??v,k);fin.uniforms.sat.value=d('sat',1.1);fin.uniforms.con.value=d('con',.22);fill.intensity=d('fi',0);const la=a.lift||[0,0,0],lb=b.lift||[0,0,0];fin.uniforms.lift.value.set(...la.map((v,i)=>mix(v,lb[i],k)));const p=k<.5?a.pos:b.pos;sun.userData.p=p;return{tint:a.tint.map((v,i)=>mix(v,b.tint[i],k))}}
// ---- герои: холст → карточка в мире
const csc=new T.Scene(),pool=[],blobT=X.blob();
const CV=`uniform vec4 cr;varying vec2 v,vf;varying float vz;void main(){v=uv;vf=cr.xy+uv*cr.zw;vec4 p=modelViewMatrix*vec4(position,1.);vz=-p.z;gl_Position=projectionMatrix*p;}`;
const CF=`varying vec2 v,vf;varying float vz;uniform sampler2D tC,tD;uniform vec2 res;uniform vec3 tint,gc;uniform vec3 gp;uniform float asp;
float Z(vec2 u){float d=texture2D(tD,u).x*2.-1.;return 2.*.1*400./(400.1-d*399.9);}
void main(){vec4 c=texture2D(tC,v);if(c.a<.004)discard;vec2 u=gl_FragCoord.xy/res;float k=smoothstep(-.10,.0,Z(u)-vz+.06);c*=k;float d=length((vf-gp.xy)*vec2(asp,1.));vec3 l=tint+gc*exp(-d*d*gp.z);gl_FragColor=vec4(min(c.rgb*l,vec3(c.a)),c.a);}`;
function actor(){const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.premultiplyAlpha=true;
 const m=new T.ShaderMaterial({vertexShader:CV,fragmentShader:CF,transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{cr:V(new T.Vector4(0,0,1,1)),tC:V(t),tD:dof.tD,res:V(new T.Vector2(W,H)),tint:V(new T.Vector3()),gc:V(new T.Vector3()),gp:V(new T.Vector3()),asp:V(1)}});
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),m);mesh.frustumCulled=false;csc.add(mesh);
 const sc=document.createElement('canvas');sc.width=256;sc.height=320;const st=new T.CanvasTexture(sc);const bl=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));bl.rotation.x=-Math.PI/2;scene.add(bl);
 return{c,x,t,mesh,m,sc,sx:sc.getContext('2d',{willReadFrequently:true}),st,bl}}
const SW=256,SH=320,vv=new T.Vector3(),FW=9,FH=8.4;let qq; // холст героя в «головах» (R=1): ширина, высота от земли
function place(a,o,L,tan){const u=o.u,w=FW*u,h=FH*u;const p=new T.Vector3(o.x,o.y??0,o.z);const d=cam.position.distanceTo(p),pp=Math.min(300,H/(2*tan*d)*u); // пикселей на R
 const k=Math.max(18,pp),lw=Math.max(.052,2.2*W/1920/k),q=a.sx;
 // 1) маленький рисунок: он же даёт тень и границы фигуры
 q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,SW,SH);q.setTransform(SW/FW,0,0,SH/FH,SW/2,(FH-.5)*SH/FH);q.lineJoin=q.lineCap='round';o.draw(q,{lw});a.st.needsUpdate=true;
 const px=new Uint32Array(q.getImageData(0,0,SW,SH).data.buffer);let x0=SW,x1=-1,y0=SH,y1=-1;for(let y=0,i=0;y<SH;y++)for(let x=0;x<SW;x++,i++)if(px[i]>>>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const pad=2+(o.blur?o.blur*3*W/1920/k*SW/FW:0);x0=(x0-pad)/SW;x1=(x1+1+pad)/SW;y0=(y0-pad)/SH;y1=(y1+1+pad)/SH;
 // 2) что из карточки попадает в кадр
 const yaw=Math.atan2(cam.position.x-p.x,cam.position.z-p.z),cy=Math.cos(yaw),sy=Math.sin(yaw),at=(u,v)=>vv.set(p.x+(u-.5)*w*cy,p.y+h*(1-v)-.5*o.u,p.z-(u-.5)*w*sy);{const n=32;let a0=9,a1=-9,b0=9,b1=-9;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){at(i/n,j/n).project(cam);if(Math.abs(vv.x)<1.02&&Math.abs(vv.y)<1.02){a0=Math.min(a0,i-1.5);a1=Math.max(a1,i+1.5);b0=Math.min(b0,j-1.5);b1=Math.max(b1,j+1.5)}}x0=Math.max(0,x0,a0/n);x1=Math.min(1,x1,a1/n);y0=Math.max(0,y0,b0/n);y1=Math.min(1,y1,b1/n)}
 const see=x1>x0&&y1>y0,X0=see?Math.floor(x0*FW*k):0,Y0=see?Math.floor(y0*FH*k):0,cw=see?Math.ceil(x1*FW*k)-X0:2,ch=see?Math.ceil(y1*FH*k)-Y0:2;
 // 3) чистовой рисунок только этого куска
 let g=a.x;if(o.blur){a.c2??=document.createElement('canvas');a.x2??=a.c2.getContext('2d',{willReadFrequently:true});a.c2.width=cw;a.c2.height=ch;g=a.x2}
 a.c.width=cw;a.c.height=ch;if(see){g.setTransform(k,0,0,k,FW/2*k-X0,(FH-.5)*k-Y0);g.lineJoin=g.lineCap='round';o.draw(g,{lw});if(o.blur){a.x.filter=`blur(${o.blur*W/1920}px)`;a.x.drawImage(a.c2,0,0);a.x.filter='none'}}
 const u0_=X0/(FW*k),v0_=Y0/(FH*k),du=cw/(FW*k),dv=ch/(FH*k);a.m.uniforms.cr.value.set(u0_,1-v0_-dv,du,dv);
 a.t.dispose();a.t.needsUpdate=true;a.mesh.scale.set(w*du,h*dv,1);a.mesh.position.copy(at(u0_+du/2,v0_+dv/2));a.mesh.rotation.set(0,yaw,0);a.mesh.renderOrder=-d;
 a.m.uniforms.tint.value.set(...(o.tint||L.tint));a.m.uniforms.asp.value=FW/FH;const gl=o.glow;if(gl){a.m.uniforms.gc.value.set(1*gl[2],.52*gl[2],.12*gl[2]);a.m.uniforms.gp.value.set(gl[0]/FW+.5,(gl[1]+.5)/FH,gl[3]||7)}else a.m.uniforms.gc.value.set(0,0,0);
 if(!o.noShadow&&U.aN.value<4){const i=U.aN.value++;U['a'+i].value=a.st;U.aC.value[i].set(p.x,p.y+h/2-.5*u,p.z,u)}a.bl.scale.set(2.5*u,1.5*u,1);a.bl.position.set(p.x,p.y+.045,p.z);a.mesh.visible=see;a.bl.visible=!o.noShadow}
let ins;
function insert(fn,t,L,glow){if(!ins){ins=actor();ins.bl.visible=false;ins.m.vertexShader='varying vec2 v,vf;varying float vz;void main(){v=vf=uv;vz=0.;gl_Position=vec4(position.xy*2.,0.,1.);}';}
 if(ins.c.width!=W){ins.c.width=W;ins.c.height=H}const g=ins.x;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(W/1920,0,0,W/1920,0,0);g.lineJoin=g.lineCap='round';fn(g,t);ins.t.needsUpdate=true;ins.m.uniforms.tint.value.set(...L.tint);ins.m.uniforms.asp.value=16/9;if(glow){ins.m.uniforms.gc.value.set(glow[2],.55*glow[2],.14*glow[2]);ins.m.uniforms.gp.value.set(glow[0]/1920,1-glow[1]/1080,glow[3]||5)}else ins.m.uniforms.gc.value.set(0,0,0);ins.mesh.visible=true;ins.mesh.renderOrder=100}
window.DUR=DUR;
// замер по частям: ?prof
const TM=window.TM={},pf=Q.has('prof'),p1=new Float32Array(4),p2=new Uint8Array(4);let LT=0;const mk=n=>{if(!pf)return;const gl=r.getContext(),rt=r.getRenderTarget(),fl=rt&&rt.texture.type==T.HalfFloatType;if(!(rt&&rt.samples))gl.readPixels(0,0,1,1,gl.RGBA,fl?gl.FLOAT:gl.UNSIGNED_BYTE,fl?p1:p2);const q=performance.now();TM[n]=(TM[n]||0)+q-LT;LT=q};
let wKey='',sKey='';sun.shadow.autoUpdate=false;U.aW.value.set(FW,FH);
window.frame=t=>{LT=performance.now();const S=shotAt(t),L=mood(S.mood),SK=setSets(S,t);yard.visible=!S.set||!!S.yard;flora.visible=!['rugby','show','zoo','bridge'].includes(S.set);setDoor(S.door??0);town.visible=!!S.town;TWIN[0].color.set('#ffd27a').multiplyScalar(S.mood[0]=='sun'?.55:1.5);room.visible=!!S.room;if(S.room)setRoom(S.rdoor??0,S.fall||0,!S.noparty,S.stormy);cakeFlame.visible=!S.noflame;cakeFlame.scale.set(1+.12*Math.sin(t*31),1.9+.3*Math.sin(t*23),1);dress.visible=!S.clear;for(const[g,q]of[[crate,S.crate],[hay,S.hay]]){g.visible=!!q;if(q){g.position.set(q[0],q[1],q[2]);g.rotation.set(0,q[3]||0,q[5]||0);const z=q[4]||[1,1];g.scale.set(z[0],z[1],z[0])}}{const b=S.room||S.indoor?6.5:S.sb||17,sc=sun.shadow.camera;if(sc.right!=b){Object.assign(sc,{left:-b,right:b,top:b,bottom:-b});sc.updateProjectionMatrix();sKey=''}}if(room.userData.dust)room.userData.dust.position.set(.12*Math.sin(t*.3),.1*Math.sin(t*.37),.1*Math.cos(t*.23));const c=S.cam;cam.position.set(...c.p);cam.up.set(Math.sin(c.roll||0),Math.cos(c.roll||0),0);cam.fov=c.fov||30;cam.lookAt(...c.l);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const tan=Math.tan(cam.fov*Math.PI/360);pAO.uniforms.tf.value=tan;const f=S.sc||[.5,0,0];sun.target.position.set(...f);fill.position.z=S.flip?-4:4;if(S.flip)fill.intensity*=1.5;sun.position.set(f[0]+sun.userData.p[0]*2,f[1]+sun.userData.p[1]*2,f[2]+sun.userData.p[2]*2);
 dof.foc.value=c.foc||7;dof.mx.value=(c.blur||0)*Ww/1920;dof.ap.value=(c.ap??(c.blur||0)*2.2)*Ww/1920;fire.intensity=S.fire||0;
 pool.forEach(a=>a.mesh.visible=a.bl.visible=false);U.aN.value=0;U.aL.value.copy(sun.position).sub(sun.target.position).normalize();
 const sk=[...sun.position.toArray(),...f,S.door,S.town,S.room,S.rdoor,S.fall,S.clear,S.crate,S.hay,SK].join();if(sk!=sKey){sun.shadow.needsUpdate=true;sKey=sk}if(ins)ins.mesh.visible=false;
 if(!noChar){(S.actors||[]).forEach((o,i)=>{if(!pool[i])pool[i]=actor();place(pool[i],o,L,tan)});if(S.insert)insert(S.insert,t,S.itint?{tint:S.itint}:L,S.iglow)}
 mk('рисунок героев');
 // фон стоит и на нём нет теней от героев → не пересчитываем (ветер замирает на начале плана, в размытии не видно)
 const still=!(S.actors||[]).length&&dof.mx.value>=20*Ww/1920,key=still?JSON.stringify([c,S.door,S.town,S.room,S.rdoor,S.noparty,S.stormy,S.fall,S.clear,S.crate,S.hay,S.mood,S.fire||0,S.t0,SK]):'';U.time.value=(still?S.t0:t)+20;
 if(!still||key!=wKey){r.setRenderTarget(A);r.clear();r.render(scene,cam);pass(pAO,AO);mk('3D-мир');pass(pE,E);mk('цвет');if(dof.mx.value>.5)pass(pB,B);mk('размытие');pass(pC,G);mk('сведение')}
 wKey=key;pass(pU,C);r.render(csc,cam);mk('вывод героев');
 pass(pD,D);for(let i=0;i<2;i++){blur.uniforms.tA.value=D.texture;blur.uniforms.dir.value.set(4*(1+i)/W,0);pass(blur,D2);blur.uniforms.tA.value=D2.texture;blur.uniforms.dir.value.set(0,4*(1+i)/H);pass(blur,D)}
 const F=fin.uniforms;F.t.value=t;F.rain.value=S.rain||0;F.snow.value=S.snow||0;F.flash.value=S.flash||0;pass(fin,null);r.getContext().finish();mk('свечение, осадки');return r.info.render.triangles};
window.grab=(q=.96)=>r.domElement.toDataURL('image/jpeg',q);window.READY=1;
