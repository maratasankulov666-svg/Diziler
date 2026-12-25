# -*- coding: utf-8 -*-
# Тексты публикации ep09 на 7 языках → publish_ep09.html (кнопки «Копировать») и publish_ep09.txt
import html,json
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Thinking Music", "Local Forecast - Elevator", "Clean Soul", "Heartwarming", "Volatile Reaction"'''
L=[
('en','🇬🇧 Английский (основной)','DOG',
'What If Your GRANDPA Had Been Lying About Your DOG for 10 YEARS… and YOU Had No Idea?',
'''What if your grandpa had been lying about your DOG for 10 YEARS… and you had no idea?

For your sixth birthday, he gives you a puppy. It's wet. It's fluffy. It just ate the front door.
"What breed is he?" "Uh… Brown."

Ten years later: ten open cages, one school bus, twenty-two kids and a storm. Only one very good dog can help. If he IS a dog… 🐾

👇 What breed is Biscuit? Tell me in the comments!

⚠️ Fictional story. Real bears are wild animals: never approach, feed or keep one.''',
'#whatif #animation #story','What breed is the goldfish? 🐟 Wrong answers only.',
'what if, what if your grandpa, what if story, animated story, animation, story animation, funny animation, cartoon story, stickman animation, grandpa, dog, puppy, bear, pet bear, dog show, secret, plot twist, survival, storm rescue, you had no idea'),
('ru','🇷🇺 Русский','СОБАКА',
'Что, если ДЕДУШКА 10 ЛЕТ врал тебе про твою СОБАКУ… а ТЫ ничего не знал?',
'''Что, если дедушка 10 ЛЕТ врал тебе про твою СОБАКУ… а ты ничего не знал?

На шестой день рождения он дарит тебе щенка. Мокрого. Пушистого. И он только что съел входную дверь.
— Какой он породы?
— Э-э… Бурый.

Прошло десять лет: десять открытых клеток, школьный автобус, двадцать два ребёнка и буря. Помочь может только одна очень хорошая собака. Если это вообще собака… 🐾

👇 Какой породы Бисквит? Пиши в комментариях!

⚠️ История вымышленная. Настоящие медведи — дикие звери: не подходите к ним, не кормите и не держите дома.''',
'#чтоесли #анимация #история','Какой породы золотая рыбка? 🐟 Только неправильные ответы.',
'что если, что если дедушка, анимация, история, анимационная история, мультик, смешная анимация, дедушка, собака, щенок, медведь, ручной медведь, выставка собак, тайна, неожиданный поворот, выживание, спасение'),
('es','🇪🇸 Испанский','PERRO',
'¿Y si tu ABUELO llevara 10 AÑOS mintiéndote sobre tu PERRO… sin que TÚ lo supieras?',
'''¿Y si tu abuelo llevara 10 AÑOS mintiéndote sobre tu PERRO… sin que tú lo supieras?

Por tu sexto cumpleaños te regala un cachorro. Está mojado. Es peludo. Y acaba de comerse la puerta.
—¿De qué raza es?
—Eh… Pardo.

Diez años después: diez jaulas abiertas, un autobús escolar, veintidós niños y una tormenta. Solo un perro muy bueno puede ayudar. Si es que ES un perro… 🐾

👇 ¿De qué raza es Biscuit? ¡Dímelo en los comentarios!

⚠️ Historia ficticia. Los osos de verdad son animales salvajes: nunca te acerques a ellos, no los alimentes ni los tengas en casa.''',
'#ysi #animacion #historia','¿De qué raza es el pez dorado? 🐟 Solo respuestas incorrectas.',
'y si, qué pasaría si, y si tu abuelo, historia animada, animación, dibujos animados, animación graciosa, abuelo, perro, cachorro, oso, oso mascota, concurso canino, secreto, giro inesperado, supervivencia, rescate'),
('de','🇩🇪 Немецкий','HUND',
'Was, wenn dein OPA dich seit 10 JAHREN über deinen HUND belügt… und DU keine Ahnung hast?',
'''Was, wenn dein Opa dich seit 10 JAHREN über deinen HUND belügt… und du keine Ahnung hast?

Zum sechsten Geburtstag schenkt er dir einen Welpen. Er ist nass. Er ist flauschig. Und er hat gerade die Haustür gefressen.
„Welche Rasse ist er?“ – „Äh… Braun.“

Zehn Jahre später: zehn offene Käfige, ein Schulbus, zweiundzwanzig Kinder und ein Sturm. Nur ein sehr guter Hund kann helfen. Falls er überhaupt ein Hund IST… 🐾

👇 Welche Rasse ist Biscuit? Schreib es in die Kommentare!

⚠️ Erfundene Geschichte. Echte Bären sind Wildtiere: niemals nähern, füttern oder halten.''',
'#waswenn #animation #geschichte','Welche Rasse ist der Goldfisch? 🐟 Nur falsche Antworten.',
'was wäre wenn, was wenn, was wenn dein opa, animierte geschichte, animation, zeichentrick, lustige animation, opa, hund, welpe, bär, haustier bär, hundeshow, geheimnis, plot twist, überleben, rettung'),
('it','🇮🇹 Итальянский','CANE',
'E se tuo NONNO ti mentisse sul tuo CANE da 10 ANNI… senza che TU lo sapessi?',
'''E se tuo nonno ti mentisse sul tuo CANE da 10 ANNI… senza che tu lo sapessi?

Per il tuo sesto compleanno ti regala un cucciolo. È bagnato. È peloso. E ha appena mangiato la porta di casa.
«Di che razza è?» «Ehm… Bruno.»

Dieci anni dopo: dieci gabbie aperte, uno scuolabus, ventidue bambini e una tempesta. Solo un cane bravissimo può aiutare. Se È davvero un cane… 🐾

👇 Di che razza è Biscuit? Scrivilo nei commenti!

⚠️ Storia inventata. I veri orsi sono animali selvatici: non avvicinarti, non dar loro da mangiare e non tenerli in casa.''',
'#ese #animazione #storia','Di che razza è il pesce rosso? 🐟 Solo risposte sbagliate.',
'e se, cosa succederebbe se, e se tuo nonno, storia animata, animazione, cartone animato, animazione divertente, nonno, cane, cucciolo, orso, orso domestico, mostra canina, segreto, colpo di scena, sopravvivenza, salvataggio'),
('fr','🇫🇷 Французский','CHIEN',
'Et si ton PAPI te mentait sur ton CHIEN depuis 10 ANS… sans que TU le saches ?',
'''Et si ton papi te mentait sur ton CHIEN depuis 10 ANS… sans que tu le saches ?

Pour tes six ans, il t'offre un chiot. Il est mouillé. Il est tout doux. Et il vient de manger la porte d'entrée.
« C'est quelle race ? » « Euh… Brun. »

Dix ans plus tard : dix cages ouvertes, un bus scolaire, vingt-deux enfants et une tempête. Seul un très bon chien peut aider. Si c'EST bien un chien… 🐾

👇 De quelle race est Biscuit ? Dis-le en commentaire !

⚠️ Histoire fictive. Les vrais ours sont des animaux sauvages : ne les approche jamais, ne les nourris pas et n'en garde pas chez toi.''',
'#etsi #animation #histoire','De quelle race est le poisson rouge ? 🐟 Mauvaises réponses uniquement.',
'et si, que se passerait-il si, et si ton papi, histoire animée, animation, dessin animé, animation drôle, papi, grand-père, chien, chiot, ours, ours apprivoisé, concours canin, secret, retournement de situation, survie, sauvetage'),
('pt','🇧🇷 Португальский','CÃO',
'E se o seu AVÔ estivesse mentindo sobre o seu CACHORRO há 10 ANOS… sem VOCÊ saber?',
'''E se o seu avô estivesse mentindo sobre o seu CACHORRO há 10 ANOS… sem você saber?

No seu aniversário de seis anos, ele te dá um filhote. Está molhado. É peludo. E acabou de comer a porta da frente.
— Qual é a raça dele?
— Hã… Pardo.

Dez anos depois: dez jaulas abertas, um ônibus escolar, vinte e duas crianças e uma tempestade. Só um cachorro muito bom pode ajudar. Se é que ele É um cachorro… 🐾

👇 Qual é a raça do Biscuit? Conta nos comentários!

⚠️ História fictícia. Ursos de verdade são animais selvagens: nunca se aproxime, alimente ou crie um.''',
'#ese #animação #história','Qual é a raça do peixinho dourado? 🐟 Só respostas erradas.',
'e se, o que aconteceria se, e se o seu avô, história animada, animação, desenho animado, animação engraçada, avô, cachorro, filhote, urso, urso de estimação, concurso de cães, segredo, reviravolta, sobrevivência, resgate'),
]
ALL='what if, what if your grandpa, animated story, animation, funny animation, cartoon story, stickman animation, grandpa, dog, puppy, bear, pet bear, dog show, plot twist, survival, что если, анимация, y si, historia animada, was wäre wenn, animierte geschichte, e se, storia animata, et si, histoire animée, história animada'
RU=L[1]
tl=lambda t:len(t)+sum(2 for x in t.split(', ') if ' ' in x)
assert tl(ALL)<=500,tl(ALL)
H=[];T=[]
def box(k,v,rows,big=0):
    H.append(f'<div class="b"><div class="h"><b>{k}</b><button>Копировать</button></div><textarea readonly rows="{rows}">{html.escape(v)}</textarea></div>')
    T.append(f'--- {k} ---\n{v}\n')
