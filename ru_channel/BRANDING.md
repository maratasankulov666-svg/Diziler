# Русский канал: название, герой, аватар, шапка (07.12.2026)

Герой: `hero/hero_sheet_v1.jpg` (пользователь). Рабочее имя — Гоша.

## Названия канала (свободность имени и @handle проверить в YouTube)
| Название | Почему запомнится |
|---|---|
| **Если бы да кабы** | русская поговорка = «what if», сразу ясно, о чём канал, звучит смешно и по-нашему |
| **Представь, что…** | каждое видео начинается этой фразой, название = крючок |
| **Гоша выживает** | имя героя в названии, канал-персонаж, легко брендировать |
| **А вдруг?** | коротко, 2 слова, легко набрать в поиске |
| **Выжить за 10 лет** | прямо про формат «10 лет / 100 дней» |
| **Конец света по-русски** | интрига + перенос в Россию |
| **Допустим, ты…** | обращение на «ты», как в наших сценариях |

## Оценка героя
Плюсы: силуэт читается (круглая голова, ёжик, уши, щетина), 8 эмоций чёткие, поза на корточках — готовый мем и фирменная поза,
форма простая — легко рисовать кодом в нашем движке (`engine2/`), не похож на Miko конкурента.
Минусы: весь серо-белый — на обложке и в маленьком аватаре теряется. Нужен **один фирменный цвет-акцент**
(например, ярко-оранжевый фон канала или оранжевые варежки). Без одежды — хорошо для сюжетов, но на аватаре и шапке
лучше одна постоянная вещь (оранжевая шапка-ушанка или ватник). Тёмную полосатую майку «три полоски» не делать — это чужой бренд.

## Аватар (Nano Banana, приложить лист героя, квадрат 1:1)
1. Ухмылка:
   Use the attached character sheet as reference, keep the face, buzz cut, stubble, ears and line style exactly. Square YouTube avatar:
   close-up of the character's head and shoulders, smug squinting smile (like the top-left pose), centered, head fills 70% of the frame.
   Solid bright orange background with a soft radial glow behind the head. Bold thick black outlines, flat colors, no text, high contrast, readable at 48 px.
2. Шок:
   Same reference. Square avatar, head close-up with shocked face (eyes wide, mouth open), small sweat drops, bright teal background,
   subtle comic action lines radiating from behind the head. Thick black outlines, flat 2D cartoon, no text.
3. На корточках:
   Same reference. Square avatar, the character squatting (like the right pose in the sheet) with a smug grin, wearing an orange
   ear-flap winter hat (ushanka), on a circular yellow-orange badge background. Full body fits inside a circle crop. Bold 2D cartoon, no text.
4. Знак вопроса:
   Same reference. Square avatar, head close-up with one raised eyebrow, a big glossy orange question mark floating above the head,
   deep navy-blue background with a few stars. Thick outlines, flat colors, no text.

## Шапка канала (Nano Banana, 16:9, 2560×1440; всё важное в центральной полосе 1546×423)
1. Апокалипсис-панорама:
   Use the attached character as reference. Wide YouTube channel banner 16:9. A wide flat-cartoon panorama split into survival scenarios
   from left to right: flooded city under endless rain, frozen city under a dead black sun, giant ants on a street, a hatch of an underground bunker
   in a Russian village. The character squats calmly in the exact center on top of the bunker hatch, smug grin.
   All key content inside the central horizontal strip (middle 60% width, middle 30% height); edges are only background.
   Bold black outlines, flat vibrant colors, soft cel shading. Leave empty space on the right of the center for the channel name. No text.
2. Русская деревня + бункер:
   Same reference. Wide banner 16:9. Night Russian village with wooden houses and a birch forest, glowing window,
   an open hatch in the ground with warm light coming up, the character peeking out of the hatch with a curious face holding a flashlight.
   Starry sky, nuclear-orange glow on the horizon. Central safe strip holds the character and hatch. Bold 2D cartoon, no text.
3. Со словами (проверить кириллицу, при ошибках убрать текст и наложить потом):
   Same reference. Wide banner 16:9, bright orange-to-yellow gradient background with faint comic halftone.
   The character in the center-left with a shocked face, next to him big bold white Cyrillic letters with black outline: «ЕСЛИ БЫ ДА КАБЫ»,
   under them smaller: «Что будет, если…». Small icons around: rain cloud, snowflake, ant, radiation sign, wave. Everything inside the central strip.
4. Минимализм:
   Same reference. Wide banner 16:9, solid deep navy background, a row of 8 small character heads with different emotions (from the sheet)
   in the central strip, each in a white circle, glowing orange question mark in the middle. Clean flat cartoon, no text.

## Шапка ВЫБРАНА (07.12): «панорама катастроф», версия под размеры
Пользователю понравился вариант 1 (герой на корточках), но не подошёл размер. Размеры YouTube:
ТВ видит всё 2560×1440; ПК — полосу во всю ширину высотой 423 (по центру); телефон — только центр 1546×423.
Шаблон зон: `banner_layout_2560x1440.png` (приложить вторым референсом). Готовую картинку можно прислать —
подогнать до 2560×1440 и проверить зоны (обрезка ПК/телефон) скриптом.

Промпт (2 файла: лист героя + шаблон зон):
Use the first attached image as the character reference: keep his round head, buzz cut, stubble, ears, smug squint and line style exactly.
Use the second attached image ONLY as a layout guide (do not draw its colors, boxes or text).
Create a YouTube channel banner, exactly 16:9 landscape (2560x1440), flat 2D cartoon with bold black outlines, vibrant colors, soft cel shading.
LAYOUT — very important:
- The whole image is one continuous wide panorama of survival disasters, left to right: a flooded city under endless rain,
  a frozen city under a dead black sun, giant ants on a city street, a Russian village at night. The scenes blend smoothly, no borders.
- The character squats in the exact center of the image on an open underground bunker hatch, smug grin, small and compact:
  his whole figure (head to feet) fits inside the middle horizontal band that is only 29% of the image height (from 35% to 65% of the height),
  and horizontally inside the middle 60% of the width. Nothing important touches this band's edges.
- To the right of the character, still inside the central band, leave a calm empty area of plain sky for the channel name.
- The top 35% of the image is only sky (clouds, rain, stars) and the bottom 35% is only ground (water, snow, road, grass) —
  no characters, no important objects, no faces there, because phones and computers crop them.
- The left and right 20% of the width continue the panorama with secondary details only.
No text, no letters, no logos, no watermark.
