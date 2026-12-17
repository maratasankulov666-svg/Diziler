// Гоша — герой русского канала «Гоша выживает» (лист: ru_channel/hero/hero_sheet_v1.jpg).
// Круглая белая голова, тёмный ёжик, большие уши, щетина, хитрый прищур; белое тело-«фасолина», белые руки с манжетами и перчатками,
// ноги-палочки. Тот же скелет и API, что у drawHeroBase (hero_base.js): x,y — пол между ступнями, R — радиус головы.
// pose: view front|side|back, facing, mood (neutral=ухмылка, smug, happy, laugh, scared/shock, worried, angry/determined, stern, tired, sad/cry, relieved),
//       look [dx,dy], blink, armL/armR [плечо, локоть], legL/legR [бедро, колено], lean, tilt, propL/propR(ctx,[x,y],R), age 0..1 (борода), outfit (null | 'jacket'), dirt 0..1
const INK = '#17181c';
export const GOSHA = { skin: '#f3f5f8', skinSh: '#d3dae3', hair: '#55585f', hairHi: '#73777f', stub: 'rgba(70,74,82,.55)', glove: '#f6f8fa', beard: '#4a4642',
  jacket: '#5d6b45', jacketSh: '#46522f' };
const P = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const STUB = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const a = []; for (let i = 0; i < 70; i++) a.push([r() * 2 - 1, r()]); return a; })();

