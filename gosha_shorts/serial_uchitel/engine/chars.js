// Персонажи сериала «Последний звонок»: плоский 2D, толстый контур. Локальные координаты: ноги в (0,0), рост ~1000, y вверх отрицательный.
// st = {expr, mouth 0..1, blink 0..1, look:[dx,dy], pose, flip}
const OL = '#2a1c14', SW = 7;
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${OL}" stroke-width="${SW}" ${extra}/>`;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const CH = {
  hero:  { skin: '#efc39b', hair: 'bald', hairC: '#6b5a4a', eyes: '#5b7d8f', glasses: 1, outfit: 'sweater', top: '#8a5a3c', top2: '#c99a5a', legs: '#5d6470', shoes: '#3a2c24', belly: 1, stubble: 0, age: 1 },
  heroBed: { skin: '#efc39b', hair: 'bald', hairC: '#6b5a4a', eyes: '#5b7d8f', glasses: 0, outfit: 'vest', top: '#ecebe4', legs: '#5d6470', shoes: '#3a2c24', belly: 1, stubble: 1, age: 1 },
  grom:  { skin: '#e9b98f', hair: 'buzz', hairC: '#2d2620', eyes: '#3b2a1e', outfit: 'leather', top: '#2b2522', top2: '#1b1715', legs: '#24252b', shoes: '#151515', chain: 1, scar: 1, jaw: 1 },
  ksu:   { skin: '#f3cdb0', hair: 'long', hairC: '#3a2a24', eyes: '#6a8f5e', outfit: 'hoodie', top: '#7fb6ad', top2: '#5e958d', legs: '#3f5578', shoes: '#efefef', phones: 1, girl: 1, teen: 1 },
  timur: { skin: '#e8b892', hair: 'quiff', hairC: '#1f1915', eyes: '#3f2a1d', outfit: 'bomber', top: '#b8322e', top2: '#e8e1d6', legs: '#2a2d36', shoes: '#f4f4f4', teen: 1 },
  liza:  { skin: '#f5d2b5', hair: 'pony', hairC: '#c58a45', eyes: '#4f7fb0', outfit: 'cardigan', top: '#e7b93e', top2: '#f6efe0', legs: '#7b6a9e', shoes: '#c94d5a', girl: 1, teen: 1, freck: 1 },
  sipl:  { skin: '#e4b48c', hair: 'cap', hairC: '#3b302a', eyes: '#3a2b20', outfit: 'track', top: '#2e3f6e', top2: '#eeeeee', legs: '#2e3f6e', shoes: '#ededed', mous: 1 },
  siplOld: { skin: '#dcab84', hair: 'grey', hairC: '#b8b4ad', eyes: '#3a2b20', outfit: 'suit', top: '#2c2f38', top2: '#f2f2f2', legs: '#2c2f38', shoes: '#111', mous: 1, mousC: '#b8b4ad', belly: 1, age: 1, tie: '#7a1f24' },
  st1:   { skin: '#f1c8a4', hair: 'short', hairC: '#7a5230', eyes: '#3d5f7f', outfit: 'hoodie', top: '#5a6f9e', top2: '#47598a', legs: '#333', shoes: '#ddd', teen: 1 },
  st2:   { skin: '#e7b28a', hair: 'bob', hairC: '#1e1a18', eyes: '#3f2a1d', outfit: 'cardigan', top: '#9a6fb0', top2: '#f4ecf6', legs: '#333', shoes: '#ddd', girl: 1, teen: 1 },
  st3:   { skin: '#f3d0b4', hair: 'messy', hairC: '#d9a95e', eyes: '#4b7a52', outfit: 'hoodie', top: '#6d8f4b', top2: '#5a7a3c', legs: '#333', shoes: '#ddd', teen: 1 },
  st4:   { skin: '#d9a47c', hair: 'short', hairC: '#2b1f19', eyes: '#3f2a1d', outfit: 'bomber', top: '#3d3d46', top2: '#ccc', legs: '#333', shoes: '#ddd', teen: 1 },
  st5:   { skin: '#f5d6bd', hair: 'long', hairC: '#a0522d', eyes: '#56708f', outfit: 'hoodie', top: '#d97c8a', top2: '#c4687a', legs: '#333', shoes: '#ddd', girl: 1, teen: 1 },
};

