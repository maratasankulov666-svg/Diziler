# Эпизод 4 «What If Every Insect Became 100 Times Bigger?» — текст озвучки (сюжет: STORY.md).
# Каждый абзац: (список кусков (говорящий, текст), перевод на русский).
# Рассказчик: "narr:<настроение>" (story, tense, whisper, excited, dark) — эталоны голоса как в ep03.
# Персонажи: ruth (Рут, 74 года, тёплый старческий голос), kessler (Кесслер, хриплый, усталый), mom (мама по телефону).
# python script.py -> paras.json + segs.json (для tts.py) + script.md (EN) + script_ru.md (EN+RU).
# Числа — словами (TTS плохо читает цифры). Факты с источниками: facts.md.
import json
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
RUTH, KES, MOM = "ruth", "kessler", "mom"
CH = {}  # номер абзаца -> заголовок главы (для script_ru.md и глав YouTube)
P = []
def ch(title): CH[len(P)] = title
def p(segs, ru): P.append((segs, ru))

ch("0:00 Крючок")
p([n(T, "At four seventeen in the morning, every insect on Earth becomes one hundred times bigger. Every ant. Every bee. Every mosquito. Ten quintillion of them, all at once.")],
  "В четыре семнадцать утра каждое насекомое на Земле становится в сто раз больше. Каждый муравей. Каждая пчела. Каждый комар. Десять квинтиллионов разом.")
p([n(S, "You think they're going to eat us all."), n(DK, "You're wrong. By the end of the week, almost every one of them will be dead."), n(WH, "And that's when the real trouble starts.")],
  "Ты думаешь, они нас всех съедят. Ошибаешься. К концу недели почти все они будут мертвы. И вот тогда начнутся настоящие проблемы.")
p([n(EX, "In month ten, you'll open a box of insects in the middle of a city that burns every insect it finds. On purpose. With a man holding a flamethrower ten steps away.")],
  "На десятый месяц ты откроешь коробку с насекомыми посреди города, который сжигает каждое найденное насекомое. Нарочно. А в десяти шагах будет стоять человек с огнемётом.")
p([n(S, "It starts on a Monday. And it starts with a mosquito.")],
  "Всё начинается в понедельник. И начинается с комара.")

ch("0:35 1. Ночь перемены (день 1)")
p([n(S, "It's the shortest night of the year, and it's hot. You sleep on the ninth floor of a concrete apartment block, window open, sheet kicked off. And somewhere near your ear, there's that sound. That thin, high whine.")],
  "Самая короткая ночь в году, жарко. Ты спишь на девятом этаже бетонной многоэтажки, окно открыто, простыня сбита. И где-то у самого уха — этот звук. Тонкий, высокий писк.")
p([n(S, "You slap your own cheek in the dark. Miss. The whine comes back. You pull the sheet over your head and lie there, sweating, listening. Four sixteen. Four seventeen.")],
  "Ты в темноте хлопаешь себя по щеке. Мимо. Писк возвращается. Натягиваешь простыню на голову и лежишь, потеешь, слушаешь. Четыре шестнадцать. Четыре семнадцать.")
p([n(T, "Then the whine stops. And something hits the floor. Not a tap. A thud. Like someone dropped a bag of shopping next to your bed.")],
  "И писк обрывается. Что-то падает на пол. Не стук — глухой удар. Будто кто-то уронил у кровати пакет с продуктами.")
p([n(DK, "You turn on the lamp. On the carpet lies a mosquito. Half a metre long. Legs folded like broken umbrella spokes. Its body pumps, in and out, in and out, like it's trying to breathe through a straw.")],
  "Ты включаешь лампу. На ковре лежит комар. Полметра длиной. Ноги сложены, как сломанные спицы зонта. Брюшко качает — туда-сюда, туда-сюда, будто он пытается дышать через соломинку.")
p([n(T, "In the kitchen, something heavy scrapes. The fridge rocks on its feet, and from under it, a brown antenna as long as your arm slides out, tasting the air. You don't wait to see the rest. You shut the kitchen door and push a chair under the handle.")],
  "На кухне скребёт что-то тяжёлое. Холодильник качается, и из-под него выползает коричневый ус длиной с твою руку и пробует воздух. Остальное ты смотреть не ждёшь. Захлопываешь дверь кухни и подпираешь ручку стулом.")
p([n(EX, "Outside, the city is waking up screaming. Car alarms. Dogs. Someone on the third floor yelling a name over and over. And down in the courtyard, the lawn is moving. The grass bulges, cracks, and splits open, like the ground is boiling.")],
  "Снаружи город просыпается с криком. Сигнализации машин. Собаки. Кто-то на третьем этаже снова и снова выкрикивает имя. А внизу во дворе шевелится газон. Трава вспучивается, трескается и лопается, будто земля кипит.")
p([n(DK, "Across the street stands an old wooden house. In the yellow streetlight, you watch its porch sag, then its roof fold in, slow, almost polite. Inside the beams, termites that lived there for years just grew a hundred times bigger. The house doesn't fall. It bursts.")],
  "Через дорогу стоит старый деревянный дом. В жёлтом свете фонаря ты видишь, как проседает его крыльцо, а потом складывается крыша — медленно, почти вежливо. Внутри балок годами жили термиты, и они только что выросли в сто раз. Дом не падает. Он лопается.")
p([n(S, "Your phone buzzes. Emergency alert. Stay indoors. Close all windows. Then a second one. Do not approach insects of any size. You look at the mosquito on your carpet. It isn't approaching anything. It's dying.")],
  "Вибрирует телефон. Экстренное оповещение: «Оставайтесь дома. Закройте окна». Потом второе: «Не приближайтесь к насекомым любого размера». Ты смотришь на комара на ковре. Он ни к кому не приближается. Он умирает.")

