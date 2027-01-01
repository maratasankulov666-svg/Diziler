// ОБЪЁМНАЯ КИСТЬ (25.12, STYLE_25D §17). Скелет: ладонь, 3 пальца по 3 фаланги, большой палец. Оси кисти: a — вдоль пальцев, n — куда смотрит ладонь, b — к большому пальцу.
// Всё считается в 3D и проецируется той же камерой, что и тело; порядок «ладонь / предмет / пальцы» — по глубине, поэтому хват верен с любой стороны.
import{cl,mix}from'./util.js';
const I='#2c0865',SK='#fffdfd',D=Math.PI/180;
export const v3={add:(a,b,m=1)=>[a[0]+b[0]*m,a[1]+b[1]*m,a[2]+b[2]*m],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,k)=>a.map((v,i)=>mix(v,b[i],k))};
const{add,dot,x:X,n:N}=v3;
// c — сгибы трёх фаланг (° от плоскости ладони внутрь, накопительно), sp — разведение в стороны; th — большой палец [вдоль a, к b, к n] две фаланги
const F=(c1,c2,c3,sp=0)=>({c:[c1,c2,c3],sp});
export const HP={
 relax:{f:[F(16,34,50,5),F(24,48,68,0),F(32,60,84,-5)],th:[[.8,.5,.32],[.95,.12,.3]]},
 open:{f:[F(4,8,10,15),F(2,6,8,0),F(6,10,12,-17)],th:[[.5,.86,.1],[.68,.72,.1]]},
 flat:{f:[F(4,8,12,4),F(3,8,12,0),F(5,10,14,-4)],th:[[.75,.62,.12],[.92,.36,.12]]},
 fist:{f:[F(84,168,236,1),F(86,172,240,0),F(88,174,242,-1)],th:[[.62,.5,.62],[.5,-.62,.6]]},
 wrap:{f:[F(42,108,172,3),F(44,112,176,0),F(46,114,178,-3)],th:[[.4,.42,.8],[.75,-.3,.55]]},
 over:{f:[F(10,38,60,7),F(12,42,64,0),F(14,46,68,-8)],th:[[.45,.6,.62],[.7,.2,.68]]},
 cup:{f:[F(10,24,40,6),F(10,26,42,0),F(12,28,46,-7)],th:[[.5,.8,.3],[.7,.5,.5]]},
 pinch:{f:[F(40,86,112,3),F(48,94,126,0),F(54,104,140,-3)],th:[[.62,.36,.66],[.9,-.08,.42]]},
 point:{f:[F(0,3,6,3),F(84,168,236,0),F(86,172,240,-1)],th:[[.62,.5,.62],[.56,-.5,.6]]},
 thumb:{f:[F(84,168,236,1),F(86,172,240,0),F(88,174,242,-1)],th:[[.2,.97,.05],[-.05,1,-.05]]},
 two:{f:[F(0,3,6,12),F(0,3,6,-10),F(86,172,240,-1)],th:[[.62,.5,.62],[.56,-.5,.6]]}};
const L=[.155,.125,.1],LF=[.97,1.06,.9],BY=[.125,0,-.125],R0=.094;
// смесь двух поз (раскрывается/сжимается)
export const hpMix=(A,B,k)=>({f:A.f.map((q,i)=>({c:q.c.map((v,j)=>mix(v,B.f[i].c[j],k)),sp:mix(q.sp,B.f[i].sp,k)})),th:A.th.map((v,j)=>v.map((q,m)=>mix(q,B.th[j][m],k)))});
// точка, где лежит предмет радиуса r (в единицах кисти s): от запястья
export const gripOff=(a,n,s,type,r=.1)=>{const f=type=='pinch'?[.52,.2+r*.3]:type=='wrap'?[.31,.12+r]:type=='over'||type=='cup'||type=='flat'?[.34,.12]:[.3,.12];return[0,1,2].map(i=>(a[i]*f[0]+n[i]*f[1])*s)};
const chain=(g,Q,dr)=>{g.beginPath();Q.forEach(([x,y,r0],i)=>{const r=Math.max(.008,r0+dr);g.moveTo(x+r,y);g.arc(x,y,r,0,7);if(i){const[a,b,q0]=Q[i-1],q=Math.max(.008,q0+dr),l=Math.hypot(x-a,y-b);if(l<1e-4)return;const nx=-(y-b)/l,ny=(x-a)/l;g.moveTo(a-nx*q,b-ny*q);g.lineTo(x-nx*r,y-ny*r);g.lineTo(x+nx*r,y+ny*r);g.lineTo(a+nx*q,b+ny*q);g.closePath()}})};
const sh=(g,Q,lw,LX,k=.5)=>{chain(g,Q,lw*.5);g.fillStyle=I;g.fill();chain(g,Q,-lw*.5);g.fillStyle=globalThis.SKX||SK;g.fill();g.save();chain(g,Q,-lw*.45);g.clip();const r=Q[0][2];g.beginPath();Q.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0]-LX*r*.9,q[1]+r*.85));g.lineCap='round';g.lineJoin='round';g.lineWidth=r*1.15;g.strokeStyle='rgba(196,174,226,'+k+')';g.stroke();g.restore()};
/* hand3(g,V,H,ax,{pose|type,s,lw,LX,obj,zo,phase,wig}) : V — проекция локальной точки, H — запястье, ax={a,n,b}
   obj() рисуется между слоями; phase 0 — только то, что ЗА предметом, 1 — то, что перед ним, иначе всё сразу. */