nav=''.join(f'<a href="#{l[0]}">{l[1].split()[0]} {l[0].upper()}</a>' for l in L)
for c,n,tag,t,d,hs,pin,tg in L:
    assert len(t)<=100,(c,len(t));assert tl(tg)<=500,(c,tl(tg))
    T.append(f'\n══════ {n} ══════\n');H.append(f'<section id="{c}"><h2>{n}</h2><p class="n">Обложка: '+('cover_final.jpg' if c=='en' else f'cover_{c}.jpg')+f' (бирка {tag})</p>')
    box('Название',t,3)
    if c!='ru':H.append(f'<p class="n">По-русски: {RU[3]}</p>')
    box('Описание',d+'\n\n'+MUS+'\n\n'+hs,12)
    if c!='ru':H.append('<p class="n">Перевод описания — в разделе «Русский».</p>')
    box('Теги для YouTube (7 языков в одном наборе)' if c=='en' else 'Теги (только если выкладываете отдельным видео)',ALL if c=='en' else tg,5)
    if c=='en':box('Теги только на английском',tg,5)
    box('Закреплённый комментарий',pin,2)
    H.append('</section>')
P='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Публикация: DOG</title><style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;font:17px/1.4 system-ui,sans-serif;background:#f6f3ee;color:#231a3a}main{max-width:640px;margin:auto;padding:16px}
nav{position:sticky;top:0;background:#f6f3ee;display:flex;gap:6px;overflow-x:auto;padding:10px 16px;border-bottom:1px solid #d8d0c4;z-index:2}nav a{flex:none;padding:10px 12px;border-radius:10px;background:#fff;color:#231a3a;text-decoration:none;font-weight:600}
section{scroll-margin-top:70px;padding-bottom:20px}h1{font-size:22px;margin:8px 0}h2{font-size:22px;margin:22px 0 4px}.n{margin:4px 0 12px;color:#645a75;font-size:15px}
.b{background:#fff;border-radius:14px;padding:12px;margin:10px 0}.h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
button{flex:none;font:600 17px system-ui,sans-serif;min-height:48px;padding:0 18px;border:0;border-radius:12px;background:#ffc21a;color:#231a3a}button.ok{background:#3fae5a;color:#fff}
textarea{width:100%;font:16px/1.4 system-ui,sans-serif;color:inherit;border:1px solid #e2dbd0;border-radius:10px;padding:10px;background:#fcfaf7;resize:vertical}</style>
<nav>'''+nav+'''</nav><main><h1>Серия «Собака»: тексты для YouTube</h1><p class="n">Нажмите жёлтую кнопку, текст скопируется. Если телефон не дал скопировать, текст выделится: нажмите «Копировать» в меню телефона.</p>'''+''.join(H)+'''</main><script>
document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const t=b.closest('.b').querySelector('textarea');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.focus();t.select();t.setSelectionRange(0,t.value.length);try{ok=document.execCommand('copy')}catch(e){}}
b.textContent=ok?'Скопировано ✓':'Текст выделен';b.classList.toggle('ok',ok);setTimeout(()=>{b.textContent='Копировать';b.classList.remove('ok')},2000)})</script></html>'''
open('publish_ep09.html','w').write(P);open('publish_ep09.txt','w').write('СЕРИЯ «СОБАКА»: ТЕКСТЫ ДЛЯ YOUTUBE\n'+'\n'.join(T))
print([(l[0],len(l[3]),tl(l[7])) for l in L],tl(ALL))