ch("2:35 2. Наука: почему большой — значит сломанный")
p([n(S, "Here's what nobody on the news understands yet. Making a bug bigger doesn't make it stronger. It makes it break. Scientists call it the square cube law, and it's simple.")],
  "Вот чего пока не понимает никто в новостях. Если жука увеличить, он не станет сильнее. Он сломается. Учёные называют это законом квадрата-куба, и он простой.")
p([n(S, "Make an ant a hundred times longer, and its legs get ten thousand times thicker. But its weight goes up a million times. So every leg carries a hundred times more than it was built for. An ant that could lift fifty times its own weight now can't lift itself.")],
  "Сделай муравья в сто раз длиннее — сечение его ног вырастет в десять тысяч раз. А вес — в миллион. Значит, каждая нога несёт в сто раз больше, чем рассчитана. Муравей, который поднимал вес в пятьдесят раз больше своего, теперь не может поднять сам себя.")
p([n(T, "And then there's air. Insects don't have lungs. Oxygen just drifts in through tiny tubes in their bodies. That works over millimetres. Over half a metre, it's like breathing through a garden hose.")],
  "А ещё воздух. У насекомых нет лёгких. Кислород просто сам проходит внутрь по крошечным трубочкам в теле. На миллиметрах это работает. На полуметре — это как дышать через садовый шланг.")
p([n(S, "Three hundred million years ago, Earth had dragonflies with wings as wide as your arms. Seventy centimetres. But back then, scientists think, the air may have been around a third oxygen. Today it's about a fifth. A giant from that world would suffocate in ours.")],
  "Триста миллионов лет назад на Земле жили стрекозы с крыльями шириной с твои руки — семьдесят сантиметров. Но тогда, как считают учёные, кислорода в воздухе могло быть около трети. Сейчас — около пятой части. Великан из того мира задохнулся бы в нашем.")
p([n(WH, "The part where every insect grows overnight, that's the what if. Everything else, we've tried to keep real.")],
  "То, что все насекомые вырастают за одну ночь, — это «что если». Всё остальное мы постарались оставить настоящим.")

ch("3:40 3. Дни 1–4: вымирание, Рут и Бруно")
p([n(S, "Day one. By sunrise, the city smells like low tide. Most insects live underground, inside wood, inside walls. When they grew, they grew into stone and soil. Most of them never got out.")],
  "День первый. К рассвету город пахнет, как берег в отлив. Большинство насекомых живёт под землёй, в дереве, в стенах. Когда они выросли, они выросли в камень и грунт. Большинство так и не выбралось.")
p([n(S, "The rest crawl into the morning, and they don't get far. A beetle the size of a car sits in the middle of the road, legs splayed, pumping its belly. A two metre wasp drags itself along the pavement. Its wings buzz. Nothing happens. Too heavy to fly.")],
  "Остальные выползают в утро и далеко не уходят. Жук размером с машину сидит посреди дороги, ноги раскинуты, брюшко качает воздух. Двухметровая оса тащится по тротуару. Крылья жужжат — и ничего. Слишком тяжёлая, чтобы взлететь.")
p([n(DK, "But the ones that do reach people do damage. A mosquito drinks a few millionths of a litre of blood. Make it a million times heavier, and one bite is a few litres. You only have about five. A bee sting carries about a tenth of a milligram of venom. Now, it's like a million stings at once.")],
  "Но те, кто добирается до людей, бьют страшно. Комар выпивает несколько миллионных долей литра крови. Сделай его в миллион раз тяжелее — и один укус это несколько литров. А у тебя всего около пяти. В жале пчелы примерно десятая доля миллиграмма яда. Теперь это как миллион укусов разом.")
p([n(S, "Day two. The army closes the bridges. Day three, the water from your tap comes out brown and smells of something you don't want to name. You fill every pot and bottle in the flat anyway, and you boil it all. Twice.")],
  "День второй. Армия перекрывает мосты. День третий: вода из крана идёт коричневая и пахнет тем, что ты не хочешь называть. Ты всё равно наполняешь все кастрюли и бутылки в квартире и кипятишь всё. Дважды.")
p([n(S, "Your mother calls from the north. Her voice is shaking."), (MOM, "It's cold here, sweetheart. The ones here barely move. Come home. Please, just come home."), n(S, "You promise. You mean it. You start packing.")],
  "Звонит мама с севера. Голос дрожит. — Здесь холодно, милый. Здешние еле двигаются. Приезжай домой. Пожалуйста, просто приезжай. — Ты обещаешь. Всерьёз. И начинаешь собирать вещи.")
p([n(S, "Day four. You go downstairs for the first time, in two jackets, rubber gloves, and a bike helmet, carrying a broom like it's a spear. You feel very stupid. Behind the building, where the courtyard meets the river park, there's a small orchard. Twelve apple trees. And in the middle of it, an old woman is feeding a bee.")],
  "День четвёртый. Ты впервые спускаешься вниз: две куртки, резиновые перчатки, велошлем, швабра наперевес, как копьё. Чувствуешь себя очень глупо. За домом, где двор переходит в парк у реки, есть маленький сад. Двенадцать яблонь. А посреди сада старушка кормит пчелу.")
p([n(EX, "A bumblebee. Two metres long. Fat, fuzzy, black and gold, lying in the grass like a sleepy cow. It can't fly. It can barely walk. And she's holding a bucket of sugar water under its tongue, talking to it in a low voice, like you'd talk to a horse.")],
  "Шмеля. Двухметрового. Толстого, пушистого, чёрно-золотого, разлёгшегося в траве, как сонная корова. Летать он не может. Еле ходит. А она держит ведро сахарной воды у его хоботка и тихо с ним разговаривает, как с лошадью.")
