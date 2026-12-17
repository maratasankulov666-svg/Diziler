# Временные тайминги слов до озвучки: python fake_words.py e1 "6,10,14,24,29"
import json, sys
d = sys.argv[1]; cards = {int(x) for x in sys.argv[2].split(',')} if len(sys.argv) > 2 and sys.argv[2] else set()
P = json.load(open(f"{d}/paras.json")); t = .35; out = []
for i, p in enumerate(P):
    if i in cards: t += 2.0
    for w in p.split(): out.append({"w": w, "s": round(t, 3), "e": round(t + .3, 3), "p": i}); t += .37
    t += .6
json.dump({"duration": round(t + 1.5, 3), "words": out}, open(f"{d}/words_fake.json", "w")); print(d, round(t, 1))
