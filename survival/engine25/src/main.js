import * as T from 'three';import{scene,build,U,SKY,sun,hemi,fire,glass,FIRE,hgt}from'./world.js';import*as X from'./tex.js';import{cl,mix,ss,K}from'./util.js';
import{shotAt,DUR}from'./shots.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1920),H=W*9/16,noChar=Q.has('nochar');
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=false;document.body.appendChild(r.domElement);
build();
const cam=new T.PerspectiveCamera(35,16/9,.1,400);
const RT=(w,h,o)=>new T.WebGLRenderTarget(w,h,{type:T.UnsignedByteType,depthBuffer:false,...o});
const A=RT(W,H,{type:T.HalfFloatType,depthBuffer:true,samples:4});A.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
const AO=RT(W/2,H/2),B=RT(W/2,H/2,{type:T.HalfFloatType}),C=RT(W,H),D=RT(W/4,H/4),D2=RT(W/4,H/4);
const fsc=new T.Scene(),fcam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;fsc.add(quad);
const COM=`varying vec2 v;uniform sampler2D tD;uniform vec2 px;uniform float foc,ap,mx;
float Z(vec2 u){float d=texture2D(tD,u).x*2.-1.;return 2.*.1*400./(400.1-d*399.9);}
float coc(float z){return clamp((z-foc)/z*ap,-mx,mx);}`;
const P=(fs,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:COM+fs});
const V=x=>({value:x}),dof={tD:V(A.depthTexture),foc:V(5),ap:V(20),mx:V(20)};
const pAO=P(`uniform float tf;void main(){float z=Z(v);if(z>60.){gl_FragColor=vec4(1.);return;}float rnd=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.283;float o=0.;float R=.38/(z*tf);
 vec2 e=vec2(px.x*2.,0.),f=vec2(0.,px.y*2.);float zx=abs(Z(v+e)-z)<abs(Z(v-e)-z)?Z(v+e)-z:z-Z(v-e),zy=abs(Z(v+f)-z)<abs(Z(v-f)-z)?Z(v+f)-z:z-Z(v-f);
 for(int i=0;i<14;i++){float a=rnd+float(i)*2.399,q=sqrt((float(i)+.5)/14.);vec2 d=vec2(cos(a)*.5625,sin(a))*q*min(R,.12);float ex=z+zx*d.x/e.x+zy*d.y/f.y;float dz=ex-Z(v+d);o+=smoothstep(.02,.12,dz)*(1.-smoothstep(.35,.9,dz));}
 gl_FragColor=vec4(vec3(1.-o/14.),1.);}`,{tD:dof.tD,px:V(new T.Vector2(1/W,1/H)),tf:V(.3)});
