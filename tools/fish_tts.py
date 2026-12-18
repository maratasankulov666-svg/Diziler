"""Fish Audio S3 Pro text-to-speech through Vercel AI Gateway.

The gateway key is injected by the environment's network proxy (saved as a network
secret for ai-gateway.vercel.sh), so no key is read here.
S3 Pro is $0 on the gateway until 31.12.2026 (check the price before using it later).
Voice cloning from a wav is NOT available through the gateway: pass a Fish voice
model id (fish.audio -> voice -> "..." -> Copy Model Id).

Emotion: inline tags work and are not spoken (checked 11.12 with Whisper), e.g.
  "[low voice, mysterious] ... [laughing] Fake! [serious, slow] ..." or "(whispering) ... (excited) ...".
Chosen narrator 11.12: Ethan 536d3a5e000945adb7038665781a4aca, delivery as emotional as possible, varied per line by mood.

usage:
  python tools/fish_tts.py <voice_id> <out.mp3|out.wav> "text"   (or text from stdin with "-")
  options via env: FISH_MODEL (default fish-audio/s3-pro), FISH_TEMP, FISH_TOP_P, FISH_SPEED
"""
import base64, json, os, random, re, sys, time, urllib.request, urllib.error

URL = "https://ai-gateway.vercel.sh/v4/ai/speech-model"


def speak(text, voice, out, model=None, temperature=None, top_p=None, speed=None, tries=4):
    model = model or os.environ.get("FISH_MODEL", "fish-audio/s3-pro")
    fmt = "wav" if out.endswith(".wav") else "mp3"
    body = {"text": text, "voice": voice, "outputFormat": fmt}
    fish = {"latency": "normal"}
    if temperature is not None: fish["temperature"] = temperature
    if top_p is not None: fish["topP"] = top_p
    body["providerOptions"] = {"fishAudio": fish}
    if speed is not None: body["speed"] = speed
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={
        "Authorization": "Bearer proxy-injected",  # replaced by the proxy
        "ai-gateway-protocol-version": "0.0.1",
        "ai-speech-model-specification-version": "4",
        "ai-model-id": model,
        "Content-Type": "application/json",
    })
    i = waits = 0
    while True:
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                d = json.load(r)
            break
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:500]
            if e.code == 429 and waits < 60:   # лимит шлюза (общий для всех сессий): ждать, сколько просит сервер
                m = re.search(r"Retry after (\d+)s", msg); w = (int(m.group(1)) if m else 30) + random.uniform(1, 6)
                waits += 1; print(f"rate limit, wait {w:.0f}s", file=sys.stderr, flush=True); time.sleep(w); continue
            if e.code < 500: raise RuntimeError(f"{e.code}: {msg}")
            i += 1
            if i >= tries: raise RuntimeError("gateway failed")
            print(f"retry {i}: {e.code} {msg}", file=sys.stderr); time.sleep(5 * i)
    with open(out, "wb") as f: f.write(base64.b64decode(d["audio"]))
    return d.get("warnings", [])


if __name__ == "__main__":
    voice, out, text = sys.argv[1], sys.argv[2], sys.argv[3]
    if text == "-": text = sys.stdin.read()
    env = lambda k: float(os.environ[k]) if k in os.environ else None
    w = speak(text, voice, out, temperature=env("FISH_TEMP"), top_p=env("FISH_TOP_P"), speed=env("FISH_SPEED"))
    print(out, w or "")
