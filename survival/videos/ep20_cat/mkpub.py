# тексты публикации серии 20: python3 mkpub.py → publish_ep20.txt
import os
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Heartwarming", "Volatile Reaction", "Rising Tide"'''
RT='(Твой КОТ ранга F на самом деле ДРАКОН SSS… и он УЖАСНЫЙ актёр!)'
RA=['(Ты выдаёшь ДРАКОНА за КОТА… и все тебе верят?!)','(Гора за твоим домом ОТКРЫЛА глаза… ей нужен твой кот!)']
RC='(Как бы ты назвал своего дракона? 👀)'
L=[('🇮🇹 Итальянский (основной)','Il tuo GATTO di rango F è un DRAGO SSS… e RECITA MALISSIMO!',
['Fai passare un DRAGO per un GATTO… e tutti ci credono?!','La montagna dietro casa tua ha APERTO gli occhi… vuole il gatto!'],
'''E se il tuo gatto fosse un drago… e nessuno dovesse scoprirlo?

Biscotto è arancione, pelato e grande come un'automobile. Sul documento c'è scritto: gatto, rango F. Porta il fiocco, fa "miao" (più o meno) e ogni tanto scioglie un garage. 🤫

Ma i draghi sono vietati: l'ispettore li addormenta per sempre nel Museo di Ghiaccio. E adesso sta guardando proprio il tuo gatto. 🧊

Guarda fino all'ultima inquadratura: le montagne non sono montagne.

👇 Come chiameresti il tuo drago? Scrivilo nei commenti!''','#esefosse #animazione #drago','e se, drago, gatto, drago segreto, il mio gatto è un drago, rango SSS, rango F, poteri segreti, finge di essere debole, animale domestico, mamma drago, storia animata, animazione, cartone animato, colpo di scena','Come chiameresti il tuo drago? 👀'),
('🇬🇧 Английский',"Your F-RANK CAT Is an SSS-RANK DRAGON… and He's a TERRIBLE Actor!",
['You Pass a DRAGON Off as a CAT… and Everyone Believes It?!','The Mountain Behind Your House OPENED Its Eyes… It Wants Your Cat!'],
'''What if your cat was a dragon… and nobody could ever find out?

Biscuit is orange, bald and the size of a car. His passport says: cat, rank F. He wears a bow, he says "meow" (sort of), and now and then he melts a garage. 🤫

But dragons are forbidden: the inspector puts them to sleep forever in the Ice Museum. And right now he's looking at YOUR cat. 🧊

Watch until the very last shot: the mountains aren't mountains.

👇 What would you name your dragon? Tell me in the comments!''','#whatif #animation #dragon','what if, dragon, cat, secret dragon, my cat is a dragon, SSS rank, F rank, secret powers, pretends to be weak, pet dragon, dragon mom, animated story, animation, cartoon, plot twist','What would you name your dragon? 👀'),
('🇷🇺 Русский','Твой КОТ ранга F на самом деле ДРАКОН SSS… и он УЖАСНЫЙ актёр!',
['Ты выдаёшь ДРАКОНА за КОТА… и все тебе верят?!','Гора за твоим домом ОТКРЫЛА глаза… ей нужен твой кот!'],
'''Что, если твой кот на самом деле дракон… и об этом никто не должен узнать?

Бисквит рыжий, лысый и размером с машину. В паспорте написано: кот, ранг F. Он носит бант, говорит «мяу» (почти) и иногда плавит чей-нибудь гараж. 🤫

Но драконы запрещены: инспектор усыпляет их навсегда в Ледяном музее. И сейчас он смотрит на ТВОЕГО кота. 🧊

Досмотри до последнего кадра: горы совсем не горы.

👇 Как бы ты назвал своего дракона? Пиши в комментариях!''','#чтоесли #анимация #дракон','что если, дракон, кот, тайный дракон, мой кот дракон, ранг SSS, ранг F, тайная сила, притворяется слабым, домашний дракон, мама дракона, анимационная история, анимация, мультик','Как бы ты назвал своего дракона? 👀'),
('🇪🇸 Испанский','Tu GATO de rango F es un DRAGÓN SSS… ¡y ACTÚA FATAL!',
['Haces pasar un DRAGÓN por un GATO… ¿¡y todos se lo creen!?','La montaña detrás de tu casa ABRIÓ los ojos… ¡quiere a tu gato!'],
'''¿Y si tu gato fuera un dragón… y nadie pudiera enterarse?

Galleta es naranja, calvo y del tamaño de un coche. En su pasaporte pone: gato, rango F. Lleva un lazo, dice "miau" (más o menos) y de vez en cuando derrite un garaje. 🤫

Pero los dragones están prohibidos: el inspector los duerme para siempre en el Museo de Hielo. Y ahora está mirando a TU gato. 🧊

Mira hasta el último plano: las montañas no son montañas.

👇 ¿Cómo llamarías a tu dragón? ¡Escríbelo en los comentarios!''','#ysi #animacion #dragon','y si, dragón, gato, dragón secreto, mi gato es un dragón, rango SSS, rango F, poderes secretos, finge ser débil, mascota dragón, mamá dragón, historia animada, animación, dibujos animados, giro final','¿Cómo llamarías a tu dragón? 👀'),
('🇩🇪 Немецкий','Deine F-RANG-KATZE ist ein SSS-DRACHE… und spielt FURCHTBAR!',
['Du gibst einen DRACHEN als KATZE aus… und alle glauben es?!','Der Berg hinter deinem Haus hat die Augen GEÖFFNET… er will die Katze!'],
'''Was wäre, wenn deine Katze ein Drache wäre… und niemand es erfahren dürfte?

Keks ist orange, kahl und so groß wie ein Auto. In seinem Pass steht: Katze, Rang F. Er trägt eine Schleife, sagt „Miau“ (so ungefähr) und schmilzt ab und zu eine Garage. 🤫

Aber Drachen sind verboten: Der Inspektor schläfert sie im Eismuseum für immer ein. Und gerade schaut er DEINE Katze an. 🧊

Schau bis zum letzten Bild: Die Berge sind keine Berge.

👇 Wie würdest du deinen Drachen nennen? Schreib es in die Kommentare!''','#waswärewenn #animation #drache','was wäre wenn, drache, katze, geheimer drache, meine katze ist ein drache, SSS rang, F rang, geheime kräfte, tut schwach, haustier drache, drachenmama, animierte geschichte, animation, zeichentrick, wendung','Wie würdest du deinen Drachen nennen? 👀'),
('🇫🇷 Французский','Ton CHAT de rang F est un DRAGON SSS… et il JOUE TRÈS MAL !',
['Tu fais passer un DRAGON pour un CHAT… et tout le monde y croit ?!','La montagne derrière chez toi a OUVERT les yeux… elle veut ton chat !'],
'''Et si ton chat était un dragon… et que personne ne devait le savoir ?

Biscuit est orange, chauve et grand comme une voiture. Sur son passeport, c'est écrit : chat, rang F. Il porte un nœud, il dit « miaou » (à peu près) et, de temps en temps, il fait fondre un garage. 🤫

Mais les dragons sont interdits : l'inspecteur les endort pour toujours au Musée de Glace. Et là, il regarde TON chat. 🧊

Regarde jusqu'au dernier plan : les montagnes ne sont pas des montagnes.

👇 Comment appellerais-tu ton dragon ? Dis-le en commentaire !''','#etsi #animation #dragon',"et si, dragon, chat, dragon secret, mon chat est un dragon, rang SSS, rang F, pouvoirs secrets, fait semblant d'être faible, dragon de compagnie, maman dragon, histoire animée, animation, dessin animé, rebondissement",'Comment appellerais-tu ton dragon ? 👀'),
('🇧🇷 Португальский','Seu GATO rank F é um DRAGÃO SSS… e ele ATUA MUITO MAL!',
['Você finge que um DRAGÃO é um GATO… e todo mundo acredita?!','A montanha atrás da sua casa ABRIU os olhos… ela quer o seu gato!'],
'''E se o seu gato fosse um dragão… e ninguém pudesse descobrir?

Biscoito é laranja, careca e do tamanho de um carro. No documento está escrito: gato, rank F. Ele usa um laço, diz "miau" (mais ou menos) e de vez em quando derrete uma garagem. 🤫

Mas dragões são proibidos: o inspetor faz todos dormirem para sempre no Museu de Gelo. E agora ele está olhando para o SEU gato. 🧊

Assista até a última cena: as montanhas não são montanhas.

👇 Que nome você daria ao seu dragão? Conta nos comentários!''','#ese #animacao #dragao','e se, dragão, gato, dragão secreto, meu gato é um dragão, rank SSS, rank F, poderes secretos, finge ser fraco, dragão de estimação, mamãe dragão, história animada, animação, desenho animado, reviravolta','Que nome você daria ao seu dragão? 👀')]
o=['СЕРИЯ «КОТ-ДРАКОН»: ТЕКСТЫ ДЛЯ YOUTUBE']
for n,t,a,d,h,g,c in L:
    r='Русский' in n
    o+=['',f'══════ {n} ══════','--- Название ---',t]+([] if r else [RT])+['Запасные для теста:']
    for x,y in zip(a,RA):o+=[x]+([] if r else [y])
    o+=['','--- Описание ---',d,'',MUS,'',h,'','--- Теги ---',g,'','--- Закреплённый комментарий ---',c]+([] if r else [RC])
    for x in[t]+a:assert len(x)<=100,x
open(os.path.dirname(os.path.abspath(__file__))+'/publish_ep20.txt','w').write('\n'.join(o)+'\n')
