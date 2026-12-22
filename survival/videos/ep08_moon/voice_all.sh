#!/usr/bin/env bash
# Озвучка и выравнивание по языкам: пачками, потом добор по одной, потом align
P=/opt/dizi-venv/bin/python
for L in "$@"; do $P -u tts2.py $L; $P -u tts2.py $L; $P -u tts.py $L; $P align.py $L; echo "VOICE_READY $L"; done
