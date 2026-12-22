# Равномерно растянуть/сжать готовую дорожку и слова: python3 tempo.py ru .955
import json, sys, subprocess
L, k = sys.argv[1], float(sys.argv[2]); f = f"{L}/words.json"; j = json.load(open(f))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{L}/voice.wav", "-af", f"atempo={k}", f"{L}/v2.wav"], check=True); subprocess.run(["mv", f"{L}/v2.wav", f"{L}/voice.wav"], check=True)
for w in j["words"]: w["s"] = round(w["s"] / k, 3); w["e"] = round(w["e"] / k, 3)
j["duration"] = round(j["duration"] / k, 3); json.dump(j, open(f, "w"), ensure_ascii=False); print(L, j["duration"], round(len(j["words"]) / j["duration"] * 60), "wpm")
