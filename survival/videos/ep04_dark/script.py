# Эпизод 4 «What If the Sun Never Rose for 10 Years?» — текст озвучки.
# Тема выбрана по статистике конкурентов (10.12): формат «What If … for 10 Years» — 1,7 млн / 596 тыс. у Your Other Life,
# сквозная тайна как у «Trapped In Walmart» (5,1 млн). Формула: ANALYSIS_COMPETITORS.md. Факты: facts.md.
# Абзац — список кусков (говорящий, текст). Рассказчик "narr:<настроение>" (story, tense, whisper, excited, dark).
# python script.py -> paras.json + segs.json + script.md. Числа — словами.
import json
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
AG, COLE, RADIO, MILA = "agnes", "cole_radio", "radio", "mila"
P = [
# ---------- 0:00 КРЮЧОК ----------
[n(T, "On the first morning of the dark, you check your watch three times. Eight a.m. Nine. Ten. The sky stays black. The sun is still up there, somewhere. It just never makes it through.")],
[n(S, "You think the cold is going to kill you. You're wrong. The cold, you can survive."), n(DK, "What you can't survive is being the only light for fifty miles.")],
[n(EX, "Because in the dark, a light is a promise. Everyone can see it. Everyone wants it. And in year two, you'll take a shovel and smash every lamp you own. On purpose."), n(WH, "And it will be the smartest thing you ever do.")],
[n(S, "Every night at twelve minutes past nine, a light on a dead radio tower will call for help. For seven years. And on the day you finally climb up there, you'll find out who's been calling.")],
[n(S, "It starts on a Tuesday. And it starts with a sunset nobody bothers to watch.")],
# ---------- 0:40 1. ИЗВЕРЖЕНИЕ ----------
[n(S, "You work the night shift at Hollow Creek Nursery. Four long glass greenhouses at the edge of a small northern town. Tomatoes, peppers, ten thousand seedlings in black plastic trays. You water them, you check the heaters, you go home at dawn.")],
[n(S, "Tonight, the radio is on in the corner, between a bag of soil and a cold cup of coffee. You're only half listening.")],
[(RADIO, "The eruption column has now reached forty kilometres. A cloud of ash and gas is spreading into the upper atmosphere. Experts say there is no immediate danger to North America.")],
[n(S, "A supervolcano, on the other side of the planet. Everyone shrugs. It's twelve thousand kilometres away. What could it possibly do to a garden centre?")],
[n(T, "Here's the thing. This has happened before. In April eighteen fifteen, a volcano in Indonesia called Tambora exploded. It was the biggest eruption in recorded history. It threw so much ash and sulphur into the sky, that the next year changed the whole world.")],
[n(EX, "Eighteen sixteen became the Year Without a Summer. In June, it snowed in New England. Crops froze in the fields. In Switzerland, it rained so much that a young writer named Mary Shelley stayed indoors all summer. And wrote Frankenstein.")],
[n(S, "That part, the sky going completely black for ten years, is the what if. Everything else, we've tried to keep real.")],
# ---------- 2:00 2. ДЕНЬ, КОТОРЫЙ НЕ НАСТАЛ ----------
[n(S, "Day one. The sunset is the most beautiful you've ever seen. Blood red, then purple, then a strange bruised brown. People stop their cars on the bridge to take photos.")],
[n(T, "Day two. At noon, the sun is a dull orange coin. You can look straight at it without blinking. Your shadow is soft and grey, like it's fading away.")],
[n(DK, "Day three. Ten in the morning. The streetlights are still on. Birds sit silent on the wires, waiting for a dawn that isn't coming. And the roosters in the yard behind the nursery don't crow. Not once.")],
[n(S, "The town tries to act normal. Schools close for a week. The supermarket sells out of candles, then batteries, then flashlights. People make jokes about vampires. The power is still on, so nobody really panics.")],
[n(T, "Day nine. It's the middle of August. And it's snowing.")],
# ---------- 3:00 3. АГНЕС И ПРАВИЛА ----------
[n(S, "That's when you really meet Agnes. She owns Hollow Creek. Seventy-one years old, small, hard as a tree root. Before the nursery, she spent eleven winters on Svalbard, an island near the North Pole, growing vegetables for a research station.")],
[n(EX, "And Svalbard is a real place where this is normal. In the town of Longyearbyen, the sun sets in late October, and doesn't rise again until the middle of February. When the first sunlight touches the steps of the old hospital in March, the whole town comes out to cheer.")],
[(AG, "The dark is not the problem. The problem is what the dark does to your head. So. We are going to have rules.")],
[n(S, "Rule one. Every light stays inside. Blackout curtains on every window, tape on every crack. Nobody out there can ever know we have light.")],
[n(S, "Rule two. Keep the clock. Wake at seven. Eat at noon. Sleep at eleven. Even when it all looks exactly like midnight.")],
[n(EX, "It sounds silly, until you hear this. In nineteen sixty-two, a French scientist named Michel Siffre lived alone in an ice cave for two months, with no clock and no daylight. When they pulled him out, he was sure it was the twentieth of August. It was the middle of September. He'd lost almost a month of his life. Just by losing the sun.")],
[(AG, "Rule three. If you see a light in the dark, you never answer it. Never.")],
[n(S, "You ask her why. She doesn't explain. You'll ask her a hundred times over the next five years."), n(WH, "She'll tell you on the last day of her life.")],
# ---------- 4:45 4. ТОК УХОДИТ ----------
[n(T, "Day thirty. The power grid goes down. You watch it from the hill behind the nursery. The town goes dark street by street, like someone is blowing out candles. The hospital holds out three more days. Then it goes dark too.")],
[n(S, "But Hollow Creek has something nobody else has. On the hill behind greenhouse four, there's a small wind turbine, and in the shed, a wall of batteries. Agnes built it years ago to save money on the heating bill.")],
[n(EX, "Now it's the most valuable machine in the whole county. Because the sun is gone. But the wind? The wind never stops.")],
[n(T, "So you do the math. The turbine can run twelve grow lamps and one small heater. Four greenhouses. Two people. One greenhouse gets the light. The other three are going to freeze.")],
[n(EX, "So here's my question for you. If you could keep only one greenhouse alive, what would you grow in it? Potatoes, beans, or tomatoes? Tell me in the comments. Agnes already knows the answer.")],
# ---------- 6:00 5. ПЕРВАЯ ЗИМА ----------
[n(T, "By the end of the second month, it's minus twenty at noon. One night, greenhouses two, three and four die in their sleep. In the morning, the tomato plants are frozen solid, like green glass. You touch a leaf, and it shatters.")],
[n(S, "Agnes moves everything into greenhouse one. Bubble wrap on the glass. Black barrels of water along the walls, to hold the warmth. And in the corner, a compost pile as big as a car.")],
[n(EX, "Because a big compost pile is alive. Billions of bacteria, eating and breathing. Turn it right, and the middle can heat itself to sixty degrees Celsius. Agnes runs a water pipe right through it. Free heat, from rotting leaves.")],
[n(S, "Under the twelve lamps, you plant potatoes, beans and kale. In the dark back rooms, where nothing can grow, you grow mushrooms on coffee grounds from the café in town.")],
[(AG, "Mushrooms don't need the sun. They eat what is dead. And now, there is plenty of that.")],
[n(T, "Then comes the snow. It doesn't stop for eleven days. One night, you hear the roof of greenhouse two groaning. Wet snow can weigh hundreds of kilos on every square metre of glass.")],
[n(S, "You climb up with a broom at minus thirty, sweeping, sliding, sweeping. Your eyelashes freeze together."), n(T, "And then a sound like a gunshot. The whole roof of greenhouse two folds in, and the glass comes down like a waterfall.")],
[n(DK, "Then the lamps start to flicker. A battery in deep cold holds about half its charge. So you carry the whole battery bank inside, piece by piece, and wrap it in blankets. Like a baby.")],
[n(T, "One morning, freezing, you light a camping stove inside the office to make coffee. Ten minutes later, your head is pounding. The room tilts. You sit down on the floor, and you feel so sleepy.")],
[n(S, "Agnes drags you out into the snow by your collar."), (AG, "Carbon monoxide. It has no smell. No colour. It just makes you sleepy. And then you don't wake up. Rule four. Nothing burns inside without a window open.")],
# ---------- 8:45 6. СВЕТ НА ВЫШКЕ ----------
[n(S, "Month four. You go into town with a sled and a headlamp set to red, so it can't be seen from far away. Cars frozen at the traffic lights. Candles behind a few windows. A dog that follows you for a mile, then sits down in the snow and watches you go.")],
[n(S, "You fill the sled. Coffee grounds from the café. Seeds from the hardware store. Batteries from a dead police car. And you're halfway home, when you see it.")],
[n(T, "On Pike Hill, the old radio tower. A light, at the very top. It blinks. Three short. Three long. Three short.")],
[n(S, "In Morse code, that's S O S. The international call for help, used by ships for more than a hundred years. Somebody up there is in trouble.")],
[n(T, "You look at your watch. Twelve minutes past nine. You run all the way home, and you tell Agnes. She doesn't even get up. She just pulls the curtain tighter."), (AG, "Rule three.")],
[n(S, "The next night, at twelve minutes past nine, the light blinks again. And the next. And the next. You start a notebook. Night forty-one. Night forty-two. Always the same minute. Always the same message.")],
[n(DK, "Who's up there? Who needs help every single night, and never, ever comes down?")],
# ---------- 10:30 7. ГОСТИ ----------
[n(T, "Day one hundred and forty. A knock on the glass. Not the door. The glass. You grab a shovel and open up, and there's a woman in the snow, with a boy wrapped in a sleeping bag on her back.")],
[n(S, "Her name is Mila. She's a nurse. The boy is her son, Tomas. He's eight. They saw a thin line of light through a tear in your curtain, from a mile away. Rule one, broken by a mouse.")],
[n(S, "Agnes looks at them for a very long time. Two more mouths. Twelve lamps. Then she steps aside, and closes the door behind them.")],
[n(EX, "Tomas walks into the greenhouse, and stops. He hasn't seen a green leaf in five months. He touches a bean plant, very carefully, like it might break. And then he starts to cry.")],
[n(T, "But Mila sees the danger first. Look at their faces, she says. Grey. Tired. Without sunlight, your skin can't make vitamin D. Adults get weak. Children's bones go soft. It's called rickets.")],
[n(EX, "And here's the beautiful part. Mushrooms make vitamin D too. Put them under ultraviolet light, and they make it, just like your skin does. So you bring back a reptile lamp from the dead pet store in town. Every day, a tray of mushrooms gets twenty minutes of fake sunshine.")],
# ---------- 12:00 8. ФОНАРИ ----------
[n(S, "Day three hundred and thirty. On the ridge above the valley, headlights. A line of snow plough trucks, slow as a funeral. The old CB radio in the office crackles to life.")],
[(COLE, "To anyone out there with power. My name is Cole. We know you're out there. Light belongs to everyone now. Share it with us, and you'll be safe. Hide it, and we'll find it.")],
[n(S, "People in the valley call them the Lanterns. They go from farm to farm, and they take every generator, every battery, every lamp. On every house they empty, they paint a lantern on the door.")],
[n(T, "You see one of those doors the next week. The Hansen farm, two miles away. A red lantern on the door. Inside, no one. No generator. No lamps. Just the marks on the floor where the heavy things were dragged out.")],
[n(S, "Mila wants to go to them. They have a doctor, she says. They have food. Agnes says rule one, and won't say another word.")],
[n(EX, "So what would you do? Hand over your light to strangers who promise to keep you safe? Or hide it, and risk everything? Write it in the comments.")],
# ---------- 13:30 9. ОТВЕТ ----------
[n(S, "Night six hundred and two. Agnes is asleep. Mila is asleep. You're on the roof of the shed, checking the turbine. And at twelve minutes past nine, the tower blinks again. S O S.")],
[n(T, "Six hundred nights of somebody begging for help. And you've never done anything. Not once. So you take your flashlight. And you answer. Three short. Three long. Three short.")],
[n(DK, "The tower goes dark. For a whole minute, nothing. Then one long flash."), n(WH, "Like someone saying: I see you.")],
[n(EX, "And now's a good time to subscribe. Because whoever is on that tower knows exactly where you are now.")],
# ---------- 14:45 10. ЛОПАТА ----------
[n(T, "Two nights later, there are headlights on the ridge again. One truck. Two. Six. They're not passing by this time. They turn down the valley road. Towards Hollow Creek.")],
[n(S, "From up there, through the falling snow, the greenhouse glows. Faint, but you can see it. Light on snow travels a long way. Agnes looks at you, and you know she knows."), (AG, "You answered.")],
[n(T, "The trucks are ten minutes away. You can't hide twelve lamps. You can't hide the turbine. You can't hide the warm glass in the middle of a frozen valley.")],
[n(DK, "So you pick up the shovel. And you smash the first lamp. Then the second. The third. Glass rains down on the beans. Mila covers Tomas's eyes. Agnes climbs the hill and cuts the turbine cable with an axe.")],
[n(T, "Twelve lamps. Ten seconds. And Hollow Creek goes dark.")],
[n(S, "You lie on the floor between the potato beds, the four of you, holding your breath. Headlights sweep across the frosted glass. An engine idles at the gate. A door slams. Boots in the snow.")],
[n(T, "A flashlight beam moves along the glass. Slowly. Panel by panel. It stops right above your head. You can see the frost on the glass light up, like a little galaxy."), n(WH, "Then it moves on.")],
[n(S, "Somebody laughs. Somebody says: nothing here, just a dead farm. Doors slam. The engines fade up the valley. And you lie there in the dark until the morning that doesn't come.")],
[n(EX, "And the next morning, by the gate, there's something in the snow. A sack of flour. A box of seeds. And a child's mitten, brand new. No note.")],
# ---------- 16:45 11. ГОДЫ ----------
[n(DK, "Smashing those lamps saved your lives. It also killed your garden. Without light, the beans turn yellow in a week. The potatoes stop growing. You live on mushrooms, flour and stubbornness.")],
[n(S, "Agnes has four old lamps in a box in the attic. You build a tent of blankets inside greenhouse one, a box inside a box, so not one photon of light can escape. Four lamps. One small garden. Rule one, forever.")],
[n(S, "And then time speeds up. Day five hundred. Day eight hundred. You wake at seven. You eat at noon. You sleep at eleven. Tomas learns to read from seed packets. He grows like a weed.")],
[n(T, "Every winter, a sack of flour appears at the gate. Never a footprint you can follow. Never a note. Agnes says it's the Lanterns, feeling guilty. Mila thinks it's someone from town. You don't know what to think.")],
[n(T, "And every night, at twelve minutes past nine, the tower blinks. You never answer it again.")],
[n(S, "In year five, the cough starts. Agnes gets thinner every week. She still wakes at seven. She still checks the mushrooms. Mila listens to her chest every night, and says nothing."), n(DK, "That's how you know.")],
# ---------- 18:30 12. ПОСЛЕДНИЙ ДЕНЬ АГНЕС ----------
[n(S, "By the spring that isn't a spring, Agnes can't climb the stairs anymore. You carry her bed into the greenhouse, under the four lamps, so she can see something green.")],
[n(T, "On the last day of her life, she calls you over. Her hand is cold and light, like paper. And she finally answers the question you've asked a hundred times.")],
[(AG, "Erik, my husband. On Svalbard, in the polar night, he saw a light on the ice. He thought it was someone in trouble. He went to help."), n(WH, "He never came back.")],
[(AG, "A light in the dark is never free. Someone always pays for it. Promise me. Keep the boy alive.")],
[n(DK, "She dies before the morning. You bury her in the snow by greenhouse one, wrapped in the blackout curtain she made on day thirty. Tomas makes a cross out of two broken lamp poles.")],
[n(S, "In her notebook, there are five years of numbers. Kilos of potatoes. Hours of wind. Mushrooms. And on the very last page, in shaky letters: The tower. Go and see. When the sky changes.")],
[n(DK, "In year six, Mila packs a sled. Her sister lives three hundred kilometres south. She has to know. She kisses Tomas on the forehead, and makes you promise to keep him safe. Then she walks into the dark, with a red headlamp, and gets smaller, and smaller, and is gone."), n(S, "Two people now. A man, a boy, and a garden in a box.")],
# ---------- 20:00 13. НЕБО МЕНЯЕТСЯ ----------
[n(T, "Year seven. At noon, something is different. The sky isn't black. It's brown. Dark brown, like old coffee. And low in the south, there's a thin, dirty red line.")],
[n(EX, "The ash is finally thinning. After Tambora, the sky cleared in a year or two. This one took seven. But it's coming back.")],
[n(S, "So you and Tomas pack the sled. Rope. A red headlamp. Agnes's notebook. And you walk up Pike Hill, through snow up to your knees, towards the tower that's been calling for help for seven years.")],
[n(T, "Near the top, you see footprints. Fresh ones. Someone was here today.")],
[n(S, "At the base of the tower, there's a metal box. Inside, a car battery. A timer. A cable going up to a lamp on the top. And a logbook, wrapped in plastic.")],
[n(DK, "Every page is a list of places. Farms. Houses. Barns. Hansen farm, answered, night eighty. Brook farm, answered, night two hundred and four. And then: Hollow Creek Nursery. Answered, night six hundred and two.")],
[n(T, "So it was a trap. Agnes was right. Anyone who answered, had power. Anyone who had power, got a visit from the Lanterns. You were next.")],
[n(S, "But under your name, there's one more line, in different handwriting. Lights went out. A child lives here. Leave flour every winter. And under that, a newer line, in handwriting you know very well. Tomas. My Tomas.")],
# ---------- 21:45 14. ПЕРЕВОРОТ ----------
[n(EX, "A voice behind you says your name. And Tomas runs. He runs so fast he falls in the snow, and gets up, and runs again. Because standing by the tower, with a red headlamp and a sack of flour on her back, is Mila.")],
[(MILA, "I never made it south. The Lanterns found me in the snow on the second night, half frozen. They took me to the mine. I spent the whole winter in their hospital. As soon as I could walk, I came looking for you.")],
[n(S, "The old copper mine, twenty kilometres north. Warm, deep underground, with its own little power station. Three hundred people live there. With light. With a school. With a doctor.")],
[n(T, "Cole was never collecting lamps for himself. He was taking every light in the valley to one place, so nobody would freeze alone in the dark. The ones who said no, he left alone. The ones who hid, he never found.")],
[n(DK, "And the flour at your gate? Cole's people. Every single winter. That night, Cole saw a child's footprints by your door, and he never forgot them. Because Agnes's rule kept you hidden, and safe. And alone. For five long years. Twenty kilometres from a school, a doctor, and three hundred people.")],
[n(S, "So was rule three a mistake? Agnes lost her husband to a light in the dark. And that light, the one you answered, almost took everything from you. And it was also the only thing that ever brought help.")],
# ---------- 22:45 15. ФИНАЛ ----------
[n(S, "Year ten. You live in the mine now, with Tomas, and Mila, and three hundred people who still keep the clock. Wake at seven. Eat at noon. Sleep at eleven. It turns out Agnes's rules were good for everyone.")],
[n(EX, "And one morning in March, everyone climbs out of the mine. Because the forecast says today, for the first time in ten years, the sun is going to rise.")],
[n(T, "The sky turns grey. Then pink. Then a single line of gold cuts across the snow and hits the steps of the mine office. Three hundred people scream and cheer, and some of them just sit down in the snow and cry.")],
[n(S, "You put Agnes's notebook on the steps, right in the sunlight. Just like the hospital steps on Svalbard. She would have liked that.")],
[n(EX, "So, what do you think? Was Agnes right to hide the light? Or did her rule steal five years from all of you?"), n(WH, "Tell me in the comments. I'll be reading. Somewhere with the lights on.")],
]

paras, segs = [], []
for i, p in enumerate(P):
    paras.append(" ".join(t for _, t in p))
    for spk, t in p: segs.append({"p": i, "spk": spk, "text": t})
json.dump(paras, open("paras.json", "w"), ensure_ascii=False, indent=0)
json.dump(segs, open("segs.json", "w"), ensure_ascii=False, indent=0)
with open("script.md", "w") as f:
    f.write("# What If the Sun Never Rose for 10 Years? — script\n\n")
    for i, p in enumerate(P): f.write(f"**{i}.** " + " ".join(f"[{s}] {t}" for s, t in p) + "\n\n")
nw = sum(len(x.split()) for x in paras)
print(len(paras), "paragraphs,", nw, "words, ~%.1f min at 158 wpm" % (nw / 158))
