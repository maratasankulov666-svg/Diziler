// Часть 1 ep04 «What If the Sun Went Out for 10 Years?»: крючок (0–3), восемь минут в Абердине (4–8), чернота (9–13),
// планеты и наука (14–18), люди с теплом и сеть (19–23), звонок Isla, реактор, дорога, женщина (24–27).
import { W, H, S, TAU, clamp, lerp, inv, eIO, eOut, eIn, rnd, noise1, fbm1, spring, wobble, ballistic, impactsOf, ell, rr, rgba, mixC, glow, puff, sparks, shards, stars, snow, fire, darkness, beam,
  hero, armTo, outlined, pill, UI, countUp, fmt, stage, flat, pan, push, walkPose, CAST, look, card, UIX } from './kit.js';
import { sun, earth } from '../../engine2/space.js';
import * as P from './props1.js';
import * as L from './loc1.js';

export function part1(X) {
  const { A, P0, PE, AT, fx, resAt, noSubAt } = X;
  const dbg = typeof location !== 'undefined' && location.search.includes('dbg=1');
  const shot = (t0, fn, o, label) => { if (dbg) console.log('SHOT ' + t0.toFixed(3) + ' ' + (label || '')); X.shot(t0, fn, o || {}); };
  const ticks = (t0, n, step, kind = 'tick', g = -8) => { for (let i = 0; i < n; i++) fx(t0 + i * step, kind, g); };
  const HZ = (x, y, R, z, o) => { const c = S.c; c.save(); c.translate(x, y); c.scale(1 / z, 1 / z); hero(0, 0, R * z, o); c.restore(); };   // герой, чёткий при увеличении камеры
  const black = () => { S.c.fillStyle = '#000'; S.c.fillRect(-60, -60, W + 120, H + 120); };
  const fade = (a) => { if (a <= 0) return; S.c.fillStyle = `rgba(0,0,0,${clamp(a)})`; S.c.fillRect(-60, -60, W + 120, H + 120); };
  const LEDfont = '210px Anton';

  // ---- события общей линии времени
  const tBlack = A('stops', 9), tGrab = A('gets', 7), tLaugh = A('laugh', 7) - .05;
  const secLeft = t => { const ks = [[P0(4), 480], [P0(5), 420], [P0(6), 300], [P0(7), 120]];
    const nums = ['ten', 'nine', 'eight', 'seven', 'six', 'five', 'four', 'three', 'two', 'one'];
    nums.forEach((w, i) => ks.push([A(w, 8), 10 - i])); ks.push([tBlack, 0]);
    for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, b] = [ks[i - 1], ks[i]]; return lerp(a[1], b[1], inv(a[0], b[0], t)); }
    return t < ks[0][0] ? 480 : 0; };
  // ======================================================================= ОБЩИЕ СЦЕНЫ
  const kidO1 = { ...look(11, 3, 'm'), top: '#e8c62a', topSh: '#b09618' }, kidO2 = { ...look(13, 4, 'f'), top: '#4aa0e0', topSh: '#2f78b0' };
  const hero0 = { X: -4.2, D: 7.6 }, tbl0 = { X: -4.2, D: 7.0 };
  // положение всего, что связано со столиком героя
  const geo = () => { const T = L.at(tbl0.X, tbl0.D), Hh = L.at(hero0.X, hero0.D), k = T.k, topY = T.y - .72 * k, s = k / 123;
    const B = L.at(-3.4, 6.7), binTop = B.y - 1.0 * B.k; return { T, Hh, k, topY, s, B, binTop, plate: [T.x - .11 * k, topY + 3 * s], cup: [T.x + .13 * k, topY + 1 * s], phone: [T.x + .02 * k, topY + 5 * s] }; };
  // чайка: перед grab сидит на урне и смотрит на бутерброд, в момент tGrab хватает, улетает влево вверх
  const gullState = (t) => { const g = geo(), sc = .6 * g.B.k / 76, perch = [g.B.x, g.binTop], tg = tGrab, t0 = tg - .55, target = [g.plate[0] + 62 * sc * 1.2, g.plate[1] - 34 * sc];
    if (t < t0) return { x: perch[0], y: perch[1] + Math.abs(Math.sin(t * 3.1)) * -2 * sc, fly: 0, dir: -1, sc, head: Math.sin(t * 2.3) * .8, beak: 0, carry: false };
    if (t < tg) { const u = inv(t0, tg, t), e = eIO(u); return { x: lerp(perch[0], target[0], e), y: lerp(perch[1], target[1], e) - Math.sin(u * Math.PI) * 60 * sc, fly: 1, dir: -1, sc, flap: t * 5.2, beak: u > .75 ? 1 : 0, head: 0, carry: false }; }
    const u = t - tg; return { x: target[0] - 190 * u - 60 * u * u, y: target[1] - 70 * u - 200 * u * u * 1.0, fly: 1, dir: -1, sc, flap: t * 4.4, beak: u < .12 ? 1 : 0, head: 0, carry: true, u }; };
  // ходоки по тротуарам (положение — функция абсолютного времени)
  const WALK = [{ X: -7.5, D0: 44, v: -1.3, O: look(1, 4, 'f') }, { X: -7.1, D0: 14, v: 1.15, O: look(2, 4, 'm'), back: true }, { X: -3.8, D0: 52, v: -1.2, O: look(5, 4, 'f') },
    { X: 5.4, D0: 70, v: -1.35, O: look(6, 4, 'm') }, { X: 6.2, D0: 18, v: 1.2, O: look(9, 4, 'f'), back: true }, { X: 5.8, D0: 40, v: -1.1, O: look(10, 4, 'f') }, { X: -7.8, D0: 34, v: 1.1, O: look(14, 4, 'm'), back: true }];
  const walkD = (w, t, tf) => { const tt = tf != null ? Math.min(t, tf) : t; return w.D0 + w.v * tt; };
  // САМ СЦЕНА КАФЕ.  o: night, frozen (стоят и смотрят вверх), heroMood, heroArms ('rest'|'cup'|'laugh'|'up'), lamp, noKid, noWalk, headUp, ...
  function cafe(t, z, o = {}) {
    const g = geo(), night = !!o.night, frozenT = o.frozen ? (o.frozenAt ?? tBlack) : null;
    const lights = []; const up = o.up ? -1 : 0;
    if (night && o.lamp) { const Hh = g.Hh, hx = Hh.x, hy = Hh.y + .7 * Hh.R - 5.64 * Hh.R; lights.push({ x: hx, y: hy + Hh.R * 2, r: Hh.R * 6, a: .55 }, { cone: [hx, hy, o.beam ?? -1.2, Hh.R * 30, .32], a: .7 }); }
    L.street(t, { night, kidO1, kidO2, dark: o.dark ?? .8, ring: o.ring, holeR: o.holeR, holeA: o.holeA, lights, add: (st) => {
      // --- столик героя
      const topY = g.topY, Tx = g.T.x, Rh = g.Hh.R, hs = g.s;
      st.add(g.Hh.D, () => {   // герой сидит за столом (рисуем выше столешницы)
        const c = S.c, Yh = g.Hh.y + .7 * Rh, hand = (side, tx, ty) => armTo(Rh, 'front', side, [tx, ty]);
        let armL = [-.35, .5], armR = [.35, -.5], mood = o.heroMood || 'neutral', lk = o.heroLook ? [o.heroLook[0] * Rh * z, o.heroLook[1] * Rh * z] : [0, 0], blink = undefined, tilt = o.heroTilt || 0;
        const tableLocalY = topY - Yh - .06 * Rh;
        if (o.heroArms === 'cup') { const u = o.cupU ?? 1; armR = hand(1, lerp(.95 * Rh, .45 * Rh, u), lerp(tableLocalY, -4.55 * Rh, u)); armL = hand(-1, -.9 * Rh, tableLocalY); }
        else if (o.heroArms === 'laugh') { armL = hand(-1, -1.0 * Rh, -2.5 * Rh); armR = hand(1, 1.0 * Rh, -2.5 * Rh); mood = 'happy'; }
        else if (o.heroArms === 'up') { armL = hand(-1, -.9 * Rh, tableLocalY); armR = hand(1, .9 * Rh, tableLocalY); }
        else { armL = hand(-1, -.9 * Rh, tableLocalY); armR = hand(1, .85 * Rh, tableLocalY); }
        c.save(); c.beginPath(); c.rect(Tx - Rh * 9, topY - Rh * 14, Rh * 18, Rh * 14 + g.s * 3); c.clip();
        const sh = o.heroLaugh ? Math.sin(t * 22) * 2 * Rh / 38 : 0;
        const hopt = { view: 'front', mood, look: lk, armL, armR, tilt, lamp: !!o.lamp, beam: o.lamp ? (o.beam ?? null) : null, light: night ? .5 : 1, tint: night ? ['#0a1230', .25] : null, noShadow: true };
        if (o.heroArms === 'cup') hopt.propR = (cc, [hx, hy], R) => { cc.fillStyle = '#f2efe8'; cc.strokeStyle = '#1b1b1f'; cc.lineWidth = R * .07; cc.beginPath(); cc.moveTo(hx - R * .3, hy - R * .45); cc.lineTo(hx + R * .3, hy - R * .45); cc.lineTo(hx + R * .22, hy + R * .1); cc.lineTo(hx - R * .22, hy + R * .1); cc.closePath(); cc.fill(); cc.stroke(); cc.fillStyle = '#5b3a24'; cc.fillRect(hx - R * .26, hy - R * .4, R * .52, R * .1); };
        HZ(Tx + sh, Yh, Rh, z, hopt); c.restore();
      }, { kind: 'person', y: g.Hh.y, s: g.Hh.R / 36 });
      st.add(g.T.D, () => {   // стол + предметы
        const c = S.c; P.table(Tx, g.T.y, hs, { col: '#ece6d6' });
        if (!o.sandwichGone) P.sandwich(g.plate[0], g.plate[1], hs * .62, { rot: wobble(t, tGrab - .5, 6, 7) * .15 });
        if (o.sandwichGone === 2) { c.fillStyle = '#f4f1ea'; c.strokeStyle = '#1b1b1f'; c.lineWidth = Math.max(1.2, 2 * hs); ell(g.plate[0], g.plate[1], 37 * hs, 8 * hs); c.fill(); c.stroke(); }
        if (!o.cupUp) P.cup(g.cup[0], g.cup[1], hs * .52, t, o.steam ?? 1);
        // телефон на столе
        c.fillStyle = '#15171c'; c.strokeStyle = '#000'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(g.phone[0] - 6 * hs, g.phone[1] - 3 * hs, 14 * hs, 6 * hs, 1.5 * hs); c.fill(); c.stroke();
        c.fillStyle = night ? '#bcd8ff' : '#d8e8ff'; c.fillRect(g.phone[0] - 4.5 * hs, g.phone[1] - 2 * hs, 11 * hs, 3.2 * hs);
      }, { kind: 'table', small: 1, big: 1 });
      // --- урна и чайка
      st.add(g.B.D, () => { const c = S.c, B = g.B; c.fillStyle = '#2d3a34'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 3; c.beginPath(); c.roundRect(B.x - .26 * B.k, B.y - 1.0 * B.k, .52 * B.k, 1.0 * B.k, 6); c.fill(); c.stroke();
        c.fillStyle = '#16221d'; c.beginPath(); c.roundRect(B.x - .3 * B.k, B.y - 1.04 * B.k, .6 * B.k, .08 * B.k, 4); c.fill(); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.25)'; ell(B.x, B.y + 2, .4 * B.k, .06 * B.k); c.fill();
        if (!o.noGull) { const gs = gullState(t); P.gull(gs.x, gs.y, gs.sc, t, { fly: gs.fly, dir: gs.dir, head: gs.head, beak: gs.beak, flap: gs.flap });
          if (gs.carry) P.sandwich(gs.x - 70 * gs.sc * 1.0, gs.y - 52 * gs.sc, gs.sc * .55, { noPlate: true, rot: -.5 + Math.sin(t * 20) * .12 }); } }, { kind: 'bin', small: 1, big: 1 });
      // --- мужчина за соседним столиком
      { const M = L.at(-5.7, 9.2), Mt = L.at(-5.7, 8.7), mTop = Mt.y - .72 * Mt.k, ms = Mt.k / 123, laugh = t > tLaugh && !o.frozen && t < tLaugh + 3.5;
        st.add(M.D, () => { const c = S.c; c.save(); c.beginPath(); c.rect(M.x - M.R * 9, mTop - M.R * 14, M.R * 18, M.R * 14); c.clip();
          const sh = laugh ? Math.sin(t * 20) * M.R * .04 : 0, wb = laugh ? Math.sin(t * 12) * .06 : 0;
          P.stick(M.x + sh, M.y + .7 * M.R, M.R, look(31, 6, 'm'), { mood: laugh ? 'happy' : (night ? 'scared' : 'neutral'), look: o.frozen ? [0, -M.R * .22] : [0, 0], lean: wb, armL: [-.3, .7], armR: [.3, -.7], i: 4 }); c.restore(); }, { kind: 'person', y: M.y, s: M.R / 36 });
        st.add(Mt.D, () => { P.table(Mt.x, Mt.y, ms, { col: '#e4ddcc' }); P.cup(Mt.x - .12 * Mt.k, mTop + 2 * ms, ms * .5, t, .7); }, { kind: 'table', small: 1, big: 1 }); }
      // --- женщина загорает (откинулась, лицо вверх, глаза закрыты)
      { const Wm = L.at(-6.4, 6.1), Wt = L.at(-6.4, 5.7), wTop = Wt.y - .72 * Wt.k, ws = Wt.k / 123, wr = Wm.R;
        st.add(Wm.D, () => { const c = S.c; c.save(); c.beginPath(); c.rect(Wm.x - wr * 9, wTop - wr * 14, wr * 18, wr * 14); c.clip();
          P.stick(Wm.x, Wm.y + .7 * wr, wr, look(40, 9, 'f'), { mood: night ? 'scared' : 'happy', look: night ? [0, -wr * .22] : [0, -wr * .2], blink: night ? 0 : 1, lean: -.04, armL: [-.5, .9], armR: [.5, -.9], i: 2 }); c.restore(); }, { kind: 'person', y: Wm.y, s: wr / 36 });
        st.add(Wt.D, () => { P.table(Wt.x, Wt.y, ws, { col: '#ece6d6' }); }, { kind: 'table', small: 1, big: 1 }); }
      // --- ходоки
      if (!o.noWalk) WALK.forEach((w, i) => { const D = walkD(w, t, frozenT); if (D < 3.6 || D > 120) return; const Pn = L.at(w.X, D), dist = Math.abs(w.v) * (frozenT != null ? Math.min(t, frozenT) : t), fr = frozenT != null && t >= frozenT;
        st.add(D, () => { P.stick(Pn.x, Pn.y, Pn.R, w.O, { walk: fr ? null : dist / 1.5 + i * .3, back: !fr && w.back, mood: fr ? 'scared' : 'neutral', look: fr ? [0, -Pn.R * .22] : [0, 0], armL: fr ? [-.15, 0] : undefined, i }); }, { kind: 'person', y: Pn.y, s: Pn.R / 36 }); });
      // --- мальчик на самокате (проезжает слева направо перед столиками)
      if (!o.noKid) { const tk0 = o.kidT0 ?? P0(5) - .25, Xk = -9.4 + 1.9 * (t - tk0), Kp = L.at(Xk, 4.9), dist = 1.9 * (t - tk0), rk = Kp.R * .6;
        if (t > tk0 - 1 && Xk < 6 && !(frozenT != null && t >= frozenT)) st.add(4.9, () => { const hb = P.scooter(Kp.x, Kp.y, Kp.k / 123 * .82, 1, dist / .1);
          P.stick(Kp.x - 3 * rk * .1, Kp.y - .16 * Kp.k, rk, CAST.kidA, { mood: 'happy', armR: [1.15, .25], armL: [.8, .5], legL: [.08, 0], legR: [-.2, .1], i: 7, facing: 1 }); }, { kind: 'person', y: Kp.y, s: rk / 36, small: 1 }); }
      // --- машины на дороге
      if (!o.noCars) for (const cr of [{ X: -1.3, D0: 70, v: -7.5, col: '#b8c4cc' }, { X: 2.6, D0: 18, v: 8.5, col: '#7a2f2f', away: 1 }, { X: -1.6, D0: 150, v: -8, col: '#e8e4d6' }]) { const D = cr.D0 + cr.v * ((t + 4 + (cr.D0 > 100 ? 7 : 0)) % 20) * 1; const DD = ((D % 140) + 140) % 140 + 8; const Cp = L.at(cr.X, DD);
        if (!(frozenT != null && t >= frozenT)) st.add(DD, () => P.carRear(t, Cp.x, Cp.y, 1.8 * Cp.k, cr.col, { brake: 0 }), { kind: 'car', small: 1, big: 1 }); }
    } });
    if (night) {   // свет окон и фонарь героя (поверх темноты)
      const g2 = geo(); if (o.lamp) { const Hh = g2.Hh, hx = Hh.x, hy = Hh.y + .7 * Hh.R - 5.64 * Hh.R; glow(hx, hy, Hh.R * 3.2, '#fff2c0', .6); beam(t, hx, hy, o.beam ?? -1.2, Hh.R * 20, .3, { a: .35 }); }
    }
  }
  const cafeCam = (lt, d, a, b, o) => [[0, a[0], a[1], a[2]], [d, b[0], b[1], b[2]]];
  // удобные точки: центр сцены кафе
  const G = geo(); const HX = G.Hh.x, HY = G.Hh.y - 4.25 * G.Hh.R + 18;   // голова героя
  const SHOW = (lt, d, ks, o, draw) => flat(lt, ks, o, v => draw(v.s));

  // ======================================================================= ХУК 0–3
  fx(0, 'hit', -2); fx(0, 'amb:none'); fx(0, 'mus', .5);
  // 0a: Солнце на чёрном; на слове out гаснет
  const tOut = A('out', 0) - .02;
  shot(0, (lt, d, t) => {
    const k = lt < tOut ? 0 : 1, c = S.c;
    flat(lt, [[0, W / 2, H / 2, 1.0], [tOut, W / 2, H / 2, 1.12], [tOut + .12, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.08]], { hits: [tOut], shakes: [tOut], hand: 4 }, () => {
      black(); stars(t, -100, -100, W + 200, H + 200, { n: 240, a: .8, seed: 5 });
      if (!k) { sun(t, W / 2, H / 2 - 20, 260); } else { P.sunHole(t, W / 2, H / 2 - 20, 262, { ring: .5 }); }
    });
    // LED-часы 12:00
    P.timerHud(t, 0, { big: true, x: W / 2 - 260, y: 60, alpha: 0 });
    c.save(); c.font = LEDfont; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = k ? 'rgba(255,60,40,.9)' : 'rgba(255,230,160,.95)'; if (!k) glow(W / 2, 170, 300, '#ffd070', .25); c.fillText('12:00', W / 2, 150); c.restore();
    if (k) { const u = lt - tOut; fade(Math.max(0, .5 - u * 3)); }
  }, null, 'sun goes out');
  fx(.2, 'riser', -8, 2.2); fx(tOut, 'powerdown', -3); fx(tOut, 'hit', -2); fx(tOut + .05, 'rumble', -10);
  // 0b: восемь минут двадцать секунд — Солнце-дыра слева, Земля справа, «последний свет» несётся к Земле
  const tBut = A('but', 0) - .05, tThat = A("that's", 0) - .05;
  const sunEarth = (t, lt, d, o) => {
    const c = S.c, x0 = 150, x1 = 1640, u = clamp((lt + (o.off || 0)) / o.total), ex = lerp(x0 + 160, x1 - 150, u);
    black(); stars(t, -100, -100, W + 200, H + 200, { n: 200, a: .6, seed: 8 });
    // свет между фронтом и Землёй
    const g = c.createLinearGradient(ex, 0, x1, 0); g.addColorStop(0, 'rgba(255,225,150,.55)'); g.addColorStop(1, 'rgba(255,225,150,.1)'); c.fillStyle = g; c.beginPath(); c.moveTo(ex, 540 - 60); c.lineTo(x1 - 100, 540 - 150); c.lineTo(x1 - 100, 540 + 150); c.lineTo(ex, 540 + 60); c.closePath(); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const px = lerp(ex, x1 - 100, ((i / 24 + t * .35) % 1)), py = 540 + (rnd(i, 3) - .5) * lerp(110, 290, inv(ex, x1, px)); glow(px, py, 14, '#ffe9a0', .7); } c.restore();
    // фронт «последнего света» — яркая дуга
    c.save(); c.strokeStyle = '#fff4c8'; c.lineWidth = 10; c.shadowColor = '#ffd070'; c.shadowBlur = 30; c.beginPath(); c.ellipse(ex, 540, 28, 130, 0, -1.45, 1.45); c.stroke(); c.restore(); glow(ex, 540, 150, '#ffd070', .6);
    P.sunHole(t, x0 - 40, 540, 230, { ring: .5 }); earth(t, x1, 540, 125, { dayDir: -1, spin: 4 });
    // линия расстояния
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(x0 + 190, 760); c.lineTo(x1 - 130, 760); c.stroke(); c.setLineDash([]);
    if (!o.noLabels) { outlined('150,000,000 KM', (x0 + x1) / 2, 815, 56, { fill: '#cfe4ff', sw: .12 }); outlined('SUN', x0 + 90, 330, 54, { fill: '#ffd23f', sw: .12 }); outlined('EARTH', x1, 330, 54, { fill: '#7fd8ff', sw: .12 }); }
    return ex;
  };
  shot(tBut, (lt, d, t) => {
    flat(lt, [[0, W / 2 - 60, H / 2, 1.0], [d, W / 2 + 120, H / 2, 1.12]], { hand: 3 }, () => { sunEarth(t, lt, d, { total: PE(0) - tBut + .2 }); });
    const sec = Math.max(0, 500 - lt * 1); P.timerHud(t, sec, { big: true, x: W / 2 - 260, y: 60, alpha: clamp(lt * 5) });
  }, { tr: 'whip', dir: 1 }, '8:20 light travel');
  ticks(tBut + .2, 8, 1, 'tick', -12); fx(A('eight', 0), 'ping', -6);
  shot(tThat, (lt, d, t) => {
    const total = PE(0) - tBut + .2, off = tThat - tBut;
    flat(lt, [[0, W / 2 + 120, H / 2, 1.12], [d, W / 2 + 560, H / 2 + 20, 1.6]], { hand: 3, hits: [d * .5] }, () => { sunEarth(t, lt + off, d, { total, noLabels: true }); });
    P.timerHud(t, Math.max(0, 500 - (lt + off)), { big: true, x: W / 2 - 260, y: 60 });
    const k = spring(lt, .25, 3, .5); outlined('LIGHT TAKES 8 MIN 20 SEC', W / 2, 830, 70, { fill: UI.key, sw: .1, scale: .6 + .4 * k, alpha: clamp(lt * 6) });
  }, { tr: 'flash' }, 'light reaches earth');
  fx(tThat, 'riser', -9, 2.5); fx(PE(0) - .1, 'hit', -6);

  // ---- 1: мир улыбается
  fx(P0(1) - .1, 'amb:calm'); fx(P0(1) - .1, 'mus', .45);
  const tKids = A('kids', 1) - .05, tCoffee = A('coffee', 1) - .08, tBlk = A('black', 1) - .03, tNoon = A('noon', 1) - .05, tThen = A('then', 1) - .05;
  shot(P0(1) - .1, (lt, d, t) => {   // общий план кафе, солнце, люди
    flat(lt, [[0, 1090, 560, 1.35], [d, 1010, 540, 1.1]], { hand: 3 }, v => cafe(t, v.s, { heroMood: 'happy', heroArms: 'up' }));
    P.timerHud(t, 500 - lt - P0(1) * 0, {});
  }, { tr: 'dip' }, 'world smiles');
  fx(P0(1) - .1, 'amb:crowd', -12);
  shot(tKids, (lt, d, t) => {   // качели с детьми, крупно
    flat(lt, [[0, 1262, 448, 6.6], [d, 1262, 452, 7.4]], { hand: 3 }, v => cafe(t, v.s, { noKid: true, noWalk: true, noCars: true }));
    P.timerHud(t, 500 - (t - P0(1)), {});
  }, { tr: 'whip', dir: -1 }, 'swings');
  ticks(tKids + .25, 3, .9, 'pop', -14);
  shot(tCoffee, (lt, d, t) => {   // кофе в солнце: пар
    flat(lt, [[0, G.cup[0] - 20, G.cup[1] - 70, 5.2], [d, G.cup[0] - 40, G.cup[1] - 80, 6.2]], { hand: 3 }, v => { cafe(t, v.s, { heroMood: 'happy', noKid: true, noWalk: true, noCars: true, steam: 1.6 });
      glow(G.cup[0], G.cup[1] - 40, 200, '#fff0b0', .22); });
    P.timerHud(t, 500 - (t - P0(1)), {});
  }, { tr: 'flash' }, 'coffee in sun');
  fx(tCoffee, 'pour', -12);
  shot(tThen, (lt, d, t) => {   // вдруг небо чернеет: резкая смена кадра дня на ночь
    const tb = tBlk - tThen, night = lt >= tb;
    flat(lt, [[0, 960, 420, 1.15], [d, 960, 360, 1.0]], { hits: [tb], shakes: [tb], hand: 3 }, v => cafe(t, v.s, { night, heroMood: night ? 'scared' : 'happy', heroArms: 'up', frozen: night, frozenAt: tThen + tb, up: night, dark: .86 }));
    if (!night) P.timerHud(t, 0, {}); else { fade(Math.max(0, .35 - (lt - tb) * 2)); }
    if (lt >= tb && lt < tb + .06) { S.c.fillStyle = 'rgba(255,255,255,.7)'; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'whip', dir: 1 }, 'sky turns black (cut)');
  fx(tBlk, 'powerdown', -2); fx(tBlk, 'hit', -1); fx(tBlk + .05, 'amb:dark', -10);
  shot(tNoon, (lt, d, t) => {   // «at noon»: ночная улица, надпись 12:00
    flat(lt, [[0, 980, 380, 1.02], [d, 1100, 300, 1.2]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, frozenAt: tThen - 1, heroMood: 'scared', heroArms: 'up', up: true, dark: .86 }));
    const k = spring(lt, .08, 3, .45); outlined('12:00', W / 2, 230, 260, { fill: '#ff3b2e', sw: .1, scale: .7 + .3 * k, alpha: clamp(lt * 8) }); outlined('NOON', W / 2, 400, 110, { fill: '#fff', sw: .1, scale: .7 + .3 * k, alpha: clamp((lt - .12) * 8) });
  }, { tr: 'flash' }, 'at noon, night');
  fx(tNoon, 'hit', -3); fx(tNoon + .1, 'heartbeat', -6);

  // ---- 2: холод — это просто, настоящая цель — свет на льду
  fx(P0(2) - .05, 'amb:wind'); fx(P0(2) - .05, 'mus', .5);
  // фон «ледяного будущего»: тёмно-синий, снег, иней
  const iceBg = (t, lt, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02050c'); g.addColorStop(.7, '#0a1626'); g.addColorStop(1, '#16283c'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
    stars(t, -60, -60, W + 120, 600, { n: 200, a: .7, seed: 3 }); snow(t, { n: 260, a: .8, wind: 0, speed: 75, size: 3 });
    const c2 = S.c; c2.fillStyle = 'rgba(8,16,30,.9)'; c2.beginPath(); c2.moveTo(-60, 800); for (let x = -60; x <= W + 60; x += 70) c2.lineTo(x, 760 - Math.abs(noise1(x * .02, 5)) * 60 - (rnd(Math.floor(x / 140), 6) > .6 ? 50 : 0)); c2.lineTo(W + 60, 800); c2.fill();
    c2.fillStyle = 'rgba(255,214,140,.35)'; for (let i = 0; i < 24; i++) c2.fillRect(rnd(i, 3) * W, 745 + rnd(i, 4) * 40, 5, 6); c2.fillStyle = 'rgba(8,16,30,.9)'; c2.fillRect(-60, 790, W + 120, 400); snow(t, { n: 60, a: .5, wind: 0, speed: 90, size: 4, seed: 9 }); };
  const faceShot = (lt, d, t, o = {}) => {   // крупный план героя в холоде
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2 + (o.dx || 0), 560, o.z1 || 1.08]], { hits: o.hits || [], shakes: o.shakes || [], hand: 5 }, () => {
      iceBg(t, lt); if (o.glow) glow(W / 2 + 900, 540, 900, '#ff9a3a', o.glow); const sh = o.shiver ? Math.sin(t * 40) * 2.5 : 0;
      HZ(W / 2 + sh, 1480, 200, 1, { view: 'front', mood: o.mood || 'worried', look: o.look || [0, 0], lamp: false, scarfSwing: .3, tint: o.tint || ['#6a9ae0', .12], rim: o.rim, light: .8, age: o.age });
      const c3 = S.c; c3.fillStyle = 'rgba(240,248,255,.9)'; for (let i = 0; i < 46; i++) { const a2 = Math.PI * (1.12 + rnd(i, 3) * .76), r2 = 150 + rnd(i, 4) * 120; c3.beginPath(); c3.arc(W / 2 + Math.cos(a2) * r2 * 1.05, 470 + Math.sin(a2) * r2 * .9, 2 + rnd(i, 5) * 4, 0, TAU); c3.fill(); }
      c3.strokeStyle = 'rgba(240,248,255,.75)'; c3.lineWidth = 6; c3.beginPath(); c3.moveTo(W / 2 - 150, 380); c3.quadraticCurveTo(W / 2, 330, W / 2 + 150, 380); c3.stroke();
      for (let i = 0; i < 4; i++) { const ph = (lt * .6 + i / 4) % 1, r = 36 + ph * 120, px = W / 2 + 20 + ph * 110, py = 590 - ph * 120; const gr = c3.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(235,245,255,${.7 * (1 - ph)})`); gr.addColorStop(1, 'rgba(235,245,255,0)'); c3.fillStyle = gr; c3.fillRect(px - r, py - r, r * 2, r * 2); } });
  };
  shot(P0(2), (lt, d, t) => { faceShot(lt, d, t, { mood: 'worried', shiver: true }); outlined('−18°C', W / 2 - 560, 300, 130, { fill: '#8fd0ff', sw: .1, alpha: clamp(lt * 5), rot: -.06 }); }, { tr: 'dip' }, 'cold face');
  ticks(P0(2) + .2, 5, .12, 'crunch', -18);
  const tWrong = A('wrong', 2) - .06;
  shot(tWrong, (lt, d, t) => { faceShot(lt, d, t, { mood: 'determined', z1: 1.2, hits: [.05], shakes: [.05], rim: { c: '#ff5a3a', a: .8, dir: [-1, -.2], w: .12 } }); P.stampText(t, tWrong + .05, 'WRONG', W / 2, 250, 230, { rot: -.09, scale: 1 }); S.c.fillStyle = `rgba(255,255,255,${.6 * Math.max(0, 1 - lt * 7)})`; S.c.fillRect(0, 0, W, H); }, { tr: 'flash' }, 'WRONG');
  fx(tWrong + .05, 'stamp', -1); fx(tWrong + .05, 'hit', -3);
  const tEasy = A('easy', 2) - .5;
  shot(tEasy, (lt, d, t) => {   // термометр падает, «EASY» — холод лёгкая часть
    const c = S.c; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07101e'); g.addColorStop(1, '#11233a'); c.fillStyle = g; c.fillRect(0, 0, W, H); snow(t, { n: 90, a: .6, wind: 10, speed: 50 });
    const v = lerp(18, -70, eIO(clamp(lt / (d * .6)))); flat(lt, [[0, 760, 520, 1.0], [d, 760, 520, 1.1]], { hand: 3 }, () => P.thermometer(t, 760, 880, 760, v));
    outlined(Math.round(v) + '°C', 1280, 360, 220, { fill: v < -20 ? '#8fd0ff' : '#fff', sw: .1 }); P.stampText(t, A('easy', 2) - tEasy + .1 + tEasy, 'EASY', 1280, 600, 180, { col: '#5adc7a', rot: .06 });
  }, { tr: 'whip', dir: -1 }, 'thermometer easy');
  ticks(tEasy + .1, 14, .12, 'tick', -14); fx(A('easy', 2), 'stamp', -3);
  const tYear = A('year', 2, 0) - .1;
  const iceWalk = (t, lt, d, o = {}) => {   // замёрзший океан, маленькая фигурка с санями идёт к оранжевому свету
    const c = S.c, hz = 600; const g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#01030a'); g.addColorStop(1, '#0d1a2e'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, hz + 100);
    stars(t, -100, -100, W + 200, hz, { n: 260, a: .9, seed: 6 }); P.sunHole(t, 420, 160, 55, { ring: .15 });
    const gx = 1500; glow(gx, hz, 1000, '#ff7a22', .5 * (o.gl ?? 1)); glow(gx, hz - 8, 360, '#ffb25a', .6 * (o.gl ?? 1));
    const ig = c.createLinearGradient(0, hz, 0, H); ig.addColorStop(0, '#2a4260'); ig.addColorStop(1, '#0a1626'); c.fillStyle = ig; c.fillRect(-100, hz, W + 200, H - hz + 100);
    c.fillStyle = 'rgba(255,150,60,.35)'; c.beginPath(); c.moveTo(gx - 40, hz + 2); c.lineTo(gx + 40, hz + 2); c.lineTo(gx + 520, H); c.lineTo(gx - 600, H); c.closePath(); c.fill();   // отражение на льду
    c.strokeStyle = 'rgba(190,220,255,.18)'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = rnd(i, 3) * 2400 - 200, y = hz + 30 + Math.pow(rnd(i, 4), 1.6) * 460; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120 + rnd(i, 5) * 200, y + (rnd(i, 6) - .5) * 14); c.stroke(); }
    c.fillStyle = '#e8f2ff'; for (let i = 0; i < 40; i++) { const x = (rnd(i, 7) * 2200 + t * 4) % 2200 - 100, y = hz + 20 + rnd(i, 8) * 480; ell(x, y, 2.4 * (y - hz) / 400, 1.2); c.fill(); }
    // фигурка с санями
    const k = clamp(lt / d), fx0 = lerp(560, 1010, k), s = 1.0, fy = 880 - k * 40, R = 30; const hs = 1.2;
    const hx = fx0, hyy = fy, walk = (lt * 1.3);
    c.strokeStyle = '#1b1b1f'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + 4, hyy - 60); c.quadraticCurveTo(hx - 120, hyy - 20, hx - 210, hyy - 4); c.stroke();     // верёвка к саням
    c.fillStyle = '#6b4a2a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 3; c.beginPath(); c.roundRect(hx - 330, hyy - 22, 140, 22, 5); c.fill(); c.stroke(); c.fillStyle = '#d9802e'; c.beginPath(); c.roundRect(hx - 322, hyy - 44, 60, 24, 4); c.fill(); c.stroke(); c.fillStyle = '#c8473c'; c.beginPath(); c.roundRect(hx - 258, hyy - 38, 46, 18, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.3)'; ell(hx - 260, hyy + 3, 90, 7); c.fill();
    const w = walkPose(walk, .9); HZ(hx, hyy, R, 1, { view: 'side', facing: 1, mood: 'tired', lean: .22, legL: w.legL, legR: w.legR, armL: [.35, .2], armR: [-.9, -.2], lamp: true, beam: .0, beamLen: 260, vel: 150, shadowA: .3, rim: { c: '#ff9a3a', a: .8, dir: [1, 0], w: .12 } });
    for (let i = 0; i < 2; i++) { const ph = ((lt + i * .5) * .8) % 1; puff(ph, 0, hx - 10 - ph * 40, hyy - R * 4.4 - ph * 26, { n: 0 }); }
    return { hx, hyy };
  };
  shot(tYear, (lt, d, t) => {
    flat(lt, [[0, 1010, 620, 1.0], [d, 1000, 650, 1.18]], { hand: 3 }, () => { iceWalk(t, lt, d); });
    const n = countUp(lt, .25, d * .8, 0, 900); outlined(fmt(n) + ' KM', W / 2, 190, 190, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .1, 3, .5), alpha: clamp(lt * 6) });
  }, { tr: 'whip', dir: 1 }, '900 km ice walk');
  fx(tYear, 'amb:wind'); ticks(tYear + .3, 8, .5, 'crunch', -16); fx(A('nine', 2) - .1, 'riser', -9, 2);
  const tLast = A('last', 2) - .1;
  shot(tLast, (lt, d, t) => {   // к последнему свету: наезд на оранжевое сияние
    flat(lt, [[0, 1250, 640, 1.15], [d, 1480, 560, 1.7]], { hand: 3 }, () => { iceWalk(t, lt + 1.5, 6, { gl: 1.4 }); });
    glow(W / 2 + 560, H / 2 - 40, 700, '#ffa04a', .22 + .1 * Math.sin(lt * 5));
  }, { tr: 'dip' }, 'toward last light');
  fx(tLast, 'riser', -8, 2.2);

  // ---- 3: «лучше бы остался в темноте»
  fx(P0(3) - .1, 'mus', .3);
  shot(P0(3) - .1, (lt, d, t) => { faceShot(lt, d, t, { mood: 'tired', glow: .5, z1: 1.14, rim: { c: '#ff9a3a', a: .9, dir: [1, -.1], w: .12 }, tint: ['#d88a50', .12], age: 0 }); }, { tr: 'flash' }, 'face lit by glow');
  const tStayed = A('stayed', 3) - .1;
  shot(tStayed, (lt, d, t) => { faceShot(lt, d, t, { mood: 'scared', z1: 1.2, glow: .5 * (1 - clamp(lt / (d * .8))) }); fade(inv(d * .45, d - .05, lt)); }, { tr: 'whip', dir: -1 }, 'wish in dark, fade out');
  fx(tStayed, 'heartbeat', -4); fx(PE(3) - .4, 'powerdown', -8);

  // ======================================================================= ВОСЕМЬ МИНУТ 4–8
  fx(P0(4), 'amb:calm'); fx(P0(4), 'mus', .35); fx(P0(4), 'amb:crowd', -12);
  shot(P0(4) - .05, (lt, d, t) => {   // общий: Абердин, июнь, полдень
    flat(lt, [[0, 1040, 600, 1.2], [d, 980, 500, 1.0]], { hand: 3 }, v => cafe(t, v.s, { heroMood: 'happy', heroArms: 'rest' }));
    const k = spring(lt, .1, 3, .5); outlined('ABERDEEN, SCOTLAND', 520, 215, 62, { fill: '#fff', sw: .12, scale: .7 + .3 * k, alpha: clamp(lt * 5) * clamp((d - lt) * 3) }); outlined('FIRST WARM DAY OF JUNE', 520, 285, 40, { fill: UI.key, sw: .12, alpha: clamp((lt - .2) * 5) * clamp((d - lt) * 3) });
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'dip' }, 'aberdeen wide');
  const tJune = A('cafe', 4) - .1;
  shot(tJune, (lt, d, t) => { flat(lt, [[0, HX, HY + 90, 2.0], [d, HX + 20, HY + 70, 2.6]], { hand: 3 }, v => cafe(t, v.s, { heroMood: 'happy', heroArms: 'rest', noKid: true })); P.timerHud(t, secLeft(t), {});
    outlined('FIRST WARM DAY OF JUNE', W / 2, 150, 84, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) * clamp((d - lt) * 3) }); }, { tr: 'whip', dir: 1 }, 'cafe table june');
  const tHot = A('coffee', 4) - .12;
  shot(tHot, (lt, d, t) => {   // кофе слишком горячий: герой подул, отдёрнул
    const u = clamp(lt / .9); flat(lt, [[0, HX + 10, HY + 70, 3.3], [d, HX + 20, HY + 60, 3.9]], { hits: [.9], hand: 3 }, v => { cafe(t, v.s, { heroArms: 'cup', cupU: lt < 1.0 ? u : 1 - clamp((lt - 1.0) / .3), cupUp: true, heroMood: lt > .9 && lt < 1.6 ? 'scared' : 'neutral', steam: 1 }); });
    P.timerHud(t, secLeft(t), {}); P.stampText(t, tHot + .9, 'TOO HOT', W / 2 + 360, 760, 120, { col: '#ff7a3a', rot: .05 });
  }, { tr: 'whip', dir: -1 }, 'coffee too hot');
  fx(tHot + .5, 'pour', -14); fx(tHot + .95, 'pop', -6);
  const tPhone = A('phone', 4) - .1;
  shot(tPhone, (lt, d, t) => {   // телефон на столе: 4%
    flat(lt, [[0, G.phone[0], G.phone[1] - 8, 9], [d, G.phone[0], G.phone[1] - 6, 10.5]], { hand: 2 }, v => cafe(t, v.s, { heroArms: 'rest', noKid: true, noWalk: true, noCars: true }));
    // экран крупно поверх (телефон: батарея 4%)
    const c = S.c, w = 720, h = 380, x = W / 2 - w / 2, y = 330; c.save(); c.translate(0, 0);
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0b0d12'; rr(x - 22, y - 22, w + 44, h + 44, 40); c.fill(); c.strokeStyle = '#3a404c'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#10151e'; rr(x, y, w, h, 24); c.fill(); const bl = Math.floor(t * 2.2) % 2;
    c.fillStyle = '#ff3b2e'; rr(x + 70, y + 90, 360, 200, 24); c.fill(); c.fillStyle = '#10151e'; rr(x + 82, y + 102, 336, 176, 16); c.fill(); c.fillStyle = bl ? '#ff3b2e' : '#a8281f'; rr(x + 90, y + 110, 28, 160, 8); c.fill(); c.fillStyle = '#ff3b2e'; c.fillRect(x + 430, y + 150, 24, 80);
    outlined('4%', x + w - 150, y + h / 2, 150, { fill: '#ff3b2e', sw: .1, scale: .8 + .2 * spring(lt, .1, 3, .5) }); c.restore();
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'whip', dir: 1 }, 'phone 4%');
  fx(tPhone + .2, 'beep', -4); fx(tPhone + .75, 'beep', -4);
  const tSea = A('seagull', 4) - .1;
  shot(tSea, (lt, d, t) => {   // чайка смотрит на бутерброд
    const gs = gullState(t);
    flat(lt, [[0, (gs.x + G.plate[0]) / 2, gs.y - 10, 5.6], [d, (gs.x + G.plate[0]) / 2 + 10, gs.y + 5, 6.5]], { hand: 3 }, v => cafe(t, v.s, { noKid: true, noWalk: true, noCars: true, heroMood: 'neutral', steam: .5 }));
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'flash' }, 'seagull eyes sandwich');
  fx(tSea, 'flap', -14);

  // ---- 5: семь минут. Самокат, женщина загорает, кошка
  fx(P0(5) - .05, 'mus', .35);
  shot(P0(5) - .05, (lt, d, t) => {
    flat(lt, [[0, 700, 600, 1.45], [d, 1180, 590, 1.3]], { hand: 3 }, v => cafe(t, v.s, { heroMood: 'happy', heroArms: 'rest', kidT0: P0(5) - .25 }));
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'dip' }, 'scooter kid crosses');
  const tBell = A('rings', 5) - .1;
  shot(tBell, (lt, d, t) => {   // звонок самоката
    const tk0 = P0(5) - .25, K0 = L.at(-9.4 + 1.9 * (tBell - tk0), 4.9), K1 = L.at(-9.4 + 1.9 * (tBell + d - tk0), 4.9);
    flat(lt, [[0, K0.x + 30, K0.y - K0.k * .9, 4.4], [d, K1.x + 30, K1.y - K1.k * .9, 4.9]], { hits: [.2, .75] }, v => { cafe(t, v.s, { heroMood: 'happy', heroArms: 'rest', kidT0: tk0 + 0 }); });
    P.timerHud(t, secLeft(t), {}); outlined('RING', W / 2 + 80, 250 + Math.sin(lt * 30) * 3, 90, { fill: UI.key, sw: .1, alpha: clamp(Math.sin(lt * 8) + .3) });
  }, { tr: 'whip', dir: 1 }, 'bell');
  fx(tBell + .2, 'ping', -4); fx(tBell + .75, 'ping', -4);
  const tWoman = A('woman', 5) - .1;
  const WM = L.at(-6.4, 6.1);
  shot(tWoman, (lt, d, t) => {   // женщина подставила лицо солнцу
    flat(lt, [[0, WM.x + 4, WM.y - 3.2 * WM.R, 4.6], [d, WM.x + 8, WM.y - 3.6 * WM.R, 5.4]], { hand: 2 }, v => { cafe(t, v.s, { noKid: true, noWalk: true, noCars: true }); glow(WM.x + 100, WM.y - 3.6 * WM.R, 260, '#fff0b0', .22); });
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'flash' }, 'woman face to sun');
  fx(tWoman, 'sparkle', -14);
  const tCat = A('cat', 5) - .08;
  shot(tCat, (lt, d, t) => {   // «как кошка на подоконнике»
    const c = S.c; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6e7bf'); g.addColorStop(1, '#e8c98a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, 960, 600, 1.0], [d, 940, 580, 1.14]], { hand: 3 }, () => {
      c.fillStyle = '#7ab0e0'; c.fillRect(300, 110, 1320, 620); glow(1500, 160, 700, '#fff6c8', .6); c.fillStyle = '#e8f2fa'; for (let i = 0; i < 2; i++) { ell(500 + i * 600 + Math.sin(lt * .4 + i) * 30, 260, 200, 40); c.fill(); }
      c.strokeStyle = '#f2ece0'; c.lineWidth = 26; c.strokeRect(300, 110, 1320, 620); c.beginPath(); c.moveTo(960, 110); c.lineTo(960, 730); c.moveTo(300, 420); c.lineTo(1620, 420); c.stroke();
      c.fillStyle = '#f2ece0'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 6; c.beginPath(); c.roundRect(230, 724, 1460, 70, 10); c.fill(); c.stroke(); c.fillStyle = '#d6c8a6'; c.fillRect(230, 794, 1460, 300);
      P.cat(900, 724, 2.6, t); const sg = c.createLinearGradient(1200, 100, 700, 800); sg.addColorStop(0, 'rgba(255,240,170,.5)'); sg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = sg; c.beginPath(); c.moveTo(1300, 110); c.lineTo(1620, 110); c.lineTo(500, 800); c.lineTo(160, 800); c.closePath(); c.fill(); });
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'whip', dir: -1 }, 'cat on windowsill');
  fx(tCat, 'sparkle', -12);
  const tRem = A('remember', 5) - .1;
  shot(tRem, (lt, d, t) => {   // «она это запомнит»: отъезд от женщины, круг на ней, синее потускнение
    const k = clamp(lt / d);
    flat(lt, [[0, WM.x + 8, WM.y - 3.4 * WM.R, 5.0], [d, 900, 540, 1.4]], { hand: 2 }, v => { cafe(t, v.s, { noKid: true, noWalk: true, noCars: true }); });
    const c = S.c; c.save(); const rx = lerp(W / 2, 640, 0), ry = lerp(H / 2 - 40, 600, k); P.timerHud(t, secLeft(t), {}); c.restore();
    outlined('SHE WILL REMEMBER THIS', W / 2, 150, 78, { fill: UI.key, sw: .12, alpha: clamp((lt - .6) * 3) * clamp((d - lt) * 4) });
  }, { tr: 'dip' }, 'she will remember');
  fx(tRem, 'heartbeat', -10);

  // ---- 6: пять минут. Свет-волна несётся к Земле
  fx(P0(6) - .1, 'mus', .45);
  const tWave = A('wave', 6) - .1, tNothing = A('nothing', 6) - .1;
  shot(P0(6) - .05, (lt, d, t) => {   // Солнце уже погасло: чёрный диск + кольцо, 93 млн миль
    const c = S.c; black(); stars(t, -60, -60, W + 120, H + 120, { n: 300, a: .8, seed: 4 });
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2 - 60, H / 2, 1.18]], { hand: 3 }, () => {
      P.sunHole(t, 700, 520, 250, { ring: .55 }); const ex = 1500; earth(t, ex, 520, 80, { dayDir: -1, spin: 3 });
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(980, 520); c.lineTo(1400, 520); c.stroke(); c.setLineDash([]); });
    outlined('93,000,000 MILES', 1180, 690, 64, { fill: '#cfe4ff', sw: .12 }); outlined('THE SUN IS ALREADY DARK', W / 2, 190, 90, { fill: '#ff5a3a', sw: .1, scale: .7 + .3 * spring(lt, .15, 3, .5), alpha: clamp(lt * 5) });
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'dip' }, 'sun already dark');
  fx(P0(6) + .3, 'powerdown', -10); fx(P0(6) + .3, 'riser', -10, 2);
  const tLastL = A('last', 6) - .1;
  shot(tLastL, (lt, d, t) => { flat(lt, [[0, 420, 540, 1.9], [d, 700, 540, 1.5]], { hand: 3 }, () => { sunEarth(t, lt, d, { total: 22, noLabels: true }); }); outlined('THE LAST OF ITS LIGHT', W / 2, 150, 92, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) }); P.timerHud(t, secLeft(t), {}); }, { tr: 'whip', dir: -1 }, 'last light leaves');
  shot(tWave, (lt, d, t) => {   // волна света: фронт бежит по линии к Земле
    const c = S.c, k = clamp(lt / (d * .9)); black(); stars(t, -60, -60, W + 120, H + 120, { n: 280, a: .7, seed: 4 });
    const ex = lerp(500, 1450, eIO(k));
    flat(lt, [[0, 960, 520, 1.0], [d, 1150, 520, 1.25]], { hand: 3 }, () => {
      P.sunHole(t, 330, 520, 210, { ring: .5 }); earth(t, 1660, 520, 100, { dayDir: -1, spin: 3 });
      const gg = c.createLinearGradient(ex, 0, 1600, 0); gg.addColorStop(0, 'rgba(255,225,150,.7)'); gg.addColorStop(1, 'rgba(255,225,150,.15)'); c.fillStyle = gg; c.beginPath(); c.moveTo(ex, 440); c.lineTo(1580, 360); c.lineTo(1580, 680); c.lineTo(ex, 600); c.closePath(); c.fill();
      c.save(); c.strokeStyle = '#fff6d8'; c.lineWidth = 12; c.shadowColor = '#ffd070'; c.shadowBlur = 40; c.beginPath(); c.ellipse(ex, 520, 30, 110, 0, -1.4, 1.4); c.stroke(); c.restore(); glow(ex, 520, 220, '#ffd070', .7);
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const px = lerp(ex, 1580, ((i / 40 + t * .6) % 1)), py = 520 + (rnd(i, 9) - .5) * lerp(130, 300, inv(ex, 1600, px)); glow(px, py, 10, '#ffe9a0', .6); } c.restore();
      // позади фронта — пустота
      outlined('NOTHING BEHIND IT', ex - 360, 330, 60, { fill: '#9fb0c8', sw: .12, alpha: clamp((lt - 1) * 2) });
    });
    outlined('A WAVE OF LIGHT', W / 2, 150, 100, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .15, 3, .5), alpha: clamp(lt * 5) });
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'whip', dir: 1 }, 'light wave racing');
  fx(tWave, 'riser', -8, 3.6); fx(tWave + .2, 'whoosh', -10);
  shot(tNothing, (lt, d, t) => {   // трекинг рядом с фронтом: звёздные штрихи, позади чёрная пустота
    const c = S.c; black(); const sp = lt * 900;
    c.save(); c.strokeStyle = 'rgba(200,220,255,.5)'; c.lineWidth = 2; for (let i = 0; i < 70; i++) { const y = rnd(i, 1) * H, x = ((rnd(i, 2) * 2600 - sp * (.4 + rnd(i, 3))) % 2600 + 2600) % 2600 - 300, l = 60 + rnd(i, 4) * 200; c.globalAlpha = .2 + .5 * rnd(i, 5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); } c.restore();
    const ex = 1250; const gg = c.createLinearGradient(ex, 0, W, 0); gg.addColorStop(0, 'rgba(255,230,160,.8)'); gg.addColorStop(1, 'rgba(255,230,160,.25)'); c.fillStyle = gg; c.fillRect(ex, 0, W - ex, H);
    c.save(); c.strokeStyle = '#fffbea'; c.lineWidth = 16; c.shadowColor = '#ffd070'; c.shadowBlur = 60; c.beginPath(); c.moveTo(ex + Math.sin(t * 7) * 3, -20); c.lineTo(ex, H + 20); c.stroke(); c.restore(); glow(ex, H / 2, 700, '#ffd070', .5);
    fade(0); c.fillStyle = 'rgba(0,0,0,.85)'; c.fillRect(0, 0, ex - 6, H);
    outlined('NOTHING', 560, 470, 200, { fill: '#6a7a92', sw: .1, alpha: .9, scale: .85 + .15 * spring(lt, .1, 3, .5) }); outlined('BEHIND IT', 560, 650, 120, { fill: '#6a7a92', sw: .1, alpha: .9 });
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'flash' }, 'nothing behind it');
  fx(tNothing, 'whoosh', -8); fx(tNothing + .5, 'heartbeat', -8);

  // ---- 7: две минуты. Чайка крадёт бутерброд, смех
  fx(P0(7) - .05, 'mus', .35); fx(P0(7) - .05, 'amb:calm'); fx(P0(7) - .05, 'amb:crowd', -12);
  shot(P0(7) - .05, (lt, d, t) => {   // чайка пикирует на бутерброд
    const gs = gullState(t);
    flat(lt, [[0, 1000, 600, 1.55], [tGrab - P0(7) + .05, G.plate[0] + 10, G.plate[1] - 30, 3.8], [d, G.plate[0] - 80, G.plate[1] - 130, 3.2]], { hits: [tGrab - P0(7) + .05], hand: 3 }, v => cafe(t, v.s, { noKid: true, heroMood: 'happy', sandwichGone: t > tGrab + .03 ? 2 : 0 }));
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'dip' }, 'seagull steals');
  fx(tGrab - .45, 'flap', -8); fx(tGrab - .1, 'whoosh', -8); fx(tGrab, 'pop', -4); fx(tGrab + .05, 'flap', -8);
  shot(tLaugh - .2, (lt, d, t) => {   // «ты смеёшься»: герой хохочет
    flat(lt, [[0, HX + 6, HY + 60, 3.5], [d, HX + 14, HY + 55, 4.1]], { hits: [.25], hand: 3 }, v => cafe(t, v.s, { noKid: true, heroArms: 'laugh', heroLaugh: true, sandwichGone: 2, noCars: true }));
    P.timerHud(t, secLeft(t), {}); P.stampText(t, tLaugh + .1, 'HA HA!', HX + 330, 300, 100, { col: UI.key, rot: -.06 });
  }, { tr: 'flash' }, 'you laugh');
  ticks(tLaugh, 4, .18, 'pop', -12);
  const tMan = A('man', 7) - .1, MM = L.at(-5.7, 9.2);
  shot(tMan, (lt, d, t) => {   // мужчина за соседним столиком тоже смеётся
    flat(lt, [[0, MM.x + 4, MM.y - 3.2 * MM.R, 5.2], [d, MM.x + 12, MM.y - 3.4 * MM.R, 5.9]], { hand: 3 }, v => cafe(t, v.s, { noKid: true, sandwichGone: 2, noCars: true }));
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'whip', dir: -1 }, 'man laughs');
  ticks(tMan + .1, 5, .2, 'pop', -12);
  const tLast2 = A('last', 7) - .1;
  shot(tLast2, (lt, d, t) => {   // последний смех: отъезд, свет теплеет и мягко гаснет по краям
    flat(lt, [[0, 900, 520, 1.4], [d, 960, 520, 1.0]], { hand: 3 }, v => cafe(t, v.s, { sandwichGone: 2, heroArms: 'laugh', heroLaugh: true }));
    P.timerHud(t, secLeft(t), {}); outlined('THE LAST LAUGH', W / 2, 140, 96, { fill: '#fff', sw: .12, alpha: clamp(lt * 3) * .95 });
    const vg = S.c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .9); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.6 * clamp(lt / d)})`); S.c.fillStyle = vg; S.c.fillRect(0, 0, W, H);
  }, { tr: 'dip' }, 'last laugh');

  // ---- 8: десять секунд
  fx(P0(8) - .05, 'mus', .3);
  const nums = ['ten', 'nine', 'eight', 'seven', 'six', 'five', 'four', 'three', 'two', 'one'];
  const cdShot = (t0, ks, label, red) => shot(t0, (lt, d, t) => {
    flat(lt, ks(lt, d), { hand: 4 }, v => cafe(t, v.s, { noKid: true, noWalk: true, noCars: true, heroMood: red ? 'scared' : 'neutral', sandwichGone: 2 }));
    const sc = S.c; sc.fillStyle = `rgba(0,0,0,${.2 + .3 * clamp((t - A('five', 8)) / 4)})`; sc.fillRect(0, 0, W, H);
    let cur = -1, ts = 0; nums.forEach((w, i) => { if (t >= A(w, 8) - .02) { cur = i; ts = A(w, 8); } });
    if (cur >= 0) { const n = 10 - cur, lt2 = t - ts, k = spring(lt2, 0, 3.4, .42); outlined(String(n), W / 2, H / 2 - 40, 520 + (9 - n) * 22, { fill: n <= 3 ? '#ff3b2e' : '#fff', sw: .08, scale: 1.5 - .5 * Math.min(1, k * 1.1), alpha: .95 }); }
    P.timerHud(t, secLeft(t), {});
  }, { tr: 'dip' }, label);
  const tEnd8 = A('one', 8) + .8, tF8 = A('five', 8) - .05;
  cdShot(P0(8) - .05, (lt, d) => [[0, HX, HY + 120, 2.6], [tF8 - P0(8), HX, HY + 100, 3.2]], 'countdown 10..6');
  cdShot(tF8, (lt, d) => [[0, HX, HY + 80, 3.4], [tEnd8 - tF8, HX, HY + 50, 5.2]], 'countdown 5..1', true);
  nums.forEach((w, i) => { fx(A(w, 8) - .02, 'heartbeat', -3 + i * .25); fx(A(w, 8) - .02, 'tick', -6); });
  fx(A('four', 8), 'riser', -8, 2.0);
  X.__sec = secLeft;

  // ======================================================================= 9: ЩЁЛК — небо гаснет
  resAt(tBlack, { day: 1, temp: 16 });
  fx(P0(9) - .05, 'mus', .4);
  const t9 = P0(9) - .05, tSw = A('switch', 9) - .2, tMid = A('noon', 9) - .1;
  shot(t9, (lt, d, t) => {
    const tb = tBlack - t9, night = lt >= tb;
    flat(lt, [[0, HX, HY + 110, 2.1], [tb, HX, HY + 80, 2.7], [tb + .05, HX, HY + 80, 2.35], [d, HX, HY + 60, 3.0]], { hits: [tb], shakes: [tb], hand: 3 },
      v => cafe(t, v.s, { night, frozen: true, frozenAt: tBlack, noKid: true, sandwichGone: 2, heroMood: night ? 'scared' : 'happy', heroLook: night ? [0, -.3] : [0, 0], dark: .9 }));
    if (!night) P.timerHud(t, secLeft(t), {}); else if (lt < tb + .5) P.timerHud(t, 0, { alpha: 1 - (lt - tb) * 2 });
    if (lt >= tb && lt < tb + .07) { S.c.fillStyle = 'rgba(255,255,255,.8)'; S.c.fillRect(0, 0, W, H); }
  }, { tr: 'dip' }, 'BLACKOUT');
  fx(tBlack, 'powerdown', 0); fx(tBlack, 'hit', 0); fx(tBlack + .02, 'rumble', -6); fx(tBlack + .3, 'amb:dark', -8);
  shot(tSw, (lt, d, t) => {   // рубильник неба: щёлк вниз
    const c = S.c, k = eOut(clamp((lt - .35) / .18)); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k < .5 ? '#6fa6e0' : '#000'); g.addColorStop(1, k < .5 ? '#cfe4f2' : '#05080f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (k >= .5) stars(t, 0, 0, W, H, { n: 300 });
    flat(lt, [[0, W / 2, H / 2, 1.05], [d, W / 2, H / 2, 1.2]], { hits: [.38], shakes: [.38], hand: 2 }, () => P.bigSwitch(t, W / 2, H / 2 - 20, 1.7, k));
    outlined('SWITCH OFF', W / 2, 140, 110, { fill: UI.key, sw: .1, alpha: clamp(lt * 6) * .0 + (lt > .4 ? 1 : 0) });
  }, { tr: 'flash' }, 'sky switch');
  fx(tSw + .38, 'clank', -2); fx(tSw + .38, 'hit', -4);
  shot(tMid, (lt, d, t) => {   // полдень -> полночь
    const c = S.c; flat(lt, [[0, 960, 500, 1.0], [d, 960, 460, 1.15]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, heroMood: 'scared', heroLook: [0, -.3] }));
    const k = clamp(lt / .9), hr = lerp(12, 24, eIO(k)); outlined('12:00', W / 2 - 300, 190, 190, { fill: '#fff', sw: .1, scale: 1 }); outlined('→', W / 2, 190, 150, { fill: UI.key, sw: .1 }); outlined('00:00', W / 2 + 300, 190, 190, { fill: '#ff3b2e', sw: .1, scale: .7 + .3 * spring(lt, .5, 3, .45), alpha: clamp((lt - .45) * 6) });
    outlined('LESS THAN ONE SECOND', W / 2, 330, 68, { fill: '#cfe4ff', sw: .12, alpha: clamp((lt - .5) * 4) });
  }, { tr: 'whip', dir: 1 }, 'noon -> midnight');
  fx(tMid + .5, 'ping', -4);

  // ======================================================================= 10: все смотрят вверх, звёзды в полдень
  fx(P0(10) - .05, 'amb:dark', -9); fx(P0(10), 'mus', .25);
  shot(P0(10) - .05, (lt, d, t) => { flat(lt, [[0, 1000, 480, 1.05], [d, 1000, 440, 1.25]], { hand: 2 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, heroMood: 'scared', heroLook: [0, -.3] })); }, { tr: 'dip' }, 'nobody moves');
  const tLooks = A('looks', 10) - .1;
  shot(tLooks, (lt, d, t) => {   // идут тихие лица: пан по замершим людям на тротуаре
    flat(lt, [[0, 520, 560, 2.0], [d, 1100, 560, 2.0]], { hand: 2 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, heroMood: 'scared', heroLook: [0, -.3] }));
  }, { tr: 'whip', dir: 1 }, 'everyone looks up');
  const tStars = A('stars', 10) - .15;
  shot(tStars, (lt, d, t) => {   // небо днём со звёздами; наклон камеры вверх
    flat(lt, [[0, 900, 520, 1.3], [d, 1320, 140, 2.0]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, holeR: 78, ring: .3 }));
    outlined('STARS AT NOON', W / 2, 240, 120, { fill: '#cfe4ff', sw: .1, scale: .7 + .3 * spring(lt, .3, 3, .45), alpha: clamp((lt - .25) * 5) });
  }, { tr: 'flash' }, 'stars at noon');
  fx(tStars, 'sparkle', -6);

  // ======================================================================= 11: Луна гаснет
  fx(P0(11) - .05, 'mus', .35);
  shot(P0(11) - .05, (lt, d, t) => {   // Луна на небе гаснет
    const lit = 1 - clamp((lt - 1.1) / 1.0);
    flat(lt, [[0, 700, 260, 1.5], [d, 700, 250, 2.2]], { hand: 3 }, v => { cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, holeA: 0 }); P.moon(t, 560, 140, 62, lit); });
    outlined('THE MOON GOES OUT', W / 2, 760, 90, { fill: '#cfe4ff', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: -1 }, 'moon goes out');
  fx(P0(11) + .5, 'powerdown', -8);
  const tMirror = A('never', 11) - .05, tOffM = A('only', 11);
  shot(tMirror, (lt, d, t) => {   // Солнце → Луна → Земля: зеркало
    const c = S.c, on = t < tBlack + .01 ? 1 : (t < tOffM ? 1 : 0), k = clamp(1 - Math.max(0, (t - tOffM)) * 1.2);
    black(); stars(t, -60, -60, W + 120, H + 120, { n: 200, a: .7, seed: 3 });
    flat(lt, [[0, W / 2 - 80, 540, 1.0], [d, W / 2, 540, 1.1]], { hand: 3 }, () => {
      if (k > .05) { sun(t, 260, 540, 170); } else P.sunHole(t, 260, 540, 175, { ring: .5 });
      c.save(); c.globalAlpha = 1; if (k > .05) { c.strokeStyle = `rgba(255,225,150,${.8 * k})`; c.lineWidth = 6; c.setLineDash([22, 16]); c.lineDashOffset = -t * 90; c.beginPath(); c.moveTo(440, 540); c.lineTo(900, 540); c.stroke(); c.setLineDash([]); } c.restore();
      P.moon(t, 1000, 540, 100, k); c.strokeStyle = `rgba(200,225,255,${.6 * k})`; c.lineWidth = 6; c.setLineDash([22, 16]); c.lineDashOffset = -t * 90; c.beginPath(); c.moveTo(1100, 560); c.lineTo(1560, 560); c.stroke(); c.setLineDash([]);
      earth(t, 1700, 560, 110, { dayDir: -1, spin: 3 });
      outlined('MIRROR', 1000, 380, 70, { fill: '#cfe4ff', sw: .12 });
    });
    outlined('NO OWN LIGHT', W / 2, 860, 100, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'flash' }, 'sun moon earth mirror');
  const tRoom = A('now', 11, 0) - .05;
  shot(tRoom, (lt, d, t) => {   // зеркало в тёмной комнате
    const c = S.c; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07080c'); g.addColorStop(1, '#101116'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2 - 20, 1.25]], { hand: 3 }, () => {
      c.fillStyle = '#141518'; c.fillRect(0, 800, W, 300); c.fillStyle = '#0b0c10'; c.fillRect(0, 780, W, 24);
      c.fillStyle = '#5a4630'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 6; ell(W / 2, 470, 280, 380); c.fill(); c.stroke(); c.fillStyle = '#0a0d14'; ell(W / 2, 470, 245, 345); c.fill();
      c.strokeStyle = 'rgba(160,190,230,.18)'; c.lineWidth = 4; c.beginPath(); c.ellipse(W / 2, 470, 232, 330, 0, 3.4, 4.4); c.stroke();
      c.fillStyle = '#3a3026'; c.fillRect(W / 2 - 180, 840, 360, 24); c.fillStyle = '#2a241c'; c.fillRect(W / 2 - 14, 850, 28, 200); });
    outlined('A MIRROR IN A DARK ROOM', W / 2, 150, 84, { fill: '#cfe4ff', sw: .1, alpha: clamp(lt * 3) });
  }, { tr: 'dip' }, 'mirror dark room');

  // ======================================================================= 12: паника
  fx(P0(12) - .05, 'mus', .5);
  const tCh = P0(12) - .05, tBus = A('bus', 12) - .1;
  const tCar = (t, i) => 0;
  const chaos = (t, z, o = {}) => {
    const lights = []; const g = S.c, ppl = [];
    L.street(t, { night: true, dark: .88, lamps: 1, lights, winLit: 1, after: () => { g.save(); g.filter = 'brightness(.62) saturate(.85)'; ppl.sort((a, b) => b[0] - a[0]).forEach(e => e[1]()); g.restore(); }, add: (st) => {
      [[-1.5, 10, '#b8c4cc'], [2.3, 14, '#7a2f2f'], [-1.3, 22, '#e8e4d6'], [2.5, 31, '#3a5a7a'], [-1.7, 44, '#8a8a40'], [2.4, 56, '#aaa']].forEach(([X, D, col], i) => { const p = L.at(X, D), on = Math.sin(t * 7.2 + i * 1.3) > 0;
        st.add(D, () => { P.carRear(t, p.x, p.y, 1.8 * p.k, col, { brake: .4 }); if (on) { glow(p.x - .8 * p.k, p.y - .6 * p.k, .9 * p.k, '#ffa81e', .8); glow(p.x + .8 * p.k, p.y - .6 * p.k, .9 * p.k, '#ffa81e', .8); } }, { kind: 'car', small: 1, big: 1 });
        lights.push({ x: p.x, y: p.y - .6 * p.k, r: 1.8 * p.k, a: on ? .8 : .45 }); });
      // люди бегут / стоят с телефонами: рисуются ПОСЛЕ темноты, непрозрачные, тон ночи через filter
      const N = o.people ?? 14; for (let i = 0; i < N; i++) { const X = -7.6 + rnd(i, 3) * 4 + (i % 3 === 0 ? 8 : 0), D = 5 + rnd(i, 4) * 30, run = !o.phones, ph = (t * (run ? 2.6 : 0) + rnd(i, 5)), dx = run ? (rnd(i, 6) - .5) * 2.6 * Math.sin(t * .7 + i) : 0; const p = L.at(X + dx, D);
        ppl.push([D, () => P.stick(p.x, p.y, p.R, look(i + 3, 5, rnd(i, 8) < .5 ? 'f' : 'm'), { walk: run ? ph : null, k: 1.5, mood: 'scared', look: [0, -p.R * .2], phone: o.phones && rnd(i, 9) < .8, armR: o.phones ? [2.5, .4] : undefined, armL: !run ? [2.8, .4] : undefined, i, facing: rnd(i, 7) < .5 ? 1 : -1 })]); }
      if (o.bus) { const D = o.bus.D, p = L.at(0.2, D), w = 2.55 * p.k, h = 3.2 * p.k;
        st.add(D, () => { const c = S.c; c.fillStyle = '#c4322a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 4; c.beginPath(); c.roundRect(p.x - w / 2, p.y - h - .3 * p.k, w, h, w * .06); c.fill(); c.stroke(); c.fillStyle = '#16202c'; c.beginPath(); c.roundRect(p.x - w * .44, p.y - h * .93 - .3 * p.k, w * .88, h * .52, w * .04); c.fill(); c.stroke();
          c.fillStyle = '#ffd890'; c.fillRect(p.x - w * .3, p.y - h * .98 - .3 * p.k, w * .6, h * .06); for (const sx of [-1, 1]) { c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(p.x + sx * w * .36, p.y - h * .22 - .3 * p.k, w * .06, 0, TAU); c.fill(); glow(p.x + sx * w * .36, p.y - h * .22, w * .6, '#fff6d0', .9); }
          c.fillStyle = '#222'; c.fillRect(p.x - w * .5, p.y - .45 * p.k, w, .22 * p.k); if (o.bus.smoke) puff(t, o.bus.t0, p.x - w * .35, p.y, { n: 20, spread: 240, size: 26, a: .5, life: 2, color: '210,210,220', seed: 4, up: .3 }); }, { kind: 'bus', small: 1, big: 1 });
        lights.push({ x: p.x, y: p.y - h * .5, r: w * 1.4, a: .9 }); }
    } });
    if (o.glare) { glow(W / 2 + o.glare.x, H / 2, 1100, '#fff6d8', o.glare.a); }
  };
  shot(tCh, (lt, d, t) => { flat(lt, [[0, 960, 560, 1.15], [d, 980, 560, 1.5]], { hand: 5, shakes: [.1] }, v => chaos(t, v.s, { people: 14 })); outlined('CAR ALARMS', W / 2, 190, 110, { fill: UI.key, sw: .1, rot: -.03, alpha: clamp(lt * 5) }); }, { tr: 'flash' }, 'alarms');
  fx(tCh, 'horn', -4); fx(tCh + .35, 'siren', -8); fx(tCh + 1.0, 'horn', -6); fx(tCh, 'crowd', -6); fx(tCh, 'amb:crowd', -8);
  const tHead = A('headlights', 12) - .1;
  shot(tHead, (lt, d, t) => { flat(lt, [[0, 960, 540, 1.0], [d, 960, 560, 1.6]], { hand: 6, shakes: [.2] }, v => chaos(t, v.s, { people: 10, glare: { x: Math.sin(t * 5) * 40, a: .35 + .25 * clamp(lt) } })); outlined('HEADLIGHTS', W / 2, 190, 110, { fill: '#fff', sw: .1, alpha: clamp(lt * 5) }); }, { tr: 'whip', dir: -1 }, 'headlights flood');
  fx(tHead, 'horn', -4); fx(tHead + .2, 'riser', -8, 1.5);
  shot(tBus, (lt, d, t) => { const D = lerp(36, 10.5, eOut(clamp(lt / 1.3))); flat(lt, [[0, 960, 600, 1.0], [d, 960, 640, 1.35]], { hand: 4, shakes: [1.3] }, v => chaos(t, v.s, { people: 8, bus: { D, smoke: lt > 1.2, t0: tBus + 1.2 } })); }, { tr: 'flash' }, 'bus stops dead');
  fx(tBus, 'engine', -6); fx(tBus + 1.1, 'clank', -3); fx(tBus + 1.1, 'crash', -6); fx(tBus + 1.2, 'horn', -2);
  const tPh = A('phones', 12) - .1;
  shot(tPh, (lt, d, t) => {   // тысяча экранов: люди поднимают телефоны, снимают пустое небо
    const c = S.c; flat(lt, [[0, 760, 620, 1.8], [d, 820, 620, 2.2]], { hand: 3 }, v => { chaos(t, v.s, { phones: true, people: 24 }); });
    const g2 = c.createLinearGradient(0, 0, 0, 500); g2.addColorStop(0, 'rgba(120,180,255,.0)'); g2.addColorStop(1, 'rgba(120,180,255,.12)'); c.fillStyle = g2; c.fillRect(0, 0, W, 500);
    outlined('1,000 LITTLE SCREENS', W / 2, 160, 96, { fill: '#cfe4ff', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: 1 }, 'phones lifted');
  ticks(tPh, 6, .22, 'shutter', -8);

  // ======================================================================= 13: дыра
  fx(P0(13) - .05, 'mus', .3); fx(P0(13), 'amb:dark', -8);
  shot(P0(13) - .05, (lt, d, t) => {   // медленный наезд на чёрный диск среди звёзд
    flat(lt, [[0, 1180, 330, 1.2], [d, 1430, 150, 5.0]], { hand: 2 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, holeR: 78, ring: .3 }));
  }, { tr: 'dip' }, 'push into hole');
  fx(P0(13) + .2, 'riser', -9, 3);
  const tRound = A('perfectly', 13) - .1;
  shot(tRound, (lt, d, t) => {   // идеально круглый: циркуль-кольцо обводит диск
    const c = S.c;
    flat(lt, [[0, 1430, 150, 5.0], [d, 1430, 150, 5.4]], { hand: 2 }, v => { cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, holeR: 78, ring: .4 });
      const k = eOut(clamp(lt / .9)); c.strokeStyle = '#ff5a3a'; c.lineWidth = 3; c.setLineDash([14, 10]); c.beginPath(); c.arc(1430, 150, 94, -Math.PI / 2, -Math.PI / 2 + k * TAU); c.stroke(); c.setLineDash([]); });
    outlined('PERFECTLY ROUND', W / 2, 150, 110, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .2, 3, .45), alpha: clamp(lt * 4) });
  }, { tr: 'flash' }, 'perfectly round');
  const tEven = A('even', 13) - .1;
  shot(tEven, (lt, d, t) => {   // даже звёзды не светят: стрелка «NO STARS»
    const c = S.c;
    flat(lt, [[0, 1430, 160, 3.4], [d, 1400, 170, 3.8]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, holeR: 78, ring: .35 }));
    outlined('NO STARS', 1000, 560, 120, { fill: '#cfe4ff', sw: .1, alpha: clamp(lt * 4) }); c.strokeStyle = '#cfe4ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(1120, 520); c.quadraticCurveTo(1280, 420, 1380, 400); c.stroke();
  }, { tr: 'whip', dir: 1 }, 'even stars dont shine');
  const tLampOn = PE(13) - 1.2;
  shot(tLampOn, (lt, d, t) => {   // герой включает фонарь и смотрит вверх, диск над ним
    flat(lt, [[0, 1100, 330, 1.7], [d, 1060, 400, 2.3]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, lamp: lt > .5, beam: -1.1, heroMood: 'scared', heroLook: [.1, -.3], holeR: 78 }));
  }, { tr: 'dip' }, 'hero lamp on, looks up');
  fx(tLampOn + .5, 'click', -3);

  // ======================================================================= 14: планеты гаснут
  resAt(P0(14), { day: 1, temp: 8 });
  fx(P0(14) - .05, 'mus', .4); fx(P0(14) - .05, 'amb:wind', -14);
  const tM = A('blinks', 14), tJ = A('hour', 14), tS = A('gone', 14, 0) - .0;
  const sat = (t, lt) => { const c = S.c;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#000'); g.addColorStop(1, '#07101e'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200); stars(t, -100, -100, W + 200, 900, { n: 420, a: 1, seed: 17 });
    const am = 1 - clamp((t - tM) / .25), aj = 1 - clamp((t - tJ) / .25), as = 1 - clamp((t - tS) / .3) * 1;
    const fm = t > tM - .4 && t < tM ? (Math.sin(t * 40) > 0 ? .3 : 1) : 1, fs = t > tS - .6 && t < tS ? (Math.sin(t * 28) > 0 ? .25 : 1) : 1;
    for (const [pt, px, py, rr0] of [[tM, 420, 360, 22], [tJ, 960, 250, 46], [tS, 1480, 400, 30]]) { const u = t - pt; if (u > 0 && u < 1.4) { c.strokeStyle = `rgba(200,220,255,${.5 * (1 - u / 1.4)})`; c.lineWidth = 3; c.beginPath(); c.arc(px, py, rr0 + u * 90, 0, TAU); c.stroke(); } }
    P.planet(t, 420, 360, 22, 'mars', am * fm); P.planet(t, 960, 250, 46, 'jup', aj); P.planet(t, 1480, 400, 30, 'sat', as * fs);
    P.sunHole(t, 1700, 150, 46, { ring: .18 });
    // силуэт города
    c.fillStyle = '#04070c'; c.beginPath(); c.moveTo(-100, H); for (let x = -100; x <= W + 100; x += 60) c.lineTo(x, 900 - Math.abs(noise1(x * .02, 3)) * 120 - (rnd(Math.floor(x / 120), 4) > .6 ? 80 : 0)); c.lineTo(W + 100, H); c.fill();
    c.fillStyle = 'rgba(255,214,140,.8)'; for (let i = 0; i < 60; i++) c.fillRect(rnd(i, 8) * W, 880 + rnd(i, 9) * 160, 5, 7);
    return { am, aj, as };
  };
  shot(P0(14) - .05, (lt, d, t) => { flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 500, 1.12]], { hand: 3 }, () => { sat(t, lt);
      outlined('MARS', 420, 440, 44, { fill: '#ff8a5a', sw: .12 }); outlined('JUPITER', 960, 345, 44, { fill: '#ffd9a0', sw: .12 }); outlined('SATURN', 1480, 470, 44, { fill: '#ffe9b8', sw: .12 }); });
    outlined('THAT NIGHT', W / 2, 760, 90, { fill: '#fff', sw: .1, alpha: clamp(lt * 4) * clamp((d - lt) * 3) }); }, { tr: 'dip' }, 'planets shine');
  const tRefl = A('reflected', 14) - .1;
  shot(tRefl, (lt, d, t) => {   // планеты светят отражённым светом: путь света длиннее
    const c = S.c; black(); stars(t, -60, -60, W + 120, H + 120, { n: 220, a: .7, seed: 3 });
    const off = lt > 1.1; flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.12]], { hand: 3 }, () => {
      P.sunHole(t, 220, 540, 130, { ring: .5 }); if (!off) sun(t, 220, 540, 130);
      P.planet(t, 960, 380, 44, 'jup', 1); P.moon(t, 1280, 700, 0, 0); earth(t, 1700, 700, 100, { dayDir: -1, spin: 3 });
      c.setLineDash([20, 14]); c.lineDashOffset = -t * 80; c.lineWidth = 6; c.strokeStyle = off ? 'rgba(120,130,150,.35)' : '#ffe9a0'; c.beginPath(); c.moveTo(350, 520); c.lineTo(920, 390); c.stroke(); c.strokeStyle = off ? 'rgba(120,130,150,.35)' : '#ffd070'; c.beginPath(); c.moveTo(1000, 400); c.lineTo(1620, 680); c.stroke(); c.setLineDash([]); });
    outlined('REFLECTED SUNLIGHT', W / 2, 160, 90, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) }); outlined('A LONGER ROAD TO YOU', W / 2, 860, 64, { fill: '#cfe4ff', sw: .12, alpha: clamp((lt - .5) * 4) });
  }, { tr: 'flash' }, 'reflected light longer');
  fx(tRefl + 1.1, 'powerdown', -10);
  shot(tM - 1.1, (lt, d, t) => { flat(lt, [[0, 600, 400, 2.0], [d, 440, 370, 3.0]], { hand: 3 }, () => { sat(t, lt); outlined('MARS', 420, 440, 44, { fill: '#ff8a5a', sw: .12, alpha: 1 - clamp((t - tM) / .3) }); });
    P.stampText(t, tM - 1.1 + .1, '+10 MIN', W / 2 + 220, 780, 120, { col: '#ff8a5a', rot: -.04 }); }, { tr: 'whip', dir: 1 }, 'mars out');
  fx(tM, 'powerdown', -8); fx(tM, 'ping', -4);
  shot(tJ - 1.3, (lt, d, t) => { flat(lt, [[0, 900, 300, 2.1], [d, 960, 270, 3.0]], { hand: 3 }, () => { sat(t, lt); outlined('JUPITER', 960, 345, 44, { fill: '#ffd9a0', sw: .12, alpha: 1 - clamp((t - tJ) / .3) }); });
    P.stampText(t, tJ - 1.3 + .1, '+1 HR', 1400, 640, 120, { col: '#ffd9a0', rot: .04 }); }, { tr: 'whip', dir: -1 }, 'jupiter out');
  fx(tJ, 'powerdown', -8); fx(tJ, 'ping', -4);
  shot(tS - 2.1, (lt, d, t) => { flat(lt, [[0, 1300, 420, 2.0], [d, 1480, 400, 3.0]], { hand: 3 }, () => { sat(t, lt); outlined('SATURN', 1480, 470, 44, { fill: '#ffe9b8', sw: .12, alpha: 1 - clamp((t - tS) / .3) }); });
    P.stampText(t, tS - 2.1 + .1, '+2 HR', 480, 640, 120, { col: '#ffe9b8', rot: -.04 }); }, { tr: 'whip', dir: 1 }, 'saturn hangs on');
  fx(tS - .5, 'tick', -8); fx(tS, 'powerdown', -6); fx(tS, 'hit', -4);
  shot(tS + .5, (lt, d, t) => { flat(lt, [[0, W / 2, 500, 1.1], [d, W / 2, 470, 1.25]], { hand: 3 }, () => { sat(t, lt); }); HZ(960, 1000, 60, 1, { view: 'back', lamp: true, mood: 'neutral' }); outlined('GONE', W / 2, 330, 160, { fill: '#6a7a92', sw: .1, alpha: clamp(lt * 4) * .9 }); }, { tr: 'flash' }, 'all gone');

  // ======================================================================= 15: радио, учёная
  fx(P0(15) - .05, 'mus', .3);
  const roomBg = (t, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#15151c'); g.addColorStop(1, '#0c0c12'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
    c.fillStyle = '#1e1a18'; c.fillRect(-60, 800, W + 120, 400); c.fillStyle = '#0a0a0e'; c.fillRect(-60, 790, W + 120, 14);
    // окно с чёрным небом, звёзды и иней
    c.fillStyle = '#000'; c.fillRect(1280, 130, 480, 520); stars(t, 1280, 130, 480, 520, { n: 60, seed: 5 }); P.sunHole(t, 1650, 230, 34, { ring: .3 }); c.strokeStyle = '#2a2a30'; c.lineWidth = 16; c.strokeRect(1280, 130, 480, 520); c.beginPath(); c.moveTo(1520, 130); c.lineTo(1520, 650); c.stroke();
    c.fillStyle = 'rgba(210,230,245,.16)'; for (let i = 0; i < 40; i++) { ell(1290 + rnd(i, 3) * 460, 140 + rnd(i, 4) * 500, 14 + rnd(i, 5) * 40, 6 + rnd(i, 6) * 12); c.fill(); }
    c.fillStyle = '#2c2420'; c.fillRect(160, 700, 900, 30); c.fillRect(220, 730, 24, 120); c.fillRect(980, 730, 24, 120); };
  shot(P0(15) - .05, (lt, d, t) => {   // радио на столе в тёмной комнате, герой слушает
    flat(lt, [[0, 800, 560, 1.15], [d, 760, 560, 1.35]], { hand: 3 }, () => { roomBg(t); P.radio(t, 700, 700, 1.0, { on: 1 }); glow(780, 560, 520, '#ffcf6a', .22);
      HZ(1060, 930, 92, 1, { view: 'front', mood: 'worried', look: [-8, 2], lamp: true, beam: -.5, light: .7 }); });
    const c = S.c; P.wave(t, 120, 420, 420, 120, { a: 1 });
  }, { tr: 'dip' }, 'radio');
  fx(P0(15), 'radio', -8); fx(P0(15) + .6, 'static', -12);
  const tSci = A('scientist', 15) - .1;
  const studio = (t, lt, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2230'); g.addColorStop(1, '#0d1018'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
    c.fillStyle = '#2a3140'; for (let i = 0; i < 8; i++) c.fillRect(100 + i * 230, 120, 190, 400); c.fillStyle = '#161a24'; for (let i = 0; i < 8; i++) c.fillRect(110 + i * 230, 130, 170, 380);
    c.fillStyle = '#10141c'; c.fillRect(-60, 820, W + 120, 300); c.fillStyle = '#3a4152'; c.fillRect(300, 780, 1320, 40);
    // ON AIR
    const on = o.onAir ?? 1; c.fillStyle = on ? '#e8321f' : '#3a1410'; rr(W / 2 - 150, 150, 300, 110, 14); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 6; c.stroke(); if (on) glow(W / 2, 205, 420, '#ff3a2a', .5);
    c.fillStyle = on ? '#fff' : '#6a2a22'; c.font = '66px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', W / 2, 208);
    // микрофон
    c.strokeStyle = '#8a909c'; c.lineWidth = 12; c.beginPath(); c.moveTo(W / 2 + 140, 840); c.lineTo(W / 2 + 140, 520); c.quadraticCurveTo(W / 2 + 140, 440, W / 2 + 40, 470); c.stroke(); c.fillStyle = '#23262c'; c.strokeStyle = '#000'; c.lineWidth = 4; c.beginPath(); c.roundRect(W / 2 - 10, 440, 70, 60, 20); c.fill(); c.stroke(); };
  shot(tSci, (lt, d, t) => {   // учёная у микрофона, дрожащие руки с бумагой
    const sh = Math.sin(t * 30) * 2.4; flat(lt, [[0, W / 2, 620, 1.0], [d, W / 2 - 40, 600, 1.15]], { hand: 3 }, () => { studio(t, lt, { onAir: 1 });
      P.stick(W / 2 - 160, 1250, 165, { ...CAST.nurse, top: '#e8e8f0', topSh: '#b8b8c4', hair: '#6b4426', bun: 1 }, { mood: 'worried', armL: [.9, 1.2], armR: [-.7, -1.0], look: [8, 0], i: 3 });
      S.c.save(); S.c.translate(W / 2 + 30 + sh, 790); S.c.rotate(-.12); S.c.fillStyle = '#f4f1ea'; S.c.strokeStyle = '#1b1b1f'; S.c.lineWidth = 3; S.c.fillRect(-90, -70, 180, 130); S.c.strokeRect(-90, -70, 180, 130); S.c.fillStyle = '#888'; for (let i = 0; i < 6; i++) S.c.fillRect(-72, -52 + i * 18, 140, 4); S.c.restore(); });
    P.wave(t, 160, 900, 460, 110, { a: 1 });
  }, { tr: 'whip', dir: 1 }, 'scientist at mic');
  fx(tSci, 'radio', -8); fx(tSci + .3, 'static', -12);
  const tDont = A('we', 15, 0) - .05;
  shot(tDont, (lt, d, t) => {   // радио крупно: волна, динамик, мигает
    flat(lt, [[0, 700, 520, 2.2], [d, 720, 500, 2.5]], { hits: [.3], hand: 3 }, () => { roomBg(t); P.radio(t, 700, 700, 1.0, { on: 1 }); glow(780, 560, 600, '#ffcf6a', .28 + .08 * Math.sin(t * 9)); });
    P.wave(t, 1000, 700, 760, 150, { a: 1 }); outlined("WE DON'T KNOW", W / 2, 200, 120, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .15, 3, .45), alpha: clamp(lt * 5) });
  }, { tr: 'flash' }, 'we dont know');
  fx(tDont, 'static', -10);
  const tStay = A('please', 15) - .1;
  shot(tStay, (lt, d, t) => {   // герой слушает: «оставайтесь дома»
    flat(lt, [[0, 1060, 430, 1.7], [d, 1060, 420, 2.0]], { hand: 3 }, () => { roomBg(t); P.radio(t, 700, 700, 1.0, { on: 1 }); glow(780, 560, 520, '#ffcf6a', .2);
      HZ(1060, 980, 128, 1, { view: 'front', mood: lt > 1.6 ? 'relieved' : 'worried', look: [-10, 2], lamp: true, beam: -.5, light: .7 }); });
    outlined('STAY INDOORS. STAY CALM.', W / 2, 170, 80, { fill: '#fff', sw: .12, alpha: clamp(lt * 3) });
  }, { tr: 'whip', dir: -1 }, 'stay calm');

  // ======================================================================= 16: что она не говорит в эфире
  resAt(A('losing', 16) - .2, { temp: 2 });
  fx(P0(16) - .05, 'mus', .45);
  shot(P0(16) - .05, (lt, d, t) => {   // ON AIR гаснет
    const on = lt < .7 ? 1 : 0; flat(lt, [[0, W / 2, 520, 1.05], [d, W / 2, 500, 1.3]], { hand: 3, hits: [.7] }, () => { studio(t, lt, { onAir: on });
      P.stick(W / 2 - 160, 1250, 165, { ...CAST.nurse, top: '#e8e8f0', topSh: '#b8b8c4', hair: '#6b4426', bun: 1 }, { mood: lt < .7 ? 'worried' : 'scared', armL: [.2, .3], armR: [-.3, -.3], look: [0, 6], i: 3 }); });
    outlined("WHAT SHE DOESN'T SAY ON AIR", W / 2, 960 - 200, 70, { fill: UI.key, sw: .12, alpha: clamp((lt - .6) * 4) });
  }, { tr: 'dip' }, 'off air');
  fx(P0(16) + .7, 'clunk', -4);
  const tLose = A('losing', 16) - .1;
  shot(tLose, (lt, d, t) => {   // Земля теряет тепло в космос: красные стрелки уходят вверх
    const c = S.c; black(); stars(t, -60, -60, W + 120, H + 120, { n: 300, a: .8, seed: 6 });
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 520, 1.2]], { hand: 3 }, () => { earth(t, W / 2, 640, 280, { dayDir: -1, spin: 2 });
      for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 13 - .5) * 2.4, ph = (t * .7 + i * .21) % 1, r0 = 290 + ph * 360, x = W / 2 + Math.cos(a) * r0, y = 640 + Math.sin(a) * r0; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 1 - ph; c.fillStyle = '#ff5a3a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -14); c.lineTo(46, 0); c.lineTo(0, 14); c.closePath(); c.fill(); c.stroke(); c.restore(); } });
    outlined('HEAT ESCAPES INTO SPACE', W / 2, 140, 96, { fill: '#ff8a5a', sw: .1, scale: .7 + .3 * spring(lt, .15, 3, .45), alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: 1 }, 'heat escapes');
  fx(tLose, 'wind', -10);
  const thermoShot = (lt, d, t, o) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07101e'); g.addColorStop(1, '#13263e'); c.fillStyle = g; c.fillRect(0, 0, W, H); snow(t, { n: 80, a: .5, wind: 8, speed: 50 });
    const v = lerp(o.from, o.to, eOut(clamp(lt / (d * .75)))); flat(lt, [[0, 640, 560, 1.0], [d, 640, 540, 1.1]], { hand: 3 }, () => P.thermometer(t, 640, 880, 760, v));
    outlined(Math.round(v) + '°C', 1280, 420, 250, { fill: v < -10 ? '#8fd0ff' : '#fff', sw: .1 }); outlined(o.label, 1280, 640, 110, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .2, 3, .45), alpha: clamp(lt * 5) }); outlined(o.sub, 1280, 760, 56, { fill: '#cfe4ff', sw: .12, alpha: clamp((lt - .3) * 4) }); };
  const tWeek = A('week', 16) - .1, tYr = A('year', 16) - .1;
  shot(tWeek, (lt, d, t) => thermoShot(lt, d, t, { from: 16, to: -18, label: '1 WEEK', sub: 'BELOW −18°C' }), { tr: 'flash' }, 'thermo week');
  ticks(tWeek + .1, 10, .1, 'tick', -12); fx(tWeek + 1.3, 'hit', -4);
  shot(tYr, (lt, d, t) => thermoShot(lt, d, t, { from: -18, to: -70, label: '1 YEAR', sub: 'CLOSE TO −70°C' }), { tr: 'whip', dir: -1 }, 'thermo year');
  ticks(tYr + .1, 12, .1, 'tick', -12); fx(tYr + 1.3, 'hit', -3); fx(tYr + 1.3, 'rumble', -8);

  // ======================================================================= 17: еда умирает, воздух остаётся
  fx(P0(17) - .05, 'mus', .4);
  shot(P0(17) - .05, (lt, d, t) => {   // растение вянет: фотосинтез выключен
    const c = S.c, hl = 1 - eIO(clamp(lt / (d * .85))); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1420'); g.addColorStop(1, '#161c28'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, 960, 640, 1.0], [d, 960, 620, 1.15]], { hand: 3 }, () => { c.fillStyle = '#2a2220'; c.fillRect(0, 880, W, 300); P.plant(t, 960, 880, 3.0, hl); });
    outlined('NO SUN = NO FOOD', W / 2, 150, 100, { fill: '#ff8a5a', sw: .1, alpha: clamp(lt * 4) }); outlined('PHOTOSYNTHESIS: OFF', W / 2, 250, 56, { fill: '#cfe4ff', sw: .12, alpha: clamp((lt - .3) * 4) });
  }, { tr: 'dip' }, 'plant wilts');
  const tCrop = A('crops', 17) - .1;
  shot(tCrop, (lt, d, t) => {   // поле пшеницы жухнет таймлапсом
    const c = S.c, hl = 1 - eIO(clamp(lt / (d * .9))); const g = c.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#000'); g.addColorStop(1, mixC('#6fa6e0', '#06101e', 1)); c.fillStyle = g; c.fillRect(0, 0, W, 560); stars(t, 0, 0, W, 500, { n: 200 });
    c.fillStyle = mixC('#2a2418', '#7a8a3a', hl); c.fillRect(0, 560, W, 540);
    flat(lt, [[0, 960, 700, 1.0], [d, 1000, 740, 1.2]], { hand: 3 }, () => { for (let row = 0; row < 7; row++) for (let i = 0; i < 26; i++) { const y = 640 + row * 70, k = 1 + row * .22; P.wheat(t, 40 + i * 76 + (row % 2) * 38, y, 120 * k, hl, i + row * 31); } });
    outlined('CROPS DIE IN THE FIELDS', W / 2, 150, 90, { fill: '#e0b84a', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: 1 }, 'crops die');
  const tGr = A('grass', 17) - .1;
  shot(tGr, (lt, d, t) => {   // леса и трава
    const c = S.c, hl = 1 - eIO(clamp(lt / (d * .85))); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); stars(t, 0, 0, W, 520, { n: 220 });
    c.fillStyle = mixC('#2a2a22', '#3f7a3a', hl); c.fillRect(0, 700, W, 400);
    flat(lt, [[0, 800, 700, 1.0], [d, 1100, 700, 1.2]], { hand: 3 }, () => { for (let i = 0; i < 9; i++) P.tree(t, 120 + i * 220, 760 + (i % 3) * 50, 480 + rnd(i, 4) * 200, hl); });
    outlined('GRASS. FORESTS. EVERYTHING.', W / 2, 150, 90, { fill: '#7ed86a', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: -1 }, 'forests die');
  const tOnly = A('only', 17) - .1;
  shot(tOnly, (lt, d, t) => {   // единственная еда — склад
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1c1a16'); g.addColorStop(1, '#0e0d0b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.2]], { hand: 3 }, () => { for (let r = 0; r < 3; r++) { c.fillStyle = '#3a3026'; c.fillRect(160, 330 + r * 230, 1600, 16); for (let i = 0; i < 18; i++) { const x = 190 + i * 88; c.fillStyle = ['#c9a25a', '#b0472f', '#4a7a4a', '#d8d2c0'][(i + r) % 4]; c.strokeStyle = '#1b1b1f'; c.lineWidth = 3; c.fillRect(x, 330 + r * 230 - 110 + (i % 3) * 12, 72, 110 - (i % 3) * 12); c.strokeRect(x, 330 + r * 230 - 110 + (i % 3) * 12, 72, 110 - (i % 3) * 12); } } });
    outlined('ONLY FOOD THAT ALREADY EXISTS', W / 2, 190, 86, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'flash' }, 'existing food');
  const tGood = A('good', 17) - .15;
  shot(tGood, (lt, d, t) => {   // «хорошая новость»
    const c = S.c; c.fillStyle = '#0a1a14'; c.fillRect(0, 0, W, H); glow(W / 2, H / 2, 900, '#3adc7a', .25); P.stampText(t, tGood + .1, 'GOOD NEWS', W / 2, H / 2 - 40, 260, { col: '#5adc7a', rot: -.05 });
  }, { tr: 'flash' }, 'good news');
  fx(tGood + .1, 'stamp', -2); fx(tGood + .1, 'sparkle', -6);
  const tOx = A('oxygen', 17) - .1;
  shot(tOx, (lt, d, t) => {   // кислорода хватит на тысячи лет
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1a2a'); g.addColorStop(1, '#122a3e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.1]], { hand: 3 }, () => { const cx = 560, cy = 560; c.strokeStyle = '#1b1b1f'; c.lineWidth = 40; c.beginPath(); c.arc(cx, cy, 260, Math.PI * .8, Math.PI * 2.2); c.stroke(); c.strokeStyle = '#5adc7a'; c.lineWidth = 28; c.beginPath(); c.arc(cx, cy, 260, Math.PI * .8, Math.PI * .8 + Math.PI * 1.4 * .92 * eOut(clamp(lt / 1.2))); c.stroke();
      outlined('O₂', cx, cy - 20, 200, { fill: '#cfe4ff', sw: .08 }); outlined('21%', cx, cy + 150, 100, { fill: '#5adc7a', sw: .1 }); });
    outlined('THOUSANDS', 1330, 400, 150, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .3, 3, .45), alpha: clamp((lt - .25) * 5) }); outlined('OF YEARS', 1330, 560, 150, { fill: UI.key, sw: .1, alpha: clamp((lt - .5) * 5) }); outlined('OF AIR', 1330, 700, 90, { fill: '#cfe4ff', sw: .1, alpha: clamp((lt - .8) * 5) });
  }, { tr: 'whip', dir: 1 }, 'oxygen gauge');
  ticks(tOx + .3, 8, .12, 'tick', -12); fx(tOx + .5, 'sparkle', -6);

  // ======================================================================= 18: WHAT IF vs REAL
  fx(P0(18) - .05, 'mus', .35);
  shot(P0(18) - .05, (lt, d, t) => {
    const c = S.c; black(); flat(lt, [[0, W / 2, H / 2, 1.0], [d, W / 2, H / 2, 1.1]], { hand: 2 }, () => { stars(t, -60, -60, W + 120, H + 120, { n: 200, seed: 7 }); P.sunHole(t, W / 2, H / 2 + 30, 250, { ring: .5 }); });
    P.stampText(t, P0(18) + .3, 'WHAT IF', W / 2, 220, 240, { col: '#ff5a3a', rot: -.05 }); outlined('THE SUN GOING OUT', W / 2, 800, 84, { fill: '#fff', sw: .1, alpha: clamp((lt - .5) * 4) });
  }, { tr: 'dip' }, 'WHAT IF stamp');
  fx(P0(18) + .3, 'stamp', -2);
  const tEv = A('everything', 18) - .1;
  shot(tEv, (lt, d, t) => {
    const c = S.c; c.fillStyle = '#06100c'; c.fillRect(0, 0, W, H); glow(W / 2, 560, 900, '#3adc7a', .14);
    P.stampText(t, tEv + .1, 'REAL', W / 2, 250, 260, { col: '#5adc7a', rot: .04 });
    ['COLD', 'FOOD', 'POWER GRID', 'PEOPLE'].forEach((s, i) => { const k = spring(lt, .5 + i * .28, 3, .5); outlined('✔ ' + s, W / 2, 470 + i * 110, 90, { fill: '#cfe4ff', sw: .1, scale: .6 + .4 * k, alpha: clamp((lt - .5 - i * .28) * 8) }); });
  }, { tr: 'flash' }, 'REAL checks');
  ticks(tEv + .5, 4, .28, 'stamp', -6);

  // ======================================================================= 19–20: тепло и холод
  fx(P0(19) - .05, 'mus', .35); fx(P0(19) - .05, 'amb:wind', -14);
  const frostWin = (t, lt, o = {}) => { const c = S.c; c.fillStyle = '#000'; c.fillRect(-60, -60, W + 120, H + 120); };
  shot(P0(19) - .05, (lt, d, t) => {   // герой у замёрзшего окна, пар изо рта
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2 + 20, 560, 1.1]], { hand: 4 }, () => { roomBg(t); S.c.fillStyle = '#0a0a0e'; S.c.fillRect(-60, -60, 1300, 1300); roomBg(t);
      HZ(780, 1500, 190, 1, { view: 'front', mood: 'tired', look: [8, 0], lamp: true, beam: .2, scarfSwing: .2, tint: ['#6a9ae0', .1], light: .8 });
      for (let i = 0; i < 3; i++) { const ph = (t * .7 + i / 3) % 1, r = 24 + ph * 60, px = 800 + ph * 60, py = 640 - ph * 60; const gr = S.c.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(230,240,255,${.5 * (1 - ph)})`); gr.addColorStop(1, 'rgba(230,240,255,0)'); S.c.fillStyle = gr; S.c.fillRect(px - r, py - r, r * 2, r * 2); } });
    outlined('NOT THE COLD', W / 2 + 400, 880, 90, { fill: '#ff8a5a', sw: .1, alpha: clamp((lt - .5) * 4) * 0 + clamp(lt * 3) });
  }, { tr: 'dip' }, 'hero by frosted window');
  const tSome = A('something', 19) - .1;
  shot(tSome, (lt, d, t) => {   // «что-то другое»: он оборачивается, лицо тревожное
    flat(lt, [[0, W / 2, 560, 1.05], [d, W / 2, 540, 1.2]], { hits: [.4], hand: 4 }, () => { roomBg(t); HZ(960, 1500, 200, 1, { view: 'front', mood: lt > .5 ? 'scared' : 'worried', look: [lt > .4 ? 26 : -26, 4], lamp: true, beam: -.4, scarfSwing: .2, tint: ['#6a9ae0', .1], light: .8 }); });
    outlined('?', W / 2 + 560, 330, 420, { fill: UI.key, sw: .08, scale: .6 + .4 * spring(lt, .5, 3, .45), alpha: clamp((lt - .45) * 8) });
  }, { tr: 'whip', dir: 1 }, 'something else kills');
  fx(tSome + .4, 'hit', -6);
  const tDay3 = A('day', 19) - .1;
  shot(tDay3, (lt, d, t) => {   // на третий день: вид из окна на тёмную улицу, люди с фонарями
    const c = S.c; flat(lt, [[0, 960, 540, 1.0], [d, 960, 520, 1.2]], { hand: 3 }, v => { chaos(t, v.s, { people: 6, phones: false }); });
    c.fillStyle = 'rgba(8,12,20,.45)'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d0dde8'; c.lineWidth = 28; c.strokeRect(14, 14, W - 28, H - 28);
    c.fillStyle = 'rgba(220,235,248,.22)'; for (let i = 0; i < 60; i++) { ell(rnd(i, 3) * W, rnd(i, 4) * H, 20 + rnd(i, 5) * 70, 8 + rnd(i, 6) * 20); c.fill(); }
    outlined('DAY 3', W / 2, 140, 150, { fill: UI.key, sw: .1, scale: .7 + .3 * spring(lt, .2, 3, .45), alpha: clamp(lt * 5) });
  }, { tr: 'flash' }, 'day 3 window');
  fx(tDay3, 'hit', -4);
  fx(P0(20) - .05, 'mus', .3);
  const warm = (t, lt) => { const c = S.c; c.fillStyle = '#2a1c12'; c.fillRect(0, 0, 960, H); const g = c.createRadialGradient(480, 480, 40, 480, 480, 700); g.addColorStop(0, '#ffcf80'); g.addColorStop(1, '#5a2c14'); c.fillStyle = g; c.fillRect(0, 0, 960, H);
    c.fillStyle = '#3a2418'; c.fillRect(0, 820, 960, 300); c.fillStyle = '#6a4a30'; c.fillRect(140, 640, 680, 28); c.fillRect(200, 668, 20, 180); c.fillRect(740, 668, 20, 180); P.lightbulb(480, 200, 40, 1, t);
    P.stick(300, 1000, 100, { skin: '#eceae4', top: '#d86a9a', topSh: '#a84f77', shoes: '#2a2420', hair: '#1a1614', kind: 'jacket' }, { mood: 'happy', armL: [.3, 1.0], armR: [-.3, -1.0], i: 2 }); P.stick(600, 1000, 125, look(5, 3, 'm'), { mood: 'happy', armL: [.3, 1.0], armR: [-.3, -1.0], i: 3 });
    P.cup(480, 640, 1.2, t, 1); };
  const cold = (t, lt) => { const c = S.c; c.fillStyle = '#04070e'; c.fillRect(960, 0, 960, H); stars(t, 960, 0, 960, 500, { n: 100, seed: 5 }); c.fillStyle = '#0c1626'; c.fillRect(960, 820, 960, 300); snow(t, { n: 70, a: .7, wind: 6, speed: 60 });
    fire(t, 1440, 900, 80, 110, { n: 5, seed: 3, smoke: false }); [1250, 1330, 1550, 1640].forEach((x, i) => P.stick(x, 1010, 95, look(i + 20, 7, i % 2 ? 'f' : 'm'), { mood: 'worried', armL: [.5, 1.0], armR: [-.5, -1.0], i: i + 9 })); };
  shot(P0(20) - .05, (lt, d, t) => {   // сплит: тепло слева, холод справа; линия раздела
    const c = S.c; flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2 - 200, 540, 1.1]], { hand: 3 }, () => { warm(t, lt); c.save(); c.beginPath(); c.rect(960, 0, 960, H); c.clip(); cold(t, lt); c.restore(); c.fillStyle = '#fff'; c.fillRect(956, 0, 8, H); });
    outlined('PEOPLE WITH HEAT', 480, 170, 70, { fill: '#ffd890', sw: .12, alpha: clamp(lt * 5) });
  }, { tr: 'flash' }, 'split warm cold');
  const tWo = A('without', 20) - .1;
  shot(tWo, (lt, d, t) => { const c = S.c; flat(lt, [[0, W / 2, 540, 1.1], [d, W / 2 + 330, 540, 1.5]], { hand: 3, hits: [.1] }, () => { warm(t, lt); c.save(); c.beginPath(); c.rect(960, 0, 960, H); c.clip(); cold(t, lt); c.restore(); c.fillStyle = '#fff'; c.fillRect(956, 0, 8, H); });
    outlined('PEOPLE WITHOUT', 1440, 170, 70, { fill: '#8fd0ff', sw: .12, alpha: clamp(lt * 5) }); }, { tr: 'whip', dir: 1 }, 'without heat');
  fx(P0(20), 'amb:wind', -12); fx(tWo, 'wind', -8);

  // ======================================================================= 21: магазин, обогреватели, уголь
  resAt(P0(21), { day: 3, temp: -6 });
  fx(P0(21) - .05, 'mus', .45); fx(P0(21) - .05, 'amb:store', -12);
  const night2 = (t, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#000'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200); stars(t, -100, -100, W + 200, 520, { n: 220, seed: 9 }); P.sunHole(t, 1650, 120, 40, { ring: .18 });
    c.fillStyle = '#16202e'; c.fillRect(-100, 820, W + 200, 400); c.fillStyle = 'rgba(220,235,250,.25)'; for (let i = 0; i < 30; i++) { ell(rnd(i, 3) * W, 840 + rnd(i, 4) * 200, 60 + rnd(i, 5) * 100, 5); c.fill(); } snow(t, { n: 60, a: .6, wind: 4, speed: 55 }); };
  shot(P0(21) - .05, (lt, d, t) => {   // у дверей магазина: человек несёт два обогревателя, пятеро за ним
    const c = S.c; flat(lt, [[0, 760, 680, 1.25], [d, 1300, 700, 1.4]], { hand: 3 }, () => { night2(t);
      c.fillStyle = '#3a4252'; c.fillRect(-100, 260, 1100, 560); c.fillStyle = '#ffd890'; c.fillRect(60, 380, 700, 300); c.fillStyle = '#e8e2d2'; c.fillRect(80, 400, 660, 24); c.fillStyle = '#c83a2a'; c.fillRect(0, 300, 1000, 64); outlined('HARDWARE', 500, 332, 50, { fill: '#fff', sw: .1, shadow: false });
      glow(420, 640, 700, '#ffd890', .35);
      const x0 = lerp(820, 1620, clamp(lt / (d * .95))), ph = x0 / 70;
      P.stick(x0, 900, 62, look(51, 4, 'm'), { walk: ph, mood: 'happy', armL: [.2, -.4], armR: [-.2, -.4], i: 1, facing: 1 });
      [0, 1].forEach(i => { const hx = x0 + 34 + i * 6, hy = 790 + i * 50; c.fillStyle = '#c8302a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 3; c.beginPath(); c.roundRect(hx - 28, hy - 26, 56, 52, 6); c.fill(); c.stroke(); c.fillStyle = '#ff8a3a'; for (let j = 0; j < 3; j++) c.fillRect(hx - 18, hy - 14 + j * 12, 36, 5); });
      for (let i = 0; i < 5; i++) { const fx0 = x0 - 120 - i * 88 - Math.sin(i) * 12; P.stick(fx0, 905 - (i % 2) * 8, 62 - (i % 2) * 3, look(60 + i, 8, i % 2 ? 'f' : 'm'), { walk: ph + i * .3, mood: 'worried', armL: [.6, .5], armR: [-.6, -.5], i: i + 2, facing: 1, k: 1.1 }); } });
    outlined('DAY 3', W / 2 + 500, 150, 100, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'dip' }, 'heater man followed');
  ticks(P0(21) + .3, 14, .22, 'steps', -12); fx(P0(21) + 1, 'amb:crowd', -12);
  const tFol = A('five', 21, 0) - .1;
  shot(tFol, (lt, d, t) => {   // пятеро идут за ним к машине
    const c = S.c; flat(lt, [[0, 1330, 720, 1.45], [d, 1560, 720, 1.65]], { hand: 3 }, () => { night2(t); c.fillStyle = '#4a5a6a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 4; c.beginPath(); c.roundRect(1560, 740, 400, 120, 20); c.fill(); c.stroke(); c.beginPath(); c.roundRect(1650, 670, 220, 80, 14); c.fill(); c.stroke(); c.fillStyle = '#16181c'; for (const wx of [1640, 1880]) { c.beginPath(); c.arc(wx, 862, 30, 0, TAU); c.fill(); }
      const x0 = 1450 + Math.sin(lt * 2) * 6; P.stick(x0, 900, 70, look(51, 4, 'm'), { walk: lt * 1.1, mood: 'happy', armL: [.2, -.4], armR: [-.2, -.4], i: 1, facing: 1 });
      for (let i = 0; i < 5; i++) { const fx0 = x0 - 120 - i * 92 + Math.sin(lt * 5 + i) * 6; P.stick(fx0, 905 - (i % 2) * 8, 68 - (i % 2) * 3, look(60 + i, 8, i % 2 ? 'f' : 'm'), { walk: lt * 1.5 + i * .3, mood: 'worried', armL: [.9, .5], armR: [-.6, -.5], i: i + 2, facing: 1, k: 1.2 }); } });
    outlined('5 PEOPLE FOLLOW HIM', W / 2, 150, 84, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: 1 }, 'five follow to car');
  fx(tFol, 'steps', -10); fx(tFol + 1.1, 'door', -8);
  const tD4 = A('four', 21) - .1;
  shot(tD4, (lt, d, t) => {   // пустые полки: нет обогревателей
    const c = S.c; c.fillStyle = '#1c2230'; c.fillRect(0, 0, W, H); flat(lt, [[0, 960, 560, 1.0], [d, 960, 560, 1.2]], { hand: 3 }, () => { for (let r = 0; r < 3; r++) { c.fillStyle = '#4a5262'; c.fillRect(120, 340 + r * 210, 1680, 18); } c.fillStyle = '#c8302a'; c.fillRect(600, 330 + 210 * 2 - 70, 70, 60); const rl = ballistic(lt, .3, [1320, 360], [90, -60], { g: 2400, groundY: 700, bounce: .3, spin: 6, fric: .5 }); c.save(); c.translate(rl.x, rl.y); c.rotate(rl.rot); c.fillStyle = '#c8302a'; c.fillRect(-26, -22, 52, 44); c.restore(); });
    P.stampText(t, tD4 + .15, 'SOLD OUT', W / 2, 220, 190, { col: '#ff3b2e', rot: -.05 }); outlined('DAY 4  ·  ZERO HEATERS LEFT', W / 2, 860, 70, { fill: '#fff', sw: .12, alpha: clamp((lt - .5) * 4) });
  }, { tr: 'whip', dir: -1 }, 'day 4 sold out');
  fx(tD4 + .15, 'stamp', -2); fx(tD4 + .6, 'clank', -8);
  const tCity = A('whole', 21) - .1;
  shot(tCity, (lt, d, t) => { flat(lt, [[0, 700, 500, 1.1], [d, 1250, 480, 1.3]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, noWalk: true, lamp: true, beam: -.3, heroMood: 'worried' })); outlined('NOT ONE IN THE WHOLE CITY', W / 2, 140, 80, { fill: '#fff', sw: .1, alpha: clamp(lt * 4) }); }, { tr: 'whip', dir: -1 }, 'whole city empty');
  const tCoal = A('coal', 21) - .1;
  shot(tCoal, (lt, d, t) => {   // мешок угля: ценник крутится вверх
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16120e'); g.addColorStop(1, '#0a0806'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, 760, 560, 1.0], [d, 800, 560, 1.15]], { hand: 3 }, () => { c.fillStyle = '#232220'; c.strokeStyle = '#000'; c.lineWidth = 6; c.beginPath(); c.moveTo(380, 760); c.quadraticCurveTo(320, 520, 470, 380); c.lineTo(870, 380); c.quadraticCurveTo(1020, 520, 960, 760); c.closePath(); c.fill(); c.stroke(); outlined('COAL', 670, 600, 150, { fill: '#e8e2d2', sw: .1 }); c.fillStyle = '#e8e2d2'; c.fillRect(470, 380, 400, 26); });
    const n = Math.round(lerp(4, 1200, eIO(clamp(lt / (d * .8))))); const tag = (x, y) => { c.save(); c.translate(x, y); c.rotate(Math.sin(t * 10) * .04 - .08); c.fillStyle = '#ffd23f'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 8; c.beginPath(); c.roundRect(-250, -130, 500, 260, 24); c.fill(); c.stroke(); outlined('£' + fmt(n), 0, 10, 170, { fill: '#c8302a', sw: .1, shadow: false }); c.restore(); }; tag(1380, 480);
    outlined("A MONTH'S RENT", 1380, 740, 70, { fill: UI.key, sw: .1, alpha: clamp((lt - 1) * 3) });
  }, { tr: 'flash' }, 'coal price');
  ticks(tCoal + .1, 18, .1, 'tick', -10); fx(tCoal + 1.9, 'hit', -3);

  // ======================================================================= 22: сеть
  fx(P0(22) - .05, 'mus', .4); fx(P0(22) - .05, 'amb:calm', -12);
  shot(P0(22) - .05, (lt, d, t) => {   // «электричество ещё работает»: ночной город горит окнами
    flat(lt, [[0, 960, 600, 1.0], [d, 960, 560, 1.18]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, frozenAt: tBlack, noKid: true, sandwichGone: 2, lamp: true, beam: -.3, heroMood: 'neutral' }));
    outlined('THE POWER STILL WORKS', W / 2, 150, 96, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) }); outlined('FOR NOW', W / 2, 250, 64, { fill: '#ff8a5a', sw: .12, alpha: clamp((lt - .6) * 4) });
  }, { tr: 'dip' }, 'power still works');
  const tGrid = A('grid', 22) - .1;
  const gridInfo = (t, lt, d, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#101c2c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const src = [['GAS', '#ff8a3a', 300], ['WIND', '#7fd8ff', 540], ['NUCLEAR', '#8aff7a', 780]];
    src.forEach(([nm, col, y], i) => { const k = spring(lt, .15 + i * .3, 3, .5); c.save(); c.translate(260, y); c.scale(.6 + .4 * k, .6 + .4 * k); c.globalAlpha = clamp((lt - .1 - i * .3) * 6); c.fillStyle = '#1b2638'; c.strokeStyle = col; c.lineWidth = 6; rr(-170, -80, 340, 160, 24); c.fill(); c.stroke();
      if (nm === 'GAS') { c.fillStyle = col; c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(50, -10, 24, 40); c.quadraticCurveTo(0, 60, -24, 40); c.quadraticCurveTo(-46, -4, 0, -60); c.fill(); }
      if (nm === 'WIND') { c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 60); c.lineTo(0, -10); c.stroke(); for (let j = 0; j < 3; j++) { const a = t * 3 + j * 2.1; c.beginPath(); c.moveTo(0, -10); c.lineTo(Math.cos(a) * 60, -10 + Math.sin(a) * 60); c.stroke(); } }
      if (nm === 'NUCLEAR') { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(0, 0, 54, j * 2.09 + .4, j * 2.09 + 1.3); c.strokeStyle = col; c.lineWidth = 16; c.stroke(); } }
      c.restore(); outlined(nm, 260, y + 120, 40, { fill: col, sw: .12 }); });
    // линии к «сети» и домам
    const hub = [960, 540]; src.forEach(([nm, col, y], i) => { c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(440, y); c.bezierCurveTo(700, y, 700, 540, hub[0] - 50, 540); c.stroke(); c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 4; j++) { const u = ((t * .5 + j / 4 + i * .17) % 1), px = lerp(440, hub[0] - 50, u), py = lerp(y, 540, eIO(u)); glow(px, py, 22, col, .9); } c.restore(); });
    c.fillStyle = '#1b2638'; c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.beginPath(); c.arc(hub[0], hub[1], 70, 0, TAU); c.fill(); c.stroke(); outlined('GRID', hub[0], hub[1], 50, { fill: '#ffd23f', sw: .1 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const hx = 1260 + i * 150, hy = 330 + j * 190, on = o.demand ? 1 : 1; c.fillStyle = '#2c3a52'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 4; c.fillRect(hx - 44, hy - 24, 88, 60); c.strokeRect(hx - 44, hy - 24, 88, 60); c.beginPath(); c.moveTo(hx - 54, hy - 24); c.lineTo(hx, hy - 70); c.lineTo(hx + 54, hy - 24); c.closePath(); c.fillStyle = '#6a3a2a'; c.fill(); c.stroke(); c.fillStyle = '#ffd890'; c.fillRect(hx - 22, hy - 6, 24, 24);
      c.strokeStyle = 'rgba(255,225,120,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hub[0] + 70, hub[1]); c.bezierCurveTo(1100, hub[1], 1150, hy, hx - 60, hy); c.stroke(); } };
  shot(tGrid, (lt, d, t) => { flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.1]], { hand: 2 }, () => gridInfo(t, lt, d)); outlined('GAS · WIND · NUCLEAR', W / 2, 90, 70, { fill: '#fff', sw: .1, alpha: clamp(lt * 4) }); }, { tr: 'whip', dir: 1 }, 'grid infographic');
  ticks(tGrid + .15, 3, .3, 'pop', -8);
  const tPeo = A('people', 22) - .1;
  shot(tPeo, (lt, d, t) => {   // люди на станции не ушли домой
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2434'); g.addColorStop(1, '#0c121c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, 760, 600, 1.0], [d, 1000, 600, 1.2]], { hand: 3 }, () => { c.fillStyle = '#10161f'; c.fillRect(0, 780, W, 400); for (let i = 0; i < 6; i++) { const x = 160 + i * 300; c.fillStyle = '#1e2c44'; c.strokeStyle = '#3a8ad8'; c.lineWidth = 4; c.fillRect(x, 330, 240, 170); c.strokeRect(x, 330, 240, 170); c.strokeStyle = i % 2 ? '#5adc7a' : '#ffd23f'; c.lineWidth = 4; c.beginPath(); for (let j = 0; j < 20; j++) { const px = x + 14 + j * 10.5, py = 440 + Math.sin(t * 3 + j * .6 + i) * 30; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
      [0, 1, 2, 3, 4].forEach(i => { const x = 220 + i * 340, hat = { skin: '#eceae4', top: '#e2622a', topSh: '#b04a1e', shoes: '#2a2420', hair: '#1a1614', kind: 'hoodie', hat: '#f2b21b', hatSh: '#cf9010' }; P.stick(x, 960, 96, i % 2 ? hat : { ...look(70 + i, 3, 'm'), hat: '#f2b21b', hatSh: '#cf9010' }, { mood: 'neutral', armL: [.5, .8], armR: [-.5, -.8], i: i + 4, facing: i % 2 ? -1 : 1 }); }); });
    outlined("THEY HAVEN'T GONE HOME", W / 2, 160, 90, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'flash' }, 'plant workers stay');
  const tEvery = A('every', 22) - .1;
  shot(tEvery, (lt, d, t) => {   // каждый дом тянет все ватты: счётчик в красное
    const c = S.c, k = eIO(clamp(lt / (d * .85))); flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2 + 100, 540, 1.1]], { hand: 3 }, () => { gridInfo(t, lt + 3, d, { demand: 1 }); c.fillStyle = `rgba(255,50,30,${.25 * k})`; c.fillRect(0, 0, W, H); });
    c.fillStyle = 'rgba(8,12,20,.8)'; rr(260, 780, 1400, 130, 20); c.fill(); c.fillStyle = k > .6 ? '#ff3b2e' : '#5adc7a'; rr(280, 800, 1360 * k, 90, 12); c.fill(); outlined('DEMAND ' + Math.round(60 + 90 * k) + '%', W / 2, 845, 70, { fill: '#fff', sw: .1 });
    outlined('EVERY HOUSE IN SCOTLAND', W / 2, 90, 76, { fill: UI.key, sw: .1 });
  }, { tr: 'whip', dir: -1 }, 'demand meter');
  ticks(tEvery + .2, 14, .13, 'tick', -12); fx(tEvery + 1.6, 'buzz', -10);
  const tKnow = A('know', 22) - .1;
  shot(tKnow, (lt, d, t) => { flat(lt, [[0, W / 2, 440, 1.0], [d, W / 2, 440, 1.12]], { hand: 4, hits: [.2] }, () => { roomBg(t); S.c.fillStyle = 'rgba(0,0,0,.35)'; S.c.fillRect(-60, -60, W + 120, H + 120); HZ(960, 1180, 140, 1, { view: 'front', mood: 'worried', look: [10, 2], lamp: true, beam: -.3, light: .8, tint: ['#6a9ae0', .1] }); });
    outlined('YOU KNOW EXACTLY WHAT THAT MEANS', W / 2, 150, 72, { fill: '#ff8a5a', sw: .1, alpha: clamp(lt * 4) }); }, { tr: 'dip' }, 'you know what that means');
  fx(tKnow, 'heartbeat', -6);
  const tEl = A('electrician', 22) - .15;
  shot(tEl, (lt, d, t) => {   // «ты — электрик»: герой с поясом инструментов, щиток
    const c = S.c; flat(lt, [[0, 960, 560, 1.0], [d, 960, 520, 1.15]], { hand: 3 }, () => { roomBg(t); c.fillStyle = '#6a7078'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 6; c.beginPath(); c.roundRect(1280, 260, 360, 480, 14); c.fill(); c.stroke(); for (let i = 0; i < 8; i++) { c.fillStyle = i % 3 ? '#e0e0e0' : '#ff3b2e'; c.fillRect(1310 + (i % 4) * 78, 300 + Math.floor(i / 4) * 120, 56, 90); } glow(1460, 500, 400, '#ffe9a0', .2);
      const hx = 900, hy = 1180, R = 140; HZ(hx, hy, R, 1, { view: 'front', mood: 'determined', lamp: true, beam: -.05, light: .8, armR: armTo(R, 'front', 1, [R * 1.4, -R * 3.2]), propR: (cc, [px, py], r) => { cc.fillStyle = '#ffd23f'; cc.strokeStyle = '#1b1b1f'; cc.lineWidth = r * .07; cc.beginPath(); cc.roundRect(px - r * .12, py - r * .9, r * .24, r * 1.0, r * .06); cc.fill(); cc.stroke(); cc.fillStyle = '#c8302a'; cc.fillRect(px - r * .06, py - r * .95, r * .12, r * .2); } });
      c.fillStyle = '#6a4a2a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.roundRect(hx - 190, hy - 2.0 * R, 380, 56, 10); c.fill(); c.stroke(); [-130, 40, 120].forEach(x => { c.fillStyle = '#8a5a30'; c.beginPath(); c.roundRect(hx + x - 28, hy - 1.9 * R, 56, 120, 8); c.fill(); c.stroke(); }); c.fillStyle = '#c8302a'; c.fillRect(hx - 100 + 8, hy - 1.9 * R + 4, 14, 100); });
    outlined('YOU ARE AN ELECTRICIAN', W / 2, 150, 88, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'dip' }, 'hero electrician');
  fx(tEl, 'click', -4); fx(tEl + .4, 'zap', -12);

  // ======================================================================= 23: трансформатор
  resAt(P0(23), { day: 5, temp: -12 });
  fx(P0(23) - .05, 'mus', .5); fx(P0(23) - .05, 'amb:night', -12);
  const tBang = A('bangs', 23) - .02;
  const pole3 = (t, z, o = {}) => { const g = S.c, black2 = o.black;
    L.street(t, { night: true, dark: black2 ? .985 : .84, lamps: black2 ? 0 : 1, flicker: !black2, winLit: black2 ? 0 : 1, add: (st) => { const p = L.at(-3.6, 8); st.add(8, () => { P.pole(p.x, p.y, 7.4 * p.k); P.transformer(t, p.x + .1 * p.k, p.y - 6.0 * p.k, p.k / 120 * .6, o.hum ?? 0); }, { kind: 'pole', small: 1, big: 1 }); } }); };
  const tr = L.at(-3.6, 8); const TRX = tr.x + .1 * tr.k, TRY = tr.y - 6.0 * tr.k;
  shot(P0(23) - .05, (lt, d, t) => {   // лампы на улице мерцают
    flat(lt, [[0, 960, 480, 1.0], [d, 960, 420, 1.25]], { hand: 3 }, v => pole3(t, v.s, { hum: .1 })); outlined('DAY 5', W / 2 + 500, 150, 100, { fill: UI.key, sw: .1, alpha: clamp(lt * 5) * clamp((d - lt) * 3) });
  }, { tr: 'dip' }, 'lights flicker');
  fx(P0(23), 'buzz', -10);
  const tHum = A('transformer', 23) - .1;
  shot(tHum, (lt, d, t) => {   // трансформатор гудит громче: дрожит и краснеет
    const k = clamp(lt / d); flat(lt, [[0, TRX, TRY, 3.0], [d, TRX, TRY, 5.2]], { hand: 3 + 5 * k }, v => pole3(t, v.s, { hum: .3 + .7 * k }));
    for (let i = 0; i < 4; i++) { const ph = (lt * 1.3 + i / 4) % 1; S.c.strokeStyle = `rgba(255,210,120,${.4 * (1 - ph)})`; S.c.lineWidth = 6; S.c.beginPath(); S.c.arc(W / 2, H / 2, 160 + ph * 420, 0, TAU); S.c.stroke(); }
  }, { tr: 'whip', dir: 1 }, 'transformer hums');
  fx(tHum, 'buzz', -6); fx(tHum + 1, 'riser', -8, 2.5);
  const tKet = A('kettle', 23) - .1;
  shot(tKet, (lt, d, t) => {   // «как чайник, который вот-вот закипит»
    const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1c12'); g.addColorStop(1, '#120c08'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.2]], { hand: 3 + lt * 3 }, () => { const sh = Math.sin(t * 60) * 2.5 * clamp(lt / d); c.fillStyle = '#9aa0a8'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 7; c.beginPath(); c.moveTo(780 + sh, 760); c.quadraticCurveTo(740, 560, 840, 450); c.lineTo(1080, 450); c.quadraticCurveTo(1180, 560, 1140, 760); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(1140, 600); c.lineTo(1260, 520); c.lineTo(1270, 560); c.lineTo(1150, 660); c.fill(); c.stroke(); c.fillStyle = '#c8302a'; c.beginPath(); c.arc(960, 430, 30, 0, TAU); c.fill(); c.stroke();
      for (let i = 0; i < 14; i++) { const ph = ((t * 1.2 + i / 14) % 1), px = 1264 + Math.sin(ph * 9 + i) * 24 * ph + ph * 40, py = 520 - ph * 300, r = (14 + ph * 40) * (1 + lt * .3); const gr = c.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(255,255,255,${.55 * (1 - ph)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(px - r, py - r, r * 2, r * 2); } glow(960, 760, 360, '#ff7a2a', .35); });
  }, { tr: 'flash' }, 'kettle');
  fx(tKet, 'sizzle', -10); fx(tKet + .4, 'buzz', -6);
  shot(tBang - .6, (lt, d, t) => {   // БАХ: искры, осколки, вспышка; квартал гаснет
    const tb = tBang - (tBang - .6), k = lt - tb, blk = k >= 0;
    flat(lt, [[0, TRX, TRY, 3.2], [tb - .02, TRX, TRY, 3.3], [tb, TRX, TRY, 2.9], [d, 960, 520, 1.2]], { hits: [tb], shakes: [tb], hand: 3 + 6 * (blk ? 0 : 1) }, v => { pole3(t, v.s, { hum: blk ? 0 : 1, black: blk && k > .15 });
      if (blk) { sparks(t, tBang, TRX, TRY, { n: 80, speed: 1300, floor: tr.y, life: 1.8, seed: 5 }); shards(t, tBang, TRX, TRY - 40, { n: 16, floor: tr.y, size: 12, spread: 600 }); glow(TRX, TRY, 800, '#fff4d0', Math.max(0, 1 - k * 4)); } });
    if (blk && k < .08) { S.c.fillStyle = 'rgba(255,255,255,.9)'; S.c.fillRect(0, 0, W, H); }
    if (blk && k > .1) { outlined('BLACKOUT', W / 2, 200, 170, { fill: '#ff3b2e', sw: .1, scale: .7 + .3 * spring(k, .15, 3, .45), alpha: clamp((k - .12) * 6) }); }
  }, { tr: 'whip', dir: -1 }, 'BANG block dark');
  fx(tBang - .3, 'zap', -2); fx(tBang, 'crash', 0); fx(tBang, 'zap', 0); fx(tBang, 'glass', -2); fx(tBang + .08, 'powerdown', -2); fx(tBang + .1, 'rumble', -6); fx(tBang + .5, 'amb:dark', -9);
  const tAft = PE(23) - 1.0;
  shot(tAft, (lt, d, t) => {   // квартал во тьме, только фонарь героя
    flat(lt, [[0, 980, 500, 1.0], [d, 960, 460, 1.2]], { hand: 3 }, v => cafe(t, v.s, { night: true, frozen: true, noKid: true, sandwichGone: 2, lamp: true, beam: -.2, heroMood: 'worried', dark: .97, holeA: .7 }));
  }, { tr: 'dip' }, 'block black hero lamp');

  // ======================================================================= 24: звонок Isla
  fx(P0(24) - .05, 'mus', .45);
  const phoneScr = (t, lt, o = {}) => { const c = S.c, cx = W / 2, cy = 520, w = 520, h = 900; glow(cx, cy, 800, '#7ab0ff', .2);
    c.save(); c.translate(cx + Math.sin(t * 75) * 6 * (o.buzz ?? 1), cy + Math.cos(t * 63) * 4 * (o.buzz ?? 1)); c.rotate(Math.sin(t * 50) * .01 * (o.buzz ?? 1)); c.fillStyle = '#0b0d12'; c.strokeStyle = '#3a404c'; c.lineWidth = 8; rr(-w / 2, -h / 2, w, h, 70); c.fill(); c.stroke(); c.fillStyle = '#0e1622'; rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 52); c.fill();
    c.fillStyle = '#9fb0c8'; c.font = '40px Anton'; c.textAlign = 'center'; c.fillText('INCOMING CALL', 0, -h / 2 + 120); const pr = 1 + Math.sin(t * 6) * .04; c.fillStyle = '#d86a9a'; c.beginPath(); c.arc(0, -120, 120 * pr, 0, TAU); c.fill(); c.fillStyle = '#e8e2d0'; c.beginPath(); c.arc(0, -150, 50, 0, TAU); c.fill(); rr(-76, -90, 152, 90, 40); c.fill(); c.fillStyle = '#b8542a'; c.beginPath(); c.arc(60, -190, 30, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.font = '92px Anton'; c.fillText('ISLA', 0, 110); c.fillStyle = '#9fb0c8'; c.font = '36px Anton'; c.fillText('SISTER', 0, 160); c.fillStyle = '#ff3b2e'; c.beginPath(); c.arc(-130, 300, 62, 0, TAU); c.fill(); c.fillStyle = '#3adc7a'; c.beginPath(); c.arc(130, 300, 62, 0, TAU); c.fill(); c.restore(); };
  shot(P0(24) - .05, (lt, d, t) => { S.c.fillStyle = '#05070b'; S.c.fillRect(0, 0, W, H); flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.12]], { hand: 3, hits: [.1, .5, .9] }, () => phoneScr(t, lt)); }, { tr: 'flash' }, 'phone ISLA');
  ticks(P0(24), 3, .4, 'buzz', -6); fx(P0(24) + .1, 'ping', -4);
  const tShe = A("she's", 24) - .1;
  const ctrl = (t, lt, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2432'); g.addColorStop(1, '#0c121a'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
    for (let i = 0; i < 5; i++) { const x = 80 + i * 360; c.fillStyle = '#10161f'; c.strokeStyle = '#3a8ad8'; c.lineWidth = 4; c.fillRect(x, 120, 320, 300); c.strokeRect(x, 120, 320, 300); for (let j = 0; j < 12; j++) { c.fillStyle = (Math.sin(t * 2 + i * 3 + j) > .3) ? '#5adc7a' : (j % 5 === 0 ? '#ff3b2e' : '#1e5a3a'); c.fillRect(x + 20 + (j % 6) * 48, 160 + Math.floor(j / 6) * 60, 30, 30); } c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); for (let j = 0; j < 30; j++) { const px = x + 20 + j * 9.6, py = 360 + Math.sin(t * 3 + j * .5 + i) * 18; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    c.fillStyle = '#0e131b'; c.fillRect(-60, 860, W + 120, 300); c.fillStyle = '#2a3242'; c.fillRect(-60, 820, W + 120, 50); };
  shot(tShe, (lt, d, t) => {   // Isla на АЭС с телефоном; «shift engineer», 160 км
    flat(lt, [[0, 900, 600, 1.0], [d, 1000, 620, 1.2]], { hand: 3 }, () => { ctrl(t, lt); P.stick(960, 1180, 170, CAST.isla, { mood: 'worried', armR: [2.4, 1.6], armL: [-.2, .2], look: [-6, 0], i: 2 }); P.phoneEar(960, 1180, 170, 1); });
    outlined('ISLA', 1500, 300, 100, { fill: '#ffb27a', sw: .1, alpha: clamp(lt * 5) }); outlined('SHIFT ENGINEER', 1500, 385, 46, { fill: '#cfe4ff', sw: .12, alpha: clamp((lt - .3) * 5) }); outlined('NUCLEAR STATION', 1500, 440, 46, { fill: '#cfe4ff', sw: .12, alpha: clamp((lt - .3) * 5) });
  }, { tr: 'whip', dir: 1 }, 'Isla at station');
  const tKm = A('hundred', 24) - .1;
  shot(tKm, (lt, d, t) => {   // карта: Абердин -> станция, 160 км
    const c = S.c, k = eIO(clamp(lt / (d * .7))); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c1624'); g.addColorStop(1, '#14263a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,170,220,.12)'; c.lineWidth = 2; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, H); c.moveTo(0, i * 60); c.lineTo(W, i * 60); c.stroke(); }
    c.fillStyle = '#16283e'; c.beginPath(); c.moveTo(1200, 0); c.quadraticCurveTo(900, 300, 1100, 520); c.quadraticCurveTo(1300, 760, 1000, 1080); c.lineTo(1920, 1080); c.lineTo(1920, 0); c.closePath(); c.fill();
    const ax = 1060, ay = 280, bx = 700, by = 860; c.save(); c.setLineDash([22, 16]); c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.beginPath(); c.moveTo(ax, ay); c.lineTo(lerp(ax, bx, k), lerp(ay, by, k)); c.stroke(); c.restore();
    c.fillStyle = '#ff3b2e'; c.beginPath(); c.arc(ax, ay, 26, 0, TAU); c.fill(); outlined('YOU', ax + 100, ay, 48, { fill: '#fff', sw: .12, align: 'left' }); c.fillStyle = '#5adc7a'; c.beginPath(); c.arc(bx, by, 26 * clamp(k * 2), 0, TAU); c.fill(); outlined('STATION', bx - 40, by + 14, 48, { fill: '#5adc7a', sw: .12, align: 'right' });
    outlined('160 KM', W / 2 + 360, 560, 190, { fill: UI.key, sw: .1 }); S.c.save(); S.c.translate(lerp(ax, bx, k), lerp(ay, by, k)); glow(0, 0, 60, '#ffd23f', .8); S.c.restore();
  }, { tr: 'flash' }, 'map 160 km');
  ticks(tKm + .2, 10, .13, 'tick', -12);
  const tLis = A('listen', 24) - .1;
  shot(tLis, (lt, d, t) => {   // Isla: «слушай меня»
    flat(lt, [[0, W / 2, 600, 1.0], [d, W / 2, 580, 1.1]], { hits: [.1], hand: 4 }, () => { ctrl(t, lt); S.c.fillStyle = 'rgba(0,0,0,.35)'; S.c.fillRect(-60, -60, W + 120, H + 120); P.stick(W / 2, 1470, 215, CAST.isla, { mood: 'determined', armR: [2.3, 1.7], armL: [-.2, .2], look: [4, 0], i: 2 }); P.phoneEar(W / 2, 1470, 215, 1); });
    outlined('"LISTEN TO ME."', W / 2, 140, 110, { fill: UI.key, sw: .1, alpha: clamp(lt * 5) });
  }, { tr: 'whip', dir: -1 }, 'Isla listen');
  fx(tLis, 'radio', -8);
  const tTell = A("don't", 24, 0) - .1;
  shot(tTell, (lt, d, t) => {   // герой слушает: «никому не говори»
    flat(lt, [[0, W / 2, 560, 1.0], [d, W / 2, 560, 1.12]], { hand: 3, hits: [.5] }, () => { roomBg(t); S.c.fillStyle = 'rgba(0,0,0,.45)'; S.c.fillRect(-60, -60, W + 120, H + 120); HZ(960, 1470, 200, 1, { view: 'front', mood: lt > .6 ? 'scared' : 'worried', look: [lt > .8 ? 30 : -14, 0], lamp: true, beam: -.3, light: .8, tint: ['#6a9ae0', .1] }); });
    outlined("DON'T TELL ANYONE", W / 2, 150, 100, { fill: '#ff8a5a', sw: .1, alpha: clamp(lt * 5) });
  }, { tr: 'dip' }, 'tell no one');

  // ======================================================================= 25: реактор
  fx(P0(25) - .05, 'mus', .45); fx(P0(25) - .05, 'amb:calm', -12);
  const plantBg = (t, o = {}) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#000'); g.addColorStop(1, '#0a1626'); c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200); stars(t, -100, -100, W + 200, 560, { n: 240, seed: 12 }); P.sunHole(t, 1650, 120, 38, { ring: .18 });
    c.fillStyle = '#16202c'; c.fillRect(-100, 800, W + 200, 400); c.fillStyle = 'rgba(230,240,250,.25)'; for (let i = 0; i < 30; i++) { ell(rnd(i, 3) * W, 820 + rnd(i, 4) * 240, 70 + rnd(i, 5) * 110, 6); c.fill(); } snow(t, { n: 50, a: .55, wind: 3, speed: 50 });
    glow(960, 780, 1100, '#ffb25a', .22 * (o.warm ?? 1)); P.coolingTower(t, 1480, 820, 1.0, 1); P.reactorDome(t, 760, 820, 1.4, { lit: 1 }); c.fillStyle = '#3a4a5c'; for (let i = 0; i < 18; i++) c.fillRect(i * 120, 830, 6, 60); glow(760, 640, 560, '#ffe9a0', .3); };
  shot(P0(25) - .05, (lt, d, t) => {   // станция не нуждается в Солнце
    flat(lt, [[0, 1000, 560, 1.0], [d, 960, 560, 1.18]], { hand: 3 }, () => plantBg(t)); P.stampText(t, P0(25) + .4, 'NO SUN NEEDED', W / 2, 200, 170, { col: '#ffd23f', rot: -.04 });
  }, { tr: 'dip' }, 'reactor no sun needed');
  fx(P0(25) + .4, 'stamp', -2);
  const tSky = A('daylight', 25) - .15;
  shot(tSky, (lt, d, t) => { flat(lt, [[0, 960, 700, 1.1], [d, 1200, 160, 1.6]], { hand: 3 }, () => plantBg(t)); outlined('NOTHING FROM THE SKY', W / 2, 760, 90, { fill: '#cfe4ff', sw: .1, alpha: clamp(lt * 4) }); }, { tr: 'whip', dir: -1 }, 'nothing from the sky');
  const tOnly2 = A('only', 25) - .1;
  const chain = (t, lt, d) => { const c = S.c, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1220'); g.addColorStop(1, '#101c2c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const steps = [['URANIUM', '#8aff7a', 200], ['WATER', '#7fd8ff', 560], ['STEAM', '#e8f0f8', 920], ['TURBINE', '#ffd23f', 1280], ['LIGHT', '#ffe9a0', 1640]];
    steps.forEach(([nm, col, x], i) => { const k = spring(lt, .15 + i * .32, 3, .5); c.save(); c.translate(x, 500); c.scale(.5 + .5 * k, .5 + .5 * k); c.globalAlpha = clamp((lt - .1 - i * .32) * 6); c.fillStyle = '#1b2638'; c.strokeStyle = col; c.lineWidth = 7; rr(-150, -150, 300, 300, 36); c.fill(); c.stroke();
      if (i === 0) { c.fillStyle = col; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(Math.cos(j * 2.1) * 46, Math.sin(j * 2.1) * 46, 30, 0, TAU); c.fill(); } }
      if (i === 1) { c.fillStyle = col; c.beginPath(); c.moveTo(0, -80); c.quadraticCurveTo(70, 10, 0, 70); c.quadraticCurveTo(-70, 10, 0, -80); c.fill(); }
      if (i === 2) for (let j = 0; j < 3; j++) { c.strokeStyle = col; c.lineWidth = 10; c.beginPath(); c.moveTo(-50 + j * 50, 60); c.bezierCurveTo(-90 + j * 50, 20, -10 + j * 50, -20, -50 + j * 50, -70); c.stroke(); }
      if (i === 3) { c.save(); c.rotate(t * 5); c.fillStyle = col; for (let j = 0; j < 4; j++) { c.rotate(Math.PI / 2); c.fillRect(-12, -80, 24, 80); } c.restore(); }
      if (i === 4) P.lightbulb(0, -10, 50, 1, t); c.restore(); outlined(nm, x, 710, 42, { fill: col, sw: .12, alpha: clamp((lt - .1 - i * .32) * 6) });
      if (i < 4) { c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 160, 500); c.lineTo(x + 200, 500); c.stroke(); c.save(); c.globalCompositeOperation = 'lighter'; glow(x + 180 + Math.sin(t * 6 + i) * 10, 500, 20, col, .9 * clamp((lt - .4 - i * .32) * 6)); c.restore(); } }); };
  shot(tOnly2, (lt, d, t) => { flat(lt, [[0, W / 2, 540, 1.0], [d, W / 2, 540, 1.1]], { hand: 2 }, () => chain(t, lt, d)); outlined('ONLY URANIUM, WATER, AND PEOPLE', W / 2, 140, 76, { fill: '#fff', sw: .1, alpha: clamp(lt * 4) }); }, { tr: 'whip', dir: 1 }, 'uranium chain');
  ticks(tOnly2 + .2, 5, .32, 'pop', -8); fx(tOnly2 + 1.8, 'sparkle', -6);
  const tWarm = A('warmest', 25) - .15;
  shot(tWarm, (lt, d, t) => {   // самое тёплое место: мерцание тепла над куполом, оранжевое свечение
    const c = S.c; flat(lt, [[0, 760, 700, 1.1], [d, 760, 600, 1.5]], { hand: 3 }, () => { plantBg(t, { warm: 1.8 }); c.save(); c.globalAlpha = .12; for (let i = 0; i < 8; i++) { c.strokeStyle = '#ffb25a'; c.lineWidth = 4; c.beginPath(); for (let j = 0; j < 30; j++) { const y = 500 - j * 10, x = 760 - 160 + i * 46 + Math.sin(t * 4 + j * .4 + i) * 8; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore(); });
    outlined('THE WARMEST PLACE ON EARTH', W / 2, 150, 82, { fill: '#ffb27a', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'flash' }, 'warmest place');
  fx(tWarm, 'riser', -9, 2);

  // ======================================================================= 26: дорога
  resAt(P0(26), { day: 6, temp: -15 });
  fx(P0(26) - .05, 'mus', .45); fx(P0(26) - .05, 'amb:night', -12); fx(P0(26) - .05, 'engine', -12);
  const frostCars = [{ X: -2.6, D: 40, col: '#7a6a5a', v: 1 }, { X: 2.8, D: 76, col: '#4a5a6a', v: 1 }, { X: -2.9, D: 118, col: '#8a8a8a', v: 1 }, { X: 2.5, D: 160, col: '#5a4a4a', v: 1 }, { X: -2.4, D: 200, col: '#3a4a3a', v: 1 }, { X: 2.9, D: 240, col: '#6a6a7a', v: 1 }];
  const drive = (t, lt, o = {}) => { const trav = o.trav ?? (t * 24); const r = L.nightRoad(t, { trav, cars: frostCars });
    const c = S.c, bob = Math.sin(t * 13) * 1.5, cx = 960 + (o.cx || 0), cy = 960; const ph = 1; // фары: пятно света впереди
    c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(0, cy, 0, 470); lg.addColorStop(0, 'rgba(255,240,190,.5)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(cx - 90, cy - 80); c.lineTo(cx - 500, 560); c.lineTo(cx + 500, 560); c.lineTo(cx + 90, cy - 80); c.closePath(); c.fill(); c.restore();
    P.carRear(t, cx, cy + bob, 560, '#c9d0d6', { brake: o.brake ?? 0, bob: 0 });
    for (let i = 0; i < 14; i++) { const ph2 = (t * .9 + i / 14) % 1; c.fillStyle = `rgba(230,240,250,${.5 * (1 - ph2)})`; c.beginPath(); c.arc(cx + (rnd(i, 3) - .5) * 600, 520 + (1 - ph2) * 480, 2 + rnd(i, 4) * 2, 0, TAU); c.fill(); } };
  shot(P0(26) - .05, (lt, d, t) => { flat(lt, [[0, 960, 600, 1.0], [d, 960, 560, 1.1]], { hand: 5 }, () => drive(t, lt)); outlined('YOU DRIVE', W / 2, 150, 100, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) * clamp((d - lt) * 3) }); }, { tr: 'dip' }, 'driving');
  const tAb = A('cars', 26) - .1;
  shot(tAb, (lt, d, t) => {   // заброшенные машины с инеем на стёклах (вид сбоку, проезд)
    const c = S.c; flat(lt, [[0, 800, 600, 1.0], [d, 1100, 600, 1.0]], { hand: 5 }, () => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#000'); g.addColorStop(1, '#0a1220'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120); stars(t, -60, -60, W + 120, 420, { n: 200, seed: 21 });
      c.fillStyle = '#10161f'; c.fillRect(-60, 760, W + 120, 400); c.fillStyle = 'rgba(210,225,240,.3)'; c.fillRect(-60, 756, W + 120, 8);
      const off = ((t * 360) % 1500);
      c.strokeStyle = '#8a929c'; c.lineWidth = 10; c.beginPath(); c.moveTo(-60, 742); c.lineTo(W + 60, 742); c.moveTo(-60, 768); c.lineTo(W + 60, 768); c.stroke(); c.fillStyle = '#3a4048'; for (let x = -((off * 1.0) % 160); x < W + 60; x += 160) c.fillRect(x, 736, 14, 70);
      c.fillStyle = 'rgba(225,235,245,.5)'; for (let x = -((off * 1.0) % 160); x < W + 60; x += 160) { ell(x + 40, 740, 50, 6); c.fill(); }
      [[1400, '#7a6a5a'], [250, '#4a5a6a'], [-600, '#8a8a8a']].forEach(([x, col], i) => { const xx = ((x - off) % 2400 + 2400) % 2400 - 300; P.carSide(t, xx, 880, 520, col, { dir: 1, frost: 1, bob: 0 }); }); snow(t, { n: 60, a: .5, wind: 0, speed: 55 }); });
    outlined('ABANDONED', W / 2, 150, 110, { fill: '#cfe4ff', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: 1 }, 'abandoned frosty cars');
  fx(tAb, 'wind', -10); ticks(tAb + .2, 5, .5, 'whoosh', -16);
  const tBurn = A('burning', 26) - .1;
  shot(tBurn, (lt, d, t) => {   // заправка: огонь из мебели на парковке, люди греются
    const c = S.c; flat(lt, [[0, 960, 600, 1.0], [d, 1020, 620, 1.2]], { hand: 3 }, () => { night2(t); c.fillStyle = '#1b2434'; c.fillRect(-100, 300, 1100, 40); c.fillStyle = '#2a3446'; c.fillRect(100, 340, 18, 460); c.fillRect(860, 340, 18, 460); c.fillStyle = '#e8e2d2'; c.fillRect(100, 280, 800, 30); c.fillStyle = '#c8302a'; c.fillRect(100, 310, 800, 22);
      glow(700, 820, 900, '#ff7a22', .55); c.fillStyle = '#6a4a2a'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.roundRect(1160, 770, 360, 70, 10); c.fill(); c.stroke(); c.fillRect(1160, 700, 360, 70); c.strokeRect(1160, 700, 360, 70);
      fire(t, 1340, 780, 260, 300, { n: 8, seed: 3, light: 1.4 }); [900, 1020, 1640, 1740, 1120].forEach((x, i) => P.stick(x, 940 + (i % 2) * 10, 90, look(80 + i, 6, i % 2 ? 'f' : 'm'), { mood: 'worried', armL: [.5, 1.0], armR: [-.5, -1.0], i: i + 11, facing: x < 1340 ? 1 : -1 })); });
    outlined('BURNING FURNITURE', W / 2, 130, 90, { fill: '#ff8a3a', sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'flash' }, 'petrol station fire');
  fx(tBurn, 'fire', -4); fx(tBurn, 'amb:fire', -10);
  const tOnlyL = A('headlights', 26) - .1;
  shot(tOnlyL, (lt, d, t) => {   // кабина: герой за рулём, дорога в темноте, свет только его фар
    const c = S.c; flat(lt, [[0, 960, 540, 1.0], [d, 960, 540, 1.1]], { hand: 5 }, () => { L.nightRoad(t, { trav: t * 24, cars: [] }); c.fillStyle = '#0a0c10'; c.fillRect(-60, 760, W + 120, 400); c.fillStyle = '#16191f'; c.beginPath(); c.moveTo(-60, 760); c.lineTo(W + 60, 760); c.lineTo(W + 60, 900); c.quadraticCurveTo(W / 2, 800, -60, 900); c.fill();
      HZ(960, 1440, 150, 1, { view: 'front', mood: 'tired', look: [0, 2], lamp: true, beam: null, tint: ['#6aa0ff', .1], light: .6 }); c.strokeStyle = '#0a0a0c'; c.lineWidth = 34; c.beginPath(); c.ellipse(960, 960, 280, 80, 0, 0, TAU); c.stroke(); glow(960, 960, 500, '#3adc7a', .06); });
    outlined('YOUR HEADLIGHTS: THE ONLY LIGHTS FOR MILES', W / 2, 120, 62, { fill: UI.key, sw: .12, alpha: clamp(lt * 3) });
  }, { tr: 'whip', dir: -1 }, 'cabin only lights');
  fx(tOnlyL, 'engine', -10);

  // ======================================================================= 27: женщина на дороге
  fx(P0(27) - .05, 'mus', .5); fx(P0(27) - .05, 'amb:night', -12);
  const womanRoad = (t, lt, o = {}) => { const c = S.c, k = o.k ?? 1, trav = o.trav ?? t * 14; L.nightRoad(t, { trav: o.stop ? o.stopTrav : trav, cars: [] });
    const D = o.D ?? 16, p = [960 + (o.dx || 0), 470 + (2.4) * 1000 / D], R = 36 * 1000 / D / 123 * 1.0;
    c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(0, 1080, 0, 470); lg.addColorStop(0, 'rgba(255,240,190,.55)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(560, 1080); c.lineTo(900, 480); c.lineTo(1020, 480); c.lineTo(1360, 1080); c.closePath(); c.fill(); c.restore();
    // машина у обочины справа (ждёт)
    const cp = [1330, 470 + 2.4 * 1000 / (D + 5)], cw = 1.8 * 1000 / (D + 5); P.carRear(t, cp[0] - 100, cp[1], cw, '#8a7a6a', { frost: .9, faces: (cc, w, h) => { [-1, 1].forEach((s, i) => { cc.fillStyle = '#e6e0d6'; cc.strokeStyle = '#1b1b1f'; cc.lineWidth = 2; cc.beginPath(); cc.arc(s * w * .12, -h * .83, w * (.055 - i * .006), 0, TAU); cc.fill(); cc.stroke(); cc.fillStyle = '#1b1b1f'; cc.fillRect(s * w * .12 - 4, -h * .85, 2, 3); cc.fillRect(s * w * .12 + 2, -h * .85, 2, 3); }); } });
    P.stick(p[0], p[1], R, CAST.mother, { mood: 'scared', armL: [2.6 + Math.sin(t * 9) * .4, .3], armR: [-2.6 + Math.sin(t * 9 + 1) * .4, -.3], i: 6 });
    return { p, R }; };
  shot(P0(27) - .05, (lt, d, t) => {   // в свете фар женщина машет обеими руками
    flat(lt, [[0, 960, 640, 1.0], [d, 960, 620, 1.45]], { hand: 5 }, () => womanRoad(t, lt, { D: lerp(40, 14, eOut(clamp(lt / d))) })); glow(W / 2, 640, 900, '#fff6d0', .18);
  }, { tr: 'dip' }, 'woman waving in headlights');
  fx(P0(27), 'horn', -12); fx(P0(27) + .3, 'engine', -10);
  const tBeh = A('behind', 27) - .1;
  shot(tBeh, (lt, d, t) => {   // за ней машина, два детских лица в заднем окне
    const c = S.c; flat(lt, [[0, 1100, 600, 2.4], [d, 1100, 600, 2.9]], { hand: 3 }, () => { womanRoad(t, lt, { D: 14 }); });
    outlined('TWO SMALL FACES', W / 2, 150, 90, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: 1 }, 'kids in car');
  fx(tBeh, 'heartbeat', -6);
  const tStop = A('stop', 27) - .1;
  shot(tStop, (lt, d, t) => {   // ты тормозишь: стоп-сигналы, пар, иней взлетает
    const c = S.c; flat(lt, [[0, 960, 640, 1.0], [d, 960, 600, 1.15]], { hand: 4, hits: [.1] }, () => { L.nightRoad(t, { trav: t * 14 * (1 - eIO(clamp(lt / 1.2))), cars: [] }); c.fillStyle = 'rgba(0,0,0,0)'; const cx = 960, cy = 960; c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(0, cy, 0, 470); lg.addColorStop(0, 'rgba(255,240,190,.5)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(cx - 90, cy - 80); c.lineTo(cx - 500, 560); c.lineTo(cx + 500, 560); c.lineTo(cx + 90, cy - 80); c.closePath(); c.fill(); c.restore();
      P.carRear(t, cx, cy + Math.sin(clamp(lt * 3) * Math.PI) * 6, 560, '#c9d0d6', { brake: 1 }); puff(t, tStop + .05, cx - 280, cy, { n: 20, spread: 300, size: 24, a: .45, life: 1.6, color: '215,225,238', seed: 9, up: .2 }); puff(t, tStop + .05, cx + 280, cy, { n: 20, spread: 300, size: 24, a: .45, life: 1.6, color: '215,225,238', seed: 10, up: .2 }); });
    P.stampText(t, tStop + .15, 'YOU STOP', W / 2, 190, 140, { col: '#ff5a3a', rot: -.04 });
  }, { tr: 'flash' }, 'you stop');
  fx(tStop, 'crunch', -4); fx(tStop + .05, 'cloth', -6); fx(tStop + .3, 'door', -8);
  const tTherm = A('thermos', 27) - .1;
  shot(tTherm, (lt, d, t) => {   // отдаёшь термос и пальто: женщина закутывается
    const c = S.c; flat(lt, [[0, 960, 560, 1.0], [d, 960, 540, 1.15]], { hand: 3 }, () => { L.nightRoad(t, { trav: 0, cars: [] }); c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(0, 1080, 0, 480); lg.addColorStop(0, 'rgba(255,240,190,.5)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(300, 1080); c.lineTo(860, 480); c.lineTo(1060, 480); c.lineTo(1620, 1080); c.closePath(); c.fill(); c.restore();
      const u = clamp(lt / 1.2), mx = 1180, my = 1000, R = 112;
      P.stick(mx, my, R, CAST.mother, { mood: u > .8 ? 'relieved' : 'scared', armL: [-1.2 + u * .8, .8], armR: [1.0 - u * .8, -.8], i: 6, facing: -1 });
      // серое пальто накидывается ей на плечи (после передачи)
      const coat = clamp((lt - .6) / .6); if (coat > 0) { c.save(); c.globalAlpha = coat; c.fillStyle = '#8a8d92'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.moveTo(mx - R * 1.0, my - R * 3.9); c.quadraticCurveTo(mx, my - R * 4.4, mx + R * 1.0, my - R * 3.9); c.lineTo(mx + R * 1.2, my - R * 1.1); c.lineTo(mx - R * 1.2, my - R * 1.1); c.closePath(); c.fill(); c.stroke(); c.restore(); }
      HZ(740, my + 40, 118, 1, { view: 'front', mood: 'relieved', armR: armTo(118, 'front', 1, [118 * (1.3 + .9 * u), -118 * 3.0]), lamp: true, beam: null, light: .9, propR: (cc, [px, py], r) => { if (u < .8) { cc.fillStyle = '#c8302a'; cc.strokeStyle = '#1b1b1f'; cc.lineWidth = r * .07; cc.beginPath(); cc.roundRect(px - r * .16, py - r * .8, r * .32, r * .9, r * .08); cc.fill(); cc.stroke(); } } });
      for (let i = 0; i < 3; i++) { const ph = (t * .8 + i / 3) % 1; glow(mx - 20 + ph * 30, my - R * 4 - ph * 50, 40, '#ffffff', .22 * (1 - ph)); } });
    outlined('THERMOS + SECOND COAT', W / 2, 140, 84, { fill: UI.key, sw: .1, alpha: clamp(lt * 4) });
  }, { tr: 'whip', dir: -1 }, 'thermos and coat');
  fx(tTherm + .3, 'cloth', -6); fx(tTherm + .7, 'pour', -10);
  const tRemb = A('remember', 27) - .2;
  shot(tRemb, (lt, d, t) => {   // заморозка кадра: красный круг на женщине
    const c = S.c, tf = tRemb + .45; flat(lt, [[0, 960, 560, 1.15], [d, 1040, 540, 1.5]], { hand: 1 }, () => { const tt = Math.min(t, tf); L.nightRoad(tt, { trav: 0, cars: [] }); const mx = 1180, my = 1000, R = 112;
      P.stick(mx, my, R, CAST.mother, { mood: 'relieved', armL: [-.4, .8], armR: [.2, -.8], i: 6, facing: -1 }); c.fillStyle = '#8a8d92'; c.strokeStyle = '#1b1b1f'; c.lineWidth = 5; c.beginPath(); c.moveTo(mx - R * 1.0, my - R * 3.9); c.quadraticCurveTo(mx, my - R * 4.4, mx + R * 1.0, my - R * 3.9); c.lineTo(mx + R * 1.2, my - R * 1.1); c.lineTo(mx - R * 1.2, my - R * 1.1); c.closePath(); c.fill(); c.stroke();
      HZ(740, my + 40, 118, 1, { view: 'front', mood: 'relieved', lamp: true, light: .9 });
      const k = eOut(clamp((t - tf) / .5)); c.strokeStyle = '#ff3b2e'; c.lineWidth = 10; c.beginPath(); c.arc(mx, my - R * 2.8, 250, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); });
    const fz = clamp((t - tf) / .3); S.c.fillStyle = `rgba(0,0,0,${.35 * fz})`; S.c.fillRect(0, 0, W, 320); S.c.fillRect(0, 840, W, 240); P.stampText(t, tf + .3, 'REMEMBER HER', W / 2, 190, 160, { col: '#ff3b2e', rot: -.03 });
  }, { tr: 'flash' }, 'remember her freeze');
  fx(tRemb + .45, 'hit', -3); fx(tRemb + .45, 'heartbeat', -4); fx(tRemb + .75, 'stamp', -3);
  noSubAt(0, 0);

}
