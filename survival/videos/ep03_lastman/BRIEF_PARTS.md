# Бриф раскадровщику ep03 (часть N)

Ты пишешь `videos/ep03_lastman/partN.js` — раскадровку своей части эпизода «Every Man on Earth Disappeared. Except You.»
(2D-анимация кодом на canvas 1920×1080, всё детерминировано от времени t). Корень работы: /home/user/Diziler/survival.
Меняй ТОЛЬКО свой partN.js (и можешь создать propsN.js для своих мелких предметов). Не коммить.

## Прочитай сначала
- `engine2/RULES.md` — обязательные правила кадра (глубина, перспектива, физика, логика, звук). Брак = переделка.
- `videos/ep03_lastman/scene.js` — как части подключаются: `export function partN(X)`, где `X = { A, P0, PE, AT, fx, shot, hudAt, resAt, noSubAt, WORDS, has }`.
  - `shot(t0, (lt, d, t) => {...}, {tr:'whip'|'flash'|'dip', dir})` — план с момента t0 до следующего плана; lt — время внутри плана, d — длина.
  - `A(word, p, n)` — время n-го слова `word` (нижний регистр, без знаков) в абзаце p; `P0(p)`/`PE(p)` — начало/конец абзаца; `AT(p, f)` — доля абзаца.
  - `fx(t, kind, gainDb, arg)` — звук. Виды: whoosh hit riser clank thud step zap glass buzz powerdown ignite shutter ping pop tick stamp drip knock chain cart heartbeat wind sparkle beep radio static flap groan rumble jet steps crunch cough click door engine motor engine_start pour film; эмбиент `fx(t,'amb:dark|night|wind|calm|crowd|hall|store|fire|none')`; подложка `fx(t,'mus',0..1)`.
  - `resAt(t, {day, men, bounty})` — HUD слева сверху (DAY / MEN / BOUNTY), `resAt(t, null)` — скрыть. Не используй `hudAt`.
  - `noSubAt(a, b)` — без субтитров (для карточек DAY).
- `videos/ep03_lastman/kit.js` — всё для сцен одним импортом: `import { ... } from './kit.js'`. Там: `flat/pan/push` (2D-план с живой камерой), `closeUp`, `card` (карточка DAY на чёрном), `hero`, `crowd/personDraw/look`, `stage/ground`, `ballistic/spring`, `OUT` (улица: engine2/lastman_out.js), `IN` (интерьеры: engine2/lastman_in.js), `UIX` (телефон, счётчики, инфографика: engine2/lastman_ui.js), `CAST` (внешность Лены, чиновницы, кассирши, учёной, Виктора — всегда бери оттуда).
- Прочитай заголовки и опции нужных функций в `engine2/lastman_out.js`, `engine2/lastman_in.js`, `engine2/lastman_ui.js`, `engine2/hero.js` (hero(X,Y,R,o): Y — ноги, R — радиус головы; o.view front|side|back, facing, mood worried|scared|happy|determined|tired|neutral, look, armL/armR, legL/legR, lamp, beam, vel).
- Образец готовой части прошлого эпизода: `videos/ep02_airport/part1.js` (стиль кода, плотность планов).
- Тексты абзацев: `videos/ep03_lastman/paras.json`, говорящие: `segs.json`. Подсказки планов: `videos/ep03_lastman/SHOTS.md`.

## Герой и мир
- Герой (2-е лицо, «you») — всегда `hero()` канала: панама с фонарём, красный шарф, бирюзовая куртка, оранжевый рюкзак. Он спелеолог; после главы с Леной у него короткая кривая стрижка (под панамой не видно — ок).
- Мир — только женщины (`crowd(...{sex:'f'})`, `personDraw` с `look(i, seed, 'f')`). Мужчин нет нигде, кроме героя, экипажа Виктора на острове/в подлодке.
- Непрерывность: время суток, погода, одежда, транспорт (пикап Лены), HUD — совпадают между планами.

## Темп и качество
- План 2–4 с, на каждую фразу — свой план. В каждом плане — действие (движение героя/людей/предметов, свет, частицы), живая камера (`flat` с hand, hits на событиях).
- Крупный план лица на эмоциональных фразах; инфографика (`UIX.*`) на цифрах; телефон на сообщениях.
- Звук на каждое видимое событие.
- Глубина: всё на разных глубинах — через `stage()` / готовые функции локаций (они сами сортируют, люди передаются через их опции/actors).

## Проверка (обязательно)
Тайминги пока черновые: страница с `&fake=1` берёт `words_fake.json`.
`cd /home/user/Diziler/survival && node engine2/render.js "engine2/page.html?scene=videos/ep03_lastman/scene.js&fake=1&qa=1" --frames <по кадру на каждый твой план, середина плана> <твоя папка в /tmp/claude-0/-home-user-Diziler/0f8ccadc-cf42-52a8-bc3f-0190f2c8e898/scratchpad/>`
Собери лист кадров (`ffmpeg -pattern_type glob -i '<dir>/*.jpg' -vf "scale=480:-1,tile=5x6"`), посмотри Read-ом, исправь по RULES.md (ошибки глубины, парящие предметы, неверный масштаб, пустые кадры, нелогичность, ERR/QA-строки). Минимум 2 круга.
Чтобы не ждать чужие части: scene.js вызывает part2/3/4 только если есть их абзацы — твоя часть должна работать сама (если другие файлы ещё пустые-заглушки, это нормально).

## Отчёт куратору (коротко)
Сколько планов, путь к листу кадров, перед какими абзацами стоит карточка DAY (индексы — нужны для пауз в озвучке), что сомнительно.
