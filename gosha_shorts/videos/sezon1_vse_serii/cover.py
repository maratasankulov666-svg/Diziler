# текст на обложку: python3 cover.py кадр.jpg cover.jpg (кадр = ep=gs22c&land=1, 1920)
import sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');F=lambda z:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',z)
def t(x,y,s,z,c,a):
    global im
    L=Image.new('RGBA',im.size);d=ImageDraw.Draw(L);w=max(8,z//11)
    d.text((x+8,y+10),s,font=F(z),fill=(20,5,50,150),stroke_width=w,stroke_fill=(20,5,50,150),anchor='ls')
    d.text((x,y),s,font=F(z),fill=c,stroke_width=w,stroke_fill='#24104f',anchor='ls')
    im=Image.alpha_composite(im.convert('RGBA'),L.rotate(a,resample=Image.BICUBIC,center=(x,y))).convert('RGB')
t(28,800,'14',300,'#ffe14a',3);t(36,925,'СЕРИЙ',118,'#ffffff',3);t(36,1048,'ПОДРЯД',118,'#ffffff',3)
im.save(sys.argv[2],quality=93)
