# -*- coding: utf-8 -*-
# тексты тизера-шортса на 7 языках → publish_short.html/.txt (шаблон и кнопки из publish.py)
import publish as B,re
MUS='Music: Kevin MacLeod (incompetech.com), CC BY 4.0 http://creativecommons.org/licenses/by/4.0/ : "Fluffing a Duck", "Sneaky Snitch", "Heartwarming", "Volatile Reaction"'
X=dict(
en=("Touch an Animal = Get Its POWER… 🦍","He touched a gorilla. Then a pigeon landed on him. 🐦\nFull story: tap the link at the bottom of the Short! 👇",'#shorts #animation #whatif','Which animal would you touch? 🦍🐆🦥 And why NOT the pigeon?'),
ru=("Тронул животное = получил его СИЛУ… 🦍","Он дотронулся до гориллы. А потом на него сел голубь. 🐦\nВся история — по ссылке внизу шортса! 👇",'#shorts #анимация #чтоесли','До кого бы ты дотронулся? 🦍🐆🦥 И почему НЕ до голубя?'),
es=("Tocas un animal = recibes su PODER… 🦍","Tocó a un gorila. Luego se le posó una paloma. 🐦\nHistoria completa: ¡toca el enlace de abajo! 👇",'#shorts #animacion #ysi','¿Qué animal tocarías? 🦍🐆🦥 ¿Y por qué NO la paloma?'),
de=("Tier berührt = seine KRAFT bekommen… 🦍","Er hat einen Gorilla berührt. Dann landete eine Taube auf ihm. 🐦\nDie ganze Geschichte: tippe unten auf den Link! 👇",'#shorts #animation #waswärewenn','Welches Tier würdest du berühren? 🦍🐆🦥 Und warum NICHT die Taube?'),
it=("Tocchi un animale = ricevi il suo POTERE… 🦍","Ha toccato un gorilla. Poi gli si è posato addosso un piccione. 🐦\nStoria completa: tocca il link in basso! 👇",'#shorts #animazione #ese','Quale animale toccheresti? 🦍🐆🦥 E perché NON il piccione?'),
fr=("Toucher un animal = avoir son POUVOIR… 🦍","Il a touché un gorille. Puis un pigeon s'est posé sur lui. 🐦\nL'histoire complète : touche le lien en bas ! 👇",'#shorts #animation #etsi','Quel animal toucherais-tu ? 🦍🐆🦥 Et pourquoi PAS le pigeon ?'),
pt=("Tocou num animal = ganhou o PODER dele… 🦍","Ele tocou num gorila. Depois um pombo pousou nele. 🐦\nHistória completa: toque no link aqui embaixo! 👇",'#shorts #animação #ese','Qual animal você tocaria? 🦍🐆🦥 E por que NÃO o pombo?'))
B.H.clear();B.T.clear()
for l in B.L:
    c,n=l[0],l[1];t,d,h,p=X[c];assert len(t)<=100
    B.T.append(f'\n══════ {n} ══════\n');B.H.append(f'<section id="{c}"><h2>{n}</h2><p class="n">'+('Видео: SHORT_ANIMALS_EN.mp4' if c=='en' else f'Дорожка: short_{c}.mp3')+'</p>')
    B.box('Название',t,2)
    if c!='ru':B.H.append(f'<p class="n">По-русски: {X["ru"][0]}</p>')
    B.box('Описание',d+'\n\n'+MUS+'\n\n'+h,8)
    if c=='en':B.box('Теги (одно поле на все языки)',B.ALL,5)
    B.box('Закреплённый комментарий',p,2);B.H.append('</section>')
P=B.P;i=P.index('<section');j=P.rindex('</section>')+10
P=(P[:i]+''.join(B.H)+P[j:]).replace('Серия «Животные»: тексты для YouTube','Шортс «Животные»: тексты для YouTube').replace('Публикация: ANIMALS','Шортс: ANIMALS')
open('publish_short.html','w').write(P);open('publish_short.txt','w').write('ШОРТС «ЖИВОТНЫЕ»: ТЕКСТЫ ДЛЯ YOUTUBE\n'+'\n'.join(B.T))
