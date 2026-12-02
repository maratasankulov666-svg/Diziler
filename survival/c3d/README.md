# c3d — мультшортсы «2D-герой в 3D-мире» (three.js + Remotion)

Основа: открытый навык **cartoon-3d-short** (MIT: © 2026 Mr omi — mromidev/claude-animated-shorts; шаблоны кода — github.com/fahniazz/claude-shorts-skills, © 2026 Fahni; тексты лицензий рядом).
Из него взяты пост-обработка и рисовка: обводка тушью (`ink.ts`),
размытие глубины (`lensblur.ts`), цветокоррекция (`grade.ts`), двухтоновый свет (`shade.ts`), освещённые карточки
персонажей (`cardshade.ts`), API рисования `Pen` (`toon.ts`). Пример автора — `src/videos/bridge/`.

Наше: `src/videos/desert/` — шортс №1 канала выживания «Don't Save Your Water»:
- `toon.ts` — + наш герой `HERO` (панама с фонариком, красный шарф, бирюзовая куртка, оранжевый рюкзак, пластырь),
  вид со спины (`back`), бутылка (`["bottle", уровень]`), глоток (`["sip", уровень]`), пот (`sweat`);
- `world.ts` — пустыня (дюны, дорога, столбы с проводами, месы, камни, кактусы, машина с капотом, 19 бутылок), небо/звёзды/луна;
- `story.ts` — 12 планов, привязка к словам `words.json` (Whisper), камера: проезды smootherstep, наезды, удары;
- `lights.ts` — день (пустыня), закат, ночь.

## Как собрать (CPU, без видеокарты)
```bash
cd survival/c3d && npm i                         # remotion 4, three 0.170.0, postprocessing 6.36.6, @react-three/postprocessing 3.0.4
npx remotion bundle src/index.ts --out-dir build
./stills.sh DesertShort out/st/x 100,400 0.5     # контрольные кадры
npx remotion render build DesertShort out/desert_silent.mp4 --scale 1 --concurrency 3 --timeout 900000 --crf 17
```
- WebGL только через `swangle` (в `remotion.config.ts`); `angle`/`swiftshader` падают «Error creating WebGL context».
- Скорость: ~1,6 с на кадр 1080×1920 при 3 потоках (55 с ролика ≈ 45 мин). Пример «мост» тяжелее (~11 с/кадр при 540×960).
- `--concurrency 4` + маленький таймаут → TimeoutError; ставить `--timeout 900000`.
- Голос и звук: `survival/videos/short01_desert/` (`tts.py` → `align.py` → `sfx.py` → `mix.wav`), затем
  `ffmpeg -i out/desert_silent.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest out.mp4`.

## Правила навыка, которые стоит держать (сжато)
- Сценарий: крючок-парадокс в 1-й фразе → обстановка → 3–6 шагов эскалации → «Wait…?» → **«You see,»** → бытовая аналогия → ироничная развязка, конец на последнем слове. ~3,7 слова/с.
- Картинка: каждая фраза иллюстрируется буквально; тёплый свет + синие/фиолетовые тени; чёрный контур на 3D; размытие фона на крупных планах.
- Камера: склейка только при смене места, остальное — плавный проезд 18–40 кадров, на удержании всегда медленный наезд, крен 4–5°, удары с затуханием за 7 кадров.
- Предметы появляются «входом» (падают/въезжают), никогда не возникают из воздуха.