export function drawGoshaBase(c, X, Y, R, o = {}) {
  const C = { ...GOSHA, ...(o.colors || {}) }, view = o.view || 'front', f = o.facing || 1, lw = Math.max(1.5, R * 0.075);
  c.save(); c.lineCap = c.lineJoin = 'round';
  const gd = o.groundDy || 0, shs = Math.max(0.35, 1 - gd / (R * 3));
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(X, Y + gd + R * 0.05, R * 1.1 * shs, R * 0.2 * shs, 0, 0, 7); c.fill(); }
  c.translate(X, Y); c.rotate(o.lean || 0);
  if (view === 'side') c.scale(f, 1);
  const hipY = -R * 2.2, shY = -R * 3.95, headY = -R * 4.95, legL = R * 1.1;
  const fs = fill => { c.fillStyle = fill; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); };
  const line = (pts, w, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.stroke(); };
  const jk = o.outfit === 'jacket';

  // ---- ноги-палочки и ступни
  const leg = (side, [h, k]) => {
    const hip = [view === 'side' ? side * R * 0.06 : side * R * 0.32, hipY + R * 0.1], knee = P(...hip, h, legL), foot = P(...knee, h + k, legL);
    line([hip, knee, foot], R * 0.15);
    const fl = view === 'side' ? R * 0.5 : R * 0.36, dir = view === 'side' ? 1 : side;
    c.save(); c.translate(foot[0], foot[1]); c.rotate(-(h + k) * 0.5);
    line([[-dir * R * 0.05, 0], [dir * fl, 0]], R * 0.16); c.restore();
  };
  // ---- тело-фасолина
  const torso = () => {
    const sw = view === 'side' ? R * 0.5 : R * 0.62, bw = view === 'side' ? R * 0.62 : R * 0.82, top = shY - R * 0.12, bot = hipY + R * 0.3;
    const path = () => { c.beginPath(); c.moveTo(-sw * 0.7, top); c.quadraticCurveTo(-sw * 1.05, top + R * 0.05, -sw * 1.05, top + R * 0.6);
      c.bezierCurveTo(-bw * 1.08, bot - R * 0.4, -bw, bot + R * 0.05, 0, bot + R * 0.06); c.bezierCurveTo(bw, bot + R * 0.05, bw * 1.08, bot - R * 0.4, sw * 1.05, top + R * 0.6);
      c.quadraticCurveTo(sw * 1.05, top + R * 0.05, sw * 0.7, top); c.closePath(); };
    path(); c.fillStyle = jk ? C.jacket : C.skin; c.fill();
    c.save(); path(); c.clip(); c.fillStyle = jk ? C.jacketSh : C.skinSh; c.beginPath(); c.ellipse(view === 'side' ? -bw * 0.9 : bw * 0.85, (top + bot) / 2 + R * 0.2, R * 0.45, R * 1.4, 0, 0, 7); c.fill();
    if (jk) { for (let i = 1; i < 4; i++) line([[-bw, top + i * R * 0.45], [bw, top + i * R * 0.45]], lw * 0.5, C.jacketSh); if (view === 'front') line([[0, top + R * 0.1], [0, bot]], lw * 0.7); }
    c.restore(); path(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
  };
  // ---- руки: белый рукав, манжета-кольцо, перчатка с пальцами
  const arm = (side, [s, e], prop) => {
    const sh = [side * (view === 'side' ? R * 0.12 : R * 0.6), shY + R * 0.35], el = P(...sh, s, R * 0.95), hd = P(...el, s + e, R * 0.88);
    line([sh, el, hd], R * 0.34 + lw * 2); line([sh, el, hd], R * 0.34, jk ? C.jacket : C.skin);
    const ang = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
    c.save(); c.translate(...hd); c.rotate(ang - Math.PI / 2);
    c.beginPath(); c.ellipse(0, -R * 0.02, R * 0.21, R * 0.08, 0, 0, 7); fs(C.glove);                 // манжета
    c.beginPath(); c.ellipse(0, R * 0.2, R * 0.2, R * 0.2, 0, 0, 7); fs(C.glove);                      // ладонь
    c.beginPath(); c.ellipse(-side * R * 0.2, R * 0.12, R * 0.07, R * 0.12, side * 0.6, 0, 7); fs(C.glove); // большой палец
    for (let i = -1; i <= 1; i++) line([[i * R * 0.07, R * 0.3], [i * R * 0.08, R * 0.4]], lw * 0.6);
    c.restore(); if (prop) prop(c, hd, R);
  };
  // ---- голова
  const head = () => {
    c.save(); c.translate(0, headY); c.rotate(o.tilt || 0);
    const ear = (x) => { c.beginPath(); c.ellipse(x, R * 0.08, R * 0.2, R * 0.27, 0, 0, 7); fs(C.skin);
      c.beginPath(); c.arc(x, R * 0.08, R * 0.1, x < 0 ? -1.2 : Math.PI - 1.9, x < 0 ? 1.9 : Math.PI + 1.2); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.stroke(); };
    // длинные волосы/каре/хвост (женские персонажи эп.2): задняя масса волос рисуется до головы
    const hs = o.hairStyle, fem = hs === 'long' || hs === 'bob' || hs === 'pony';
    if (fem) { c.save(); c.fillStyle = C.hair; c.strokeStyle = INK; c.lineWidth = lw; c.beginPath();
      const L = hs === 'long' ? 1.55 : hs === 'bob' ? 0.75 : 0.2;
      if (view === 'side') { c.moveTo(R * 0.3, -R * 0.95); c.quadraticCurveTo(-R * 1.25, -R * 0.9, -R * 1.12, R * L); c.quadraticCurveTo(-R * 0.6, R * (L + 0.12), -R * 0.1, R * (L * 0.7)); c.lineTo(R * 0.2, R * 0.1); c.closePath(); }
      else { c.moveTo(-R * 1.08, R * L); c.quadraticCurveTo(-R * 1.3, -R * 1.25, 0, -R * 1.12); c.quadraticCurveTo(R * 1.3, -R * 1.25, R * 1.08, R * L); c.quadraticCurveTo(0, R * (L + 0.15), -R * 1.08, R * L); }
      c.fill(); c.stroke();
      if (hs === 'pony') { const px = view === 'side' ? -R * 1.05 : R * 0.95, sw = Math.sin((o.t || 0) * 3) * 0.08; c.beginPath(); c.ellipse(px, R * 0.35, R * 0.22, R * 0.62, view === 'side' ? 0.35 + sw : -0.25 + sw, 0, 7); c.fill(); c.stroke(); }
      c.restore(); }
    if (!fem && view === 'front') { ear(-R * 0.97); ear(R * 0.97); } else if (!fem && view === 'back') { ear(-R * 0.97); ear(R * 0.97); }
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = C.skin; c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip();
    c.fillStyle = C.skinSh; c.beginPath(); c.arc(-R * 0.25, -R * 0.2, R * 1.08, 0, 7); c.rect(-R * 2, -R * 2, R * 4, R * 4); c.fill('evenodd');
    // щетина
    if (view !== 'back' && !o.young) { c.fillStyle = C.stub; for (const [u, v] of STUB) { const x = (view === 'side' ? u * 0.45 + 0.35 : u * 0.75) * R, y = (0.35 + v * 0.6) * R;
      if (x * x + y * y < R * R * 0.93 && !(Math.abs(x - (view === 'side' ? R * 0.55 : 0)) < R * 0.22 && Math.abs(y - R * 0.47) < R * 0.1)) c.fillRect(x, y, R * 0.03, R * 0.012); } }
    // борода (годы под землёй)
    if (o.age > 0 && view !== 'back') { c.save(); c.globalAlpha = Math.min(1, o.age); c.beginPath();
      if (view === 'side') { c.moveTo(-R * 0.1, R * 0.1); c.quadraticCurveTo(R * 0.2, R * 1.1, R * 1.0, R * 0.45); c.quadraticCurveTo(R * 0.6, R * 0.7, R * 0.4, R * 0.42); c.lineTo(-R * 0.1, R * 0.1); }
      else { c.moveTo(-R * 0.9, R * 0.05); c.bezierCurveTo(-R * 0.85, R * (0.95 + o.age * 0.35), R * 0.85, R * (0.95 + o.age * 0.35), R * 0.9, R * 0.05); c.quadraticCurveTo(R * 0.55, R * 0.62, 0, R * 0.62); c.quadraticCurveTo(-R * 0.55, R * 0.62, -R * 0.9, R * 0.05); }
      c.fillStyle = C.beard; c.fill(); if (o.age > 0.6) { c.strokeStyle = 'rgba(220,220,220,.5)'; c.lineWidth = lw * 0.5; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * R * 0.2, R * 0.7); c.lineTo(i * R * 0.22, R * 0.95); c.stroke(); } } c.restore(); }
    // ёжик
    c.beginPath();
    if (view === 'front') { c.moveTo(-R * 1.1, R * 0.02); c.lineTo(-R * 0.86, R * 0.02); c.quadraticCurveTo(-R * 0.8, -R * 0.4, -R * 0.52, -R * 0.5); c.quadraticCurveTo(-R * 0.1, -R * 0.62, R * 0.15, -R * 0.56);
      c.quadraticCurveTo(R * 0.6, -R * 0.5, R * 0.8, -R * 0.38); c.quadraticCurveTo(R * 0.88, -R * 0.15, R * 0.86, R * 0.02); c.lineTo(R * 1.1, R * 0.02); c.lineTo(R * 1.1, -R * 1.2); c.lineTo(-R * 1.1, -R * 1.2); }
    else if (view === 'side') { c.moveTo(-R * 1.1, R * 0.45); c.lineTo(-R * 0.55, R * 0.45); c.quadraticCurveTo(-R * 0.25, R * 0.1, -R * 0.15, -R * 0.15); c.quadraticCurveTo(R * 0.1, -R * 0.45, R * 0.42, -R * 0.62);
      c.lineTo(R * 1.1, -R * 1.2); c.lineTo(-R * 1.1, -R * 1.2); }
    else { c.rect(-R * 1.1, -R * 1.2, R * 2.2, R * 1.75); }
    c.closePath(); c.fillStyle = C.hair; c.fill();
    if (o.hairStyle === 'shaggy' && view !== 'back') { c.beginPath(); const sx = view === 'side' ? R * 0.35 : 0; for (let i = 0; i <= 6; i++) { const x = sx - R * 0.75 + i * R * 0.25, y = -R * (i % 2 ? 0.28 : 0.5); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineTo(sx + R * 0.8, -R * 1.1); c.lineTo(sx - R * 0.8, -R * 1.1); c.closePath(); c.fillStyle = C.hair; c.fill(); }
    c.fillStyle = C.hairHi; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-R * 0.35, -R * 0.72, R * 0.35, R * 0.14, -0.4, 0, 7); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = 'rgba(30,30,34,.5)'; c.lineWidth = lw * 0.35; for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.28, rr = R * 0.82; c.beginPath(); c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); c.lineTo(Math.cos(a) * rr * 0.93, Math.sin(a) * rr * 0.93 + R * 0.04); c.stroke(); }
    c.restore();
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
    if (view === 'side' && !fem) { c.beginPath(); c.ellipse(-R * 0.2, R * 0.12, R * 0.15, R * 0.23, 0, 0, 7); fs(C.skin); c.beginPath(); c.arc(-R * 0.2, R * 0.12, R * 0.08, 0.9, Math.PI * 2 - 0.9); c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.stroke(); }
    if (view === 'side') { c.beginPath(); c.moveTo(R * 0.96, R * 0.05); c.quadraticCurveTo(R * 1.1, R * 0.15, R * 0.97, R * 0.25); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke(); }
    if (view !== 'back') face();
    if (fem && view !== 'back') { c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip(); c.fillStyle = C.hair; c.beginPath();
      if (view === 'side') { c.moveTo(-R, -R * 0.1); c.quadraticCurveTo(-R * 0.2, -R * 1.2, R * 0.95, -R * 0.35); c.quadraticCurveTo(R * 0.3, -R * 0.6, -R * 0.35, -R * 0.2); c.lineTo(-R * 0.6, R * 0.6); c.lineTo(-R, R * 0.6); }
      else { c.moveTo(-R, R * 0.15); c.quadraticCurveTo(-R * 0.95, -R * 0.8, 0, -R * 1.02); c.quadraticCurveTo(R * 0.95, -R * 0.8, R, R * 0.15); c.lineTo(R * 0.82, R * 0.1); c.quadraticCurveTo(R * 0.75, -R * 0.45, R * 0.1, -R * 0.5); c.quadraticCurveTo(-R * 0.5, -R * 0.3, -R * 0.8, R * 0.1); }
      c.closePath(); c.fill(); c.restore(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); }
    if (o.glasses && view !== 'back') { c.strokeStyle = INK; c.lineWidth = lw * 0.6; c.fillStyle = 'rgba(200,230,255,.18)';
      const gx = view === 'side' ? [R * 0.5] : [-R * 0.33, R * 0.33]; gx.forEach(x => { c.beginPath(); c.roundRect(x - R * 0.2, -R * 0.15, R * 0.4, R * 0.32, R * 0.08); c.fill(); c.stroke(); });
      if (gx.length > 1) { c.beginPath(); c.moveTo(-R * 0.13, -R * 0.02); c.lineTo(R * 0.13, -R * 0.02); c.stroke(); } }
    c.restore();
  };
  const face = () => {
    let mood = o.mood || 'neutral'; if (mood === 'shock') mood = 'scared'; if (mood === 'determined') mood = 'angry'; if (mood === 'cry') mood = 'sad';
    const [lx, ly] = o.look || [0, 0], side = view === 'side', eyes = side ? [R * 0.5] : [-R * 0.33, R * 0.33], ey = R * 0.02 + ly * 0.6;
    const closed = o.blink > 0.5 || mood === 'laugh' || mood === 'relieved' || mood === 'sad';
    // брови: [внутренний подъём, наружный подъём, толщина]
    const BR = { neutral: [-0.02, 0.05], smug: [-0.04, 0.06], happy: [0.1, 0.06], laugh: [0.1, 0.06], scared: [0.2, 0.14], worried: [0.16, -0.04], angry: [-0.16, 0.06], stern: [-0.1, 0], tired: [0.02, -0.02], sad: [0.18, -0.06], relieved: [0.06, 0.02] }[mood] || [0, 0];
    for (const ex of eyes) { const s = side ? -1 : Math.sign(ex), x = ex + lx, by = -R * 0.26 + ly * 0.5;
      c.beginPath(); c.moveTo(x + s * R * 0.2, by - BR[1] * R); c.quadraticCurveTo(x, by - R * 0.06 - (BR[0] + BR[1]) * R * 0.5, x - s * R * 0.18, by - BR[0] * R);
      c.strokeStyle = INK; c.lineWidth = lw * 1.5; c.stroke(); }
    for (const ex of eyes) {
      const x = ex + lx;
      if (closed) { c.beginPath(); if (mood === 'laugh' || mood === 'relieved') c.arc(x, ey + R * 0.05, R * 0.11, Math.PI + 0.35, -0.35); else c.arc(x, ey - R * 0.03, R * 0.11, 0.35, Math.PI - 0.35);
        c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
        if (mood === 'sad') { c.fillStyle = 'rgba(120,190,240,.85)'; c.beginPath(); c.moveTo(x - R * 0.04, ey + R * 0.08); c.quadraticCurveTo(x - R * 0.08, ey + R * 0.5, x - R * 0.02, ey + R * 0.6); c.quadraticCurveTo(x + R * 0.04, ey + R * 0.45, x + R * 0.02, ey + R * 0.08); c.fill(); }
        continue; }
      const big = mood === 'scared' ? 1.25 : mood === 'worried' || mood === 'happy' ? 1.1 : 1, rx = R * 0.13 * big, ry = R * 0.15 * big;
      c.beginPath(); c.ellipse(x, ey, rx, ry, 0, 0, 7); fs('#ffffff');
      const pr = mood === 'scared' ? R * 0.045 : R * 0.065; c.fillStyle = INK; c.beginPath(); c.arc(x + lx * 0.15 + (side ? R * 0.03 : 0), ey + ly * 0.2 + R * 0.02, pr, 0, 7); c.fill();
      // веки: прищур (ухмылка/сон/злость)
      const lid = { neutral: 0.45, smug: 0.55, tired: 0.62, angry: 0.4, stern: 0.3 }[mood] || 0;
      if (lid) { c.save(); c.beginPath(); c.ellipse(x, ey, rx + 1, ry + 1, 0, 0, 7); c.clip(); c.fillStyle = C.skin;
        const ly0 = ey - ry + 2 * ry * lid, tilt = mood === 'angry' ? (side ? 0.4 : -Math.sign(ex) * 0.5) * R * 0.1 : 0;
        c.beginPath(); c.moveTo(x - rx - 2, ly0 + tilt); c.lineTo(x + rx + 2, ly0 - tilt); c.lineTo(x + rx + 2, ey - ry - 3); c.lineTo(x - rx - 2, ey - ry - 3); c.closePath(); c.fill(); c.restore();
        line([[x - rx, ey - ry + 2 * ry * lid + tilt], [x + rx, ey - ry + 2 * ry * lid - tilt]], lw * 1.1); }
      c.beginPath(); c.ellipse(x, ey, rx, ry, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.stroke();
      if (mood === 'tired') { c.beginPath(); c.arc(x, ey + R * 0.12, R * 0.12, 0.4, Math.PI - 0.4); c.strokeStyle = '#9aa6c0'; c.lineWidth = lw * 0.6; c.stroke(); }
    }
    // нос (сбоку) и рот
    if (side) { c.beginPath(); c.moveTo(R * 0.86, R * 0.05); c.quadraticCurveTo(R * 1.04, R * 0.18, R * 0.88, R * 0.24); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke(); }
    const mx = (side ? R * 0.58 : 0) + lx * 0.6, my = R * 0.5 + ly * 0.4; c.strokeStyle = INK; c.lineWidth = lw * 0.95; c.beginPath();
    const open = (w, h, tongue) => { c.beginPath(); c.moveTo(mx - w, my - h * 0.2); c.quadraticCurveTo(mx, my - h * 0.35, mx + w, my - h * 0.2); c.quadraticCurveTo(mx + w * 0.8, my + h, mx, my + h); c.quadraticCurveTo(mx - w * 0.8, my + h, mx - w, my - h * 0.2); c.closePath(); fs('#6e2226');
      if (tongue) { c.save(); c.clip(); c.fillStyle = '#d0505a'; c.beginPath(); c.ellipse(mx, my + h * 0.85, w * 0.55, h * 0.4, 0, 0, 7); c.fill(); c.restore(); } };
    if (mood === 'happy') { open(R * 0.3, R * 0.22, false); c.save(); c.fillStyle = '#fff'; c.fillRect(mx - R * 0.24, my - R * 0.06, R * 0.48, R * 0.06); c.restore(); }
    else if (mood === 'laugh') open(R * 0.3, R * 0.32, true);
    else if (mood === 'scared') open(R * 0.14, R * 0.26, true);
    else if (mood === 'worried') { c.moveTo(mx - R * 0.2, my + R * 0.04); for (let i = 1; i <= 6; i++) c.lineTo(mx - R * 0.2 + i * R * 0.067, my + R * 0.04 + (i % 2 ? -1 : 1) * R * 0.035); c.stroke(); }
    else if (mood === 'angry') { c.beginPath(); c.roundRect(mx - R * 0.2, my - R * 0.03, R * 0.4, R * 0.14, R * 0.04); fs('#ffffff'); line([[mx - R * 0.2, my + R * 0.04], [mx + R * 0.2, my + R * 0.04]], lw * 0.5); }
    else if (mood === 'sad') { c.moveTo(mx - R * 0.18, my + R * 0.08); c.quadraticCurveTo(mx, my - R * 0.08, mx + R * 0.18, my + R * 0.08); c.stroke(); }
    else if (mood === 'stern') { c.moveTo(mx - R * 0.15, my + R * 0.03); c.quadraticCurveTo(mx, my - R * 0.01, mx + R * 0.15, my + R * 0.04); c.stroke(); }
    else if (mood === 'tired') { c.ellipse(mx, my, R * 0.05, R * 0.04, 0, 0, 7); fs('#6e2226'); }
    else if (mood === 'relieved') { c.moveTo(mx - R * 0.16, my); c.quadraticCurveTo(mx, my + R * 0.12, mx + R * 0.16, my); c.stroke(); }
    else { c.moveTo(mx - R * 0.26, my + R * 0.02); c.quadraticCurveTo(mx - R * 0.02, my + R * 0.12, mx + R * 0.24, my - R * 0.06); c.stroke();   // ухмылка
      line([[mx + R * 0.22, my - R * 0.08], [mx + R * 0.28, my - R * 0.02]], lw * 0.6); }
    if (mood === 'tired' || mood === 'worried' || o.sweat) { c.beginPath(); c.moveTo(R * 0.74, -R * 0.2); c.quadraticCurveTo(R * 0.86, R * 0.0, R * 0.8, R * 0.06); c.arc(R * 0.74, R * 0.04, R * 0.065, 0.3, Math.PI - 0.5); c.closePath(); fs('#8fd0f4'); }
    if (o.dirt) { c.save(); c.globalAlpha = o.dirt * 0.5; c.fillStyle = '#6b6258'; c.beginPath(); c.ellipse(-R * 0.5, R * 0.35, R * 0.18, R * 0.1, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(R * 0.45, -R * 0.45, R * 0.12, R * 0.07, -0.2, 0, 7); c.fill(); c.restore(); }
  };
  const armL = o.armL || [-0.12, 0.05], armR = o.armR || [0.12, -0.05], legLp = o.legL || [-0.04, 0.01], legRp = o.legR || [0.04, -0.01];
  if (view === 'back') { leg(-1, legLp); leg(1, legRp); torso(); arm(-1, armL, o.propL); arm(1, armR, o.propR); head(); }
  else if (view === 'side') { arm(-1, armL, o.propL); leg(-1, legLp); leg(1, legRp); torso(); head(); arm(1, armR, o.propR); }
  else { leg(-1, legLp); leg(1, legRp); torso(); head(); arm(-1, armL, o.propL); arm(1, armR, o.propR); }
  c.restore();
}
