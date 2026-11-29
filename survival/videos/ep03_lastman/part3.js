import { W, H, flat, pan, push, hero, OUT, IN, UIX, CAST, S, lerp, clamp, eOut } from './kit.js';
export function part3(X) {
  const { A, P0, PE, AT, fx, shot } = X; const T0 = P0(50);
  const L = [
    t => IN.hotelSuite(t, { actors: st => { IN.heroAt3(60, 200, { st, view: 'front' }); IN.personAt3(-80, 120, CAST.lena, { st }); } }),
    t => IN.serviceCorridor(t, { cart: { x: -30, z: 500, speed: 0 }, actors: st => { IN.heroAt3(60, 250, { st, view: 'back' }); } }),
    t => IN.diner(t, { actors: st => { IN.heroAt3(60, 250, { st, view: 'back' }); } }),
    t => IN.gasShop(t, { actors: st => { IN.heroAt3(60, 250, { st, view: 'back' }); } }),
    t => IN.farmKitchen(t, { season: 'winter', actors: st => { IN.heroAt3(60, 250, { st, view: 'back' }); } }),
    t => IN.motelRoom(t, { actors: st => { IN.heroAt3(60, 250, { st, view: 'back' }); } }),
    t => { const r = OUT.highway(t, {}); },
    t => OUT.billboard(t, {}),
    t => OUT.roadNight(t, {}),
    t => OUT.farm(t, { season: 'summer' }),
    t => OUT.gasStation(t, {}),
    t => OUT.motelLot(t, {}),
  ];
  L.forEach((f, i) => shot(T0 + i * 3, (lt, d, t) => f(t)));
}
