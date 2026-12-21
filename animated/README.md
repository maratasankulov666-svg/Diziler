# animated/ — движок «2D-персонажи в 3D-мире» (из github.com/mromidev/claude-animated-shorts, MIT)

Проект Remotion + three.js. Шаблон автора — `src/videos/bridge/` (его ролик про мост, для сравнения стиля),
наш первый ролик — `src/videos/dance/` («Танцевальная чума 1518», Гоша шортс, эп. 3).

## Установка (в новой сессии)
    cd animated && npm i      # node_modules не в git

## Файлы ролика (src/videos/dance/)
- `story.ts` — планы (SHOTS по кадрам слов из words.json), камеры CAMS, размытие DOF, удары HAMMER, места (STAGE, WELL, TROF…).
- `build.ts` → `buildSquare` — Страсбург: площадь, южная улица, ратуша гильдий со сценой, колодец, собор с розой и шпилем, холм с часовней св. Вита.
- `cast.ts` → `stage(id, t, cam)` — кто где стоит/танцует в каждом плане.
- `toon.ts` — рисовка персонажей: режим `dance`, выражения yawn/sleep/tired/wild, береты/капюшоны, барабан/дудка/«держат», табличка-запрет, Z, нимб, пар.
- остальное (ink, lensblur, grade, lights, shade, cardshade, paint, Bridge.tsx) — внешний вид автора без изменений.

## Команды (из animated/)
- кадры для проверки: `REMOTION_TMP=/home/user/rtmp COMP=DanceShort node scripts/bridge-stills.mjs out/d/x_ 100,500 0.5`
  (~6 с на кадр без видеокарты, swangle) → лист: `python3 scripts/sheet.py out/s.jpg out/d/x_*.jpg`
- видео: `TEMP=/home/user/rtmp TMP=/home/user/rtmp npx remotion render src/index.ts DanceShort out/dance_video.mp4 --codec h264 --crf 17 --concurrency=1 --gl=swangle --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
  (только 1 поток! ~3,5 с на кадр: минутный ролик ≈ 2 ч; лучше scripts/render_chunks.sh)
- звук: `gosha_shorts/videos/ep03_dance/sound.py` (своя музыка на синтезаторах из `audio/`), затем master.sh.

## Ловушки
- Kenney-модели (kenney.nl) из контейнера не качаются (403) — деревья рисует build.ts сам, остальное не нужно.
- Карточка лежащего человека: `roll: -Math.PI / 2` (с +π/2 голова уходит за кадр влево).
- Ширина кадра 9:16 мала: на 5 м видно лишь ±1 м по горизонтали — двоих в кадре ставить ближе друг к другу или камеру дальше.
- Плоскости-фасады поверх коробок сдвигать на 0,1 м (иначе мерцание) и следить за порядком вершин (нормаль к камере).

**Ловушка (21.12):** `--concurrency=4` с `--gl=swangle` даёт ~10% битых кадров (размноженные дома, нет персонажей) — случайно, в любом месте. Рендерить только `--concurrency=1` (по скорости то же самое). `render_chunks.sh` берёт `CONC`, по умолчанию 1. После рендера проверять видео на одиночные «выпадающие» кадры (скачок разницы с соседями).
