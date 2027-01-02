# тексты публикации серии 21: python3 mkpub.py → publish_ep21.txt
import os
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Heartwarming", "Volatile Reaction", "Rising Tide"'''
RT='(Ты получаешь НОЛЬ на каждом тесте… но ты САМЫЙ УМНЫЙ человек на Земле!)'
RA=['(5 лет ты СПЕЦИАЛЬНО был худшим… пока учитель не РАСКУСИЛ тебя!)','(Машина задаёт ВОПРОС, на который не могут ответить даже ГЕНИИ!)']
RC='(Кто для тебя отломил бы большую половину бутерброда? 🥪)'
L=[('🇮🇹 Итальянский (основной)','Prendi ZERO in ogni test… ma sei la persona PIÙ INTELLIGENTE del mondo!',
['Per 5 anni sei stato il peggiore APPOSTA… finché un prof ti SCOPRE!','La macchina fa una DOMANDA… e nemmeno i GENI sanno rispondere!'],
"""E se prendessi zero in ogni test… apposta?

Mille domande, quattro risposte ciascuna. Una scimmia ne azzeccherebbe 250. Per fare zero esatto devi conoscere TUTTE le risposte giuste… e mancarle una per una. 🍩

Nella tua città ognuno porta il punteggio sul petto, e l'ultimo della lista deve andarsene per sempre. Il tuo migliore amico Leo ha 11 punti. Tu ne hai zero. E non è mai stato uno scherzo. 🤫

Ma arriva un professore che fa troppe domande… e una macchina che vuole cancellare i più deboli.

Guarda fino alla fine: chi proteggeva chi?

👇 Chi ti darebbe la metà GRANDE del panino? Scrivilo nei commenti!""",'#esefosse #animazione #scuola','e se, zero, test, scuola, genio segreto, il più intelligente del mondo, rango SSS, poteri segreti, finge di essere debole, amicizia, professore, intelligenza artificiale, storia animata, animazione, cartone animato, colpo di scena','Chi ti darebbe la metà grande del panino? 🥪'),
('🇬🇧 Английский',"You Get a ZERO on Every Test… But You're the SMARTEST Person Alive!",
['You Failed for 5 Years ON PURPOSE… Until One Teacher CAUGHT You!','The Machine Asks ONE Question… and Even the GENIUSES Can’t Answer!'],
"""What if you got a zero on every single test… on purpose?

A thousand questions, four answers each. A monkey would get 250. To get exactly zero, you have to know ALL the right answers… and miss every one of them. 🍩

In your city everyone wears their score on their chest, and the last name on the list has to leave for good. Your best friend Leo has 11 points. You have zero. And it was never a joke. 🤫

But then comes a teacher who asks too many questions… and a machine that wants to erase the weakest.

Watch until the end: who was protecting whom?

👇 Who would give you the BIG half of their sandwich? Tell me in the comments!""",'#whatif #animation #school','what if, zero, test, school, secret genius, smartest person alive, SSS rank, secret powers, pretends to be weak, friendship, teacher, AI, animated story, animation, cartoon, plot twist','Who would give you the big half of their sandwich? 🥪'),
('🇷🇺 Русский','Ты получаешь НОЛЬ на каждом тесте… но ты САМЫЙ УМНЫЙ человек на Земле!',
['5 лет ты СПЕЦИАЛЬНО был худшим… пока учитель не РАСКУСИЛ тебя!','Машина задаёт ВОПРОС, на который не могут ответить даже ГЕНИИ!'],
"""Что, если бы ты получал ноль за каждый тест… специально?

Тысяча вопросов, по четыре ответа в каждом. Обезьяна угадала бы 250. Чтобы набрать ровно ноль, нужно знать ВСЕ правильные ответы… и ни разу не попасть. 🍩

В твоём городе каждый носит свой балл на груди, а последний в списке уходит навсегда. У твоего лучшего друга Лео 11 баллов. У тебя ноль. И это никогда не было шуткой. 🤫

Но приходит учитель, который задаёт слишком много вопросов… и машина, которая хочет стереть самых слабых.

Досмотри до конца: кто же кого защищал?

👇 Кто отдал бы тебе БОЛЬШУЮ половину бутерброда? Пиши в комментариях!""",'#чтоесли #анимация #школа','что если, ноль, тест, школа, тайный гений, самый умный человек, ранг SSS, тайная сила, притворяется слабым, дружба, учитель, искусственный интеллект, анимационная история, анимация, мультик','Кто отдал бы тебе большую половину бутерброда? 🥪'),
('🇪🇸 Испанский','Sacas CERO en todos los exámenes… ¡pero eres la persona MÁS LISTA del mundo!',
['5 años siendo el peor A PROPÓSITO… ¡hasta que un profe te DESCUBRE!','La máquina hace UNA pregunta… ¡y ni los GENIOS saben responder!'],
"""¿Y si sacaras un cero en todos los exámenes… a propósito?

Mil preguntas, cuatro respuestas cada una. Un mono acertaría 250. Para sacar exactamente cero tienes que saber TODAS las respuestas correctas… y fallarlas una por una. 🍩

En tu ciudad todos llevan su puntuación en el pecho, y el último de la lista tiene que irse para siempre. Tu mejor amigo Leo tiene 11 puntos. Tú tienes cero. Y nunca fue una broma. 🤫

Pero llega un profesor que pregunta demasiado… y una máquina que quiere borrar a los más débiles.

Mira hasta el final: ¿quién protegía a quién?

👇 ¿Quién te daría la mitad GRANDE del bocadillo? ¡Escríbelo en los comentarios!""",'#ysi #animacion #escuela','y si, cero, examen, escuela, genio secreto, la persona más lista del mundo, rango SSS, poderes secretos, finge ser débil, amistad, profesor, inteligencia artificial, historia animada, animación, dibujos animados, giro final','¿Quién te daría la mitad grande del bocadillo? 🥪'),
('🇩🇪 Немецкий','Du hast NULL Punkte in jedem Test… aber du bist der KLÜGSTE Mensch der Welt!',
['5 Jahre warst du ABSICHTLICH der Schlechteste… bis ein Lehrer es MERKT!','Die Maschine stellt EINE Frage… und nicht mal die GENIES wissen sie!'],
"""Was wäre, wenn du in jedem Test null Punkte hättest… mit Absicht?

Tausend Fragen, je vier Antworten. Ein Affe würde 250 treffen. Für genau null musst du ALLE richtigen Antworten kennen… und jede einzelne verfehlen. 🍩

In deiner Stadt trägt jeder seine Punktzahl auf der Brust, und der Letzte auf der Liste muss für immer gehen. Dein bester Freund Leo hat 11 Punkte. Du hast null. Und es war nie ein Witz. 🤫

Doch dann kommt ein Lehrer, der zu viele Fragen stellt… und eine Maschine, die die Schwächsten löschen will.

Schau bis zum Ende: Wer hat hier wen beschützt?

👇 Wer würde dir die GROSSE Hälfte vom Sandwich geben? Schreib es in die Kommentare!""",'#waswärewenn #animation #schule','was wäre wenn, null punkte, test, schule, geheimes genie, klügster mensch der welt, SSS rang, geheime kräfte, tut schwach, freundschaft, lehrer, künstliche intelligenz, animierte geschichte, animation, zeichentrick, wendung','Wer würde dir die große Hälfte vom Sandwich geben? 🥪'),
('🇫🇷 Французский','Tu as ZÉRO à tous les tests… mais tu es la personne la PLUS INTELLIGENTE du monde !',
['5 ans à être le pire EXPRÈS… jusqu’à ce qu’un prof te DÉMASQUE !','La machine pose UNE question… même les GÉNIES ne savent pas répondre !'],
"""Et si tu avais zéro à tous les tests… exprès ?

Mille questions, quatre réponses chacune. Un singe en aurait 250 bonnes. Pour avoir exactement zéro, il faut connaître TOUTES les bonnes réponses… et les rater une par une. 🍩

Dans ta ville, chacun porte son score sur la poitrine, et le dernier de la liste doit partir pour toujours. Ton meilleur ami Léo a 11 points. Toi, zéro. Et ça n'a jamais été une blague. 🤫

Mais voilà un prof qui pose trop de questions… et une machine qui veut effacer les plus faibles.

Regarde jusqu'à la fin : qui protégeait qui ?

👇 Qui te donnerait la GRANDE moitié de son sandwich ? Dis-le en commentaire !""",'#etsi #animation #ecole',"et si, zéro, test, école, génie secret, la personne la plus intelligente du monde, rang SSS, pouvoirs secrets, fait semblant d'être faible, amitié, professeur, intelligence artificielle, histoire animée, animation, dessin animé, rebondissement",'Qui te donnerait la grande moitié de son sandwich ? 🥪'),
('🇧🇷 Португальский','Você tira ZERO em todas as provas… mas é a pessoa MAIS INTELIGENTE do mundo!',
['5 anos sendo o pior DE PROPÓSITO… até um professor DESCOBRIR!','A máquina faz UMA pergunta… e nem os GÊNIOS sabem responder!'],
"""E se você tirasse zero em todas as provas… de propósito?

Mil perguntas, quatro respostas cada. Um macaco acertaria 250. Para tirar exatamente zero, você precisa saber TODAS as respostas certas… e errar uma por uma. 🍩

Na sua cidade, todo mundo usa a nota no peito, e o último da lista tem que ir embora para sempre. Seu melhor amigo, Leo, tem 11 pontos. Você tem zero. E nunca foi brincadeira. 🤫

Mas aí chega um professor que faz perguntas demais… e uma máquina que quer apagar os mais fracos.

Assista até o final: quem estava protegendo quem?

👇 Quem te daria a metade GRANDE do sanduíche? Conta nos comentários!""",'#ese #animacao #escola','e se, zero, prova, escola, gênio secreto, a pessoa mais inteligente do mundo, rank SSS, poderes secretos, finge ser fraco, amizade, professor, inteligência artificial, história animada, animação, desenho animado, reviravolta','Quem te daria a metade grande do sanduíche? 🥪')]
o=['СЕРИЯ «НОЛЬ»: ТЕКСТЫ ДЛЯ YOUTUBE']
for n,t,a,d,h,g,c in L:
    r='Русский' in n
    o+=['',f'══════ {n} ══════','--- Название ---',t]+([] if r else [RT])+['Запасные для теста:']
    for x,y in zip(a,RA):o+=[x]+([] if r else [y])
    o+=['','--- Описание ---',d,'',MUS,'',h,'','--- Теги ---',g,'','--- Закреплённый комментарий ---',c]+([] if r else [RC])
    for x in[t]+a:assert len(x)<=100,x
open(os.path.dirname(os.path.abspath(__file__))+'/publish_ep21.txt','w').write('\n'.join(o)+'\n')
