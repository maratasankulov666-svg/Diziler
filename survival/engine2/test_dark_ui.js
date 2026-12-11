// Тест инфографики dark_ui: каждая графика в слоте по 12 с. frame(t): индекс = floor(t/12), lt = t % 12.
import { S } from './core.js';
import * as U from './dark_ui.js';
export const NAMES = ['hudDark', 'globe', 'tambora', 'svalbard', 'rules', 'clock', 'siffre', 'lampMath', 'thermo', 'thermo:compost', 'snowLoad', 'battery', 'coWarning', 'vitaminD', 'morse', 'notebook', 'notebook:agnes', 'logbook', 'mineMap', 'commentQ', 'subscribe', 'dayCard'];
export async function setup() { return { duration: NAMES.length * 12 }; }
export function frame(t) {
  const i = Math.floor(t / 12), lt = t % 12, c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  switch (NAMES[i]) {
    case 'hudDark': { c.fillStyle = '#10161f'; c.fillRect(0, 0, 1920, 1080); const g = c.createLinearGradient(0, 600, 0, 1080); g.addColorStop(0, '#2a3342'); g.addColorStop(1, '#d8e4f0'); c.fillStyle = g; c.fillRect(0, 600, 1920, 480);
      U.hudDark(lt, { day: lt > 3 ? 31 : 30, temp: lt > 5 ? -20 : -5, lamps: lt > 7 ? 4 : 12, people: lt > 9 ? 4 : 2, changed: { day: 3, temp: 5, lamps: 7, people: 9 } }); break; }
    case 'globe': U.globe(lt, {}); break;
    case 'tambora': U.tambora(lt, {}); break;
    case 'svalbard': U.svalbard(lt, {}); break;
    case 'rules': U.rules(lt, { hi: lt > 6.5 ? 2 : -1, strike: lt > 9 ? 0 : -1, strikeAt: 9 }); break;
    case 'clock': U.clock(lt, {}); break;
    case 'siffre': U.siffre(lt, {}); break;
    case 'lampMath': U.lampMath(lt, {}); break;
    case 'thermo': U.thermo(lt, {}); break;
    case 'thermo:compost': U.thermo(lt, { mode: 'compost' }); break;
    case 'snowLoad': U.snowLoad(lt, {}); break;
    case 'battery': U.battery(lt, {}); break;
    case 'coWarning': U.coWarning(lt, {}); break;
    case 'vitaminD': U.vitaminD(lt, {}); break;
    case 'morse': U.morse(lt, {}); break;
    case 'notebook': U.notebook(lt, {}); break;
    case 'notebook:agnes': U.notebook(lt, { mode: 'agnes' }); break;
    case 'logbook': U.logbook(lt, {}); break;
    case 'mineMap': U.mineMap(lt, {}); break;
    case 'commentQ': U.commentQ(lt, {}); break;
    case 'subscribe': U.subscribe(lt, {}); break;
    case 'dayCard': U.dayCard(lt, lt, 12, 'THE DARK', 'DAY 1', 'THE SUN IS GONE'); break;
  }
}
