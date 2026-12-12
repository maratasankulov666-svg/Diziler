// Раскадровка серии 1 «Бюджет не резиновый». Время — от реплик (A(i) начало, B(i) конец).
function SHOTS(LN) {
  const A = i => LN[i].a, B = i => LN[i].b;
  // кабинет
  const belDesk = (o = {}) => ({ id: 'bel', x: 1000, y: 1760, s: 1.15, voice: 'bel', expr: 'cold', pose: 'desk', ...o });
  const kornCab = (o = {}) => ({ id: 'korn', x: 1560, y: 1800, s: 1.1, voice: 'korn', expr: 'sly', pose: 'show', prop: 'tablet', ...o });
  // коридор
  const dima = (o = {}) => ({ id: 'dima', x: 900, y: 1820, s: 1.15, voice: 'dima', expr: 'sad', pose: 'show', prop: 'drawing', ...o });
  const stas = (o = {}) => ({ id: 'stas', x: 1350, y: 1800, s: 1.2, voice: 'stas', expr: 'angry', pose: 'cross', ...o });
  // машина
  const ser = (o = {}) => ({ id: 'ser', x: 470, y: 1620, s: 1.0, voice: 'ser', expr: 'neutral', pose: 'wheel', ...o });
  const belCar = (o = {}) => ({ id: 'bel', x: 1170, y: 1700, s: .8, voice: 'bel', expr: 'sleepy', pose: 'phone', ...o });
  // хрущёвка
  const bed = (o = {}) => ({ id: 'mihBed', x: 560, y: 1720, s: 1.0, voice: 'bel', expr: 'shock', pose: 'desk', ...o });
  const mirror = (o = {}) => ({ id: 'mihBed', x: 540, y: 2050, s: 1.3, voice: 'bel', expr: 'shock', pose: 'idle', clip: [185, 255, 710, 1010], ...o });
  // мэрия
  const jan = (o = {}) => ({ id: 'mih', x: 1000, y: 1500, s: 1.1, voice: 'bel', expr: 'angry', pose: 'point', ...o });
  const guard = (o = {}) => ({ id: 'stas', x: 1420, y: 1300, s: 1.0, voice: 'stas', expr: 'smirk', pose: 'cross', ...o });
  const roach = (x0, y0, t0) => t => { const u = t - t0; let g = ''; for (let k = 0; k < 4; k++) { const x = x0 + k * 140 + Math.sin(u * 1.3 + k) * 60 + u * 40, y = y0 + k * 90 + Math.cos(u * 1.1 + k * 2) * 40; g += `<g transform="translate(${x},${y}) rotate(${(u * 50 + k * 70) % 360})"><ellipse rx="22" ry="12" fill="#5a3218" stroke="#2a1c14" stroke-width="3"/><path d="M-10,-10 l-8,-14 M0,-12 l0,-16 M10,-10 l8,-14 M-10,10 l-8,14 M0,12 l0,16 M10,10 l8,14 M22,-4 l26,-14 M22,4 l26,14" stroke="#2a1c14" stroke-width="3"/></g>`; } return g; };
  const carIn = (t0) => t => carSide(-700 + 1300 * Math.min(1, Math.max(0, (t - t0) / 1.6)) ** .5, 1660, 0, 1);
  const S = [
    // --- хук: подпись ---
    { a: 0, ins: 'sign' },
    { a: A(1), scene: 'cab', cam: [1560, 900, 1.6], blur: 5, chars: [belDesk(), kornCab()] },
    { a: A(2), scene: 'cab', cam: { from: [1000, 1000, 1.0], to: [1000, 900, 1.5] }, blur: 2, chars: [belDesk({ expr: 'sleepy' }), kornCab({ expr: 'smirk' })] },
    // --- коридор ---
    { a: A(3) - .3, scene: 'hall', cam: { from: [900, 1050, 1.25], to: [900, 1080, 1.45] }, blur: 4, chars: [dima({ move: [A(3) - .3, A(3) + .6, 120, 0] })] },
    { a: A(4), scene: 'hall', cam: [1150, 1000, 1.25], blur: 4, chars: [dima({ x: 960, expr: 'scared' }), stas({ x: 1400, pose: 'point', flip: 1 })] },
    { a: A(5), scene: 'hall', cam: { from: [700, 1000, 1.0], to: [600, 950, 1.3] }, blur: 2, chars: [{ id: 'bel', x: 350, y: 1840, s: 1.25, voice: 'bel', expr: 'disgust', pose: 'idle', move: [A(5), B(5) + .2, 160, 0] }, dima({ x: 1050, expr: 'sad', pose: 'idle', prop: null }), stas({ x: 1300, pose: 'hips' })] },
    { a: B(5) + .15, ins: 'step' },
    { a: A(6), scene: 'hall', cam: { from: [1000, 1000, 1.3], to: [1000, 900, 1.6] }, blur: 4, chars: [{ id: 'mih', x: 1000, y: 1840, s: 1.2, voice: 'mih', expr: 'sad', pose: 'show', prop: 'drawing' }] },
    { a: B(6) + .3, ins: 'title', over: ['counter', B(6) + 1.6] },
    // --- ночь, машина ---
    { a: A(7) - .3, scene: 'car', cam: [1100, 1000, 1.15], chars: [ser({ expr: 'sleepy' }), belCar({ expr: 'sleepy' })] },
    { a: A(8), scene: 'cab', night: 1, cam: { from: [1560, 900, 1.6], to: [1560, 880, 1.9] }, blur: 4, chars: [{ id: 'korn', x: 1560, y: 1800, s: 1.1, voice: 'korn', expr: 'smirk', pose: 'phone', exprAt: [[A(8) + 2.6, 'sly']] }] },
    { a: A(9) - .4, scene: 'road', cam: { from: [1200, 900, 1.15], to: [1200, 820, 1.45] }, blur: 2, chars: [{ id: 'mih', x: 1200, y: 1250, s: 1.0, voice: 'mih', expr: 'happy', pose: 'broom', prop: 'broom' }] },
    { a: A(10), scene: 'car', cam: [600, 1000, 1.4], shake: 10, shakeT: A(10), chars: [ser({ expr: 'scared' }), belCar({ expr: 'shock', pose: 'idle' })] },
    { a: A(11), scene: 'car', cam: [1170, 1000, 1.7], shake: 12, shakeT: A(11), chars: [ser({ expr: 'scared' }), belCar({ expr: 'scared', pose: 'shrug' })] },
    { a: B(11) + .1, ins: 'crash', flash: [B(11) + 1.4, .9] },
    // --- хрущёвка ---
    { a: B(11) + 1.5, scene: 'room', cam: { from: [560, 960, 1.0], to: [560, 1000, 1.1] }, blur: 2, chars: [bed({ expr: 'sleepy' })], flash: [B(11) + 1.5, .6], over: ['hook', B(11) + 1.7] },
    { a: A(12), scene: 'room', cam: [700, 900, 1.35], blur: 3, chars: [bed({ expr: 'scared', exprAt: [[A(12) + 2.4, 'shock']], look: [.4, -.4] })], extra: roach(820, 480, A(12)) },
    { a: A(13), scene: 'bath', cam: { from: [540, 1000, 1.0], to: [540, 880, 1.3] }, chars: [mirror()] },
    { a: A(14), ins: 'vest' },
    { a: A(15) - 1.2, ins: 'call' },
    { a: A(16), scene: 'room', cam: [1400, 900, 1.5], blur: 5, chars: [{ id: 'mihBed', x: 1400, y: 1820, s: 1.15, voice: 'bel', expr: 'angry', pose: 'phone' }] },
    { a: A(17), ins: 'call' },
    // --- мэрия ---
    { a: B(17) + .3, scene: 'cityhall', cam: { from: [1200, 1000, 1.0], to: [1150, 1050, 1.15] }, chars: [guard(), jan({ x: 500, y: 1560, pose: 'broom', prop: 'broom', expr: 'angry', move: [B(17) + .3, A(18) + .4, 450, -60] })] },
    { a: A(18) + .9, scene: 'cityhall', cam: [1000, 1000, 1.55], blur: 5, chars: [guard(), jan()] },
    { a: A(19), scene: 'cityhall', cam: [1420, 850, 1.7], blur: 5, chars: [guard({ exprAt: [[A(19) + 1.8, 'cold']] }), jan()] },
    { a: B(19) + .2, scene: 'cityhall', cam: { from: [1000, 1100, 1.0], to: [900, 1150, 1.1] }, chars: [guard({ expr: 'neutral', pose: 'idle' }), jan({ expr: 'neutral', pose: 'idle' })], extra: carIn(B(19) + .2) },
    { a: A(20) - .5, scene: 'cityhall', cam: { from: [700, 1050, 1.1], to: [760, 1000, 1.3] }, blur: 2, chars: [{ id: 'korn', x: 500, y: 1800, s: 1.1, expr: 'sly', pose: 'show', prop: 'tablet' }, { id: 'belBand', x: 860, y: 1820, s: 1.15, voice: 'mih', expr: 'scared', pose: 'idle' }], extra: t => carSide(600, 1660, 0, 1), behindExtra: 1 },
    { a: A(20), scene: 'cityhall', cam: { from: [1000, 980, 1.5], to: [1000, 960, 1.9] }, blur: 6, chars: [jan({ expr: 'shock', pose: 'idle' })] },
    { a: A(21) - .3, scene: 'cityhall', cam: { from: [760, 1000, 1.35], to: [800, 950, 1.6] }, blur: 4, extra: t => carSide(600, 1660, 0, 1), behindExtra: 1,
      chars: [{ id: 'korn', x: 560, y: 1800, s: 1.1, expr: 'smirk', pose: 'ear', tilt: 8 }, { id: 'belBand', x: 860, y: 1820, s: 1.15, voice: 'mih', expr: 'sad', pose: 'point', exprAt: [[A(21) + 1.6, 'cold']] }] },
    { a: A(22), scene: 'cityhall', cam: { from: [1000, 1000, 1.6], to: [1000, 960, 2.3] }, blur: 7, chars: [jan({ expr: 'scared', pose: 'idle', look: [-.5, 0] })], dark: t => Math.max(0, Math.min(1, (t - B(22) - .4) / .8)) },
    { a: B(22) + 1.3, ins: 'end' },
  ];
  for (let i = 0; i < S.length; i++) S[i].b = i + 1 < S.length ? S[i + 1].a : 1e9;
  return S;
}
