# Сериал «The Earth Stopped Spinning», серии 1–2. Сюжет: STORY.md.
# Абзац: (список кусков (говорящий, текст), перевод на русский). Числа в EN — словами (для TTS).
# Рассказчик "narr:<настроение>" (story, tense, whisper, excited, dark); персонажи: mom, benny, ray, deacon, radio.
# python script.py -> script_e1.txt, script_e2.txt (EN для озвучки) + script_s01.docx (EN + RU для пользователя).
import re
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
MOM, BEN, RAY, DEA, RADIO = "mom", "benny", "ray", "deacon", "radio"
EP = {}
def ep(num, title, ru): EP[num] = {"title": title, "ru": ru, "items": []}; global CUR; CUR = EP[num]["items"]
def ch(title): CUR.append(("ch", title))
def p(segs, ru): CUR.append(("p", segs, ru))

# ───────────────────────── СЕРИЯ 1 ─────────────────────────
ep(1, "The Earth Stopped Spinning — Episode 1: The Sun Rose. Then It Changed Its Mind.",
      "Земля перестала вращаться — Серия 1: Солнце взошло. А потом передумало.")

ch("Крючок")
p([n(T, "At six twelve in the morning, the sun came up. Then it changed its mind. And it started going back down. In the east.")],
  "В шесть двенадцать утра взошло солнце. А потом передумало. И начало опускаться обратно. На востоке.")
p([n(DK, "The Earth has stopped spinning. Not slowed down. Stopped.")],
  "Земля перестала вращаться. Не замедлилась. Остановилась.")
p([n(T, "And now the sunset is crawling across America at two and a half miles an hour. The speed of a slow walk. Behind it comes a night that will last six months. Minus forty degrees. No sunrise. No mercy.")],
  "И теперь закат ползёт по Америке со скоростью четыре километра в час. Это скорость медленного шага. А за ним идёт ночь, которая продлится полгода. Минус сорок. Ни одного рассвета. Ни капли пощады.")
p([n(EX, "So there's only one rule left on Earth. Keep walking with the sunset, and you live. Stop, and the night catches you.")],
  "Так что на Земле осталось только одно правило. Иди вместе с закатом — и будешь жить. Остановишься — тебя догонит ночь.")
p([n(WH, "On day forty-one, you'll stop walking. You'll sit down in the snow and watch the last light leave you. On purpose.")],
  "На сорок первый день ты перестанешь идти. Сядешь в снег и будешь смотреть, как уходит последний свет. Нарочно.")
p([n(S, "And the reason why starts with a phone call from your mom.")],
  "А причина этого начинается со звонка твоей мамы.")

ch("1. The Sun Is Late (Day 1) / Солнце опаздывает (день 1)")
p([n(S, "You're nineteen. You deliver pizza in Houston, Texas, on a scooter with a cracked mirror. Your mom is a nurse. Night shifts. Your little brother Benny is nine. He has asthma, a dinosaur backpack, and an opinion about everything.")],
  "Тебе девятнадцать. Ты развозишь пиццу в Хьюстоне, штат Техас, на скутере с треснувшим зеркалом. Мама — медсестра, работает в ночные смены. Младшему брату Бенни девять. У него астма, рюкзак с динозавром и своё мнение обо всём.")
p([n(S, "On Monday, Benny looks at his watch, then at the window."), (BEN, "The sun is late."), n(S, "You tell him the sun is never late. You're wrong.")],
  "В понедельник Бенни смотрит на часы, потом в окно. — Солнце опаздывает. — Ты говоришь ему, что солнце никогда не опаздывает. Ты ошибаешься.")
p([n(T, "Sunset is supposed to be at six oh five. It comes at six thirty-one. Twenty-six minutes late. Every channel says the same thing. The Earth is slowing down. Nobody knows why. Everybody has a theory. Nobody has a plan.")],
  "Закат должен быть в шесть ноль пять. Он наступает в шесть тридцать одну. На двадцать шесть минут позже. Все каналы говорят одно и то же: Земля замедляется. Никто не знает почему. У всех есть теория. Ни у кого нет плана.")
