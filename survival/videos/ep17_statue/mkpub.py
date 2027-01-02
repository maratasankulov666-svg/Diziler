# тексты публикации серии 17: python3 mkpub.py → publish_ep17.txt
import os
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Heartwarming", "Volatile Reaction", "Rising Tide"'''
RT='(Ты СПАС мир… а статую поставили ДРУГОМУ!)'
RA=['(Ты самый сильный герой на Земле… а в школьной пьесе ты ДЕРЕВО!)','(Ты остановил астероид в ТАПОЧКАХ… и никто не поверил!)']
RC='(Ты бы рассказал всем правду? 🐰 И кто этот СТАРШИЙ БРАТ?)'
L=[('🇮🇹 Итальянский (основной)','Hai SALVATO il mondo… ma la STATUA è di un altro!',
["Sei l'eroe più forte della Terra… e nella recita fai l'ALBERO!","Hai fermato un asteroide in PANTOFOLE… e nessuno ti crede!"],
'''E se salvassi il mondo di notte, in pigiama… e la mattina dopo la statua fosse di un altro?

Sei un SSS. Hai fermato un asteroide con le pantofole da coniglio ai piedi. Ma la città festeggia Captain Colossus: muscoli, mantello, baffi. Solo una bambina con uno stivale solo sa la verità. E ha la tua pantofola. 🐰☄️

Poi arriva il secondo asteroide. Proprio venerdì alle sette, durante la recita. E tu sei il secondo albero. 🌳

Guarda fino all'ultima inquadratura: sull'altro lato dell'asteroide c'è scritto qualcosa.

👇 Tu lo diresti a tutti? Scrivilo nei commenti!''','#esefosse #animazione #storia','e se, asteroide, eroe sss, rango sss, poteri segreti, finge di essere debole, eroe sconosciuto, statua, storia animata, animazione, cartone animato, supereroi, colpo di scena','Tu diresti a tutti la verità? 🐰 E chi è il FRATELLO MAGGIORE?'),
('🇬🇧 Английский','You SAVED the World… but They Built a STATUE of Someone Else!',
["You're the Strongest Hero on Earth… and You Play a TREE!","You Stopped an Asteroid in SLIPPERS… and Nobody Believes It!"],
'''What if you saved the world at night, in your pajamas… and in the morning the statue was of someone else?

You are an SSS. You stopped an asteroid in bunny slippers. But the city celebrates Captain Colossus: muscles, cape, beard. Only one little girl with one boot knows the truth. And she has your slipper. 🐰☄️

Then the second asteroid comes. Right on Friday at seven, in the middle of the school play. And you are the second tree. 🌳

Watch until the very last shot: something is written on the other side of that asteroid.

👇 Would you tell everybody? Tell me in the comments!''','#whatif #animation #story','what if, asteroid, sss rank hero, rank sss, secret powers, pretends to be weak, unknown hero, statue, animated story, animation, cartoon, superheroes, plot twist','Would you tell everybody the truth? 🐰 And who is the BIG BROTHER?'),
('🇷🇺 Русский','Ты СПАС мир… а статую поставили ДРУГОМУ!',
['Ты самый сильный герой на Земле… а в школьной пьесе ты ДЕРЕВО!','Ты остановил астероид в ТАПОЧКАХ… и никто не поверил!'],
'''Что, если ты спас мир ночью, в пижаме… а утром статую поставили другому?

Ты SSS. Ты остановил астероид в тапочках-зайчиках. Но город празднует Капитана Колосса: мускулы, плащ, борода. Правду знает только маленькая девочка в одном сапоге. И у неё твоя тапочка. 🐰☄️

А потом летит второй астероид. Ровно в пятницу в семь, посреди школьной пьесы. А ты второе дерево. 🌳

Досмотри до последнего кадра: на обратной стороне астероида кое-что написано.

👇 Ты бы всем рассказал? Пиши в комментариях!''','#чтоесли #анимация #история','что если, астероид, герой sss, ранг sss, тайная сила, притворяется слабым, неизвестный герой, статуя, анимационная история, анимация, мультик, супергерои','Ты бы рассказал всем правду? 🐰 И кто этот СТАРШИЙ БРАТ?'),
('🇪🇸 Испанский','SALVASTE el mundo… ¡pero la ESTATUA es de otro!',
['Eres el héroe más fuerte de la Tierra… ¡y en la obra haces de ÁRBOL!','Paraste un asteroide en PANTUFLAS… ¡y nadie te cree!'],
'''¿Y si salvaras el mundo de noche, en pijama… y por la mañana la estatua fuera de otro?

Eres un SSS. Paraste un asteroide con pantuflas de conejo. Pero la ciudad celebra al Capitán Coloso: músculos, capa, barba. Solo una niña con una sola bota sabe la verdad. Y tiene tu pantufla. 🐰☄️

Luego llega el segundo asteroide. Justo el viernes a las siete, en plena obra escolar. Y tú eres el segundo árbol. 🌳

Mira hasta el último plano: al otro lado del asteroide hay algo escrito.

👇 ¿Se lo contarías a todos? ¡Escríbelo en los comentarios!''','#ysi #animacion #historia','y si, asteroide, héroe sss, rango sss, poderes secretos, finge ser débil, héroe desconocido, estatua, historia animada, animación, dibujos animados, superhéroes, giro final','¿Le contarías a todos la verdad? 🐰 ¿Y quién es el HERMANO MAYOR?'),
('🇩🇪 Немецкий','Du hast die Welt GERETTET… aber die STATUE zeigt einen anderen!',
['Du bist der stärkste Held der Welt… und spielst im Schultheater einen BAUM!','Du hast einen Asteroiden in HAUSSCHUHEN gestoppt… und keiner glaubt dir!'],
'''Was wäre, wenn du nachts im Schlafanzug die Welt rettest… und am Morgen steht da die Statue von einem anderen?

Du bist ein SSS. Du hast einen Asteroiden in Häschen-Hausschuhen gestoppt. Aber die Stadt feiert Captain Colossus: Muskeln, Umhang, Bart. Nur ein kleines Mädchen mit einem Stiefel kennt die Wahrheit. Und sie hat deinen Hausschuh. 🐰☄️

Dann kommt der zweite Asteroid. Genau am Freitag um sieben, mitten im Schultheater. Und du bist der zweite Baum. 🌳

Schau bis zum letzten Bild: Auf der Rückseite des Asteroiden steht etwas.

👇 Würdest du es allen sagen? Schreib es in die Kommentare!''','#waswärewenn #animation #geschichte','was wäre wenn, asteroid, sss held, rang sss, geheime kräfte, tut schwach, unbekannter held, statue, animierte geschichte, animation, zeichentrick, superhelden, wendung','Würdest du allen die Wahrheit sagen? 🐰 Und wer ist der GROSSE BRUDER?'),
('🇫🇷 Французский',"Tu as SAUVÉ le monde… mais la STATUE, c'est un autre !",
["Tu es le héros le plus fort du monde… et tu joues un ARBRE !","Tu as arrêté un astéroïde en PANTOUFLES… et personne n'y croit !"],
'''Et si tu sauvais le monde la nuit, en pyjama… et que le matin, la statue était celle d'un autre ?

Tu es un SSS. Tu as arrêté un astéroïde en pantoufles lapin. Mais la ville fête Captain Colossus : muscles, cape, barbe. Seule une petite fille avec une seule botte connaît la vérité. Et elle a ta pantoufle. 🐰☄️

Puis arrive le deuxième astéroïde. Pile vendredi à sept heures, en plein spectacle d'école. Et toi, tu es le deuxième arbre. 🌳

Regarde jusqu'au dernier plan : quelque chose est écrit de l'autre côté de l'astéroïde.

👇 Tu le dirais à tout le monde ? Dis-le en commentaire !''','#etsi #animation #histoire',"et si, astéroïde, héros sss, rang sss, pouvoirs secrets, fait semblant d'être faible, héros inconnu, statue, histoire animée, animation, dessin animé, super-héros, rebondissement",'Tu dirais la vérité à tout le monde ? 🐰 Et qui est le GRAND FRÈRE ?'),
('🇧🇷 Португальский','Você SALVOU o mundo… mas a ESTÁTUA é de outro!',
['Você é o herói mais forte da Terra… e na peça da escola faz a ÁRVORE!','Você parou um asteroide de PANTUFAS… e ninguém acredita!'],
'''E se você salvasse o mundo à noite, de pijama… e de manhã a estátua fosse de outro?

Você é um SSS. Parou um asteroide com pantufas de coelho. Mas a cidade comemora o Capitão Colosso: músculos, capa, barba. Só uma menininha com uma bota só sabe a verdade. E ela está com a sua pantufa. 🐰☄️

Aí vem o segundo asteroide. Bem na sexta às sete, no meio da peça da escola. E você é a segunda árvore. 🌳

Assista até a última cena: tem uma coisa escrita do outro lado do asteroide.

👇 Você contaria para todo mundo? Conta nos comentários!''','#ese #animacao #historia','e se, asteroide, herói sss, rank sss, poderes secretos, finge ser fraco, herói desconhecido, estátua, história animada, animação, desenho animado, super-heróis, reviravolta','Você contaria a verdade para todo mundo? 🐰 E quem é o IRMÃO MAIS VELHO?')]
o=['СЕРИЯ «СТАТУЯ НЕ ТЕБЕ»: ТЕКСТЫ ДЛЯ YOUTUBE']
for n,t,a,d,h,g,c in L:
    r='Русский' in n
    o+=['',f'══════ {n} ══════','--- Название ---',t]+([] if r else [RT])+['Запасные для теста:']
    for x,y in zip(a,RA):o+=[x]+([] if r else [y])
    o+=['','--- Описание ---',d,'',MUS,'',h,'','--- Теги ---',g,'','--- Закреплённый комментарий ---',c]+([] if r else [RC])
    for x in[t]+a:assert len(x)<=100,x
open(os.path.dirname(os.path.abspath(__file__))+'/publish_ep17.txt','w').write('\n'.join(o)+'\n')
