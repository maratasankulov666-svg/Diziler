// ?lang=it: перевод надписей в кадре на итальянский (эп. «Аэропорт»). Перехватывает fillText/strokeText/measureText,
// поэтому код сцен не меняется. Список строк собран рендером всего эпизода (все надписи, кроме субтитров).
// Строки «печатной машинки» (префикс известной строки) переводятся той же долей длины. Табло — через globalThis.FLAP_TR.
const D = {
'        — Dad': '        — Papà', '"Any survivors at the airport?"': '"Sopravvissuti in aeroporto?"', '+20°C INSIDE': '+20°C DENTRO',
'1 YEAR': '1 ANNO', '10 MILLION STUCK': '10 MILIONI BLOCCATI', '10 mg / ml  ·  10 AMPOULES': '10 mg / ml  ·  10 FIALE', "12 000 STRANGERS' LIVES": '12.000 VITE DI SCONOSCIUTI',
'2 HOURS…': '2 ORE…', '3 DAYS NO FOOD': '3 GIORNI SENZA CIBO', '48 HOURS OF BACKUP': '48 ORE DI RISERVA', '5 KM. EXACTLY.': '5 KM. ESATTAMENTE.',
'64 YEARS OLD': '64 ANNI', '70 DAYS IS NOT A PLAN': '70 GIORNI NON SONO UN PIANO', '8 MONTHS': '8 MESI',
'A CAVE MADE OF GLASS': 'UNA GROTTA DI VETRO', 'A DYING MAN': 'UN UOMO CHE MUORE', 'A FEW HOURS': 'POCHE ORE', 'A PALE COIN': 'UNA MONETA PALLIDA', 'A PILOT.': 'UNA PILOTA.',
'AIR': 'ARIA', 'AIR FILTER: CLOGGED': 'FILTRO ARIA: INTASATO', 'AIR TRAFFIC CONTROLLER': 'CONTROLLORE DI VOLO', 'AIRPORT': 'AEROPORTO', 'AIRPORT INN': 'AIRPORT INN',
'ALL FOUR ENGINES HAVE STOPPED.”': 'TUTTI E QUATTRO I MOTORI SI SONO FERMATI.”', 'ALONE IN AN AIRPORT': 'SOLO IN UN AEROPORTO', 'ALPHA': 'ALFA', 'ALTITUDE': 'QUOTA',
'AN OLD FRIEND': 'UN VECCHIO AMICO', 'AND A DOG': 'E UN CANE', 'AND HE WAS ASHAMED': 'E SI VERGOGNAVA', 'ANIMALS DIED': 'MORIRONO GLI ANIMALI', 'ANTIBIOTICS': 'ANTIBIOTICI',
'Answer: NEGATIVE. Airport empty.': 'Risposta: NEGATIVO. Aeroporto vuoto.', 'BAGGAGE  RECLAIM  4': 'RITIRO  BAGAGLI  4', 'BAGGAGE HALL': 'SALA BAGAGLI',
'BERLIN': 'BERLINO', 'BOARDING': 'IMBARCO', 'BOARDING PASS': "CARTA D'IMBARCO", 'BORDER FORCE': 'POLIZIA DI FRONTIERA', 'BORDER FORCE  K9': 'POLIZIA DI FRONTIERA  K9',
'BRAVO · BOLT': 'BRAVO · BULLONE', 'BREAKING: ICELAND ERUPTION': 'ULTIM\'ORA: ERUZIONE IN ISLANDA', 'BROKEN GLASS': 'VETRO ROTTO',
"CAN'T HEAT IT": 'IMPOSSIBILE SCALDARLO', "CAN'T STAND ANYMORE": 'NON SI REGGE PIÙ IN PIEDI', 'CANCELLED': 'CANCELLATO', 'CANCER': 'CANCRO', 'CARGO / K9': 'MERCI / K9',
'CHARLIE · CABLE': 'CHARLIE · CAVO', 'CHOCOLATE': 'CIOCCOLATO', 'CHOLERA': 'COLERA', 'CHOLERA CAMPS': 'CAMPI DEL COLERA', 'CITY': 'CITTÀ', 'CLEAN ROOM': 'STANZA PULITA',
'CLEAR THE RUNWAY': 'LIBERATE LA PISTA', 'COFFEE': 'CAFFÈ', 'CRACKERS': 'CRACKER', 'CROPS DIED': 'MORIRONO I RACCOLTI',
'DAYLIGHT ONLY': 'SOLO DI GIORNO', 'DEAD?': 'MORTO?', 'DEAL OVER': 'ACCORDO FINITO', 'DELAYED': 'IN RITARDO', 'DELTA · DONE': 'DELTA · FATTO',
'DIESEL ENGINE': 'MOTORE DIESEL', "DON'T LOOK DOWN": 'NON GUARDARE GIÙ', "DON'T.": 'NON FARLO.', 'DRINKS': 'BEVANDE', 'DRUGS': 'DROGA', 'DUBLIN': 'DUBLINO',
'ELECTRIC': 'ELETTRICO', 'ELECTRIC!': 'ELETTRICO!', 'EMPTY': 'VUOTO', 'ENG 1': 'MOT 1', 'ENG 2': 'MOT 2', 'ENG 3': 'MOT 3', 'ENG 4': 'MOT 4', 'ENGINES BACK!': 'MOTORI RIPARTITI!',
'ENGINES.': 'MOTORI.', 'ERUPTION OVER · MONTH 8': 'ERUZIONE FINITA · MESE 8', 'EVACUATION · 30 MIN': 'EVACUAZIONE · 30 MIN', 'EVERY GAP': 'OGNI FESSURA',
'EVERY WEEK SINCE WINTER': "OGNI SETTIMANA DALL'INVERNO", 'FLUORINE': 'FLUORO', 'FOOD': 'CIBO', 'FOOD COURT': 'AREA RISTORANTI', 'FOR KOFI': 'PER KOFI',
'FROM THE LOST & FOUND': 'DAGLI OGGETTI SMARRITI', 'FUEL': 'CARBURANTE', 'FUEL FARM': 'DEPOSITO CARBURANTE', 'GIVE US LIGHTS': 'DATECI LE LUCI', 'GOGGLES': 'OCCHIALI',
'HANGAR': 'HANGAR', "HE WASN'T LYING ABOUT THIS": 'SU QUESTO NON MENTIVA', 'HEAT': 'CALORE', 'HELP?': 'AIUTO?', 'HENRIK SENT THEM AWAY': 'HENRIK LI HA MANDATI VIA', 'HOME': 'CASA',
'I was wrong about everything.': 'Mi sbagliavo su tutto.', "I'm sorry I never said it.": 'Scusa se non te l\'ho mai detto.', 'ICELAND': 'ISLANDA', 'ICELAND · 1783': 'ISLANDA · 1783',
'INFECTION': 'INFEZIONE', 'IT ALWAYS WAS.': 'HA SEMPRE FUNZIONATO.', "IT ISN'T SNOW": 'NON È NEVE', 'JET FUEL': 'CARBURANTE AVIO', 'JUST WALK OUT?': 'USCIRE A PIEDI?',
'LIE #1': 'BUGIA #1', 'LIGHT': 'LUCE', 'LISBON': 'LISBONA', 'LIVE': 'IN DIRETTA', 'LOCKED': 'CHIUSA', 'LOST & FOUND': 'OGGETTI SMARRITI', 'MASKS': 'MASCHERINE',
'MILLIONS OF LITRES': 'MILIONI DI LITRI', 'MISSISSIPPI RIVER': 'FIUME MISSISSIPPI', 'MOLTEN GLASS': 'VETRO FUSO', 'MORNING': 'MATTINA', 'MORPHINE': 'MORFINA',
'MOUNT ST. HELENS · 1980': "MONTE SANT'ELENA · 1980", 'MOVED SOUTH': 'SPOSTATI A SUD', 'MUM IS ALIVE': 'LA MAMMA È VIVA', "MUM'S 70TH": 'I 70 ANNI DELLA MAMMA', 'MUM:': 'MAMMA:',
'Mum  Dad  me': 'Mamma  Papà  io', 'My dear Anna,': 'Mia cara Anna,', 'NATO: ONE FUEL FOR EVERYTHING': 'NATO: UN SOLO CARBURANTE PER TUTTO', 'NEGATIVE': 'NEGATIVO', 'NEGATIVE.': 'NEGATIVO.',
'Never go outside without': 'Mai uscire senza maschera', 'mask + goggles.  ASH IS GLASS.': 'e occhiali.  CENERE = VETRO.', 'Never drink rain.': 'Mai bere la pioggia.',
'Never melt the snow.': 'Mai sciogliere la neve.', 'No engines at night.': 'Niente motori di notte.', 'NEW ORLEANS': 'NEW ORLEANS', 'NIGHT': 'NOTTE', 'NO ANNOUNCEMENTS': 'NESSUN ANNUNCIO',
'NO ANSWER': 'NESSUNA RISPOSTA', 'NO COFFEE': 'NIENTE CAFFÈ', 'NO HEAT': 'NIENTE RISCALDAMENTO', 'NO POWER': 'NIENTE CORRENTE', 'NO ROOMS': 'NIENTE CAMERE', 'NO SIGNAL': 'NESSUN SEGNALE',
'NO SUITCASES': 'NESSUNA VALIGIA', 'NOBODY IS BRINGING FUEL': 'NESSUNO PORTA CARBURANTE', 'NOT CRASHED. STOPPED.': 'NON INCIDENTATE. FERME.', 'NOT FOR MONTHS': 'NON PER MESI',
'NOT THAT DAY': 'NON QUEL GIORNO', 'NOW THEY KNOW.': 'ORA LO SANNO.', 'NUTS': 'NOCCIOLINE', 'Not alone.': 'Non da solo.', 'ON TIME': 'IN ORARIO', 'ONE AMONG 12 000': 'UNA TRA 12.000',
'ORDER': 'SERVIZIO', 'OUT OF': 'FUORI', 'PAINKILLERS': 'ANTIDOLORIFICI', 'PARIS': 'PARIGI', 'PEOPLE': 'PERSONE', 'PEOPLE DIED': 'MORIRONO LE PERSONE', 'PERSON': 'PERSONA',
"PLEASE. DON'T OPEN IT.": 'TI PREGO. NON APRIRLA.', 'Please come home.': 'Per favore, torna a casa.', 'Please come.': 'Per favore, venite.', 'QUIET ZONE': 'ZONA SILENZIO',
'RADIO LOG': 'REGISTRO RADIO', 'REALLY DEAD.': 'MORTA DAVVERO.', 'REMEMBER IT.': 'RICORDATELA.', 'ROCK': 'ROCCIA', 'ROME': 'ROMA', 'RULE 1.': 'REGOLA 1.', 'RULE 2.': 'REGOLA 2.',
'RULE 3.': 'REGOLA 3.', 'RULE 1': 'REGOLA 1', 'RULE 2': 'REGOLA 2', 'RULE': 'REGOLA', 'RUNWAY 3 KM': 'PISTA 3 KM', 'SAVIOUR?': 'SALVATORE?', 'SEATS': 'SEDILI', 'SECURE WRAP': 'SECURE WRAP',
'SECURITY CHIEF': 'CAPO DELLA SICUREZZA', 'SILENCE': 'SILENZIO', 'SOME BAGS ARE LOST FOR A REASON': 'CERTE VALIGIE SI PERDONO PER UN MOTIVO', 'SOUND CARRIES 5 KM': 'IL SUONO ARRIVA A 5 KM',
'SUBSCRIBE': 'ISCRIVITI', 'SUBSCRIBED': 'ISCRITTO', 'SUITCASE 47': 'VALIGIA 47', 'SUITCASES': 'VALIGIE', 'SURVIVORS': 'SOPRAVVISSUTI', 'SURVIVORS — SOUTHERN CAMPS': 'SOPRAVVISSUTI — CAMPI DEL SUD',
'See you at 6 ♥': 'Ci vediamo alle 6 ♥', 'Survivors:': 'Sopravvissuti:', 'Survivors: fourteen.': 'Sopravvissuti: quattordici.', 'TERMINAL': 'TERMINAL',
'THE SKY STAYED CLOSED FOR A YEAR?': 'IL CIELO CHIUSO PER UN ANNO?', 'THE SUN.': 'IL SOLE.', 'THE “SOMETHING ELSE”': "L'«ALTRA COSA»", 'TONIGHT.': 'STANOTTE.',
'TOWER': 'TORRE', 'TOWER · STAFF ONLY': 'TORRE · SOLO PERSONALE', 'TWO LINES OF LIGHT': 'DUE FILE DI LUCE', 'VILLAIN?': 'IL CATTIVO?', 'VOLCANIC WINTER': 'INVERNO VULCANICO',
'WAIT FOR A PLANE': 'ASPETTARE UN AEREO', 'WARM TILL SPRING': 'AL CALDO FINO A PRIMAVERA', 'WATER': 'ACQUA', 'WE LAND': 'ATTERRIAMO', 'WET ASH = WET CONCRETE': 'CENERE BAGNATA = CEMENTO BAGNATO',
'WHAT DO YOU HOPE TO FIND?': 'COSA SPERI DI TROVARE?', 'WHAT HE REALLY DID': 'COSA HA FATTO DAVVERO', 'WHAT IF…': 'E SE…', 'WHAT ROOK SMELLED': 'COSA SENTIVA ROOK',
'WHAT WOULD YOU DO?': 'TU COSA FARESTI?', 'WHO GOES HOME?': 'CHI TORNA A CASA?', 'WHO?': 'CHI?', 'WINDOWS': 'FINESTRE', 'WINTER 1784': 'INVERNO 1784', 'WOOF!': 'BAU!',
'WORKING.': 'FUNZIONA.', 'Wear the scarf!': 'Metti la sciarpa!', 'YOU ARE HERE': 'TU SEI QUI', 'YOU CAN OPEN 3 SUITCASES.': 'PUOI APRIRE 3 VALIGIE.',
"YOU'D HAVE BEEN A NUMBER": 'SARESTI STATO UN NUMERO', "YOU'RE WRONG": 'TI SBAGLI', 'YOUR EXACT SIZE': 'PROPRIO LA TUA TAGLIA', 'do not drink the water': "non bevete l'acqua",
'if this letter finds you,': 'se questa lettera ti trova,', '— CAPTAIN ERIC MOODY, BA 9': '— COMANDANTE ERIC MOODY, BA 9', '“CLEARED TO LAND.”': '“AUTORIZZATI ALL\'ATTERRAGGIO.”',
'“ONE SURVIVOR. GATE 32.”': '“UN SOPRAVVISSUTO. GATE 32.”', '“SOMETHING ELSE…”': '“UN\'ALTRA COSA…”', '“WE HAVE A SMALL PROBLEM.': '“ABBIAMO UN PICCOLO PROBLEMA.',
'“WE KNOW YOU.”': '“VI CONOSCIAMO.”', '…HATING HIM.': '…A ODIARLO.', '…OR AN OFFER?': '…O UN\'OFFERTA?', '⇄  FOOD': '⇄  CIBO', '−25°C · ALONE': '−25°C · DA SOLO',
'−50°C OUTSIDE': '−50°C FUORI', '💬 TELL ME IN THE COMMENTS': '💬 SCRIVIMELO NEI COMMENTI',
'Day 41.  Convoy Delta asks:': 'Giorno 41.  Il convoglio Delta chiede:', 'Day 77.  Rescue asks again.': 'Giorno 77.  I soccorsi chiedono di nuovo.',
};
for (let w = 30; w <= 34; w++) D[`Week ${w}. One survivor.`] = `Settimana ${w}. Un sopravvissuto.`;
// табло вылетов (буквы перелистываются, только A–Z и пробел)
const FLAP = { 'THURSDAY': 'GIOVEDI', 'ON TIME': 'IN ORARIO', 'DELAYED': 'IN RITARDO', '2 HOURS': '2 ORE', 'CANCELLED': 'CANCELLATO', '08:05 HOME': '08:05 CASA', 'LANDED': 'ATTERRATO' };
globalThis.FLAP_TR = s => FLAP[s] ?? s;
const num = s => s.replace(/(\d),(\d{3})/g, '$1.$2');
const R = [
  [/^DAY (\d+)$/, m => 'GIORNO ' + m[1]], [/^Day (\d+)(\.?)$/, m => 'Giorno ' + m[1] + m[2]], [/^MONTH (\d+)$/, m => 'MESE ' + m[1]], [/^WEEK (\d+)$/, m => 'SETTIMANA ' + m[1]],
  [/^Week (\d+)(\.?)$/, m => 'Settimana ' + m[1] + m[2]], [/^(\d+) PLANES OUT$/, m => m[1] + ' AEREI PARTITI'], [/^(\d+) \/ 9 DAYS$/, m => m[1] + ' / 9 GIORNI'],
  [/^([\d,]+) FT$/, m => num(m[1]) + ' FT'], [/^(\d+) (KM|M|MIN)$/, m => m[0]], [/^1 400°C$/, m => m[0]],
];
const KEYS = Object.keys(D).sort((a, b) => b.length - a.length);
const cache = new Map();
function tr(s) {
  if (globalThis.NO_TR || typeof s !== 'string' || !/[A-Za-z]/.test(s)) return s;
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