p([n(DK, "Here's what you don't know yet. At the equator, the ground is moving at a thousand miles an hour. Every ocean, every cloud, every person on Earth is riding a spinning ball. And that ball is hitting the brakes.")],
  "Вот чего ты пока не знаешь. На экваторе земля несётся со скоростью тысяча шестьсот километров в час. Каждый океан, каждое облако, каждый человек на Земле едет на вращающемся шаре. И этот шар жмёт на тормоз.")

ch("2. The Sea Leaves (Day 4) / Море уходит (день 4)")
p([n(T, "By day four, a day lasts forty hours. Schools are closed. Gas stations have lines a mile long. And the wind never stops. Always from the west. Always cold.")],
  "К четвёртому дню сутки длятся сорок часов. Школы закрыты. У заправок очереди на полтора километра. А ветер не стихает ни на минуту. Всегда с запада. Всегда холодный.")
p([n(S, "Then the sea leaves. You take Benny down to Galveston beach, and the beach is longer. Half a mile longer. Fish flapping on wet sand. A shrimp boat lying on its side like a sleeping dog.")],
  "А потом уходит море. Ты везёшь Бенни на пляж в Галвестоне, а пляж стал длиннее. На восемьсот метров длиннее. На мокром песке бьётся рыба. Креветочная лодка лежит на боку, как спящая собака.")
p([n(S, "The spin used to throw the oceans toward the equator, like water in a bucket you swing around your head. Now the spin is fading. And the water is sliding north. Toward the poles. The Gulf of Mexico is draining away.")],
  "Вращение раньше отбрасывало океаны к экватору, как воду в ведре, которое крутишь над головой. Теперь вращение слабеет. И вода сползает на север. К полюсам. Мексиканский залив утекает.")
p([n(S, "Benny picks up a starfish and asks the question nobody on TV will answer."), (BEN, "Where is all the water going?"), n(WH, "Remember that starfish. He'll keep it in his dinosaur backpack until the very end.")],
  "Бенни поднимает морскую звезду и задаёт вопрос, на который никто по телевизору не отвечает. — Куда уходит вся вода? — Запомни эту звезду. Он будет носить её в рюкзаке с динозавром до самого конца.")

ch("3. The Sun Changes Its Mind (Day 9) / Солнце передумало (день 9)")
p([n(T, "Day nine. Six twelve in the morning. Your mom is at the hospital, on her night shift. You're on the roof with Benny, wrapped in a blanket, watching the sunrise. The sun climbs a hand's width above the houses. And stops.")],
  "День девятый. Шесть двенадцать утра. Мама в больнице, на ночной смене. Вы с Бенни сидите на крыше, завернувшись в плед, и смотрите на рассвет. Солнце поднимается над домами на ширину ладони. И останавливается.")
p([n(S, "It hangs there all day. All night. The whole street stands outside, looking east, waiting for it to move. Dogs won't stop barking. Somebody's grandma is praying out loud.")],
  "Оно висит так весь день. Всю ночь. Вся улица стоит на дворе, смотрит на восток и ждёт, когда оно сдвинется. Собаки не перестают лаять. Чья-то бабушка молится вслух.")
p([n(DK, "On day ten, it moves. Backwards. Slowly, slowly, the sun sinks back down into the east. Where it came from.")],
  "На десятый день оно сдвигается. Назад. Медленно-медленно солнце опускается обратно на востоке. Туда, откуда пришло.")
p([n(S, "Here's why. The Earth stopped turning, but it's still flying around the sun. Once a year. So now, one day lasts one year. Six months of light. Six months of night. And the sun rises in the west and sets in the east.")],
  "Вот почему. Земля перестала крутиться, но всё ещё летит вокруг Солнца. Один оборот в год. Значит, теперь одни сутки длятся год. Полгода свет. Полгода ночь. И солнце встаёт на западе, а садится на востоке.")
p([(RADIO, "This is the Emergency Alert System. Night is approaching from the west. Night will last approximately six months. Temperatures will fall below minus forty. Move east. Stay in the light.")],
  "— Говорит система экстренного оповещения. С запада приближается ночь. Ночь продлится примерно шесть месяцев. Температура опустится ниже минус сорока. Двигайтесь на восток. Оставайтесь на свету.")
