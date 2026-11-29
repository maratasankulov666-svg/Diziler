# Эпизод 2 «Trapped in an Airport for 1 Year» — текст озвучки. Абзац — строка (рассказчик) или список [(говорящий, текст)].
# python script.py -> paras.json (полный текст абзаца) + segs.json (куски по голосам) + script.md (читабельная версия)
import json
N = "narr"; HK = "henrik"; HKR = "henrik_radio"; DL = "dalton"; PL = "pilot"
P = [
# ---------- ХУК ----------
"Day one. You wake up at gate thirty-two, and the airport is empty. Last night, forty thousand people were here. Now it's just you, twelve thousand suitcases, and a dog.",
"You think the worst part is that nobody is coming for you. You're wrong. Somebody is coming. Four times. And every time, somebody sends them away.",
"In month nine, you'll open suitcase forty-seven. And you'll wish you never had.",
"It starts on a Thursday. And it starts with a delay.",
# ---------- 1. Ночь извержения ----------
"You're flying home for your mother's seventieth birthday. One connection, two hours. The red scarf around your neck is from her. She knitted it last winter, and she made you promise to wear it on the plane. So you do. Then the board above gate thirty-two changes. Delayed.",
"Delayed becomes two hours. Two hours becomes cancelled. And on every screen in the terminal, the news shows the same picture. Iceland. A crack in the ground, twenty-five kilometres long. Fountains of lava taller than a skyscraper. And a black cloud, leaning towards you.",
"Here's the thing about volcanic ash. It's not smoke. It's rock and glass, ground into powder. It doesn't burn away. It doesn't dissolve. And when a jet engine swallows it, the glass melts inside the engine and chokes it.",
"In nineteen eighty-two, a British Airways jumbo jet flew into an ash cloud over Indonesia, at night. All four engines went silent. The captain made one of the most famous announcements in aviation history. We have a small problem. All four engines have stopped. The plane glided for thirteen minutes before the engines coughed back to life.",
"In twenty ten, a much smaller volcano in Iceland closed the sky over Europe for six days. One hundred thousand flights cancelled. Ten million people stuck in airports.",
"And in seventeen eighty-three, a volcano called Laki tore open in Iceland, and it didn't stop for eight months. A poisonous haze rolled over Europe. Crops died. Animals died. People died. The part where it happens again, today, and the sky stays closed for a year, that's the what if. Everything else, we've tried to keep real.",
"But at gate thirty-two, nobody is thinking about seventeen eighty-three. The hotels are full. The seats are full. So you do what tired people do. You rent a sleeping pod in the quiet zone. Earplugs in. One pill for the jet lag. Phone at eleven percent. Two hours, you tell yourself.",
"At three in the morning, the evacuation announcement plays for thirty minutes. Staff walk through every open hall with flashlights. Nobody checks the quiet zone. Because somebody, at some point in the night, hung a sign on your pod. Out of order.",
# ---------- 2. Дни 1–3 ----------
"You wake up to silence. Not quiet. Silence. No announcements. No rolling suitcases. No coffee machines. The departure board still glows, frozen on last night. Every flight, cancelled.",
"You walk the terminal. Gate thirty-one. Gate thirty. The food court, with trays still on the tables. Somebody's coffee, half finished. A child's shoe. And outside the glass, the sky is the colour of dirty concrete, and something is falling. It looks like snow. It isn't.",
"Your phone shows no signal. Here's something most people don't know. When the power goes out, a cell tower runs on batteries, and those batteries last a few hours. Some towers have generators, but generators need fuel, and somebody has to bring it. Nobody is bringing anything today.",
"On day two, the lights go out. An airport keeps backup generators for emergencies, enough for about two days. Then the escalators stop, the board goes black, and the airport becomes a cave made of glass.",
"You're probably thinking: just walk out. You did. On day three.",
"The city is forty kilometres away. You tie a T-shirt over your mouth and push through the doors. The ash is up to your ankles, and it squeaks under your boots like broken glass. Because that's what it is.",
"After one kilometre, your eyes are burning. After two, every breath scratches. On the motorway, there are hundreds of cars, stopped in their lanes. Not crashed. Stopped. Ash clogs an engine's air filter in minutes. In nineteen eighty, after Mount Saint Helens, cars died on the highways exactly like this.",
"At kilometre three, you pass a petrol station. Its roof is lying on the pumps. Wet ash is heavy, as heavy as wet concrete. In nineteen ninety-one, in the Philippines, roofs collapsed under it all over the region. You cough, and there's blood in your hand. You turn around.",
"Back inside, you write the first rule on the back of a boarding pass. Rule one. Never go outside without a mask and goggles. Ash is glass.",
# ---------- 3. Запасы и Рук ----------
"On day four, you hear barking. It's coming from the cargo terminal, behind a door marked Border Force. Inside, in a row of kennels, there's one dog left. A springer spaniel, with a name tag. Rook. He hasn't eaten for three days. Neither of you is alone anymore.",
"Now you do the math. Duty free. Chocolate, nuts, crackers, coffee, and a whole wall of whisky, which won't feed you, but it burns, and it cleans wounds. The food court is already rotting. Water bottles in every shop and every fridge. You count it all. For one person and one dog, about seventy days.",
"Seventy days is not a plan. So you keep searching. In the lost and found office, you find gloves, a headlamp that works, and two orange light wands, the kind ground crews use to guide planes. You almost leave them. Then you put them in your backpack. In the end, they'll matter more than anything else in this airport.",
"On day five, you find the baggage wrapping machine, the one that wraps suitcases in plastic film. You roll it to gate thirty-two and wrap everything. Seats, windows, every gap. A clean room, where the ash can't get in.",
"On day six, you open the doors to the baggage hall. Twelve thousand suitcases. Every bag nobody will ever pick up. Twelve thousand strangers' lives, piled to the ceiling. Rook runs straight in, nose down. Then he stops at one suitcase on the belt. He sits. And he won't move. A grey hard case. Locked. The tag says zero four seven.",
"Twelve thousand suitcases, and you can only carry so much. If you could open just three, what would you hope to find inside? Tell me in the comments.",
# ---------- 4. Свет в башне ----------
"That night, a light blinks from the control tower. Three short. Three long. Three short. Somebody up there is asking for help. Or offering it.",
"You answer with your headlamp. In the morning, you put on your mask and walk to the tower. The door at the bottom is locked. Then the intercom crackles.",
[(HKR, "So. You're the one who turns on lights at night. My name is Henrik. I'm an air traffic controller. Or I was, until six days ago.")],
"Henrik is sixty-four. On the night of the eruption, he stayed in the tower to guide the last planes out before the ash arrived. He got eleven of them out. By the time he came down, the buses were gone. He coughs when he talks, a deep, wet cough. And he never opens the door. Not that day. Not for months.",
[(HKR, "Rule two. Never drink the rain, and never melt the snow out there. Volcanoes throw out fluorine. In seventeen eighty-three, it poisoned the grass in Iceland, and most of the sheep on the island died. Rule three. No engines at night. On a still night, an engine carries five kilometres. And not everybody out there is friendly.")],
"He teaches you the alphabet pilots use. Alpha. Bravo. Charlie. Delta. So we never misunderstand each other, he says. And when you ask about the big radio in the tower, he goes quiet for a moment.",
[(HKR, "Dead. The ash took the antenna.")],
"And when you tell him about the suitcase on the belt, the one Rook won't leave, he's quiet for even longer.",
[(HKR, "Leave that one. Some bags are lost for a reason.")],
# ---------- 5. Ток и чемоданы ----------
"By week three, the cold comes in through the glass. You need power. And an airport sits on an ocean of it. Behind the cargo area, there's a fuel farm. Giant white tanks. Millions of litres of jet fuel.",
"Here's the trick. Jet fuel is basically kerosene, and many diesel engines can burn it. Armies do this on purpose. NATO runs its trucks and generators on one single fuel, made from jet fuel, so nobody has to carry two kinds. You find a diesel generator in the maintenance hangar. You fill it with jet fuel. You pull the cord.",
"It coughs. It roars. And for the first time in three weeks, there's light. One heater. One kettle. One lamp. Rook barks at the generator like it's an enemy.",
"And then, the suitcases. Every day, you open a few. A winter coat, in your exact size. Antibiotics, hidden in a make-up bag. A letter in shaky handwriting, never sent. A child's drawing. Mum, dad, and me, on a plane. You sit still for a while after that one.",
"But suitcase zero four seven stays on the belt. Every time you walk past, Rook sits down beside it. And some nights, he growls at the dark baggage hall, as if somebody is walking down there. Every time, you hear Henrik's voice. Some bags are lost for a reason.",
# ---------- 6. Другие люди ----------
"The generator runs in daylight only. Rule three. But sound carries in daylight too. On day thirty, a group of figures walks across the apron towards you. Masks. Goggles. Yellow vests. And some of them are carrying metal bars.",
"The man in front lowers his mask. Big grey beard, calm eyes. His name is Dalton. Airport security chief. Twelve of his staff missed the buses too. They live in the flight catering building, next to freezers full of thousands of airline meals. And those freezers have no power.",
[(DL, "You've got light. We've got food. In about a week, our food turns into garbage. So here's a fair offer. Fuel for food. Every day. And nobody gets hurt.")],
"It's a good deal, and you both know it. The number on your board changes. People. One becomes thirteen. Twelve strangers, and you.",
"Then Dalton takes you to the grass by the car park. There's a cross, made from a broken luggage cart. Marco. One of Dalton's men. On day nine, he tried to walk to the city. They found him six kilometres away, curled up beside a car.",
[(DL, "So if you're thinking of walking out of here, don't. We all had that idea. Marco was just the most stubborn.")],
"Then he looks you in the eye. Is there anybody else here? You think of the tower. Of Henrik's voice the night before, asking you to keep him a secret. No, you say. Just me. It's the first lie you tell in this airport. It won't be the last lie told here. Remember it.",
# ---------- 7. Вулканическая зима ----------
"Month four. The sun becomes a pale coin behind the ash. The temperature falls, and keeps falling. Minus fifteen. Minus twenty. Minus twenty-five.",
"After Laki erupted, the winter of seventeen eighty-four was one of the coldest ever recorded. In America, the Mississippi river froze at New Orleans. Ice floated out into the Gulf of Mexico. And you live in a glass building the size of a town. You can't heat any of it.",
"So you move. Into a plane. There's an Airbus parked right outside gate thirty-two. A plane is a metal tube, built to keep people warm at minus fifty. You wrap the back rows in plastic film and heat just the first six. Rook sleeps across your feet. It's the warmest you've been in months.",
"Month eight. Kofi, one of Dalton's men, falls from a baggage truck and breaks his leg. The bone comes through the skin. Within a week, the wound smells bad. He needs heat through the night, or he won't survive it. So you break rule three. You run the generator at night.",
"On the second night, Rook wakes you with a growl. Outside, at the fence, there are shapes. People, in homemade masks cut from plastic bottles. They're pulling at the gate. They heard the engine. Five kilometres, Henrik said. Exactly five.",
[(N, "Dalton's people grab their bars. You do the only thing you can think of. You start the airport fire truck. Lights. Siren. And a horn you can feel in your chest. The shapes run. But on the walkie-talkie, Henrik says only three words."), (HKR, "Now they know.")],
# ---------- 8. Моральный выбор ----------
"Kofi gets worse. And Dalton remembers something you told him weeks ago, a joke about a dog that sits by one suitcase. A Border Force dog is trained to find drugs. And drugs mean painkillers.",
[(DL, "Give me suitcase forty-seven, and you sleep in the warm kitchen until spring. Say no, and our deal is over. I'm not asking for me. I'm asking for Kofi.")],
[(N, "That night, Henrik's voice comes through the walkie-talkie. Quiet. Almost begging."), (HKR, "Please. Don't open it.")],
"A man is dying. An old friend is begging you not to. And you can't stop thinking about what's inside. What would you do? Tell me in the comments.",
"Now's a good time to subscribe. Because tonight, you're going to open suitcase forty-seven.",
# ---------- 9. Чемодан 47 ----------
"Month nine. You break the lock with a fire axe. Rook sits beside you, tail going. Inside, there are clothes, neatly folded. A small box of morphine. That's what Rook could smell. A photo of a young Henrik, laughing, with his arm around a woman. And under everything, a notebook. A radio log, in Henrik's handwriting.",
"Day forty-one. Convoy Delta asks: any survivors at the airport? Answer: negative. Airport empty.",
"Day seventy-seven. Rescue asks again. Negative. Day one hundred and eighteen. Negative. Day one hundred and fifty. Negative.",
"Four times. Somebody was coming for you, four times. And every time, Henrik sent them away.",
"You run to the tower with the axe. This time, you don't knock. The door gives on the third hit. And there he is, in a chair by the window, thin as a coat hanger, next to a radio with its little green lights on. Working. It was always working.",
[(HK, "I heard the camps on the radio. Cholera. No heat. People walking out of the city in long lines, and dying in those lines on the motorway. In here, you were alive. Out there, you'd have been a number.")],
[(HK, "And I'm sick. Cancer. The morphine is mine. Every few nights, I walked down to that suitcase. The safest place to hide one thing is among twelve thousand. I didn't want to die alone in this tower. I'm sorry. There's something else you should know.")],
"You don't let him finish. You take half the morphine and give it to Dalton, for Kofi. And you stop talking to Henrik. For weeks. Every night, his light blinks from the tower. And you don't answer.",
"This is why you'll wish you'd never opened it. Not because of the lie. Because of what you do next. These are the last months of an old man's life. And you spend them hating him.",
# ---------- 10. Попытка уехать ----------
"Month ten. You're done waiting. Petrol cars are dead, but airports run on electric baggage tractors. You charge one from the generator, hook up a luggage cart, put Rook in the front seat, and drive towards the city.",
"Fifteen kilometres out, you find a camp. Hundreds of tents, half buried in grey. No people. Rows of crosses behind the tents. And a sign, painted on a bedsheet. Moved south. Cholera. Do not drink the water.",
"You stand there for a long time. Henrik lied to you. But he wasn't lying about this. Then the tractor's battery warning starts beeping, and you only just make it back.",
# ---------- 11. Антенна ----------
"Month eleven. The eruption stopped back in month eight, just like Laki. Now, for the first time in a year, the ash in the sky is thinning. One morning, the sun comes out. Not a coin. The sun.",
"You walk to the tower. Henrik doesn't come to the window. He can't get out of his chair anymore. And the radio is silent now. A storm of ice in the night tore the antenna off the mast. This time, it really is dead.",
[(N, "The mast is forty metres high. You tie yourself on with luggage straps and start climbing, with a new cable over your shoulder. And Henrik talks you up, step by step, in the alphabet he taught you."), (HKR, "Bravo. Bolt, left hand. Charlie. Cable. Don't look down. Delta. Done.")],
"When you climb back in, you're not alone. Dalton and his people are in the tower. They saw you on the mast. Now they know what's up here. The room is very quiet. Whoever holds this microphone decides who goes home.",
"And you make the choice Henrik didn't. You pick up the microphone, and you say: Tower to anyone. We have survivors. Fourteen. I repeat. One. Four.",
# ---------- 12. Переворот ----------
"For a few seconds, there's only static. Then a voice answers. A pilot.",
[(PL, "Airport tower, we know you. He's been calling us every week since the winter. One survivor, gate thirty-two. Do not come by road. Wait for the runway.")],
"You turn around. Henrik is smiling, with his eyes closed. He stopped lying months ago. He told rescue you were alive. He asked them to wait for a plane, instead of sending a convoy through the cholera camps. He never told you. He was afraid you'd walk out into minus twenty-five, alone. And he was ashamed. That was the something else. The thing you didn't let him finish.",
"In the pocket of his coat, there's a second notebook. Every week, the same line. One survivor. Please come.",
[(PL, "Clear the runway, give us lights, and we land.")],
# ---------- 13. Полоса ----------
"So all fourteen of you go to work. Three kilometres of runway, under a year of ash. You push it off with the electric tractors, with snow ploughs, with shovels. Rook runs up and down the runway, barking at every pile. It takes nine days.",
"On the night of day three hundred and sixty-one, you break rule three one last time. Together. Every generator you have, full of jet fuel. And the runway lights come on for the first time in a year. Two long lines of light in the dark.",
[(N, "A sound you haven't heard in a year comes out of the clouds. Engines. A landing light, far away, getting brighter. And from the tower, a weak, old voice on the radio, guiding his last plane home."), (HKR, "Wind calm. Runway clear. Cleared to land.")],
"The wheels hit the runway in a puff of grey. And you're standing on the tarmac with two orange light wands from the lost and found, waving a plane in to gate thirty-two.",
# ---------- 14. Финал ----------
"You run up the tower stairs. Henrik is in his chair, with the headset still on. He's gone. On the desk, there's his last log entry. Day three hundred and sixty-one. Survivors: fourteen. Not alone.",
"The pilot has a list of names from the camps in the south. Survivors. You read it with shaking hands. And halfway down the second page, you find it. Your mother's name. You touch the red scarf.",
"Before you board, you stop under the frozen board at gate thirty-two. Your flight is still up there. Delayed. You climb up and change the letters yourself. Landed. Rook runs up the stairs into the plane first.",
"Henrik lied to you for four months. He took away your chance to go home. Or maybe he saved your life. So what do you think? Was he the villain of this story, or the reason you survived? Tell me in the comments.",
]
if __name__ == "__main__":
    paras, segs = [], {}
    for i, p in enumerate(P):
        if isinstance(p, str): paras.append(p)
        else: paras.append(" ".join(t for _, t in p)); segs[i] = p
    json.dump(paras, open("paras.json", "w"), indent=0, ensure_ascii=False)
    json.dump({str(k): v for k, v in segs.items()}, open("segs.json", "w"), indent=0)
    with open("script.md", "w") as f:
        f.write("# Trapped in an Airport for 1 Year — script\n\n")
        for i, p in enumerate(P):
            if isinstance(p, str): f.write(f"**{i}.** {p}\n\n")
            else: f.write(f"**{i}.** " + " ".join(f"[{s.upper()}] {t}" if s != N else t for s, t in p) + "\n\n")
    n = sum(len(p.split()) for p in paras); print("paras", len(paras), "words", n, "min@160", round(n / 160, 1))
