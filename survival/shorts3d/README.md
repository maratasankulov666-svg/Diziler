# shorts3d: 3D-шортсы «2D-персонажи в 3D-мире» (Remotion + three.js)

Стиль как у примеров из рилса Segment Zero: плоский герой-карточка в объёмном мире, контур, размытие фона, свечение, цветокоррекция.

**Основа** — открытый скилл [fahniazz/claude-shorts-skills](https://github.com/fahniazz/claude-shorts-skills) (`cartoon-3d-short`, лицензия MIT, текст в `src/lib/LICENSE_cartoon3d`). Из него взяты модули `src/lib/`:
- `toon.ts` — рисованные персонажи;
- `ink.ts` — контур;
- `lensblur.ts` — глубина резкости;
- `grade.ts`, `shade.ts`, `cardshade.ts` — цветокоррекция и затенение.

**Своё:**
- `src/world.ts` — локации: магазин, парковка с северным сиянием, комната отдыха, водонапорная башня;
- `src/story.ts` — раскадровка, каждый план привязан к слову озвучки;
- `src/Short.tsx` — пост-обработка, субтитры, карточки, надписи KNOCK, призыв в конце.

В `toon.ts` добавлена панама героя с налобным фонарём: `hat: "bucket"`, включение через `setLamp`.

## Сборка с нуля в новой сессии
```bash
cp -r survival/shorts3d /home/user/sz && cd /home/user/sz && npm install      # версии закреплены (three 0.170, postprocessing 6.36.6)
cp ../Diziler/survival/videos/short01_blackout/words.json src/data/words.json
cp ../Diziler/survival/videos/short01_blackout/mix.wav public/   # не обязательно
node stills.mjs out/s 100,400,900 0.3          # контрольные кадры
node render.mjs out/full_silent.mp4 all 1 4     # ~1 ч на 4 ядрах (≈2 с на кадр)
ffmpeg -i out/full_silent.mp4 -i ../Diziler/survival/videos/short01_blackout/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out.mp4
```

**Озвучка:** `survival/videos/short01_blackout/tts.py` (Qwen3-TTS, клон голоса A, ~10 мин на CPU) → `align.py 1.06` → `words.json`. Окружение: `python3 -m venv /home/user/.venvs/qwen && pip install qwen-tts faster-whisper librosa soundfile`.

**Звук:** `sfx.py` → `python ../../engine2/sound.py .` → `mix.wav` (голос + процедурные эффекты + тихая подложка, −14 LUFS).

## Ловушки
- **Узкий вертикальный кадр.** Горизонтальный угол обзора всего ~23°: камера должна смотреть прямо на героя, иначе он выпадает из кадра.
- **Повторяющиеся слова.** `B(beat, "the")` берёт ПЕРВОЕ вхождение слова в строке. Для частых слов указывать номер: `B(12, "The", 2)`.
- **Тёмные сцены.** Фонарь = `pool` (подсветка зоны в шейдере) + `beam` (конус света). У пресета `dark` короткий туман, поэтому для съёмки сверху нужно `fogFar: 160`.
- **Лежащий герой.** `flat: true` + `roll`; карточку класть выше подушек.
- **Битые кадры при renderMedia.** При рендере в несколько потоков ~20% кадров выходят «плиткой» (картинка повторена 5 раз по вертикали, без субтитров). renderStill рисует те же кадры правильно. Как чинить: `python detect_bad.py out/full_silent.mp4 bad.txt` → `node fix.mjs out/fix <кадры через запятую>` (в 3 потока) → `ffmpeg -i out/full_silent.mp4 out/all/%05d.png` → скопировать `out/fix/*.png` поверх → собрать заново (`-framerate 30 -crf 17`) → прогнать detect ещё раз (должно быть 0).
