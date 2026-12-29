// НАРЯДЫ СЕЗОНА 1: g_fur — Гоша в шубе (серия 5). HEAT.k — насколько красное лицо
import{LOOKS}from'./looks.js';import{ROLE}from'./act.js';import{I}from'./kids.js';
const G=LOOKS.goshaU1;export const HEAT={k:0};
LOOKS.g_fur={...G,top:'#a8683c',top2:'#5e3018',hi:'#e0a878',c2:'#a8683c',c3:'#fff0da',slv:undefined,wear:(g,S,P,lw)=>{for(let u=.02;u<.98;u+=.12)for(let a=-170;a<=170;a+=20)S.line([[a+((u*100|0)%2)*8,u],[a+3,u-.07]],.035,(a/20|0)%2?'#7a4224':'#c88a58');S.line([[0,1],[0,-.05]],lw*1.2);for(const u of[.74,.5,.26])S.poly([[-9,u+.05],[9,u+.05],[9,u-.04],[-9,u-.04]],'#fff0da',lw*.6);for(let a=-170;a<=170;a+=17)S.dot(a,.97,.17,'#fff0da',lw*.5);for(let a=-162;a<=178;a+=17)S.dot(a,.96,.13,'#fff0da',0);for(let a=-170;a<=170;a+=17)S.dot(a,.03,.14,'#fff0da',lw*.5)},over:(g,P,f,lw,t,K)=>{if(HEAT.k>0){g.save();g.beginPath();g.arc(0,0,1,0,7);g.fillStyle=`rgba(255,60,40,${.34*HEAT.k})`;g.fill();g.restore()}G.over(g,P,f,lw,t,K)}};
ROLE.g_fur=['teen','g_fur',ROLE.goshaU1[2]];
