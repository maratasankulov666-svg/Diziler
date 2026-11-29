# Эпизод 3 «Every Man on Earth Disappeared. Except You.» — текст озвучки (сюжет: ../ep02_lastman/PLOT.md, v2, одобрен).
# Абзац — список кусков (говорящий, текст). Рассказчик: "narr:<настроение>" — настроение выбирает эталон голоса
# (story — живой рассказ, tense — напряжение, whisper — почти шёпот, excited — удивление/азарт, dark — мрачный поворот).
# python script.py -> paras.json (полный текст абзаца) + segs.json (куски по голосам) + script.md
# Факты с источниками: facts.md. Числа — словами (TTS плохо читает цифры).
import json, re
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
LENA, SCI, VIC, RADIO, CASH, OFF = "lena", "scientist", "victor_radio", "radio", "cashier", "official"
P = [
# ---------- 0:00 КРЮЧОК ----------
[n(T, "At twelve minutes past three in the afternoon, every man on Earth disappears. About four billion people. Gone, mid-step. Mid-sentence. Mid-heartbeat."), n(WH, "Except you.")],
[n(EX, "Within a week, you'll get eleven million marriage proposals. Within a month, three governments will try to own you. And a stranger will text you four words. I know what you are.")],
[n(DK, "And on day three hundred, the woman you love will sell you out."), n(WH, "And it will save your life.")],
[n(S, "It starts on a Sunday. And it starts three hundred metres underground.")],
# ---------- 0:35 1. ПЕЩЕРА ----------
[n(S, "You're a caver. Weekends, you crawl into the dark places of the planet, because up there, nothing ever surprises you anymore. This Sunday, you're alone, deep in a cave system you know by heart. Headlamp on. Rope coiled. Phone with zero signal, like always.")],
[n(T, "At twelve minutes past three, the cave shakes. Not much. A shiver, like something huge just breathed out. Then the ceiling of the passage behind you comes down. Rock, dust, and then a silence so heavy you can hear your own pulse.")],
[n(S, "Your watch stopped at three twelve. You don't notice that yet. You're busy doing the math. One litre of water. Two energy bars. One headlamp, and a mountain of rock between you and the sun.")],
[n(T, "On high, a headlamp lasts about two hours. On low, it can last days. So you switch to low, and you crawl. And you count. Eight bites from each bar. Sixteen sips of water a day. You say the numbers out loud, because even your own voice keeps the dark away.")], # NEW
[n(S, "At every junction, you scratch an arrow into the rock with your car key. Arrow means: I came from here. For every sleep, you scratch a line. One line. Two lines. If they ever find you, they'll read your days like a calendar.")], # NEW
[n(S, "Day one. You find a second passage, so narrow you have to breathe out to fit. Day two, the water is gone, so you lick it off the cave walls. Day three, the batteries start to die, and the light turns from white, to yellow, to orange.")],
[n(T, "The dying lamp is the cruel part. It flickers. You tap it, like that ever helped. You swap the batteries, then swap them back, because maybe the dead ones have one more minute in them. Then the orange circle shrinks, and the dark leans in.")], # NEW
[n(EX, "And then, on the third night, you feel it. Wind. Cold wind on your face. You follow it, and you push your head out into the open air, under real stars.")],
[n(S, "You stumble down to the car park, laughing like an idiot, crying a little too. Stars everywhere. And no hum from the highway. You don't think about that yet. There's one other car there. Engine running. Driver's door wide open.")],
[n(DK, "On the driver's seat, there's a jacket. A shirt. Jeans. Boots, still on the pedals. A wedding ring on the floor mat. Everything a man was wearing. But no man.")],
# ---------- 3:00 2. МИР БЕЗ МУЖЧИН ----------
[n(S, "You drive towards town. And the road tells you the story before anyone else does. Cars in the ditch. Cars against trees. Trucks stopped across both lanes, their hazard lights blinking, three days later, still blinking.")],
[n(T, "Then you see the field. A passenger jet, broken in two, lying in the corn. Fire trucks around it, long cold. And every single person working there, in the boots and the helmets, is a woman.")],
[n(S, "You turn the dial, and it hisses between stations. A woman reads the news. Then another woman. Then a third. On every frequency, only women's voices, steady and careful.")],
[(RADIO, "It is now confirmed. At three twelve on Sunday, every male human being disappeared. Men and boys. Every age. Every country. Scientists have no explanation. Please stay home and stay calm.")],
[n(S, "Here's what the radio doesn't say. Think about who was driving that Sunday. In America, about nine in ten truck drivers are men. Ninety-seven in a hundred electricians. Ninety-five in a hundred construction workers. Most pilots. Almost every miner.")],
[n(T, "So at three twelve, thousands of trucks lose their drivers at full speed. Planes lose their captains. Power stations lose half their crews. For one day, the world stumbles.")],
[n(EX, "But it doesn't fall. Nearly half the workforce was already women. Nurses keep the hospitals open. Engineers climb into the control rooms. Pilots who were never allowed to fly as captains, are captains now. The world doesn't end. It changes. Fast.")],
[n(DK, "You reach the town at dawn. A playground at the edge of it, one swing still moving in the wind. A red ball in the sandbox. A school bus at the corner, doors open, small piles of clothes on half the seats. It's the quietest street you've ever seen.")], # NEW
[n(EX, "Then, a hiss. A power line lies across the road, spitting sparks. Two women in borrowed boots, two sizes too big, read the manual out loud, step by step. One climbs. One holds the ladder. Forty minutes later, every light on the street comes on, and they cheer.")], # NEW
[n(T, "On the hill, a Ferris wheel has stopped against the sky. One gondola hangs at the very top, rocking. A girl inside waves both arms. Below her, a crew of women in orange vests rolls out a ladder truck. You hold your breath until she's down.")], # NEW
[n(S, "At the police station, a scanner crackles on the desk. The dispatcher has been awake for sixty hours."), (RADIO, "Nine one one, what's your emergency? Stay with me. Breathe in. Help is on the way."), n(T, "She never stops. Because on the other end of every call, someone is holding on to that voice.")], # NEW
[n(T, "Your stomach growls. Nobody has noticed you yet. And that's about to change, because the next place you stop for gas is going to change your whole life.")], # NEW
# ---------- 5:00 3. ВИДЕО ----------
[n(S, "You stop at a gas station, because your tank is empty and so is your stomach. The bell over the door rings. The cashier is maybe nineteen. She looks up. She looks at your face. Your three-day stubble. And she drops the coffee pot.")],
[(CASH, "Oh my God. Oh my God. You're a guy. You're an actual guy."), n(S, "She doesn't call the police. She does something much worse. She takes out her phone.")],
[n(EX, "Forty seconds of video. You, confused, holding a sandwich. By midnight, it has forty million views. By morning, it's on every news channel on the planet. The last man on Earth, buying a sandwich.")],
[n(S, "Outside, your phone finally finds a signal, and goes crazy. Three hundred missed calls. Your mother's voicemail: Please call me. Please. Please. You call, and she screams, and then she cries for a full minute. You cry too, right there next to the pump.")], # NEW
[n(T, "You sleep in a roadside motel, in a bed that smells like cheap soap. At six a.m., something wakes you. Voices. Lots of voices. You pull back the curtain.")],
[n(EX, "There are two hundred women in the parking lot. Some are crying. Some are holding signs. Marry me. Pick me. Some are just filming. And then you see one woman, standing perfectly still at the back.")],
[n(S, "A news van raises its mast. A girl sells coffee from a cooler. Someone has painted your face on a bedsheet, hanging off a station wagon. Nobody shoves. Nobody shouts. They just stare up at your window, like you're a comet.")], # NEW
[n(DK, "She's holding a photo of you. A photo from inside the cave. A photo that only exists on your phone. And you never showed it to anyone.")],
# ---------- 7:00 4. САМЫЙ ЖЕЛАННЫЙ ----------
[n(S, "By the time you look again, she's gone. The police arrive. Not to arrest you. To escort you. Three cars in front, three behind, all the way to a hotel in the city. Your new home.")],
[n(S, "Your suite is on the twentieth floor. A bed the size of a boat. A window the size of a wall. A bowl of fruit, and a note from the mayor. You stand under the hot shower for forty minutes, and you think about nothing at all.")], # NEW
[n(EX, "And for a while, it feels like a fairy tale. Your face is on magazine covers. Movie stars send you letters. A queen sends you a gift. Someone delivers a cake shaped like your head. Every day, the mail bags pile up in the lobby.")],
[n(S, "The fan art starts arriving. You as a knight on a white horse. You as a saint, with a golden halo. Someone knits you forty sweaters in forty sizes, because nobody knows your size. A little girl sends a drawing of you and your dog."), n(WH, "You've never had a dog.")], # NEW
[n(S, "Eleven million marriage proposals in the first week. Women climb the fire escape to knock on your window. Two of them fight in the corridor over who saw you first. The hotel puts guards on every floor.")],
[n(T, "At night, something buzzes outside your window. A small black drone, hovering, its red light blinking. It stays for an hour. Then it tilts, almost like it's waving, and slides away."), n(DK, "Security finds it later, in the park. Inside, a memory card full of photos of your window.")], # NEW
[n(EX, "But that's not the strangest thing that happened that week. The strangest thing is midnight. The whole city goes quiet. No bars, no football, no men laughing in the street. And you hear it, like the hole where a tooth used to be.")], # NEW
[n(DK, "But slowly, you notice how they look at you. Not like a person. Like the last ticket out. Everyone wants a piece of you."), n(WH, "And some of them mean it literally.")],
# ---------- 9:00 5. ПРОГРАММА ----------
[n(T, "On day ten, the scientists say it out loud. With no men, no new babies will ever be born the natural way. Humanity has a clock now. And it's ticking.")],
[n(S, "But here's something most people don't know. There are sperm banks all over the world, with frozen samples stored at minus one hundred and ninety-six degrees. And frozen sperm can last for decades. In twenty twenty-two, a baby boy was born from sperm frozen twenty-six years earlier.")],
[n(S, "So humanity isn't finished. It just has a library now, instead of a future. A library that will never get a new book. Except, maybe, from you.")],
[n(T, "On day fourteen, a woman in a grey suit comes to your hotel room. Government. She puts a folder on the table. On the cover, one word. Program.")],
[n(T, "The meeting room has no windows. A long table. A glass of water with a lemon slice. Six women in dark suits who smile a little too much. One empty chair. Yours. You sit, and a vacuum cleaner starts somewhere outside, loud as a siren.")], # NEW
[(OFF, "You'll be protected. Fed. Housed. Everything you need. In return, you belong to the country now. Your health. Your future. Your children. Sign here.")],
[n(DK, "Your body doesn't belong to you anymore. That's what the folder says, in a hundred polite pages."), n(EX, "So what would you do? Would you say yes to the Program? Tell me in the comments.")],
# ---------- 11:00 6. ПОБЕГ И ЛЕНА ----------
[n(S, "You don't sign. You don't refuse either. You ask for time. And that night, there's a knock at your door. Not a guard. A journalist, with a press badge and a laundry cart.")],
[(LENA, "I'm Lena. I don't want a selfie, I don't want a baby, and I don't want to marry you. I want the story. And I'm guessing you want out."), n(S, "She is the first person in two weeks who doesn't want anything from you. Or so you think.")],
[n(T, "You leave the hotel in the laundry cart, under a pile of wet towels that smell like bleach. Down the service lift. Past two guards eating noodles, who never look up. Into the back of her old pickup truck. Gone.")],
[n(EX, "Her pickup smells like coffee and old dog. A cassette is stuck in the player, and it plays one song, over and over. By midnight, you know every word. By sunrise, you're singing it, badly, and Lena is laughing so hard she has to pull over.")], # NEW
[n(S, "You drive for nine days. Back roads only. Empty motels. Lena buys you a hoodie two sizes too big. At night, you talk until the sky gets light. And somewhere in those nine days, you stop being strangers.")],
[n(S, "Lena has exactly one joke, and she tells it every single day."), (LENA, "Don't worry. Worst case, we'll live on potatoes."), n(S, "Every time, you groan. Every time, she grins. By day nine, you're saying the punchline first, and she pretends to be offended.")], # NEW
[n(S, "On day four, she cuts your hair in a motel bathroom, with kitchen scissors. Your curls fall into the sink."), (LENA, "Hold still. Worst haircut of your life, coming right up."), n(EX, "She isn't lying. It's crooked on one side. You look like a stranger. Perfect.")], # NEW
[n(T, "On the tenth night, something buzzes against your ribs. A phone. Not your phone. A cheap black phone you've never seen before, and it wasn't there at dinner.")],
[n(DK, "One message. No name. No number. Lena sleeps beside you, and the screen lights her face blue."), n(WH, "I know what you are.")],
# ---------- 13:00 7. ОХОТА ----------
[n(S, "From that night on, three forces are hunting you. The government wants its Program back. A pharmaceutical company has put a price on your DNA. And a new church, the Children of the Last Son, says you're chosen. And that you belong to them.")],
[n(EX, "The reward for finding you starts at one million dollars. Then five. Then twenty. On billboards. In supermarkets. On the back of cereal boxes. Every woman you pass could pay off her house with one phone call.")],
[n(EX, "On the highway, there's a billboard. Your face, forty feet wide. Your old school photo, with the braces. Underneath, in giant letters: Have you seen this man? Lena honks and cheers. You slide down in the seat until your knees hit the dashboard.")], # NEW
[n(T, "Again and again, you're almost caught. First, a roadblock. Lena talks your way through, smiling, offering coffee to the officers, while you hide under a blanket with your heart slamming.")],
[n(T, "Second, a diner. The waitress keeps refilling your cup, and staring at your hands. Your hands, from the video. She reaches for her phone. Lena drops a fifty on the table, takes your sleeve, and you walk out slowly, like people with nothing to hide.")], # NEW
[n(T, "Third, a gas station, and it's the worst. You wait in the truck with your hood up. The cashier steps outside, stares through the glass, and lifts her phone."), (CASH, "Hey. That guy looks exactly like..."), (LENA, "Everybody says that. He hates it. Terrible haircut, right?"), n(S, "She laughs. You laugh. You drive away, slowly, and you don't breathe for a mile.")], # NEW
[n(S, "And every few days, the black phone buzzes. Turn left at the next junction. Don't sleep in Clarksville tonight. Your coffee is getting cold. Whoever it is, they're watching. And they're always right.")],
[n(EX, "Now's a good time to subscribe, because the story is about to turn. Lena just got a message too. And she reads it with her thumb over the screen, so you can't see.")],
# ---------- 15:00 8. СОМНЕНИЕ ----------
[n(T, "You see it on her screen while she's asleep. A message, from the same unknown number. Is he still with you? And under it, her answer. Yes. Same plan.")],
[n(S, "In the morning, you go through her bag. You find a second phone. Two passports with two different names. And a printed map of your route, with dates, made before you ever met her.")],
[(LENA, "I can explain. Not now. Please. I need you to trust me for a little longer."), n(DK, "That's exactly what someone who's selling you would say.")],
[n(S, "You almost leave. You walk three kilometres down the highway in the rain. Then you look back. She's standing next to the truck. Not calling anyone. Just waiting. You walk back. You don't know why.")],
[n(S, "Months three to nine, you hide on an abandoned farm. You fix the roof, one tile at a time. You learn to milk a goat, who hates you. It almost looks like a normal life.")],
[n(S, "Autumn comes with orange leaves and the smell of smoke. You stack wood until your palms blister. Lena cans apples in jars with crooked labels. On the barn door, you scratch a line for every day, like in the cave. Old habit. Old comfort.")], # NEW
[n(T, "Winter. The pump freezes. The water bucket grows ice as thick as a plate. You sleep in the kitchen, beside the stove, and the goat wears a sweater, because Lena insists. The snow is so deep no car can reach you. You feel safe. You shouldn't.")], # NEW
[n(EX, "Spring. Mud everywhere. Lena plants potatoes, and gets them all wrong. Upside down, too deep, in the shade. Worst case, she says, we'll live on potatoes. You both laugh. Then you both stop, because it might actually come true.")], # NEW
[n(T, "But the messages keep coming, and they know more every time. What you ate. When you sleep. The name of the goat. Someone is getting closer. And you still don't know if that someone is the woman sleeping next to you.")],
# ---------- 19:00 9. ПРАВДА О БАНКАХ ----------
[n(S, "She's an older woman, a scientist, with very tired eyes. She works in one of the biggest labs in the country. She washes her hands twice, takes a tiny sample of your blood, labels it in neat handwriting, and sits down at the kitchen table.")],
[(SCI, "Let me be honest. They don't need you for babies. The banks hold enough frozen samples for a very long time. That was never the point.")],
[(SCI, "What they need is to know why you're still here. Something happened at three twelve, and it didn't happen to you. Whoever understands that, understands everything.")],
[n(DK, "So if the world doesn't actually need you to save humanity, then the people hunting you aren't trying to save anything."), n(WH, "Then why do they want you so badly?")],
[n(S, "She looks at your blood under a small microscope for a very long time. Then she asks one strange question. Where were you, exactly, at three twelve?"), n(T, "Three hundred metres underground, you say. She goes pale.")],
# ---------- 21:00 10. ДЕНЬ 300 ----------
[n(S, "Morning on the farm. You add another line to the barn door, with the same old car key from the cave. The three hundredth. Your breath hangs in the cold air. Somewhere a crow laughs. It's an ordinary morning, and you almost trust it.")], # NEW
[n(T, "Later that morning, you're splitting wood behind the barn when you see Lena on the porch, phone to her ear. The wind carries her voice. She's talking fast, and she's crying.")],
[n(DK, "Then she looks right at you. Across the whole yard, her eyes find yours. And you hear her say it. He's at the farm. Come now.")],
[n(T, "Ten minutes later, a white van pulls into the yard. Lab coats. No weapons. They're gentle, and they're very, very quick. Within one minute, you're in the back of the van and the doors slam.")],
[n(EX, "Then, dust on the road. Black cars. Six of them. Driving straight at the farm, much too fast. They arrive ninety seconds after you leave.")],
[n(S, "Later, the scientist tells you what they found. The black cars were full of hired hunters. They had a photo of the farm, taken from above, with today's date."), n(WH, "Lena knew they were coming. So she gave you away. To the only people who would hide you.")],
[n(S, "You think about the way she cried. The way she looked right at you, and said those words. She didn't sound like a traitor. She sounded like someone jumping off a cliff, hoping you'd catch her."), n(DK, "She sold you out. And it saved your life.")],
# ---------- 23:00 11. ПЕРЕВОРОТ 1 ----------
[n(S, "In the lab, the scientist finally shows you what your blood told her. Whatever took the men at three twelve came from above. It spread through the air, through walls, through water. But not through everything.")],
[n(EX, "Three hundred metres of solid rock. That's what stopped it. That's why you're alive. Not because you're special. Because you were in exactly the right hole at exactly the right moment.")],
[n(T, "And that means something terrifying. The Earth itself stopped it. So think about where else on this planet there is a thick, dark shield."), n(WH, "If rock could stop it, then so could deep water.")],
[n(S, "Somewhere, deep under the ocean, at three twelve on that Sunday, there might have been other men. In steel tubes. Waiting in the dark, and counting the hours.")],
# ---------- 24:00 12. ПЕРЕВОРОТ 2: ВИКТОР ----------
[n(T, "That night, the black phone buzzes one last time. A voice message. An older man. Calm. Cold. Every word placed like a chess piece.")],
[(VIC, "My name is Victor. I'm the captain of a submarine. We surfaced in the second month, all forty-one of us, and we saw what the world had become. And I thought, why share it?")],
[n(DK, "Victor hid his crew on a remote island. He watched the news, and he watched you become a legend. The last man. The man everyone wants. The man with all the power. And he wanted it for himself.")],
[n(S, "On his island, there's a smokehouse for fish. A flag sewn from a bedsheet. A radio, tuned to every news channel on Earth. Every night, Victor listens to your name, and every night, he makes another plan.")], # NEW
[n(T, "It was Victor who sent the messages. It was Victor who paid the hunters. It was Victor who got to Lena, months before you met her, and paid her to bring you in. She took his money. And then she fell in love with the target.")],
[n(T, "The last thing on the recording is a click, and a long, slow breath."), (VIC, "Nothing personal. There can only be one."), n(DK, "Then the message ends, and the lab is so quiet you can hear the lights hum.")],
# ---------- 25:30 13. ФИНАЛ ----------
[n(S, "The lab door opens. Lena walks in, with a bruise on her cheek and a sim card in her hand. Victor's sim card. With the coordinates of every message he ever sent.")],
[(LENA, "I lied to you for a year. This is the only thing I have that isn't a lie. Now you know where he is.")],
[n(S, "Forty-one men on an island. Proof that you're not the only one. Proof that could change everything. Or start a war over who owns them.")],
[n(DK, "If you tell the world, you're not special anymore. Maybe, finally, you're free. But forty-one more men become the most hunted people on Earth.")],
[n(EX, "So what would you do? Would you expose Victor, or let the world keep believing you're the only one?"), n(WH, "Tell me in the comments. I'll be reading.")],
]

def norm(seg):
    if isinstance(seg, tuple) and seg[0].startswith("narr"): return seg
    return seg
paras, segs = [], []
for i, p in enumerate(P):
    if isinstance(p, str): p = [n(S, p)]
    paras.append(" ".join(t for _, t in p))
    for spk, t in p: segs.append({"p": i, "spk": spk, "text": t})
json.dump(paras, open("paras.json", "w"), ensure_ascii=False, indent=0)
json.dump(segs, open("segs.json", "w"), ensure_ascii=False, indent=0)
with open("script.md", "w") as f:
    f.write("# Every Man on Earth Disappeared. Except You. — script\n\n")
    for i, p in enumerate(P): f.write(f"**{i}.** " + " ".join(f"[{s}] {t}" for s, t in p) + "\n\n")
nw = sum(len(x.split()) for x in paras)
print(len(paras), "paragraphs,", nw, "words, ~%.1f min at 158 wpm" % (nw / 158))
