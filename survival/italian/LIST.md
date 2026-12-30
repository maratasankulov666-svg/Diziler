# Итальянский канал: переозвучка готовых эпизодов (решение 18.12.2026)

Идея пользователя: отдельный канал на итальянском (меньше конкуренции, активная аудитория).
Новую анимацию не делаем: берём наши готовые EN-эпизоды, переводим сценарий, озвучиваем
Fish Audio S3 Pro (`tools/fish_tts.py`) и **заново собираем ролик из исходников** под итальянскую
дорожку (итальянский длиннее английского на 15–20 %, сцены должны лечь под голос). Готовых `.mp4`
в git нет. Если старый эпизод не собирается и починка дорогая — остановиться и попросить у
пользователя готовый ролик (запасной путь: Demucs отделяет голос от музыки).

Порядок: **один эпизод — одна новая сессия.** Пользователь пишет «итальянский, ролик N».

## Что делать в каждой сессии
1. Прочитать `survival/TOKENS.md` и этот файл.
2. Проверить, что эпизод собирается (тестовый рендер 1–2 мин, `?fake=1`, если есть).
3. Перевести `script.md` на итальянский (живой разговорный язык, фразы 5–7 слов) → `script_it.md`.
4. Озвучка Fish Audio S3 Pro → проверка Whisper → `words_it.json`.
5. Английские надписи в кадре заменить на итальянские (DAY → GIORNO, YEAR → ANNO).
6. Сборка 1080p + версия для телефона, загрузка на gofile, ссылка пользователю.
7. Название, описание, теги на итальянском (с переводом на русский), в описании — «versione originale»
   со ссылкой на EN-канал, атрибуция музыки. Обложка — та же, число по-итальянски («10 ANNI»).
8. Отметить в таблице ниже, коммит, слияние в `main`.

## Как сделан эпизод 1 (повторять для следующих)
- Перевод: `make_it.py` → `segs_it.json`/`paras_it.json` (те же куски, что `segs.json`). Озвучка `tts_it.py` (Fish S3 Pro, теги настроения на английском, Whisper `small` it; «низкие» оценки бывают из-за цифр — это не ошибка), ~35 мин. Склейка `align_it.py 1.0` → `it/voice.wav`, `it/words.json` (~10 мин).
- Сцена: `scene.js?lang=it` — грузит `it/words.json`, тайминги слов по доле позиции в EN-абзаце (точно по абзацам). Надписи в кадре — `it_text.js` (перехват fillText/measureText: словарь + шаблоны + «печатная машинка»), список строк собран рендером всего эпизода.
- Эп. 4: лимит шлюза Fish 5/мин общий на все сессии — итальянские эпизоды озвучивать по очереди; `tts_it.py` с `tries=1` и паузой 62 с при 429. Список надписей кадра — `engine2/collect_text.js` (рендер EN с перехватом текста). Голоса персонажей эп. 4 — в `ep06_insects/upload_it.md`.
- Эп. 6: кассирша «yidaliyu» `d460c3fffc83496f8f40526d212649df`, Виктор — Narratore Calmo с радиофильтром. Тексты в сообщениях телефона переводятся ДО переноса строк (`globalThis.TR_TEXT` в `it_text.js`, `wrapText` в `lastman_ui.js`), иначе перенос режет фразу на непереведённые куски. Проверка надписей: сборщик всех fillText по эпизоду с шагом 0,2 с. Fish-шлюз общий для сессий: итальянские эпизоды озвучивать по очереди; `fish_tts.py` теперь ждёт при 429.
- Голоса (без клонов реальных людей; «Guyzo» — самый популярный, но это клон ютубера): рассказчик Italian `b525ef2064b549189d4ab19715da62c4`, женщина Italian `88fd721006f4465f9c99f45bcbdef3dd`, Narratore Calmo `130bd00e5d89470bb0352d20b8c4bf8b`, Catera `d17f68089d2f4e7b81ee3ffbfeb13f2a`, Giorgia `6edde7ee3b284cce80f0c06d8b0014e9`.

- Ep. 2: шлюз Fish делится между сессиями — итальянские эпизоды делать по очереди; при 429 ждать «Retry after» (в `tts_it.py` ep01v2).

