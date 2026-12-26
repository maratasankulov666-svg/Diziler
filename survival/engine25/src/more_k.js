// ШОРТС ГОШИ №4: общая математика двора, грузовика и моря. Используют sets_s.js, gs04.js
import{cl,mix}from'./util.js';
export const PIER=52,ROAD=13,DK=1.15;                 // край причала (x), ось дороги (z), палуба над водой
export const SEA=-1.0;
const g=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
// высота воды: s — сила шторма 0…1, gw=[x гребня, высота] — волна-великан
export const sea=(x,z,t,s,gw)=>{const e=cl((x-PIER-3)/12);let h=.07*Math.sin(x*.9+t*1.7)+.05*Math.sin(z*1.1-t*1.3+x*.3);h+=e*s*(.95*Math.sin(.27*x+1.5*t)+.55*Math.sin(.33*z-1.1*t+.12*x)+.22*Math.sin(.8*x+.5*z+2.3*t));if(gw){const d=x-gw[0];h+=gw[1]*g(x,gw[0]+1.6*Math.sin(z*.13),d<0?6.2:9)*(1-.35*cl((Math.abs(z-ROAD)-14)/30))}return SEA+h};
// поворот группы three.js порядка YXZ: точка p в осях группы → мир. b=[x,y,z,ry,rx,rz]
export const loc=(b,p)=>{let[x,y,z]=p;const cz=Math.cos(b[5]||0),sz=Math.sin(b[5]||0);[x,y]=[x*cz-y*sz,x*sz+y*cz];const cx=Math.cos(b[4]||0),sx=Math.sin(b[4]||0);[y,z]=[y*cx-z*sx,y*sx+z*cx];const cy=Math.cos(b[3]||0),sy=Math.sin(b[3]||0);[x,z]=[x*cy+z*sy,-x*sy+z*cy];return[b[0]+x,b[1]+y,b[2]+z]};
