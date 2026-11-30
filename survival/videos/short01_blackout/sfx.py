# Звуковые события шортса из words.json (те же слова, что в story.ts) -> sfx_events.json для engine2/sound.py
import json, re
W = json.load(open("words.json")); N = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def B(beat, text, k=1, end=False):
    c = 0
    for w in W:
        if w["beat"] == beat and N(w["w"]) == N(text):
            c += 1
            if c == k: return w["e"] if end else w["s"]
    raise SystemExit(f"no {text} in {beat}")
E = [[0, "amb:night"], [0, "mus", .55], [0.05, "riser", -8],
  [B(0, "green"), "sparkle", -6], [B(0, "out"), "zap", -4], [B(0, "out") + .05, "powerdown", -3], [B(0, "years"), "hit", 0], [B(0, "years"), "whoosh", -6],
  [B(1, "Imagine") - .1, "amb:store"], [B(1, "Imagine"), "whoosh", -10], [B(1, "giant") - .1, "whoosh", -6],
  [B(2, "At"), "tick", -8], [B(2, "midnight"), "tick", -4], [B(2, "lights"), "buzz", -6, 2.2],
  [B(2, "explodes"), "glass", 0], [B(2, "explodes"), "zap", -2], [B(2, "everything"), "powerdown", -2], [B(2, "black") + .2, "amb:dark"], [B(2, "black"), "hit", -4],
  [B(3, "run"), "steps", -8], [B(3, "electric"), "door", -6], [B(3, "open"), "clank", -6], [B(3, "chained"), "chain", -2], [B(3, "outside"), "chain", -6],
  [B(4, "locked"), "hit", -3], [B(4, "Alone"), "wind", -14], [B(4, "forty"), "cans", -8],
  [B(5, "headlamp"), "click", 0], [B(5, "go"), "whoosh", -8], [B(5, "free"), "sparkle", -4],
  [B(6, "Ice"), "pop", -6], [B(6, "mattress"), "thud", -6], [B(6, "Shopping"), "cart", -2], [B(6, "races"), "whoosh", -4], [B(6, "twelve"), "crash", -6],
  [B(7, "day"), "hit", -4], [B(7, "tap"), "click", -6], [B(7, "coughs"), "gurgle", 0],
  [B(8, "You"), "amb:night"], [B(8, "pumps"), "pour", -8], [B(8, "power"), "hum_off", -2], [B(8, "pumps", 2), "clunk", -2], [B(8, "water", 3), "drip", -2], [B(8, "water", 3) + .2, "hit", -6],
  [B(9, "So") - .1, "amb:dark"], [B(9, "count"), "tick", -8], [B(9, "bottles"), "tick", -8], [B(9, "Three"), "hit", -4], [B(9, "wrong"), "heartbeat", -6],
  [B(10, "knocks") - 0.13, "knock", 0], [B(10, "Three") , "knock", 0], [B(10, "slow"), "knock", 0], [B(10, "knocks", 2), "knock", 0], [B(10, "night"), "mus", .25],
  [B(11, "voice"), "heartbeat", -4], [B(11, "light"), "click", -2], [B(11, "light") + .1, "hit", -4],
  [B(12, "Would"), "riser", -8], [B(12, "The", 2), "hit", -2], [B(12, "channel"), "ping", -6], [B(12, "The", 2), "mus", .7]]
dur = round(W[-1]["e"] + 1.5, 2)
json.dump({"dur": dur, "ev": E, "music": {"root": 43}}, open("sfx_events.json", "w"))
print("events", len(E), "dur", dur)
