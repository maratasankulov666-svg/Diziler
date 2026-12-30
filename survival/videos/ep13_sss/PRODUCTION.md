# Эп.13 «SSS»: производство

**Ранги (решение пользователя 30.12):** S — литое золото, просто светится; SSS — буквы горят ЧЁРНЫМ огнём. Без корон, крыльев, лучей, кругов и обводки у S и SSS. F — мятый картон с пластырем и мухой, висит криво. E олово, D ржавчина, C медь, B синяя сталь, A изумруд. Публично максимум S, SSS скрытый и легендарный. Лист: `ranks.jpg`.

Код (`survival/engine25/src`): `rank13.js` (ранги; `leak` — свет из трещин F, `pops` — буквы SSS по одной), `cast13.js` (роли rex13 val13 mia13/mia17 dot13 moe13 pim13 tw1 tw2 cra13), `sets13.js` (мнущаяся машина `car13`: st.crush; ночная платформа `stn13`: st.tx поезд, st.td двери; `moon13`), настроения `hit13 sss13 train13 party13` в `mood11.js`, `ep13k.js` (общее: R(ранг,роль,…), wave, conf, medalS), `ep13_x1.js` — сцена 1. Звук: `audio/fx13.py` (braam, choir, ignite, carhit, trainin…), `audio/cues_x1.py`.

Смотр рангов и ролей: `look.sh имя "1,3,5" 1600 1 "ep=n13"` (EE=папка). Не больше 3 процессов рендера: на 4 не хватает памяти.
Голос: `rec.py` → `split13.py N` (первые N пачек) → `voice13.py final final x1`. Части x1…x9 = сцены (см. PARTS).
Сборка части: `node events.mjs x1 > audio/ev_x1.json; python3 audio/mixlib.py x1; bash frames.sh x1 1077 3; bash fin11.sh x1 yoops13_x1 $SCR`.

Состояние: сцена 1 (хук, 43 с) поставлена как эталон режиссуры. Дальше x2 (сцены 2–3).