p([(RUTH, "Don't worry about him. He's a boy. Male bumblebees can't sting. They don't have the equipment. His name is Bruno."), n(S, "Her name is Ruth. She's seventy-four. Forty years teaching insects at the university. She lives on the ground floor, with a bad hip, a cane, and a fridge that never stops humming.")],
  "— Не бойся его. Он мальчик. Самцы шмелей не жалят — им нечем. Его зовут Бруно. — Её зовут Рут. Ей семьдесят четыре. Сорок лет преподавала энтомологию в университете. Живёт на первом этаже: больное бедро, трость и холодильник, который никогда не перестаёт гудеть.")
p([n(S, "Here's a question for you. If you woke up to giant insects tomorrow, which one would scare you the most? Write it in the comments. Ruth already knows hers. And it isn't the one you think.")],
  "Вопрос тебе. Если бы завтра ты проснулся среди гигантских насекомых — кто напугал бы тебя больше всех? Напиши в комментариях. Рут свой ответ уже знает. И это не тот, о котором ты думаешь.")

ch("6:15 4. Правила Рут")
p([n(S, "That evening, Ruth teaches you how to survive. She makes you write it on the back of a cereal box, in big letters.")],
  "Вечером Рут учит тебя выживать. Заставляет записать всё на обороте коробки от хлопьев, большими буквами.")
p([(RUTH, "Rule one. Make it run. A giant insect can sprint for ten seconds, maybe twenty. Then it has to stop and pump air. Never fight it. Outlast it.")],
  "— Правило первое. Заставь его бежать. Гигантское насекомое может рвануть секунд на десять, ну двадцать. Потом ему надо остановиться и накачать воздух. Никогда не дерись. Пересиль его выносливостью.")
p([(RUTH, "Rule two. Live in stone. Wood is food now. And look at the walls. They can't climb them anymore."), n(S, "She's right. In twenty sixteen, a Cambridge team worked out how big a sticky-footed climber can get. Geckos are about the limit. A human would need sticky pads over forty percent of the body. A three metre cockroach has the same problem. It slides right off.")],
  "— Правило второе. Живи в камне. Дерево теперь еда. И посмотри на стены: по ним они больше не залезут. — Она права. В 2016 году учёные из Кембриджа посчитали, каким большим может быть животное, которое лазает на липких лапках. Геккон — примерно предел. Человеку понадобились бы липкие подушечки на сорока процентах тела. У трёхметрового таракана та же беда: он просто соскальзывает.")
p([(RUTH, "Rule three. Cold is your friend. They're cold-blooded. Below ten degrees, they barely move. You go out at dawn, never in the afternoon."), n(S, "Then she taps the fridge with her cane, almost without thinking."), (RUTH, "And this stays on. Whatever happens.")],
  "— Правило третье. Холод — твой друг. Они холоднокровные. Ниже десяти градусов почти не двигаются. Выходишь на рассвете, никогда днём. — Потом она, почти не думая, стучит тростью по холодильнику. — А этот не выключать. Что бы ни случилось.")
p([n(T, "It's an old white fridge, with a padlock on the door. It runs off a small generator on her balcony. When you ask what's inside, she says, medicine. She says it a little too fast.")],
  "Старый белый холодильник с навесным замком на дверце. Работает от маленького генератора на её балконе. Когда ты спрашиваешь, что внутри, она говорит: «Лекарства». Говорит чуть-чуть слишком быстро.")

ch("7:30 5. Автобусы на север. Роковое решение")
p([n(S, "Day nine. The government announces cold zones. Up north, in the mountains, where the nights are cold and the giants are slow. Buses leave from the stadium at dawn. One bag per person.")],
  "День девятый. Правительство объявляет «холодные зоны». На севере, в горах, где ночи холодные, а гиганты медленные. Автобусы уходят со стадиона на рассвете. Одна сумка на человека.")
p([n(S, "You've got your bag. Your mother is waiting. Ruth sits in her kitchen, cane across her knees."), (RUTH, "I can't do twenty hours on a bus, dear. Not with this hip. And somebody has to look after Bruno."), n(S, "She smiles like it's a joke. It isn't.")],
  "Сумка у тебя собрана. Мама ждёт. Рут сидит на кухне, трость поперёк колен. — Двадцать часов в автобусе я не выдержу, милый. Не с этим бедром. И кто-то должен присматривать за Бруно. — Она улыбается, будто это шутка. Это не шутка.")
p([n(DK, "You watch the last bus pull out of the stadium. You call your mother and tell her you'll come later. She doesn't say anything for a long time. Then she says she loves you, and she hangs up.")],
  "Ты смотришь, как последний автобус выезжает со стадиона. Звонишь маме и говоришь, что приедешь позже. Она долго молчит. Потом говорит, что любит тебя, и вешает трубку.")
p([n(DK, "Staying was the most dangerous decision of your life. And it'll take you a whole year to understand why it was also the most important one.")],
  "Остаться было самым опасным решением в твоей жизни. И тебе понадобится целый год, чтобы понять, почему оно было ещё и самым важным.")

ch("8:20 6. Лето богомолов. Лео")
p([n(S, "Day thirty. Most giants are dead now. The ones that are left are the ones that don't need to move. And the best of them, at not moving, is the praying mantis.")],
  "День тридцатый. Большинство гигантов уже мертвы. Остались те, кому не нужно двигаться. А лучше всех умеет не двигаться богомол.")
