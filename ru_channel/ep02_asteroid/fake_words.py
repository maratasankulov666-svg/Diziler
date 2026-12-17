# words_fake.json по paras.json: 126 сл/мин, паузы как в align.py — для проверки раскадровки до озвучки
import json
P = json.load(open("paras.json")); t = .35; out = []
for i, p in enumerate(P):
    for w in p.split(): d = .476 * (0.5 + len(w) / 12); out.append({"w": w, "s": round(t, 3), "e": round(t + d * .9, 3), "p": i}); t += d
    t += .7
json.dump({"duration": round(t + 1.5, 2), "words": out}, open("words_fake.json", "w"), ensure_ascii=False)
print(round(t / 60, 1), "min")
