# -*- coding: utf-8 -*-
# тексты тизера-шортса на 7 языках → publish_short.html/.txt (шаблон и кнопки из publish.py)
import publish as B,re
MUS='Music: Kevin MacLeod (incompetech.com), CC BY 4.0 http://creativecommons.org/licenses/by/4.0/ : "Fluffing a Duck", "Sneaky Snitch", "Volatile Reaction"'
X=dict(
en=("Grandpa Said It's a DOG… 🐶","He said it's a dog. It ate the front door. 🚪\nFull story: tap the link at the bottom of the Short! 👇",'#shorts #animation #funny','What breed is he? 🐾 Wrong answers only.'),
ru=("Дедушка сказал, что это СОБАКА… 🐶","Он сказал, что это собака. Она съела входную дверь. 🚪\nВся история — по ссылке внизу шортса! 👇",'#shorts #анимация #юмор','Какой он породы? 🐾 Только неправильные ответы.'),
es=("El abuelo dijo que era un PERRO… 🐶","Dijo que era un perro. Se comió la puerta de casa. 🚪\nHistoria completa: ¡toca el enlace de abajo! 👇",'#shorts #animacion #humor','¿De qué raza es? 🐾 Solo respuestas incorrectas.'),
de=("Opa sagte, das ist ein HUND… 🐶","Er sagte, das ist ein Hund. Der hat die Haustür gefressen. 🚪\nDie ganze Geschichte: tippe unten auf den Link! 👇",'#shorts #animation #lustig','Welche Rasse ist er? 🐾 Nur falsche Antworten.'),
it=("Il nonno ha detto che è un CANE… 🐶","Ha detto che è un cane. Si è mangiato la porta di casa. 🚪\nStoria completa: tocca il link in basso! 👇",'#shorts #animazione #divertente','Di che razza è? 🐾 Solo risposte sbagliate.'),
fr=("Papi a dit que c'est un CHIEN… 🐶","Il a dit que c'est un chien. Il a mangé la porte d'entrée. 🚪\nL'histoire complète : touche le lien en bas ! 👇",'#shorts #animation #humour','De quelle race est-il ? 🐾 Mauvaises réponses uniquement.'),
pt=("O vovô disse que é um CACHORRO… 🐶","Ele disse que é um cachorro. Ele comeu a porta da frente. 🚪\nHistória completa: toque no link aqui embaixo! 👇",'#shorts #animação #humor','Qual é a raça dele? 🐾 Só respostas erradas.'))
B.H.clear();B.T.clear()
for l in B.L:
    c,n=l[0],l[1];t,d,h,p=X[c];assert len(t)<=100
    B.T.append(f'\n══════ {n} ══════\n');B.H.append(f'<section id="{c}"><h2>{n}</h2><p class="n">'+('Видео: SHORT_DOG_EN.mp4' if c=='en' else f'Дорожка: short_{c}.mp3')+'</p>')
    B.box('Название',t,2)
    if c!='ru':B.H.append(f'<p class="n">По-русски: {X["ru"][0]}</p>')
    B.box('Описание',d+'\n\n'+MUS+'\n\n'+h,8)
    if c=='en':B.box('Теги (одно поле на все языки)',B.ALL,5)
    B.box('Закреплённый комментарий',p,2);B.H.append('</section>')
P=B.P;i=P.index('<section');j=P.rindex('</section>')+10
P=(P[:i]+''.join(B.H)+P[j:]).replace('Серия «Собака»: тексты для YouTube','Шортс «Собака»: тексты для YouTube').replace('Публикация: DOG','Шортс: DOG')
open('publish_short.html','w').write(P);open('publish_short.txt','w').write('ШОРТС «СОБАКА»: ТЕКСТЫ ДЛЯ YOUTUBE\n'+'\n'.join(B.T))
