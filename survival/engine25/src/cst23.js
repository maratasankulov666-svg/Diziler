// смотр серии 23: ep=c23
import*as E from'./ep23k.js';const{P,D2,hold,hOb,OBJ}=E;const S=[];
const C=(x,y,z,lx,ly,lz,f=42)=>({p:[x,y,z],l:[lx,ly,lz],fov:f,foc:6,blur:0}),W={set:'str23',near:0,mood:['day']};
const V=[()=>({...W,cam:C(0,1.5,5.2,0,1.2,0),actors:[E.ME(-2,0),E.CHA(-1,0,{emo:'smirk',n:'S',...E.CAP()}),E.NEL(0,0,{emo:'calm'}),E.MOM(1,0,{emo:'warm'}),E.GNR(2,0,{n:'A'})]}),
()=>({...W,cam:C(0,1.5,5.2,0,1.2,0),actors:[E.DOC(-2,0),E.TEA(-1.2,0),E.NRS(-.3,0),E.SOL(.6,0),E.NIN(1.5,0),E.SW1(2.3,0)]}),
()=>({...W,cam:C(0,1.5,5.2,0,1.2,0),actors:[E.OLD(-2,0),E.PNC(-1,0),E.SW2(0,0),E.ME(1,0,{n:'SSS',emo:'grit'}),E.NEL(2.2,0,{gy:1,emo:'hurt'})]}),
()=>({...W,cam:C(0,2.6,9,0,2.2,-4,56),props:{bus23:[-5,0,-1.5],tcn23:[4,0,0],brl23:[5.2,0,0],mir23:[2.6,0,-1]},st:{rf:0},actors:[E.ME(0,0)]}),
()=>({...W,mood:['gry23'],cam:C(0,2.6,9,0,2.2,-4,56),st:{gr:1,rf:.5},props:{trk23:[-4,0,-1],tnk23:[3,0,-1]},actors:[E.ME(0,0)]}),
()=>({...W,set:'wal23',cam:C(0,2.0,8,0,3.0,-4,58),st:{gr:.4},actors:[E.ME(0,0)]}),
()=>({...W,set:'wal23',mood:['gry23'],cam:C(0,2.0,8,0,3.0,-4,58),st:{gr:1,sp:1,hw:{s:.9}},props:{hlw23:[0,0,-4]},actors:[E.ME(0,2)]}),
()=>({...W,set:'wal23',cam:C(2,1.8,6,0,1.0,-3,54),st:{bn:1},actors:[E.ME(0,0)]}),
()=>({...W,set:'top23',cam:C(3,2.2,5.5,0,.9,-3,56),st:{gr:1},actors:[E.CHA(0,0,{n:'S',...E.CAP()})]}),
()=>({...W,set:'top23',mood:['gry23'],cam:C(-3,1.9,5.5,0,.9,-3,56),st:{gr:1.7},actors:[E.CHA(0,.6,{n:'C',...E.CAP()})]}),
()=>({...W,set:'wht23',mood:['wht23'],indoor:1,cam:C(0,1.5,4.4,0,1.3,-1,54),st:{},actors:[E.ME(0,0)]}),
()=>({...W,set:'wht23',mood:['wht23'],indoor:1,cam:C(.6,1.5,4.4,-.8,1.3,-1,58),st:{bg:1,bf:.8,hw:1,fh:1,fl:1},actors:[E.ME(0,0)]}),
()=>({...W,set:'cel23',mood:['dim22'],indoor:1,cam:C(0,4.2,11,0,4.2,0,52),st:{},actors:[0,1,2,3,4,5,6,7].map(i=>E.QKD(i,-6.3+(i%6)*2.4,-.5,{},{y:(i>5?2.1:0)+.08}))}),
()=>({...W,set:'qar23',mood:['cloud11'],cam:C(0,2,7,0,1.8,-3,54),st:{gt:1},actors:[E.ME(0,.1)]}),
()=>({...W,set:'qar23',mood:['gry23'],cam:C(0,2,7,0,1.8,-3,54),st:{ru:1,nf:1},actors:[E.ME(0,.1,{n:'SSS'})]}),
()=>({...W,set:'hse23',cam:C(0,2,7,0,2.2,-3,54),st:{},actors:[E.ME(0,.1)]}),
()=>({...W,set:'hse23',cam:C(3,1,8,0,3,-3,56),st:{up:2.2,do:1},actors:[E.ME(2,1)]}),
()=>({...W,set:'hom23',mood:['home'],indoor:1,cam:C(0,1.6,4.2,0,1.3,-1,56),st:{ck:1,fl:1},actors:[E.ME(-1,0),E.MOM(1,0)]}),
()=>({...W,set:'hom23',mood:['gri23'],indoor:1,cam:C(0,1.6,4.2,0,1.3,-1,56),st:{ck:1,gr:1,do:1},actors:[E.ME(-1,0),E.MOM(1,0,{gy:1})]}),
()=>({...W,set:'prc23',mood:['rai23'],cam:C(0,1.6,5.4,0,1.5,-1,54),st:{},props:{umb23:[1,0,.4]},actors:[E.ME(-.6,-1),E.NEL(1.9,-.6)]}),
()=>({...W,set:'hol23',mood:['gry23'],cam:C(0,1.6,5.4,0,1.5,-1,54),st:{},actors:[E.ME(-.6,0),E.OLD(.6,-1,{gy:1})]}),
()=>({...W,set:'hol23',mood:['day'],cam:C(0,1.6,5.4,0,1.5,-1,54),st:{cl:1},actors:[E.ME(-.6,0),E.OLD(.6,-1)]}),
()=>({...W,set:'doc23',mood:['room'],indoor:1,cam:C(0,1.6,4.2,0,1.3,-1,54),st:{sl:1,hl:1},actors:[E.ME(-1,.2),E.DOC(1.3,-1.5)]}),
()=>({...W,mood:['day'],cam:C(0,1.3,4,0,1.3,0,46),actors:[['ntbI',['MONDAY','Chad x4','Teacher x1','Pencil boy'],['TUESDAY','Chad x3','.he could not hold his spoon']],['ntcI'],['swI',1],['bagI'],['mapI'],['rxI'],['botI'],['plnI'],['catI'],['pclI'],['posI'],['scnI'],['gvI'],['mitI'],['cofI'],['bbyI']].map(([n,...a],i)=>OBJ(-1.8+(i%6)*.75,2.0-Math.floor(i/6)*.75,0,E[n](.5,...a),.3,'o'+i,{fw:6,fh:8}))})];
export const DUR=V.length,SHOTS=V.map((f,i)=>({a:i,b:i+1,ph:'x',fx:[],f:()=>({sc:[0,0,0],st:{},props:{},...f()})})),shotAt=E.part(SHOTS,DUR,[]);