export function hand3(g,V,H,{a,n,b},o){const s=o.s,lw=o.lw*.92,ps=o.pose||HP[o.type]||HP.relax,LX=o.LX??.6,wig=o.wig||0,P=(x,y,z)=>{let p=add(add(add(H,a,x*s),b,y*s),n,z*s);return V(...p)},items=[];
 const c4=(x,y,z,r)=>{const p=P(x,y,z);return[p[0],p[1],r*s,p[2]]};
 // ладонь
 const pal=[c4(.05,.05,0,.135),c4(.3,.125,.0,.118),c4(.32,0,-.005,.122),c4(.29,-.125,.0,.118),c4(.05,-.05,0,.135),c4(.05,.05,0,.135)],pc=P(.19,0,0);
 const palm=()=>{const fill=()=>{g.beginPath();pal.slice(0,5).forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath()};chain(g,pal,lw*.5);g.fillStyle=I;g.fill();fill();g.fill();chain(g,pal,-lw*.5);g.fillStyle=globalThis.SKX||SK;g.fill();fill();g.fill();g.save();chain(g,pal,-lw*.45);g.clip();const m=P(.1,-.04,0);g.beginPath();g.ellipse(m[0]-LX*.07*s,m[1]+.1*s,.17*s,.12*s,0,0,7);g.fillStyle='rgba(196,174,226,.42)';g.fill();g.restore()};
 const zo=o.zo??1e9;items.push({z:pc[2],d:palm,palm:1});
 ps.f.forEach((f,i)=>{let x=.3,z=0,y=BY[i];const Q=[c4(x,y,z,R0*1.02)];const w=wig*Math.sin(i*1.7+1)*6;f.c.forEach((cu,j)=>{const t=(cu+w)*D,l=L[j]*LF[i];x+=Math.cos(t)*l;z+=Math.sin(t)*l;y+=Math.sin(f.sp*D)*l*Math.max(0,Math.cos(t));Q.push(c4(x,y,z,R0*(1-.05*(j+1))))});
  const dz=q=>q.reduce((t,v)=>t+v[3],0)/q.length,bend=f.c[0],A=Q.slice(0,2),B=Q.slice(1);
  const seam=()=>{if(bend>62)return;const q=c4(.2,BY[i]*.85,0,R0*.8),e=Q[1],k=.45;chain(g,[q,[mix(Q[0][0],e[0],k),mix(Q[0][1],e[1],k),R0*s*.98]],-lw*.5);g.fillStyle=globalThis.SKX||SK;g.fill()};
  // по разные стороны предмета — палец делится на основание и кончик
  const za=dz(A),zb=dz(B);if(o.obj!==undefined&&(za<zo)!=(zb<zo)){items.push({z:za,d:()=>sh(g,A,lw,LX),seam});items.push({z:zb,d:()=>sh(g,B,lw,LX)})}else items.push({z:(za+zb*2)/3,d:()=>sh(g,Q,lw,LX),seam})});
 {const t=ps.th,p0=[.09,.1,.03],d1=N(t[0]),d2=N(t[1]),p1=p0.map((v,i)=>v+d1[i]*.17),p2=p1.map((v,i)=>v+d2[i]*.15),Q=[c4(...p0,R0*1.06),c4(...p1,R0*1.03),c4(...p2,R0*.96)],z=(Q[1][3]+Q[2][3])/2;items.push({z:z+.001,d:()=>sh(g,Q,lw,LX),seam:()=>{const q=c4(.14,.02,0,R0*.85);chain(g,[q,[mix(Q[0][0],Q[1][0],.4),mix(Q[0][1],Q[1][1],.4),R0*s]],-lw*.5);g.fillStyle=globalThis.SKX||SK;g.fill()}})}
 if(typeof o.obj=='function')items.push({z:zo,d:o.obj,ob:1});
 // пальцы, лежащие в плоскости ладони, рисуются под ней: шов прячет стык
 const zp=pc[2];for(const q of items)q.k=q.palm||q.ob?q.z:Math.abs(q.z-zp)<.055*s?zp-.0005+(q.z-zp)*.001:q.z;
 items.sort((p,q)=>p.k-q.k);let past=0;for(const q of items){const front=q.k>=zo;if(o.phase===0&&front||o.phase===1&&!front)continue;q.d();if(q.palm){past=1;for(const r of items)if(r.seam&&r.k<q.k&&r.k>q.k-.13*s)r.seam()}else if(past&&q.seam&&q.k<zp+.13*s)q.seam()}
}
// естественная ориентация кисти: предплечье fa, тип жеста, k — рука (−1 левая, 1 правая)
export function axes(k,fa,a,type){let A=a.hd?N(a.hd):fa,pn=a.pn,ax=a.ax;const nrm=(v,u)=>{const q=add(v,u,-dot(v,u));return N(Math.hypot(...q)<.05?[.01,.02,1]:q)};
 if(!ax&&!pn&&type=='wrap')ax=[0,1,0];
 if(ax){ax=N(ax);if(!a.hd){let q=add(A,ax,-dot(A,ax));const l=Math.hypot(...q);A=l<.12?nrm([-k*.6,0,1],ax):N(v3.mix(nrm([-k*.5,0,1],ax),N(q),cl(l*2.2)))}else A=nrm(A,ax);const b=ax,n=X(A,b).map(v=>v*k);return{a:A,n,b}}
 // запястье не гнётся больше 60°
 if(a.hd){const d=dot(A,fa);if(d<.45){const s=nrm(A,fa);A=N(add(fa.map(v=>v*.5),s,.866))}}
 if(!pn){const inw=[-k,0,-.15],q=Math.abs(A[0]);pn=type=='open'||type=='two'?[0,.12,1]:type=='flat'||type=='cup'?[0,1,.1]:type=='point'||type=='pinch'?[-k*.55,-.8,0]:v3.mix(inw,[0,-.25,-1],q*q)}
 const n=nrm(pn,A);return{a:A,n,b:X(n,A).map(v=>v*k)}}
