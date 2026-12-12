// Раскадровка серии 1 «Пробуждение». Время — от реплик (A(i) начало, B(i) конец).
function SHOTS(LN) {
  const A = i => LN[i].a, B = i => LN[i].b;
  // гараж 1996
  const grom = (o = {}) => ({ id: 'grom', x: 560, y: 1760, s: 1.25, voice: 'hero', expr: 'cold', pose: 'idle', ...o });
  const sipl = (o = {}) => ({ id: 'sipl', x: 1240, y: 1760, s: 1.25, voice: 'sipl', expr: 'smirk', pose: 'hips', ...o });
  // спальня
  const bed = (o = {}) => ({ id: 'heroBed', x: 560, y: 1720, s: 1.0, voice: 'hero', expr: 'shock', pose: 'desk', ...o });
  const ksuDoor = (o = {}) => ({ id: 'ksu', x: 1790, y: 1470, s: 1.0, voice: 'ksu', expr: 'angry', pose: 'hips', ...o });
  // зеркало
  const mirror = (o = {}) => ({ id: 'hero', x: 540, y: 2050, s: 1.3, voice: 'hero', expr: 'disgust', pose: 'idle', clip: [185, 255, 710, 1010], ...o });
  // класс: ученики за партами (ноги за партой: y = верх парты + 360*s)
  const seat = (id, x, row, o = {}) => { const R = [[1360, .62], [1620, .78], [1960, 1.0]][row]; return { id, x, y: R[0] + 360 * R[1], s: R[1], desk: R[0], pose: 'desk', expr: 'neutral', ...o }; };
  const kids = (o = {}) => [
    seat('st4', 330, 0, { expr: o.e1 || 'smirk' }), seat('st2', 800, 0, { expr: o.e1 || 'happy' }), seat('st1', 1400, 0, { expr: o.e2 || 'smirk' }), seat('ksu', 1870, 0, { voice: 'ksu', expr: o.ksu || 'sad', look: [0, .6] }),
    seat('st3', 520, 1, { expr: o.e2 || 'happy' }), seat('liza', 1100, 1, { voice: 'liza', expr: o.liza || 'smirk' }), seat('st5', 1680, 1, { expr: o.e1 || 'smirk' }),
    seat('st1', 200, 2, { expr: o.e2 || 'happy' }), seat('timur', 840, 2, { voice: 'timur', expr: o.timur || 'sly', pose: o.tpose || 'film', poseAt: o.tposeAt, exprAt: o.texprAt }), seat('st2', 1360, 2, { expr: o.e1 || 'smirk' }), seat('st4', 2000, 2, { expr: o.e2 || 'happy' }),
  ];
  const board = (o = {}) => ({ id: 'hero', x: 1000, y: 2000, s: 1.35, voice: 'hero', expr: 'cold', pose: 'idle', ...o });
  const S = [
    // --- 1996 ---
    { a: 0, scene: 'garage', cam: { from: [900, 1100, 1.0], to: [900, 1050, 1.05] }, blur: 0, chars: [grom(), sipl()] },
    { a: A(0) + .9, scene: 'garage', cam: [1240, 780, 1.7], blur: 5, chars: [grom(), sipl({ exprAt: [[A(0) + 1.8, 'sly']] })] },
    { a: A(1), scene: 'garage', cam: [560, 780, 1.7], blur: 5, chars: [grom({ exprAt: [[A(1) + 2.0, 'angry']] }), sipl()] },
    { a: A(2), scene: 'garage', cam: [1240, 800, 1.6], blur: 5, push: .12, chars: [grom(), sipl({ expr: 'sad', pose: 'point', prop: 'gun', exprAt: [[A(2) + 1.4, 'cold']] })] },
    { a: B(2) + .35, scene: 'garage', cam: [560, 780, 1.9], blur: 5, push: .1, shake: 14, shakeT: B(2) + .35, chars: [grom({ expr: 'shock' })], flash: [B(2) + .45, 1.0] },
    // --- 2026: белый → спальня, хук ---
    { a: B(2) + 1.0, scene: 'bedroom', cam: { from: [560, 960, 1.0], to: [560, 1000, 1.08] }, blur: 2, chars: [bed({ expr: 'sleepy', pose: 'desk' })], flash: [B(2) + 1.0, .5], over: ['hook', B(2) + 1.2] },
    { a: A(3), ins: 'hands' },
    { a: A(4), ins: 'alarm' },
    { a: A(5), scene: 'bedroom', cam: [1790, 800, 1.35], blur: 6, chars: [bed(), ksuDoor()] },
    { a: A(6), scene: 'bedroom', cam: [560, 820, 1.55], blur: 6, chars: [bed({ expr: 'scared' }), ksuDoor()] },
    { a: A(7), scene: 'bedroom', cam: [1790, 760, 1.5], blur: 6, chars: [bed(), ksuDoor({ expr: 'disgust', pose: 'cross', exprAt: [[A(7) + 2.6, 'sad']] })] },
    { a: B(7) + .3, scene: 'bedroom', cam: [1500, 960, 1.0], blur: 0, chars: [bed({ expr: 'sad' })], extra: () => '' },
    { a: A(8), scene: 'bedroom', cam: [560, 840, 1.7], blur: 6, push: .08, chars: [bed({ expr: 'sad', look: [.3, .4] })] },
    { a: B(8) + .3, ins: 'title' },
    // --- ванная ---
    { a: A(9), scene: 'bathroom', cam: { from: [540, 1000, 1.0], to: [540, 900, 1.25] }, chars: [mirror({ exprAt: [[A(9) + 3.2, 'disgust']] })] },
    { a: A(10), ins: 'badge' },
    { a: A(10) + 2.6, scene: 'bathroom', cam: [540, 880, 1.3], chars: [mirror({ expr: 'smirk' })] },
    { a: A(11) - .2, ins: 'sms' },
    { a: A(12), scene: 'bathroom', cam: { from: [540, 880, 1.3], to: [540, 860, 1.7] }, chars: [mirror({ expr: 'angry' })] },
    // --- школа ---
    { a: B(12) + .5, scene: 'school', cam: { from: [800, 1000, 1.0], to: [800, 1050, 1.12] } },
    { a: A(13), scene: 'corridor', cam: { from: [950, 1000, 1.0], to: [930, 960, 1.15] }, blur: 3, chars: [
      { id: 'st3', x: 520, y: 1800, s: 1.1, expr: 'happy', pose: 'hips' }, { id: 'timur', x: 900, y: 1860, s: 1.2, voice: 'timur', expr: 'sly', pose: 'film' }, { id: 'liza', x: 1300, y: 1820, s: 1.1, voice: 'liza', expr: 'smirk', pose: 'cross' }] },
    { a: A(14), scene: 'corridor', cam: [1300, 860, 1.6], blur: 6, chars: [{ id: 'timur', x: 900, y: 1860, s: 1.2, expr: 'happy', pose: 'film' }, { id: 'liza', x: 1300, y: 1820, s: 1.1, voice: 'liza', expr: 'happy', pose: 'cross' }] },
    // --- класс ---
    { a: B(14) + .3, scene: 'classBoard', board: 'graffiti', cam: { from: [1000, 760, 1.0], to: [1000, 760, 1.15] }, noFg: 1 },
    { a: A(15) + 1.6, scene: 'classBoard', board: 'graffiti', cam: [1000, 1000, 1.45], blur: 6, chars: [board({ expr: 'cold' })] },
    { a: A(16), scene: 'classDesks', cam: { from: [1100, 1300, 1.0], to: [900, 1400, 1.35] }, blur: 0, chars: kids() },
    { a: A(17), scene: 'classBoard', board: 'graffiti', cam: [1000, 1020, 1.6], blur: 7, chars: [board({ expr: 'cold' })] },
    { a: A(18), scene: 'classDesks', cam: [840, 1460, 1.9], blur: 6, chars: kids({ timur: 'smirk' }) },
    { a: A(19), scene: 'classBoard', board: 'graffiti', cam: { from: [1000, 1000, 1.6], to: [1000, 980, 2.1] }, blur: 8, chars: [board({ expr: 'angry' })] },
    { a: B(19) + .2, scene: 'classDesks', cam: [840, 1500, 1.7], blur: 6, chars: kids({ timur: 'scared', tpose: 'film', tposeAt: [[B(19) + .9, 'desk']], e1: 'shock', e2: 'shock' }),
      extra: t => t > B(19) + .9 ? `<g transform="translate(860,1975)">${'<rect x="-50" y="-14" width="100" height="24" rx="6" fill="#22222a" stroke="#2a1c14" stroke-width="5"/>'}</g>` : '' },
    { a: A(20), scene: 'classDesks', cam: [840, 1480, 1.9], blur: 6, chars: kids({ timur: 'scared', tpose: 'shrug', e1: 'shock', e2: 'shock' }) },
    { a: A(21), scene: 'classBoard', board: 'theme', cam: { from: [1100, 900, 1.05], to: [1150, 950, 1.2] }, blur: 2, chars: [board({ x: 1450, expr: 'cold', pose: 'point', flip: 1, exprAt: [[A(21) + 4.0, 'smirk']] })] },
    { a: A(22) - .5, scene: 'classDesks', cam: { from: [1500, 1200, 1.3], to: [1870, 1090, 2.6], d0: .3, d: 1.2 }, blur: 4, chars: kids({ ksu: 'shock', e1: 'shock', e2: 'shock', timur: 'sad', tpose: 'desk' }) },
    { a: B(22) + .6, ins: 'chat' },
    // --- кабинет Сиплого ---
    { a: A(23) - .4, scene: 'office', cam: { from: [800, 1000, 1.0], to: [800, 880, 1.35] }, blur: 3, chars: [{ id: 'siplOld', x: 800, y: 1980, s: 1.3, voice: 'sipl', expr: 'cold', pose: 'hold', exprAt: [[A(23) + 3.0, 'sly']] }] },
    { a: B(23) + 1.2, ins: 'end' },
  ];
  for (let i = 0; i < S.length; i++) S[i].b = i + 1 < S.length ? S[i + 1].a : 1e9;
  return S;
}
