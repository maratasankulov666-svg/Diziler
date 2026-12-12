// Плеер серии: renderAt(t) рисует кадр. Раскадровка — в ../<ep>/shots.js (функция SHOTS(L) → массив планов).
// План: {a, b, scene, cam:[cx,cy,z] или {from:[..], to:[..]}, blur, chars:[{id,x,y,s,expr,pose,voice,look,flip,clip,exprAt:[[t,expr],..]}], ins, flash, board, fgArg}
let LINES = [], MOUTH = [], SH = [];
const FPS = 30;
const sm = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function blinkAt(id, t) { const per = 3.1 + (hash(id) % 100) / 60, ph = (hash(id + 'b') % 1000) / 1000 * per; const u = ((t + ph) % per); return u < .07 ? u / .07 : u < .16 ? 1 - (u - .07) / .09 : 0; }
function lineAt(t) { return LINES.find(l => t >= l.a && t < l.b); }
function camAt(sh, t) {
  const c = sh.cam; let v;
  if (Array.isArray(c)) { v = c.slice(); const k = sh.push ?? .05; v[2] *= 1 + k * sm((t - sh.a) / (sh.b - sh.a)); }
  else { const u = sm((t - sh.a - (c.d0 || 0)) / ((c.d || (sh.b - sh.a)))); v = c.from.map((x, i) => x + (c.to[i] - x) * u); }
  const S = SC[sh.scene] || { w: 1080, h: 1920 }; let [cx, cy, z] = v;
  z = Math.max(z, 1080 / S.w, 1920 / S.h);
  const hw = 540 / z, hh = 960 / z; cx = Math.min(Math.max(cx, hw), S.w - hw); cy = Math.min(Math.max(cy, hh), S.h - hh);
  return [cx, cy, z];
}
function renderAt(t) {
  const sh = SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1];
  const f = Math.round(t * FPS), L = lineAt(t);
  let svg = '';
  if (sh.scene) {
    const S = SC[sh.scene], [cx, cy, z] = camAt(sh, t);
    const shake = sh.shake ? Math.sin(t * 70) * sh.shake * Math.max(0, 1 - (t - sh.shakeT) / .35) * (t > sh.shakeT ? 1 : 0) : 0;
    svg += `<g transform="translate(${540 - cx * z + shake},${960 - cy * z}) scale(${z})">`;
    svg += `<g filter="${sh.blur ? 'url(#bl)' : ''}">${S.bg(sh)}${sh.extra && sh.behindExtra ? sh.extra(t) : ''}</g>`;
    for (const c of (sh.chars || [])) {
      let expr = c.expr || 'neutral';
      for (const [tt, e] of (c.exprAt || [])) if (t >= tt) expr = e;
      const speaking = L && c.voice && L.spk === c.voice && (c.lines ? c.lines.includes(L.i) : true);
      const mouth = speaking ? (MOUTH[f] || 0) : 0;
      let pose = c.pose; for (const [tt, p] of (c.poseAt || [])) if (t >= tt) pose = p;
      let x = c.x, y = c.y; if (c.move) { const u = sm((t - c.move[0]) / (c.move[1] - c.move[0])); x += c.move[2] * u; y += (c.move[3] || 0) * u; }
      const st = { expr, mouth, blink: blinkAt(c.id + c.x, t), look: c.look, pose, prop: c.prop, flip: c.flip, nod: speaking ? -mouth * 5 : 0, tilt: c.tilt || 0, noLegs: c.noLegs };
      let g = `<g transform="translate(${x},${y}) scale(${c.s || 1})">${charSVG(c.id, st)}</g>`;
      if (c.clip) g = `<clipPath id="cc${c.id}"><rect x="${c.clip[0]}" y="${c.clip[1]}" width="${c.clip[2]}" height="${c.clip[3]}"/></clipPath><g clip-path="url(#cc${c.id})">${g}</g>`;
      if (c.desk) g += SC.classDesks.desk(c.x, c.desk, c.s);
      svg += g;
    }
    if (sh.extra && !sh.behindExtra) svg += sh.extra(t);
    if (S.fg && !sh.noFg) svg += S.fg(sh);
    svg += `</g>`;
  }
  if (sh.ins) svg += INS[sh.ins](t - sh.a);
  if (sh.over) svg += INS[sh.over[0]](t - sh.over[1]);
  if (sh.flash) { const u = (t - sh.flash[0]) / sh.flash[1]; if (u >= 0 && u <= 1) svg += `<rect width="1080" height="1920" fill="#fff" opacity="${(1 - u).toFixed(3)}"/>`; }
  if (sh.dark) svg += `<rect width="1080" height="1920" fill="#000" opacity="${sh.dark(t).toFixed(3)}"/>`;
  document.getElementById('v').innerHTML = `<defs><filter id="bl" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${(sh.blur || 0) * 2.2}"/></filter></defs>` + svg;
}
async function boot(ep) {
  LINES = await (await fetch(`../${ep}/lines.json`)).json();
  MOUTH = await (await fetch(`../${ep}/mouth.json`)).json();
  SH = SHOTS(LINES);
  window.DUR = MOUTH.length / FPS; window.ready = true;
}