p([n(S, "A mantis can stand still for hours. Barely breathing. Waiting. In twenty seventeen, scientists collected a hundred and forty-seven cases of normal mantises catching and eating small birds, mostly hummingbirds. Now picture that same patience. Three metres tall.")],
  "Богомол может стоять неподвижно часами. Почти не дыша. Ожидая. В 2017 году учёные собрали сто сорок семь случаев, когда обычные богомолы ловили и съедали маленьких птиц, чаще всего колибри. А теперь представь то же терпение. Ростом три метра.")
p([n(T, "You see your first one in the playground. Green, perfectly still between the swings. At first you think it's a sculpture. Then a pigeon lands on the slide. And the sculpture moves faster than anything you've ever seen.")],
  "Первого ты видишь на детской площадке. Зелёный, совершенно неподвижный между качелями. Сначала думаешь, что это скульптура. Потом на горку садится голубь. И скульптура двигается быстрее всего, что ты видел в жизни.")
p([n(T, "A week later, there's a boy in that playground. Ten years old, chasing a football that rolled too far. And the sculpture is standing three metres from him.")],
  "Через неделю на той площадке мальчик. Лет десяти, бежит за укатившимся мячом. А скульптура стоит в трёх метрах от него.")
p([n(EX, "You don't think. You run in, waving the broom, yelling, and the mantis turns to you. Rule one. Make it run. You dodge behind the climbing frame. It strikes. Misses. Strikes. Misses. Ten seconds. Fifteen. And then it stops, swaying, its belly pumping, mouth open.")],
  "Ты не думаешь. Влетаешь туда, размахивая шваброй и крича, и богомол поворачивается к тебе. Правило первое: заставь его бежать. Ты ныряешь за лазалку. Удар — мимо. Удар — мимо. Десять секунд. Пятнадцать. И он останавливается, качается, брюшко ходит ходуном, рот открыт.")
p([n(S, "You grab the boy and you don't stop until you're on the ninth floor. His name is Leo. His mother, Sana, opens her door on the fourth floor, sees him, sits down on the stairs and cries. From that day, they eat with you and Ruth.")],
  "Ты хватаешь мальчика и не останавливаешься до девятого этажа. Его зовут Лео. Его мама Сана открывает дверь на четвёртом, видит его, садится на ступеньки и плачет. С того дня они едят вместе с тобой и Рут.")

ch("9:50 7. Еда: мир без опылителей")
p([n(S, "Day forty. The shops have bread, rice, and pasta. Wheat, rice, and corn are pollinated by the wind. But there are no apples. No tomatoes. No strawberries. Soon, no coffee.")],
  "День сороковой. В магазинах есть хлеб, рис и макароны: пшеницу, рис и кукурузу опыляет ветер. Но нет яблок. Нет помидоров. Нет клубники. Скоро не будет кофе.")
p([n(S, "Do the math. About three out of every four kinds of food crops need animals to pollinate them, mostly insects. By weight, that's around a third of everything we grow. And chocolate? Cacao flowers are pollinated by tiny midges, flies smaller than a pinhead. A hundred times bigger, they can't get inside the flower.")],
  "Посчитай. Примерно трём из четырёх видов пищевых культур нужны опылители, в основном насекомые. По весу это около трети всего, что мы выращиваем. А шоколад? Цветы какао опыляют крошечные мошки, меньше булавочной головки. В сто раз больше — им в цветок уже не залезть.")
p([n(S, "The giant bees can't help. They're too heavy to fly, too big for any flower. In Ruth's orchard, the twelve apple trees still have tiny green apples from before. Next year, there'll be nothing.")],
  "Гигантские пчёлы не помогут: слишком тяжёлые, чтобы летать, слишком большие для любого цветка. В саду Рут на двенадцати яблонях ещё висят крошечные зелёные яблоки из прежней жизни. В следующем году не будет ничего.")
p([n(EX, "But there's meat. Tonnes of it, lying in the streets. Ruth puts a giant grasshopper leg on the barbecue, cuts it open, and hands you a piece. It's white, and it flakes, and it tastes like shrimp.")],
  "Зато есть мясо. Тонны, прямо на улицах. Рут кладёт на мангал ногу гигантского кузнечика, разрезает и протягивает тебе кусок. Белое, слоится и на вкус как креветка.")
p([(RUTH, "Of course it does. Shrimp are their cousins. Two billion people eat insects, dear. The rest of us just never ran out of excuses."), n(S, "Sana's family is allergic to shellfish, so they don't touch it. Insects and shrimp share some of the same proteins. Ruth checks everybody before every meal.")],
  "— Конечно, как креветка. Креветки им родственники. Два миллиарда человек едят насекомых, милый. Просто у остальных до сих пор не кончались отговорки. — У семьи Саны аллергия на морепродукты, и они не притрагиваются: у насекомых и креветок есть общие белки. Рут проверяет всех перед каждой едой.")
p([n(S, "In the heat, a dead giant rots in two days. So you go out at dawn, while they're cold, and you bring back legs. You fill the chest freezer in the basement. Rule three, working for you.")],
  "В жару мёртвый гигант сгнивает за два дня. Поэтому ты выходишь на рассвете, пока они холодные, и приносишь ноги. Забиваешь морозильный ларь в подвале. Правило третье работает на тебя.")

ch("11:20 8. Чистильщики и Кесслер")
p([n(T, "Day sixty. The power dies. Most of the city's power poles are wood. The termites were in them before anyone noticed. One morning, a whole line of them just leans over, like dominoes.")],
  "День шестидесятый. Пропадает электричество. Большинство столбов в городе деревянные. Термиты сидели в них ещё до того, как кто-то заметил. Однажды утром целая линия столбов просто ложится, как домино.")
