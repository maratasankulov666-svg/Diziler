# Оформление канала историй выживания

## Название: **Days Survived** (выбрано 29.11, ник @DaysSurvived)

## Описание канала (EN)
What if the power went out for 10 years? What if you were trapped in a supermarket after closing, forever?

Days Survived is animated survival stories that put YOU in the middle of the disaster. Every episode follows our hero day by day — through blackouts, storms, empty cities and impossible choices — with real survival science woven into the story: how to find clean water, stay warm, ration food and outlast everyone else.

🗓 New story every week
🔦 Day-by-day survival, from Day 1 to Year 10
💬 Tell us in the comments: what would YOU do?

Subscribe and see how long you would last.

## Короткое описание (на русском, для себя)
Анимированные истории выживания: «а что если…». Герой день за днём выживает после катастрофы, в сюжете есть настоящие советы по выживанию. Новое видео каждую неделю.

## Файлы (v2, 29.11)
Замечания пользователя к v1: шапка была привязана к теме одного эпизода (блэкаут, сияние), а на канале будут разные темы; текст на шапке не был виден на телефоне; аватарка должна запоминаться.
- `out/avatar1.jpg` (оранжевый с лучами), `out/avatar2.jpg` (тёмный с засечками дней), `out/avatar3.jpg` (жёлтый с лучом фонаря) — 800×800, герой с ухмылкой (`mood: 'smirk'` в `hero.js`). Сравнение: `out/av3.jpg`.
- `out/banner.jpg` — шапка 2560×1440: четыре мира (лёд, потоп, пустыня, остров), герой на скале у костра, засечки дней. Текст и герой внутри безопасной зоны 1546×423.
- `out/banner_phone.jpg` — так шапку видно на телефоне (вырезана безопасная зона).
- Перерисовать: `node shot.js "brand.html?v=banner" out/banner.png`, `"brand.html?v=avatar&a=1" out/a.png`, `&guide=1` показывает рамку безопасной зоны.

## Промпты для Nano Banana (v2)
Сначала прикрепи лист персонажа `refs/hero/hero_sheet_nanobanana.jpg`.

### Аватарка (запоминающаяся)
Create a YouTube channel logo / profile picture, square 1:1, 1024x1024, it will be cropped into a circle. Style: bold flat cartoon mascot logo, very thick black outlines, simple flat colors, minimal shading, like a famous brand mascot icon. It must be instantly recognizable at 40 pixels.

Use the character from the attached reference sheet exactly: a round plain white head with no nose and no ears, small black oval eyes, a white bandage on his cheek, an olive-green bucket hat with a dark band and a round headlamp on the front, a red knitted scarf, a dark teal jacket, an orange backpack strap.

Big close-up of the head and shoulders, centered, the head fills 65% of the circle. Expression: confident cheeky smirk, one eyebrow raised, looking straight at the viewer. The headlamp is ON: a bright yellow light with a short white beam.

Background: a single solid bright orange color with subtle lighter sunburst rays from behind the head. Nothing else in the background. No text, no letters, no logo, no watermark, no border.

### Шапка: только картинка, без текста
Nano Banana плохо держит безопасную зону и ставит текст криво. Поэтому проси у неё только картинку, без надписей, а текст в нужное место поставлю я.

Create a wide YouTube channel banner background, 16:9, 2560x1440. Bold cartoon style: thick dark ink outlines, rich cel shading, saturated colors.

A panorama of four survival worlds blending smoothly into each other from left to right: a frozen snowy mountain world with falling snow; a flooded city in heavy rain with buildings half under water; a hot orange desert with dunes and a huge sun; a tropical island with palm trees and a turquoise ocean.

In the center-left, standing on a small rocky cliff next to a campfire, use the character from the attached reference sheet exactly (round white head, olive bucket hat with a headlamp, red scarf, teal jacket, orange backpack, brown boots). He waves at the viewer with a confident smirk; his headlamp is ON. He is small: his whole body fits in the middle horizontal strip of the image (between 35% and 65% of the height). Scratched tally marks (counting days) on the rock under his feet.

The right-center part of the middle strip is calm and slightly darker, with empty space for a title. The bottom 30% is dark ground silhouette. No text, no letters, no logo, no watermark.

## Итоговая шапка из Nano Banana (29.11)
`src/nb_banner_bg.jpg` — фон, который пользователь сделал в Nano Banana. `nb_banner.html` растягивает его на 2560×1440 и сдвигает вниз, чтобы голова героя попала в полосу, видимую на телефоне; текст поставлен кодом.
Выход: `out/banner_nb.jpg`, на телефоне — `out/banner_nb_phone.jpg`. Команда: `node shot.js "nb_banner.html" out/nb.png`.
