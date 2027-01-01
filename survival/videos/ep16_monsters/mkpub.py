# тексты публикации серии 16: python3 mkpub.py → publish_ep16.txt
import os
MUS='''Music by Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
http://creativecommons.org/licenses/by/4.0/
"Fluffing a Duck", "Sneaky Snitch", "Hidden Agenda", "Heartwarming", "Volatile Reaction", "Rising Tide"'''
RT='(Ты SSS… и ПЛАТИШЬ монстрам, чтобы они тебя побили!)'
RA=['(Монстры бьют тебя за ПЕЧЕНЬЕ… а твой брат думает, что он герой!)','(Ты проигрываешь каждый бой… НАРОЧНО!)']
RC='(Когда ты догадался, кто такой «М»? 🍪 А кто ДРУГАЯ М?)'
L=[('🇮🇹 Итальянский (основной)','Sei SSS… e PAGHI i mostri per farti picchiare!',
["I mostri ti picchiano per dei BISCOTTI… e tuo fratello crede di essere un eroe!","Perdi ogni battaglia… APPOSTA!"],
'''E se pagassi i mostri per perdere… solo per far sorridere tuo fratello?

Max era un eroe. Poi è caduto un ponte, e lui non si è più alzato dal letto. Tu sei un SSS, il più forte della città. Ma non glielo dici. Invece assumi dei mostri: 40 biscotti, e loro fanno finta di batterti. Così Max può salvarti. 🍪👾

Provini per mostri, una regista ragno, un'evasione con le prove generali… e un vero eroe che filma tutto.

Poi, sabato, arriva un mostro che nessuno ha pagato. 😱

Guarda fino all'ultima inquadratura: nel quaderno di Glorp c'è un'altra lettera.

👇 Tu lo diresti, a tuo fratello? Scrivilo nei commenti!''','#esefosse #animazione #storia','e se, mostri, eroe sss, rango sss, poteri segreti, finge di essere debole, fratelli, storia animata, animazione, cartone animato, supereroi, colpo di scena','Quando hai capito chi era "M"? 🍪 E chi è l\'ALTRA M?'),
('🇬🇧 Английский',"You're SSS-RANK… and You PAY Monsters to Beat You Up!",
["Monsters Beat You Up for COOKIES… and Your Brother Thinks He's a Hero!","You Lose Every Fight… ON PURPOSE!"],
'''What if you paid monsters to beat you… just to make your brother smile?

Max was a hero. Then a bridge fell, and he never got out of bed again. You are an SSS, the strongest in the city. But you don't tell him. You hire monsters instead: 40 cookies, and they pretend to win. So Max can save you. 🍪👾

Monster auditions, a spider who directs, a jailbreak with rehearsals… and a real hero who films it all.

Then, on Saturday, a monster comes that nobody paid. 😱

Watch until the very last shot: there is one more letter in Glorp's book.

👇 Would you tell your brother? Tell me in the comments!''','#whatif #animation #story','what if, monsters, sss rank hero, rank sss, secret powers, pretends to be weak, brothers, animated story, animation, cartoon, superheroes, plot twist','When did you guess who "M" was? 🍪 And who is the OTHER M?'),
('🇷🇺 Русский','Ты SSS… и ПЛАТИШЬ монстрам, чтобы они тебя побили!',
['Монстры бьют тебя за ПЕЧЕНЬЕ… а твой брат думает, что он герой!','Ты проигрываешь каждый бой… НАРОЧНО!'],
'''Что, если платить монстрам за проигрыш… только чтобы брат улыбнулся?

Макс был героем. Потом рухнул мост, и он перестал вставать с кровати. Ты SSS, самый сильный в городе. Но ты ему не говоришь. Вместо этого нанимаешь монстров: 40 печений, и они делают вид, что побеждают. А Макс тебя спасает. 🍪👾

Кастинг монстров, паучиха-режиссёр, побег из тюрьмы с репетициями… и настоящий герой, который всё это снимает.

А в субботу приходит чудовище, которому никто не платил. 😱

Досмотри до последнего кадра: в тетради Глорпа есть ещё одна буква.

👇 Ты бы признался брату? Пиши в комментариях!''','#чтоесли #анимация #история','что если, монстры, герой sss, ранг sss, тайная сила, притворяется слабым, братья, анимационная история, анимация, мультик, супергерои','Когда ты догадался, кто такой «М»? 🍪 А кто ДРУГАЯ М?'),
('🇪🇸 Испанский','Eres SSS… ¡y les PAGAS a los monstruos para que te ganen!',
['Los monstruos te pegan por GALLETAS… ¡y tu hermano cree que es un héroe!','Pierdes todas las peleas… ¡A PROPÓSITO!'],
'''¿Y si pagaras a los monstruos para perder… solo para que tu hermano sonría?

Max era un héroe. Luego se cayó un puente y ya no se levantó de la cama. Tú eres un SSS, el más fuerte de la ciudad. Pero no se lo dices. Contratas monstruos: 40 galletas, y ellos fingen que te ganan. Así Max puede salvarte. 🍪👾

Un casting de monstruos, una araña directora, una fuga con ensayos… y un héroe de verdad que lo graba todo.

Y el sábado llega un monstruo al que nadie pagó. 😱

Mira hasta el último plano: en el cuaderno de Glorp hay otra letra.

👇 ¿Se lo dirías a tu hermano? ¡Escríbelo en los comentarios!''','#ysi #animacion #historia','y si, monstruos, héroe sss, rango sss, poderes secretos, finge ser débil, hermanos, historia animada, animación, dibujos animados, superhéroes','¿Cuándo adivinaste quién era "M"? 🍪 ¿Y quién es la OTRA M?'),
('🇩🇪 Немецкий','Du bist SSS… und BEZAHLST Monster, damit sie dich besiegen!',
['Monster verprügeln dich für KEKSE… und dein Bruder hält sich für einen Helden!','Du verlierst jeden Kampf… MIT ABSICHT!'],
'''Was wäre, wenn du Monster bezahlst, damit sie gewinnen… nur damit dein Bruder lächelt?

Max war ein Held. Dann stürzte eine Brücke ein, und er stand nicht mehr aus dem Bett auf. Du bist ein SSS, der Stärkste der Stadt. Aber du sagst es ihm nicht. Du heuerst Monster an: 40 Kekse, und sie tun so, als würden sie gewinnen. Dann kann Max dich retten. 🍪👾

Ein Monster-Casting, eine Spinne als Regisseurin, ein Ausbruch mit Proben… und ein echter Held, der alles filmt.

Und am Samstag kommt ein Monster, das niemand bezahlt hat. 😱

Schau bis zum letzten Bild: In Glorps Heft steht noch ein Buchstabe.

👇 Würdest du es deinem Bruder sagen? Schreib es in die Kommentare!''','#waswärewenn #animation #geschichte','was wäre wenn, monster, sss held, rang sss, geheime kräfte, tut schwach, brüder, animierte geschichte, animation, zeichentrick, superhelden','Wann hast du erraten, wer "M" ist? 🍪 Und wer ist das ANDERE M?'),
('🇫🇷 Французский','Tu es SSS… et tu PAIES des monstres pour qu\'ils te battent !',
["Des monstres te tapent pour des COOKIES… et ton frère se prend pour un héros !","Tu perds chaque combat… EXPRÈS !"],
'''Et si tu payais des monstres pour perdre… juste pour faire sourire ton frère ?

Max était un héros. Puis un pont est tombé, et il n'est plus sorti de son lit. Toi, tu es un SSS, le plus fort de la ville. Mais tu ne lui dis rien. Tu engages des monstres : 40 cookies, et ils font semblant de gagner. Comme ça, Max peut te sauver. 🍪👾

Un casting de monstres, une araignée metteuse en scène, une évasion avec répétitions… et un vrai héros qui filme tout.

Et samedi arrive un monstre que personne n'a payé. 😱

Regarde jusqu'au dernier plan : il y a une autre lettre dans le cahier de Glorp.

👇 Tu le dirais à ton frère ? Dis-le en commentaire !''','#etsi #animation #histoire','et si, monstres, héros sss, rang sss, pouvoirs secrets, fait semblant d\'être faible, frères, histoire animée, animation, dessin animé, super-héros','Quand as-tu deviné qui était « M » ? 🍪 Et qui est L\'AUTRE M ?'),
('🇧🇷 Португальский','Você é SSS… e PAGA os monstros para baterem em você!',
['Os monstros batem em você por BISCOITOS… e seu irmão acha que é herói!','Você perde todas as lutas… DE PROPÓSITO!'],
'''E se você pagasse os monstros para perder… só para o seu irmão sorrir?

O Max era um herói. Aí uma ponte caiu, e ele nunca mais saiu da cama. Você é um SSS, o mais forte da cidade. Mas não conta para ele. Você contrata monstros: 40 biscoitos, e eles fingem que ganham. Assim o Max pode salvar você. 🍪👾

Teste de elenco para monstros, uma aranha diretora, uma fuga com ensaio… e um herói de verdade que filma tudo.

E no sábado chega um monstro que ninguém pagou. 😱

Assista até a última cena: tem mais uma letra no caderno do Glorp.

👇 Você contaria para o seu irmão? Conta nos comentários!''','#ese #animacao #historia','e se, monstros, herói sss, rank sss, poderes secretos, finge ser fraco, irmãos, história animada, animação, desenho animado, super-heróis','Quando você adivinhou quem era o "M"? 🍪 E quem é o OUTRO M?')]
o=['СЕРИЯ «ТЫ ПЛАТИШЬ МОНСТРАМ»: ТЕКСТЫ ДЛЯ YOUTUBE']
for n,t,a,d,h,g,c in L:
    r='Русский' in n
    o+=['',f'══════ {n} ══════','--- Название ---',t]+([] if r else [RT])+['Запасные для теста:']
    for x,y in zip(a,RA):o+=[x]+([] if r else [y])
    o+=['','--- Описание ---',d,'',MUS,'',h,'','--- Теги ---',g,'','--- Закреплённый комментарий ---',c]+([] if r else [RC])
    for x in[t]+a:assert len(x)<=100,x
open(os.path.dirname(os.path.abspath(__file__))+'/publish_ep16.txt','w').write('\n'.join(o)+'\n')
