# тексты публикации серии 18: python3 mkpub.py → publish_ep18.txt
import os
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Heartwarming", "Volatile Reaction", "Rising Tide"'''
RT='(Чтобы вернуться домой, надо ПРОИГРАТЬ… а ты SSS!)'
RA=['(Ты самый сильный боец на Арене… и ты НЕ МОЖЕШЬ проиграть!)','(Победитель НИКОГДА не вернётся домой… а ты всегда побеждаешь!)']
RC='(Кто, по-твоему, за дверью ПОД золотой дверью? 👀)'
L=[('🇮🇹 Итальянский (основной)','Per tornare a casa devi PERDERE… ma sei un SSS!',
["Sei il più forte dell'Arena… e NON RIESCI a perdere!","Chi vince NON torna più a casa… e tu vinci sempre!"],
'''E se per tornare a casa dovessi perdere… ma fossi il più forte di tutti?

Sei un SSS e vieni da una fattoria. Domenica è il compleanno della mamma. Le regole dell'Arena sono semplici: chi perde sale sull'autobus per casa, chi vince resta. Tu cadi prima del gong, scappi, ti arrendi… e vinci lo stesso. 🔨😭

Poi scopri dove va davvero quell'autobus. E chi cammina di notte dietro la porta d'oro. 🚪

Guarda fino all'ultima inquadratura: c'è un'altra porta.

👇 Qual è la cosa in cui non riesci proprio a perdere? Scrivilo nei commenti!''','#esefosse #animazione #storia','e se, arena, devi perdere, sss, rango sss, poteri segreti, finge di essere debole, campione, gladiatori, storia animata, animazione, cartone animato, supereroi, colpo di scena','Secondo te chi c\'è dietro la porta SOTTO la porta d\'oro? 👀'),
('🇬🇧 Английский',"You Must LOSE to Go Home… but You're an SSS!",
["You're the Strongest Fighter in the Arena… and You CAN'T Lose!","Winners NEVER Go Home… and You Keep Winning!"],
'''What if you had to lose to go home… but you were the strongest of them all?

You are an SSS from a little farm. On Sunday it's your mom's birthday. The rules of the Arena are simple: lose, and there's a bus home. Win, and you stay. You fall down before the bell, you run away, you give up… and you still win. 🔨😭

Then you find out where that bus really goes. And who walks behind the gold door at night. 🚪

Watch until the very last shot: there is another door.

👇 What's the one thing you just can't lose at? Tell me in the comments!''','#whatif #animation #story','what if, arena, you must lose, sss, rank sss, secret powers, pretends to be weak, champion, gladiator, animated story, animation, cartoon, superheroes, plot twist','Who do you think is behind the door UNDER the gold door? 👀'),
('🇷🇺 Русский','Чтобы вернуться домой, надо ПРОИГРАТЬ… а ты SSS!',
['Ты самый сильный боец на Арене… и ты НЕ МОЖЕШЬ проиграть!','Победитель НИКОГДА не вернётся домой… а ты всегда побеждаешь!'],
'''Что, если для возвращения домой надо проиграть… а ты сильнее всех?

Ты SSS с маленькой фермы. В воскресенье у мамы день рождения. Правила Арены простые: проиграл — едешь домой на автобусе, выиграл — остаёшься. Ты падаешь до гонга, убегаешь, сдаёшься… и всё равно побеждаешь. 🔨😭

А потом узнаёшь, куда на самом деле едет этот автобус. И кто ходит ночью за золотой дверью. 🚪

Досмотри до последнего кадра: там есть ещё одна дверь.

👇 А в чём ты никак не можешь проиграть? Пиши в комментариях!''','#чтоесли #анимация #история','что если, арена, надо проиграть, sss, ранг sss, тайная сила, притворяется слабым, чемпион, гладиаторы, анимационная история, анимация, мультик, супергерои','Кто, по-твоему, за дверью ПОД золотой дверью? 👀'),
('🇪🇸 Испанский','Para volver a casa debes PERDER… ¡pero eres un SSS!',
['Eres el más fuerte de la Arena… ¡y NO PUEDES perder!','El que gana NUNCA vuelve a casa… ¡y tú siempre ganas!'],
'''¿Y si para volver a casa tuvieras que perder… pero fueras el más fuerte de todos?

Eres un SSS de una pequeña granja. El domingo es el cumpleaños de tu mamá. Las reglas de la Arena son simples: si pierdes, hay un autobús a casa; si ganas, te quedas. Te caes antes de la campana, huyes, te rindes… y aun así ganas. 🔨😭

Luego descubres adónde va de verdad ese autobús. Y quién camina de noche detrás de la puerta de oro. 🚪

Mira hasta el último plano: hay otra puerta.

👇 ¿En qué cosa no puedes perder nunca? ¡Escríbelo en los comentarios!''','#ysi #animacion #historia','y si, arena, tienes que perder, sss, rango sss, poderes secretos, finge ser débil, campeón, gladiadores, historia animada, animación, dibujos animados, superhéroes, giro final','¿Quién crees que está detrás de la puerta DEBAJO de la puerta de oro? 👀'),
('🇩🇪 Немецкий','Um heimzukommen, musst du VERLIEREN… aber du bist ein SSS!',
['Du bist der Stärkste in der Arena… und KANNST nicht verlieren!','Wer gewinnt, kommt NIE nach Hause… und du gewinnst immer!'],
'''Was wäre, wenn du verlieren müsstest, um nach Hause zu kommen… aber der Stärkste von allen wärst?

Du bist ein SSS von einem kleinen Bauernhof. Am Sonntag hat deine Mama Geburtstag. Die Regeln der Arena sind einfach: Wer verliert, fährt mit dem Bus nach Hause. Wer gewinnt, bleibt. Du fällst vor dem Gong um, du rennst weg, du gibst auf… und gewinnst trotzdem. 🔨😭

Dann findest du heraus, wohin der Bus wirklich fährt. Und wer nachts hinter der goldenen Tür auf und ab geht. 🚪

Schau bis zum letzten Bild: Da ist noch eine Tür.

👇 Worin kannst du einfach nicht verlieren? Schreib es in die Kommentare!''','#waswärewenn #animation #geschichte','was wäre wenn, arena, verlieren, sss, rang sss, geheime kräfte, tut schwach, champion, gladiator, animierte geschichte, animation, zeichentrick, superhelden, wendung','Wer steckt wohl hinter der Tür UNTER der goldenen Tür? 👀'),
('🇫🇷 Французский','Pour rentrer chez toi, tu dois PERDRE… mais tu es un SSS !',
["Tu es le plus fort de l'Arène… et tu n'arrives PAS à perdre !","Celui qui gagne ne rentre JAMAIS… et tu gagnes toujours !"],
'''Et si, pour rentrer chez toi, tu devais perdre… mais que tu étais le plus fort de tous ?

Tu es un SSS et tu viens d'une petite ferme. Dimanche, c'est l'anniversaire de ta maman. Les règles de l'Arène sont simples : si tu perds, un bus te ramène ; si tu gagnes, tu restes. Tu tombes avant la cloche, tu t'enfuis, tu abandonnes… et tu gagnes quand même. 🔨😭

Puis tu découvres où va vraiment ce bus. Et qui marche la nuit derrière la porte en or. 🚪

Regarde jusqu'au dernier plan : il y a une autre porte.

👇 À quoi tu n'arrives jamais à perdre ? Dis-le en commentaire !''','#etsi #animation #histoire',"et si, arène, il faut perdre, sss, rang sss, pouvoirs secrets, fait semblant d'être faible, champion, gladiateurs, histoire animée, animation, dessin animé, super-héros, rebondissement",'À ton avis, qui est derrière la porte SOUS la porte en or ? 👀'),
('🇧🇷 Португальский','Para voltar para casa você precisa PERDER… mas é um SSS!',
['Você é o mais forte da Arena… e NÃO CONSEGUE perder!','Quem vence NUNCA volta para casa… e você sempre vence!'],
'''E se, para voltar para casa, você tivesse que perder… mas fosse o mais forte de todos?

Você é um SSS de uma fazendinha. Domingo é o aniversário da sua mãe. As regras da Arena são simples: quem perde pega o ônibus para casa, quem vence fica. Você cai antes do gongo, foge, desiste… e vence mesmo assim. 🔨😭

Aí você descobre para onde aquele ônibus vai de verdade. E quem anda à noite atrás da porta de ouro. 🚪

Assista até a última cena: tem outra porta.

👇 Em que você nunca consegue perder? Conta nos comentários!''','#ese #animacao #historia','e se, arena, precisa perder, sss, rank sss, poderes secretos, finge ser fraco, campeão, gladiadores, história animada, animação, desenho animado, super-heróis, reviravolta','Quem você acha que está atrás da porta EMBAIXO da porta de ouro? 👀')]
o=['СЕРИЯ «ТЫ ДОЛЖЕН ПРОИГРАТЬ»: ТЕКСТЫ ДЛЯ YOUTUBE']
for n,t,a,d,h,g,c in L:
    r='Русский' in n
    o+=['',f'══════ {n} ══════','--- Название ---',t]+([] if r else [RT])+['Запасные для теста:']
    for x,y in zip(a,RA):o+=[x]+([] if r else [y])
    o+=['','--- Описание ---',d,'',MUS,'',h,'','--- Теги ---',g,'','--- Закреплённый комментарий ---',c]+([] if r else [RC])
    for x in[t]+a:assert len(x)<=100,x
open(os.path.dirname(os.path.abspath(__file__))+'/publish_ep18.txt','w').write('\n'.join(o)+'\n')
