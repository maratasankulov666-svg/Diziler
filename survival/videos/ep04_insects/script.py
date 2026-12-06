# Эпизод 4 «What If Every Insect Became 100 Times Bigger?» — v2 (экшен, фантастика, без научных лекций). Сюжет: STORY.md.
# Каждый абзац: (список кусков (говорящий, текст), перевод на русский).
# Рассказчик: "narr:<настроение>" (story, tense, whisper, excited, dark) — эталоны голоса как в ep03.
# Персонажи: marisol (61, хрипловатая, бодрая), mia (7 лет), dev (17), brandt (спокойный бас), hana (мама Мии), radio (военный, фильтр рации).
# python script.py -> paras.json + segs.json (для tts.py) + script.md (EN) + script_ru.md (EN+RU для пользователя).
# Числа — словами (TTS плохо читает цифры).
import json
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
MAR, MIA, DEV, BR, HANA, RADIO = "marisol", "mia", "dev", "brandt", "hana", "radio"
CH = {}
P = []
def ch(title): CH[len(P)] = title
def p(segs, ru): P.append((segs, ru))

ch("Крючок")
p([n(T, "At four seventeen in the morning, every insect on Earth becomes one hundred times bigger. Ants the size of dogs. Wasps the size of motorbikes. Mosquitoes that can drain a cow before it wakes up.")],
  "В четыре семнадцать утра каждое насекомое на Земле становится в сто раз больше. Муравьи размером с собаку. Осы размером с мотоцикл. Комары, которые выпьют корову раньше, чем она проснётся.")
p([n(S, "You think the wasps are the worst part."), n(DK, "You're wrong. A wasp kills you where you stand. The ants don't kill you. They carry you away. Alive."), n(WH, "And nobody knows why.")],
  "Ты думаешь, хуже всего осы. Ошибаешься. Оса убивает тебя на месте. А муравьи не убивают. Они уносят тебя. Живым. И никто не знает зачем.")
p([n(EX, "On day ninety-nine, one night before the army burns this city to the ground, you'll walk into the heart of their nest. No weapon. Covered in their smell. On purpose.")],
  "На девяносто девятый день, за одну ночь до того, как армия сожжёт этот город дотла, ты войдёшь в самое сердце их гнезда. Без оружия. Весь в их запахе. Нарочно.")
p([n(S, "It starts on a Tuesday. And it starts on the night bus.")],
  "Всё начинается во вторник. И начинается в ночном автобусе.")

ch("1. Ночной автобус (день 1)")
p([n(S, "You drive the number forty-seven, the last night bus across the city. Four in the morning, and you've got two passengers. A teenager asleep against the window, still wearing a party wristband. And an old woman in work overalls, with a big metal spray tank between her knees.")],
  "Ты водишь сорок седьмой, последний ночной автобус через весь город. Четыре утра, у тебя два пассажира. Подросток спит, привалившись к окну, на руке ещё браслет с вечеринки. И старушка в рабочем комбинезоне, у неё между колен большой металлический бак-распылитель.")
p([n(S, "Four sixteen. You stop at a red light on an empty bridge. You yawn. You check the mirror. Four seventeen.")],
  "Четыре шестнадцать. Ты стоишь на красном на пустом мосту. Зеваешь. Смотришь в зеркало. Четыре семнадцать.")
p([n(T, "Something hits the windscreen. Hard. The glass turns into a spiderweb of cracks. And pressed against it, legs scraping for grip, is a mosquito. The size of a dog. Its needle taps the glass. Tap. Tap. Looking for a way in.")],
  "Что-то бьёт в лобовое стекло. Сильно. Стекло покрывается паутиной трещин. А на нём, скребя лапами, держится комар. Размером с собаку. Его хоботок стучит по стеклу. Тук. Тук. Ищет, где войти.")
p([n(EX, "You hit the gas. The mosquito slides off over the roof. Behind you, the teenager is awake and screaming. The old woman isn't. She's already pulling a mask over her face and pumping the handle of her spray tank.")],
  "Ты жмёшь на газ. Комар соскальзывает через крышу. Сзади подросток проснулся и орёт. А старушка — нет. Она уже натягивает маску на лицо и качает ручку своего распылителя.")
p([(MAR, "Drive, honey. Don't stop for anything. Not lights. Not people. Nothing."), n(S, "Her name is Marisol. Sixty-one. Thirty years in pest control. Tonight she was on her way to kill some cockroaches in a restaurant. Now she's the most useful person in the city.")],
  "— Гони, милый. Не останавливайся ни перед чем. Ни на светофорах. Ни перед людьми. Ни перед чем. — Её зовут Марисоль. Шестьдесят один год. Тридцать лет травит вредителей. Сегодня она ехала морить тараканов в ресторане. А теперь она самый полезный человек в городе.")
p([n(T, "The streets go crazy. Car alarms. Windows breaking. A moth as wide as a bedsheet smashes into a streetlight, and the whole street goes dark. And wherever the lights are still on, things are landing on them.")],
  "Улицы сходят с ума. Сигнализации. Бьются окна. Мотылёк шириной с простыню врезается в фонарь, и вся улица гаснет. А везде, где свет ещё горит, на него что-то садится.")
p([n(S, "On the corner of Fifth Street, a little girl in pyjamas stands in the middle of the road. Barefoot. Seven, maybe. She's screaming one word, over and over. Mom. Marisol yells at you to keep going. You open the doors anyway.")],
  "На углу Пятой улицы посреди дороги стоит девочка в пижаме. Босиком. Лет семи. Она снова и снова кричит одно слово: «Мама». Марисоль орёт, чтобы ты ехал дальше. Ты всё равно открываешь двери.")