const TONE=`uniform sampler2D tA,tO;uniform vec3 fogc;uniform float fogd,expo;vec3 col(vec2 u){float z=Z(u);float o=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)o+=texture2D(tO,u+(vec2(float(i),float(j))-1.5)*px*2.).x;o/=16.;vec3 c=texture2D(tA,u).rgb;c*=mix(vec3(.32,.25,.42),vec3(1.),z>60.?1.:pow(o,1.25));float f=1.-exp(-max(z-9.,0.)*fogd);if(z<290.)c=mix(c,fogc,f);return c*expo;}
vec3 tone(vec3 c){c=max(c,0.);c=c*(1.+c*.12)/(1.+c*.32);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const u0={...dof,tA:V(A.texture),tO:V(AO.texture),px:pAO.uniforms.px,fogc:V(new T.Color()),fogd:V(.004),expo:V(1)};
const pB=P(TONE+`void main(){float c0=coc(Z(v)),R=max(abs(c0),mx*.35);vec3 s=col(v);float w=1.;for(int i=0;i<44;i++){float q=sqrt((float(i)+.5)/44.),a=float(i)*2.399963;vec2 u=v+vec2(cos(a),sin(a))*q*mx*px;float cz=coc(Z(u));float ww=smoothstep(q*mx-1.5,q*mx+1.5,cz<0.?-cz:min(cz,max(abs(c0),cz<c0?cz:c0)));if(ww>0.){vec3 k=col(u);ww*=1.+dot(k,vec3(.4));s+=k*ww;w+=ww;}}gl_FragColor=vec4(s/w,1.);}`,u0);
const pC=P(TONE+`uniform sampler2D tB;void main(){float z=Z(v),c=abs(coc(z));vec3 a=col(v),b=texture2D(tB,v).rgb;float near=0.;for(int i=0;i<8;i++){float g=float(i)*.785;near=max(near,-coc(Z(v+vec2(cos(g),sin(g))*mx*.5*px)));}gl_FragColor=vec4(tone(mix(a,b,smoothstep(.6,2.4,max(c,near)))),1.);}`,{...u0,tB:V(B.texture)});
const pD=P(`uniform sampler2D tA;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=texture2D(tA,v+(vec2(float(i),float(j))-1.5)*px).rgb;c/=16.;gl_FragColor=vec4(c*smoothstep(.72,1.05,max(c.r,max(c.g,c.b))),1.);}`,{tA:V(C.texture),px:pAO.uniforms.px,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const blur=P(`uniform sampler2D tA;uniform vec2 dir;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/36.);c+=texture2D(tA,v+dir*float(i)).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}`,{tA:V(null),dir:V(new T.Vector2()),px:pAO.uniforms.px,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const fin=P(`uniform sampler2D tA,tB;uniform float rain,snow,t,vig,flash,bl;uniform vec3 grade;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
void main(){vec3 c=texture2D(tA,v).rgb+texture2D(tB,v).rgb*bl;vec2 a=vec2(v.x*1.7778,v.y);
 if(rain>0.)for(int l=0;l<3;l++){float s=1.+float(l)*.9;vec2 p=a*vec2(34.*s,2.6*s);p.x+=a.y*4.*s;float id=floor(p.x);p.y+=t*(9.+2.*float(l))+h(vec2(id,float(l)))*20.;float cy=floor(p.y);float k=h(vec2(id,cy+float(l)*7.));vec2 q=fract(p);float st=smoothstep(.07/s+.05,0.,abs(q.x-.5))*smoothstep(0.,.35,q.y)*smoothstep(.62,.35,q.y)*step(1.-.42*rain,k);c=mix(c,vec3(.86,.92,1.),st*(.42-.1*float(l)));}
 if(snow>0.)for(int l=0;l<5;l++){float s=5.+float(l)*4.5;vec2 p=a*s;p.x+=t*(4.6+float(l)*.7)+sin(t*1.3+float(l))*.4;p.y+=t*(2.4+float(l)*.3);vec2 id=floor(p),q=fract(p)-.5;float k=h(id+float(l)*13.);q-=vec2(h(id+3.)-.5,h(id+9.)-.5)*.6;q.x-=q.y*.8;float rr=.05+.11*h(id+5.);c=mix(c,vec3(.93,.96,1.),smoothstep(rr,rr*.35,length(q*vec2(.75,1.)))*step(.45,k)*snow*(.85-.1*float(l)));}
 float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.1)*grade;c=mix(c,c*c*(3.-2.*c),.22);vec2 e=v-.5;c*=1.-vig*smoothstep(.25,.85,length(e*vec2(1.1,1.)));c+=flash;gl_FragColor=vec4(c,1.);}`,{tA:V(C.texture),tB:V(D.texture),rain:V(0),snow:V(0),t:V(0),vig:V(.3),flash:V(0),bl:V(.35),grade:V(new T.Vector3(1,1,1)),px:pAO.uniforms.px,tD:dof.tD,foc:dof.foc,ap:dof.ap,mx:dof.mx});
const pass=(m,t)=>{quad.material=m;r.setRenderTarget(t);r.render(fsc,fcam)};
// настроения: солнце, дождь, ночная метель
const c3=(...a)=>a.map(x=>new T.Color(x));
const MOOD={sun:{s:c3('#ffe2ae')[0],si:5.4,h:c3('#a9c6ff')[0],hg:c3('#8c7a48')[0],hi:2.1,sky:c3('#1c62c8','#9fd0f5','#ffffff'),cov:.5,fog:c3('#a9cdea')[0],fd:.0024,ex:1.12,gl:c3('#ffbf6a')[0],gi:.75,wet:0,snow:0,tint:[1.02,1,.97],pos:[9,11,7.5],vig:.22,bl:.3},
 rain:{s:c3('#9fb4e0')[0],si:1.0,h:c3('#8ea6dc')[0],hg:c3('#4a5570')[0],hi:2.7,sky:c3('#2c3a5c','#6d7fa6','#7f8db0'),cov:.8,fog:c3('#7487b0')[0],fd:.017,ex:1.95,gl:c3('#ffb050')[0],gi:1.5,wet:1,snow:0,tint:[.72,.79,1.03],pos:[9,11,7.5],vig:.34,bl:.4},
 snow:{s:c3('#7f9ae8')[0],si:2.0,h:c3('#5c78c8')[0],hg:c3('#3a4878')[0],hi:2.5,sky:c3('#0c1534','#2f437c','#3d5088'),cov:.7,fog:c3('#33477f')[0],fd:.02,ex:.95,gl:c3('#ffb050')[0],gi:1.8,wet:0,snow:1,tint:[.52,.62,.98],pos:[-6,11,8],vig:.42,bl:.6}};
const lerpC=(a,b,k)=>a.clone().lerp(b,k);
function mood(m){const a=MOOD[m[0]],b=MOOD[m[1]||m[0]],k=m[2]||0,n=q=>mix(a[q],b[q],k);sun.color=lerpC(a.s,b.s,k);sun.intensity=n('si');hemi.color=lerpC(a.h,b.h,k);hemi.groundColor=lerpC(a.hg,b.hg,k);hemi.intensity=n('hi');SKY.a.value=lerpC(a.sky[0],b.sky[0],k);SKY.b.value=lerpC(a.sky[1],b.sky[1],k);SKY.c.value=lerpC(a.sky[2],b.sky[2],k);SKY.cov.value=n('cov');u0.fogc.value=lerpC(a.fog,b.fog,k);u0.fogd.value=n('fd');u0.expo.value=n('ex');glass.color=lerpC(a.gl,b.gl,k).multiplyScalar(n('gi'));U.wet.value=n('wet');U.snow.value=n('snow');fin.uniforms.vig.value=n('vig');fin.uniforms.bl.value=n('bl');const p=k<.5?a.pos:b.pos;sun.userData.p=p;return{tint:a.tint.map((v,i)=>mix(v,b.tint[i],k))}}
// ---- герои: холст → карточка в мире
const csc=new T.Scene(),pool=[],blobT=X.blob();
const CV=`varying vec2 v;varying float vz;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);vz=-p.z;gl_Position=projectionMatrix*p;}`;
const CF=`varying vec2 v;varying float vz;uniform sampler2D tC,tD;uniform vec2 res;uniform vec3 tint,gc;uniform vec3 gp;uniform float asp;
float Z(vec2 u){float d=texture2D(tD,u).x*2.-1.;return 2.*.1*400./(400.1-d*399.9);}
void main(){vec4 c=texture2D(tC,v);if(c.a<.004)discard;vec2 u=gl_FragCoord.xy/res;float k=smoothstep(-.10,.0,Z(u)-vz+.06);c*=k;float d=length((v-gp.xy)*vec2(asp,1.));vec3 l=tint+gc*exp(-d*d*gp.z);gl_FragColor=vec4(min(c.rgb*l,vec3(c.a)),c.a);}`;
function actor(){const c=document.createElement('canvas'),x=c.getContext('2d');const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.premultiplyAlpha=true;
 const m=new T.ShaderMaterial({vertexShader:CV,fragmentShader:CF,transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{tC:V(t),tD:dof.tD,res:V(new T.Vector2(W,H)),tint:V(new T.Vector3()),gc:V(new T.Vector3()),gp:V(new T.Vector3()),asp:V(1)}});
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),m);mesh.frustumCulled=false;csc.add(mesh);
 const sc=document.createElement('canvas');sc.width=256;sc.height=320;const st=new T.CanvasTexture(sc);const sh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:st,alphaTest:.5,colorWrite:false,depthWrite:false,side:T.DoubleSide}));sh.castShadow=true;scene.add(sh);
 const bl=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));bl.rotation.x=-Math.PI/2;scene.add(bl);
 return{c,x,t,mesh,m,sc,sx:sc.getContext('2d'),st,sh,bl}}
const FW=9,FH=8.4; // холст героя в «головах» (R=1): ширина, высота от земли
function place(a,o,L,tan){const u=o.u,w=FW*u,h=FH*u;const p=new T.Vector3(o.x,o.y??0,o.z);const d=cam.position.distanceTo(p),pp=Math.min(300,H/(2*tan*d)*u); // пикселей на R
 const k=Math.max(18,pp);a.c.width=Math.ceil(FW*k);a.c.height=Math.ceil(FH*k);const g=a.x;g.setTransform(k,0,0,k,FW/2*k,(FH-.5)*k);g.lineJoin=g.lineCap='round';if(o.blur)g.filter=`blur(${o.blur*W/1920}px)`;o.draw(g,{lw:Math.max(.052,2.2*W/1920/k)});g.filter='none';
 a.t.dispose();a.t.needsUpdate=true;const yaw=Math.atan2(cam.position.x-p.x,cam.position.z-p.z);a.mesh.scale.set(w,h,1);a.mesh.position.set(p.x,p.y+h/2-.5*u,p.z);a.mesh.rotation.set(0,yaw,0);a.mesh.renderOrder=-d;
 a.m.uniforms.tint.value.set(...(o.tint||L.tint));a.m.uniforms.asp.value=FW/FH;const gl=o.glow;if(gl){a.m.uniforms.gc.value.set(1*gl[2],.52*gl[2],.12*gl[2]);a.m.uniforms.gp.value.set(gl[0]/FW+.5,(gl[1]+.5)/FH,gl[3]||7)}else a.m.uniforms.gc.value.set(0,0,0);
 a.sx.clearRect(0,0,256,320);a.sx.drawImage(a.c,0,0,256,320);a.st.needsUpdate=true;const sp=sun.userData.p;a.sh.scale.set(w,h,1);a.sh.position.copy(a.mesh.position);a.sh.rotation.y=Math.atan2(sp[0],sp[2]);a.bl.scale.set(2.5*u,1.5*u,1);a.bl.position.set(p.x,p.y+.045,p.z);a.mesh.visible=true;a.sh.visible=a.bl.visible=!o.noShadow}
let ins;
function insert(fn,t,L,glow){if(!ins){ins=actor();ins.sh.visible=ins.bl.visible=false;ins.m.vertexShader='varying vec2 v;varying float vz;void main(){v=uv;vz=0.;gl_Position=vec4(position.xy*2.,0.,1.);}';}
 ins.c.width=W;ins.c.height=H;const g=ins.x;g.setTransform(W/1920,0,0,W/1920,0,0);g.lineJoin=g.lineCap='round';fn(g,t);ins.t.dispose();ins.t.needsUpdate=true;ins.m.uniforms.tint.value.set(...L.tint);ins.m.uniforms.asp.value=16/9;if(glow){ins.m.uniforms.gc.value.set(glow[2],.55*glow[2],.14*glow[2]);ins.m.uniforms.gp.value.set(glow[0]/1920,1-glow[1]/1080,glow[3]||5)}else ins.m.uniforms.gc.value.set(0,0,0);ins.mesh.visible=true;ins.mesh.renderOrder=100}
window.DUR=DUR;
window.frame=t=>{const S=shotAt(t),L=mood(S.mood);U.time.value=t+20;const c=S.cam;cam.position.set(...c.p);cam.up.set(Math.sin(c.roll||0),Math.cos(c.roll||0),0);cam.fov=c.fov||30;cam.lookAt(...c.l);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const tan=Math.tan(cam.fov*Math.PI/360);pAO.uniforms.tf.value=tan;const f=S.sc||[.5,0,0];sun.target.position.set(...f);sun.position.set(f[0]+sun.userData.p[0]*2,f[1]+sun.userData.p[1]*2,f[2]+sun.userData.p[2]*2);
 dof.foc.value=c.foc||7;dof.mx.value=(c.blur||0)*W/1920;dof.ap.value=(c.ap??(c.blur||0)*2.2)*W/1920;fire.intensity=S.fire||0;
 pool.forEach(a=>a.mesh.visible=a.sh.visible=a.bl.visible=false);if(ins)ins.mesh.visible=false;
 if(!noChar){(S.actors||[]).forEach((o,i)=>{if(!pool[i])pool[i]=actor();place(pool[i],o,L,tan)});if(S.insert)insert(S.insert,t,S.itint?{tint:S.itint}:L,S.iglow)}
 r.setRenderTarget(A);r.clear();r.render(scene,cam);pass(pAO,AO);if(dof.mx.value>.5)pass(pB,B);pass(pC,C);r.setRenderTarget(C);r.render(csc,cam);
 pass(pD,D);for(let i=0;i<2;i++){blur.uniforms.tA.value=D.texture;blur.uniforms.dir.value.set(4*(1+i)/W,0);pass(blur,D2);blur.uniforms.tA.value=D2.texture;blur.uniforms.dir.value.set(0,4*(1+i)/H);pass(blur,D)}
 const F=fin.uniforms;F.t.value=t;F.rain.value=S.rain||0;F.snow.value=S.snow||0;F.flash.value=S.flash||0;pass(fin,null);r.getContext().finish();return r.info.render.triangles};
window.grab=(q=.96)=>r.domElement.toDataURL('image/jpeg',q);window.READY=1;
