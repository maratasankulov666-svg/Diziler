# Главы для описания YouTube по реальным таймингам: python chapters.py [words.json] -> chapters.txt
import json, sys
CH = {0: "Every Insect, 100 Times Bigger", 4: "Day 1: The Night Bus", 14: "The New World", 20: "Marisol's Rules",
      26: "Day 9: The Last Helicopter", 32: "Day 15: Ant Highways", 37: "Day 25: The Nights", 45: "Day 40: Brandt",
      55: "Day 50: Mia Is Gone", 58: "Smell Like Them", 64: "Day 99: The Nest", 74: "Day 100: Fire", 83: "312"}
w = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'words.json'))['words']
start = {}
for x in w: start.setdefault(x['p'], x['s'])
out = ["%02d:%02d %s" % (*divmod(int(start[i]) if i else 0, 60), CH[i]) for i in sorted(CH)]
open('chapters.txt', 'w').write("\n".join(out) + "\n"); print("\n".join(out))
