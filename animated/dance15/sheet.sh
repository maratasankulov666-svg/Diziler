# sheet.sh <frames> <out.jpg> [cols] [scale] — лист проверочных кадров
cd "$(dirname "$0")"; D=$(mktemp -d); node frames.mjs $D $1 ${4:-0.5} | grep -v s$ ; python3 - $D $2 ${3:-5} <<'P'
import sys,glob;from PIL import Image
F=sorted(glob.glob(sys.argv[1]+'/*.jpg'));c=int(sys.argv[3]);I=[Image.open(f) for f in F];w=2000//c;h=w*16//9
S=Image.new('RGB',(c*w,-(-len(F)//c)*h))
for i,f in enumerate(I):S.paste(f.resize((w,h),3),(i%c*w,i//c*h))
S.save(sys.argv[2],quality=90)
P
rm -r $D
