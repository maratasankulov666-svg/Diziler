# Главы для описания: python3 chapters.py ru
import json, sys
L = sys.argv[1]; W = json.load(open(f"{L}/words.json"))["words"]; I = json.load(open("script.json")); H = {"en": "The golden ticket", "ru": "Золотой билет", "it": "Il biglietto d'oro"}
f = lambda t: f"{int(t)//60:02d}:{int(t)%60:02d}"; print("00:00", H[L]); pend = None
for it in I:
    if "card" in it: pend = it[L]; continue
    if pend: t = next(w["s"] for w in W if w["p"] == it["id"]); a = pend[1].capitalize(); b = pend[2]; print(f(max(0, t - 1.8)), f"{a}: {b[:1].upper()+b[1:].lower()}"); pend = None