p([n(T, "That same week, the trucks arrive. Black pickups with tanks on the back. Men in masks, with sprayers and flamethrowers. They call themselves the Sweepers. Their rule is painted on every truck. Zero insects. Any size.")],
  "На той же неделе приезжают машины. Чёрные пикапы с баками в кузове. Люди в масках, с распылителями и огнемётами. Они называют себя Чистильщиками. Их правило нарисовано на каждой машине: «Ноль насекомых. Любого размера».")
p([n(S, "They burn every dead giant on the street. Fair enough. Then they burn the wooden sheds, the hedges, the flower beds. They spray poison on every lawn. Not one living thing with six legs, they say. Not one.")],
  "Они сжигают каждого мёртвого гиганта на улице. Справедливо. Потом жгут деревянные сараи, живые изгороди, клумбы. Поливают ядом каждый газон. Ни одного живого существа с шестью ногами, говорят они. Ни одного.")
p([n(S, "Their leader is a man called Kessler. Before all this, he ran a pest control company. On the first night, a wasp nest inside his attic wall grew a hundred times bigger. His son's bedroom was on the other side of that wall.")],
  "Их главный — человек по фамилии Кесслер. До всего этого у него была фирма по борьбе с вредителями. В первую ночь осиное гнездо в стене его чердака выросло в сто раз. С другой стороны той стены была спальня его сына.")
p([n(DK, "He never says the boy's name. But a little plastic ladybug hangs from his keys, the kind a kid picks out at a gift shop. And when the trucks pass Ruth's orchard, Kessler stares at Bruno for a long time.")],
  "Имени мальчика он никогда не произносит. Но на его ключах висит маленькая пластиковая божья коровка — такую ребёнок сам выбирает в сувенирной лавке. И когда машины проезжают мимо сада Рут, Кесслер долго смотрит на Бруно.")

ch("12:30 9. Середина: маленькая пчела")
p([n(S, "Day eighty. Ruth's tomato plants on the balcony have flowered, and you're watering them, half asleep. And then you see it.")],
  "День восьмидесятый. Помидоры Рут на балконе зацвели, и ты поливаешь их в полусне. И тут ты это видишь.")
p([n(EX, "A bee. A tiny bee. Smaller than your fingernail. Normal sized. It lands on a yellow tomato flower, buzzes, and flies away. In eighty days, it's the first small insect you've seen. Not in the city. Anywhere.")],
  "Пчелу. Крошечную пчелу. Меньше ногтя. Обычного размера. Она садится на жёлтый цветок помидора, жужжит и улетает. За восемьдесят дней это первое маленькое насекомое, которое ты видишь. Не в городе. Вообще.")
p([n(T, "Now's a good time to subscribe. Because that little bee is about to become the most dangerous thing in this whole city.")],
  "Сейчас самое время подписаться. Потому что эта маленькая пчела вот-вот станет самым опасным, что есть во всём городе.")

ch("13:00 10. Тайна холодильника")
p([n(S, "Ruth doesn't deny it. She just takes the key from around her neck and opens the padlock on the fridge.")],
  "Рут не отпирается. Просто снимает с шеи ключ и открывает замок на холодильнике.")
p([n(S, "Inside, there's no medicine. There are cardboard tubes. Hundreds of them. And trays of little brown cocoons, each one like a coffee bean.")],
  "Внутри никаких лекарств. Картонные трубочки. Сотни. И лотки с маленькими коричневыми коконами, каждый как кофейное зерно.")
p([(RUTH, "Mason bees. I study them. Farmers keep the cocoons in the fridge all winter, and let them out when the trees bloom. I was keeping these cold a little longer, to see how late I could wake them up.")],
  "— Пчёлы-каменщицы. Я их изучаю. Фермеры держат коконы в холодильнике всю зиму и выпускают, когда цветут деревья. А я держала эти в холоде подольше — хотела посмотреть, насколько поздно их можно разбудить.")
p([(RUTH, "That night, the fridge was at four degrees. And they were asleep."), n(WH, "Whatever happened at four seventeen, it only took the ones that were awake.")],
  "— В ту ночь в холодильнике было четыре градуса. И они спали. — Что бы ни случилось в четыре семнадцать, оно забрало только тех, кто не спал.")
p([n(S, "In July, she let fifty of them out on her balcony. They found her tomatoes. They nested in the holes of a wooden block she calls a bee hotel. Each female lays about a dozen eggs, sealed in mud. Do the math. Fifty bees. Twenty-five females. By next spring, maybe three hundred bees.")],
  "В июле она выпустила пятьдесят штук на балконе. Они нашли её помидоры. Поселились в дырках деревянного бруска, который она называет пчелиным отелем. Каждая самка откладывает около дюжины яиц и замуровывает их глиной. Посчитай. Пятьдесят пчёл. Двадцать пять самок. К следующей весне — может быть, триста пчёл.")
p([n(S, "Three hundred mason bees can pollinate a whole orchard. They're small, fast, and messy. Pollen sticks to their bellies, and they spill it everywhere they go. A few hundred of them can do the work of thousands of honeybees.")],
  "Триста пчёл-каменщиц могут опылить целый сад. Они маленькие, быстрые и неаккуратные: пыльца липнет к брюшку и сыплется везде, где они бывают. Несколько сотен делают работу тысяч медоносных пчёл.")
p([n(WH, "And now you understand why she stayed. Not for the hip. For them.")],
  "И теперь ты понимаешь, почему она осталась. Не из-за бедра. Ради них.")