p([n(DK, "That's when you see her mother. On the steps of their building. And around her, five black shapes, each one the size of a big dog. Ants. They don't bite her. They lift her over their heads like she weighs nothing, and run. Down the street, into the dark. And she's still alive. She's still shouting her daughter's name.")],
  "И тут ты видишь её маму. На крыльце их дома. А вокруг неё пять чёрных силуэтов, каждый размером с большую собаку. Муравьи. Они её не кусают. Они поднимают её над собой, будто она ничего не весит, и бегут. По улице, в темноту. И она жива. Она всё ещё выкрикивает имя дочери.")
p([n(T, "The girl runs after them. You catch her by the back of her pyjamas, pull her onto the bus, and drive. She bites your hand. She kicks. Then she just cries. Her name is Mia. And you've just made her a promise you have no idea how to keep. We'll find your mom.")],
  "Девочка бежит за ними. Ты ловишь её за пижаму, затаскиваешь в автобус и жмёшь на газ. Она кусает тебя за руку. Брыкается. Потом просто плачет. Её зовут Мия. И ты только что дал ей обещание, которое не представляешь, как сдержать: «Мы найдём твою маму».")
p([n(S, "The teenager's name is Dev. Seventeen. Coming home from his first real party. He films everything on his phone with shaking hands. By sunrise, your bus has three passengers, a cracked windscreen, and a quarter tank of fuel.")],
  "Подростка зовут Дев. Семнадцать лет. Ехал домой со своей первой настоящей вечеринки. Он снимает всё на телефон трясущимися руками. К рассвету в твоём автобусе три пассажира, треснувшее лобовое стекло и четверть бака топлива.")

ch("2. Новый мир (дни 1–3)")
p([n(EX, "Sunrise shows you the new world. A butterfly as big as a hang glider drifts over the rooftops, orange and black, beautiful. Then a wasp the size of a motorbike drops out of the sky and tears it in half in mid-air.")],
  "Рассвет показывает тебе новый мир. Над крышами плывёт бабочка размером с дельтаплан, оранжево-чёрная, красивая. А потом с неба падает оса размером с мотоцикл и разрывает её пополам прямо в воздухе.")
p([n(S, "Spiders aren't insects. They stayed tiny."), n(WH, "That's the only good news all week.")],
  "Пауки — не насекомые. Они остались крошечными. Это единственная хорошая новость за неделю.")
p([n(T, "You hide the bus in the city bus depot. Concrete walls. Steel roller doors. You pull the doors down, sit in the dark, and listen. Things walk on the roof all day. Click. Click. Click. Like long fingernails tapping on a table.")],
  "Ты прячешь автобус в городском автобусном парке. Бетонные стены. Стальные рольставни. Опускаешь ворота, сидишь в темноте и слушаешь. Весь день по крыше что-то ходит. Цок. Цок. Цок. Как длинные ногти по столу.")
p([n(S, "Your phone gets one bar. The news says it's the same everywhere. Every city. Every country. Stay inside. Stay dark. Then the news stops, and there's nothing but a test pattern.")],
  "Телефон ловит одно деление. В новостях говорят, что так везде. Каждый город. Каждая страна. Сидите дома. Не включайте свет. Потом новости обрываются, и остаётся только настроечная таблица.")
p([n(S, "Day two. Marisol makes a list. One bus. One spray tank, full of bleach. Six fire extinguishers from the depot. A vending machine full of crisps and chocolate. And a little girl who won't eat anything, and won't stop staring at the door.")],
  "День второй. Марисоль составляет список. Один автобус. Один распылитель, полный хлорки. Шесть огнетушителей из парка. Автомат с чипсами и шоколадками. И маленькая девочка, которая ничего не ест и не отрывает глаз от двери.")
p([n(S, "So here's a question for you. If you woke up in this world tomorrow, which giant insect would you least want to meet? The wasps? The mosquitoes? The ants? Write it in the comments. Mia already knows hers.")],
  "Вопрос тебе. Если бы ты завтра проснулся в таком мире — какое гигантское насекомое ты меньше всего хотел бы встретить? Ос? Комаров? Муравьёв? Напиши в комментариях. Мия свой ответ уже знает.")

ch("3. Правила Марисоль")
p([n(S, "That night, Marisol teaches you how to stay alive. She writes the rules in marker on the ceiling above the driver's seat, so you see them every time you look up.")],
  "Ночью Марисоль учит тебя выживать. Пишет правила маркером на потолке над водительским местом, чтобы ты видел их каждый раз, когда поднимаешь глаза.")
p([(MAR, "Rule one. When a shadow passes over you, freeze. Wasps hunt movement. If you don't move, you're furniture.")],
  "— Правило первое. Когда над тобой проходит тень — замри. Осы охотятся на движение. Не двигаешься — ты мебель.")
p([(MAR, "Rule two. No light after dark. Not a match. Not a phone screen. Light calls everything that flies. And everything that flies is hungry.")],
  "— Правило второе. Никакого света после темноты. Ни спички. Ни экрана телефона. Свет зовёт всё, что летает. А всё, что летает, голодное.")
p([(MAR, "Rule three. Ants walk on smell. One lays a trail, and every ant follows it. Break the trail, and you break the line."), n(S, "She slaps her spray tank. Ten litres of bleach. The most valuable thing you own.")],
  "— Правило третье. Муравьи ходят по запаху. Один прокладывает след, и все остальные идут по нему. Сломай след — и сломаешь всю колонну. — Она хлопает по распылителю. Десять литров хлорки. Самое ценное, что у вас есть.")