## Отзывы зрителей
- 22.12, эп. 3 (океан): «ma perché il padre deve avere un accento da meridionale?» (почему у отца южный акцент?). Голос «Anziano Italiano» (`93bb9a05…`) с южным акцентом. Пользователь считает это изюминкой: акцент оставить, отвечать на такие комментарии с юмором. Следить, будут ли жалобы.

## Список (все исходники в `main`, `survival/videos/`)
| № | Папка | EN-название | Итальянское название (вариант) | Длина | Статус IT |
|---|---|---|---|---|---|
| 1 | `ep04_sun` | What If the Sun Went Out for 10 Years? | E se il Sole si spegnesse per 10 anni? (А если бы Солнце погасло на 10 лет?) | 19:33 | **готов 18.12: 22:02, https://gofile.io/d/BC8mpaHD** (1080p + телефон), `upload_it.md`, сборка `run_all_it.sh` |
| 2 | `ep01v2` | What If the Power Went Out for 10 Years? (блэкаут, застрял в супермаркете) | E se la corrente sparisse per 10 anni? (А если бы электричество пропало на 10 лет?) | 20:07 | **готов 18.12: 21:21, https://gofile.io/d/1czRnhRm** (1080p + телефон), `upload_it.md`, сборка `run_all_it.sh` (метрические единицы, голоса Марта/Ройс) |
| 3 | `ep05_ocean` | What If the Ocean Drained Away? (1 Year) | E se l'oceano si prosciugasse? (А если бы океан высох?) | 18:17 | **готов 18.12: 20:27, https://gofile.io/d/RP2x1xyh** (1080p + телефон), `upload_it.md`, сборка `run_all_it.sh`; голоса: Томас «Anziano Italiano» `93bb9a05163d43878dae42c6261bb758`, Бранок «Uomo Anziano Deciso» `be5c7b58029f4966b99e154702281191` |
| 4 | `ep06_insects` | What If Every Insect Became 100 Times Bigger? | E se ogni insetto diventasse 100 volte più grande? (А если бы каждое насекомое стало в 100 раз больше?) | 20:32 | **готов 18.12: 23:58, https://gofile.io/d/RmcIDG5W** (1080p + телефон), `upload_it.md`, сборка `pipeline_it.sh` (озвучка → склейка → рендер → загрузка) |
| 5 | `ep02_airport` | You Were Left Behind in an Airport for 1 Year | Sei rimasto bloccato in un aeroporto per 1 anno (Ты застрял в аэропорту на год) | 20:57 | **готов 18.12: 23:38, https://gofile.io/d/uaOCl719** (1080p + телефон), `upload_it.md`, сборка `run_all_it.sh`; голоса: Хенрик «Uomo Anziano Deciso», Далтон «Voce Uomo Coinvolgente», пилот Catera; табло — `globalThis.FLAP_TR` в `engine2/airport.js` |
| 6 | `ep03_lastman` | Every Man on Earth Disappeared. Except You. | Tutti gli uomini sono spariti. Tranne te. (Все мужчины исчезли. Кроме тебя.) | 24:07 | **готов 19.12: 25:34, https://gofile.io/d/AO0522C4** (1080p + телефон), `upload_it.md`, сборка `run_all_it.sh` |
| 7 | `s01_nospin` | The Earth Stopped Spinning, серия 1 + шортс-трейлер (сериал из 5 серий, готова 1-я) | La Terra ha smesso di girare (Земля перестала вращаться) | 6:41 + 0:42 | **готов 18.12: серия 1 7:48 + шортс 0:48, https://gofile.io/d/aaZvItdV** (1080p + телефон + шортс), `upload_it.md`, сборка `build_it.sh`; серии 2–5 делать на итальянском вместе с EN |
| 8 | `ep08_moon` | What If the Moon Started Falling? (1 Year) | E se la Luna iniziasse a cadere? (1 anno) (А если бы Луна начала падать?) | 12:45 | **готов 22.12: 12:44, https://gofile.io/d/rGiycFQC** (сделан сразу на трёх языках), `videos/ep08_moon/upload.md` |
| 9 | `ep12_yoops4` | 000 / Город чисел (Yoops 4) | E se tutti avessero un NUMERO sulla testa… e il tuo fosse 000? (А если бы у всех было число над головой… а у тебя 000?) | 23:34 | **готов 28.12: https://gofile.io/d/PpYvvndt** (1080p, шортс, обложка, тексты). Без перерендера: готовая EN-серия + дорожка IT + субтитры + плашки глав, `dub/it_channel.py`, `upload_it.md`; вывески и газета в кадре остались английскими |
| 10 | `ep11_yoops3` | Падаешь вверх / What If You Fell UP (Yoops 3) | E se cadessi verso l'ALTO… e la MAMMA dicesse che succede a TUTTI? (А если бы ты падал ВВЕРХ… а МАМА сказала, что так у ВСЕХ?) | 11:17 | **готов 29.12: https://gofile.io/d/iwC6gbDz** (1080p, шортс, дорожки EN RU ES DE FR PT, субтитры srt, 3 обложки, страница текстов). `dub/it_channel.py` + `publish_page.py` |
| 11 | `ep10_animals` | What If You Got the POWER of Every ANIMAL You TOUCH? (Yoops 2) | E se avessi il POTERE di ogni ANIMALE che TOCCHI? (А если бы ты получал СИЛУ каждого ЖИВОТНОГО, до которого дотронулся?) | 16:55 | **готов 30.12: https://gofile.io/d/7j0QvBKK** (1080p, шортс, дорожки EN RU ES DE FR PT, субтитры srt, 3 обложки, страница текстов). Лёгкая уникализация: кадр крупнее на 4 %, цвет теплее. `dub/it_channel.py`, `dub/it_srt.py`, `publish_page_it.py`; исходники EN у сессии «Рендер видео toi-histoire» |
| — | `ep04_dark` | What If the Sun Never Rose for 10 Years? | — | 21:19 | пропустить: тот же сюжет, что №1 (переделка «Солнца») |

