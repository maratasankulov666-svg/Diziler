// engine3: кинокартинка для 2D. Герои рисуются canvas'ом в две карты (цвет + нормали), WebGL освещает их костром и Луной,
// фон (небо, Луна, горы, озеро, снег), огонь и горение — шейдеры; потом размытие по глубине, свечение, цветокоррекция, зерно.
export const W = 1920, H = 1080;
let g, cv, quad; const progs = {}, tex = {};
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; out vec4 o; const vec2 R=vec2(1920.,1080.);
uniform float t; uniform vec3 cam; uniform vec4 fire; uniform vec3 fcol; uniform float fpow; uniform vec4 moon; uniform float green;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
float fb3(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
vec2 px(){return vec2(gl_FragCoord.x,1080.-gl_FragCoord.y);}
vec2 lay(vec2 s,float d){return (s-R*.5)/pow(cam.z,d)+R*.5+cam.xy*d;}
`;
const VS = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = {
moonGen: `void main(){vec2 p=(gl_FragCoord.xy/1200.)*2.-1.;p.y=-p.y;float r=length(p);vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));vec2 q=p/(1.+n.z*.55)*1.6;
 float mar=smoothstep(.44,.62,fb(q*2.1+vec2(3.7,1.3))*.75+fb(q*5.+9.)*.3);float hh=fb(q*9.)*.5+fb(q*26.)*.22;vec2 dn=vec2(0.);float rim=0.;
 for(int k=0;k<5;k++){float s=2.6*pow(1.75,float(k));vec2 c=q*s+float(k)*7.3,i=floor(c);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 j=i+vec2(x,y);float e=h1(j+3.1);if(e<.42)continue;vec2 w=j+.5+(vec2(h1(j),h1(j+9.7))-.5)*.7;float rr=.12+.3*h1(j+5.5)*e;vec2 v=c-w;float d=length(v)/rr;if(d<1.7){float bowl=smoothstep(1.02,.7,d)*d;float out1=smoothstep(1.7,1.,d)*step(1.,d);dn+=normalize(v+1e-4)*(-bowl*1.1+out1*.55)*(k<2?1.:.7);rim+=smoothstep(.16,0.,abs(d-1.))*.35;}
  float ray=smoothstep(.93,1.,e)*exp(-d*.5)*(.5+.5*sin(atan(v.y,v.x)*11.+e*40.));rim+=ray*.4*step(1.,d);}}
 vec3 L=normalize(vec3(-.38,-.42,.8));vec3 nn=normalize(n+vec3(dn*.55,0.)+vec3(fb(q*30.)-.5,fb(q*30.+50.)-.5,0.)*.35);float li=max(0.,dot(nn,L));li=mix(li,.62,.25);
 vec3 alb=mix(vec3(.93,.92,.88),vec3(.50,.53,.62),mar*.85)*(.72+hh*.5)+rim*.12;vec3 col=alb*(li*1.25+.06);col*=mix(1.,.72,smoothstep(.55,1.,r));
 float a=smoothstep(1.,.992,r);o=vec4(col*a,a);}`,
bg: `uniform sampler2D mt,sh; uniform float shore,hz,snowy; uniform vec3 haze;
 float ridge(float x,float s){float v=0.,a=.5,f=1.;for(int i=0;i<6;i++){v+=a*(1.-abs(2.*ns(vec2(x*f,s+float(i)*3.))-1.));a*=.52;f*=2.03;}return v;}
 vec3 sky(vec2 s){vec2 p=lay(s,.05);float y=clamp(p.y/hz,0.,1.);vec3 c=mix(vec3(.018,.028,.085),vec3(.06,.12,.30),pow(y,1.2));c=mix(c,vec3(.20,.32,.56),pow(y,4.)*.8);
  vec2 m=lay(s,.07)-moon.xy;float d=length(m)/moon.z;vec2 st=floor(p/9.),sf=fract(p/9.)-.5;float sr=h1(st);if(sr>.972&&d>1.05)c+=vec3(.8,.88,1.)*smoothstep(.10+.22*h1(st+7.),.0,length(sf-(vec2(h1(st+2.),h1(st+5.))-.5)*.4))*(sr-.972)*42.*(.55+.45*sin(t*(1.+sr*3.)+sr*900.))*(1.-y*.7);
  c+=vec3(.42,.55,.85)*(.40*exp(-max(d-1.,0.)*2.6)+.16*exp(-max(d-1.,0.)*.8))*moon.w;
  if(d<1.02){vec4 M=texture(mt,vec2(m.x,m.y)/moon.z*.5+.5);c=mix(c,pow(M.rgb,vec3(1.35))*vec3(.93,.95,1.0)*moon.w+vec3(.03,.05,.1),M.a);}
  float cl=fb(vec2(p.x*.0016+t*.006,p.y*.0075)+fb3(p*.002+3.)*.7);cl=smoothstep(.52,.86,cl)*smoothstep(0.,.5,y+.15);c=mix(c,mix(vec3(.12,.17,.30),vec3(.75,.82,.98),exp(-max(d-.6,0.)*1.5)*.75),cl*.5);
  c=mix(c,haze,smoothstep(.62,1.05,y)*.55);return c;}
 vec3 mount(vec2 s,vec3 c){for(int k=0;k<3;k++){float d=.13+float(k)*.11;vec2 p=lay(s,d);float f=.0016+float(k)*.0003,sd=float(k)*17.+2.;float hh=hz+18.-(ridge(p.x*f,sd)-.36)*(420.-float(k)*70.)+float(k)*22.;if(p.y>hh){float dy=p.y-hh;
   float e=6.;vec2 mq=vec2(p.x+dy*.35,dy*1.25)*.011+sd;float r0=fb(mq)+abs(fb3(mq*.45)-.5),r1=fb(mq+vec2(.05,-.02))+abs(fb3(mq*.45+vec2(.05,-.02))-.5);float fc=smoothstep(.36,.62,(r1-r0)*13.+.5);float sn=smoothstep(.36,.62,fb(vec2(p.x*.011+dy*.006,dy*.016)+sd)+.30-dy*.0011);
   float ml=exp(-abs(lay(s,.07).x-moon.x)/moon.z*.55);vec3 rock=mix(vec3(.05,.08,.16),vec3(.13,.19,.32),fc),snw=mix(vec3(.17,.25,.43),vec3(.55,.66,.88),fc*(.35+.65*ml));vec3 q=mix(rock,snw,sn*.85);q+=vec3(.55,.68,.95)*exp(-dy*.16)*ml*.65;
   q=mix(q,haze,clamp(.52-float(k)*.17+smoothstep(0.,210.,dy)*.28,0.,.9));c=q;}}return c;}
 void main(){vec2 s=px();vec3 c=mount(s,sky(s));
  vec2 pg=lay(s,.36);float hy=hz+26.;
  if(pg.y>hy){float dp=(pg.y-hy);float per=1./(dp+14.);vec2 w=vec2((pg.x-960.)*per*1.5,per*620.);float r1=ns(vec2(w.x*3.+t*.3,w.y*3.6-t*.5))-.5,r2=ns(vec2(w.x*9.-t*.5,w.y*9.+t*.8))-.5;
   vec2 rs=s;float zz=pow(cam.z,.36);float hs=s.y-dp*zz;rs.y=hs-dp*zz*1.35-6.;rs.x+=(r1*26.+r2*12.)*(1.+dp*.02);rs.y+=(r1*46.+r2*20.)*(dp*.012+.1);vec3 rf=mount(rs,sky(rs));
   vec3 wc=mix(rf*.72,vec3(.02,.05,.11),.22+.2*smoothstep(0.,260.,dp));float mx=abs(lay(s,.07).x-moon.x)/moon.z;wc+=vec3(.8,.88,1.)*smoothstep(.12,.46,r1+r2*.6)*exp(-mx*mx*2.6)*.95;
   float fl=smoothstep(.585,.60,fb(vec2(w.x*.9+4.3,w.y*1.35+2.)))*smoothstep(4.,30.,dp);wc=mix(wc,vec3(.36,.47,.66)*(1.+.3*r2),fl*.8);wc=mix(wc,haze,.75*exp(-dp*.035));
   vec2 fp=s-fire.xy;wc+=fcol*fpow*exp(-abs(fp.x+r1*30.)*.006)*.18*smoothstep(-.1,.4,r2+r1);c=wc;}
  vec2 p=lay(s,.92);float sy=shore+(fb(vec2(p.x*.0042,2.))-.5)*70.;if(p.y>sy){float dy=p.y-sy;float per=1.+dy*.004;vec2 q=vec2((p.x-960.)/per*.62,dy/per*1.5);float e=2.5;float a=fb(q*.013+7.)+fb(q*.05)*.25,bx=fb((q+vec2(e*3.,0))*.013+7.)+fb((q+vec2(e,0))*.05)*.25-a,by=fb((q+vec2(0,e*3.))*.013+7.)+fb((q+vec2(0,e))*.05)*.25-a;
   vec3 n=normalize(vec3(-bx*9.,-1.,-by*9.));vec3 base=mix(vec3(.42,.52,.74),vec3(.52,.62,.84),clamp(a*.9,0.,1.));float rk=smoothstep(.745,.76,fb(q*.021+31.));base=mix(base,vec3(.10,.12,.18),rk*.85);
   float ml=clamp(.55+by*7.+bx*2.,0.,1.3);vec3 cc=base*(.18+.40*ml);vec2 fd=(s-fire.zw)/cam.z*vec2(1.,2.5);float D=length(fd);vec2 dr=fd/(D+1.);float lam=clamp(.62-(bx*dr.x+by*dr.y)*6.5,0.,1.6);float shd=texture(sh,vec2(s.x,1080.-s.y)/R).r;
   cc+=base*fcol*fpow*2.1*lam*(1./(1.+D*D*.0000135))*(1.-shd*.85);cc*=1.-shd*.42;vec2 gp=floor(q*1.1);float gl=step(.9965,h1(gp))*pow(.5+.5*sin(t*2.+h1(gp+3.)*60.),6.);cc+=gl*(fcol*fpow*.9/(1.+D*D*.00002)+vec3(.35,.45,.7)*.5);cc+=vec3(.45,.58,.85)*exp(-dy*.13)*.32;c=cc;}
  float fg=fb3(vec2(s.x*.0021+t*.035,s.y*.006-t*.01)+cam.x*.0006);c=mix(c,haze*1.05,smoothstep(.45,.95,fg)*.32*smoothstep(260.,0.,abs(pg.y-hy-60.)));
  o=vec4(c,1.);}`,
shade: `uniform sampler2D A,N; uniform vec3 amb,rimc; uniform vec2 rdir; uniform float fog,lz,lk; uniform vec3 haze;
 void main(){vec2 u=gl_FragCoord.xy/R;vec4 a=texture(A,u);if(a.a<.003)discard;vec3 al=pow(a.rgb/a.a,vec3(1.55));vec4 nn=texture(N,u);vec2 n2=(nn.rg/max(nn.a,.01)*2.-1.);n2.y=n2.y;float em=nn.b/max(nn.a,.01);vec3 n=vec3(n2,sqrt(max(.03,1.-dot(n2,n2))));vec2 s=px();
  vec3 l=vec3(fire.xy-s,lz*cam.z);float D=length(l)/cam.z;l=normalize(l);float d=dot(n,l);float cel=smoothstep(-.06,.16,d)*.45+smoothstep(.40,.60,d)*.38+max(d,0.)*.42;float at=fpow*lk/(1.+D*D*.0000042);
  vec3 c=al*(amb*(1.-.32*n.y)+fcol*cel*at);float ed=1.-n.z;float rm=smoothstep(.30,.62,ed*max(0.,dot(normalize(n2+1e-4),rdir)));c+=rimc*rm*(.25+al*.9);float fr=smoothstep(.42,.75,ed*max(0.,dot(normalize(n2+1e-4),normalize(fire.xy-s+1e-3))));c+=fcol*fr*at*.55*(.2+al);
  float sp=pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),24.);c+=fcol*sp*at*.10;c=mix(c,a.rgb/a.a*1.25,em);c=mix(c,haze,fog);o=vec4(c*a.a,a.a);}`,
fire: `uniform vec4 box; uniform float seed;
 void main(){vec2 s=px();vec2 p=vec2((s.x-box.x)/box.z,(box.y-s.y)/box.w);if(p.y<-.12||p.y>1.5||abs(p.x)>1.2)discard;float y=max(p.y,0.);float sway=(fb3(vec2(t*.9+seed,p.y*1.2))-.45)*.55*y;vec2 q=vec2(p.x-sway,p.y);
  float n1=fb(vec2(q.x*2.6+seed,q.y*2.1-t*1.9)),n2=fb(vec2(q.x*6.+n1*2.,q.y*4.2-t*3.4+seed));float wd=.44*pow(max(0.,1.-y*.86),.75)*(1.-exp(-(p.y+.12)*14.));float dd=abs(q.x)+ (n1-.45)*.55*(.25+y)+(n2-.5)*.22*(.2+y);
  float f=smoothstep(wd,wd*.12-.03,dd)*smoothstep(1.35,.35,y+n1*.35);float core=smoothstep(.35,1.,f)*smoothstep(1.,.05,y);vec3 a=mix(mix(vec3(1.4,.16,.02),vec3(2.,.72,.10),core),vec3(2.4,1.9,1.05),smoothstep(.75,1.,core));vec3 b=mix(mix(vec3(.0,.55,.16),vec3(.16,1.7,.45),core),vec3(1.4,2.4,1.5),smoothstep(.78,1.,core));
  float gm=clamp(green*1.6-y*.0-abs(p.x)*.0+(n1-.5)*.6*green*(1.-green)*4.,0.,1.);vec3 c=mix(a,b,gm);float al=min(1.,f*1.5);o=vec4(c*min(1.,f*1.35),al*.72);}`,
ticket: `uniform sampler2D T; uniform mat3 inv; uniform float burn,gl2,lit,flm; uniform vec2 org;
 float fld(vec2 u){vec2 q=u*vec2(1.62,1.);return length((q-org*vec2(1.62,1.))*vec2(1.,1.15))+ (fb(q*4.5)-.5)*.26+(fb(q*17.)-.5)*.10;}
 void main(){vec2 s=px();vec2 u=(inv*vec3(s,1.)).xy;float B=burn*2.1-.25;vec4 r=vec4(0.);bool in1=u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.;
  if(in1){float f=fld(u)-B;vec4 k=texture(T,u);if(f>0.&&k.a>.01){vec3 c=pow(k.rgb/k.a,vec3(1.35));float br=ns(vec2(u.x*3.,u.y*220.))*.16;float sw=exp(-pow((u.x+u.y*.35-gl2)*4.6,2.));c=c*(.20+br+.24*lit)+vec3(1.3,1.0,.5)*sw*.34*lit+c*fcol*fpow*(.12+.30*u.y*u.y);float ch=smoothstep(.17,.03,f);c*=mix(1.,.05,ch);float ed=smoothstep(.045,.0,f);c+=mix(vec3(2.4,1.,.2),vec3(.9,2.8,1.2),green)*ed*1.3*step(.001,burn);r=vec4(c*k.a,k.a);}}
  if(burn>.001){float ac=0.;for(int i=0;i<30;i++){float k=float(i);vec2 q=s+vec2((fb3(vec2(s.x*.010,s.y*.008+t*2.8+k*.03))-.45)*k*9.*cam.z,k*flm*cam.z);vec2 v=(inv*vec3(q,1.)).xy;if(v.x>-.01&&v.x<1.01&&v.y>-.01&&v.y<1.01){float f=fld(v)-B;float e=smoothstep(.10,.0,abs(f+.03));ac+=e*(1.-k/30.);}}
   float n=fb(vec2(s.x*.016,s.y*.010+t*3.8));float f=clamp(ac*.26*max(0.,n*3.2-.85),0.,1.6)*smoothstep(0.,.08,burn)*smoothstep(1.,.86,burn);vec3 b=mix(vec3(.0,.55,.16),vec3(.25,1.9,.55),smoothstep(.15,.7,f));b=mix(b,vec3(1.6,2.5,1.7),smoothstep(.8,1.3,f));vec3 a=mix(vec3(1.3,.2,.02),vec3(2.2,1.2,.3),smoothstep(.2,.9,f));vec3 c=mix(a,b,green)*min(f,1.);float al=min(f,1.)*.6;r=vec4(c+r.rgb*(1.-al),al+r.a*(1.-al));}
  if(r.a<.002&&r.g<.002)discard;o=r;}`,
tex: `uniform sampler2D A;uniform float k;void main(){o=texture(A,gl_FragCoord.xy/R)*k;}`,
blur: `uniform sampler2D A;uniform vec2 dir,res;void main(){vec2 u=gl_FragCoord.xy/res;vec4 c=vec4(0.);float w=0.;for(int i=-8;i<=8;i++){float f=float(i)/8.;float k=exp(-f*f*2.6);c+=texture(A,u+dir*f)*k;w+=k;}o=c/w;}`,
bright: `uniform sampler2D A;uniform vec2 res;void main(){vec3 c=texture(A,gl_FragCoord.xy/res).rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.72,1.5,l),1.);}`,
post: `uniform sampler2D A,B1,B2,B3;uniform float fade,vig,shakeA;uniform vec3 grade;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 u=gl_FragCoord.xy/R;vec2 d=(u-.5);vec3 c=vec3(texture(A,u+d*.0012).r,texture(A,u).g,texture(A,u-d*.0012).b);c+=texture(B1,u).rgb*.42+texture(B2,u).rgb*.40+texture(B3,u).rgb*.38;c*=grade;c=aces(c*1.02);c=pow(c,vec3(1./1.42));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=mix(c,c*vec3(.90,.97,1.12),(1.-l)*.45);
  c*=1.-vig*smoothstep(.32,.95,length(d*vec2(1.,.78))*1.35);c+=(h1(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;o=vec4(c*fade,1.);}`,
};
const fbos = {};
function mk(name) { const s = (ty, src) => { const x = g.createShader(ty); g.shaderSource(x, src); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(name + ': ' + g.getShaderInfoLog(x)); return x; }; const p = g.createProgram(); g.attachShader(p, s(g.VERTEX_SHADER, VS)); g.attachShader(p, s(g.FRAGMENT_SHADER, HEAD + FS[name])); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(name + g.getProgramInfoLog(p)); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = [g.getUniformLocation(p, a.name), a.type]; } return { p, u }; }
function fbo(k, w, h) { if (fbos[k]) return fbos[k]; const T = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); par(); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T, 0); return fbos[k] = { f, T, w, h }; }
const par = () => { for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); };
export function upload(k, src, flip = true) { if (!tex[k]) tex[k] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, tex[k]); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, flip); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); par(); return tex[k]; }
let U = {};                                  // общие uniform'ы кадра
function run(name, target, u, blend) { const P = progs[name] || (progs[name] = mk(name)); g.bindFramebuffer(g.FRAMEBUFFER, target ? target.f : null); g.viewport(0, 0, target ? target.w : W, target ? target.h : H); g.useProgram(P.p); if (blend) { g.enable(g.BLEND); g.blendFunc(g.ONE, blend === 'add' ? g.ONE : g.ONE_MINUS_SRC_ALPHA); } else g.disable(g.BLEND); let unit = 0; const all = { ...U, ...u };
  for (const k in P.u) { const [l, ty] = P.u[k], v = all[k]; if (v === undefined) throw new Error(name + ' нет uniform ' + k); if (ty === g.SAMPLER_2D) { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, v); g.uniform1i(l, unit++); g.activeTexture(g.TEXTURE0); } else if (ty === g.FLOAT) g.uniform1f(l, v); else if (ty === g.FLOAT_VEC2) g.uniform2fv(l, v); else if (ty === g.FLOAT_VEC3) g.uniform3fv(l, v); else if (ty === g.FLOAT_VEC4) g.uniform4fv(l, v); else if (ty === g.FLOAT_MAT3) g.uniformMatrix3fv(l, false, v); }
  g.drawArrays(g.TRIANGLES, 0, 3); }
export function init() { cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false }); if (!g) throw new Error('нет WebGL2'); g.getExtension('EXT_color_buffer_float'); g.getExtension('OES_texture_float_linear'); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); U = zero(); run('moonGen', fbo('moon', 1200, 1200), {}); return cv; }
const zero = () => ({ t: 0, cam: [0, 0, 1], fire: [960, 800, 960, 850], fcol: [1, .5, .15], fpow: 1, moon: [960, 300, 260, 1], green: 0, haze: [.16, .25, .44] });
// кадр: begin → bg → layer/fire/ticket/add … → end
export function begin(u) { U = { ...zero(), ...u }; }
function blurTo(src, dst, tmp, r) { run('blur', tmp, { A: src.T, dir: [r / W, 0], res: [tmp.w, tmp.h] }); run('blur', dst, { A: tmp.T, dir: [0, r / H], res: [dst.w, dst.h] }); }
export function bg(o, shadow, blur = 0) { const M = fbo('main', W, H); run('bg', M, { mt: fbo('moon').T, sh: upload('sh', shadow), shore: o.shore ?? 800, hz: o.hz ?? 560, snowy: 1 }); if (blur > 0) { const a = fbo('b0', W / 2, H / 2), b = fbo('b1', W / 2, H / 2); blurTo(M, a, b, blur); blurTo(a, M, b, blur * .55); } }
export function layer(p, o = {}) { const A = upload('A', p.A.canvas), N = upload('N', p.N.canvas), u = { A, N, amb: o.amb || [.20, .27, .46], rimc: o.rim || [.75, .92, 1.35], rdir: o.rdir || [0, -1], fog: o.fog || 0, lz: o.lz ?? 170, lk: o.lk ?? 1 }, M = fbo('main');
  if (o.blur) { const L = fbo('lay', W, H), a = fbo('b0', W / 2, H / 2), b = fbo('b1', W / 2, H / 2); g.bindFramebuffer(g.FRAMEBUFFER, L.f); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); run('shade', L, u); blurTo(L, a, b, o.blur); run('tex', M, { A: a.T, k: 1 }, 'over'); } else run('shade', M, u, 'over'); }
export const fireQ = (box, o = {}) => { if (o.blur) { const L = fbo('lay', W, H), a = fbo('b0', W / 2, H / 2), b = fbo('b1', W / 2, H / 2); g.bindFramebuffer(g.FRAMEBUFFER, L.f); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); run('fire', L, { box, seed: o.seed || 0 }); blurTo(L, a, b, o.blur); run('tex', fbo('main'), { A: a.T, k: 1 }, 'over'); } else run('fire', fbo('main'), { box, seed: o.seed || 0 }, 'over'); };
export const ticketQ = (T, inv, o) => run('ticket', fbo('main'), { T, inv, burn: o.burn || 0, gl2: o.gleam ?? -1, lit: o.lit ?? 1, org: o.org || [0, 1], flm: o.flm || 5 }, 'over');
export const add = (canvas, k = 1) => run('tex', fbo('main'), { A: upload('add', canvas), k }, 'add');
export function end(o = {}) { const M = fbo('main'), q1 = fbo('q1', W / 4, H / 4), q1b = fbo('q1b', W / 4, H / 4), q2 = fbo('q2', W / 8, H / 8), q2b = fbo('q2b', W / 8, H / 8), q3 = fbo('q3', W / 16, H / 16 | 0), q3b = fbo('q3b', W / 16, H / 16 | 0), br = fbo('br', W / 4, H / 4);
  run('bright', br, { A: M.T, res: [W / 4, H / 4] }); blurTo(br, q1, q1b, 26); blurTo(q1, q2, q2b, 80); blurTo(q2, q3, q3b, 240); run('post', null, { A: M.T, B1: q1.T, B2: q2.T, B3: q3.T, fade: o.fade ?? 1, vig: o.vig ?? .55, shakeA: 0, grade: o.grade || [1, 1, 1] }); return cv; }
