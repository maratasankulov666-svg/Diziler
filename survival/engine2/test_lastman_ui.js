// Тест инфографики lastman_ui: 12 графиков по 3 секунды. frame(t): индекс = floor(t/3), lt = t % 3.
import { S } from './core.js';
import * as U from './lastman_ui.js';
export async function setup() { return { duration: 36 }; }
export function frame(t) {
  const i = Math.floor(t / 3), lt = t % 3, c = S.c; c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
  switch (i) {
    case 0: U.phoneScreen(t, lt, { title: 'Unknown', buzz: true, msgs: [{ from: 'unknown', text: 'Did you see it too?', at: .9 }, { from: 'me', text: 'Who is this?', at: 1.6 }, { from: 'unknown', text: 'You are the last one.', at: 2.2 }] }); break;
    case 1: U.viralVideo(t, lt, { from: 0, to: 40000000 }); break;
    case 2: U.newsTicker(t, lt, { text: 'All men have vanished' }); break;
    case 3: U.worldClock(t, lt, {}); break;
    case 4: U.jobBars(t, lt, {}); break;
    case 5: U.rewardCounter(t, lt, {}); break;
    case 6: U.proposalsCounter(t, lt, {}); break;
    case 7: U.cryoTank(t, lt, { babyYear: 26 }); break;
    case 8: U.folderProgram(t, lt, {}); break;
    case 9: U.dayCard(t, lt, 3, 'SURVIVOR LOG', 'DAY 30', 'ALONE'); break;
    case 10: { c.fillStyle = '#24402e'; c.fillRect(0, 0, 1920, 1080); U.hudLast(lt, { day: 12, men: 1, bounty: 5000000, changed: { bounty: 1.8, day: 0.2 } }); break; }
    case 11: U.dnaScan(t, lt, { sub: 'NO Y CHROMOSOME' }); break;
  }
}