p([n(T, "On day three, you test rule one for real. You're on the depot roof, collecting rainwater, when the sun goes dark. You stop, with the bucket in your hand. Above you, a wasp hangs in the air, so close the wind from its wings moves your hair. It turns its head. It looks right at you.")],
  "На третий день ты проверяешь первое правило по-настоящему. Ты на крыше парка, собираешь дождевую воду, и вдруг солнце гаснет. Ты замираешь с ведром в руке. Над тобой в воздухе висит оса, так близко, что ветер от крыльев шевелит тебе волосы. Она поворачивает голову. Смотрит прямо на тебя.")
p([n(DK, "Ten seconds. Twenty. Your arm shakes under the bucket. Then the wasp drops. Not on you. On a pigeon on the next roof. You don't breathe again until it's gone.")],
  "Десять секунд. Двадцать. Рука под ведром дрожит. И оса падает. Не на тебя. На голубя на соседней крыше. Ты не дышишь, пока она не улетает.")

ch("4. Последний вертолёт. Роковое решение (день 9)")
p([n(S, "Day nine. The radio comes back. A calm military voice, repeating the same message every hour.")],
  "День девятый. Оживает радио. Спокойный военный голос каждый час повторяет одно и то же.")
p([(RADIO, "Final evacuation. Helicopters at the city stadium. Tomorrow, six a.m. In ninety days, this city will be sterilised by fire. Repeat. In ninety days, this city will be burned. Anyone left behind will be considered lost.")],
  "— Последняя эвакуация. Вертолёты на городском стадионе. Завтра, шесть утра. Через девяносто дней город будет стерилизован огнём. Повторяю. Через девяносто дней город будет сожжён. Все оставшиеся считаются погибшими.")
p([n(S, "Sterilised. A polite word for burning everything that moves. The stadium is four kilometres away. Dev is packing before the message even ends.")],
  "«Стерилизован». Вежливое слово для «сжечь всё, что шевелится». До стадиона четыре километра. Дев начинает собираться, не дослушав сообщение.")
p([n(T, "Mia isn't. She sits on the back seat, arms around her knees."), (MIA, "My mom is here. She's still here. They didn't eat her. You saw. They carried her."), n(S, "She's right. You did see.")],
  "А Мия — нет. Она сидит на заднем сиденье, обхватив колени. — Моя мама здесь. Она всё ещё здесь. Они её не съели. Ты же видел. Они её унесли. — Она права. Ты видел.")
p([n(S, "Marisol looks at you for a long time. Then she swings the spray tank onto her back."), (MAR, "Ninety days, honey. Plenty of time to find one woman.")],
  "Марисоль долго смотрит на тебя. Потом закидывает распылитель за спину. — Девяносто дней, милый. Уйма времени, чтобы найти одну женщину.")
p([n(DK, "At six the next morning, you watch the last helicopter rise over the stadium and turn north. You stay. Dev stays too, because he's seventeen and he won't be the one who ran. Staying was the worst decision of your life. And it'll take you ninety-nine days to understand why it was the only right one.")],
  "В шесть утра ты смотришь, как последний вертолёт поднимается над стадионом и уходит на север. Ты остаёшься. Дев тоже остаётся: ему семнадцать, и он не хочет быть тем, кто сбежал. Остаться было худшим решением в твоей жизни. И тебе понадобится девяносто девять дней, чтобы понять, почему оно было единственно верным.")

ch("5. Муравьиные дороги (дни 15–20)")
p([n(S, "Day fifteen. You start searching. Every morning at dawn, when the air is cold and everything moves slowly, you drive the bus through the empty streets, with Dev on the roof and a pair of binoculars, looking for ant trails.")],
  "День пятнадцатый. Вы начинаете поиски. Каждое утро на рассвете, пока воздух холодный и всё вокруг медленное, ты ведёшь автобус по пустым улицам, а Дев с биноклем на крыше высматривает муравьиные тропы.")
p([n(S, "Ant trails are easy to find. They're like highways. A black river of ants, three across, running down the middle of the avenue, all in one direction, never stopping. Carrying leaves. Carrying dead birds. Carrying bicycles. Once, a whole car door.")],
  "Муравьиные тропы найти легко. Они как шоссе. Чёрная река муравьёв, по трое в ряд, течёт посреди проспекта, вся в одну сторону, без остановки. Несут листья. Несут мёртвых птиц. Несут велосипеды. Однажды — целую дверь от машины.")
p([n(T, "On day twenty, you see what you've been looking for. Two ants, carrying a man down the trail. Alive. Kicking. Shouting for help. You follow, a block behind, at walking speed. The trail runs down the steps of the old Central subway station, and disappears underground.")],
  "На двадцатый день ты видишь то, что искал. Два муравья несут по тропе человека. Живого. Он брыкается, зовёт на помощь. Вы едете следом, в квартале позади, со скоростью пешехода. Тропа спускается по ступеням старой станции метро «Центральная» и уходит под землю.")
