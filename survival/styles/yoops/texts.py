# -*- coding: utf-8 -*-
# Тексты канала YOOPS на 7 языках → yoops_texts.html (кнопки «Копировать»)
import html
T=[('🇬🇧 Английский (основной)','''What if it happened to YOU? 👀

Yoops is a cartoon where one impossible thing happens to you… and then everything goes wrong. Your dog turns out to be a bear. You touch an animal and get its power. One day, one weird rule, one huge "yoops!"

🎬 New animated what-if stories
😂 Funny, fast, with a twist at the end
🌍 Watch in your language: tap ⚙️ → Audio track

💬 Write your "What if…" in the comments. The best one can become the next episode!'''),
('🇷🇺 Русский','''Что, если это случится с ТОБОЙ? 👀

Yoops — это мультик, где с тобой происходит одна невозможная вещь… а потом всё идёт не так. Твоя собака оказывается медведем. Ты касаешься зверя и получаешь его силу. Один день, одно странное правило, один огромный «юпс!»

🎬 Новые анимационные истории «Что, если…»
😂 Смешно, быстро и с неожиданным финалом
🌍 Смотри на своём языке: ⚙️ → Звуковая дорожка

💬 Пиши своё «Что, если…» в комментариях. Лучшая идея может стать следующей серией!'''),
('🇪🇸 Испанский','''¿Y si te pasara a TI? 👀

Yoops son dibujos animados donde te pasa una cosa imposible… y luego todo sale mal. Tu perro resulta ser un oso. Tocas un animal y consigues su poder. Un día, una regla rara y un enorme «¡yoops!»

🎬 Nuevas historias animadas «¿Y si…?»
😂 Divertidas, rápidas y con giro final
🌍 Míralas en tu idioma: ⚙️ → Pista de audio

💬 Escribe tu «¿Y si…?» en los comentarios. ¡La mejor idea puede ser el próximo episodio!'''),
('🇩🇪 Немецкий','''Was, wenn es DIR passiert? 👀

Yoops ist ein Cartoon, in dem dir etwas Unmögliches passiert… und dann geht alles schief. Dein Hund ist in Wahrheit ein Bär. Du berührst ein Tier und bekommst seine Kraft. Ein Tag, eine verrückte Regel, ein riesiges „Yoops!“

🎬 Neue animierte Was-wäre-wenn-Geschichten
😂 Lustig, schnell und mit Wendung am Ende
🌍 Schau in deiner Sprache: ⚙️ → Audiotrack

💬 Schreib dein „Was, wenn…“ in die Kommentare. Die beste Idee kann die nächste Folge werden!'''),
('🇮🇹 Итальянский','''E se succedesse a TE? 👀

Yoops è un cartone in cui ti succede una cosa impossibile… e poi va tutto storto. Il tuo cane in realtà è un orso. Tocchi un animale e ottieni il suo potere. Un giorno, una regola assurda, un enorme «yoops!»

🎬 Nuove storie animate «E se…?»
😂 Divertenti, veloci e con colpo di scena finale
🌍 Guardale nella tua lingua: ⚙️ → Traccia audio

💬 Scrivi il tuo «E se…?» nei commenti. L'idea migliore può diventare il prossimo episodio!'''),
('🇫🇷 Французский','''Et si ça T'arrivait ? 👀

Yoops, c'est un dessin animé où il t'arrive une chose impossible… et ensuite, tout part de travers. Ton chien est en fait un ours. Tu touches un animal et tu obtiens son pouvoir. Un jour, une règle bizarre, un énorme « yoops ! »

🎬 De nouvelles histoires animées « Et si… ? »
😂 Drôles, rapides, avec un retournement à la fin
🌍 Regarde dans ta langue : ⚙️ → Piste audio

💬 Écris ton « Et si… ? » en commentaire. La meilleure idée peut devenir le prochain épisode !'''),
('🇧🇷 Португальский','''E se acontecesse com VOCÊ? 👀

Yoops é um desenho animado em que uma coisa impossível acontece com você… e depois dá tudo errado. Seu cachorro, na verdade, é um urso. Você toca num animal e ganha o poder dele. Um dia, uma regra maluca, um enorme "yoops!"

🎬 Novas histórias animadas "E se…?"
😂 Engraçadas, rápidas e com reviravolta no final
🌍 Assista no seu idioma: ⚙️ → Faixa de áudio

💬 Escreva o seu "E se…?" nos comentários. A melhor ideia pode virar o próximo episódio!''')]
B=[('Название канала (одинаковое на всех языках)','Yoops'),('Ник (адрес канала)','YoopsTV'),('Запасной ник, если первый не дадут','YoopsStories')]+[('Описание: '+a,b) for a,b in T]+[('Ключевые слова канала (через запятую)','yoops, what if, what if story, animated story, animation, cartoon, funny animation, what if you, story animation, что если, y si, et si, was wäre wenn, e se')]
h='<!doctype html><html lang=ru><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Yoops: тексты канала</title><style>body{font:17px/1.45 system-ui;margin:0;padding:16px;background:#f3eeff;color:#2c0865;max-width:720px;margin:auto}section{background:#fff;border-radius:14px;padding:14px;margin:14px 0}h2{font-size:17px;margin:0 0 8px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0 0 12px}button{font:600 17px system-ui;width:100%;padding:13px;border:0;border-radius:10px;background:#ffc62e;color:#2c0865}</style><h1>Yoops: тексты канала</h1>'
for a,b in B:
    assert len(b)<=1000,(a,len(b))
    h+=f'<section><h2>{html.escape(a)}</h2><pre>{html.escape(b)}</pre><button>Копировать</button></section>'
h+='''<script>document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const p=b.previousElementSibling;try{await navigator.clipboard.writeText(p.textContent)}catch{const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy')}b.textContent='Скопировано ✓';setTimeout(()=>b.textContent='Копировать',1500)})</script></html>'''
open('out/yoops_texts.html','w').write(h)
