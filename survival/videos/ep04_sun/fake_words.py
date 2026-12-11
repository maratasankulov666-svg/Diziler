# Черновые тайминги слов (160 сл/мин) для раскадровки до готовой озвучки: words_fake.json
import json
paras = json.load(open("paras.json")); t = .35; out = []
for i, p in enumerate(paras):
    for w in p.split():
        d = 60 / 160 * (1.25 if w[-1] in ".,?!" else 1); out.append({"w": w, "s": round(t, 3), "e": round(t + d * .8, 3), "p": i}); t += d
    t += .8
json.dump({"duration": round(t + .8, 3), "words": out}, open("words_fake.json", "w")); print("fake", round(t / 60, 1), "min")
