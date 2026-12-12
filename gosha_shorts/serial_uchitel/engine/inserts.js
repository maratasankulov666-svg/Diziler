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
  hook(t) { // «Бандит 90-х проснулся в теле учителя» поверх фона
    const a = ease(t / .25);
    return `<rect width="1080" height="1920" fill="rgba(20,16,12,${.35 * a})"/>` +
      `<g opacity="${a}" transform="translate(540,900) scale(${.9 + .1 * a}) translate(-540,-900)">` +
      ['БАНДИТ 90-Х', 'ПРОСНУЛСЯ', 'В ТЕЛЕ', 'УЧИТЕЛЯ'].map((l, i) => TX(540, 720 + i * 135, l, 118, i === 0 ? '#ffcf3a' : '#fff', `stroke="${OI}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"`)).join('') + `</g>`;
  },
  title(t) { // доска с мелом
    const a = ease(t / .5);
    let s = `<rect width="1080" height="1920" fill="#5a3f2a"/><rect x="40" y="300" width="1000" height="1320" fill="#2f4e3e" stroke="${OI}" stroke-width="12"/>`;
    s += `<g opacity=".12" stroke="#fff" stroke-width="40" fill="none"><path d="M100,500 Q500,430 980,560"/><path d="M80,1400 Q520,1330 1000,1460"/></g>`;
    s += `<g opacity="${a}" font-family="Chalk" font-weight="700" fill="#f3f1e8" text-anchor="middle"><text x="540" y="820" font-size="150">ПОСЛЕДНИЙ</text><text x="540" y="980" font-size="150">ЗВОНОК</text><text x="540" y="1160" font-size="80" fill="#f6e08a">серия 1</text></g>`;
    const bell = Math.sin(t * 30) * 10 * (t < 1.5 ? 1 : .2);
    s += `<g transform="translate(540,1380) rotate(${bell})"><path d="M-80,40 Q-80,-90 0,-100 Q80,-90 80,40 L100,70 L-100,70Z" fill="#e2b33e" stroke="${OI}" stroke-width="8"/><circle cy="85" r="18" fill="#e2b33e" stroke="${OI}" stroke-width="6"/><path d="M0,-100 L0,-130" stroke="${OI}" stroke-width="10"/><path d="M-20,-130 L20,-130" stroke="#c43" stroke-width="16" stroke-linecap="round"/></g>`;
    return s;
  },
  end(t) {
    const a1 = ease(t / .6), a2 = ease((t - 1.5) / .6), a3 = ease((t - 3.4) / .6);
    return `<rect width="1080" height="1920" fill="#101418"/>` +
      `<g opacity="${a1}" font-family="Inter" font-weight="700" fill="#fff" text-anchor="middle" font-size="54"><text x="540" y="760">Он вернулся в мир,</text><text x="540" y="830">где его уже похоронили.</text></g>` +
      `<g opacity="${a2}" font-family="Inter" font-weight="700" fill="#ffcf3a" text-anchor="middle" font-size="54"><text x="540" y="960">Сможет ли он защитить дочь —</text><text x="540" y="1030">от других и от себя?</text></g>` +
      `<g opacity="${a3}" font-family="Russo" fill="#8b96a5" text-anchor="middle" font-size="44"><text x="540" y="1220">СЕРИЯ 2 — СКОРО</text></g>`;
  },
};
if (typeof module !== 'undefined') module.exports = { INS };
