// ?lang=it: перевод надписей в кадре ep03 на итальянский. Перехватывает fillText/strokeText/measureText,
// поэтому код сцен не меняется. Список строк собран рендером всего эпизода с шагом 0,2 с (все надписи, кроме субтитров).
// Строки «печатной машинки» (префикс известной строки) переводятся той же долей длины; курсор «|» в конце сохраняется.
const D = {
'(no name)': '(senza nome)', '- The Mayor': '- Il Sindaco', '1 LITRE': '1 LITRO', '1 WEEK': '1 SETTIMANA', '12 MINUTES': '12 MINUTI', 
'16 SIPS A DAY': '16 SORSI AL GIORNO', '2 BARS': '2 BARRETTE', '2 SIZES TOO BIG': '2 TAGLIE IN PIÙ', '200 WOMEN': '200 DONNE', '20TH FLOOR': '20° PIANO', 
'26 years': '26 anni', '3 AHEAD': '3 DAVANTI', '3 BEHIND': '3 DIETRO', '3 DAYS': '3 GIORNI', '3 FORCES': '3 FORZE', '300 m OF ROCK': '300 m DI ROCCIA', '3:12 PM': '15:12', 
'40 MILLION': '40 MILIONI', '40 MINUTES LATER': '40 MINUTI DOPO', '40,000,000 VIEWS': '40.000.000 VISUALIZZAZIONI', '41 MEN': '41 UOMINI', 
'60 HOURS AWAKE': 'SVEGLIA DA 60 ORE', '6:00 AM': '6:00', '90 SECONDS LATER': '90 SECONDI DOPO', 'A WOMAN\'S VOICE': 'UNA VOCE DI DONNA', 
'ABANDONED FARM': 'FATTORIA ABBANDONATA', 'AIR': 'ARIA', 'ALL MALES DISAPPEARED': 'SPARITI TUTTI I MASCHI', 'ALL WOMEN': 'SOLO DONNE', 'ALMOST ALL': 'QUASI TUTTI', 
'ALMOST CAUGHT': 'QUASI PRESO', 'ALWAYS RIGHT': 'HA SEMPRE RAGIONE', 'AND IT SAVED YOUR LIFE.': 'E TI HA SALVATO LA VITA.', 'AND THEN...': 'E POI...', 
'ANOMALY': 'ANOMALIA', 'APPLES': 'MELE', 'AT DINNER: POCKET EMPTY': 'A CENA: TASCA VUOTA', 'AUTUMN': 'AUTUNNO', 'BABY': 'BAMBINO', 'BADLY': 'MALISSIMO', 
'BAKERY': 'PANETTERIA', 'BANK': 'BANCA', 'BLEACH': 'CANDEGGINA', 'BOOKS': 'LIBRI', 'BRACES': 'APPARECCHIO', 'BREAKING': 'ULTIM\'ORA', 'BREAKING NEWS': 'ULTIM\'ORA', 
'BREATHE OUT': 'SVUOTA I POLMONI', 'CAFE': 'CAFFÈ', 'CAPTAIN': 'COMANDANTE', 'CAVER': 'SPELEOLOGO', 'CHANNEL 9': 'CANALE 9', 'CHEAP SOAP': 'SAPONE SCADENTE', 
'CHURCH': 'CHIESA', 'COFFEE': 'CAFFÈ', 'COFFEE $1': 'CAFFÈ $1', 'COFFEE?': 'CAFFÈ?', 'COLD': 'FREDDO', 'CONFUSED': 'CONFUSO', 'CONSTRUCTION': 'EDILIZIA', 
'CROOKED': 'STORTO', 'CROOKED LABELS': 'ETICHETTE STORTE', 'DAY': 'GIORNO', 'DAY FOUR': 'GIORNO QUATTRO', 'DEEP WATER': 'ACQUA PROFONDA', 'DINER': 'TAVOLA CALDA', 
'EAT': 'MANGIA', 'ELECTRICIANS': 'ELETTRICISTI', 'EMPTY MOTELS': 'MOTEL VUOTI', 'ENERGY': 'ENERGIA', 'EVERY CHANNEL. SAME CLIP.': 'OGNI CANALE. STESSO VIDEO.', 
'EVERY COUNTRY': 'OGNI PAESE', 'EVERY DAY': 'OGNI GIORNO', 'EVERY MAN ON EARTH IS MISSING': 'TUTTI GLI UOMINI DELLA TERRA SONO SPARITI', 
'EVERY MAN. GONE.': 'OGNI UOMO. SPARITO.', 'FAIRY TALE': 'FAVOLA', 'FARM': 'FATTORIA', 'FED': 'NUTRITO', 'FILE No. 1': 'FASCICOLO N. 1', 
'FIND THE LAST MAN ON EARTH': 'TROVATE L\'ULTIMO UOMO SULLA TERRA', 'FIRST WEEK': 'PRIMA SETTIMANA', 'FLOWERS': 'FIORI', 'FOR DECADES': 'PER DECENNI', 
'FROZEN SAMPLES WORLDWIDE': 'CAMPIONI CONGELATI NEL MONDO', 'GALLERY': 'GALLERIA', 'GAS': 'BENZINA', 'GO FIND VICTOR': 'TROVA VICTOR', 'GOAT: HATES YOU': 'CAPRA: TI ODIA', 
'GOVERNMENT': 'GOVERNO', 'GUARDS ON EVERY FLOOR': 'GUARDIE A OGNI PIANO', 'HALF THE CREW GONE': 'METÀ PERSONALE SPARITO', 'HARDWARE': 'FERRAMENTA', 
'HAVE YOU SEEN': 'AVETE VISTO', 'HE IS REAL': 'È VERO', 'HIDE': 'NASCONDITI', 'HIDE IT': 'NASCONDILO', 'HIGH: ~2 HOURS': 'MAX: ~2 ORE', 'HOLD STILL': 'STAI FERMO', 
'HONK!': 'BEEP!', 'HOUSED': 'ALLOGGIATO', 'HUMANITY HAS A CLOCK': 'L\'UMANITÀ HA UN OROLOGIO', 'I CAME FROM HERE': 'SONO VENUTO DA QUI', 
'I CAN EXPLAIN. PLEASE.': 'POSSO SPIEGARTI. TI PREGO.', 'I LOVE YOU': 'TI AMO', 'I SAW HIM FIRST!': 'L\'HO VISTO PRIMA IO!', 'I know what you': 'So cosa', 
'I\'LL BE RIGHT BACK': 'TORNO SUBITO', 'I\'M LENA': 'SONO LENA', 'ICE = A PLATE': 'GHIACCIO = UN PIATTO', 'IN THE SHADE': 'ALL\'OMBRA', 'INN': 'LOCANDA', 
'Is he still with': 'È ancora', 'KEEP QUIET': 'ZITTO', 'KNIGHT': 'CAVALIERE', 'KNOCK': 'TOC TOC', 'LAST TICKET': 'ULTIMO BIGLIETTO', 'LAUNDRY': 'LAVANDERIA', 
'LAUNDRY CART': 'CARRELLO LAVANDERIA', 'LEGEND': 'LEGGENDA', 'LETTERS FROM STARS': 'LETTERE DALLE STAR', 'LIKE IN THE CAVE': 'COME NELLA GROTTA', 
'LIKE THE HOLE WHERE A TOOTH USED TO BE': 'COME IL BUCO DI UN DENTE CHE NON C\'È PIÙ', 'LOW: DAYS': 'MIN: GIORNI', 'LUNCH BREAK': 'PAUSA PRANZO', 
'MADE BEFORE YOU MET': 'FATTA PRIMA DI CONOSCERVI', 'MAIL': 'POSTA', 'MARKET': 'MERCATO', 'MARRIAGE': 'MATRIMONIO', 'MARRY HIM': 'SPOSALO', 'MARRY ME': 'SPOSAMI', 
'MAYBE FROM YOU': 'FORSE DA TE', 'ME + DOG': 'IO + CANE', 'MEN': 'UOMINI', 'MEN AND BOYS. EVERY AGE.': 'UOMINI E BAMBINI. OGNI ETÀ.', 'MEN ON EARTH': 'UOMINI SULLA TERRA', 
'MESSAGE': 'MESSAGGIO', 'METRES': 'METRI', 'MIDNIGHT': 'MEZZANOTTE', 'MINERS': 'MINATORI', 'MISSED CALL': 'CHIAMATA PERSA', 'MISSED CALLS': 'CHIAMATE PERSE', 
'MOM': 'MAMMA', 'Mom': 'Mamma', 'MONTHS 3 TO 9': 'MESI 3-9', 'MONTHS BEFORE YOU MET': 'MESI PRIMA DI CONOSCERVI', 'MORNING LIVE': 'MATTINA LIVE', 'MOST': 'QUASI TUTTI', 
'NEAR MISS 1: ROADBLOCK': 'QUASI PRESO 1: POSTO DI BLOCCO', 'NEAR MISS 2: DINER': 'QUASI PRESO 2: TAVOLA CALDA', 'NEAR MISS 3: THE WORST': 'QUASI PRESO 3: IL PEGGIORE', 
'NEVER LOOK UP': 'NON ALZANO MAI GLI OCCHI', 'NEVER SHARED': 'MAI CONDIVISA', 'NEW MSG': 'NUOVO MSG', 'NEWS NOW': 'NEWS ORA', 'NO': 'NO', 
'NO BARS · NO FOOTBALL · NO MEN LAUGHING': 'NIENTE BAR · NIENTE CALCIO · NIENTE RISATE DI UOMINI', 'NO CAPTAINS': 'NIENTE COMANDANTI', 
'NO CAR CAN REACH YOU': 'NESSUNA AUTO PUÒ ARRIVARE', 'NO DRIVERS': 'NIENTE AUTISTI', 'NO EXPLANATION': 'NESSUNA SPIEGAZIONE', 
'NO NATURAL BIRTHS': 'NESSUNA NASCITA NATURALE', 'NO ONE KNOWS WHY': 'NESSUNO SA PERCHÉ', 'NO SIGNAL': 'NESSUN SEGNALE', 'NO WAY': 'NON CI CREDO', 
'NO WINDOWS': 'NIENTE FINESTRE', 'NOT CALLING ANYONE': 'NON CHIAMA NESSUNO', 'NOT YOURS': 'NON È TUO', 'NOTHING': 'NIENTE', 
'OF THE WORKFORCE: WOMEN': 'DEI LAVORATORI: DONNE', 'ON POTATOES': 'DI PATATE', 'ONE JOKE': 'UNA BATTUTA', 'ONLY BE ONE.': 'RESTARE SOLO UNO.', 
'ONLY ON YOUR PHONE': 'SOLO SUL TUO TELEFONO', 'OPEN 24H': 'APERTO 24H', 'ORANGE': 'ARANCIONE', 'OUT': 'FUORI', 'OUT OF HERE': 'VIA DI QUI', 'PAID': 'PAGATA', 
'PARKING': 'PARCHEGGIO', 'PASSPORT': 'PASSAPORTO', 'PAST 3': 'DOPO LE 3', 'PEOPLE': 'PERSONE', 'PERFECT': 'PERFETTO', 'PHARMA': 'FARMA', 'PHARMACY': 'FARMACIA', 
'PHONE': 'TELEFONO', 'PHOTOS OF YOUR WINDOW': 'FOTO DELLA TUA FINESTRA', 'PICK ME': 'SCEGLI ME', 'PILOTS': 'PILOTI', 'POST': 'POSTE', 'POTATOES': 'PATATE', 
'POTATOES!': 'PATATE!', 'PRESS': 'STAMPA', 'PRESS BADGE + LAUNDRY CART': 'TESSERINO + CARRELLO', 'PRESS BRIEFING': 'CONFERENZA STAMPA', 'PROGRAM': 'PROGRAMMA', 
'PROPOSALS': 'PROPOSTE', 'PROTECTED': 'PROTETTO', 'Please call me.': 'Ti prego, chiamami.', 'Please.': 'Ti prego.', 'REWARD': 'RICOMPENSA', 'RIGHT?': 'VERO?', 
'ROCK': 'ROCCIA', 'RUN!': 'SCAPPA!', 'SAINT': 'SANTO', 'SALON': 'SALONE', 'SAMPLE: HUMAN': 'CAMPIONE: UMANO', 'SATURDAY': 'SABATO', 'SECOND PHONE': 'SECONDO TELEFONO', 
'SELFIE': 'SELFIE', 'SHARE OF MEN (USA)': 'QUOTA DI UOMINI (USA)', 'SHE SOLD YOU OUT.': 'TI HA VENDUTO.', 'SHOES': 'SCARPE', 'SIGN HERE': 'FIRMI QUI', 
'SIZE OF A BOAT': 'GRANDE COME UNA BARCA', 'SMILING A LITTLE TOO MUCH': 'SORRIDONO UN PO\' TROPPO', 'SPECIAL': 'SPECIALE', 'SPRING': 'PRIMAVERA', 
'STAFF ONLY': 'SOLO PERSONALE', 'STAY HOME. STAY CALM.': 'RESTATE A CASA. CALMA.', 'STOP': 'STOP', 'STOPPED': 'FERMO', 'STUCK': 'INCASTRATA', 'SUBSCRIBE': 'ISCRIVITI', 
'SUBSCRIBED': 'ISCRITTO', 'SUN': 'SOLE', 'SUNDAY': 'DOMENICA', 'SUNDAY, 3:12 PM': 'DOMENICA, 15:12', 'SUPERMARKETS': 'SUPERMERCATI', 'Sister': 'Sorella', 
'TAKING OFF': 'DECOLLO', 'TANK: EMPTY': 'SERBATOIO: VUOTO', 'TELL': 'DIRLO', 'TELL THE WORLD': 'DIRLO AL MONDO', 'TELL!': 'DILLO!', 
'TERRIBLE HAIRCUT,': 'TAGLIO ORRIBILE,', 'THAT GUY LOOKS LIKE...': 'QUEL TIPO SEMBRA...', 'THE DAY IT HAPPENED': 'IL GIORNO IN CUI È SUCCESSO', 'THE FARM': 'LA FATTORIA', 
'THE LAST MAN': 'L\'ULTIMO UOMO', 'THE LAST MAN BUYS A SANDWICH': 'L\'ULTIMO UOMO COMPRA UN PANINO', 'THE STORY': 'LA STORIA', 'THE WORLD STUMBLES': 'IL MONDO INCIAMPA', 
'THERE CAN': 'NE PUÒ', 'THIS MAN?': 'QUEST\'UOMO?', 'TIME OUT': 'TEMPO SCADUTO', 'TO ESCORT YOU': 'PER SCORTARTI', 'TOO DEEP': 'TROPPO A FONDO', 'TOYS': 'GIOCATTOLI', 
'TRUCK DRIVERS': 'CAMIONISTI', 'TRUST LENA?': 'FIDARSI DI LENA?', 'TWO DIFFERENT NAMES': 'DUE NOMI DIVERSI', 'TWO WEEKS OF "PICK ME"': 'DUE SETTIMANE DI "SCEGLI ME"', 
'The goat is': 'La capra si', 'UNDERGROUND': 'SOTTOTERRA', 'UPSIDE DOWN': 'A TESTA IN GIÙ', 'Unknown': 'Sconosciuto', 'VACANCY': 'CAMERE LIBERE', 'VICTOR': 'VICTOR', 
'VIEWS': 'VISUALIZZAZIONI', 'VOICE MESSAGE': 'MESSAGGIO VOCALE', 'VOICEMAIL': 'SEGRETERIA', 'Voice message': 'Messaggio vocale', 'WALLS': 'MURI', 'WANTED': 'RICERCATO', 
'WATER': 'ACQUA', 'WE\'LL LIVE ON': 'VIVREMO', 'WHAT THE RADIO DOESN\'T SAY': 'COSA LA RADIO NON DICE', 'WHAT WOULD': 'COSA', 'WHITE': 'BIANCO', 'WHO IS HE?': 'CHI È?', 
'WINTER': 'INVERNO', 'WITHIN A MONTH': 'ENTRO UN MESE', 'WOMEN WORLDWIDE REPORT EMPTY HOMES': 'NEL MONDO LE DONNE TROVANO CASE VUOTE', 
'WORST CASE, WE\'LL LIVE': 'NEL PEGGIORE DEI CASI,', 'WOULD YOU SIGN?': 'FIRMERESTI?', 'Welcome!': 'Benvenuto!', 'YELLOW': 'GIALLO', 'YES': 'SÌ', 
'YES ... or NO?': 'SÌ ... o NO?', 'YES?': 'SÌ?', 'YOU': 'TU', 'YOU BELONG TO THE COUNTRY': 'APPARTIENI AL PAESE', 'YOU BELONG TO THEM': 'APPARTIENI A LORO', 
'YOU DO?': 'FARESTI?', 'YOUR BODY ISN\'T YOURS': 'IL TUO CORPO NON È TUO', 'YOUR CHILDREN': 'I TUOI FIGLI', 'YOUR FUTURE': 'IL TUO FUTURO', 'YOUR HANDS': 'LE TUE MANI', 
'YOUR HEALTH': 'LA TUA SALUTE', 'Yes. Same plan.': 'Sì. Stesso piano.', 'You ate beans at': 'Hai mangiato fagioli', 'You sleep on': 'Dormi sul', 'are.': 'sei.', 
'ended': 'finito', 'frozen for decades': 'congelato per decenni', 'named Lucy.': 'chiama Lucy.', 'noon.': 'a mezzogiorno.', 'at noon.': 'a mezzogiorno.', 'You ate beans at noon.': 'Hai mangiato fagioli a mezzogiorno.', 'You sleep on your left side.': 'Dormi sul fianco sinistro.', 'The goat is named Lucy.': 'La capra si chiama Lucy.', 'I know what you are.': 'So cosa sei.', 'Is he still with you?': 'È ancora con te?', 'Turn left at the next junction.': 'Al prossimo incrocio, gira a sinistra.', "Don't sleep in Clarksville tonight.": 'Stanotte non dormire a Clarksville.', 'Your coffee is getting cold.': 'Il tuo caffè si sta raffreddando.', 'Voice message ended': 'Messaggio vocale finito', 'Voice message': 'Messaggio vocale', 'You ate': 'Hai mangiato', 'beans at noon.': 'fagioli a mezzogiorno.', 'Voice': 'Messaggio', 'message': 'vocale', 'You ate beans': 'Hai mangiato fagioli', 'You sleep': 'Dormi sul', 'on your left side.': 'fianco sinistro.', 'The goat': 'La capra si', 'is named Lucy.': 'chiama Lucy.', 'Is he still': 'È ancora', 'with you?': 'con te?', 'I know what': 'So cosa', 'you are.': 'sei.', 'what you are.': 'cosa sei.', 'PLEASE.': 'TI PREGO.', 'I CAN EXPLAIN.': 'POSSO SPIEGARTI.', 'you?': 'con te?', 
'your left side.': 'fianco sinistro.', '◄ LEFT': '◄ SINISTRA', 'DIESEL 3.99': 'DIESEL 3.99', 'REG  3.49': 'BENZ  3.49', 'PLUS 3.79': 'PLUS 3.79', 'EJECT': 'EJECT', 'TRAILHEAD': 'SENTIERO', 
};
const num = s => s.replace(/(\d),(\d{3})/g, '$1.$2').replace(/(\d),(\d{3})/g, '$1.$2');
const R = [
  [/^DAY (\d+)$/, m => 'GIORNO ' + m[1]], [/^NIGHT (\d+)$/, m => 'NOTTE ' + m[1]], [/^(\d+) SWEATERS$/, m => m[1] + ' MAGLIONI'], [/^CALL  (\d:\d\d)$/, m => 'CHIAMATA  ' + m[1]],
  [/^SCAN (\d+)%$/, m => 'ANALISI ' + m[1] + '%'], [/^NOT BREATHING: ([\d.]+) MILE$/, m => 'SENZA RESPIRARE: ' + (m[1] * 1.6).toFixed(1).replace('.', ',') + ' KM'],
  [/^BOUNTY: (.+)$/, m => 'TAGLIA: ' + num(m[1])], [/^REWARD (.+)$/, m => 'RICOMPENSA ' + num(m[1])], [/^LINE (\d+)$/, m => 'LINEA ' + m[1]], [/^MEN: (\d+)$/, m => 'UOMINI: ' + m[1]],
  [/^(\d+) MIN$/, m => m[1] + ' MIN'], [/^MAR (\d+)$/, m => m[1] + ' MAR'],
];
const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
const cache = new Map();
function tr(s) {
  if (globalThis.NO_TR || typeof s !== 'string' || s[0] === '\u200B' || !/[A-Za-z]/.test(s)) return s;
  if (cache.has(s)) return cache.get(s);
  if (s.length > 1 && s.endsWith('|')) { const o = tr(s.slice(0, -1)) + '|'; cache.set(s, o); return o; }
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
globalThis.TR_TEXT = tr;   // для переноса строк (lastman_ui.js wrapText): переводить фразу до разбивки