p([n(EX, "Dev jumps off the roof before you can stop him and runs for the steps with a fire extinguisher. He gets three steps down. Then twenty ants pour out of the dark at once, and he runs back up so fast he loses a shoe. One ant hits the bus door as it slams shut. Its jaws scrape the glass. Then it turns back to the trail, like nothing happened.")],
  "Дев спрыгивает с крыши, прежде чем ты успеваешь его остановить, и бежит к ступеням с огнетушителем. Успевает спуститься на три ступеньки. И тут из темноты разом вылетают двадцать муравьёв, и он несётся обратно так, что теряет кроссовок. Один муравей врезается в захлопнувшуюся дверь автобуса. Челюсти скребут по стеклу. Потом он разворачивается к тропе, будто ничего не было.")
p([(MAR, "They're not chasing us. They're guarding. That's the nest, honey."), n(S, "She turns to Mia."), (MAR, "Your mom is down there, sweetheart. And so is every ant in this city.")],
  "— Они за нами не гонятся. Они охраняют. Это гнездо, милый. — Она поворачивается к Мии. — Твоя мама там, внизу, солнышко. Как и все муравьи этого города.")

ch("6. Ночи (дни 25–30)")
p([n(T, "Day twenty-five. The fuel runs low. The nearest gas station is six blocks away. Marisol walks in front, with the tank. You and Dev carry the cans. Halfway across the forecourt, Marisol stops dead and lifts one hand. Freeze.")],
  "День двадцать пятый. Кончается топливо. Ближайшая заправка в шести кварталах. Марисоль идёт впереди с баком. Вы с Девом несёте канистры. Посреди площадки Марисоль замирает и поднимает руку. Стоять.")
p([n(DK, "On the roof above the pumps, there's a praying mantis. Green. Three metres tall. Perfectly still. You've walked under it without seeing it. Its head turns, slowly, following Dev's hand, which is still moving, trying to put the can down quietly.")],
  "На навесе над колонками сидит богомол. Зелёный. Три метра ростом. Абсолютно неподвижный. Вы прошли прямо под ним и не заметили. Его голова медленно поворачивается вслед за рукой Дева, которая ещё движется: он пытается тихо поставить канистру.")
p([n(EX, "The mantis strikes. Marisol is faster. She steps in front of Dev and sprays a jet of bleach straight into its eyes. It shrieks, a sound like a car alarm made of bone, and flips backwards off the roof. You run. You don't stop running until the depot doors are down behind you. Dev is laughing and crying at the same time. Nobody tells him to stop.")],
  "Богомол бьёт. Марисоль быстрее. Она шагает перед Девом и пускает струю хлорки прямо ему в глаза. Он визжит — звук как у автосигнализации, только из костей, — и опрокидывается с навеса. Вы бежите. И не останавливаетесь, пока за спиной не опускаются ворота парка. Дев смеётся и плачет одновременно. Никто не просит его перестать.")
p([n(T, "That night, Dev breaks rule two. He just wants to see if his mum has written from up north. He turns on his phone under the blanket. Half a second of light.")],
  "Той ночью Дев нарушает второе правило. Он просто хочет посмотреть, не написала ли мама с севера. Включает телефон под одеялом. Полсекунды света.")
p([n(DK, "The mosquitoes come in a cloud. You hear them first, a whine so loud it hurts your teeth. They hit the bus all at once, and the cracked windscreen bends inward. A needle as long as your arm comes through the crack, right above the driver's seat, and starts searching. Left. Right. Feeling for warmth.")],
  "Комары налетают тучей. Сначала ты их слышишь: писк такой громкий, что ноют зубы. Они разом бьются в автобус, и треснувшее стекло прогибается внутрь. В трещину прямо над водительским креслом пролезает хоботок длиной с твою руку и начинает искать. Влево. Вправо. Нащупывает тепло.")
p([n(EX, "Marisol fires an extinguisher straight into the crack. White fog fills the bus. You start the engine and smash out through the depot doors, headlights off, driving blind into the night, until the whining fades behind you.")],
  "Марисоль бьёт из огнетушителя прямо в трещину. Автобус заполняет белый туман. Ты заводишь мотор и вышибаешь ворота парка, фары выключены, едешь вслепую в ночь, пока писк не затихает позади.")
p([n(S, "Nobody talks to Dev the next morning. He sits alone on the roof of the bus. Then Mia climbs up, sits next to him, and gives him half of her chocolate bar. She doesn't say anything. She doesn't have to.")],
  "Утром с Девом никто не разговаривает. Он сидит один на крыше автобуса. Потом к нему залезает Мия, садится рядом и отдаёт половину своей шоколадки. Она ничего не говорит. Ей и не нужно.")
p([n(EX, "Some nights are beautiful, though. On day thirty, from the top of a parking garage, you see the fireflies for the first time. Thousands of them, each one glowing like a car headlight, rolling over the park in slow green waves. And Mia laughs. For the first time since the bridge. You'll remember that laugh for the rest of your life.")],
  "Но бывают и красивые ночи. На тридцатый день с крыши парковки вы впервые видите светлячков. Тысячи, каждый светится, как фара машины, и медленными зелёными волнами катятся над парком. И Мия смеётся. Впервые с того моста. Ты запомнишь этот смех на всю жизнь.")

ch("7. Брандт. Моральный выбор (дни 40–41)")
p([n(T, "Day forty. Marisol gets stung. A wasp lands on the bus roof while she's refilling the tank, and for once, she doesn't freeze in time. The sting goes through her shoulder. She kills the wasp with a crowbar. Then she sits down on the tarmac, very slowly, and says,"), (MAR, "Well. That's not good.")],
  "День сороковой. Марисоль жалят. Оса садится на крышу автобуса, пока она заливает бак, и в этот раз Марисоль не успевает замереть. Жало пробивает ей плечо. Она добивает осу монтировкой. Потом очень медленно садится на асфальт и говорит: — Так. Это нехорошо.")