Не брать: `ep07_cruise` (только сценарий, не собран), `ep01_blackout` (первая версия эп. 1, заменена `ep01v2`),
`test*`, `short*` (кроме шортса `s01_nospin`), русский канал (`ru_channel/`) и «Гоша шортс» — сюжеты по чужим англ. хитам.

## Название и описание канала (18.12: выбрано **Sopravvivi**, оформление `styles/channel/CHANNEL_BRAND_IT.md`)
Варианты: **Sopravvivi** (рекомендую; «Выживи»), E se…? («А если…?»), Sopravvivi se puoi («Выживи, если сможешь»), 10 Anni Dopo («10 лет спустя»).
Описание (IT): «E se il Sole si spegnesse? E se l'oceano sparisse in una notte? Qui vivi in prima persona gli scenari più estremi: un omino, un mondo impazzito e una sola domanda — riusciresti a sopravvivere? Ogni episodio è una storia di sopravvivenza giorno per giorno, dal primo giorno fino a 10 anni dopo, con scienza vera e scelte difficili. Iscriviti e scopri quanto resisteresti tu.»
Дальше: аватар и шапка в стиле обложек (стикмен, без лишнего текста).

## Шортсы-тизеры (19.12.2026, готовы все 7)
`italian/shorts/`: `build_short.py` + план `sNN_*.json` на эпизод (реплики, голоса, моменты эпизода). Крючок в 1-ю секунду,
планы 1,5–3 с из готового IT-эпизода (`?nosub=1` убирает субтитры эпизода), крупные субтитры, вопрос-заголовок сверху,
обрыв на главной тайне + «Episodio completo sul canale». 40–49 с, 1080x1920. Тексты для загрузки: `shorts/UPLOAD.md`.
Видео в `italian/shorts/out/` (не в git; пересобрать одной командой). 19.12 gofile был недоступен из контейнера — файлы отправлены в чат.

## 29.12: итальянский канал становится мультиязычным
Пользователь: Yoops не даёт показов, те же видео на итальянском канале набирают просмотры, расширенные функции открыты. Новые ролики выходят СНАЧАЛА на итальянском канале: итальянский звук вшит, картинка чистая (без вшитых итальянских субтитров и плашек, они мешают другим языкам), остальные дорожки вместе с АНГЛИЙСКОЙ отдельными mp3, 3 обложки для A/B. gofile из контейнера не скачивается: просить исходники у сессии-автора (filebin.net).