p([n(T, "Do the math. The night is coming at sixty miles a day. A person on foot can walk twenty. Every day you lose forty miles. In one week, the dark catches everybody who walks.")],
  "Посчитай. Ночь движется со скоростью почти сто километров в сутки. Пешком человек проходит тридцать. Каждый день ты проигрываешь семьдесят километров. Через неделю темнота догонит всех, кто идёт пешком.")

ch("4. Mom's Call / Звонок мамы")
p([n(S, "Your phone buzzes. Mom. Behind her voice, alarms, beeping machines, somebody shouting for a doctor.")],
  "Звонит телефон. Мама. За её голосом сирены, пищат аппараты, кто-то зовёт врача.")
p([(MOM, "Listen to me. Take Benny. Take his inhalers, all of them. Walk east. Don't wait for me."), n(S, "You ask what about her."), (MOM, "I have patients who can't walk. Somebody has to stay. I'll find you. I promise. Now promise me you'll walk.")],
  "— Слушай меня. Бери Бенни. Бери его ингаляторы, все. Идите на восток. Не ждите меня. — Ты спрашиваешь: а как же она? — У меня пациенты, которые не могут ходить. Кто-то должен остаться. Я вас найду. Обещаю. А теперь пообещай мне, что пойдёшь.")
p([n(WH, "You promise. The line goes dead. You'll hear her voice again. But not on this phone.")],
  "Ты обещаешь. Связь обрывается. Ты ещё услышишь её голос. Но не по этому телефону.")
p([n(S, "You pack in four minutes. Water. Peanut butter. Your mom's winter coat for Benny. Three inhalers. You check the counter on the newest one. Ninety-three puffs left. Remember that number.")],
  "Ты собираешься за четыре минуты. Вода. Арахисовая паста. Мамина зимняя куртка для Бенни. Три ингалятора. Смотришь на счётчик самого нового. Осталось девяносто три вдоха. Запомни это число.")

ch("5. The Convoy (Day 12) / Конвой (день 12)")
p([n(S, "Interstate ten, heading east. It isn't a highway anymore. It's a river of people. Cars with no gas, pushed by hand. Shopping carts. A man carrying his old mother on his back. Benny sits behind you on the pizza scooter, hugging your waist, a quarter tank of gas between you and the night.")],
  "Межштатная трасса номер десять, на восток. Это уже не трасса. Это река людей. Машины без бензина, которые толкают руками. Тележки из супермаркетов. Мужчина несёт на спине старую мать. Бенни сидит сзади на скутере для пиццы и обнимает тебя за пояс. Между вами и ночью четверть бака бензина.")
p([n(T, "Look back, and you can see it. In the west, the sky isn't orange anymore. It's a dark blue wall. Every hour it's a little closer. And when the wind blows from it, your breath turns white.")],
  "Оглянись, и ты её увидишь. На западе небо больше не оранжевое. Это тёмно-синяя стена. С каждым часом она чуть ближе. А когда оттуда дует ветер, изо рта идёт пар.")
p([n(S, "Then you hear the horns. A line of trucks pushes through the crowd. Fuel tankers. Heated trailers with lights in the windows. On the first truck, a man with a loudspeaker.")],
  "И тут ты слышишь гудки. Сквозь толпу пробивается колонна грузовиков. Бензовозы. Тёплые фургоны со светом в окнах. На первом грузовике человек с громкоговорителем.")
p([(DEA, "Seats in the convoy! Fuel, food, heat! Price is everything you've got. And remember, the convoy never stops!"), n(S, "His name is Deacon. People throw wedding rings, car keys and guns up to his men. Some get a seat. Most get nothing.")],
  "— Места в Конвое! Бензин, еда, тепло! Цена — всё, что у вас есть. И запомните: Конвой никогда не останавливается! — Его зовут Дикон. Люди бросают его людям обручальные кольца, ключи от машин, оружие. Кто-то получает место. Большинство — ничего.")
p([n(S, "You have three hundred and forty dollars. Deacon laughs at you. The convoy rolls on.")],
  "У тебя триста сорок долларов. Дикон смеётся тебе в лицо. Конвой едет дальше.")