// --- лицо ---
const BROW = { // [наклон внутр. конца (+ вниз), подъём]
  neutral: [0, 0], angry: [16, -4], smirk: [-6, 4], shock: [-8, 16], sad: [-14, 6], disgust: [10, -2], sleepy: [-2, -6], cold: [10, -2], scared: [-12, 14], happy: [-4, 8], sly: [6, 0],
};
function eyes(c, st) {
  const ex = c.teen ? 54 : 56, ey = -838, rx = c.girl ? 36 : 34, ry = c.girl ? 42 : 39;
  const [lx, ly] = st.look || [0, 0];
  const lid = { sleepy: .55, cold: .38, angry: .3, disgust: .35, sly: .4, sad: .25, smirk: .25 }[st.expr] || 0;
  const shock = st.expr === 'shock' || st.expr === 'scared';
  const bl = Math.max(lid, st.blink || 0);
  let s = '';
  for (const sx of [-1, 1]) {
    const cx = sx * ex, cid = `cl${(Math.random() * 1e9) | 0}`;
    s += `<clipPath id="${cid}"><ellipse cx="${cx}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath>`;
    s += `<ellipse cx="${cx}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#fff"/>`;
    const ir = shock ? 14 : 21;
    s += `<g clip-path="url(#${cid})"><circle cx="${cx + lx * 12}" cy="${ey + 4 + ly * 10}" r="${ir}" fill="${c.eyes}" stroke="${OL}" stroke-width="3"/><circle cx="${cx + lx * 12}" cy="${ey + 4 + ly * 10}" r="${ir * .5}" fill="#17110d"/><circle cx="${cx + lx * 12 + 7}" cy="${ey - 4 + ly * 10}" r="5" fill="#fff"/>`;
    if (bl > 0.02) { // веко сверху (у злого — наклон к носу)
      const tilt = (st.expr === 'angry' || st.expr === 'cold' || st.expr === 'disgust') ? 14 * -sx : (st.expr === 'sad' ? -12 * -sx : 0);
      const h = bl * ry * 2.05;
      s += `<path d="M${cx - rx - 4},${ey - ry - 4} L${cx + rx + 4},${ey - ry - 4} L${cx + rx + 4},${ey - ry + h - tilt} L${cx - rx - 4},${ey - ry + h + tilt} Z" fill="${c.skin}"/>`;
      s += `<path d="M${cx - rx},${ey - ry + h + tilt * .95} L${cx + rx},${ey - ry + h - tilt * .95}" stroke="${OL}" stroke-width="5" fill="none"/>`;
    }
    s += `</g><ellipse cx="${cx}" cy="${ey}" rx="${rx}" ry="${ry}" fill="none" stroke="${OL}" stroke-width="5"/>`;
    if (c.girl) s += `<path d="M${cx + sx * (rx - 4)},${ey - ry + 10} l${sx * 12},-10 M${cx + sx * (rx - 12)},${ey - ry + 2} l${sx * 9},-12" stroke="${OL}" stroke-width="4"/>`;
    if (c.age) s += `<path d="M${cx - 18},${ey + ry + 10} q18,8 36,0" stroke="#b9876a" stroke-width="3" fill="none"/>`;
    // бровь
    const [tl, up] = BROW[st.expr] || [0, 0];
    const by = ey - ry - 18 - up, inner = cx - sx * 30, outer = cx + sx * 34;
    s += `<path d="M${inner},${by + tl} Q${cx},${by - 8} ${outer},${by - tl * .3 + 2}" stroke="${c.hair === 'grey' ? '#8f8a84' : (c.hair === 'bald' ? '#5b4a3c' : c.hairC)}" stroke-width="${c.girl ? 7 : 11}" stroke-linecap="round" fill="none"/>`;
  }
  return s;
}
function mouth(c, st) {
  const y = -735, o = Math.max(0, Math.min(1, st.mouth || 0));
  const e = st.expr;
  if (o < 0.08) {
    if (e === 'smirk' || e === 'sly') return `<path d="M-28,${y + 4} Q2,${y + 8} 30,${y - 10}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (e === 'happy') return `<path d="M-30,${y - 4} Q0,${y + 22} 30,${y - 4}" stroke="${OL}" stroke-width="6" fill="#a8423f" stroke-linecap="round"/>`;
    if (e === 'sad' || e === 'disgust' || e === 'angry') return `<path d="M-24,${y + 8} Q0,${y - 6} 24,${y + 8}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    if (e === 'shock' || e === 'scared') return E(0, y + 4, 12, 15, '#6e2b2b', 'stroke-width="5"');
    return `<path d="M-20,${y + 2} Q0,${y + 5} 20,${y + 2}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  const w = 22 + 10 * o + (e === 'angry' ? 8 : 0), h = 6 + 26 * o, sk = (e === 'smirk' || e === 'sly') ? 6 : 0;
  return `<path d="M${-w},${y - sk} Q0,${y - 6} ${w},${y + sk} Q${w * .8},${y + h} 0,${y + h + 2} Q${-w * .8},${y + h} ${-w},${y - sk} Z" fill="#7a2c2c" stroke="${OL}" stroke-width="5"/>` +
    (h > 14 ? `<path d="M${-w * .55},${y + h * .85} Q0,${y + h * .4} ${w * .55},${y + h * .85}" fill="#e07a7a"/>` : '') +
    `<path d="M${-w * .7},${y - 2} L${w * .7},${y - 2} L${w * .6},${y + 5} L${-w * .6},${y + 5}Z" fill="#fff"/>`;
}
function hairBack(c) {
  const h = c.hairC;
  if (c.hair === 'long') return P('M-170,-860 Q-190,-640 -150,-560 L150,-560 Q190,-640 170,-860 Q150,-1010 0,-1010 Q-150,-1010 -170,-860Z', h);
  if (c.hair === 'pony') return P('M120,-930 Q250,-900 230,-760 Q215,-680 170,-640 Q190,-760 120,-860Z', h);
  return '';
}
function hairFront(c) {
  const h = c.hairC;
  switch (c.hair) {
    case 'bald': return P('M-160,-860 Q-170,-920 -140,-950 L-128,-880 Z', h) + P('M160,-860 Q170,-920 140,-950 L128,-880 Z', h) + `<path d="M-60,-1000 q20,-14 40,-2 M10,-1004 q22,-12 44,2" stroke="${h}" stroke-width="5" fill="none"/>`;
    case 'buzz': return `<path d="M-150,-905 Q-150,-1010 0,-1012 Q150,-1010 150,-905 Q120,-960 0,-962 Q-120,-960 -150,-905Z" fill="${h}" stroke="${OL}" stroke-width="${SW}"/>`;
    case 'long': return P('M-158,-880 Q-150,-1000 0,-1006 Q150,-1000 158,-880 Q100,-930 40,-918 Q0,-960 -60,-915 Q-110,-930 -158,-880Z', h);
    case 'pony': return P('M-155,-885 Q-140,-1005 0,-1008 Q140,-1005 155,-885 Q110,-945 0,-935 Q-90,-950 -155,-885Z', h) + E(150, -955, 26, 20, '#d9534f');
    case 'quiff': return P('M-150,-890 Q-160,-990 -60,-1030 Q20,-1075 120,-1040 Q175,-1000 150,-890 Q140,-950 80,-955 Q0,-965 -80,-950 Q-130,-940 -150,-890Z', h) + `<path d="M-40,-1035 q60,-30 140,-8" stroke="#3a302a" stroke-width="5" fill="none"/>`;
    case 'cap': return P('M-158,-890 Q-160,-1020 0,-1025 Q160,-1020 158,-890Z', '#1f2a4a') + P('M-60,-900 Q60,-905 240,-880 Q235,-860 150,-860 L-60,-875Z', '#1f2a4a') + `<path d="M-120,-990 L110,-990" stroke="#eee" stroke-width="8"/>`;
    case 'grey': return P('M-160,-860 Q-170,-990 -40,-1010 Q90,-1020 150,-960 Q170,-920 160,-860 Q140,-930 60,-940 Q-80,-950 -160,-860Z', h);
    case 'short': return P('M-155,-885 Q-150,-1005 0,-1010 Q150,-1005 155,-885 Q120,-940 40,-945 L20,-925 L0,-948 Q-110,-950 -155,-885Z', h);
    case 'bob': return P('M-175,-700 Q-185,-1005 0,-1010 Q185,-1005 175,-700 L130,-700 Q140,-880 100,-930 Q0,-910 -100,-930 Q-140,-880 -130,-700Z', h);
    case 'messy': return P('M-160,-880 Q-175,-990 -90,-1020 L-60,-1050 L-30,-1018 Q40,-1060 60,-1022 Q150,-1020 160,-880 Q120,-940 60,-930 L40,-905 L20,-935 Q-100,-950 -160,-880Z', h);
  }
  return '';
}
function head(c, st) {
  let s = '';
  s += P('M-40,-700 L-40,-650 L40,-650 L40,-700Z', c.skin); // шея
  if (c.jaw) s += P('M-165,-860 Q-170,-720 -90,-690 Q0,-662 90,-690 Q170,-720 165,-860 Q160,-1012 0,-1015 Q-160,-1012 -165,-860Z', c.skin);
  else s += E(0, -850, 162, 168, c.skin);
  s += E(-160, -840, 22, 32, c.skin) + E(160, -840, 22, 32, c.skin); // уши
  s += `<ellipse cx="0" cy="-850" rx="150" ry="156" fill="${c.skin}"/>`;
  if (c.stubble) { const r = rng(77); let d = ''; for (let i = 0; i < 170; i++) { const a = Math.PI * (0.08 + 0.84 * r()), rr = 90 + 62 * r(); const x = Math.cos(a) * rr * 0.98, y = -850 + Math.sin(a) * rr * 0.98; if (y > -790) d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`; } s += `<g fill="#6b5546" opacity=".7">${d}</g>`; }
  if (c.freck) s += `<g fill="#c98a62">${[[-80, -775], [-95, -785], [-70, -790], [80, -775], [95, -786], [70, -790]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`;
  s += `<g fill="#f2a08a" opacity="${c.girl ? .55 : .3}"><ellipse cx="-95" cy="-770" rx="26" ry="14"/><ellipse cx="95" cy="-770" rx="26" ry="14"/></g>`;
  s += eyes(c, st);
  s += `<path d="M-6,-800 Q-14,-770 2,-765 Q14,-765 12,-778" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/>`; // нос
  if (c.mous) s += P('M-46,-752 Q-20,-768 0,-758 Q20,-768 46,-752 Q40,-740 24,-744 Q0,-750 -24,-744 Q-40,-740 -46,-752Z', c.mousC || '#3b2a20');
  s += mouth(c, st);
  if (c.scar) s += `<path d="M95,-900 L120,-830 M100,-878 l18,-6 M106,-858 l18,-6" stroke="#a5523e" stroke-width="5"/>`;
  s += hairFront(c);
  if (c.glasses) s += `<g fill="rgba(200,225,240,.18)" stroke="#2a1c14" stroke-width="7"><circle cx="-56" cy="-836" r="52"/><circle cx="56" cy="-836" r="52"/></g><path d="M-4,-840 Q0,-850 4,-840 M-108,-842 L-150,-850 M108,-842 L150,-850" stroke="#2a1c14" stroke-width="7" fill="none"/>`;
  if (c.phones) s += `<path d="M-120,-660 Q0,-610 120,-660" stroke="#222" stroke-width="16" fill="none"/>` + E(-120, -660, 26, 30, '#333') + E(120, -660, 26, 30, '#333');
  return s;
}
// --- тело ---
const POSES = { // [локоть, кисть] для левой(-) и правой(+) руки, в координатах тела
  idle: [[-150, -470], [-145, -330], [150, -470], [145, -330]],
  cross: [[-150, -480], [40, -470], [150, -480], [-40, -500]],
  point: [[-150, -470], [-145, -330], [230, -600], [330, -640]],
  phone: [[-150, -470], [-145, -330], [170, -470], [70, -560]],
  film: [[-150, -470], [-145, -330], [170, -560], [110, -720]],
  shrug: [[-210, -500], [-250, -600], [210, -500], [250, -600]],
  hips: [[-210, -500], [-120, -420], [210, -500], [120, -420]],
  hold: [[-160, -480], [-60, -520], [160, -480], [60, -520]],
  desk: [[-160, -470], [-110, -400], [160, -470], [110, -400]],
  fist: [[-150, -470], [-145, -330], [180, -480], [110, -560]],
};
function arm(c, sx, el, ha, sleeve) {
  const sh = [sx * 105, -630];
  return `<path d="M${sh[0]},${sh[1]} L${el[0]},${el[1]} L${ha[0]},${ha[1]}" stroke="${OL}" stroke-width="66" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M${sh[0]},${sh[1]} L${el[0]},${el[1]} L${ha[0]},${ha[1]}" stroke="${sleeve}" stroke-width="52" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
    E(ha[0], ha[1], 30, 32, c.skin) + `<path d="M${ha[0] - 10},${ha[1] - 18} q-14,8 -6,22" stroke="${OL}" stroke-width="4" fill="none"/>`;
}
function torso(c) {
  const w = c.belly ? 150 : 128, bw = c.belly ? 170 : 125, t = c.top, t2 = c.top2;
  const body = `M-112,-650 Q-130,-640 -${w},-560 Q-${bw},-430 -128,-320 L128,-320 Q${bw},-430 ${w},-560 Q130,-640 112,-650 Z`;
  let s = P(body, t);
  switch (c.outfit) {
    case 'sweater': {
      s += `<clipPath id="sw${c.top}"><path d="${body}"/></clipPath><g clip-path="url(#sw${c.top})" fill="${t2}" opacity=".85">`;
      for (let r = 0; r < 4; r++) for (let k = -3; k <= 3; k++) { const x = k * 70 + (r % 2) * 35, y = -580 + r * 70; s += `<path d="M${x},${y - 22} L${x + 18},${y} L${x},${y + 22} L${x - 18},${y}Z"/>`; }
      s += `</g>` + P('M-60,-652 L0,-590 L60,-652Z', '#f0efe8') + P(body, 'none') + `<path d="M-128,-335 L128,-335" stroke="${OL}" stroke-width="5"/>`; break; }
    case 'vest': s += P('M-70,-652 Q0,-560 70,-652', 'none') + `<path d="M-60,-470 q20,10 40,0 M30,-420 q15,8 30,0" stroke="#c9b48c" stroke-width="6" fill="none" opacity=".8"/>`; break;
    case 'leather': s += P('M-50,-652 L0,-560 L50,-652Z', '#d9d4cc') + P('M-112,-650 L-40,-560 L-30,-320 L-128,-320 Q-170,-430 -128,-560Z', t2) + P('M112,-650 L40,-560 L30,-320 L128,-320 Q170,-430 128,-560Z', t2) + (c.chain ? `<path d="M-42,-640 Q0,-560 42,-640" stroke="#e6b923" stroke-width="10" fill="none" stroke-dasharray="10 5"/>` : ''); break;
    case 'hoodie': s += P('M-90,-655 Q0,-590 90,-655 Q60,-620 0,-610 Q-60,-620 -90,-655Z', t2) + `<path d="M-20,-610 L-24,-540 M20,-610 L24,-540" stroke="#fff" stroke-width="6"/>` + P('M-80,-420 L80,-420 L95,-340 L-95,-340Z', t2); break;
    case 'bomber': s += P('M-60,-655 L0,-600 L60,-655Z', t2) + `<path d="M0,-600 L0,-320" stroke="${OL}" stroke-width="5"/><path d="M-128,-345 L128,-345" stroke="${t2}" stroke-width="18"/><path d="M-70,-560 l30,0" stroke="${t2}" stroke-width="8"/>`; break;
    case 'cardigan': s += P('M-50,-652 L0,-580 L50,-652Z', t2) + P('M-25,-600 L25,-600 L25,-320 L-25,-320Z', t2) + `<g fill="#8a6a2a"><circle cx="38" cy="-540" r="7"/><circle cx="38" cy="-470" r="7"/><circle cx="38" cy="-400" r="7"/></g>`; break;
    case 'track': s += `<path d="M0,-650 L0,-320" stroke="${OL}" stroke-width="5"/><path d="M-100,-600 L-120,-330 M-85,-600 L-105,-330 M100,-600 L120,-330 M85,-600 L105,-330" stroke="${t2}" stroke-width="7"/>`; break;
    case 'suit': s += P('M-60,-652 L0,-560 L60,-652Z', t2) + P('M-10,-630 L10,-630 L16,-520 L0,-500 L-16,-520Z', c.tie) + P('M-112,-650 L-20,-500 L-60,-320 L-128,-320 Q-170,-430 -128,-560Z', '#353946') + P('M112,-650 L20,-500 L60,-320 L128,-320 Q170,-430 128,-560Z', '#353946'); break;
  }
  return s;
}
function legs(c) {
  return P('M-120,-330 L-110,-20 L-20,-20 L-10,-250 L10,-250 L20,-20 L110,-20 L120,-330Z', c.legs) +
    P('M-115,-30 Q-120,8 -60,8 L-10,8 Q-5,-25 -20,-30Z', c.shoes) + P('M115,-30 Q120,8 60,8 L10,8 Q5,-25 20,-30Z', c.shoes);
}
function prop(name, x, y) {
  if (name === 'phone') return `<g transform="translate(${x},${y}) rotate(-8)">${P('M-34,-62 L34,-62 Q42,-62 42,-54 L42,54 Q42,62 34,62 L-34,62 Q-42,62 -42,54 L-42,-54 Q-42,-62 -34,-62Z', '#1d1d24')}<rect x="-32" y="-52" width="64" height="100" rx="6" fill="#4b6fb4"/><circle cx="18" cy="-40" r="8" fill="#e44" /></g>`;
  if (name === 'phoneBack') return `<g transform="translate(${x},${y})">${P('M-40,-70 L40,-70 Q48,-70 48,-62 L48,62 Q48,70 40,70 L-40,70 Q-48,70 -48,62 L-48,-62 Q-48,-70 -40,-70Z', '#22222a')}<circle cx="-22" cy="-46" r="12" fill="#111" stroke="#555" stroke-width="4"/><circle cx="8" cy="-46" r="8" fill="#e33"/></g>`;
  if (name === 'gun') return `<g transform="translate(${x},${y})">${P('M-10,-10 L110,-10 L110,14 L30,14 L24,50 L-4,50 L0,14 L-10,14Z', '#2a2a2e')}</g>`;
  return '';
}
function charSVG(id, st = {}) {
  const c = CH[id], pose = POSES[st.pose || 'idle'] || POSES.idle;
  const sleeve = c.outfit === 'vest' ? c.skin : c.top;
  const [l1, l2, r1, r2] = pose;
  let s = `<g transform="translate(0,${st.nod || 0}) rotate(${st.tilt || 0},0,-700)">${hairBack(c)}</g>`;
  if (!st.noLegs) s += legs(c);
  const behind = st.pose === 'cross' ? '' : arm(c, -1, l1, l2, sleeve);
  s += behind + torso(c);
  if (st.pose === 'cross') s += arm(c, 1, r1, r2, sleeve) + arm(c, -1, l1, l2, sleeve);
  else s += arm(c, 1, r1, r2, sleeve);
  if (st.pose === 'phone') s += prop('phone', r2[0] + 6, r2[1] - 40);
  if (st.pose === 'film') s += prop('phoneBack', r2[0], r2[1] - 70);
  if (st.prop === 'gun') s += prop('gun', r2[0], r2[1] - 20);
  s += `<g transform="translate(0,${st.nod || 0}) rotate(${st.tilt || 0},0,-700)">${head(c, st)}</g>`;
  return `<g transform="scale(${st.flip ? -1 : 1},1)">${s}</g>`;
}
if (typeof module !== 'undefined') module.exports = { charSVG, CH, POSES };
