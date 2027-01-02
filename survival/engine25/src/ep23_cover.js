// обложки серии 23 (ep=cov23): 0 Чед бьёт тебя и загорается S, твоя сила утекает к нему · 1 белая комната: чёрное пламя SSS, Генерал в ужасе со сканером · 2 Пустота тянет руку, а ты держишь за руку своих
import*as A from'./ep23k.js';
const{P,K,D2,PI,ME,CHA,NEL,MOM,GNR,SOL,NIN,TWN,GIV,GLO,HIT,CAP,RK3,scnI,OBJ,hold,hOb,aura,rocks,mix,FG}=A;
const C=(p,l,fov,foc,blur=1,roll=0)=>({p,l,fov,foc,blur,roll}),RL={L:{fk:[12,20,0],hand:'relax'},R:{fk:[12,20,0],hand:'relax'}},FS={L:{fk:[16,20,0],hand:'fist'},R:{fk:[16,20,0],hand:'fist'}},SH={L:{to:[-1.2,4.6,.9],hd:[.1,.9,0],hand:'5'},R:{to:[1.2,4.6,.9],hd:[-.1,.9,0],hand:'5'}};
const F=[
()=>({set:'str23',near:0,mood:['day'],st:{nf:1},sc:[0,0,0],cam:C([.1,1.25,3.5],[.05,1.5,0],42,3.2,1.2,-.03),actors:[
 CHA(-.62,-.05,{see:[.8,.9],emo:'joy',n:'S',ns:1.35,...CAP({w:1.1}),L:{to:[-1.1,5.3,.3],hd:[.1,.95,.1],hand:'fist',len:1.3},R:{to:[2.95,3.05,1.3],hd:[.9,-.2,.2],hand:'flat',len:1.75}},{u:.36}),
 ME(.8,.15,{see:'cam',emo:'hurt',f:{big:1.25,tear:1},gy:.28,n:'F',ns:1.35,...RL},{u:.34}),
 ...GIV([.35,1.1,.5],[-.35,2.55,.5],1.6,{n:30,h:.0,r:1.5,s:.1,c:'rgba(200,90,255,.95)'})]}),
()=>({set:'wht23',near:0,indoor:1,mood:['wht23','dim22',.35],st:{bg:1,lb:0,bf:1.1},sc:[0,0,-1],cam:C([0,1.05,2.9],[0,1.5,-.8],48,3.4,.5,.02),actors:[
 aura(-.55,-.9,{k:1,H:3.1}),...rocks(-.5,-.7,1.2,16),
 ME(-.55,-.45,{see:'cam',emo:'grit',f:{big:1.2},n:'SSS',ns:1.35,...FS},{u:.33}),
 GNR(1.15,-.2,{see:[.3,1.6],emo:'shock',f:{big:1.3},n:null,L:{to:[-1.3,4.2,1.0],hd:[.1,.9,0],hand:'5'},R:{to:[-.55,2.2,1.5],hd:[-.2,.5,.5],hand:'fist',obj:hOb(scnI(1.05,'F'),1,0,-.5)}},{u:.34})]}),
()=>({set:'wal23',near:0,mood:['gry23','violet12',.35],st:{gr:.8,nb:1,hw:{s:1.45,L:[-2.6,1.9,2.2],R:[2.6,1.9,2.2],ho:[0,-.3],ht:.9}},props:{hlw23:[0,0,-6.2]},sc:[0,1,-1],cam:C([0,.8,3.9],[0,2.0,-1],54,3.9,0,0),actors:[
 GLO(0,1.1,-.3,.55,.7,'255,190,110'),
 ME(0,0,{see:'cam',emo:'grit',f:{big:1.15},n:null,L:{to:[-1.55,1.7,.6],hd:[-.9,-.25,.1],hand:'fist',len:1.15},R:{to:[1.55,1.7,.6],hd:[.9,-.25,.1],hand:'fist',len:1.15}},{u:.32}),
 NEL(-.93,-.1,{see:'cam',emo:'grit',n:null,L:{to:[-1.7,1.75,.6],hd:[-.9,-.25,.1],hand:'flat',len:1.15},R:{to:[1.7,1.75,.6],hd:[.9,-.25,.1],hand:'flat',len:1.15}},{u:.3}),
 CHA(1.0,-.12,{see:'cam',emo:'grit',n:null,...CAP({w:1}),L:{to:[-1.6,1.55,.6],hd:[-.9,-.25,.1],hand:'flat',len:1.15},R:{to:[1.6,1.55,.6],hd:[.9,-.25,.1],hand:'flat',len:1.15}},{u:.35}),
 MOM(-1.95,-.25,{see:'cam',emo:'yell',n:null,R:{to:[1.6,1.6,.6],hd:[.9,-.25,.1],hand:'flat',len:1.15},L:RL.L},{u:.34}),
 GNR(2.08,-.25,{see:'cam',emo:'yell',n:null,L:{to:[-1.6,1.6,.6],hd:[-.9,-.25,.1],hand:'flat',len:1.15},R:RL.R},{u:.34})]})];
export const DUR=3,SHOTS=[{b:DUR,ph:'x',fx:[],f:l=>F[Math.min(2,Math.floor(l))]()}],shotAt=A.part(SHOTS,DUR,[]);
