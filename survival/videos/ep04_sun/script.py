# Эпизод 4 «What If the Sun Went Out for 10 Years?» — текст озвучки (сюжет: PLOT.md, v2).
# Абзац — список кусков (говорящий, текст). Рассказчик "narr:<настроение>": story, tense, whisper, excited, dark.
# python script.py -> paras.json + segs.json + script.md. Числа — словами. Факты: facts.md.
# УДЕРЖАНИЕ: без вступления — событие в первой фразе, обещание названия к 0:15; каждый абзац кончается вопросом/угрозой.
import json
def n(mood, text): return (f"narr:{mood}", text)
S, T, WH, EX, DK = "story", "tense", "whisper", "excited", "dark"
ISLA, HOLT, FREY, RADIO, TOM = "isla", "holt", "freyja_radio", "radio", "tom"
P = [
# ---------- 0:00 КРЮЧОК ----------
[n(T, "At twelve o'clock, the Sun goes out. But you won't know for eight minutes and twenty seconds. That's how long its light takes to reach the Earth.")],
[n(S, "So for eight minutes, the world keeps smiling. Kids on swings. Coffee in the sunshine."), n(DK, "Then the sky turns black. At noon.")],
[n(EX, "You think the cold will kill you. You're wrong. The cold is the easy part."), n(T, "In year two, you'll walk nine hundred kilometres across a frozen ocean, towards the last light on Earth.")],
[n(DK, "And when you get there,"), n(WH, "you'll wish you had stayed in the dark.")],
# ---------- 0:30 1. ВОСЕМЬ МИНУТ ----------
[n(S, "Eight minutes to go. You're at a cafe table in Aberdeen, on the first warm day of June. Your coffee is too hot. Your phone is at four percent. A seagull is eyeing your sandwich.")],
[n(S, "Seven minutes. A kid on a scooter rings his bell at nobody. A woman closes her eyes and turns her face up to the sun, like a cat on a windowsill."), n(T, "She'll remember this moment for the rest of her life.")],
[n(T, "Five minutes. Ninety-three million miles away, the Sun has already gone dark. But the last of its light is still on its way. A wave of light, racing towards you, with nothing behind it.")],
[n(T, "Two minutes. The seagull gets your sandwich. You laugh. The man at the next table laughs too."), n(DK, "It's the last time you'll hear a stranger laugh for a very long time.")],
[n(T, "Ten seconds. Nine. Eight. The light is still perfect. Seven. Six. Five."), n(WH, "Four. Three. Two. One.")],
[n(DK, "It doesn't fade. It doesn't flicker. It just stops. Like somebody hit a switch on the sky. Noon becomes midnight in less than a second.")],
[n(T, "For a moment, nobody moves. Nobody screams. The whole street just looks up. And above you, in the middle of the day, there are stars.")],
[n(S, "The Moon goes out at the same moment. It never had its own light. It was only ever a mirror for the Sun. Now it's a mirror in a dark room.")],
[n(EX, "Then the screaming starts. Car alarms. Headlights flooding the street. A bus stops dead in the middle of the road. Phones lift into the air, a thousand little screens, filming nothing.")],
[n(DK, "And where the Sun used to be, there's a hole. A perfectly round patch of sky, where even the stars don't shine.")],
# ---------- 2:00 2. ПЛАНЕТЫ И НАУКА ----------
[n(S, "That night, the planets go out, one by one. They shine with reflected sunlight too, and their light takes even longer to reach you. Mars blinks out about ten minutes later. Jupiter, more than an hour. Saturn hangs on for over two hours."), n(DK, "Then it's gone too.")],
[n(S, "On the radio, a scientist tries to keep her voice steady."), (RADIO, "We don't know why. We don't know if it's coming back. Please stay indoors, keep warm, and stay calm.")],
[n(T, "Here's what she doesn't say on air. Without the Sun, the Earth starts losing heat into space. Fast. Within a week, the average temperature on the surface falls below minus eighteen. Within a year, it gets close to minus seventy.")],
[n(S, "Every plant on Earth stops making food. Crops die in the fields. Grass, forests, everything. The only food left is the food that already exists."), n(EX, "But here's the good news. You won't run out of air. There's enough oxygen in the atmosphere to last for thousands of years.")],
[n(S, "The Sun going out, that part is the what if. Everything else, we tried to keep real.")],
[n(T, "So, back to the cold. It isn't what kills most people. Something else does. And on day three, you see it for the first time.")],
# ---------- 3:20 3. ЧТО СТРАШНЕЕ ХОЛОДА ----------
[n(DK, "People with heat. And people without it.")],
[n(T, "On day three, a man walks out of a hardware store carrying two gas heaters, and five people follow him to his car. On day four, there are no heaters left in the whole city. On day five, the price of a bag of coal is a month's rent.")],
[n(S, "The power still works. For now. The grid runs on gas, wind, and nuclear, and the people inside the power stations haven't gone home. But every house in Scotland is pulling every watt it can. And you know exactly what that means."), n(T, "Because you're an electrician.")],
[n(T, "On day five, the lights in your street start to flicker. You hear the transformer at the corner humming louder and louder, like a kettle about to boil."), n(DK, "Then it bangs, and the whole block goes black.")],
[n(S, "Your phone buzzes. Your sister, Isla. She's a shift engineer at the nuclear power station on the coast, a hundred and sixty kilometres south."), (ISLA, "Listen to me. Come to the station. Bring warm clothes and nothing else. And don't tell anyone where you're going.")],
[n(S, "A nuclear reactor doesn't need the Sun. It doesn't need wind, or daylight, or anything from the sky. Only uranium, water, and people to run it."), n(EX, "In a world without a Sun, it's the warmest place you could possibly be.")],
[n(T, "So you drive. On the motorway, cars sit abandoned with frost on the windows. People are burning furniture in petrol station car parks. Your headlights are the only lights for miles.")],
[n(DK, "Halfway there, a woman stands in the middle of the road, waving both arms. Behind her, in a car, two small faces. You stop. You give her your thermos and your second coat."), n(WH, "Remember her. You'll see her again.")],
# ---------- 5:10 4. СТАНЦИЯ ----------
[n(S, "The power station glows on the coast like a cruise ship on a black sea. Floodlights, fences, a steam cloud lit from below. At the gate, men in thermal jackets with rifles. Isla runs out and hugs you so hard your ribs hurt.")],
[n(S, "Inside, it's warm. Actually warm. Three hundred people live here now. Staff, their families, a few lucky strangers. They sleep in offices, in corridors, in the canteen. Children run up and down the stairwells in T-shirts.")],
[n(T, "And then you meet Holt. The station director. Sixty years old, quiet voice, cold eyes. He reads your name off a clipboard, and doesn't look up."), (HOLT, "An electrician. Good. You'll be useful. Here, useful people eat.")],
[n(S, "Holt has rules. And he says them only once."), (HOLT, "Rule one. Light only in the greenhouse. Rule two. Nobody comes in from outside after today. Rule three. Nobody touches the fuel schedule. Nobody but me.")],
[n(T, "Behind his office, there's a steel door with a number on it. Store four. Holt carries its only key on a chain around his neck. Nobody knows what's inside."), n(WH, "Not yet.")],
# ---------- 6:30 5. ТЕПЛИЦА ----------
[n(EX, "Your first job is the greenhouse. A turbine hall, a thousand square metres, and you fill it with every light you can find. Grow lights from a garden centre. Stadium floodlights. LED strips from a shopping mall.")],
[n(S, "Seeds go into trays of compost on the concrete floor. Lettuce. Radishes. Potatoes in old feed bags. Under the lights it smells like summer, and people come in just to stand there and breathe.")],
[n(EX, "On day thirty-one, the first lettuce is ready. One lettuce. Isla cuts it into three hundred pieces with a scalpel, and every single person gets a leaf. A girl of six eats hers like it's chocolate.")],
[n(EX, "So, imagine it's day one. You've got one trip to the shop before the cold hits. Ten items. What do you take? Tell me in the comments. I'm curious what you'd grab first.")],
# ---------- 7:30 6. ГОЛОС ИЗ ИСЛАНДИИ ----------
[n(T, "On day forty, the night shift picks up a signal on an old shortwave radio. A woman's voice, calm, with an accent you can't place. The same words, every hour, on the hour.")],
[(FREY, "This is Reykjavik. Iceland has heat. Iceland has light. If you can reach us, come.")],
[n(S, "Iceland sits on top of volcanoes. Almost nine out of ten homes there are heated by water that comes boiling up from under the ground. It doesn't need the Sun. It never did."), n(EX, "Somewhere out there, there's a whole country that's still warm.")],
[n(T, "For weeks, the whole station gathers around that radio. People make plans. Boats. Routes. Then, on day seventy-three, the message changes. Same frequency. Same woman."), (FREY, "Do not come. I repeat. Do not come.")],
[n(DK, "No explanation. Just that. Over and over, every hour. And nobody can work out what happened in Reykjavik, to make a woman beg the whole world to stay away.")],
# ---------- 8:40 7. ЦЕНА ТЕПЛА ----------
[n(S, "Outside, the world goes very quiet. Without the Sun heating the air, the wind almost stops. No birds. No insects. Snow falls straight down, like ash. The thermometer by the gate says minus forty-one.")],
[n(T, "And every night, there are people at the fence. They see the floodlights from miles away. Families with sledges. Old men in two coats. Children wrapped in duvets."), n(DK, "Rule two says: nobody comes in.")],
[n(T, "On day eighty, you see her. The woman from the motorway. The one you gave your coat to. Behind her, two children, holding hands. Their lips are blue.")],
[n(S, "That night, Isla takes the gate key from the guard room while he sleeps. You hold the torch. She opens the gate just wide enough, and three people slip inside."), n(WH, "Nobody sees you. Or so you think.")],
[n(DK, "The next morning, Holt calls you both into his office. He doesn't shout. He just puts a photo on the desk. The camera over the gate. You, holding the torch.")],
[(HOLT, "Once. That was once. The next time that gate opens, the two of you will be on the other side of it."), n(DK, "He means it. And everybody in the station knows he means it.")],
# ---------- 10:20 8. ТОПЛИВО ----------
[n(S, "Here's something most people don't know about a nuclear power station. A reactor like this one gets new fuel every eighteen months or so. Fresh fuel, delivered by lorry, from a factory far away.")],
[n(T, "There will be no more lorries. There will be no more factories. Whatever is inside that reactor right now, is all the heat you will ever have.")],
[n(T, "On day one hundred and twenty, Isla finds out the truth. She runs the numbers on the night shift, three times, because she doesn't believe them."), (ISLA, "Eight months. We have about eight months of fuel. Then the reactor goes cold. And so do we.")],
[n(DK, "Holt knows. He's known from the start. And he hasn't told anyone.")],
[n(T, "That night, you stand outside store four with a screwdriver and a torch. The lock is old. You could open it in a minute."), n(DK, "Then a hand lands on your shoulder. Holt. He's been standing behind you in the dark the whole time.")],
[(HOLT, "There's nothing in there that concerns you. Go to bed, electrician.")],
# ---------- 11:40 9. МОРАЛЬНЫЙ ВЫБОР ----------
[n(S, "To make the fuel last, Holt cuts the power. And then he gives you a job. Because you're the electrician. Because it has to be somebody's hand on the switch.")],
[(HOLT, "There's enough power for one of them. The greenhouse, or the heating in the hospital wing. Not both. You choose. You have until morning.")],
[n(DK, "If you choose the greenhouse, the food keeps growing, and three hundred people eat for another year. But the eleven people in the hospital wing, the oldest and the sickest, freeze tonight.")],
[n(DK, "If you choose the hospital, they live. But the greenhouse dies by the end of the week. And then everyone starts to starve."), n(EX, "So what do you do? Greenhouse, or hospital? Tell me in the comments. Honestly.")],
[n(T, "Hold that thought. Because there's a third option nobody's talking about. Fewer people. Fewer mouths to feed, fewer beds to heat. And that same night, from the roof of the station, you see the way out.")],
[n(EX, "Now's a good time to subscribe. Because the sea outside is freezing solid. And that means, for the first time in history, you can walk to Iceland.")],
# ---------- 12:50 10. УХОД ----------
[n(S, "From the roof, you see it. The sea is white, all the way to the horizon. Salt water freezes at about minus two, and it's been minus forty for months. The ice out there is already over a metre thick. Thick enough to hold a truck.")],
[n(EX, "You run the numbers. Nine hundred kilometres. Up to Shetland, across to the Faroe Islands, then the long stretch to Iceland. Twenty kilometres a day. Fifty days. Maybe more.")],
[n(S, "So you make the third choice. You split the power, half and half, wire by wire, and you leave a note for Holt on the switchboard. It says: Keep both on. There'll be fewer of us. Anyone who wants to come, meet at the slipway at six.")],
[n(S, "Eight people come. A fisherman called Tom, who knows the ice. A nurse. Two students. The woman from the motorway, and her two children. And you."), n(DK, "Isla doesn't come.")],
[(ISLA, "The reactor needs me. Three hundred people need me. If I leave, it's Holt alone with the switch. You go. You find that light. And then you call me."), n(S, "She puts her radio in your hand. Her own radio. And she doesn't let go of it for a long time.")],
[n(DK, "You walk down the slipway onto the sea. You look back once. The station is a small orange glow on a black coast. Then the snow closes in, and it's gone.")],
# ---------- 14:10 11. ЛЁД ----------
[n(S, "You pull the sledges with ropes across your chest. Tent, stove, fuel, frozen bread, ice axes. Every step crunches. Every breath freezes on your scarf, until it's a stiff white mask.")],
[n(T, "On the ice, the cold is the smallest problem. The real problem is the noise. The ice moves. It groans under you, all night long, like something enormous turning in its sleep.")],
[n(S, "Tom teaches you the rules of the ice. Grey ice is thin. White ice is thick. If you hear a crack like a gunshot, don't run. Lie down flat, and spread your weight.")],
[n(T, "Day nine. Ridges of broken ice, three metres high, as far as you can see. The sea froze, cracked, and froze again, into a wall of frozen waves. You climb them, all day, for four kilometres.")],
[n(DK, "Day fourteen. The nurse's toes go white, then grey. Frostbite. She cries without making a sound, while you hold her feet against your stomach inside your jacket.")],
[n(T, "Day twenty-two. You wake up, and the stove won't light. The fuel is thick as syrup in the cold. You warm the bottle inside your sleeping bag for an hour, holding it like a baby."), n(EX, "And then, a blue flame. Everyone cheers like it's a goal in a cup final.")],
[n(DK, "Day twenty-nine. A crack like a gunshot. Tom shouts: down! You all hit the ice. All except one sledge. And Tom, who goes back for it.")],
[n(DK, "The ice opens under him like a door. One second he's there. The next, there's black water, steaming, and his hat floating on it."), n(WH, "You lie flat on the ice and reach for him until your arm is numb. He never comes up.")],
[n(S, "That night, nobody speaks. The children sleep between you, for warmth. The woman from the motorway holds your hand. Neither of you says a word.")],
# ---------- 16:00 12. ФАРЕРЫ ----------
[n(S, "Day thirty-four. Black cliffs, rising out of the ice. The Faroe Islands. A village of coloured wooden houses, buried in snow to the windows. Not a single light. Not a single footprint.")],
[n(T, "On the hill, there's a weather station. Inside, a diesel generator, frozen solid. And here's where being an electrician finally pays off.")],
[n(EX, "You strip the starter motor with numb fingers. You warm the oil with your stove. On the fourth try, the engine coughs, catches, and roars. The lights come on. The radio comes on.")],
[n(S, "You call Isla. It takes an hour to find her frequency. Then, through the static, her voice."), (ISLA, "You're alive. You're actually alive. It's bad here. Holt's locked the control room. Three months of fuel left. Find the light. Please."), n(DK, "Then the signal dies.")],
[n(T, "Day forty-one. Three hundred kilometres of empty ice left. You're down to half a loaf of bread per person. And the children have stopped asking how far.")],
[n(EX, "Then, on day forty-eight, the youngest one points. Far away, on the very edge of the world, the sky is orange. For the first time in a year, you're looking at light.")],
# ---------- 17:30 13. ИСЛАНДИЯ ----------
[n(S, "It takes four more days to reach it. Iceland. Columns of steam rising out of the ground, lit from below. Greenhouses glowing like lanterns, mile after mile. And a wall.")],
[n(T, "A wall of shipping containers along the whole coast. Searchlights. And behind them, thousands of tents on the ice. People who came before you. People who aren't allowed in.")],
[n(T, "At the gate, a woman with a radio headset. You know her voice before she says a word. She's the one. The one who said come. And then said don't."), (FREY, "I said come, because I thought a hundred people would. Forty thousand came. Every person I let in takes heat from someone already inside.")],
[n(S, "She looks at the children. Then at you. She asks the only question that matters here."), (FREY, "What can you do?")],
[n(EX, "And for the first time in your life, your job saves your life. Their geothermal plants are breaking down. Pumps, cables, transformers, and there aren't enough hands to fix them."), n(S, "You make a deal. You fix their power. Your people come in with you. All of them.")],
# ---------- 19:00 14. ПЕРЕВОРОТ ----------
[n(S, "That night, you sleep in a real bed, in a heated room, for the first time in fifty-two days. You turn on Isla's radio, just to hear the static. And then, at three in the morning, it speaks.")],
[(ISLA, "Can you hear me? We opened store four. Holt's gone. And we opened the door.")],
[n(DK, "Store four was never empty. Holt's secret was fresh fuel. A full delivery for the next refuelling, brought in a week before the Sun went out. Enough to keep the reactor running for years.")],
[n(DK, "Holt hid it, so that everyone would believe the fuel was running out. So that everyone would obey. Because people who are afraid of the dark, do whatever the man with the light tells them.")],
[n(DK, "The station is warm. The greenhouse is growing. Isla is safe. Everyone who stayed is fine."), n(WH, "And you walked nine hundred kilometres across a frozen ocean for something you already had.")],
[n(DK, "Tom is at the bottom of the sea, for nothing. And your sister is on the other side of it."), n(WH, "That's why you'll wish you had stayed in the dark.")],
# ---------- 20:20 15. ФИНАЛ ----------
[n(S, "The years go by. You fix pumps and turbines. The children grow up. You talk to Isla every Sunday night on the radio, and every time, she says the same thing at the end."), (ISLA, "Come home when it's light.")],
[n(T, "Day three thousand, six hundred and fifty. Ten years. You're standing on a roof in Reykjavik, at noon, out of habit. You still look up every day at twelve o'clock."), n(S, "Everyone does.")],
[n(EX, "And this time, something happens. A thin line of fire, on the edge of the black hole in the sky. Then the whole sky turns blue, all at once, like somebody hit the switch back on.")],
[n(EX, "Eight minutes and twenty seconds earlier, the Sun came back. You just didn't know yet."), n(WH, "It's warm on your face.")],
[n(S, "So, was leaving a mistake? Or was it the only way to find out? Tell me in the comments. I'll be reading every single one.")],
]

paras, segs = [], []
for i, p in enumerate(P):
    paras.append(" ".join(t for _, t in p))
    for spk, t in p: segs.append({"p": i, "spk": spk, "text": t})
json.dump(paras, open("paras.json", "w"), ensure_ascii=False, indent=0)
json.dump(segs, open("segs.json", "w"), ensure_ascii=False, indent=0)
with open("script.md", "w") as f:
    f.write("# What If the Sun Went Out for 10 Years? — script\n\n")
    for i, p in enumerate(P): f.write(f"**{i}.** " + " ".join(f"[{s}] {t}" for s, t in p) + "\n\n")
nw = sum(len(x.split()) for x in paras)
print(len(paras), "paragraphs,", nw, "words, ~%.1f min at 158 wpm" % (nw / 158))
