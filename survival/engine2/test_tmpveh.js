import { S } from '/engine2/core.js';
import * as L from '/engine2/lastman_out.js';
export async function setup(){return {duration:3}}
export function frame(t){ const c=S.c; c.fillStyle='#8a97a5'; c.fillRect(0,0,1920,1080); c.fillStyle='#555'; c.fillRect(0,640,1920,440);
 L.pickup(t,350,800,1,{v:8}); L.suv(t,1000,800,1,{v:8,facing:-1}); L.van(t,1550,800,1,{doors:.8});
 const cm=L.mkCam({h:420}); L.drawVehicle(cm,L.hatchback('#c9d3d9'),-2,9,-2.0,{on:{head:1,tail:1}}); L.drawVehicle(cm,L.sedan(),3,12,3.5,{on:{tail:1}});
}