p([n(S, "By evening, her arm is black and swollen, and she's burning with fever. She needs antibiotics. Strong ones. And there's only one full pharmacy left in the city. The Riverside shopping mall. Where Brandt lives.")],
  "К вечеру рука почернела и распухла, Марисоль горит от жара. Ей нужны антибиотики. Сильные. И в городе осталась только одна полная аптека. В торговом центре «Риверсайд». Там, где живёт Брандт.")
p([n(S, "Everyone has heard of Brandt. Ex-cop. Big. Polite. He holds the mall with forty survivors, steel shutters on every door, food for a year. And for some reason, the ants never touch the mall. Every other building on that street has been emptied. The mall, never.")],
  "О Брандте слышали все. Бывший полицейский. Здоровый. Вежливый. Он держит торговый центр с сорока выжившими: стальные ставни на каждой двери, еды на год. И почему-то муравьи никогда не трогают этот торговый центр. Все остальные дома на той улице опустели. А его — ни разу.")
p([n(T, "Brandt lets you in. He listens. He gives Marisol a bed, and he puts the antibiotics on the table. Then he keeps his hand on the box.")],
  "Брандт впускает вас. Выслушивает. Даёт Марисоль кровать и ставит антибиотики на стол. А потом кладёт ладонь на коробку.")
p([(BR, "Here's how it works here. Every week, the ants get one. Someone sick. Someone old. Someone who causes trouble. We leave them outside, on the trail, and the ants leave the rest of us alone. Tonight it's a man who stole food. You drive him to the trail. You get the medicine.")],
  "— Здесь так заведено. Каждую неделю муравьи получают одного. Больного. Старого. Того, кто создаёт проблемы. Мы оставляем его снаружи, на тропе, и муравьи не трогают остальных. Сегодня это человек, который воровал еду. Ты отвезёшь его на тропу. Ты получишь лекарства.")
p([n(DK, "So that's the secret of the mall. Brandt feeds people to the ants. One a week. And his forty people sleep safe.")],
  "Вот и весь секрет торгового центра. Брандт скармливает муравьям людей. По одному в неделю. А его сорок человек спят спокойно.")
p([n(S, "So what would you do? One stranger, a thief, carried off alive into the dark. Or the woman who saved your life dies of fever by morning. Tell me in the comments. Be honest.")],
  "А что бы сделал ты? Один незнакомец, вор, которого живьём унесут в темноту. Или женщина, спасшая тебе жизнь, к утру умрёт от жара. Напиши в комментариях. Честно.")
p([n(T, "You look at Marisol. She's awake. Barely. She shakes her head, just once."), (MAR, "Don't you dare, honey. I'd never forgive you.")],
  "Ты смотришь на Марисоль. Она в сознании. Едва-едва. Она качает головой, один раз. — Не смей, милый. Я тебе этого никогда не прощу.")
p([n(S, "You say no. Brandt shrugs, like you've turned down a cup of coffee, and his men walk you out. That night, you drive the thief across the city yourself, far from any trail, and you let him go. He runs, and he never looks back.")],
  "Ты отказываешься. Брандт пожимает плечами, будто ты отказался от чашки кофе, и его люди выводят вас. Ночью ты сам увозишь вора через весь город, подальше от всех троп, и отпускаешь. Он убегает и ни разу не оглядывается.")
p([n(DK, "Marisol dies before sunrise, on the back seat of the bus, with Mia holding her hand. Her last words are about the ants."), (MAR, "They know family by smell. Smell like family, and you're family."), n(S, "You don't understand what she means. Not yet.")],
  "Марисоль умирает до рассвета на заднем сиденье автобуса, Мия держит её за руку. Её последние слова — о муравьях. — Своих они узнают по запаху. Пахни как свой — и ты свой. — Ты не понимаешь, что она имеет в виду. Пока.")

ch("8. Середина: Мия пропала (день 50)")
p([n(DK, "Nine nights later, you wake up and the bus is quiet. Too quiet. The back door is open. Mia's blanket is on the floor. In the dust of the depot there are boot prints. Human boot prints. Big ones. And outside, on the ant trail, lies a single pink sock.")],
  "Через девять ночей ты просыпаешься, а в автобусе тихо. Слишком тихо. Задняя дверь открыта. Одеяло Мии на полу. В пыли парка следы ботинок. Человеческих. Больших. А снаружи, на муравьиной тропе, лежит один розовый носок.")
p([n(T, "Brandt. You said no, so he took the next one himself. Someone small. Someone who couldn't fight back. He gave Mia to the ants.")],
  "Брандт. Ты отказался — и он сам взял следующего. Кого-то маленького. Кого-то, кто не сможет сопротивляться. Он отдал Мию муравьям.")
p([n(T, "Now's a good time to subscribe. Because the army burns this city in fifty days. And Mia is somewhere at the bottom of that nest.")],
  "Сейчас самое время подписаться. Потому что через пятьдесят дней армия сожжёт город. А Мия где-то на дне этого гнезда.")

ch("9. Запах своих (дни 50–98)")
p([n(S, "Dev wants to burn the mall. You want to as well. Instead, you open Marisol's notebook. Thirty years of jobs. Cockroaches, wasps, termites. And on the last page, in big shaky letters, a note she wrote in her final week. Ants know their sisters by smell. Crush a dead one. Cover yourself. They'll walk right past you.")],
  "Дев хочет сжечь торговый центр. Тебе тоже хочется. Но вместо этого ты открываешь блокнот Марисоль. Тридцать лет заказов. Тараканы, осы, термиты. А на последней странице, большими дрожащими буквами, запись из её последней недели: «Муравьи узнают сестёр по запаху. Раздави мёртвого. Обмажься. Они пройдут мимо».")