ch("6. Night Is Coming (Day 14) / Ночь идёт (день 14)")
p([n(T, "Day fourteen. Somewhere in Louisiana, the scooter coughs, shakes, and dies. Empty. You push it for a mile, then you leave it on the side of the road with three hundred other dead vehicles.")],
  "День четырнадцатый. Где-то в Луизиане скутер кашляет, трясётся и глохнет. Пусто. Ты толкаешь его ещё полтора километра, а потом бросаешь на обочине среди трёхсот других мёртвых машин.")
p([n(T, "Now you walk. Twenty miles a day, if you're lucky. And the night walks sixty.")],
  "Теперь вы идёте пешком. Тридцать километров в день, если повезёт. А ночь проходит сто.")
p([n(S, "The cold comes first. Frost on the guardrails. Then Benny starts to wheeze. Puff. Puff. You look at the counter. Fifty-eight.")],
  "Сначала приходит холод. Иней на ограждениях. Потом Бенни начинает хрипеть. Вдох. Вдох. Ты смотришь на счётчик. Пятьдесят восемь.")
p([n(DK, "On the third night without sleep, Benny sits down on the asphalt."), (BEN, "I can't. I can't walk anymore."), n(DK, "Behind you, the last orange light is sliding off the road. The dark is so close you can hear it. Car alarms going quiet, one by one, as the cold kills their batteries.")],
  "На третью ночь без сна Бенни садится прямо на асфальт. — Я не могу. Я больше не могу идти. — Позади тебя последний оранжевый свет сползает с дороги. Темнота так близко, что её слышно: одна за другой замолкают сигнализации машин, мороз убивает их аккумуляторы.")
p([n(WH, "And then, out of the dark, a light. A flashlight. Somebody is walking out of the night. Toward you. That's impossible. Nobody comes back from the night.")],
  "И тут из темноты появляется свет. Фонарик. Кто-то выходит из ночи. Прямо к тебе. Это невозможно. Из ночи никто не возвращается.")
p([n(S, "An old man with frost in his beard. A dog at his feet. He looks at Benny. Then at you. And he says the last thing you expect to hear."), (RAY, "Don't go east, kid. East is where everyone dies.")],
  "Старик с инеем в бороде. У ног собака. Он смотрит на Бенни. Потом на тебя. И говорит то, чего ты ожидаешь меньше всего. — Не ходи на восток, малыш. На востоке все умирают.")
p([n(EX, "Who is he? What did he see in the dark? And why did your mom's voice just come out of the radio on his belt? That's in episode two. Subscribe, so the night doesn't catch you without it.")],
  "Кто он? Что он видел в темноте? И почему из рации у него на поясе только что прозвучал голос твоей мамы? Это во второй серии. Подпишись, чтобы ночь не застала тебя без неё.")

# ───────────────────────── СЕРИЯ 2 ─────────────────────────
ep(2, "The Earth Stopped Spinning — Episode 2: Never Stop Walking",
      "Земля перестала вращаться — Серия 2: Никогда не останавливайся")

ch("Крючок")
p([n(T, "The Earth has stopped spinning. The sunset moves at walking speed. Behind it, six months of night. You have a nine-year-old brother with asthma, fifty-eight puffs left in his inhaler, and no way to keep up.")],
  "Земля перестала вращаться. Закат движется со скоростью шага. За ним — полгода ночи. У тебя девятилетний брат с астмой, пятьдесят восемь вдохов в ингаляторе и никакой возможности успеть.")
p([n(DK, "Today, you'll make the worst trade of your life. You'll trade your brother for a seat in a truck.")],
  "Сегодня ты совершишь худшую сделку в своей жизни. Ты обменяешь брата на место в грузовике.")
p([n(WH, "And by the end of this sunset, the one that never ends, you'll know why your mom begged you not to.")],
  "А к концу этого заката, того, что никогда не кончается, ты узнаешь, почему мама умоляла тебя этого не делать.")

ch("1. The Man From the Dark / Человек из темноты")
p([n(S, "His name is Ray. Sixty-seven. Forty years driving trucks. His dog is a fat old beagle called Biscuit. Three days ago, Biscuit ran off into the night, and Ray went in after her. Three days in the dark. At minus twenty. For a dog.")],
  "Его зовут Рэй. Шестьдесят семь лет. Сорок лет за рулём грузовиков. Его собака — толстая старая гончая по кличке Бисквит. Три дня назад Бисквит убежала в ночь, и Рэй пошёл за ней. Три дня в темноте. При минус двадцати. Ради собаки.")
