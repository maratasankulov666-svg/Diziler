# Оформление нового канала: YOOPS (25.12.2026), имя одобрено 25.12 («пока что берём»); аватар и шапку пользователь пробует в Nano Banana: NANO_BANANA.md
Бывший «Days Survived» (EN, выживание) полностью меняется: мультиязычный канал «Что, если…», 7 языков дорожками. Итальянский и Гоша — решим позже.
**Название Yoops = YOU + OOPS**; две «О» в логотипе — полуприкрытые глаза героя. Ники на 25.12 (страница 404): @YoopsTV, @YoopsStories, @YoopsToons; @yoops занят.
## Конкуренты (страницы каналов, 25.12)
- TOI (35 млн на ролике): 3 буквы, «ты» на французском, аватар = лицо героя с ухмылкой на чистом синем, шапка только «abonne-toi».
- Забито «IF»: IFNation, IFOLOGY, IFCONTROL, IF Lore, Ifictional, Whatify, What If Hero. Не брать «If / What if».
- Чёрная голова + жёлтый худи: IFNation, ¿Y luego qué?. У нас голова белая, фон фиолетовый (у TOI синий, у LUI тоже фиолетовый, но тёмный).
- Отклонено: Hoodi (есть Hoodie Guy, 36 млн), Uh-Oh (тонет в песнях, @uhohtoons занят), Yuno (аниме), Huh, Oops, Yobo (ругательство).
## Файлы
`out/`: avatar.png 800, banner_violet.png и banner_yellow.png 2560×1440 (только логотип), logo.png (прозрачный), watermark.png 150, yoops_texts.html. Тексты: `texts.py`.
Перерисовать: `cd src; node shot.cjs "v=banner" 2560 1440 out.png 0` (`&guide=1` — рамка; `v=avatar&c=violet|coral|aqua|pink`; `v=logo`, последний аргумент 1 = прозрачно). Герой вырезан из `refs/hero/sheet_boy.jpg` (`cut.py`), звери — движок engine25 (`beasts.js` → esbuild). Шрифт Titan One (OFL).
Ссылка на всё: https://gofile.io/d/B1wx2Uy0
- 25.12: пользователь попросил описание КОРОТКОЕ, как у TOI: две строки «Yoops is YOU…», старое длинное заменено (`texts.py`).
