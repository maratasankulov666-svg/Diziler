# -*- coding: utf-8 -*-
# Тексты публикации ep10 на 7 языках → publish_ep10.html (кнопки «Копировать») и publish_ep10.txt
import html,json
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Thinking Music", "Investigations", "Clean Soul", "Heartwarming", "Volatile Reaction", "Local Forecast - Elevator", "Rising Tide", "Hitman"'''
L=[
('en',
'🇬🇧 Английский (основной)',
'',
'What If You Got the POWER of Every ANIMAL You TOUCH?',
'''What if you got the POWER of every animal you touch?

It's your 14th birthday. You're falling out of a tree with a cat in your arms… and for the first time in your life, you land on your feet.

Touch a gorilla: lift a bus. Touch a cheetah: overtake the police. Touch a sloth… right before a one-hour exam. 🦥
Rule number one: you don't just get the power. You get the WHOLE animal.

And only one animal gives you nothing at all: your own dog. Why? Watch to the end. 🐾

👇 Which animal would you touch first? Tell me in the comments!

⚠️ Fictional story. Never touch or feed wild animals, not even through a fence.''',
'#whatif #animation #story',
'You can touch ONE animal. You keep the power for 24 hours… and ALL its habits. Which one? 🦥',
'what if, what if you got the power, animal powers, superpower, superpowers, animated story, animation, funny animation, cartoon story, stickman animation, animals, gorilla, cheetah, sloth, lion, eagle, dog, zoo, what if story, story animation, survival, flood rescue'),
('ru',
'🇷🇺 Русский',
'',
'Что, если ты получаешь СИЛУ каждого ЖИВОТНОГО, до которого ДОТРОНЕШЬСЯ?',
'''Что, если ты получаешь СИЛУ каждого животного, до которого дотронешься?

Тебе исполнилось четырнадцать. Ты падаешь с дерева с котом в руках… и впервые в жизни приземляешься на ноги.

Тронул гориллу — поднял автобус. Тронул гепарда — обогнал полицию. Тронул ленивца… прямо перед контрольной на один час. 🦥
Правило первое: приходит не только сила. Приходит ВЕСЬ зверь целиком.

И только одно животное не даёт тебе ничего: твоя собственная собака. Почему? Смотри до конца. 🐾

👇 До кого бы ты дотронулся первым? Пиши в комментариях!

⚠️ История вымышленная. Никогда не трогайте и не кормите диких животных, даже через ограду.''',
'#чтоесли #анимация #история',
'Можно дотронуться до ОДНОГО животного. Сила на 24 часа… и ВСЕ его привычки тоже. Кого выберешь? 🦥',
'что если, сила животных, суперсила, суперспособности, анимация, смешная анимация, мультфильм, история, анимационная история, животные, горилла, гепард, ленивец, лев, орёл, собака, зоопарк, выживание, стикмен'),
('es',
'🇪🇸 Испанский',
'',
'¿Y si tuvieras el PODER de cada ANIMAL que TOCAS?',
'''¿Y si tuvieras el PODER de cada animal que tocas?

Cumples catorce años. Te caes de un árbol con un gato en brazos… y, por primera vez en tu vida, caes de pie.

Tocas a un gorila: levantas un autobús. Tocas a un guepardo: adelantas a la policía. Tocas a un perezoso… justo antes de un examen de una hora. 🦥
Regla número uno: no recibes solo el poder. Recibes al animal ENTERO.

Y solo un animal no te da nada: tu propio perro. ¿Por qué? Mira hasta el final. 🐾

👇 ¿Qué animal tocarías primero? ¡Dímelo en los comentarios!

⚠️ Historia ficticia. Nunca toques ni des de comer a animales salvajes, ni siquiera a través de una valla.''',
'#ysi #animación #historia',
'Puedes tocar UN animal. Tienes su poder 24 horas… y TODAS sus costumbres. ¿Cuál eliges? 🦥',
'y si, poderes de animales, superpoderes, superpoder, animación, animación divertida, historia animada, dibujos animados, animales, gorila, guepardo, perezoso, león, águila, perro, zoo, supervivencia'),
('de',
'🇩🇪 Немецкий',
'',
'Was wäre, wenn du die KRAFT jedes TIERES bekommst, das du BERÜHRST?',
'''Was wäre, wenn du die KRAFT jedes Tieres bekommst, das du berührst?

Du wirst vierzehn. Du fällst vom Baum, mit einer Katze im Arm… und landest zum ersten Mal in deinem Leben auf den Füßen.

Gorilla berührt: Du hebst einen Bus hoch. Gepard berührt: Du überholst die Polizei. Faultier berührt… direkt vor einer einstündigen Prüfung. 🦥
Regel Nummer eins: Du bekommst nicht nur die Kraft. Du bekommst das GANZE Tier.

Und nur ein Tier gibt dir gar nichts: dein eigener Hund. Warum? Schau bis zum Ende. 🐾

👇 Welches Tier würdest du zuerst berühren? Schreib es in die Kommentare!

⚠️ Erfundene Geschichte. Wilde Tiere niemals anfassen oder füttern, auch nicht durch einen Zaun.''',
'#waswärewenn #animation #geschichte',
'Du darfst EIN Tier berühren. 24 Stunden seine Kraft… und ALLE seine Angewohnheiten. Welches nimmst du? 🦥',
'was wäre wenn, tierkräfte, superkräfte, superkraft, animation, lustige animation, animierte geschichte, zeichentrick, tiere, gorilla, gepard, faultier, löwe, adler, hund, zoo, überleben'),
('it',
'🇮🇹 Итальянский',
'',
'E se avessi il POTERE di ogni ANIMALE che TOCCHI?',
'''E se avessi il POTERE di ogni animale che tocchi?

Compi quattordici anni. Stai cadendo da un albero con un gatto in braccio… e per la prima volta in vita tua atterri in piedi.

Tocchi un gorilla: sollevi un autobus. Tocchi un ghepardo: superi la polizia. Tocchi un bradipo… proprio prima di un esame di un'ora. 🦥
Regola numero uno: non ricevi solo il potere. Ricevi l'animale INTERO.

E un solo animale non ti dà niente: il tuo cane. Perché? Guarda fino alla fine. 🐾

👇 Quale animale toccheresti per primo? Scrivilo nei commenti!

⚠️ Storia inventata. Non toccare e non dare mai da mangiare agli animali selvatici, nemmeno attraverso una recinzione.''',
'#ese #animazione #storia',
'Puoi toccare UN animale. Hai il suo potere per 24 ore… e TUTTE le sue abitudini. Quale scegli? 🦥',
'e se, poteri degli animali, superpoteri, superpotere, animazione, animazione divertente, storia animata, cartoni animati, animali, gorilla, ghepardo, bradipo, leone, aquila, cane, zoo, sopravvivenza'),
('fr',
'🇫🇷 Французский',
'',
'Et si tu recevais le POUVOIR de chaque ANIMAL que tu TOUCHES ?',
'''Et si tu recevais le POUVOIR de chaque animal que tu touches ?

Tu as quatorze ans aujourd'hui. Tu tombes d'un arbre, un chat dans les bras… et pour la première fois de ta vie, tu retombes sur tes pieds.

Tu touches un gorille : tu soulèves un bus. Tu touches un guépard : tu doubles la police. Tu touches un paresseux… juste avant un examen d'une heure. 🦥
Règle numéro un : tu ne reçois pas seulement le pouvoir. Tu reçois l'animal ENTIER.

Et un seul animal ne te donne rien du tout : ton propre chien. Pourquoi ? Regarde jusqu'à la fin. 🐾

👇 Quel animal toucherais-tu en premier ? Dis-le en commentaire !

⚠️ Histoire fictive. Ne touche et ne nourris jamais un animal sauvage, même à travers une clôture.''',
'#etsi #animation #histoire',
'Tu peux toucher UN animal. Tu as son pouvoir 24 heures… et TOUTES ses habitudes. Lequel ? 🦥',
'et si, pouvoirs des animaux, super pouvoirs, super pouvoir, animation, animation drôle, histoire animée, dessin animé, animaux, gorille, guépard, paresseux, lion, aigle, chien, zoo, survie'),
('pt',
'🇧🇷 Португальский',
'',
'E se você ganhasse o PODER de cada ANIMAL que TOCASSE?',
'''E se você ganhasse o PODER de cada animal que tocasse?

Você faz catorze anos. Está caindo de uma árvore com um gato no colo… e, pela primeira vez na vida, cai de pé.

Tocou num gorila: levantou um ônibus. Tocou num guepardo: ultrapassou a polícia. Tocou numa preguiça… bem antes de uma prova de uma hora. 🦥
Regra número um: você não ganha só o poder. Você ganha o animal INTEIRO.

E só um animal não te dá nada: o seu próprio cachorro. Por quê? Assista até o fim. 🐾

👇 Qual animal você tocaria primeiro? Conta nos comentários!

⚠️ História fictícia. Nunca toque nem alimente animais selvagens, nem através de uma cerca.''',
'#ese #animação #história',
'Você pode tocar em UM animal. Fica com o poder por 24 horas… e com TODAS as manias dele. Qual você escolhe? 🦥',
'e se, poderes de animais, superpoderes, superpoder, animação, animação engraçada, história animada, desenho animado, animais, gorila, guepardo, preguiça, leão, águia, cachorro, zoológico, sobrevivência'),
]
ALL='what if, animal powers, superpowers, animated story, animation, funny animation, cartoon story, stickman animation, animals, gorilla, cheetah, sloth, dog, zoo, survival, что если, суперсила, анимация, y si, superpoderes, historia animada, was wäre wenn, superkräfte, animierte geschichte, e se, superpoteri, storia animata, et si, super pouvoirs, histoire animée, história animada'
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
    T.append(f'\n══════ {n} ══════\n');H.append(f'<section id="{c}"><h2>{n}</h2><p class="n">Обложка: '+('cover_1_bus.jpg, cover_2_cheetah.jpg, cover_A.jpg (A/B-тест)')+'</p>')
    box('Название',t,3)
    if c!='ru':H.append(f'<p class="n">По-русски: {RU[3]}</p>')
    box('Описание',d+'\n\n'+MUS+'\n\n'+hs,12)
    if c!='ru':H.append('<p class="n">Перевод описания — в разделе «Русский».</p>')
    box('Теги для YouTube (7 языков в одном наборе)' if c=='en' else 'Теги (только если выкладываете отдельным видео)',ALL if c=='en' else tg,5)
    if c=='en':box('Теги только на английском',tg,5)
    box('Закреплённый комментарий',pin,2)
    H.append('</section>')
