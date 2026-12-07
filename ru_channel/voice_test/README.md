# Проба голосов 07.12 — выбран №5

Сведение (из `tags/<голос>.wav`):
    ffmpeg -f lavfi -i "sine=f=55:d=60" -f lavfi -i "sine=f=82.4:d=60" -f lavfi -i "sine=f=110:d=60" -f lavfi -i "sine=f=130.8:d=60" -f lavfi -i "anoisesrc=c=pink:d=60:a=0.05" -filter_complex "[0][1][2][3][4]amix=5,lowpass=f=600,tremolo=f=0.15:d=0.4,afade=t=in:d=3,afade=t=out:st=56:d=4,loudnorm=I=-33" -ar 44100 -ac 1 pad.wav
    ffmpeg -i voice.wav -i pad.wav -filter_complex "[0]atempo=0.913,loudnorm=I=-16,apad=pad_dur=1.5[v];[v][1]amix=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5" out.mp3
Для длинного видео пэд генерировать на всю длину (d= длительность).
