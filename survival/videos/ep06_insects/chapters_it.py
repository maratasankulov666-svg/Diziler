# Главы итальянской версии по реальным таймингам: python chapters_it.py -> it/chapters.txt
import json
CH = {0: "Ogni insetto, 100 volte più grande", 4: "Giorno 1: l'autobus notturno", 14: "Il nuovo mondo", 20: "Le regole di Marisol",
      26: "Giorno 9: l'ultimo elicottero", 32: "Giorno 15: le autostrade delle formiche", 37: "Giorno 25: le notti", 45: "Giorno 40: Brandt",
      55: "Giorno 50: Mia è sparita", 58: "L'odore della famiglia", 64: "Giorno 99: il nido", 74: "Giorno 100: il fuoco", 83: "312"}
w = json.load(open('it/words.json'))['words']; start = {}
for x in w: start.setdefault(x['p'], x['s'])
out = ["%02d:%02d %s" % (*divmod(int(start[i]) if i else 0, 60), CH[i]) for i in sorted(CH)]
open('it/chapters.txt', 'w').write("\n".join(out) + "\n"); print("\n".join(out))