P='''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Публикация: ANIMALS</title><style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;font:17px/1.4 system-ui,sans-serif;background:#f6f3ee;color:#231a3a}main{max-width:640px;margin:auto;padding:16px}
nav{position:sticky;top:0;background:#f6f3ee;display:flex;gap:6px;overflow-x:auto;padding:10px 16px;border-bottom:1px solid #d8d0c4;z-index:2}nav a{flex:none;padding:10px 12px;border-radius:10px;background:#fff;color:#231a3a;text-decoration:none;font-weight:600}
section{scroll-margin-top:70px;padding-bottom:20px}h1{font-size:22px;margin:8px 0}h2{font-size:22px;margin:22px 0 4px}.n{margin:4px 0 12px;color:#645a75;font-size:15px}
.b{background:#fff;border-radius:14px;padding:12px;margin:10px 0}.h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
button{flex:none;font:600 17px system-ui,sans-serif;min-height:48px;padding:0 18px;border:0;border-radius:12px;background:#ffc21a;color:#231a3a}button.ok{background:#3fae5a;color:#fff}
textarea{width:100%;font:16px/1.4 system-ui,sans-serif;color:inherit;border:1px solid #e2dbd0;border-radius:10px;padding:10px;background:#fcfaf7;resize:vertical}</style>
<nav>'''+nav+'''</nav><main><h1>Серия «Животные»: тексты для YouTube</h1><p class="n">Нажмите жёлтую кнопку, текст скопируется. Если телефон не дал скопировать, текст выделится: нажмите «Копировать» в меню телефона.</p>'''+''.join(H)+'''</main><script>
document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const t=b.closest('.b').querySelector('textarea');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){t.focus();t.select();t.setSelectionRange(0,t.value.length);try{ok=document.execCommand('copy')}catch(e){}}
b.textContent=ok?'Скопировано ✓':'Текст выделен';b.classList.toggle('ok',ok);setTimeout(()=>{b.textContent='Копировать';b.classList.remove('ok')},2000)})</script></html>'''
open('publish_ep10.html','w').write(P);open('publish_ep10.txt','w').write('СЕРИЯ «ЖИВОТНЫЕ»: ТЕКСТЫ ДЛЯ YOUTUBE\n'+'\n'.join(T))
print([(l[0],len(l[3]),tl(l[7])) for l in L],tl(ALL))
