// Вставки на весь экран 1080x1920 (SVG): руки, телефон, пропуск, титры. p = прогресс 0..1 внутри вставки, t = время от начала вставки.
const OI = '#2a1c14';
const TX = (x, y, s, size, f = '#222', ex = '') => `<text x="${x}" y="${y}" font-family="Russo, sans-serif" font-size="${size}" fill="${f}" text-anchor="middle" ${ex}>${s}</text>`;
const TI = (x, y, s, size, f = '#222', ex = '') => `<text x="${x}" y="${y}" font-family="Inter, sans-serif" font-weight="600" font-size="${size}" fill="${f}" ${ex}>${s}</text>`;
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
function phoneFrame(inner, tilt = 0) {
  return `<g transform="rotate(${tilt},540,980)"><rect x="170" y="230" width="740" height="1500" rx="90" fill="#16161c" stroke="${OI}" stroke-width="10"/>` +
    `<clipPath id="scr"><rect x="200" y="260" width="680" height="1440" rx="64"/></clipPath><g clip-path="url(#scr)">${inner}</g>` +
    `<rect x="470" y="282" width="140" height="34" rx="17" fill="#000"/></g>`;
}
const INS = {
  hands(t) { // худые руки поднимаются к лицу
    const up = ease(t / 1.2), sh = Math.sin(t * 9) * 3 * ease((t - 1.2) / .4);
    let s = `<rect width="1080" height="1920" fill="#d9cdb3"/><rect y="1400" width="1080" height="520" fill="#34507a"/>`;
    for (const sx of [-1, 1]) {
      const x = 540 + sx * 230 + sh, y = 1900 - 760 * up;
      s += `<g transform="translate(${x},${y}) scale(${sx},1)"><path d="M-70,400 L-60,40 L60,40 L70,400Z" fill="#ecebe4" stroke="${OI}" stroke-width="8"/>` +
        `<path d="M-60,40 L-64,-140 Q-66,-200 -40,-200 L-38,-300 Q-36,-330 -14,-330 Q8,-330 8,-300 L10,-350 Q12,-380 34,-380 Q56,-380 56,-350 L58,-300 Q60,-330 82,-330 Q104,-330 104,-300 L100,-180 L120,-230 Q140,-260 160,-240 Q170,-220 150,-180 L90,-40 L60,40Z" fill="#efc39b" stroke="${OI}" stroke-width="8" stroke-linejoin="round"/>` +
        `<circle cx="20" cy="-120" r="16" fill="#cfd8e6" opacity=".9"/><path d="M-30,-70 q30,10 60,0" stroke="#b9876a" stroke-width="5" fill="none"/><circle cx="70" cy="-200" r="10" fill="#4a6fb0" opacity=".7"/></g>`;
    }
    return s;
  },
  alarm(t) {
    const ring = Math.sin(t * 40) * 4 * (t < 1.6 ? 1 : 0);
    const inner = `<rect x="200" y="260" width="680" height="1440" fill="#1c2b4a"/><rect x="200" y="260" width="680" height="1440" fill="url(#gAl)"/>` +
      `<defs><linearGradient id="gAl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4f86"/><stop offset="1" stop-color="#121a2e"/></linearGradient></defs>` +
      TX(540, 560, '07:15', 210, '#fff') + TX(540, 660, 'ПЯТНИЦА, 12 ДЕКАБРЯ', 40, '#cfd8ff') + TX(540, 860, '2026', 160, '#ffd24a') +
      `<rect x="250" y="1080" width="580" height="200" rx="40" fill="rgba(255,255,255,.18)"/>` + TI(300, 1170, '⏰ Будильник', 44, '#fff') + TI(300, 1235, 'Школа. Первый урок — 9 «Б»', 36, '#dfe6ff') +
      `<circle cx="540" cy="1520" r="80" fill="#e5484d"/>` + TX(540, 1540, '✕', 70, '#fff');
    return `<rect width="1080" height="1920" fill="#d9cdb3"/><rect y="1500" width="1080" height="420" fill="#34507a"/>` + phoneFrame(inner, ring - 4);
  },
  badge(t) {
    const z = 1 + .04 * t;
    return `<rect width="1080" height="1920" fill="#7b5a42"/><g transform="translate(540,960) scale(${z}) rotate(-5) translate(-540,-960)">` +
      `<rect x="140" y="560" width="800" height="560" rx="30" fill="#f4f1e8" stroke="${OI}" stroke-width="10"/><rect x="140" y="560" width="800" height="120" rx="30" fill="#1d3d78"/>` +
      TX(540, 640, 'ШКОЛА № 17 — ПРОПУСК', 48, '#fff') +
      `<rect x="190" y="720" width="260" height="330" fill="#cfe0ee" stroke="${OI}" stroke-width="6"/><g transform="translate(320,1190) scale(.42)">${charSVG('hero', { expr: 'sad', noLegs: 1 })}</g>` +
      `<rect x="190" y="720" width="260" height="330" fill="none" stroke="${OI}" stroke-width="6"/>` +
      TI(490, 790, 'ТИХОНОВ', 54, '#222') + TI(490, 860, 'Пётр Семёнович', 44, '#333') + TI(490, 950, 'учитель истории', 44, '#b33') + TI(490, 1020, 'кл. рук. 9 «Б»', 36, '#555') + `</g>`;
  },
  sms(t) {
    const a = ease((t - .3) / .4);
    const inner = `<rect x="200" y="260" width="680" height="1440" fill="#f2f2f6"/>` + TX(540, 420, 'Займ-Экспресс', 46, '#222') + TI(400, 470, 'сообщение', 30, '#888') +
      `<g opacity="${a}" transform="translate(0,${30 * (1 - a)})"><rect x="230" y="560" width="600" height="560" rx="40" fill="#e3e4ea"/>` +
      ['Пётр Семёнович,', 'просрочка 38 дней.', 'Долг: 74 300 ₽.', '', 'Мы знаем, где учится', 'ваша дочь.'].map((l, i) => TI(270, 640 + i * 76, l, 42, i >= 4 ? '#c0262d' : '#222', i >= 4 ? 'font-weight="800"' : '')).join('') + `</g>`;
    return `<rect width="1080" height="1920" fill="#6f8aa0"/>` + phoneFrame(inner, 3);
  },
  chat(t) { // Тимур пишет отцу
    const msgs = [[0.2, 'me', 'Пап, у нас историк бешеный'], [1.3, 'me', 'телефон отобрал 😡'], [2.4, 'him', 'Фамилия?'], [3.3, 'me', 'Тихонов']];
    let inner = `<rect x="200" y="260" width="680" height="1440" fill="#dfe6ee"/><rect x="200" y="260" width="680" height="190" fill="#2d3a4f"/>` + TI(330, 400, 'Папа', 46, '#fff') + `<circle cx="275" cy="385" r="36" fill="#596a85"/>`;
    let y = 560;
    for (const [tt, who, txt] of msgs) {
      const a = ease((t - tt) / .25); if (a <= 0) continue;
      const w = Math.min(600, 50 + txt.length * 19), me = who === 'me', x = me ? 850 - w : 230;
      inner += `<g opacity="${a}"><rect x="${x}" y="${y}" width="${w}" height="96" rx="30" fill="${me ? '#4a8df0' : '#fff'}"/>` + TI(x + 26, y + 62, txt, 34, me ? '#fff' : '#222') + `</g>`; y += 130;
    }
    if (t > 3.9) inner += TI(240, y + 40, 'Папа печатает…', 30, '#777');
    return `<rect width="1080" height="1920" fill="#7d6a58"/>` + phoneFrame(inner, -2);
  },
  sign(t) { // золотая ручка подписывает приказ
    const p = ease((t - .5) / 1.6), z = 1 + .03 * t;
    let s = `<rect width="1080" height="1920" fill="#6b4027"/><g transform="translate(540,960) scale(${z}) rotate(-4) translate(-540,-960)">`;
    s += `<rect x="120" y="300" width="840" height="1200" fill="#fbfaf4" stroke="${OI}" stroke-width="10"/>` + TX(540, 420, 'ПОСТАНОВЛЕНИЕ', 56, '#222') + TI(200, 520, 'О закрытии детского дома', 44, '#222') + TI(200, 580, '«Солнышко» и переводе', 44, '#222') + TI(200, 640, 'воспитанников по области', 44, '#222');
    s += `<g stroke="#bbb" stroke-width="12">${[760, 830, 900, 970].map(y => `<path d="M200,${y} L${880 - (y % 3) * 60},${y}"/>`).join('')}</g>` + TI(200, 1180, 'Зам. главы города', 40, '#444') + `<path d="M560,1190 L900,1190" stroke="#999" stroke-width="4"/>`;
    s += `<path d="M580,1180 q30,-90 50,-10 q15,50 40,-40 q20,-60 35,10 q10,40 40,-20 q20,-30 40,0 q30,30 90,-30" stroke="#1d3d9a" stroke-width="9" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - p}"/>`;
    const hx = 580 + 340 * p, hy = 1180 - 40 * Math.sin(p * 30) * (p < 1 ? 1 : 0);
    s += `<g transform="translate(${hx},${hy}) rotate(30)"><path d="M-6,0 L6,0 L14,-60 L-14,-60Z" fill="#333"/><rect x="-16" y="-260" width="32" height="200" rx="10" fill="#d9a92a" stroke="${OI}" stroke-width="6"/><rect x="-16" y="-130" width="32" height="18" fill="#f3d57a"/>` +
      `<path d="M-30,-140 Q-120,-120 -150,-40 L-130,60 L60,60 L80,-60 Q60,-150 -30,-140Z" fill="#ecc19c" stroke="${OI}" stroke-width="7"/><path d="M-150,40 L-170,400 L120,400 L60,40Z" fill="#2a2f3d" stroke="${OI}" stroke-width="7"/><path d="M-160,60 L80,60" stroke="#f4f4f4" stroke-width="22"/><rect x="-140" y="80" width="60" height="30" rx="6" fill="#d9a92a"/></g>`;
    return s + `</g>`;
  },
  step(t) { // ботинок наступает на рисунок
    const d = ease((t - .25) / .25), up = ease((t - 1.3) / .3);
    let s = `<rect width="1080" height="1920" fill="#d8cfc0"/>`;
    for (let y = 0; y < 1920; y += 230) for (let x = 0; x < 1080; x += 400) s += `<rect x="${x + ((y / 230) % 2) * 200}" y="${y}" width="400" height="230" fill="${(x / 400 + y / 230) % 2 ? '#cfc4b2' : '#e3dacb'}"/>`;
    s += `<g transform="translate(540,1050) rotate(8)"><rect x="-330" y="-250" width="660" height="500" fill="#fbfaf4" stroke="${OI}" stroke-width="8"/>` + `<circle cx="210" cy="-150" r="60" fill="#f5c542"/>` +
      `<g stroke="#2a62b8" stroke-width="12" fill="none" stroke-linecap="round"><circle cx="-90" cy="-90" r="40"/><path d="M-90,-50 L-90,80 M-90,0 L-150,40 M-90,0 L-30,30 M-90,80 L-140,170 M-90,80 L-40,170"/></g>` +
      `<path d="M-20,180 L-20,-30" stroke="#8a5a2a" stroke-width="14"/><path d="M-60,180 L20,180 L35,215 L-75,215Z" fill="#c98a3a" stroke="#8a5a2a" stroke-width="4"/>` +
      `<text x="0" y="-180" font-family="Chalk" font-size="90" fill="#d0342c" text-anchor="middle" transform="translate(-120,0)">Мой деда</text>`;
    if (t > .5) s += `<g opacity="${.55 * Math.min(1, up * 3)}" fill="#6a5a4a"><path d="M-40,-160 Q60,-200 120,-120 Q170,-40 120,40 L60,150 Q0,200 -50,140 Q-80,60 -60,-40Z"/></g>`;
    s += `</g>`;
    const sy = -900 + 1080 * d - 1200 * up;
    s += `<g transform="translate(560,${sy}) rotate(10)"><path d="M-200,-900 L-170,0 L170,0 L190,-900Z" fill="#2a2f3d" stroke="${OI}" stroke-width="10"/><path d="M-230,0 Q-260,260 -120,300 L250,300 Q330,250 260,60 L170,-30 L-200,-30Z" fill="#111" stroke="${OI}" stroke-width="10"/><path d="M-120,40 Q40,10 200,60" stroke="#444" stroke-width="8" fill="none"/></g>`;
    return s;
  },
  counter(t) { // штамп «ДО СНОСА: N ДНЕЙ» поверх кадра
    const a = ease(t / .12), z = 1.6 - .6 * a;
    return `<g opacity="${a}" transform="translate(540,300) scale(${z}) rotate(-6)"><rect x="-380" y="-90" width="760" height="180" rx="20" fill="rgba(255,255,255,.85)" stroke="#c0262d" stroke-width="14"/>` + TX(0, -20, 'ДО СНОСА ДЕТДОМА', 48, '#c0262d') + TX(0, 60, '7 ДНЕЙ', 86, '#c0262d') + `</g>`;
  },
  crash(t) { // вид из машины: дворник в свете фар, рисунок прилипает к стеклу
    const g = ease(t / 1.1), sw = Math.sin(t * 22) * 6;
    let s = `<defs><linearGradient id="dw2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a66"/><stop offset="1" stop-color="#d9a08a"/></linearGradient></defs><rect width="1080" height="1100" fill="url(#dw2)"/><rect y="1100" width="1080" height="820" fill="#3f4148"/>`;
    s += `<path d="M540,1100 L${540 - 900 * g - 100},1920 M540,1100 L${540 + 900 * g + 100},1920" stroke="#c9c9c2" stroke-width="16"/><path d="M540,1100 L540,1920" stroke="#e9e6dc" stroke-width="20" stroke-dasharray="80 90" stroke-dashoffset="${-t * 900}"/>`;
    s += `<path d="M540,1100 L-200,1920 L1280,1920Z" fill="#fff6c8" opacity=".22"/>`;
    const k = .25 + 1.1 * g; s += `<g transform="translate(${560 + sw},${1150 + 650 * g}) scale(${k})">${charSVG('mih', { expr: 'shock', pose: 'shrug' })}</g>`;
    // рисунок летит на стекло
    const f = ease((t - .9) / .3);
    if (t > .9) s += `<g transform="translate(${540 + 200 * (1 - f)},${900 - 300 * (1 - f)}) scale(${.3 + 2.4 * f}) rotate(${-40 + 50 * f})"><rect x="-80" y="-60" width="160" height="120" fill="#fbfaf4" stroke="${OI}" stroke-width="5"/><circle cx="50" cy="-35" r="14" fill="#f5c542"/><g stroke="#2a62b8" stroke-width="5" fill="none"><circle cx="-20" cy="-20" r="11"/><path d="M-20,-9 L-20,25 M-20,0 l-14,14 M-20,0 l14,14 M-20,25 l-12,22 M-20,25 l12,22"/></g><text x="-10" y="-38" font-family="Chalk" font-size="22" fill="#d0342c" text-anchor="middle">Мой деда</text></g>`;
    s += `<path d="M0,0 L1080,0 L1080,1920 L0,1920Z M60,120 L1020,120 L980,1480 L100,1480Z" fill="#101218" fill-rule="evenodd"/><path d="M0,1460 Q540,1380 1080,1460 L1080,1920 L0,1920Z" fill="#1d1f27"/>`;
    s += `<circle cx="300" cy="1560" r="230" fill="none" stroke="#111" stroke-width="44"/>`;
    return s;
  },
  hook(t) {
    const a = ease(t / .25);
    return `<rect width="1080" height="1920" fill="rgba(20,16,12,${.35 * a})"/>` +
      `<g opacity="${a}" transform="translate(540,900) scale(${.9 + .1 * a}) translate(-540,-900)">` +
      ['ЧИНОВНИК', 'ПРОСНУЛСЯ', 'В ТЕЛЕ', 'ДВОРНИКА'].map((l, i) => TX(540, 720 + i * 135, l, 124, i === 0 || i === 3 ? '#ffcf3a' : '#fff', `stroke="${OI}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"`)).join('') + `</g>`;
  },
  title(t) { // название: подпись золотой ручкой
    const a = ease(t / .4), p = ease((t - .3) / .9);
    let s = `<rect width="1080" height="1920" fill="#1b2033"/><rect x="90" y="480" width="900" height="960" fill="#fbfaf4" stroke="${OI}" stroke-width="10" transform="rotate(-3,540,960)"/>`;
    s += `<g opacity="${a}" transform="rotate(-3,540,960)">` + TX(540, 760, 'ПОДПИСЬ', 170, '#1d2a4a') + TX(540, 900, 'СЕРИЯ 1', 56, '#c0262d') + TX(540, 990, '«БЮДЖЕТ НЕ РЕЗИНОВЫЙ»', 50, '#333') +
      `<path d="M300,1220 q40,-120 70,-10 q20,60 55,-50 q25,-80 45,10 q15,50 55,-25 q30,-40 55,0 q40,40 130,-40" stroke="#1d3d9a" stroke-width="10" fill="none" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - p}"/></g>`;
    s += `<g opacity="${ease((t - 1.1) / .15)}" transform="translate(800,1260) rotate(-14)"><rect x="-150" y="-55" width="300" height="110" rx="12" fill="none" stroke="#c0262d" stroke-width="10"/>` + TX(0, 22, 'ЗАКРЫТЬ', 60, '#c0262d') + `</g>`;
    return s;
  },
  vest(t) { // оранжевый жилет на крючке, бирка
    const z = 1 + .05 * t;
    return `<rect width="1080" height="1920" fill="#c9c09a"/><g transform="translate(540,960) scale(${z}) translate(-540,-960)"><rect x="340" y="260" width="400" height="60" fill="#8a6a4a" stroke="${OI}" stroke-width="8"/><path d="M540,320 L540,420" stroke="#777" stroke-width="10"/>` +
      `<path d="M330,500 Q540,380 750,500 L820,1500 L260,1500Z" fill="#3d4250" stroke="${OI}" stroke-width="10"/>` +
      `<path d="M330,500 L470,460 L480,1500 L260,1500Z" fill="#f08a24" stroke="${OI}" stroke-width="10"/><path d="M750,500 L610,460 L600,1500 L820,1500Z" fill="#f08a24" stroke="${OI}" stroke-width="10"/>` +
      `<path d="M290,900 L476,900 M280,1080 L478,1080 M604,900 L790,900 M602,1080 L800,1080" stroke="#e8ecef" stroke-width="34"/>` +
      `<rect x="620" y="620" width="160" height="90" rx="8" fill="#fff" stroke="${OI}" stroke-width="5"/>` + TI(632, 660, 'САВЕЛЬЕВ', 26, '#222') + TI(632, 695, 'дворник', 24, '#555') + `</g>`;
  },
  call(t) {
    const acc = t > 1.0, ring = acc ? 0 : Math.sin(t * 40) * 4;
    const inner = `<rect x="200" y="260" width="680" height="1440" fill="#22324a"/>` + `<circle cx="540" cy="640" r="120" fill="#5a6a85"/>` + TX(540, 690, 'Ж', 120, '#fff') +
      TX(540, 880, 'Начальник ЖЭК', 58, '#fff') + TI(540, 950, acc ? `00:0${Math.min(9, Math.floor(t - 1))}` : 'вызов…', 40, '#cfd8ff', 'text-anchor="middle"') +
      (acc ? `<circle cx="540" cy="1480" r="80" fill="#e5484d"/>` : `<circle cx="380" cy="1480" r="80" fill="#e5484d"/><circle cx="700" cy="1480" r="80" fill="#30c060"/>`);
    return `<rect width="1080" height="1920" fill="#c9c09a"/>` + phoneFrame(inner, ring + 3);
  },
  end(t) {
    const a1 = ease(t / .6), a2 = ease((t - 1.4) / .6), a3 = ease((t - 3.0) / .6);
    return `<rect width="1080" height="1920" fill="#101418"/>` +
      `<g opacity="${a1}" font-family="Inter" font-weight="700" fill="#fff" text-anchor="middle" font-size="56"><text x="540" y="760">Чиновник стал дворником.</text><text x="540" y="835">А в его теле — кто-то другой.</text></g>` +
      `<g opacity="${a2}" font-family="Inter" font-weight="700" fill="#ffcf3a" text-anchor="middle" font-size="56"><text x="540" y="985">Кто, по-твоему, в его теле?</text><text x="540" y="1060">Пиши в комментариях 👇</text></g>` +
      `<g opacity="${a3}" font-family="Russo" fill="#8b96a5" text-anchor="middle" font-size="46"><text x="540" y="1250">СЕРИЯ 2 — СКОРО</text></g>`;
  },
};
if (typeof module !== 'undefined') module.exports = { INS };
