// обложки серии 22 (ep=cov22): 0 над тобой смеются за красный минус, а за спиной — ключ от банка · 1 чёрное пламя SSS против Коллектора, город летит в чемодан · 2 на твоей ладони крошечный особняк, богачи в шоке
import*as A from'./ep22k.js';
const{P,K,D2,PI,ink,INK,fi,ME,VIC,VCP,RIC,HAR,COL,MOM,BLO_,PEN,TWN,RK3,mbxI,OBJ,hold,hOb,PAP,SNW,mix}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll});
const PNT=(s=1,y=3.1)=>({to:[s*1.5,y,1.0],hd:[s*.9,.1,.4],hand:'point',len:1.15}),FS={L:{fk:[16,20,0],hand:'fist'},R:{fk:[16,20,0],hand:'fist'}},LG=(s=0)=>({emo:'joy',f:{open:.6,big:1.15},lean:s}),SH={L:{to:[-1.2,4.6,.9],hd:[.1,.9,0],hand:'5'},R:{to:[1.2,4.6,.9],hd:[-.1,.9,0],hand:'5'}};
const KEY=(g,w)=>{g.save();g.rotate(-.5);g.beginPath();g.arc(0,-.85,.5,0,7);g.arc(0,-.85,.22,0,7,true);fi(g,'#ffc81e',w*1.3);g.beginPath();g.roundRect(-.13,-.4,.26,1.7,.05);g.roundRect(.1,.65,.42,.2,.04);g.roundRect(.1,1.0,.32,.2,.04);fi(g,'#ffc81e',w*1.3);g.restore();g.save();g.translate(.75,-.2);g.rotate(.18);g.beginPath();g.roundRect(-.95,-.38,1.9,.76,.12);fi(g,'#fffdf0',w*1.2);g.font='.56px Titan';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1a7a4a';g.fillText('BANK',0,.03);g.restore()};
const SWL=(l,x,y,z,s=1)=>Array.from({length:12},(_,i)=>{const a=i*.9,r=(2.6-i*.19)*s;return D2(x+Math.cos(a)*r*.7,y+.3+r*.55,z+Math.sin(a)*.3,(g,w)=>{g.rotate(a);g.beginPath();g.rect(-.34,-.24,.68,.48);fi(g,['#fff2d0','#ffb060','#8ad0ff'][i%3],w)},{u:.3,key:'sw'+i,noShadow:1,fw:3,fh:5})});
const F=[
()=>({set:'sqr22',near:0,mood:['win22'],sc:[0,0,0],cam:C([.1,1.15,3.3],[.1,1.42,0],40,3.1,1,.015),actors:[
 VIC(-1.35,-.3,{n:'+4,000,000',ns:.9,gl:1,see:[0,.2],...LG(-4),R:PNT(1,3.3),L:{fk:[30,30,0],hand:'fist'}},{u:.3}),
 RIC(1.6,-.7,{n:null,see:[0,.2],...LG(3),L:PNT(-1,3.3),R:{fk:[30,30,0],hand:'fist'}},{u:.33}),
 ME(.05,.25,{n:'-999,999',ns:1.45,gl:1,see:'cam',emo:'smirk',f:{big:1.25},L:{to:[-.28,3.35,1.5],hd:[.35,.9,.2],hand:'point'},R:{to:[1.55,2.3,.5],hd:[.7,-.3,-.1],hand:'fist',len:1.3}},{u:.33}),
 OBJ(.74,.84,.32,KEY,.3,'key',{r:.1,ord:.3}),...SNW(1,22,{w:5})]}),
()=>({set:'sqr22',near:0,mood:['night11'],st:{db:0,co:1,tg:[1.7,.6,-1.2],fo:{bk:.3,hs:0,sc:.5}},props:{cse22:[1.75,0,-1.2]},sc:[0,0,-1],cam:C([-.05,.85,3.9],[.1,1.5,0],44,3.7,.5,-.03),actors:[
 RK3(.2,1.5,-1.3,1.05),
 ME(-.95,.35,{n:null,see:'cam',emo:'grit',f:{big:1.2},...FS},{u:.36}),
 COL(1.3,-.1,{see:[-.7,.3],emo:'shock',f:{big:1.3},...SH},{u:.33}),...SWL(1,1.75,.6,-1.0,.9)]}),
()=>({set:'sqr22',near:0,mood:['win22'],st:{fo:{}},sc:[0,0,0],cam:C([.1,1.2,3.0],[.1,1.3,0],40,2.8,1,.02),actors:[
 VCP(-1.3,-.35,{n:null,see:[.4,.6],emo:'shock',f:{big:1.3},...SH},{u:.29}),
 RIC(1.65,-.75,{n:null,see:[.4,.6],emo:'yell',f:{big:1.25},...SH},{u:.31}),
 ME(-.05,.3,{n:'-999,999',ns:1.3,gl:1,see:'cam',emo:'smirk',f:{big:1.2},L:{fk:[20,40,0],hand:'fist'},R:{to:[1.6,3.05,1.4],hd:[.5,.5,.4],hand:'flat',len:1.25,obj:hOb(mbxI(1.15),1,0,-.95)}},{u:.33}),...SNW(1,22,{w:5})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
