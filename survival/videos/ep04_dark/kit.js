// Набор для раскадровки ep04 «What If the Sun Never Rose for 10 Years?»: всё для part1..part4 одним импортом.
// Правила кадра: engine2/RULES.md. Локации: DOUT (улица, engine2/dark_out.js), DIN (интерьеры, dark_in.js), DUI (инфографика, dark_ui.js),
// персонажи: DC (dark_cast.js: agnes/mila/tomas/lantern/bust/heroD, DCAST).
export * from '../ep03_lastman/kit.js';
import * as DOUT from '../../engine2/dark_out.js';
import * as DIN from '../../engine2/dark_in.js';
import * as DUI from '../../engine2/dark_ui.js';
import * as DC from '../../engine2/dark_cast.js';
export { DOUT, DIN, DUI, DC };