ch("14:25 11. Сделка Кесслера (моральный выбор)")
p([n(T, "Day ninety-five. Somebody talks. Maybe a neighbour saw the bees. Maybe Leo told a friend. One morning, Kessler is standing in the orchard with four men behind him.")],
  "День девяносто пятый. Кто-то проболтался. Может, сосед видел пчёл. Может, Лео рассказал другу. Однажды утром в саду стоит Кесслер, за ним четверо.")
p([(KES, "I hear you've got a box of bugs. Here's the deal. Hand it over, and every family in this building gets food from our warehouse all winter. Rice, oil, tins. Refuse, and you're on your own. And winter's coming.")],
  "— Говорят, у вас коробка с жуками. Предлагаю сделку. Отдаёте её — и каждая семья в этом доме всю зиму получает еду с нашего склада. Рис, масло, консервы. Отказываетесь — выкручивайтесь сами. А зима близко.")
p([n(S, "Your building has twelve families. Sana and Leo are one of them. The freezer is only half full. And Kessler is not a monster. He's a father, holding his dead son's keyring, and he believes every word he says.")],
  "В твоём доме двенадцать семей. Сана и Лео — одна из них. Морозилка заполнена только наполовину. И Кесслер не чудовище. Он отец, который держит брелок погибшего сына и верит каждому своему слову.")
p([n(S, "So what would you do? Three hundred tiny bees that might bring fruit back next spring. Or food for twelve families this winter, guaranteed. Tell me in the comments.")],
  "А что бы сделал ты? Триста крошечных пчёл, которые, может быть, вернут фрукты следующей весной. Или гарантированная еда для двенадцати семей этой зимой. Напиши в комментариях.")
p([n(S, "You tell Kessler there are no bees. He looks at you for a long time, and then he looks at Ruth. Then he walks away, and his men set fire to the wooden fence on the way out. That night, you carry the bee hotel up nine floors, into your flat. Rule two. Live in stone.")],
  "Ты говоришь Кесслеру, что пчёл нет. Он долго смотрит на тебя, потом на Рут. Потом уходит, а его люди по дороге поджигают деревянный забор. Ночью ты поднимаешь пчелиный отель на девятый этаж, к себе в квартиру. Правило второе: живи в камне.")

ch("15:35 12. Осень: смерть Бруно, коконы, первый мороз")
p([n(S, "Day one hundred and thirty. October. The nights get cold, and the giants slow down. Bruno sleeps more and more. Male bumblebees only live one summer. Even normal ones die in autumn. Only the young queens make it through the winter.")],
  "День сто тридцатый. Октябрь. Ночи холодают, гиганты замедляются. Бруно спит всё больше. Самцы шмелей живут одно лето. Даже обычные умирают осенью. Зиму переживают только молодые матки.")
p([n(DK, "One morning, he doesn't wake up. Ruth sits next to him in the wet grass for an hour, her hand in his fur. Then she asks you to help her dig. It takes the whole day.")],
  "Однажды утром он не просыпается. Рут час сидит рядом с ним в мокрой траве, держа руку в его шерсти. Потом просит помочь копать. Это занимает весь день.")
p([n(T, "But the mantises did one last thing before the cold. In the river park, you find their egg cases. Foamy, brown, hard as plaster. Each one is the size of a sofa. Dozens of them, glued to benches and tree trunks.")],
  "Но перед холодами богомолы успели сделать последнее. В парке у реки ты находишь их кладки. Пенистые, коричневые, твёрдые, как гипс. Каждая размером с диван. Десятки, приклеены к скамейкам и стволам.")
p([n(S, "Ruth stares at them for a long time."), (RUTH, "Every mantis that hatches in spring will be just as big. Just as hungry."), n(S, "When the Sweepers find them, they paint a big red X on the park gate. Burn in spring.")],
  "Рут долго на них смотрит. — Каждый богомол, который вылупится весной, будет таким же большим. И таким же голодным. — Когда Чистильщики их находят, они рисуют на воротах парка большой красный крест: «Сжечь весной».")
p([n(S, "In the bee hotel, the young bees are wrapping themselves in cocoons for winter. Ruth shows you how to open the tubes, clean the cocoons with a soft brush, and put them in the fridge. Three hundred and twelve. You count them twice.")],
  "В пчелином отеле молодые пчёлы заворачиваются в коконы на зиму. Рут показывает, как вскрывать трубочки, чистить коконы мягкой кисточкой и класть в холодильник. Триста двенадцать. Ты пересчитываешь дважды.")
p([n(S, "Day one hundred and fifty. The first frost. In the morning, the last giants in the street are standing exactly where the cold caught them. Like statues. They never move again.")],
  "День сто пятидесятый. Первый мороз. Утром последние гиганты на улице стоят ровно там, где их застал холод. Как статуи. Больше они не шевельнутся.")

ch("17:05 13. Зима: генератор, балкон, смерть Рут")
p([n(T, "Day two hundred. The generator coughs and stops. There's no more fuel. Not in the building, not on the street. The Sweepers took it all. And inside the fridge, the temperature starts climbing.")],
  "День двухсотый. Генератор кашляет и глохнет. Топлива больше нет. Ни в доме, ни на улице — всё забрали Чистильщики. А в холодильнике начинает расти температура.")
p([n(S, "Ruth is too sick to get up now. Pneumonia, from a cold flat and seventy-four years. But she laughs when you tell her."), (RUTH, "Dear. It's January. Look outside."), n(S, "Rule three. Cold is your friend.")],
  "Рут уже слишком больна, чтобы вставать. Воспаление лёгких — холодная квартира и семьдесят четыре года. Но когда ты ей рассказываешь, она смеётся. — Милый. Сейчас январь. Посмотри в окно. — Правило третье: холод — твой друг.")
