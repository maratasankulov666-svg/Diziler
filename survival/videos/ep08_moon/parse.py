# script.txt -> paras (общий разбор для tts/align/scene)
import re, json
def load():
    items = []; cur = None
    for l in open("script.txt", encoding="utf8"):
        l = l.rstrip("\n")
        if l.startswith("= "):
            i, *c = [x.strip() for x in l[2:].split("|")]
            items.append({"card": i, **{k: c[n].split(";") for n, k in enumerate(("en", "ru", "it"))}})
        elif l.startswith("@"):
            i, m = l[1:].split(); cur = {"id": i, "mood": m}; items.append(cur)
        elif re.match(r"(en|ru|it): ", l):
            ch = []
            for x in l[4:].split("|"):
                x = x.strip(); m = re.match(r"\{(\w+)\} *(.*)", x); ch.append([m[1], m[2]] if m else ["narr", x])
            cur[l[:2]] = ch
    return items
def runs(ch):  # подряд идущие куски одного голоса = один запрос
    out = []
    for i, (w, t) in enumerate(ch):
        if out and out[-1][0] == w: out[-1][1].append((i, t))
        else: out.append([w, [(i, t)]])
    return out
if __name__ == "__main__":
    it = load(); json.dump(it, open("script.json", "w"), ensure_ascii=False)
    for l in ("en", "ru", "it"): print(l, sum(len(runs(p[l])) for p in it if "id" in p), "requests")
