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
// город за окном (днём/ночью)
function cityView(x, y, w, h, night = 0, seed = 5) {
  let s = Rn(x, y, w, h, night ? '#1b2440' : '#bfd6ea');
  if (!night) s += `<circle cx="${x + w * .8}" cy="${y + h * .2}" r="${w * .08}" fill="#fff6d0" opacity=".9"/>`;
  const r = srand(seed);
  for (let bx = x - 20; bx < x + w; bx += 70 + r() * 50) {
    const bw = 60 + r() * 60, bh = h * (.3 + r() * .55), c = night ? ['#2a3352', '#232b47'][(r() * 2) | 0] : ['#8d97a8', '#9fa8b6', '#a9b3c0'][(r() * 3) | 0];
    s += Rn(bx, y + h - bh, bw, bh, c);
    for (let wy = y + h - bh + 16; wy < y + h - 20; wy += 34) for (let wx = bx + 10; wx < bx + bw - 14; wx += 24) if (r() > (night ? .55 : .3)) s += Rn(wx, wy, 12, 18, night ? '#f2d27a' : '#d9e0ea');
  }
  return `<clipPath id="cv${seed}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#cv${seed})">${s}</g>`;
}
function bigWindow(x, y, w, h, night = 0, seed = 5) {
  let s = R(x - 24, y - 24, w + 48, h + 48, '#efe9dd') + cityView(x, y, w, h, night, seed);
  s += `<path d="M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * .35} L${x + w},${y + h * .35}" stroke="#efe9dd" stroke-width="22"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${O}" stroke-width="6"/>`;
  s += `<path d="M${x - 70},${y - 60} Q${x - 30},${y + h * .5} ${x - 60},${y + h + 60} L${x + 40},${y + h + 60} Q${x + 10},${y + h * .5} ${x + 30},${y - 60}Z" fill="#7a2230" stroke="${O}" stroke-width="6"/>`;
  s += `<path d="M${x + w + 70},${y - 60} Q${x + w + 30},${y + h * .5} ${x + w + 60},${y + h + 60} L${x + w - 40},${y + h + 60} Q${x + w - 10},${y + h * .5} ${x + w - 30},${y - 60}Z" fill="#7a2230" stroke="${O}" stroke-width="6"/>`;
  return s;
}
function emblem(cx, cy, k = 1) { // герб выдуманного города: щит с башней
  return `<g transform="translate(${cx},${cy}) scale(${k})">${Pth('M-90,-110 L90,-110 L90,10 Q90,90 0,125 Q-90,90 -90,10Z', '#2f5aa0')}${Pth('M-35,60 L-35,-30 L-50,-30 L-50,-60 L-25,-60 L-25,-45 L-8,-45 L-8,-60 L8,-60 L8,-45 L25,-45 L25,-60 L50,-60 L50,-30 L35,-30 L35,60Z', '#e9c24a')}<path d="M-12,60 L-12,20 Q0,5 12,20 L12,60" fill="#2f5aa0"/></g>`;
}
// кабинет Белякова (стол в центре, окно позади)
SC.cab = {
  w: 2000, h: 1920, bg(sh) {
    let s = Rn(0, 0, 2000, 1920, '#e4d8c2');
    for (let x = 0; x < 2000; x += 250) s += Rn(x, 900, 240, 560, '#8a5a3a') + `<rect x="${x + 25}" y="940" width="190" height="480" fill="none" stroke="#6e4428" stroke-width="6"/>`;
    s += Rn(0, 880, 2000, 30, '#6e4428');
    s += bigWindow(650, 220, 700, 640, sh && sh.night ? 1 : 0, 7);
    s += emblem(330, 430, 1.3) + R(1600, 260, 260, 340, '#f6f1e4') + T(1730, 330, 'ГОРОД', 34, '#2f5aa0') + `<path d="M1640,380 L1820,380 M1640,430 L1800,430 M1640,480 L1820,480 M1640,530 L1760,530" stroke="#bbb" stroke-width="10"/>`;
    s += Rn(0, 1460, 2000, 460, '#7a4f33') + R(300, 1560, 1400, 300, '#8e2e2e', 'stroke-width="5"') + R(330, 1590, 1340, 240, '#a33a36', 'stroke-width="3"');
    // кресло за столом
    if (sh && sh.night) s += Rn(0, 0, 2000, 1920, '#0c1430', 'opacity=".55"');
    s += Pth('M800,1000 Q800,880 1000,870 Q1200,880 1200,1000 L1210,1400 L790,1400Z', '#3b2a24') + `<path d="M850,960 L850,1380 M1000,930 L1000,1380 M1150,960 L1150,1380" stroke="#2c1f19" stroke-width="6"/>`;
    return s;
  },
  fg() {
    let s = Pth('M260,1330 L1740,1330 L1780,1920 L220,1920Z', '#6b4027') + Rn(240, 1300, 1520, 50, '#7e4c2f') + `<rect x="240" y="1300" width="1520" height="50" fill="none" stroke="${O}" stroke-width="6"/>`;
    s += R(420, 1240, 320, 70, '#f7f4ea') + R(440, 1220, 300, 30, '#fbfaf4') + R(1250, 1230, 260, 80, '#c9a24a') + T(1380, 1285, 'В.А. БЕЛЯКОВ', 30, '#2a1c14');
    s += `<g transform="translate(860,1300)">${R(-30, -40, 60, 40, '#2a2a2a')}<path d="M-10,-40 L-30,-140 M10,-40 L30,-130" stroke="#d9a92a" stroke-width="12" stroke-linecap="round"/></g>`;
    return s;
  }
};
// коридор мэрии
SC.hall = {
  w: 2200, h: 1920, bg() {
    let s = Rn(0, 0, 2200, 1920, '#efe6d2') + Rn(0, 900, 2200, 560, '#c9b48c') + `<path d="M0,900 L2200,900" stroke="#9a8460" stroke-width="16"/>`;
    for (let x = 0; x < 2200; x += 420) s += Rn(x + 380, 160, 40, 1300, '#e2d6bc') + `<rect x="${x + 380}" y="160" width="40" height="1300" fill="none" stroke="#b8a880" stroke-width="4"/>`;
    for (const [x, t] of [[150, 'ПРИЁМНАЯ'], [1000, 'ЗАМ. ГЛАВЫ'], [1780, 'ОТДЕЛ ОПЕКИ']]) s += R(x, 520, 300, 940, '#7a4f33') + R(x + 30, 560, 240, 380, '#8a5c3d', 'stroke-width="4"') + R(x + 30, 980, 240, 440, '#8a5c3d', 'stroke-width="4"') + `<circle cx="${x + 260}" cy="1000" r="15" fill="#d8b45a" stroke="${O}" stroke-width="4"/>` + R(x + 20, 420, 260, 70, '#e9c24a') + T(x + 150, 468, t, 30, '#2a1c14');
    s += emblem(735, 560, .9);
    s += Rn(0, 1460, 2200, 460, '#d8cfc0');
    for (let x = 0; x < 2200; x += 200) for (let y = 1460; y < 1920; y += 115) s += `<rect x="${x + ((y - 1460) / 115 % 2) * 100}" y="${y}" width="200" height="115" fill="${(x / 200 + (y - 1460) / 115) % 2 ? '#cfc4b2' : '#e3dacb'}"/>`;
    s += R(0, 1600, 2200, 130, '#9b2f2f', 'stroke-width="4"');
    return s;
  }
};
// салон машины ночью: вид из-за лобового стекла (водитель слева, Беляков сзади справа)
SC.car = {
  w: 1800, h: 1920, bg(sh) {
    let s = Rn(0, 0, 1800, 1920, '#14182a');
    s += `<rect x="300" y="350" width="1200" height="420" rx="60" fill="#0d1120" stroke="${O}" stroke-width="8"/>` + cityView(330, 380, 1140, 360, 1, 11);
    s += Pth('M140,800 Q150,700 330,690 L1470,690 Q1650,700 1660,800 L1700,1920 L100,1920Z', '#2a2b33');
    s += Pth('M180,1050 Q200,860 520,860 L1280,860 Q1600,860 1620,1050 L1640,1920 L160,1920Z', '#3a3b45');
    s += `<path d="M260,1100 L1540,1100 M300,1300 L1500,1300" stroke="#2c2d36" stroke-width="8"/>`;
    s += Pth('M180,980 Q170,700 420,700 L640,700 Q760,710 760,980 L760,1920 L180,1920Z', '#454652'); // спинка водителя
    return s;
  },
  fg(sh) {
    let s = `<path d="M0,0 L1800,0 L1800,1920 L0,1920Z M70,90 L1730,90 L1660,1300 L140,1300Z" fill="#101218" fill-rule="evenodd"/>`;
    s += `<path d="M70,90 L1730,90 L1660,1300 L140,1300Z" fill="#9fc4e8" opacity=".08" stroke="${O}" stroke-width="10"/>`;
    s += Pth('M40,1280 Q900,1180 1760,1280 L1800,1920 L0,1920Z', '#1d1f27') + `<path d="M40,1290 Q900,1190 1760,1290" stroke="#3a3d48" stroke-width="10" fill="none"/>`;
    s += `<circle cx="470" cy="1300" r="230" fill="none" stroke="#111" stroke-width="44"/><circle cx="470" cy="1300" r="230" fill="none" stroke="${O}" stroke-width="6"/><circle cx="470" cy="1300" r="60" fill="#22242c" stroke="${O}" stroke-width="6"/>`;
    s += R(1100, 1350, 300, 120, '#0e1a12') + `<text x="1250" y="1430" font-family="Russo" font-size="60" fill="#5bd27a" text-anchor="middle">04:47</text>`;
    s += R(820, 40, 260, 70, '#222'); // зеркало
    return s;
  }
};
// утренняя улица: тротуар, бордюр, дорога
SC.road = {
  w: 2400, h: 1920, bg(sh) {
    let s = `<defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a66"/><stop offset=".6" stop-color="#8c7fa8"/><stop offset="1" stop-color="#f0b48a"/></linearGradient></defs><rect width="2400" height="1100" fill="url(#dawn)"/>`;
    const r = srand(31);
    for (let x = -50; x < 2400; x += 520) { s += R(x, 380, 460, 720, '#7d7f8c'); for (let f = 0; f < 6; f++) for (let k = 0; k < 6; k++) s += Rn(x + 30 + k * 72, 420 + f * 110, 40, 60, r() > .7 ? '#f6d887' : '#4a4e60'); }
    s += Rn(0, 1100, 2400, 180, '#9a9a96') + Rn(0, 1270, 2400, 26, '#c9c9c2') + Rn(0, 1296, 2400, 624, '#3f4148');
    for (let x = 0; x < 2400; x += 300) s += Rn(x + 40, 1580, 170, 22, '#e9e6dc');
    for (const x of [300, 1500]) s += `<path d="M${x},1280 L${x},600 Q${x},560 ${x + 60},560 L${x + 140},560" stroke="#3a3c44" stroke-width="18" fill="none"/>` + Pth(`M${x + 110},550 L${x + 190},550 L${x + 180},590 L${x + 120},590Z`, '#3a3c44') + `<path d="M${x + 120},590 L${x + 60},1100 L${x + 260},1100 L${x + 180},590Z" fill="#ffe7a0" opacity=".18"/>`;
    // листья/мусор у бордюра
    for (let i = 0; i < 14; i++) s += `<ellipse cx="${600 + r() * 1400}" cy="${1200 + r() * 70}" rx="14" ry="7" fill="${['#c98a3a', '#a8642e', '#d9a94a'][i % 3]}"/>`;
    return s;
  }
};
// хрущёвка: комната Михалыча
SC.room = {
  w: 2000, h: 1920, bg(sh) {
    let s = wallpaper(2000, 1500, '#c9c09a', '#b0a67c', 5);
    s += `<path d="M1300,300 Q1360,420 1310,520 L1420,520 Q1450,420 1400,300Z" fill="#a89a6e" opacity=".8"/><path d="M200,900 Q260,1000 220,1100 L300,1100 Q320,1000 280,900Z" fill="#a89a6e" opacity=".7"/>`;
    s += `<path d="M900,0 Q960,120 880,220 Q840,160 860,0Z" fill="#9a8c64" opacity=".8"/><ellipse cx="900" cy="200" rx="80" ry="40" fill="#8a7d5a" opacity=".6"/>`; // пятно протечки
    s += Rn(0, 1460, 2000, 460, '#7a6650') + `<g stroke="#6a5642" stroke-width="5">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 180},1460 L${i * 180 - 120},1920"/>`).join('')}</g>` + Rn(0, 1440, 2000, 30, '#5a4636');
    s += carpet(160, 330, 820, 560);
    s += windowW(1150, 260, 380, 620, '#c9b6d6', false);
    // фото на стене: дед и внук
    s += `<g transform="translate(1680,500) rotate(4)">${R(-110, -90, 220, 180, '#9a7a4a')}${Rn(-90, -70, 180, 140, '#cfe0ee')}<g transform="translate(-40,70) scale(.16)">${charSVG('mihHead', { expr: 'happy', noLegs: 1 })}</g><g transform="translate(45,70) scale(.12)">${charSVG('dima', { expr: 'happy', noLegs: 1 })}</g></g>`;
    // ведро под протечкой
    s += Pth('M820,1620 L980,1620 L960,1780 L840,1780Z', '#8a9aa8') + `<ellipse cx="900" cy="1620" rx="80" ry="18" fill="#5a6a7a" stroke="${O}" stroke-width="5"/>`;
    // старый телевизор
    s += R(1600, 1180, 300, 280, '#6a4a32') + R(1620, 1000, 260, 200, '#3a3a3a') + Rn(1645, 1020, 180, 160, '#56606a') + `<circle cx="1850" cy="1050" r="10" fill="#999"/><circle cx="1850" cy="1090" r="10" fill="#999"/><path d="M1700,1000 L1660,900 M1760,1000 L1800,900" stroke="#555" stroke-width="6"/>`;
    // кровать: изголовье
    s += R(80, 980, 980, 260, '#6a5a48') + `<path d="M150,1160 Q300,1080 460,1150 Q470,1210 300,1220 Q150,1220 150,1160Z" fill="#e6e0d0" stroke="${O}" stroke-width="6"/>`;
    return s;
  },
  fg(sh) {
    let s = Pth('M60,1250 Q560,1170 1080,1250 L1100,1560 Q560,1640 40,1560Z', '#7a6a8a');
    s += `<g opacity=".5">${[[200, 1300], [500, 1350], [800, 1310], [350, 1480], [700, 1500]].map(([x, y]) => `<path d="M${x},${y} l40,-10 l10,40 l-40,10Z" fill="#5a4a6a"/>`).join('')}</g>`;
    s += `<path d="M60,1250 Q560,1170 1080,1250 L1100,1560 Q560,1640 40,1560Z" fill="none" stroke="${O}" stroke-width="7"/>`;
    return s;
  }
};
// ванная хрущёвки: зеркало с трещиной
SC.bath = {
  w: 1080, h: 1920, bg() {
    let s = Rn(0, 0, 1080, 1920, '#d4d0b8');
    for (let y = 0; y < 1920; y += 90) for (let x = 0; x < 1080; x += 90) s += `<rect x="${x + 3}" y="${y + 3}" width="84" height="84" fill="${(x * 7 + y * 3) % 11 < 2 ? '#bdb795' : '#e0dcc6'}" stroke="#b9b394" stroke-width="3"/>`;
    s += R(150, 220, 780, 1080, '#a8a8a0') + Rn(185, 255, 710, 1010, '#9fb0b6');
    return s;
  },
  fg() {
    let s = `<path d="M700,255 L640,420 L700,520 L610,700 M640,420 L560,460 M700,520 L800,560" stroke="#eef" stroke-width="5" fill="none" opacity=".9"/><path d="M250,320 L420,320 L260,600Z" fill="#fff" opacity=".15"/>`;
    s += `<g fill="#8a6a3a" opacity=".45"><circle cx="230" cy="1240" r="30"/><circle cx="860" cy="300" r="22"/></g>`;
    s += Pth('M80,1380 L1000,1380 L960,1560 Q540,1640 120,1560Z', '#e6e2d4') + `<ellipse cx="540" cy="1420" rx="260" ry="40" fill="#c6c2b0" stroke="${O}" stroke-width="5"/><path d="M520,1420 Q530,1500 560,1560" stroke="#a87a3a" stroke-width="10" fill="none" opacity=".6"/>`;
    s += R(500, 1310, 30, 80, '#a9a9a0') + R(480, 1290, 90, 30, '#a9a9a0');
    s += R(790, 1270, 70, 110, '#d9d4c0', 'rx="10"') + `<path d="M810,1270 L800,1180" stroke="#6a8a6a" stroke-width="14" stroke-linecap="round"/>`;
    return s;
  }
};
// мэрия снаружи: ступени, стеклянные двери, площадка для машины
SC.cityhall = {
  w: 2400, h: 1920, bg(sh) {
    let s = Rn(0, 0, 2400, 1920, '#c8d6e4');
    s += R(200, 260, 2000, 1000, '#e9e2d2') + Pth('M160,270 L2240,270 L2100,140 L300,140Z', '#d9d0bc');
    s += R(820, 170, 760, 80, '#2f5aa0') + T(1200, 228, 'АДМИНИСТРАЦИЯ ГОРОДА', 46, '#fff');
    s += emblem(1200, 400, .7);
    for (let k = 0; k < 6; k++) { const x = 300 + k * 340; if (k === 2 || k === 3) continue; s += R(x, 560, 160, 220, '#9fb6cc') + R(x, 860, 160, 220, '#9fb6cc'); }
    for (const x of [280, 620, 1680, 2020]) s += R(x, 520, 80, 740, '#f4efe4');
    // стеклянные двери
    s += R(940, 560, 520, 700, '#3a4a5a') + Rn(960, 580, 230, 680, '#8fb0c8') + Rn(1210, 580, 230, 680, '#8fb0c8') + `<path d="M980,620 L1100,620 L990,900Z M1230,620 L1350,620 L1240,900Z" fill="#fff" opacity=".25"/><path d="M1180,900 L1180,1000 M1220,900 L1220,1000" stroke="#c9c9c9" stroke-width="12" stroke-linecap="round"/>`;
    for (let i = 0; i < 4; i++) s += Rn(600 - i * 40, 1260 + i * 50, 1200 + i * 80, 50, i % 2 ? '#d9d2c2' : '#cfc8b6') + `<path d="M${600 - i * 40},${1310 + i * 50} L${1800 + i * 40},${1310 + i * 50}" stroke="#a9a290" stroke-width="5"/>`;
    s += Rn(0, 1460, 2400, 460, '#5a5c63') + Rn(0, 1440, 2400, 30, '#a9a9a2');
    for (let x = 0; x < 2400; x += 320) s += Rn(x + 60, 1700, 180, 22, '#e9e6dc');
    // ели в кадках
    for (const x of [430, 1970]) s += Pth(`M${x},860 L${x + 110},1180 L${x - 110},1180Z`, '#3f6e4a') + Pth(`M${x},780 L${x + 80},1000 L${x - 80},1000Z`, '#4a7d55') + R(x - 70, 1180, 140, 90, '#7a5a3a');
    return s;
  }
};
// чёрная машина (сбоку), x — центр, y — уровень колёс
function carSide(x, y, lights = 0, k = 1) {
  let s = `<g transform="translate(${x},${y}) scale(${k})">`;
  s += Pth('M-430,-40 L-410,-170 Q-400,-200 -330,-210 L-200,-215 Q-120,-330 40,-330 L200,-330 Q290,-320 340,-220 L420,-200 Q460,-190 460,-130 L460,-40Z', '#16181e');
  s += Pth('M-170,-220 Q-100,-310 30,-310 L60,-310 L60,-220Z', '#6a86a6') + Pth('M90,-310 L190,-310 Q260,-300 300,-220 L90,-220Z', '#6a86a6');
  s += `<path d="M-430,-120 L460,-120" stroke="#3a3d48" stroke-width="6"/>`;
  for (const wx of [-270, 290]) s += `<circle cx="${wx}" cy="-30" r="80" fill="#111" stroke="${O}" stroke-width="6"/><circle cx="${wx}" cy="-30" r="36" fill="#9a9a9a"/>`;
  s += R(430, -170, 34, 40, '#fff6c8');
  if (lights) s += `<path d="M460,-160 L${460 + 700 * lights},-260 L${460 + 700 * lights},-20Z" fill="#fff6c8" opacity="${.35 * lights}"/>`;
  return s + `</g>`;
}