p([n(S, "So you and Dev go hunting. Not for live ants. Dead ones, killed by wasps and left in the street. You drag one back to the depot, and Dev nearly throws up. When you crack the shell, the smell hits you like sour vinegar and wet earth.")],
  "И вы с Девом выходите на охоту. Не на живых муравьёв. На мёртвых, которых убили осы и бросили на улице. Ты притаскиваешь одного в парк, и Дева чуть не выворачивает. Когда ты вскрываешь панцирь, запах бьёт в нос, как кислый уксус и мокрая земля.")
p([n(T, "You call the army on the radio. You tell them people are alive down there. Hundreds, maybe. A tired voice answers."), (RADIO, "Noted. The schedule doesn't change."), n(S, "So it's on you.")],
  "Ты вызываешь армию по рации. Говоришь, что там, внизу, живые люди. Может, сотни. Усталый голос отвечает: — Принято. График не меняется. — Значит, всё на тебе.")
p([n(T, "Day ninety. You test it. You rub the smell over your jacket, your hair, your hands. Then you walk up to the trail. An ant the size of a dog stops right in front of you. Its antennae touch your face. Your chest. Your hands. Every part of you is screaming to run. You don't. Rule one. Freeze.")],
  "День девяностый. Ты проверяешь. Натираешь запахом куртку, волосы, руки. И подходишь к тропе. Муравей размером с собаку останавливается прямо перед тобой. Его усики касаются твоего лица. Груди. Рук. Каждая клетка в тебе кричит «беги». Ты не бежишь. Правило первое: замри.")
p([n(EX, "And the ant moves on. Then the next. And the next. You stand in the middle of the trail, with a hundred ants flowing around you like water around a rock, and not one of them cares.")],
  "И муравей идёт дальше. Потом следующий. И следующий. Ты стоишь посреди тропы, сотня муравьёв обтекает тебя, как вода камень, и ни одному нет до тебя дела.")
p([n(S, "Day ninety-eight. The radio says the bombers fly at dawn on day one hundred. You have one night. Dev will wait at the subway steps with the bus, engine running. If you're not out by five a.m., he drives.")],
  "День девяносто восьмой. По радио: бомбардировщики вылетают на рассвете сотого дня. У тебя одна ночь. Дев будет ждать у входа в метро с автобусом, мотор заведён. Если ты не выйдешь к пяти утра — он уезжает.")

ch("10. Гнездо (день 99)")
p([n(T, "Day ninety-nine. You walk down the steps of Central station, soaked in the smell of a dead ant, with Marisol's spray tank on your back and your headlamp on its dimmest red. The trail runs down onto the tracks, and into the tunnel.")],
  "День девяносто девятый. Ты спускаешься по ступеням «Центральной», пропитанный запахом мёртвого муравья, с распылителем Марисоль за спиной и налобным фонарём на самом тусклом красном. Тропа уходит на рельсы и дальше, в тоннель.")
p([n(S, "The tunnel isn't a tunnel anymore. The ants have carved it into a cathedral. Walls of chewed earth and concrete, curving up into the dark. Side passages everywhere. And the sound. A deep, soft hum, like the whole city is breathing.")],
  "Тоннель больше не тоннель. Муравьи выгрызли из него собор. Стены из пережёванной земли и бетона уходят дугой в темноту. Боковые ходы повсюду. И звук. Низкий мягкий гул, будто дышит весь город.")
p([n(T, "You pass rooms full of leaves, piled to the ceiling, rotting into gardens of white mushrooms. You pass a room full of eggs, each one the size of a watermelon, and nurses carrying them, gently, one by one. You keep walking. Deeper. Following the smell of people.")],
  "Ты проходишь залы, набитые листьями до потолка, — они гниют и превращаются в сады белых грибов. Проходишь зал с яйцами, каждое размером с арбуз, а муравьи-няньки бережно переносят их по одному. Ты идёшь дальше. Глубже. На запах людей.")
p([n(DK, "And then you find them. A huge chamber, warm and damp. Hundreds of people, sitting along the walls. Alive. Thin, pale, filthy, but alive. And ants walking between them. Stopping. Touching them with their antennae. Then licking them. Their arms. Their faces. Their necks.")],
  "И тут ты их находишь. Огромный зал, тёплый и влажный. Сотни людей сидят вдоль стен. Живые. Худые, бледные, грязные, но живые. А между ними ходят муравьи. Останавливаются. Трогают их усиками. А потом лижут. Руки. Лица. Шеи.")
p([n(EX, "Salt. Down here, there's no salt anywhere. But a human being sweats salt all day long. They don't eat people. They keep them. They feed them sugar water from their own mouths, and they lick the salt off their skin."), n(WH, "Down here, you're not prey. You're a salt lick.")],
  "Соль. Здесь, внизу, соли нет нигде. А человек весь день потеет солью. Они не едят людей. Они их держат. Кормят сладкой водой изо рта и слизывают соль с кожи. Здесь ты не добыча. Ты солонец.")
p([n(S, "Mia is asleep in a corner, curled up in a woman's lap. Her mother. When you touch Mia's shoulder, she opens her eyes and doesn't even scream. She just whispers."), (MIA, "I told her you'd come.")],
  "Мия спит в углу, свернувшись на коленях у женщины. У своей мамы. Ты трогаешь Мию за плечо — она открывает глаза и даже не вскрикивает. Только шепчет: — Я ей говорила, что ты придёшь.")