p([n(S, "You ask about the radio. About your mom's voice. Ray shrugs. It's an old ham radio. Mostly static. But sometimes a woman reads a list of names. Patients. Kids. Over and over.")],
  "Ты спрашиваешь про рацию. Про мамин голос. Рэй пожимает плечами. Это старая любительская рация. В основном там шум. Но иногда какая-то женщина зачитывает список имён. Пациенты. Дети. Снова и снова.")
p([(RAY, "Out there in the dark, there are lights, kid. People. Under the ground. I saw them."), n(S, "You decide the cold has broken something in his head. You'll be wrong about that too.")],
  "— Там, в темноте, есть огни, малыш. Люди. Под землёй. Я их видел. — Ты решаешь, что мороз что-то сломал у него в голове. В этом ты тоже ошибёшься.")
p([n(S, "You ask him why east means death. He looks at Benny, shivering in your mom's coat."), (RAY, "Sooner or later, everybody who walks east dies. But not today. Your brother won't last a night in the dark. So today, we walk.")],
  "Ты спрашиваешь, почему восток — это смерть. Он смотрит на Бенни, который дрожит в маминой куртке. — Рано или поздно все, кто идёт на восток, умирают. Но не сегодня. Твой брат не переживёт ни одной ночи в темноте. Так что сегодня мы идём.")

ch("2. The Rules of the Sunset / Правила заката")
p([n(S, "Ray lifts Benny onto his shoulders like he weighs nothing, and he walks. And as he walks, he gives you the rules. He says he's buried enough people who didn't know them.")],
  "Рэй сажает Бенни себе на плечи, будто тот ничего не весит, и идёт. И по дороге объясняет тебе правила. Говорит, что похоронил достаточно людей, которые их не знали.")
p([(RAY, "Rule one. Never sleep more than six hours. Every hour you sleep, the night walks two and a half miles closer.")],
  "— Правило первое. Никогда не спи больше шести часов. Каждый час, пока ты спишь, ночь подходит на четыре километра ближе.")
p([(RAY, "Rule two. Never walk into the light. Over there, east, the sun's been standing still for two weeks. The ground's so hot you can fry an egg on a car roof. In a month, it'll fry you.")],
  "— Правило второе. Никогда не уходи в свет. Там, на востоке, солнце стоит на месте уже две недели. Земля так раскалилась, что на крыше машины можно жарить яичницу. Через месяц так зажарит тебя.")
p([(RAY, "Rule three. Never follow the convoy."), n(S, "You ask why. He doesn't answer. He just walks faster.")],
  "— Правило третье. Никогда не иди за Конвоем. — Ты спрашиваешь почему. Он не отвечает. Просто идёт быстрее.")

ch("3. Bicycles (Day 16) / Велосипеды (день 16)")
p([n(T, "Lake Charles. A Walmart with its doors torn off. Inside, it's been stripped to the shelves. Food, gone. Water, gone. Guns, gone. Batteries, gone.")],
  "Лейк-Чарльз. Walmart с сорванными дверями. Внутри всё вычищено до полок. Еды нет. Воды нет. Оружия нет. Батареек нет.")
p([n(EX, "But in the back, behind the garden center, nobody touched them. Bicycles. Forty of them. Everyone was looking for cars. Nobody thought about bikes.")],
  "Но в глубине, за отделом для сада, к ним никто не притронулся. Велосипеды. Сорок штук. Все искали машины. О велосипедах не подумал никто.")
p([n(S, "On a bike, you can do sixty miles a day. The same speed as the night. For the first time since the Earth stopped, you're not losing. You hook a kid's trailer to your bike, put Benny inside, and Biscuit jumps in on top of him.")],
  "На велосипеде можно проехать сто километров в день. Столько же, сколько проходит ночь. Впервые с тех пор, как остановилась Земля, ты не проигрываешь. Ты цепляешь к велосипеду детский прицеп, сажаешь туда Бенни, а сверху на него запрыгивает Бисквит.")
