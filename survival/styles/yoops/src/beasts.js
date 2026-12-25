import{bear}from'../../../engine25/src/bear.js';import{cheetah}from'../../../engine25/src/beast.js';import{gorilla,elephant,eagle}from'../../../engine25/src/zoo.js';
const F={bear,cheetah,gorilla,elephant,eagle};
window.beasts=()=>document.querySelectorAll('canvas[data-b]').forEach(c=>{const g=c.getContext('2d'),u=+c.dataset.u;g.translate(c.width*(+c.dataset.x||.5),c.height*(+c.dataset.y||.96));g.scale(u,u);F[c.dataset.b](g,JSON.parse(c.dataset.p||'{}'),{lw:.09})});
