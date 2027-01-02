# тексты публикации серии 19: python3 mkpub.py → publish_ep19.txt
import os
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Heartwarming", "Volatile Reaction", "Rising Tide"'''
RT='(Над твоей головой цифра 1, и все смеются… а это значит ПЕРВЫЙ!)'
RA=['(Все читают твой номер НЕПРАВИЛЬНО… ты самый сильный в мире!)','(Номер 2 ищет тебя… и у неё всего ОДНА просьба!)']
RC='(Какой номер был бы над твоей головой? 👀)'
L=[('🇮🇹 Итальянский (основной)','Hai un 1 sulla testa e tutti ridono… ma vuol dire PRIMO!',
['Tutti leggono MALE il tuo numero… sei il più forte del mondo!','La Numero 2 ti sta cercando… e vuole UNA sola cosa!'],
'''E se tutti avessero un numero sulla testa… e il tuo fosse 1?

Il sindaco ha otto milioni. Il bullo della classe ha 999.999. Tu hai un piccolo 1 grigio, e tutti ridono. Solo che stanno leggendo i numeri al contrario. 🤫

Poi a scuola arriva una ragazza nuova con il numero 2. Rompe le montagne. E cerca il Numero Uno. ⛰️

Guarda fino all'ultima inquadratura: il tuo numero cambia.

👇 Che numero avresti tu sulla testa? Scrivilo nei commenti!''','#esefosse #animazione #storia','e se, numero uno, numero sulla testa, il più forte del mondo, poteri segreti, finge di essere debole, bullo, scuola, nuova compagna, storia animata, animazione, cartone animato, supereroi, colpo di scena','Che numero avresti tu sulla testa? 👀'),
('🇬🇧 Английский',"There's a 1 Over Your Head and Everyone Laughs… It Means FIRST!",
["Everyone Reads Your Number WRONG… You're the Strongest Alive!",'Number 2 Is Looking for You… and She Wants ONE Thing!'],
'''What if everyone had a number over their head… and yours was 1?

The mayor has eight million. The class bully has 999,999. You have a tiny grey 1, and everyone laughs. They're just reading the numbers the wrong way around. 🤫

Then a new girl comes to school with a number 2. She breaks mountains. And she's looking for Number One. ⛰️

Watch until the very last shot: your number changes.

👇 What number would be over YOUR head? Tell me in the comments!''','#whatif #animation #story','what if, number one, number over your head, strongest in the world, secret powers, pretends to be weak, bully, school, new girl, animated story, animation, cartoon, superheroes, plot twist','What number would be over YOUR head? 👀'),
('🇷🇺 Русский','Над твоей головой цифра 1, и все смеются… а это значит ПЕРВЫЙ!',
['Все читают твой номер НЕПРАВИЛЬНО… ты самый сильный в мире!','Номер 2 ищет тебя… и у неё всего ОДНА просьба!'],
'''Что, если у каждого над головой есть число… а у тебя там единица?

У мэра восемь миллионов. У главного задиры класса 999 999. У тебя маленькая серая единица, и все смеются. Просто они читают числа наоборот. 🤫

А потом в школу приходит новенькая с номером 2. Она ломает горы. И ищет Номер Один. ⛰️

Досмотри до последнего кадра: твоё число изменится.

👇 А какой номер был бы над твоей головой? Пиши в комментариях!''','#чтоесли #анимация #история','что если, номер один, число над головой, самый сильный в мире, тайная сила, притворяется слабым, задира, школа, новенькая, анимационная история, анимация, мультик, супергерои','Какой номер был бы над твоей головой? 👀'),
('🇪🇸 Испанский','Tienes un 1 sobre la cabeza y todos se ríen… ¡significa PRIMERO!',
['Todos leen MAL tu número… ¡eres el más fuerte del mundo!','La Número 2 te está buscando… ¡y solo quiere UNA cosa!'],
'''¿Y si todos tuvieran un número sobre la cabeza… y el tuyo fuera 1?

El alcalde tiene ocho millones. El matón de la clase tiene 999.999. Tú tienes un pequeño 1 gris, y todos se ríen. Solo que están leyendo los números al revés. 🤫

Entonces llega a la escuela una chica nueva con el número 2. Rompe montañas. Y busca al Número Uno. ⛰️

Mira hasta el último plano: tu número cambia.

👇 ¿Qué número tendrías tú sobre la cabeza? ¡Escríbelo en los comentarios!''','#ysi #animacion #historia','y si, número uno, número sobre la cabeza, el más fuerte del mundo, poderes secretos, finge ser débil, matón, escuela, chica nueva, historia animada, animación, dibujos animados, superhéroes, giro final','¿Qué número tendrías tú sobre la cabeza? 👀'),
('🇩🇪 Немецкий','Über deinem Kopf steht eine 1 und alle lachen… sie heißt ERSTER!',
['Alle lesen deine Zahl FALSCH… du bist der Stärkste der Welt!','Nummer 2 sucht dich… und sie will nur EINE Sache!'],
'''Was wäre, wenn jeder eine Zahl über dem Kopf hätte… und deine wäre die 1?

Der Bürgermeister hat acht Millionen. Der Klassenrowdy hat 999.999. Du hast eine kleine graue 1, und alle lachen. Sie lesen die Zahlen nur falsch herum. 🤫

Dann kommt eine Neue in die Schule, mit der Nummer 2. Sie zerbricht Berge. Und sie sucht Nummer Eins. ⛰️

Schau bis zum letzten Bild: Deine Zahl ändert sich.

👇 Welche Zahl wäre über deinem Kopf? Schreib es in die Kommentare!''','#waswärewenn #animation #geschichte','was wäre wenn, nummer eins, zahl über dem kopf, der stärkste der welt, geheime kräfte, tut schwach, mobber, schule, neues mädchen, animierte geschichte, animation, zeichentrick, superhelden, wendung','Welche Zahl wäre über deinem Kopf? 👀'),
('🇫🇷 Французский','Tu as un 1 sur la tête et tout le monde rit… ça veut dire PREMIER !',
['Tout le monde lit MAL ton numéro… tu es le plus fort du monde !',"La Numéro 2 te cherche… et elle ne veut qu'UNE chose !"],
'''Et si tout le monde avait un numéro au-dessus de la tête… et que le tien était 1 ?

Le maire a huit millions. La brute de la classe a 999 999. Toi, tu as un petit 1 gris, et tout le monde rit. Sauf qu'ils lisent les numéros à l'envers. 🤫

Puis une nouvelle arrive à l'école avec le numéro 2. Elle casse des montagnes. Et elle cherche le Numéro Un. ⛰️

Regarde jusqu'au dernier plan : ton numéro change.

👇 Quel numéro aurais-tu au-dessus de la tête ? Dis-le en commentaire !''','#etsi #animation #histoire',"et si, numéro un, numéro sur la tête, le plus fort du monde, pouvoirs secrets, fait semblant d'être faible, harceleur, école, nouvelle élève, histoire animée, animation, dessin animé, super-héros, rebondissement",'Quel numéro aurais-tu au-dessus de la tête ? 👀'),
('🇧🇷 Португальский','Você tem um 1 na cabeça e todos riem… mas significa PRIMEIRO!',
['Todo mundo lê seu número ERRADO… você é o mais forte do mundo!','A Número 2 está te procurando… e só quer UMA coisa!'],
'''E se todo mundo tivesse um número em cima da cabeça… e o seu fosse 1?

O prefeito tem oito milhões. O valentão da turma tem 999.999. Você tem um 1 pequeno e cinza, e todos riem. Só que eles estão lendo os números ao contrário. 🤫

Aí chega na escola uma garota nova com o número 2. Ela quebra montanhas. E está procurando o Número Um. ⛰️

Assista até a última cena: o seu número muda.

👇 Que número você teria em cima da cabeça? Conta nos comentários!''','#ese #animacao #historia','e se, número um, número na cabeça, o mais forte do mundo, poderes secretos, finge ser fraco, valentão, escola, garota nova, história animada, animação, desenho animado, super-heróis, reviravolta','Que número você teria em cima da cabeça? 👀')]
o=['СЕРИЯ «НОМЕР ОДИН»: ТЕКСТЫ ДЛЯ YOUTUBE']
for n,t,a,d,h,g,c in L:
    r='Русский' in n
    o+=['',f'══════ {n} ══════','--- Название ---',t]+([] if r else [RT])+['Запасные для теста:']
    for x,y in zip(a,RA):o+=[x]+([] if r else [y])
    o+=['','--- Описание ---',d,'',MUS,'',h,'','--- Теги ---',g,'','--- Закреплённый комментарий ---',c]+([] if r else [RC])
    for x in[t]+a:assert len(x)<=100,x
open(os.path.dirname(os.path.abspath(__file__))+'/publish_ep19.txt','w').write('\n'.join(o)+'\n')
