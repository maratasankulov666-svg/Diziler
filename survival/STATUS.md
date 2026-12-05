# Survival Stories (EN): состояние проекта и передача в новую сессию

Обновлено: 05.12.2026. История решений и старых тестов — `STATUS_ARCHIVE.md` (читать через grep, не целиком). **Правила экономии токенов — `TOKENS.md`, обязательны.**

## Что это
Второй канал пользователя, отдельный от DiziVizyon. Англоязычные анимированные истории выживания:
- форматы «What if it rained for 10 years?», «100 Days Trapped in…», «1 Year Inside…»;
- длинные видео по 30–60 минут;
- рассказчик за кадром, лица нет.

## Ориентиры (выбрал пользователь)
| Канал | Подписчики | Хит |
|---|---|---|
| [Your Other Life](https://youtube.com/channel/UCZw9yuzRJV5itMb60or5bcg) | 11,8 тыс. | «What If It Never Stopped Raining for 10 Years?», 1,2 млн |
| [Stick It Out](https://youtube.com/channel/UCEIa6uIuby6yeTlaC0dP34Q) | 2,2 тыс. | «Zombie Outbreak: 100 Days Trapped In A Supermarket», 188 тыс. |
| [One Year Inside](https://youtube.com/channel/UCWif7N1C2ptpoUOLYCB353A) | 41 тыс. | «Trapped In Walmart After Closing 1 Year», 4,4 млн |

- Разбор ориентиров: `README.md`. Кадры: `refs/*.jpg`. Списки видео: `refs/*.json`.
- Исходная находка: русский канал [Короче говоря](https://youtube.com/@koroche_go) (17 тыс. подписчиков, «Что, если…»).
- Исследование ниш: `../research/`.

## Решения и пожелания пользователя
- **Анимация (29.11): всё должно быть логично, анимация качественная и плавная, физика предметов работает правдоподобно** (падение, инерция, вес, контакт с полом и руками, без телепортаций и дёрганий). Фоны кодом из `styles/stick/bgai.js` приняты («да, пойдёт»).
- ~~Стиль A (палочный стикмен)~~ устарел. **Выбран стиль B** (28.11): широкая детальная нарисованная сцена, как в образце. Герой: круглая белая голова, жёлтая вязаная шапка, серое худи, ноги-палочки. Сцена генерируется целиком (Z-Image-Turbo).
- **Музыки нет**, только голос (как в образце).
- **Только бесплатно и только открытые проекты с GitHub.**
  - Браузерные сервисы с регистрацией не подходят: от Pollinations пользователь отказался.
  - Ключи и аккаунты не просить.
- **Озвучка: Qwen3-TTS** ([QwenLM/Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS)), так попросил пользователь.

## Как делаем эпизод сейчас (кратко; подробности в архиве)
- **Картинка — только кодом, без нейросетей:** движок `engine2/` (магазин `store3d.js`, улица `outdoor.js`/`lastman_out.js`, интерьеры `lastman_in.js`, аэропорт `airport.js`, телефон/инфографика `lastman_ui.js`/`ui.js`, эффекты `fx.js`, люди `people.js`, глубина `depth.js`). **Свод правил кадра `engine2/RULES.md` обязателен.**
- **Герой:** круглая белая голова, оливковая панама с фонарём, красный шарф, бирюзовая куртка, оранжевый рюкзак (эталон `refs/hero/hero_sheet_nanobanana.jpg`, код `engine2/hero.js` + `hero_base.js`). Жёлтая шапка отменена.
- **Голос:** клон Qwen3-TTS по эталонам настроения `tests/voice_v2/ref_*.wav` (story/tense/whisper/dark), в `script.py` куски `n(MOOD, text)`; персонажи — VoiceDesign-эталоны. Окружение `/home/user/.venvs/qwen`. Проверка Whisper ≥0,92.
- **Звук:** `engine2/sound.py` (процедурные SFX, эмбиент, -14 LUFS). Музыки нет.
- **Цепочка:** `script.py` → `tts.py` (~3 ч CPU) → `align.py` → `run_all.sh` (рендер ~35–55 мин) → `upload.md`. Образец — папка `videos/ep03_lastman/`.
- **Обложку** делает пользователь в Nano Banana (`styles/thumb/NANO_BANANA_PROMPTS.md`).

## Следующий шаг (новая сессия)
0. **30.11 ЭПИЗОД 3 СОБРАН: `videos/ep03_lastman/ep03.mp4` (1080p) и `ep03_phone.mp4` (720p), 24:07, 102 абзаца, 3697 слов, 154 сл/мин. Отправлен пользователю, ждём отзыв.**
   Сборка: `NARR=C python tts.py` (~3 ч на CPU) → `pipeline.sh` (ждёт озвучку → `align.py .96` → `run_all.sh`). Набор загрузки `upload.md` (главы с реальными тайм-кодами).
   Ловушка: рендер падал на `arc` с отрицательным радиусом — в `page.html` теперь страховка (радиус ≥0). Если часть рендера короче — смотреть `render_*.log`, перерисовать кусок (`render.js page out.mp4 30 t0 t1`) и склеить.
## Техника (проверено)
- **Ловушки:** не править .sh, пока он выполняется (bash читает файл по ходу и падает). Z-Image при «shopping mall» тянет в фото: помогает «flat 2D cartoon, cel shaded, bold ink outlines on everything». Генерация кадра ~7 мин, а при параллельном TTS ~15 мин; TTS 37 с текста ~45 мин при занятом CPU.
- **Видеокарты нет**: 4 CPU, ~15 ГБ RAM. Генерация на CPU.
- **Фоны**: `engine/background.py`.
  - SDXL-Turbo в bf16, ~25 с на кадр 1024×576.
  - В fp32 падает по памяти.
  - Людей SDXL-Turbo рисует плохо, поэтому только фоны без персонажей.
- **Герой**: `engine/stickman.py`, PIL, 8 поз, 5 лиц, режим силуэта.
- **Qwen3-TTS**: только в отдельном окружении `/home/user/.venvs/qwen`.
  - Пакет `qwen-tts` ломает основное `/opt/dizi-venv`: понижает transformers и huggingface-hub.
  - После установки в основное окружение нужно чинить так: `pip install "transformers>=5,<6" "huggingface-hub>=1.32,<2"`.
  - Модель `Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice`, ~25 с на фразу на CPU.
  - Годы словами («Year one») читает плохо, писать «Day three hundred».
- **Whisper**: faster-whisper в `/opt/dizi-venv`.
  - Путь к файлу не принимает (ошибка av). Подавать numpy-массив 16 кГц через librosa.
- **YouTube**:
  - видео скачать отсюда нельзя («Sign in to confirm you're not a bot»);
  - списки видео (yt-dlp `--flat-playlist`) и обложки i.ytimg.com работают.
- **vidIQ**: кредиты закончились.
- **Репозитории стилей**: `bash survival/tools/setup.sh` качает их в `survival/vendor/` (в git не попадает):
  - kaomei/stickman-video-director, стиль B4 Survival Thriller;
  - dsauce/stickman-kino;
  - sdxl_prompt_styler.
  - Запуск npm-кода из kaomei заблокировал классификатор безопасности.
- **Сборка видео**: `videos/test01_rain/render.py` (PIL → ffmpeg), ~4,5 мин на 34 с.
