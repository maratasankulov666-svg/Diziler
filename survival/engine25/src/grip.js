// ХВАТ (25.12): предмет — ребёнок кисти. Порядок слоёв: большой палец и ладонь → предмет → четыре пальца поверх.
// Рука ставится не запястьем, а ТОЧКОЙ ХВАТА: L:{grip:[x,y],ha:угол°,hand:'wrap',obj:(g,lw)=>…}; длину и сгиб считает body.js.
// ha: куда смотрят пальцы (0 вправо, 90 вверх). obj рисуется в системе кисти: 0,0 — центр кулака, предмет вдоль оси y (поперёк пальцев).
// free:1 — предмет не крутится с кистью, а висит отвесно (ведро, фонарь); угол качания free:(l)=>рад.
import{ink}from'./act.js';
export const take=(grip,ha,obj,o={})=>({grip,ha,hand:o.hand||'wrap',obj,front:1,...o});
// две руки на одном предмете: предмет главный (центр c, поворот r°), руки едут за его точками хвата pts:[[x,y,ha],[x,y,ha]]
export const both=(c,r,pts,draw,o={})=>{const a=r*Math.PI/180,co=Math.cos(a),si=Math.sin(a),q=p=>[c[0]+p[0]*co-p[1]*si,c[1]+p[0]*si+p[1]*co];const[A,B]=pts;
 return{L:{grip:q(A),ha:A[2]+r,hand:A[3]||'over',front:1,...o.L},R:{grip:q(B),ha:B[2]+r,hand:B[3]||'over',front:1,...o.R},mid:(g,k)=>{o.under&&o.under(g,k);g.save();g.translate(c[0],-c[1]);g.rotate(-a);draw(g,k.lw,k);g.restore()}}};
// точка мира → координаты рисунка героя (для рукопожатий, перил, чужой одежды). cam — A.face().p
export const toLocal=(cam,[ax,ay,az],u,[x,y,z],flip=0,cy=2.6)=>{const yaw=Math.atan2(cam[0]-ax,cam[2]-az),X=((x-ax)*Math.cos(yaw)-(z-az)*Math.sin(yaw))/u,Y=(y-ay)/u;return flip?[-X,2*cy-Y]:[X,Y]};
export const toWorld=(cam,[ax,ay,az],u,[X,Y],flip=0,cy=2.6)=>{if(flip){X=-X;Y=2*cy-Y}const yaw=Math.atan2(cam[0]-ax,cam[2]-az);return[ax+X*u*Math.cos(yaw),ay+Y*u,az-X*u*Math.sin(yaw)]};