p([n(S, "Her mother's name is Hana. Ninety-nine days in the dark. She sees your red light, smells the dead ant on you, and understands everything in a second. Then she grabs your arm."), (HANA, "Take her and go. Now. You can't take all of us.")],
  "Её маму зовут Хана. Девяносто девять дней в темноте. Она видит твой красный свет, чует на тебе запах мёртвого муравья и за секунду всё понимает. И хватает тебя за руку. — Бери её и уходи. Сейчас же. Всех ты не выведешь.")
p([n(T, "Around you, three hundred faces turn in the dark. A man with a grey beard. Two teenage sisters. A nurse, still in her uniform. They've heard every word. And none of them says please. They just look.")],
  "Вокруг тебя в темноте поворачиваются триста лиц. Седобородый мужчина. Две сестры-подростка. Медсестра, всё ещё в форме. Они слышали каждое слово. И никто не говорит «пожалуйста». Они просто смотрят.")
p([n(S, "You could do it. Two people, quietly, out the way you came. Nobody would ever blame you. Then you think of Marisol, shaking her head on that bed in the mall."), n(WH, "Don't you dare, honey.")],
  "Ты мог бы. Двое, тихо, обратно той же дорогой. Никто бы тебя не осудил. А потом ты вспоминаешь Марисоль, как она качала головой на той кровати в торговом центре. Не смей, милый.")
p([n(EX, "You pull the bag off your back. Crushed ant. Everything you could carry. You go down the line, smearing it on hands, faces, sleeves. Not enough for everyone. Barely enough for anyone. But maybe enough to smell a little bit like family. Then you whisper. Hold hands. Nobody lets go.")],
  "Ты снимаешь со спины мешок. Давленый муравей. Всё, что смог унести. Идёшь вдоль ряда и мажешь руки, лица, рукава. На всех не хватит. Едва хватает хоть на кого-то. Но, может, этого хватит, чтобы пахнуть немножко своими. И ты шепчешь: «Держитесь за руки. Никто не отпускает».")

ch("11. Побег и огонь (рассвет дня 100)")
p([n(T, "Three hundred people walk through the nest in a line, in the dark, holding hands. Ants pass them. Touch them. Hesitate. Move on. Twenty metres. Fifty. A hundred. Far ahead, you can see the grey light of the station steps.")],
  "Триста человек идут через гнездо цепочкой, в темноте, держась за руки. Муравьи проходят мимо. Трогают. Медлят. Идут дальше. Двадцать метров. Пятьдесят. Сто. Далеко впереди уже видно серый свет на ступенях станции.")
p([n(DK, "Then a little boy at the back of the line sneezes. An ant stops. Touches him. Touches him again. Then it lifts its head and lets out a smell so sharp it burns your eyes. Alarm. And every ant in the tunnel turns at once.")],
  "И тут маленький мальчик в конце цепочки чихает. Муравей останавливается. Трогает его. Ещё раз. Потом поднимает голову и выпускает запах такой острый, что режет глаза. Тревога. И все муравьи в тоннеле разом поворачиваются.")
p([n(EX, "Run! The line breaks into a stampede. You stay at the back, spraying Marisol's bleach in a long line across the tunnel floor. The first ants hit it and stop dead, spinning in circles, lost, like the world just ended in front of them. Rule three. Break the trail. It buys you thirty seconds. Then they start climbing the walls around it.")],
  "Бегите! Цепочка превращается в давку. Ты остаёшься последним и поливаешь хлоркой Марисоль пол тоннеля длинной полосой. Первые муравьи упираются в неё и замирают, крутятся на месте, потерянные, будто перед ними кончился мир. Правило третье: сломай след. Это даёт тридцать секунд. Потом они начинают обходить по стенам.")
p([n(T, "It's four fifty-eight. The first people reach the steps. And then the whole tunnel shakes. Dust pours from the ceiling. Above you, a sound like the sky tearing open. The bombers are early.")],
  "Четыре пятьдесят восемь. Первые люди добегают до ступеней. И тут трясётся весь тоннель. С потолка сыплется пыль. Над вами звук, будто рвётся небо. Бомбардировщики прилетели раньше.")
p([n(DK, "Fire roars down the station steps like water. The exit is gone. Three hundred people, trapped between the flames in front and a wall of ants behind. Somebody is praying. Mia's hand is so tight in yours that it hurts.")],
  "Огонь стекает по ступеням станции, как вода. Выхода больше нет. Триста человек зажаты между пламенем впереди и стеной муравьёв позади. Кто-то молится. Мия так сжимает твою руку, что больно.")
p([n(EX, "And then the ants stop attacking. All of them, at once. They rush in among the people, and they lift them. Two ants for each person, high over their heads, the way they carried Hana off the steps of her building, ninety-nine days ago. And they run. Not up. Down. Deeper.")],
  "И тут муравьи перестают нападать. Все разом. Они бросаются в толпу и поднимают людей. По два муравья на человека, высоко над головой, как девяносто девять дней назад унесли Хану с крыльца её дома. И бегут. Не вверх. Вниз. Глубже.")
