# engine3 — «кино-2D» (тест 23.12)
Плоские герои с чистым контуром, но настоящий свет, глубина и игра. Рендер: `node engine2/render.js "engine3/page.html?scene=<scene.js>" out.mp4 30 t0 t1` (тот же render.js; WebGL2 через SwiftShader).
- `gl.js` — WebGL: небо, Луна с кратерами, горы, озеро с отражением, снег (шейдер `bg`), освещение героев костром и Луной по карте нормалей (`layer`), огонь (`fireQ`), горящий билет (`ticketQ`), размытие слоёв (`blur`), свечение + цветокоррекция (`end`). Огонь зеленеет через `green`/`fcol`.
- `paint.js` — рисовальщик сразу в две карты (цвет + нормали): `ell`, `shape`, `limb`; ключи `K(t, [[время, значение, 'back'|'out'|'lin']])`, плавный шум `nz` (без дрожания).
- `cast.js` — `gosha`, `ada`, `voss`, `person(i)`. Голова-глобус: `f:{yaw 0 анфас…180 спина, pitch, look, lid, low, brow[Л,П], ang, mouth{open,wide,round,curve,skew}}`. Руки: `{to:[x,y], hand:'relax|open|fist|point|pinch', rot}`; `gait(u)` — шаг без скольжения (u = x / (214·s)).
- Пример сцены: `videos/test_e3/scene.js` (7 планов, губы Воронова по буквам из words.json).
Проверка: `--frames t1,t2 <новая папка>`. Кадр ≈ 1–2 с; 25 с видео — 4 процесса параллельно.