p([n(S, "And then the strangest thing happens. The wind. Cold air from the night is always rushing toward the warm side. Always east. Always at your back. For the first time, the night is pushing you forward.")],
  "А потом случается самое странное. Ветер. Холодный воздух с ночной стороны всё время рвётся к тёплой. Всегда на восток. Всегда в спину. Впервые ночь толкает тебя вперёд.")

ch("4. The Camp That Slept (Day 17) / Лагерь, который уснул (день 17)")
p([n(S, "Day seventeen. You ride into a camp at a rest stop. Two hundred people. Tents, campfires, a kid playing guitar. It feels like a festival. After two weeks of running, it feels like home.")],
  "День семнадцатый. Вы въезжаете в лагерь на стоянке у трассы. Двести человек. Палатки, костры, мальчишка играет на гитаре. Похоже на фестиваль. После двух недель бегства это похоже на дом.")
p([n(S, "A man in a sheriff's jacket runs the camp. He says they've found a perfect spot. Water, a roof, a pharmacy across the road. They're tired of running. They're going to stay one more night. Just one.")],
  "Лагерем заправляет мужчина в куртке шерифа. Он говорит, что они нашли идеальное место. Вода, крыша, аптека через дорогу. Они устали бегать. Они останутся ещё на одну ночь. Всего на одну.")
p([n(EX, "A pharmacy. You run across the road. The shelves are smashed. But under the counter, in a box nobody opened, two inhalers. Benny's brand. Two hundred puffs each.")],
  "Аптека. Ты бежишь через дорогу. Полки разбиты. Но под прилавком, в коробке, которую никто не открыл, — два ингалятора. Та самая марка, что у Бенни. По двести вдохов в каждом.")
p([n(T, "Ray doesn't even get off his bike."), (RAY, "Six hours, kid. Not one minute more."), n(S, "The sheriff laughs at him. Everybody laughs. One night can't hurt.")],
  "Рэй даже не слезает с велосипеда. — Шесть часов, малыш. Ни минутой больше. — Шериф смеётся над ним. Смеются все. Одна ночь не повредит.")
p([n(DK, "You leave after six hours. They stay. Two days later, on the radio, a man is screaming the name of that rest stop. Then the screaming stops. And you remember the kid with the guitar.")],
  "Вы уезжаете через шесть часов. Они остаются. Через два дня по рации какой-то мужчина выкрикивает название той стоянки. Потом крик обрывается. И ты вспоминаешь мальчишку с гитарой.")
p([n(WH, "That night, you check your bag ten times. The two new inhalers are there. You'll need every puff. Because the night isn't the only thing coming.")],
  "В ту ночь ты десять раз проверяешь рюкзак. Два новых ингалятора на месте. Тебе понадобится каждый вдох. Потому что идёт не только ночь.")

ch("5. The Wind Wall (Day 19) / Стена ветра (день 19)")
p([n(T, "Until it doesn't. On day nineteen, the wind gets louder. The sky in front of you turns green. And then you see it. A wall of storm, from the ground to the clouds. Where hot air meets cold air, the sky is fighting itself.")],
  "Пока не перестаёт. На девятнадцатый день ветер становится громче. Небо впереди зеленеет. А потом ты это видишь. Стена бури от земли до облаков. Там, где горячий воздух встречается с холодным, небо воюет само с собой.")
p([n(T, "You hide under a bridge for nine hours. Breaking rule one. Hail the size of golf balls. Ray holds the trailer down with his whole body. And in the cold, wet air, Benny can't breathe.")],
  "Девять часов вы прячетесь под мостом. Нарушая первое правило. Град размером с мячик для гольфа. Рэй всем телом прижимает прицеп к земле. А в холодном мокром воздухе Бенни не может дышать.")
p([n(T, "You reach for the bag with the new inhalers. It's not there. The wind tore it off the trailer. You see it for one second, a dark shape rolling west along the road. Into the night. Gone.")],
  "Ты тянешься к рюкзаку с новыми ингаляторами. Его нет. Ветер сорвал его с прицепа. Ты видишь его одну секунду: тёмный комок катится по дороге на запад. В ночь. Всё.")
p([n(DK, "Puff. Puff. Puff. His lips are blue. His eyes are wide. Puff. You look at the counter of the old one. Twelve.")],
  "Вдох. Вдох. Вдох. Губы у него синие. Глаза огромные. Вдох. Ты смотришь на счётчик старого. Двенадцать.")