p([n(S, "You put the cocoons in a shoebox, poke holes in it, and wrap it in the red scarf your mother knitted for you. You tie it to the shady side of your balcony, nine floors up. Outside, it's minus three. The perfect fridge.")],
  "Ты кладёшь коконы в обувную коробку, делаешь дырочки и заворачиваешь её в красный шарф, который связала тебе мама. Привязываешь к теневой стороне балкона на девятом этаже. Снаружи минус три. Идеальный холодильник.")
p([n(DK, "Ruth dies on day two hundred and eleven, in her sleep, with Leo's drawing of Bruno on the wall above her bed. On the cereal box with the rules, she's added a fourth line in shaky handwriting. Let them out when the apple trees open. Not one day before.")],
  "Рут умирает на двести одиннадцатый день, во сне, а над кроватью висит рисунок Лео с Бруно. На коробке с правилами она дрожащей рукой дописала четвёртую строчку: «Выпусти их, когда раскроются яблони. Ни днём раньше».")
p([n(S, "The building survives the winter on frozen grasshopper legs, rice, and soup. The monsters of the summer feed you through the cold. You never thought you'd be grateful to a grasshopper.")],
  "Дом переживает зиму на замороженных ногах кузнечиков, рисе и супе. Летние чудовища кормят вас в холода. Ты никогда не думал, что будешь благодарен кузнечику.")
p([n(T, "In February, the Sweepers come for Ruth's fridge. They break the padlock, open the door, and find it empty and warm. Kessler looks up at your balcony for a long time. He doesn't see the shoebox in the red scarf.")],
  "В феврале Чистильщики приходят за холодильником Рут. Сбивают замок, открывают — внутри пусто и тепло. Кесслер долго смотрит вверх, на твой балкон. Обувную коробку в красном шарфе он не замечает.")

ch("18:30 14. Весна: день сожжения")
p([n(S, "Day three hundred and five. April. The apple trees in Ruth's orchard are covered in fat pink buds. And on the gate of the river park, there's a new notice. Burn day. Saturday. Ten a.m.")],
  "День трёхсот пятый. Апрель. Яблони в саду Рут покрыты толстыми розовыми бутонами. А на воротах парка у реки новое объявление: «День сожжения. Суббота. 10:00».")
p([n(T, "If they burn the park, they burn the orchard next to it, buds and all. Then they poison the ground. Ruth's bees would wake up to a field of ash.")],
  "Если сожгут парк, сгорит и сад рядом, вместе с бутонами. Потом землю отравят. Пчёлы Рут проснутся среди пепла.")
p([n(S, "So you make a plan. Rule three. On Saturday at dawn, it's four degrees. Every egg case in the park is as cold as a rock. You, Sana, and Leo take two shopping carts and a rope, and you start pulling them off the benches.")],
  "И ты придумываешь план. Правило третье: в субботу на рассвете четыре градуса. Каждая кладка в парке холодная, как камень. Ты, Сана и Лео берёте две магазинные тележки и верёвку и начинаете отдирать их от скамеек.")
p([n(T, "They're heavy, and they stink, and one of them cracks on the path. Inside, you see shapes, folded and wet, waiting. By nine o'clock, you've rolled thirty-one egg cases into the river. The current takes them away.")],
  "Они тяжёлые, воняют, и одна трескается на дорожке. Внутри видны силуэты — сложенные, мокрые, ждущие. К девяти часам вы скатили в реку тридцать одну кладку. Течение уносит их.")
p([n(T, "At nine fifty, the black pickups arrive. Kessler gets out with a flamethrower on his back. He looks at the empty benches. He looks at the cart. There's one egg case left in it, the one that cracked. And it's warming up in the sun.")],
  "В девять пятьдесят подъезжают чёрные пикапы. Кесслер выходит с огнемётом за спиной. Смотрит на пустые скамейки. Смотрит на тележку. В ней осталась одна кладка — та, что треснула. И она греется на солнце.")
p([n(EX, "The apple blossom opened yesterday. Rule four. You kneel in the orchard, take the shoebox out of the red scarf, and lift the lid. Ten steps away, a man with a flamethrower watches you open a box of insects. On purpose.")],
  "Яблони раскрылись вчера. Правило четвёртое. Ты встаёшь на колени в саду, достаёшь коробку из красного шарфа и поднимаешь крышку. В десяти шагах человек с огнемётом смотрит, как ты открываешь коробку с насекомыми. Нарочно.")
p([n(S, "For a second, nothing. Then one bee crawls out, cleans its antennae, and flies. Then ten. Then fifty. A small brown cloud rises into the pink trees, and the air starts to hum.")],
  "Секунду ничего. Потом выползает одна пчела, чистит усики и взлетает. Потом десять. Потом пятьдесят. Маленькое коричневое облачко поднимается в розовые кроны, и воздух начинает гудеть.")
p([(KES, "Step away from it."), n(S, "He raises the nozzle. His men raise theirs.")],
  "— Отойди от неё. — Он поднимает сопло. Его люди поднимают свои.")

ch("20:15 15. Переворот: весна принадлежит маленьким")
p([n(T, "And then the last egg case in the cart splits open. Out come the young mantises. Every one of them is a metre long. Every one of them is hungry.")],
  "И тут последняя кладка в тележке лопается. Наружу лезут молодые богомолы. Каждый длиной в метр. Каждый голодный.")
p([n(DK, "They take three steps. Then they stop, gasping. Their bellies pump. They turn on each other, the way baby mantises always do, and within minutes, most of them lie still on the grass. The rest stagger, fall, and don't get up.")],
  "Они делают три шага. И останавливаются, задыхаясь. Брюшки качают воздух. Они набрасываются друг на друга, как всегда делают маленькие богомолы, и через несколько минут большинство неподвижно лежит в траве. Остальные шатаются, падают и не встают.")
