// ?lang=it: перевод надписей в кадре на итальянский (как ep04_sun/it_text.js). Перехватывает fillText/strokeText/measureText,
// поэтому код сцен не меняется. Субтитры рисуются с globalThis.NO_TR = true (они уже итальянские).
// Мили -> км (×1,6), время — 24 ч. Непереведённые строки пишутся в консоль: UNTR <строка>.
const D = {
"MOM'S VOICE?": 'LA VOCE DELLA MAMMA?', '-40 MILES EVERY DAY': '-70 KM OGNI GIORNO', '1 DAY = 1 YEAR': '1 GIORNO = 1 ANNO',
'1,000 MPH': '1.600 KM/H', '2.5 MPH': '4 KM/H', '3 INHALERS': '3 INALATORI', '4 MINUTES': '4 MINUTI', '40 HOURS': '40 ORE',
'6 MONTHS LIGHT': '6 MESI DI LUCE', '6 MONTHS NIGHT': '6 MESI DI NOTTE', '6 MONTHS': '6 MESI', '6:05 PM': '18:05', '6:12 AM': '6:12', '6:31 PM': '18:31',
'ASTHMA': 'ASMA', 'BACKWARDS': "ALL'INDIETRO", 'BELOW -40°': 'SOTTO -40°', 'BETWEEN YOU AND THE NIGHT': 'TRA TE E LA NOTTE', 'BRAKING': 'IN FRENATA',
'DAY': 'GIORNO', 'DINO BACKPACK': 'ZAINO DINOSAURI', 'EARTH IS SLOWING DOWN': 'LA TERRA RALLENTA', 'EAST': 'EST', 'WEST': 'OVEST', 'NORTH': 'NORD',
'EMERGENCY ALERT': 'ALLERTA EMERGENZA', 'EMPTY': 'VUOTO', 'EPISODE 1 — ON THE CHANNEL': 'EPISODIO 1 — SUL CANALE', 'EPISODE 1': 'EPISODIO 1',
'EPISODE 2': 'EPISODIO 2', 'EPISODE 2 IS NEXT': 'PROSSIMO: EPISODIO 2', 'FOREVER': 'PER SEMPRE', 'FUEL': 'BENZINA', 'HALF A MILE': '800 METRI',
'HEADING EAST': 'VERSO EST', 'INHALER': 'INALATORE', 'LINES A MILE LONG': 'FILE DI 1,5 KM', 'MOVE EAST': 'ANDATE A EST',
'MOVE EAST. STAY IN THE LIGHT.': 'ANDATE A EST. RESTATE NELLA LUCE.', 'NEVER STOP WALKING': 'NON FERMARTI MAI', 'NIGHT FROM THE WEST': 'LA NOTTE DA OVEST',
'NIGHT IS APPROACHING FROM THE WEST': 'LA NOTTE ARRIVA DA OVEST', 'NIGHT WILL LAST 6 MONTHS': 'LA NOTTE DURERÀ 6 MESI', 'NIGHT': 'NOTTE',
'NOBODY KNOWS WHY': 'NESSUNO SA PERCHÉ', 'OF NIGHT': 'DI NOTTE', 'ONE DAY = 40 HOURS': 'UN GIORNO = 40 ORE', 'ONE DAY': 'UN GIORNO', 'ONE RULE': 'UNA REGOLA',
'OUT OF GAS': 'SENZA BENZINA', 'PEANUT BUTTER': 'BURRO DI ARACHIDI', 'RISES: WEST': 'SORGE: OVEST', 'SETS: EAST': 'TRAMONTA: EST', 'SCHOOLS CLOSED': 'SCUOLE CHIUSE',
'STOPPED SPINNING': 'HA SMESSO DI GIRARE', 'STOPPED.': 'FERMA.', 'SUBSCRIBE': 'ISCRIVITI',
'SUNSET 26 MINUTES LATE   •   SCIENTISTS: NO EXPLANATION   •   DAYS GETTING LONGER': 'TRAMONTO IN RITARDO DI 26 MINUTI   •   SCIENZIATI: NESSUNA SPIEGAZIONE   •   GIORNATE SEMPRE PIÙ LUNGHE',
'WHITE HOUSE: STAY CALM   •   CLOCKS NO LONGER MATCH THE SUN   •   DAYS GETTING LONGER': 'CASA BIANCA: MANTENETE LA CALMA   •   GLI OROLOGI NON SEGUONO PIÙ IL SOLE   •   GIORNATE SEMPRE PIÙ LUNGHE',
'THE EARTH STOPPED SPINNING': 'LA TERRA HA SMESSO DI GIRARE', 'THE EARTH': 'LA TERRA', 'THE GULF IS DRAINING': 'IL GOLFO SI SVUOTA', 'THE SUN IS LATE': 'IL SOLE È IN RITARDO',
'THE SUN ROSE. THEN IT CHANGED ITS MIND.': 'IL SOLE È SORTO. POI HA CAMBIATO IDEA.', 'WALKING SPEED': 'VELOCITÀ DI UN PASSO', 'WATER': 'ACQUA',
'WHO IS THE MAN FROM THE DARK?': "CHI È L'UOMO DEL BUIO?", 'YOU': 'TU', "YOU'RE WRONG.": 'TI SBAGLI.', "MOM'S COAT": 'CAPPOTTO DELLA MAMMA',
'BREAKING': "ULTIM'ORA", 'BREAKING NEWS': "ULTIM'ORA", 'LIVE': 'IN DIRETTA', 'EVERY MAN ON EARTH IS MISSING': 'EVERY MAN ON EARTH IS MISSING',
'WOMEN WORLDWIDE REPORT EMPTY HOMES': 'WOMEN WORLDWIDE REPORT EMPTY HOMES', 'NO ONE KNOWS WHY': 'NO ONE KNOWS WHY',   // скрыты своей бегущей строкой sets.js
'+26 MIN': '+26 MIN', 'HOUSTON, TEXAS': 'HOUSTON, TEXAS', 'INTERSTATE 10': 'INTERSTATE 10', 'LOUISIANA': 'LOUISIANA',
'SUNSET 26 MINUTES LATE': 'TRAMONTO IN RITARDO DI 26 MINUTI', 'SCIENTISTS: NO EXPLANATION': 'SCIENZIATI: NESSUNA SPIEGAZIONE', 'DAYS GETTING LONGER': 'GIORNATE SEMPRE PIÙ LUNGHE',
'WHITE HOUSE: STAY CALM': 'CASA BIANCA: MANTENETE LA CALMA', 'CLOCKS NO LONGER MATCH THE SUN': 'GLI OROLOGI NON SEGUONO PIÙ IL SOLE',
'Mom': 'Mamma', 'Call ended': 'Chiamata terminata', 'Unknown': 'Sconosciuto', 'PIZZA': 'PIZZA', 'DEACON': 'DEACON',
};
const km = n => n == 60 ? 100 : n == 20 ? 30 : Math.round(n * 1.6);
const R = [
  [/ {3}• {3}/, m => m.input.split('   •   ').map(x => D[x] ?? x).join('   •   ')],   // бегущая строка
  [/^DAY (\d+)$/, m => 'GIORNO ' + m[1]], [/^INHALER: (.*)$/, m => 'INALATORE: ' + m[1]], [/^NIGHT: (\d+) MI BEHIND$/, m => 'NOTTE: ' + km(+m[1]) + ' KM DIETRO'],
  [/^(\d+) MILES \/ DAY$/, m => km(+m[1]) + ' KM / GIORNO'], [/^NIGHT: (.*)$/, m => 'NOTTE: ' + m[1]],
];
const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
const cache = new Map(), seen = new Set();
function tr(s) {
  if (globalThis.NO_TR || typeof s !== 'string' || !/[A-Za-z]/.test(s)) return s;
  if (cache.has(s)) return cache.get(s);
  let o = D[s];
  if (o === undefined) for (const [re, f] of R) { const m = s.match(re); if (m) { o = f(m); break; } }
  if (o === undefined && s.trim().length >= 2) {          // печатная машинка: префикс известной строки
    const k = KEYS.find(k => k.length > s.length && k.startsWith(s));
    if (k) { const it = D[k]; o = it.slice(0, Math.round(it.length * s.length / k.length)); }
  }
  if (o === undefined) { o = s; if (!seen.has(s)) { seen.add(s); console.log('UNTR ' + s); } }
  cache.set(s, o); return o;
}
const P = CanvasRenderingContext2D.prototype;
// подгонка: перевод не шире оригинала × TR_FIT (в шортсе 1.0 — кадр обрезан по бокам), иначе шрифт уменьшается
const M0 = P.measureText;
const fitK = (g, s, o) => { if (o === s || s.length > 60) return 1; const w0 = M0.call(g, s).width, w1 = M0.call(g, o).width, lim = w0 * (globalThis.TR_FIT || 1.2);
  return w1 > lim && w1 > 0 ? lim / w1 : 1; };
P.measureText = function (s, ...a) { const o = tr(s); return M0.call(this, fitK(this, s, o) < 1 ? s : o, ...a); };
for (const k of ['fillText', 'strokeText']) { const f = P[k]; P[k] = function (s, x, y, ...a) { const o = tr(s), q = typeof s === 'string' ? fitK(this, s, o) : 1;
  if (q >= 1) return f.call(this, o, x, y, ...a);
  this.save(); this.translate(x, y); this.scale(q, q); f.call(this, o, 0, 0, ...a); this.restore(); }; }