p([n(WH, "Twelve breaths. That's how much air your brother has left in the world.")],
  "Двенадцать вдохов. Столько воздуха осталось у твоего брата на всём свете.")

ch("6. Deacon's Offer (Day 21) / Предложение Дикона (день 21)")
p([n(S, "Baton Rouge. The bridge over the Mississippi. The only way east for fifty miles. And on the bridge, trucks parked across all four lanes. The convoy. Deacon's men are charging a toll to cross.")],
  "Батон-Руж. Мост через Миссисипи. Единственная дорога на восток на восемьдесят километров. А на мосту грузовики поперёк всех четырёх полос. Конвой. Люди Дикона берут плату за переход.")
p([n(S, "Deacon sees Benny in the trailer. Blue lips. The wheeze. And he smiles like he's been waiting for you.")],
  "Дикон видит Бенни в прицепе. Синие губы. Хрип. И улыбается так, будто давно тебя ждал.")
p([(DEA, "I've got a heated trailer. A nebulizer. A real doctor. Medicine for a month. The boy rides with us."), n(S, "You ask about yourself."), (DEA, "Just the boy. You walk.")],
  "— У меня есть тёплый фургон. Небулайзер. Настоящий врач. Лекарства на месяц. Мальчик едет с нами. — Ты спрашиваешь: а ты? — Только мальчик. Ты идёшь пешком.")
p([n(T, "Ray grabs your arm. He doesn't say a word. He just shakes his head. Slowly. Benny coughs into his dinosaur backpack.")],
  "Рэй хватает тебя за руку. Не говорит ни слова. Только качает головой. Медленно. Бенни кашляет в свой рюкзак с динозавром.")
p([n(EX, "Twelve puffs left, or a doctor and a warm bed. What would you do? Tell me in the comments. Because you only have ten seconds to decide.")],
  "Двенадцать вдохов или врач и тёплая постель. А ты бы что сделал? Напиши в комментариях. Потому что на решение у тебя десять секунд.")
p([n(DK, "You say yes.")],
  "Ты говоришь «да».")
p([n(S, "Benny reaches into his backpack and puts the starfish in your hand."), (BEN, "So you have to come and get it back."), n(S, "The door of the trailer closes. The convoy starts its engines. And it never stops.")],
  "Бенни лезет в рюкзак и кладёт тебе в руку морскую звезду. — Чтобы тебе пришлось прийти и забрать её. — Дверь фургона закрывается. Конвой заводит моторы. И больше не останавливается.")

ch("7. The Voice on the Radio / Голос по рации")
p([n(S, "You and Ray cross the bridge on bikes, behind the last truck, its red lights getting smaller and smaller. Biscuit runs beside you. Nobody talks.")],
  "Вы с Рэем переезжаете мост на велосипедах за последним грузовиком, его красные огни становятся всё меньше и меньше. Рядом бежит Бисквит. Все молчат.")
p([n(T, "Then the radio on Ray's belt crackles. Static. And then a woman's voice. Tired. Hoarse. You'd know it anywhere.")],
  "И тут рация у Рэя на поясе трещит. Шум. А потом женский голос. Усталый. Охрипший. Ты узнаешь его где угодно.")
p([(MOM, "If anyone can hear this. My boys are walking east. If you see them, tell them. Do not follow the convoy. The convoy is going into the light.")],
  "— Если кто-нибудь меня слышит. Мои мальчики идут на восток. Если увидите их, передайте. Не идите за Конвоем. Конвой идёт в свет.")
p([n(DK, "You stop pedaling. You look at Ray. And Ray, very quietly, says the thing he's been hiding since the night you met."), (RAY, "I know, kid. I used to drive it.")],
  "Ты перестаёшь крутить педали. Смотришь на Рэя. И Рэй очень тихо говорит то, что скрывал с той ночи, когда вы встретились. — Знаю, малыш. Я его водил.")
p([n(EX, "Where is the convoy really going? Why did Ray leave it? And how does your mom know? Episode three: The Sea Walked Away. Subscribe, and walk with us.")],
  "Куда на самом деле идёт Конвой? Почему Рэй от него ушёл? И откуда это знает мама? Серия третья: «Море ушло». Подпишись и иди с нами.")



