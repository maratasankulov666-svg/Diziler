# Эпизод 5 «What If the Ocean Drained Away? (1 Year)» — текст озвучки (сюжет: PLOT.md).
# Абзац — список кусков (говорящий, текст). Рассказчик "narr:<настроение>": story, tense, whisper, excited, dark.
# python script.py -> paras.json + segs.json + script.md. Числа — словами.
# УДЕРЖАНИЕ (уроки ep04): событие в 1-й фразе, обещанная сцена из будущего в первые 30 с,
# справка не длиннее 1–2 фраз, просьба о комментарии ТОЛЬКО в финале, люди и правила > наука.
import json
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
TOM, TOMR, INES, BRAN, RADIO = "tom", "tom_radio", "ines", "brannock", "radio"
P = [
# ---------- 0:00 КРЮЧОК ----------
[n(T, "Day one. You wake up, and the sea is gone. Not out with the tide. Gone. Every boat in the harbour is lying on its side in the mud.")],          # 0
[n(EX, "You think the ocean is leaving. You're wrong. Everything is leaving with it. The fish. The rain. Even the air.")],                              # 1
[n(T, "It drops ten metres a day. Every single day. For a whole year.")],                                                                               # 2
[n(DK, "Last night, your father went out fishing. His last words on the radio were simple."), (TOMR, "Don't follow the water down.")],                 # 3
[n(T, "On day three hundred, you'll break that promise. You'll climb three kilometres down, to the floor of the Atlantic, in the dark."), n(WH, "Because someone down there is signalling. In a code only your father knew.")],  # 4
# ---------- 0:35 1. ПОСЛЕДНИЙ УЖИН ----------
[n(S, "The night before, you're on the fuel dock of a tiny harbour, on a volcanic island in the middle of the Atlantic. Fourteen hundred kilometres from anywhere. Three thousand people, one road, one airstrip, and a lot of goats.")],  # 5
[n(S, "Your father, Tomas, is untying his boat, the Maria. Thirty years a fisherman. Tonight he's going out alone. You've got the late shift on the pumps.")],  # 6
[n(S, "Out on the dark water, his lamp blinks. Three short. A pause. Two long. It's his code. It has meant the same thing since you were six years old."), n(WH, "Dinner at eight.")],  # 7
[n(S, "You flash back with your phone torch, and laugh. He's been sending the same joke for eighteen years."), n(T, "You'll wait a very long time for the next one.")],  # 8
[n(S, "Up on the hill, Ines is still awake at the weather station. She looks after the tide gauge, a machine that draws the sea level as a line on a screen."), n(T, "At ten past two in the morning, the tide is supposed to turn. The line is supposed to stop falling, and start rising."), n(DK, "It doesn't. It just keeps falling.")],  # 9
[n(T, "At a quarter past three, your radio crackles. It's your father, and he's breathing hard."), (TOMR, "The water's falling under me. Fast. Listen to me. Don't follow the water down."), n(DK, "Then, nothing but static.")],  # 10
[n(DK, "You run down the pier with a torch. The water is already far below the end of it. And it's still going.")],                                    # 11
# ---------- 2:00 2. ДНИ 1–4 ----------
[n(S, "By morning, the harbour is a bowl of mud. Fishing boats lie on their sides like tired dogs. Crabs scuttle between the hulls. Fish flap in shrinking puddles, and every seagull on the island has come for breakfast.")],  # 12
[n(S, "You take a can of white paint from the fuel dock. On the harbour wall, where the water is right now, you paint a line, and a number next to it."), n(T, "One. You'll paint a new line every evening. And every evening, it'll be ten metres lower.")],  # 13
[n(S, "The internet still works. The cables lie on the sea floor, and they don't care if there's water above them. And the news is the same from everywhere."), (RADIO, "Satellites confirm the global sea level is falling by ten metres a day. Every ocean. Every coast. At the same time.")],  # 14
[n(S, "Where is it going? Down, into cracks that opened in the ocean floor overnight."), (INES, "Five hundred kilometres down, the planet has rock that holds water like a sponge. Somebody just squeezed it the wrong way."), n(S, "The ocean draining away, that part is the what if. Everything else, we tried to keep real.")],  # 15
[n(T, "Every port on Earth is drying out. Ships sit on the bottom of their harbours. Almost everything the world trades travels by sea."), n(DK, "Within a week, it all stops. No ship is coming for you. Not this month. Not ever.")],  # 16
[n(DK, "On day four, the smell arrives. Everything that lived on the sea floor is rotting in the sun. It smells like a billion rotten eggs.")],          # 17
[(INES, "That's hydrogen sulphide. If the smell suddenly stops, don't relax. Run. In high doses, it kills your sense of smell first."), n(T, "Ines's rule of the nose. Remember it. One day, it'll save eleven lives.")],  # 18
[n(T, "That afternoon, you walk out onto the mud to look for your father. Three steps in, the shiny grey mud swallows you to the waist. It's like wet cement, and it's pulling you down.")],  # 19
[n(S, "Ines throws you a mooring rope, and it takes four people to drag you out. You lose a boot. You keep your life."), n(T, "Your own rule, from that day on. Walk only on rock and ridges of sand. Never on shiny mud.")],  # 20
# ---------- 4:30 3. ДЕНЬ 6: ПОСЛЕДНИЙ САМОЛЁТ ----------
[n(S, "On day six, there's one plane left on the island. The fuel came by tanker, and there will be no more tankers. One flight. A hundred and eighty seats. Three thousand people.")],  # 21
[n(T, "There's a lottery. Children, the sick, and the old go first. Then your name comes out. You're to fly with the neighbours' kids, and look after them.")],  # 22
[(INES, "Someone has to stay and measure this. Go. That's an order."), n(S, "She says it like a joke. It isn't one.")],                                 # 23
[n(T, "The crowd at the gate is quiet. Nobody pushes. At the steps, a young mother with a baby is crying. Her number never came out.")],               # 24
[n(DK, "You look at the plane. Then down at the empty sea, where your father is, somewhere. And you put your boarding pass in her hand.")],          # 25
[n(S, "The engines roar. The plane lifts over the dry harbour, over the mud, and it's gone. Silence."), n(T, "It's the stupidest thing you've ever done. It'll take you three hundred days to understand it was also the right one.")],  # 26
# ---------- 5:50 4. ДЕНЬ 9: ЛОДКА ОТЦА ----------
[n(T, "Day nine. Minus ninety metres. From the southern cliffs, through binoculars, you see a hull you'd know anywhere. Blue, with a red stripe. The Maria. On her side, on a ledge of rock.")],  # 27
[n(S, "You climb down on rock only. Your rule. It takes three hours. The boat is empty. No dinghy. No nets. No water cans. No knife.")],              # 28
[n(S, "Only his logbook, wrapped in plastic. The last line, in his handwriting."), (TOM, "Fell thirty metres by midnight. Fish everywhere. Going for the sweet water.")],  # 29
[n(T, "And in the mud below the boat, a long groove. The track of a dinghy, dragged downhill. Towards the water."), n(DK, "He told you not to follow the water down. And then he did exactly that?")],  # 30
[n(S, "Sweet water. It's an old fishermen's story, about places where fresh water bubbles up through the sea. You think it's the scribble of an exhausted man."), n(T, "You're wrong about that too.")],  # 31
# ---------- 7:00 5. ДНИ 12–13: ОПОЛЗЕНЬ И ПРАВИЛО 1 ----------
[n(T, "On day twelve, five fishermen decide to go down for the fish. The sea is a hundred and twenty metres below the harbour now, and the puddles down there are full.")],  # 32
[n(DK, "But a slope that has just lost its water is heavy, soaked, and nothing is holding it up any more. Engineers see it when a reservoir is drained too fast. The banks just let go.")],  # 33
[n(T, "At dusk, the whole hillside below them slides. Not a few rocks. The entire slope, like a blanket pulled off a bed."), n(DK, "Three men come back. Two don't. You hear the slope rumbling in the dark for an hour.")],  # 34
[n(S, "Next morning, the harbour master, Brannock, climbs onto a fish crate in front of the whole island."), (BRAN, "From today, rule one. No one goes below the line. No one.")],  # 35
[n(T, "The line he points at is yours. The white line of day thirteen. And the whole island agrees with him. He's right."), n(DK, "For now.")],       # 36
[n(S, "The island decides your father is dead. You don't argue. You just paint line fourteen.")],                                                     # 37
# ---------- 8:20 6. ДНИ 14–40: ВОДА ----------
[n(S, "Now, do the maths. Three thousand people. Three litres of water each, every day. That's nine tonnes of water a day. And the desalination plant is useless. There's no sea left to take the salt out of.")],  # 38
[n(T, "The rain tanks on the roofs will last seventy days. The food in the port warehouse, three weeks. After that, it's potatoes, goats, and chickens.")],  # 39
[n(EX, "Day forty. Ines is walking along the line, and she stops. Just below it, on the old sea bed, there's a dark wet patch. Everything around it is dry and cracked. This patch never dries.")],  # 40
[n(S, "She digs with her hands. Water seeps into the hole. She tastes it."), (INES, "It's fresh. It's sweet water.")],                                 # 41
[n(S, "It's real. Under the edges of the sea floor, fresh water hides in the rock. For centuries, divers in Bahrain filled leather bags from fresh springs on the bottom of the sea."), n(EX, "Your father wasn't raving. He knew exactly what he was looking for.")],  # 42
[n(T, "Brannock puts two guards on the spring and gives every family a water card. It saves the island."), n(DK, "And it gives the council something more dangerous than water. Power.")],  # 43
# ---------- 9:50 7. ДНИ 60–120: МИР МЕНЯЕТСЯ ----------
[n(S, "Day sixty. Minus six hundred metres. The island isn't an island any more. It's a mountain, standing in a valley of dried mud.")],              # 44
[n(T, "You boil potatoes. The water bubbles away for half an hour, and the potatoes are still hard.")],                                              # 45
[(INES, "It's the air. It's flowing down into the empty ocean, like water down a drain. Less air above us means lower pressure. And water boils cooler."), n(S, "By winter, your harbour will feel like a mountain top, three kilometres high. Water will boil at ninety degrees.")],  # 46
[n(T, "Ines starts a new number on the board outside the station. Air. One hundred percent. Then ninety-four. Then eighty-eight.")],                  # 47
[n(DK, "And the rain is leaving too. Most of the rain on Earth starts as water rising off the ocean. Now the ocean is sixty kilometres away, and a kilometre below you."), n(EX, "One night, you watch a thunderstorm from above. The clouds drift past beneath your feet, and lightning hits the black valley below.")],  # 48
[n(S, "Around the world, the maps stop making sense. Britain is joined to Europe by dry land again, like ten thousand years ago. You could walk from Alaska to Russia. Giant ships lie on the sea bed in rows, rusting.")],  # 49
[n(T, "Day one hundred and twenty. At the spring, there's a fight. A man is pushed, and hits his head on the rocks."), n(DK, "There isn't enough water for everyone any more.")],  # 50
# ---------- 11:40 8. ДЕНЬ 150: ВЫБОР ----------
[n(DK, "Day one hundred and fifty. The spring is getting weaker. Its water is draining downhill, after the sea. The tanks hold forty days.")],         # 51
[(BRAN, "Four hundred people have to go down to the sea, or we all die up here in the spring. If there are no volunteers, there'll be a lottery."), n(T, "There are no volunteers. Everyone remembers rule one. Everyone remembers the slope.")],  # 52
[n(T, "And you're the only one on the island who knows a secret. Your father went down on purpose. For the sweet water.")],                         # 53
[n(DK, "If you say it out loud, if you say there might be life down there, hundreds will go tomorrow. In summer. In the heat. Across slopes that are still sliding. Half of them won't make it.")],  # 54
[n(S, "You open your mouth. And close it. You say nothing."), n(EX, "Two days later, Ines finds water dripping inside an old lava tube on the north side. Enough to last until winter. The lottery is cancelled.")],  # 55
# ---------- 12:50 9. МАЯК ----------
[n(S, "Time speeds up. Minus fifteen hundred metres. Eighteen hundred. Two thousand one hundred. Every evening, a new line on the harbour wall, a ladder of days climbing up the stone.")],  # 56
[n(S, "The council sends you to the old lighthouse on the southern cape, to strip it. Copper, glass lenses, and three hundred metres of good steel cable. A lighthouse with nothing left to light.")],  # 57
[n(S, "You live there alone, on the southern side of the island, where nobody ever goes. From the gallery, you can see the ledge where the Maria still lies on her side.")],  # 58
[n(DK, "Day two hundred and eleven. Night. You step out onto the gallery for air, and you see it. Far below, in a blackness three kilometres deep, a tiny light.")],  # 59
[n(WH, "It blinks. Three short. A pause. Two long."), n(DK, "Dinner at eight.")],                                                                     # 60
[n(T, "Now's a good time to subscribe. Because tomorrow night, you're going to answer.")],                                                            # 61
# ---------- 14:00 10. РАЗГОВОР СВЕТОМ ----------
[n(T, "You grab the lighthouse lamp and send it back. Three short. Two long. Below, the light freezes. Then it blinks again, fast and wild, over and over, like someone crying.")],  # 62
[n(S, "In the morning, you tie your red scarf to the lighthouse railing. Your mother knitted it. It's the only red thing on the whole grey mountain. Through binoculars, from below, he'll see it.")],  # 63
[n(S, "There's a book of Morse code in the lighthouse. You learn it in a week. And every night, you talk with light. His first words take an hour."), n(T, "Alive. Sea here. Fish. Rain. Do not come. Slope.")],  # 64
[n(EX, "That's why he said don't follow the water down. The bottom isn't the danger. The way down is. The slopes kill you while the sea is leaving.")],  # 65
[n(DK, "Then winter comes. Up here, it's minus fifteen at night. The air is thin and dry. Air, seventy-five percent. No rain for three months. The old people start struggling to breathe. Two thousand eight hundred people. Then two thousand six hundred.")],  # 66
[n(S, "And from below, the light says:"), n(T, "Here, plus eighteen. Rain every week.")],                                                              # 67
[n(T, "You take Brannock to the lighthouse. He looks through the binoculars for a long time."), (BRAN, "Fires of the dead. Scavengers. I buried two men from that slope. The rule stays.")],  # 68
[n(DK, "Day two hundred and ninety-nine. The light below blinks a word you've never seen him send."), n(WH, "Come.")],                                # 69
# ---------- 15:40 11. СПУСК ----------
[n(T, "Day three hundred. Midnight. You break rule one. With you, Ines, and eleven people who believed you. A family with two kids. Two fishermen. An old man who can't breathe up here any more.")],  # 70
[n(T, "First, the cliff. Three hundred metres of lighthouse cable, over the scar of an old landslide. Rocks break off under your boots, and fall for a long time before you hear them land. You carry a little girl on your back. Her name is Lia, and she doesn't make a sound.")],  # 71
[n(S, "Then the ridges. Rock and sand only. Never shiny mud."), n(T, "One of the fishermen cuts a corner across a grey patch, and sinks to his chest. Six of you on the rope. Twenty minutes. He comes out without his boots, swearing like a sailor.")],  # 72
[n(DK, "Day three hundred and one. In a hollow between two ridges, the rotten egg smell is everywhere. Thick. Sickening. And then, all at once, it's gone.")],  # 73
[(INES, "Run! Up the ridge! Now!"), n(T, "Nobody argues. The old man falls. You grab him under the arms and drag him up the slope. A minute later, on the ridge, he's coughing."), n(EX, "Coughing means alive.")],  # 74
[n(S, "That night, you sleep inside a cargo ship, lying on the slope where it sank to the bottom years ago. Rust, shadows, and a tank of old rain water. The kids think it's an adventure.")],  # 75
[n(EX, "And with every hundred metres down, the air gets warmer and thicker. The old man stops gasping. Air, ninety percent. A hundred. A hundred and ten.")],  # 76
[n(EX, "Day three hundred and two. Dawn. Below you, there's the sea. A real sea. Waves. Gulls. Mist rising off the water. And then it starts to rain. The first rain in three months. Thirteen people stand in it with their mouths open.")],  # 77
# ---------- 18:00 12. ОТЕЦ ----------
[n(S, "On the beach, beside a spring of fresh water, there's a camp. Forty people. Fishermen from other islands. Sailors from ships that touched the bottom and never floated again.")],  # 78
[n(DK, "And a thin grey man with a stick, standing at the edge of the water. One leg in a splint. He could never have climbed back up."), n(WH, "Dad.")],  # 79
[(TOM, "You took your time."), n(S, "He's laughing and crying at the same time. And so are you.")],                                                  # 80
[(TOM, "That first night, I saw the beach just walking away. Ten metres a day. That's fifteen minutes on foot. So I walked with it. The fish were packed into what was left of the sea. And clouds still rain over water.")],  # 81
[n(S, "On the rocks behind the camp, there are white lines. One for every day, with a number."), n(EX, "For a whole year, the two of you were painting the same calendar. One at the top of a mountain. One at the bottom.")],  # 82
[n(DK, "But up on the mountain, two thousand six hundred people are freezing. And rule one is still the law.")],                                    # 83
# ---------- 19:20 13. СВЕТ ДЛЯ ВСЕХ ----------
[n(S, "You climb back up with one of the fishermen. Going up is easier when you know the way. On every ridge, you leave a pole with a strip of white cloth.")],  # 84
[n(T, "At the harbour, Brannock looks at you. At the fish in your bag. At the rain water still on your coat. For a long time, he says nothing."), (BRAN, "I was wrong. Rule one is over.")],  # 85
[n(S, "He's not a villain. He was right in summer. He just stayed right for too long.")],                                                           # 86
[n(S, "The island goes down the marked trail, fifty people a day. At night, the lighthouse and the beach camp talk with light. Down below, forty people. Six hundred. Two thousand three hundred.")],  # 87
# ---------- 20:20 14. ДЕНЬ 365 ----------
[n(EX, "Day three hundred and sixty-five. Ines has set up her tide gauge on the new beach. Minus three thousand, six hundred and forty metres. Six hundred and fifty. And then, the line goes flat.")],  # 88
[n(WH, "The sea has stopped.")],                                                                                                                      # 89
[n(S, "Your father paints the last white line on the rock. Above it, he writes one word."), n(T, "Stop.")],                                          # 90
[n(DK, "And then he tells you the end of the sentence. The part the radio ate, that first night."), (TOM, "Don't follow the water down. Walk with it. The coast is wherever the sea is. And fishermen live on the coast.")],  # 91
[n(EX, "For a year, you thought those words were a warning. They were directions. You spent a year saving an island. But home was never the island. Home was the shore. And the shore just moved.")],  # 92
[n(S, "On the fire, the water in the pot boils properly for the first time in months. The potatoes are soft. Your father laughs.")],                 # 93
[n(S, "That evening, he blinks his lamp at the boat you're mending together. Three short. Two long."), n(WH, "Dinner at eight.")],                    # 94
[n(S, "You gave away your seat on the last plane. You waited three hundred days for a light in the dark. Was staying a mistake? Or the only reason you found him? Tell me in the comments.")],  # 95
]
paras = [" ".join(t for _, t in p) for p in P]
segs = {str(i): [list(x) for x in p] for i, p in enumerate(P)}
json.dump(paras, open("paras.json", "w"), indent=0, ensure_ascii=False)
json.dump(segs, open("segs.json", "w"), indent=0, ensure_ascii=False)
spk = {"narr": "", TOM: "TOMAS: ", TOMR: "TOMAS (radio): ", INES: "INES: ", BRAN: "BRANNOCK: ", RADIO: "NEWS: "}
with open("script.md", "w") as f:
    f.write("# What If the Ocean Drained Away? (1 Year) — script\n\n")
    for i, p in enumerate(P):
        f.write(f"**{i}.** " + " ".join((spk.get(s.split(':')[0], '') + t) for s, t in p) + "\n\n")
w = sum(len(p.split()) for p in paras)
print("paras", len(paras), "words", w, "min@160", round(w / 160, 1))
