// Фоны сцен (SVG). Каждая сцена: {w, h, bg(), fg?()} в мировых координатах; персонажи ставятся поверх bg и под fg.
const O = '#2a1c14';
const R = (x, y, w, h, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${O}" stroke-width="6" ${ex}/>`;
const Rn = (x, y, w, h, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
const T = (x, y, s, size, f = '#222', ex = '') => `<text x="${x}" y="${y}" ${ex.includes('font-family') ? '' : 'font-family="Russo, sans-serif"'} font-size="${size}" fill="${f}" text-anchor="middle" ${ex}>${s}</text>`;
const Pth = (d, f, ex = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="6" stroke-linejoin="round" ${ex}/>`;
function srand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function wallpaper(w, h, base, dot, seed = 3) {
  let s = Rn(0, 0, w, h, base); const r = srand(seed);
  for (let y = 40; y < h; y += 110) for (let x = (y / 110 % 2) * 60; x < w; x += 120) s += `<path d="M${x},${y - 14} q10,14 0,28 q-10,-14 0,-28" fill="${dot}"/><circle cx="${x}" cy="${y + 34}" r="5" fill="${dot}"/>`;
  return s;
}
function windowW(x, y, w, h, sky = '#bcd3e6', snow = true) {
  let s = R(x - 18, y - 18, w + 36, h + 36, '#e9e4da') + Rn(x, y, w, h, sky);
  // дома напротив
  s += Rn(x + 20, y + h * .35, w * .45, h * .65, '#8d97a8') + Rn(x + w * .55, y + h * .2, w * .4, h * .8, '#9fa8b6');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += Rn(x + 36 + j * 50, y + h * .42 + i * 70, 26, 34, '#cfd8e3') + Rn(x + w * .6 + j * 45, y + h * .28 + i * 70, 24, 32, '#d9e0ea');
  if (snow) { const r = srand(9); for (let i = 0; i < 40; i++) s += `<circle cx="${x + r() * w}" cy="${y + r() * h}" r="${2 + r() * 4}" fill="#fff" opacity=".9"/>`; }
  s += `<path d="M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * .38} L${x + w},${y + h * .38}" stroke="#e9e4da" stroke-width="22"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${O}" stroke-width="6"/>` + R(x - 40, y + h + 18, w + 80, 34, '#f1ede6');
  return s;
}
function carpet(x, y, w, h) {
  let s = R(x, y, w, h, '#9b2f2f') + R(x + 30, y + 30, w - 60, h - 60, '#c4473b', 'stroke-width="4"');
  const cx = x + w / 2, cy = y + h / 2;
  s += `<path d="M${cx},${cy - h * .36} L${cx + w * .3},${cy} L${cx},${cy + h * .36} L${cx - w * .3},${cy}Z" fill="#2f4b7a" stroke="#e8c76a" stroke-width="10"/>`;
  s += `<path d="M${cx},${cy - h * .2} L${cx + w * .16},${cy} L${cx},${cy + h * .2} L${cx - w * .16},${cy}Z" fill="#e8c76a"/>`;
  for (let i = 0; i < 4; i++) { const ax = i % 2 ? x + w - 90 : x + 90, ay = i < 2 ? y + 90 : y + h - 90; s += `<path d="M${ax},${ay - 40} L${ax + 40},${ay} L${ax},${ay + 40} L${ax - 40},${ay}Z" fill="#2f4b7a" stroke="#e8c76a" stroke-width="6"/>`; }
  for (let i = 0; i < w; i += 30) s += `<path d="M${x + i + 15},${y + h} l0,22 M${x + i + 15},${y} l0,-22" stroke="#e8c76a" stroke-width="5"/>`;
  return s;
}

const SC = {};
// 1996, ночь, гаражный бокс
SC.garage = {
  w: 1800, h: 1920, bg() {
    let s = Rn(0, 0, 1800, 1920, '#2b3040');
    const r = srand(5);
    for (let y = 0; y < 1350; y += 60) for (let x = -(y / 60 % 2) * 60; x < 1800; x += 120) s += `<rect x="${x + 4}" y="${y + 4}" width="112" height="52" fill="${['#383d50', '#343a4b', '#3c4256'][(r() * 3) | 0]}" stroke="#262a38" stroke-width="4"/>`;
    s += Rn(0, 1350, 1800, 570, '#3a3a40') + `<ellipse cx="900" cy="1560" rx="700" ry="120" fill="#55534e" opacity=".55"/>`;
    s += `<ellipse cx="620" cy="1650" rx="120" ry="26" fill="#1d1d22" opacity=".6"/><ellipse cx="1300" cy="1520" rx="80" ry="18" fill="#1d1d22" opacity=".6"/>`;
    s += T(900, 300, 'АВТОСЕРВИС', 120, '#c9b46b', 'opacity=".75" letter-spacing="8"');
    s += R(1450, 520, 190, 250, '#e8e2cf') + T(1545, 600, '1996', 56, '#b33') + `<g fill="#777">${Array.from({ length: 20 }, (_, i) => `<rect x="${1470 + (i % 5) * 34}" y="${625 + ((i / 5) | 0) * 32}" width="24" height="20"/>`).join('')}</g>`;
    // старая машина
    s += Pth('M120,1500 L160,1330 Q180,1260 260,1250 L560,1240 Q640,1240 700,1320 L800,1360 Q860,1380 860,1450 L860,1520 L120,1520Z', '#6a1f2a');
    s += Pth('M260,1270 L540,1265 Q600,1268 650,1330 L230,1335Z', '#9fb6c9');
    s += `<circle cx="280" cy="1530" r="70" fill="#151515" stroke="${O}" stroke-width="6"/><circle cx="280" cy="1530" r="30" fill="#999"/><circle cx="720" cy="1530" r="70" fill="#151515" stroke="${O}" stroke-width="6"/><circle cx="720" cy="1530" r="30" fill="#999"/>`;
    s += R(840, 1420, 26, 40, '#f4e9a1');
    // бочки и покрышки
    s += R(1500, 1260, 150, 260, '#3f6e4a') + `<path d="M1500,1340 L1650,1340 M1500,1440 L1650,1440" stroke="${O}" stroke-width="6"/>`;
    for (let i = 0; i < 3; i++) s += `<ellipse cx="1300" cy="${1500 - i * 55}" rx="110" ry="34" fill="#1b1b1e" stroke="${O}" stroke-width="6"/><ellipse cx="1300" cy="${1500 - i * 55}" rx="50" ry="14" fill="#333"/>`;
    // лампа
    s += `<path d="M900,0 L900,330" stroke="#111" stroke-width="6"/>` + Pth('M840,330 L960,330 L1000,390 L800,390Z', '#3a4a3a');
    s += `<path d="M800,390 L1000,390 L1500,1700 L300,1700Z" fill="#ffe7a0" opacity=".16"/><circle cx="900" cy="395" r="22" fill="#fff6c8"/>`;
    return s;
  }
};
// 2026, спальня Тихонова (кровать слева, дверь справа)
SC.bedroom = {
  w: 2000, h: 1920, bg() {
    let s = wallpaper(2000, 1500, '#d9cdb3', '#c5b796');
    s += Rn(0, 1460, 2000, 460, '#8a6a4c') + `<g stroke="#7a5c40" stroke-width="5">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 180},1460 L${i * 180 - 120},1920"/>`).join('')}</g>` + Rn(0, 1440, 2000, 30, '#6e5038');
    s += carpet(120, 330, 900, 640);
    s += windowW(1150, 260, 380, 620);
    // тумбочка, телефон
    s += R(1060, 1180, 210, 300, '#a07a52') + R(1080, 1250, 170, 90, '#b58c62') + `<circle cx="1165" cy="1295" r="9" fill="#5a4030"/>`;
    s += `<g transform="translate(1165,1170) rotate(-6)">${R(-40, -16, 80, 20, '#1d1d24')}</g>`;
    // дверь
    s += R(1620, 380, 330, 1080, '#e9e4da') + R(1650, 410, 270, 1050, '#4a3a33');
    s += R(1660, 420, 250, 1040, '#9c7350') + R(1700, 480, 170, 380, '#a77d58', 'stroke-width="4"') + R(1700, 920, 170, 450, '#a77d58', 'stroke-width="4"') + `<circle cx="1880" cy="940" r="16" fill="#d8b45a" stroke="${O}" stroke-width="5"/>`;
    // кровать: изголовье
    s += R(80, 980, 980, 260, '#7b5338') + R(110, 1010, 920, 200, '#8f6342', 'stroke-width="4"');
    s += `<path d="M150,1160 Q300,1080 460,1150 Q470,1210 300,1220 Q150,1220 150,1160Z" fill="#f1eee6" stroke="${O}" stroke-width="6"/>`;
    return s;
  },
  fg(open = 0) { // одеяло на кровати (поверх героя)
    let s = Pth('M60,1250 Q560,1160 1080,1250 L1100,1560 Q560,1640 40,1560Z', '#34507a');
    let g = '';
    for (let x = 80; x < 1100; x += 80) g += `<path d="M${x},1200 L${x - 20},1620" stroke="#a54848" stroke-width="10"/>`;
    for (let y = 1260; y < 1620; y += 80) g += `<path d="M40,${y} L1100,${y - 10}" stroke="#a54848" stroke-width="10"/>`;
    s += `<clipPath id="blk"><path d="M60,1250 Q560,1160 1080,1250 L1100,1560 Q560,1640 40,1560Z"/></clipPath><g clip-path="url(#blk)" opacity=".85">${g}</g>`;
    s += `<path d="M60,1250 Q560,1160 1080,1250 L1100,1560 Q560,1640 40,1560Z" fill="none" stroke="${O}" stroke-width="7"/>`;
    return s;
  }
};
// ванная: зеркало
SC.bathroom = {
  w: 1080, h: 1920, bg() {
    let s = Rn(0, 0, 1080, 1920, '#cfe0e6');
    for (let y = 0; y < 1920; y += 90) for (let x = 0; x < 1080; x += 90) s += `<rect x="${x + 3}" y="${y + 3}" width="84" height="84" fill="${(x + y) / 90 % 7 === 0 ? '#9fc2cf' : '#dbe9ee'}" stroke="#b5cbd3" stroke-width="3"/>`;
    s += R(150, 220, 780, 1080, '#d7c7a6') + Rn(185, 255, 710, 1010, '#a9bcc4');
    return s;
  },
  fg() {
    let s = `<path d="M250,320 L420,320 L260,600Z M760,1150 L880,980 L880,1180Z" fill="#fff" opacity=".18"/>`;
    s += Pth('M80,1380 L1000,1380 L960,1560 Q540,1640 120,1560Z', '#f4f4f2') + `<ellipse cx="540" cy="1420" rx="260" ry="40" fill="#cfd6d8" stroke="${O}" stroke-width="5"/>`;
    s += R(500, 1310, 30, 80, '#c9c9c9') + R(480, 1290, 90, 30, '#c9c9c9');
    s += R(800, 1250, 80, 130, '#e86f6f', 'rx="10"') + `<path d="M820,1250 L800,1150 M850,1250 L870,1160" stroke="#3a8fd8" stroke-width="14" stroke-linecap="round"/>`;
    return s;
  }
};
// школа снаружи
SC.school = {
  w: 1600, h: 1920, bg() {
    let s = Rn(0, 0, 1600, 1920, '#c9d6e3') + `<path d="M0,900 Q400,860 800,900 T1600,880 L1600,1920 L0,1920Z" fill="#f3f6f9"/>`;
    s += R(150, 420, 1300, 820, '#d9a77c') + Rn(150, 420, 1300, 60, '#b98a62') + Pth('M120,430 L1480,430 L1400,340 L200,340Z', '#7d8a99');
    for (let f = 0; f < 3; f++) for (let k = 0; k < 8; k++) { const x = 210 + k * 155, y = 520 + f * 230; s += R(x, y, 100, 150, '#a9c7de') + `<path d="M${x + 50},${y} L${x + 50},${y + 150} M${x},${y + 55} L${x + 100},${y + 55}" stroke="#eee" stroke-width="10"/>`; }
    s += R(660, 930, 280, 310, '#6b4a33') + R(560, 870, 480, 50, '#eee6d8') + T(800, 910, 'ШКОЛА № 17', 40, '#1d3d78');
    s += Pth('M600,1240 L1000,1240 L1040,1290 L560,1290Z', '#bbb');
    // снег на крыше и забор
    s += `<path d="M200,340 Q500,300 800,330 T1400,340" stroke="#fff" stroke-width="26" fill="none" stroke-linecap="round"/>`;
    for (let x = 0; x < 1600; x += 60) s += `<path d="M${x},1500 L${x},1340" stroke="#4a5a4a" stroke-width="10"/>`;
    s += `<path d="M0,1360 L1600,1360 M0,1460 L1600,1460" stroke="#4a5a4a" stroke-width="10"/>`;
    for (const tx of [80, 1500]) s += Pth(`M${tx - 20},1500 L${tx - 14},1050 L${tx + 14},1050 L${tx + 20},1500Z`, '#5a4636') + `<path d="M${tx},1100 L${tx - 140},900 M${tx},1150 L${tx + 150},960 M${tx},1060 L${tx + 30},860" stroke="#5a4636" stroke-width="16" stroke-linecap="round"/>`;
    const r = srand(21); for (let i = 0; i < 90; i++) s += `<circle cx="${r() * 1600}" cy="${r() * 1900}" r="${3 + r() * 6}" fill="#fff" opacity=".85"/>`;
    return s;
  }
};
// школьный коридор
SC.corridor = {
  w: 2000, h: 1920, bg() {
    let s = Rn(0, 0, 2000, 1920, '#f1ede2') + Rn(0, 820, 2000, 640, '#6f9a7a') + `<path d="M0,820 L2000,820" stroke="#4f7a5a" stroke-width="14"/>`;
    s += Rn(0, 1460, 2000, 460, '#b8a48a');
    for (let x = 0; x < 2000; x += 160) s += `<path d="M${x},1460 L${x - 160},1920" stroke="#a8937a" stroke-width="5"/>`;
    for (const x of [100, 1400]) s += windowW(x, 230, 420, 560, '#c4d6e6', true);
    s += R(720, 300, 520, 400, '#f9f3df') + T(980, 370, 'НАШИ ОТЛИЧНИКИ', 40, '#b33');
    for (let i = 0; i < 6; i++) s += R(760 + (i % 3) * 160, 410 + ((i / 3) | 0) * 140, 120, 110, ['#e9d3b1', '#d8e2ef', '#efd6d6'][i % 3], 'stroke-width="4"');
    s += R(1700, 520, 220, 940, '#c79a5e') + R(1720, 420, 180, 70, '#fff') + T(1810, 470, '9 «Б»', 42, '#222');
    s += `<circle cx="1730" cy="1000" r="16" fill="#555"/>`;
    s += R(300, 1250, 420, 160, '#e6e6e6') + Array.from({ length: 9 }, (_, i) => `<path d="M${330 + i * 45},1260 L${330 + i * 45},1400" stroke="#bbb" stroke-width="10"/>`).join('');
    return s;
  }
};
// класс: вид на доску (учитель)
SC.classBoard = {
  w: 2000, h: 1920, bg(o = {}) {
    let s = wallpaper(2000, 1500, '#e6dfc9', '#d6cdb2', 7) + Rn(0, 1100, 2000, 400, '#cbb995');
    s += Rn(0, 1460, 2000, 460, '#a8885f') + Array.from({ length: 12 }, (_, i) => `<path d="M${i * 180},1460 L${i * 180 - 60},1920" stroke="#977650" stroke-width="5"/>`).join('');
    // портреты над доской
    for (let i = 0; i < 4; i++) { const x = 360 + i * 360; s += R(x, 120, 170, 210, '#8a6a3a') + Rn(x + 18, 138, 134, 174, '#e8dfc8') + `<circle cx="${x + 85}" cy="215" r="40" fill="#b9a58a"/><path d="M${x + 35},312 Q${x + 85},250 ${x + 135},312Z" fill="#555"/>`; }
    // доска
    s += R(260, 400, 1480, 720, '#7a5a3a') + Rn(285, 425, 1430, 670, '#2f4e3e');
    const ch = o.board || 'graffiti';
    if (ch === 'graffiti') {
      s += `<g fill="none" stroke="#f3f1e8" stroke-width="9" stroke-linecap="round" opacity=".92">` +
        `<circle cx="560" cy="650" r="110"/><circle cx="520" cy="630" r="34"/><circle cx="600" cy="630" r="34"/><path d="M486,630 L554,630 M470,520 Q560,490 650,520 M520,700 Q560,720 600,700 M560,760 L560,940 M560,820 L470,900 M560,820 L650,770 M560,940 L490,1040 M560,940 L630,1040"/></g>`;
      s += T(1180, 700, 'ТИХОНЯ = ЛОХ', 150, '#f3f1e8', 'opacity=".95" font-family="Chalk" font-weight="700" transform="rotate(-4 1180 700)"');
      s += T(1220, 900, 'ха-ха', 90, '#f6e08a', 'opacity=".9" font-family="Chalk" font-weight="700"');
    } else if (ch === 'theme') {
      s += T(1000, 640, 'Тема урока:', 80, '#f3f1e8', 'font-family="Chalk" font-weight="700" opacity=".95"');
      s += T(1000, 820, '1990-е', 170, '#f3f1e8', 'font-family="Chalk" font-weight="700" opacity=".95"');
      s += `<path d="M720,880 L1280,870" stroke="#f3f1e8" stroke-width="9" opacity=".7"/>`;
    } else if (ch === 'smear') {
      s += `<path d="M420,600 Q900,520 1500,640 M400,760 Q900,700 1550,800 M430,920 Q900,880 1500,960" stroke="#5e7b6b" stroke-width="120" fill="none" opacity=".5" stroke-linecap="round"/>`;
    }
    s += R(240, 1110, 1520, 30, '#7a5a3a');
    s += R(1820, 520, 140, 560, '#e5c98f') + T(1890, 580, 'КАРТА', 30, '#333') + `<path d="M1840,640 Q1890,600 1940,660 Q1900,760 1850,720Z M1850,800 Q1900,780 1930,860 Q1880,980 1850,900Z" fill="#8fb37a"/>`;
    return s;
  },
  fg() { return Pth('M600,1500 L1400,1500 L1440,1920 L560,1920Z', '#9a7348') + Rn(600, 1500, 800, 40, '#b58a58') + R(1200, 1460, 150, 50, '#d9d0b0') + R(700, 1450, 260, 60, '#456b9a'); }
};
// класс: вид на парты (ученики)
SC.classDesks = {
  w: 2200, h: 1920, bg() {
    let s = wallpaper(2200, 1600, '#e6dfc9', '#d6cdb2', 8) + Rn(0, 1100, 2200, 500, '#cbb995');
    for (const x of [60, 820, 1580]) s += windowW(x, 260, 520, 640, '#cfe0ee', true);
    s += Rn(0, 1560, 2200, 360, '#a8885f');
    return s;
  },
  rows: [ // ряды парт: y (линия столешницы), масштаб персонажей
    { y: 1360, s: .62, xs: [330, 760, 1440, 1870] },
    { y: 1620, s: .78, xs: [250, 800, 1400, 1950] },
    { y: 1960, s: 1.0, xs: [200, 840, 1360, 2000] },
  ],
  desk(x, y, s) { const w = 420 * s, h = 70 * s; return `<g>${Pth(`M${x - w / 2},${y} L${x + w / 2},${y} L${x + w / 2 + 20 * s},${y + h} L${x - w / 2 - 20 * s},${y + h}Z`, '#b58a58')}${Rn(x - w / 2 - 10 * s, y + h, w + 20 * s, 300 * s, '#9a7348', `stroke="${O}" stroke-width="6"`)}</g>`; }
};
// кабинет Сиплого (ночь)
SC.office = {
  w: 1600, h: 1920, bg() {
    let s = Rn(0, 0, 1600, 1920, '#3b2a22');
    for (let x = 0; x < 1600; x += 200) s += Rn(x + 10, 0, 180, 1500, '#47332a') + `<path d="M${x + 10},0 L${x + 10},1500" stroke="#2c1f19" stroke-width="8"/>`;
    s += R(400, 200, 800, 760, '#11182b');
    const r = srand(44); for (let i = 0; i < 9; i++) { const bx = 420 + i * 88, bh = 250 + r() * 400; s += Rn(bx, 960 - bh, 76, bh, '#1d2740'); for (let k = 0; k < 14; k++) if (r() > .55) s += Rn(bx + 10 + (k % 3) * 22, 960 - bh + 20 + ((k / 3) | 0) * 50, 12, 20, '#f2d27a'); }
    s += `<path d="M800,200 L800,960 M400,560 L1200,560" stroke="#3b2a22" stroke-width="22"/>` + `<rect x="400" y="200" width="800" height="760" fill="none" stroke="${O}" stroke-width="8"/>`;
    s += Rn(0, 1500, 1600, 420, '#2a1d17');
    return s;
  },
  fg() {
    let s = Pth('M100,1380 L1500,1380 L1560,1920 L40,1920Z', '#5a3a28') + Rn(100, 1380, 1400, 40, '#6e4a33');
    s += Pth('M1180,1380 L1240,1180 L1290,1180 L1300,1380Z', '#c9a24a') + Pth('M1170,1180 L1350,1180 L1310,1080 L1210,1080Z', '#2f5a3a');
    s += `<path d="M1300,1180 L1500,1560 L900,1560 Z" fill="#ffd98a" opacity=".12"/>`;
    s += `<g transform="translate(360,1260) rotate(-8)">${R(0, 0, 150, 120, '#c9a24a')}${Rn(14, 14, 122, 92, '#9fc0d8')}<circle cx="75" cy="50" r="22" fill="#e8b892"/><path d="M45,40 Q75,10 105,40" fill="#1f1915"/><path d="M40,106 Q75,70 110,106Z" fill="#b8322e"/></g>`;
    return s;
  }
};
if (typeof module !== 'undefined') module.exports = { SC };