# ───────────────────────── ШОРТС-ТРЕЙЛЕР (отдельный ролик 9:16, ~50 с) ─────────────────────────
ep(0, "SHORT: The Earth Stopped Spinning (trailer for Episode 1)",
      "ШОРТС: Земля перестала вращаться (трейлер первой серии)")
ch("Short")
p([n(T, "This morning the sun came up. Then it went back down.")],
  "Сегодня утром взошло солнце. А потом опустилось обратно.")
p([n(DK, "The Earth just stopped spinning.")],
  "Земля только что перестала вращаться.")
p([n(T, "The oceans are draining to the poles. The days last forty hours. Then forever.")],
  "Океаны стекают к полюсам. Сутки длятся сорок часов. А потом — вечно.")
p([(RADIO, "Night is approaching from the west. Night will last six months.")],
  "— С запада приближается ночь. Ночь продлится шесть месяцев.")
p([n(EX, "And the sunset moves at walking speed. Keep walking, you live. Stop, and the night catches you.")],
  "А закат движется со скоростью шага. Идёшь — живёшь. Остановился — тебя догоняет ночь.")
p([(MOM, "Take Benny. Walk east. Don't wait for me!")],
  "— Бери Бенни. Идите на восток. Не ждите меня!")
p([(DEA, "The convoy never stops!")],
  "— Конвой никогда не останавливается!")
p([n(T, "Your brother has fifty-eight breaths left. The night is one mile behind you.")],
  "У твоего брата осталось пятьдесят восемь вдохов. Ночь в полутора километрах позади.")
p([n(WH, "And then someone walks out of the dark.")],
  "И тут кто-то выходит из темноты.")
p([(RAY, "Don't go east, kid. East is where everyone dies.")],
  "— Не ходи на восток, малыш. На востоке все умирают.")
p([n(EX, "The Earth Stopped Spinning. Episode one is on the channel now.")],
  "«Земля перестала вращаться». Первая серия уже на канале.")

# ───────────────────────── ВЫВОД ─────────────────────────
def words(t): return len(re.findall(r"[A-Za-z']+", t))
if __name__ == "__main__":
    from docx import Document
    from docx.shared import Pt, RGBColor
    doc = Document()
    doc.styles["Normal"].font.size = Pt(11)
    doc.add_heading("The Earth Stopped Spinning — сценарий серий 1–2 и шортс-трейлер (EN + RU)", 0)
    doc.add_paragraph("Под каждым английским абзацем — перевод на русский (серым). Сюжет всех 5 серий — STORY.md.")
    NAMES = {MOM: "MOM (мама)", BEN: "BENNY (Бенни)", RAY: "RAY (Рэй)", DEA: "DEACON (Дикон)", RADIO: "RADIO (радио)"}
    for num, e in EP.items():
        out, total = [f"# {e['title']}"], 0
        doc.add_page_break()
        doc.add_heading(e["title"], 1); doc.add_paragraph(e["ru"]).runs[0].italic = True
        for it in e["items"]:
            if it[0] == "ch":
                out.append(f"\n## {it[1]}"); doc.add_heading(it[1], 2); continue
            _, segs, ru = it
            line = []
            par = doc.add_paragraph()
            for who, txt in segs:
                total += words(txt)
                tag = who.split(":")[1] if who.startswith("narr") else ""
                line.append(f"{'NARR' if tag else who.upper()} [{tag or 'char'}] {txt}")
                if not tag:
                    r = par.add_run(NAMES[who] + ": "); r.bold = True
                par.add_run(txt + " ")
            out.append("\n".join(line) + "\n")
            r = doc.add_paragraph().add_run(ru); r.italic = True; r.font.color.rgb = RGBColor(0x55, 0x55, 0x55)
        mins = total / 160
        doc.add_paragraph(f"Слов: {total} → ≈ {mins:.1f} мин при 160 сл/мин.").runs[0].bold = True
        open(f"script_e{num}.txt", "w").write("\n".join(out))
        print(f"episode {num}: {total} words ≈ {mins:.1f} min")
    doc.save("script_s01.docx")
