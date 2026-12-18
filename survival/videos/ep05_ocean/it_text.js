// ?lang=it: перевод надписей в кадре ep05 на итальянский. Перехватывает fillText/strokeText/measureText,
// поэтому код сцен не меняется. Список строк собран рендером всего эпизода (все надписи, кроме субтитров).
// Строки «печатной машинки» (префикс известной строки) переводятся той же долей длины. Буквы азбуки Морзе не трогаем.
const D = {
'"DON\'T FOLLOW THE WATER DOWN."': '"NON SEGUIRE L\'ACQUA IN BASSO."', "DON'T FOLLOW THE WATER DOWN.": "NON SEGUIRE L'ACQUA IN BASSO.", "DON'T FOLLOW THE WATER DOWN": "NON SEGUIRE L'ACQUA IN BASSO",
'1 ROAD · 1 AIRSTRIP': '1 STRADA · 1 PISTA', '10 M A DAY = 15 MIN WALK': '10 M AL GIORNO = 15 MIN A PIEDI', '11 LIVES': '11 VITE', '180 SEATS': '180 POSTI', '2 MEN': '2 UOMINI',
'3 HOURS': '3 ORE', '3 WEEKS': '3 SETTIMANE', '3,000 × 3 L': '3.000 × 3 L', '30 YEARS AT SEA': '30 ANNI IN MARE', '300 DAYS': '300 GIORNI', '300 M CABLE': '300 M DI CAVO',
'400 MUST GO DOWN': '400 DEVONO SCENDERE', '410–660 KM: ROCK THAT HOLDS WATER': "410–660 KM: ROCCIA CHE TRATTIENE L'ACQUA", '9 TONNES': '9 TONNELLATE', '= 3 KM HIGH': '= 3 KM DI QUOTA',
'A MISTAKE?': 'UN ERRORE?', 'A MOUNTAIN': 'UNA MONTAGNA', 'AIR': 'ARIA', 'AIR FLOWS INTO THE EMPTY OCEAN': "L'ARIA SCIVOLA NELL'OCEANO VUOTO", 'ALASKA': 'ALASKA', 'ALIVE': 'VIVO',
'ALL AT ONCE': "ALL'IMPROVVISO", 'BAHRAIN': 'BAHREIN', 'BELOW THE LINE': 'SOTTO LA LINEA', 'BOARDING PASS': "CARTA D'IMBARCO", 'BOTTOM': 'FONDO', 'BOTTOM: SAFE': 'FONDO: SICURO',
'BREAKING': 'ULTIM\'ORA', 'BRITAIN': 'GRAN BRETAGNA', 'COME.': 'VIENI.', 'COPPER': 'RAME', 'DAY 1 —  ': 'GIORNO 1 —  ', 'DAY 1 — 23:40': 'GIORNO 1 — 23:40',
'DESALINATION: USELESS': 'DISSALATORE: INUTILE', 'DINNER AT 8': 'LA CENA È ALLE 8', 'DIRECTIONS.': 'INDICAZIONI.', 'DO NOT COME': 'NON VENIRE', 'DRY LAND AGAIN': 'DI NUOVO TERRAFERMA',
'EUROPE': 'EUROPA', 'EVEN THE AIR': "PERFINO L'ARIA", 'EVERY DAY': 'OGNI GIORNO', 'EVERYTHING ELSE = REAL': 'TUTTO IL RESTO = REALE', 'Every ocean. Every coast.': 'Ogni oceano. Ogni costa.',
'FALLING': 'IN CALO', 'FISH EVERYWHERE': 'PESCE DAPPERTUTTO', 'FIVE FISHERMEN': 'CINQUE PESCATORI', 'FLAT': 'PIATTA', 'FOUND INSIDE A DIAMOND, 2014': 'TROVATA IN UN DIAMANTE, 2014',
'FRESH WATER FROM THE SEA FLOOR?': 'ACQUA DOLCE DAL FONDO DEL MARE?', 'FRESH WATER UNDER THE SEA FLOOR': 'ACQUA DOLCE SOTTO IL FONDALE', 'FUEL': 'CARBURANTE', 'FUEL: ONE FLIGHT': 'CARBURANTE: UN VOLO',
'Fell 30 m by midnight.': 'Sceso di 30 m entro mezzanotte.', 'Fish everywhere.': 'Pesce dappertutto.', 'Going for the': 'Vado a cercare', 'SWEET WATER.': "L'ACQUA DOLCE.", 'SWEET WATER': 'ACQUA DOLCE',
'GLOBAL SEA LEVEL': 'LIVELLO DEL MARE GLOBALE', 'HALF WON\'T MAKE IT': 'LA METÀ NON CE LA FARÀ', 'HERE +18°C': 'QUI +18°C', 'H₂S — HYDROGEN SULPHIDE': 'H₂S — IDROGENO SOLFORATO',
'INTERNET CABLE': 'CAVO INTERNET', 'IT KILLS YOUR SMELL FIRST': "PRIMA TI UCCIDE L'OLFATTO", 'LENSES': 'LENTI', 'LOTTERY CANCELLED': 'ESTRAZIONE ANNULLATA', 'MARIA': 'MARIA',
'MIDNIGHT': 'MEZZANOTTE', 'MORSE CODE': 'CODICE MORSE', 'NEVER CAME BACK': 'NON SONO TORNATI', 'NEVER SHINY MUD': 'MAI FANGO LUCIDO', 'NO BOOTS': 'SENZA STIVALI', 'NO DINGHY': 'NIENTE GOMMONE',
'NO KNIFE': 'NIENTE COLTELLO', 'NO NETS': 'NIENTE RETI', 'NO ONE GOES': 'NESSUNO SCENDE', 'NO RAIN · 3 MONTHS': 'NIENTE PIOGGIA · 3 MESI', 'NO SEA → NO RAIN': 'NIENTE MARE → NIENTE PIOGGIA',
'NO WATER CANS': 'NIENTE TANICHE', 'NOT A WARNING.': 'NON UN AVVERTIMENTO.', 'NOT DRAWN': 'NON ESTRATTO', 'OCEAN': 'OCEANO', 'OCEAN DRAINING = WHAT IF': 'OCEANO CHE SI PROSCIUGA = E SE',
'OF WORLD TRADE GOES BY SEA': 'DEL COMMERCIO MONDIALE VA PER MARE', 'ONE PLANE LEFT': 'UN SOLO AEREO', 'ONE YEAR': 'UN ANNO', 'OR THE ONLY WAY?': "O L'UNICA STRADA?", 'PEOPLE ON THE NEW SHORE': 'PERSONE SULLA NUOVA RIVA',
'POWER': 'POTERE', 'RAIN EVERY WEEK': 'PIOGGIA OGNI SETTIMANA', 'RAIN TANKS': 'CISTERNE', 'RAPID DRAWDOWN': 'SVASO RAPIDO', 'ROCK & SAND ONLY': 'SOLO ROCCIA E SABBIA', 'RULE 1': 'REGOLA 1',
'RULE 1 IS OVER': 'LA REGOLA 1 È FINITA', 'RULE 1 IS STILL THE LAW': 'LA REGOLA 1 È ANCORA LEGGE', 'RULE 1 STAYS': 'LA REGOLA 1 RESTA', 'RULE 1 — BROKEN': 'REGOLA 1 — INFRANTA', 'RULE OF THE NOSE': 'LA REGOLA DEL NASO',
'RUN!': 'CORRETE!', 'RUN.': 'CORRI.', 'SEA HERE · FISH · RAIN': 'QUI MARE · PESCE · PIOGGIA', 'SEAT 31C': 'POSTO 31C', 'SLOPE': 'PENDIO', 'SMELL STOPS?': 'LA PUZZA SPARISCE?', 'STAYING:': 'RESTARE:',
'STILL HARD': 'ANCORA DURE', 'STOP': 'BASTA', 'SUBSCRIBE': 'ISCRIVITI', 'SUBSCRIBED': 'ISCRITTO', 'SW': 'SO', 'TELL ME IN THE COMMENTS': 'SCRIVIMELO NEI COMMENTI', 'THE ISLAND BECOMES A MOUNTAIN': "L'ISOLA DIVENTA UNA MONTAGNA",
'THE LIGHTHOUSE': 'IL FARO', 'THE NEXT MORNING': 'LA MATTINA DOPO', 'THE OCEAN IS LEAVING': "L'OCEANO SE NE VA", 'THE SOUTHERN CLIFFS': 'LE SCOGLIERE A SUD', 'THE SPRING IS DYING': 'LA SORGENTE MUORE',
'THE WAY DOWN: DEADLY': 'LA DISCESA: MORTALE', 'TIDE GAUGE · HARBOUR': 'MAREOGRAFO · PORTO', 'TIDE GAUGE · NEW BEACH': 'MAREOGRAFO · NUOVA SPIAGGIA', 'TOP': 'CIMA', 'TURNS AT 02:10': 'GIRA ALLE 02:10',
'Tide wrong. Water going out': "Marea sbagliata. L'acqua se ne va", 'VOLCANIC ISLAND · MID-ATLANTIC': 'ISOLA VULCANICA · MEDIO ATLANTICO', 'WALK FROM ALASKA TO RUSSIA': "A PIEDI DALL'ALASKA ALLA RUSSIA",
'WALK WITH IT.': 'CAMMINA CON LEI.', 'WAREHOUSE': 'MAGAZZINO', 'WATER': 'ACQUA', 'WATER BOILS AT 90°C': "L'ACQUA BOLLE A 90°C", 'WATER CARD · 9 L': 'TESSERA ACQUA · 9 L', 'WATER: SPRING': 'ACQUA: SORGENTE',
'YOU': 'TU', 'YOUR RULE': 'LA TUA REGOLA', '−10 M EVERY DAY': '−10 M OGNI GIORNO', '● ALARM': '● ALLARME',
};
const num = s => s.replace(/(\d),(\d{3})/g, '$1.$2');
const R = [
  [/^DAY (\d+)$/, m => 'GIORNO ' + m[1]], [/^SEA (.+) M$/, m => 'MARE ' + num(m[1]) + ' M'], [/^AIR (\d+)%$/, m => 'ARIA ' + m[1] + '%'],
  [/^([\d,]+) PEOPLE$/, m => num(m[1]) + ' PERSONE'], [/^WATER: (\d+) DAYS$/, m => 'ACQUA: ' + m[1] + ' GIORNI'], [/^(\d+) DAYS$/, m => m[1] + ' GIORNI'],
  [/^([−+\d,]+) M$/, m => num(m[1]) + ' M'], [/^([\d,]+) KM$/, m => num(m[1]) + ' KM'],
];
const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
const cache = new Map();
function tr(s) {
  if (globalThis.NO_TR || typeof s !== 'string' || !/[A-Za-z]/.test(s)) return s;
  if (/^[A-Z]  [·— ]+$/.test(s)) return s;                    // азбука Морзе: буква + точки/тире
  if (cache.has(s)) return cache.get(s);
  let o = D[s];
  if (o === undefined) for (const [re, f] of R) { const m = s.match(re); if (m) { o = f(m); break; } }
  if (o === undefined && s.trim().length >= 2) {          // печатная машинка: префикс известной строки
    const k = KEYS.find(k => k.length > s.length && k.startsWith(s));
    if (k) { const it = D[k]; o = it.slice(0, Math.round(it.length * s.length / k.length)); }
  }
  if (o === undefined) o = s;
  cache.set(s, o); return o;
}
const P = CanvasRenderingContext2D.prototype;
for (const k of ['fillText', 'strokeText', 'measureText']) { const f = P[k]; P[k] = function (s, ...a) { return f.call(this, tr(s), ...a); }; }