p([n(T, "You're lifted off your feet, with Mia clutched to your chest. Down tunnels you've never seen. Past the egg rooms, where nurses are running with eggs in their jaws. Down, down, and then up, and the air turns cold and wet, and you smell the river.")],
  "Тебя отрывает от земли, Мия прижата к твоей груди. Вниз по тоннелям, которых ты не видел. Мимо залов с яйцами, где няньки бегут с яйцами в челюстях. Вниз, вниз, а потом вверх, и воздух становится холодным и сырым, и ты чувствуешь запах реки.")
p([n(EX, "The ants burst out of the riverbank below the old bridge just as the sun comes up. They set the people down in the mud, gently, one by one. Then the whole colony pours past you into the reeds. Thousands. Carrying their eggs. And in the middle of them, carried by a hundred workers, a dark shape as big as a truck. The queen.")],
  "Муравьи вырываются из берега под старым мостом ровно на восходе. Они опускают людей в грязь, бережно, по одному. А потом вся колония проносится мимо вас в камыши. Тысячи. С яйцами. А посреди них сотня рабочих несёт тёмную громаду размером с грузовик. Царицу.")
p([n(WH, "You were their herd. And when the fire came, they saved their herd. The same way they saved their eggs.")],
  "Вы были их стадом. И когда пришёл огонь, они спасли своё стадо. Так же, как спасли свои яйца.")

ch("12. Финал (день 100)")
p([n(S, "Behind you, the city burns. You count. Three hundred and twelve people on the riverbank. Hana, holding Mia so tight she can barely breathe. And an hour later, a black, scorched bus rolls down the river road, honking. Dev. He waited at the steps until the fire reached the roof, then drove the only road that wasn't burning.")],
  "За спиной горит город. Ты считаешь. Триста двенадцать человек на берегу. Хана, которая обнимает Мию так, что та едва дышит. А через час по прибрежной дороге, сигналя, катится чёрный обгоревший автобус. Дев. Он ждал у ступеней, пока огонь не дошёл до крыши, а потом поехал по единственной дороге, которая не горела.")
p([n(DK, "At the far end of the line, wrapped in his own coat, sits Brandt. On the last night, with the army coming, the ants came for the mall too. Turns out his deal was never as safe as he thought. He doesn't look at you. Nobody sits next to him.")],
  "В самом конце ряда, закутавшись в своё пальто, сидит Брандт. В последнюю ночь, перед приходом армии, муравьи пришли и за торговым центром. Похоже, его сделка никогда не была такой надёжной, как он думал. Он не смотрит на тебя. Рядом с ним никто не садится.")
p([n(S, "Two days later, the helicopters come back for survivors. The pilot stares at the crowd on the riverbank."), (RADIO, "We were told nobody was alive in there."), n(S, "You shrug. Nobody asked the ants.")],
  "Через два дня за выжившими возвращаются вертолёты. Пилот смотрит на толпу на берегу. — Нам сказали, что там никого живого не осталось. — Ты пожимаешь плечами. Муравьёв никто не спрашивал.")
p([n(S, "In the helicopter, Mia falls asleep on Hana's shoulder, one hand still holding yours. Below you, along the river, a black line of ants is marching into the forest. Day one hundred. The trail goes on.")],
  "В вертолёте Мия засыпает на плече у Ханы, одной рукой всё ещё держась за твою. Внизу вдоль реки чёрная линия муравьёв уходит в лес. День сотый. Тропа продолжается.")
p([n(S, "So. The ants took three hundred people into the dark. Then they carried every one of them out of the fire. Were they monsters? And would you have taken Brandt's deal? Tell me in the comments.")],
  "Итак. Муравьи утащили в темноту триста человек. А потом вынесли из огня каждого. Чудовища они или нет? И согласился бы ты на сделку Брандта? Напиши в комментариях.")

# ---------- выход ----------
paras, segs = [], []
for i, (pp, ru) in enumerate(P):
    paras.append(" ".join(t for _, t in pp))
    for spk, t in pp: segs.append({"p": i, "spk": spk, "text": t})
json.dump(paras, open("paras.json", "w"), ensure_ascii=False, indent=0)
json.dump(segs, open("segs.json", "w"), ensure_ascii=False, indent=0)
TITLE = "What If Every Insect Became 100 Times Bigger?"
nw = sum(len(x.split()) for x in paras)
with open("script.md", "w") as f:
    f.write(f"# {TITLE} — script\n\n")
    for i, (pp, ru) in enumerate(P): f.write(f"**{i}.** " + " ".join(f"[{s}] {t}" for s, t in pp) + "\n\n")
# тайм-коды глав по числу слов (158 сл/мин)
cum, acc = [], 0
for x in paras: cum.append(acc); acc += len(x.split())
tc = lambda i: "%d:%02d" % divmod(int(cum[i] / 158 * 60), 60)
with open("script_ru.md", "w") as f:
    f.write(f"# {TITLE} — текст озвучки с переводом (v2)\n\n")
    f.write(f"{len(P)} абзацев, {nw} слов, ~{nw/158:.0f} мин при 158 сл/мин. Источник правды — `script.py`.\n"
            "В квадратных скобках — кто говорит (narr = рассказчик и его настроение).\n\n")
    for i, (pp, ru) in enumerate(P):
        if i in CH: f.write(f"## {tc(i)} {CH[i]}\n\n")
        f.write(f"**{i}.** EN: " + " ".join(f"[{s}] {t}" for s, t in pp) + "\n\n")
        f.write(f"RU: {ru}\n\n")
print(len(paras), "paragraphs,", nw, "words, ~%.1f min at 158 wpm" % (nw / 158))
for i in sorted(CH): print(tc(i), "%2d%%" % (cum[i] * 100 // nw), CH[i])