p([n(S, "Kessler watches them die. The same physics that killed their parents. Too big to breathe. Too heavy to stand. The giants never had a future. Not one of them.")],
  "Кесслер смотрит, как они умирают. Та же физика, что убила их родителей. Слишком большие, чтобы дышать. Слишком тяжёлые, чтобы стоять. У гигантов никогда не было будущего. Ни у одного.")
p([n(EX, "And in the grass around his boots, something else is moving. Tiny green aphids on the new leaves. A beetle the size of a grain of rice. And on the back of his glove, a ladybug. Red. Seven black spots. Normal sized.")],
  "А в траве у его сапог шевелится кое-что другое. Крошечная зелёная тля на молодых листьях. Жучок размером с рисовое зёрнышко. А на тыльной стороне его перчатки — божья коровка. Красная. Семь чёрных точек. Обычного размера.")
p([n(S, "Insect eggs, asleep in the soil all winter, like Ruth's bees in the fridge. They were never awake at four seventeen. And everywhere the Sweepers didn't burn or poison the ground, they're hatching now.")],
  "Яйца насекомых, которые всю зиму спали в земле, как пчёлы Рут в холодильнике. В четыре семнадцать они не бодрствовали. И везде, где Чистильщики не сожгли и не отравили землю, они сейчас вылупляются.")
p([n(DK, "Kessler stares at the ladybug for a long time. Then at the one hanging from his keys. He lowers the flamethrower. He doesn't say a word. He just turns and walks back to his truck, and the pickups drive away. There's no fire that day.")],
  "Кесслер долго смотрит на божью коровку. Потом на ту, что висит у него на ключах. Он опускает огнемёт. Не говорит ни слова. Просто разворачивается, идёт к машине, и пикапы уезжают. В тот день огня нет.")

ch("21:40 16. Финал: день 365")
p([n(S, "Day three hundred and sixty-five. The shortest night of the year, again. Ruth's orchard is heavy with little green apples. Sana's tomatoes are turning red. Leo has a jar with holes in the lid and a beetle inside, and he won't stop talking about it.")],
  "День триста шестьдесят пятый. Снова самая короткая ночь в году. Сад Рут усыпан маленькими зелёными яблоками. Помидоры Саны краснеют. У Лео банка с дырочками в крышке и жуком внутри, и он не может о нём замолчать.")
p([n(S, "On the radio, scientists say the same thing is happening everywhere the ground wasn't burned. The small world is coming back. The cities that sprayed everything will be buying bees for years. A lot of them, from this building.")],
  "По радио учёные говорят, что то же самое происходит везде, где землю не выжгли. Маленький мир возвращается. Города, которые всё залили ядом, ещё годами будут покупать пчёл. И многих — из этого дома.")
p([n(EX, "Kessler's trucks still drive around. But now, the men in masks are nailing wooden bee hotels to the walls. And on every truck, under the old rule, someone has painted a new line. Except the small ones.")],
  "Машины Кесслера всё ещё ездят по городу. Но теперь люди в масках прибивают к стенам деревянные пчелиные отели. А на каждой машине под старым правилом кто-то дописал новую строчку: «Кроме маленьких».")
p([n(S, "You call your mother. You tell her you'll come north in the autumn, after the harvest, with a box of cocoons wrapped in a red scarf. She laughs, and cries, and tells you it's still cold up there."), n(WH, "Good. Cold is your friend.")],
  "Ты звонишь маме. Говоришь, что приедешь на север осенью, после урожая, с коробкой коконов, завёрнутой в красный шарф. Она смеётся, плачет и говорит, что там всё ещё холодно. Отлично. Холод — твой друг.")
p([n(S, "So. You stayed. You nearly died in a playground, buried a friend, and spent the winter eating grasshoppers. Was it worth it? Or would you have taken the bus? Tell me in the comments.")],
  "Итак. Ты остался. Чуть не погиб на детской площадке, похоронил друга и всю зиму ел кузнечиков. Оно того стоило? Или ты бы сел в автобус? Напиши в комментариях.")

# ---------- выход ----------
paras, segs = [], []
for i, (pp, ru) in enumerate(P):
    paras.append(" ".join(t for _, t in pp))
    for spk, t in pp: segs.append({"p": i, "spk": spk, "text": t})
json.dump(paras, open("paras.json", "w"), ensure_ascii=False, indent=0)
json.dump(segs, open("segs.json", "w"), ensure_ascii=False, indent=0)
TITLE = "What If Every Insect Became 100 Times Bigger?"
with open("script.md", "w") as f:
    f.write(f"# {TITLE} — script\n\n")
    for i, (pp, ru) in enumerate(P): f.write(f"**{i}.** " + " ".join(f"[{s}] {t}" for s, t in pp) + "\n\n")
nw = sum(len(x.split()) for x in paras)
with open("script_ru.md", "w") as f:
    f.write(f"# {TITLE} — текст озвучки с переводом\n\n")
    f.write(f"{len(P)} абзацев, {nw} слов, ~{nw/158:.0f} мин при 158 сл/мин. Источник правды — `script.py`.\n"
            "В квадратных скобках — кто говорит и с каким настроением (narr = рассказчик).\n\n")
    for i, (pp, ru) in enumerate(P):
        if i in CH: f.write(f"## {CH[i]}\n\n")
        f.write(f"**{i}.** EN: " + " ".join(f"[{s}] {t}" for s, t in pp) + "\n\n")
        f.write(f"RU: {ru}\n\n")
print(len(paras), "paragraphs,", nw, "words, ~%.1f min at 158 wpm" % (nw / 158))
