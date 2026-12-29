# python3 make.py <папка кадров render.mjs "ep=cov11" 5,30,55,80 1920>: эскизы для Nano Banana + готовые бесплатные версии с текстом
import sys,os
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
R=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));F=H+'/../../../styles/yoops/src/TitanOne.ttf'
I=[ImageEnhance.Color(Image.open(f'{R}/{n:05d}.jpg').convert('RGB')).enhance(1.12) for n in(5,30,55,80)];K=(32,8,80)
def txt(im,xy,s,z,c,a='mm'):ImageDraw.Draw(im).text(xy,s,font=ImageFont.truetype(F,z),fill=c,stroke_width=max(6,z//9),stroke_fill=K,anchor=a)
def split():
    o=Image.new('RGB',(1920,1080));o.paste(I[3].crop((470,0,1490,1080)),(0,0));r=I[2].crop((250,0,1270,1080));m=Image.new('L',(1020,1080),0);ImageDraw.Draw(m).polygon([(130,0),(1020,0),(1020,1080),(0,1080)],fill=255);o.paste(r,(900,0),m);ImageDraw.Draw(o).line([(1030,0),(900,1080)],fill='white',width=16);return o
A=[I[0],I[1],split()]
for i,a in enumerate(A):a.save(f'{H}/bozza_{i+1}.jpg',quality=93)
f=A[0].copy();d=ImageDraw.Draw(f);b=(1385,250,1895,430)
d.polygon([(1440,400),(1400,560),(1560,410)],fill='white',outline=K,width=12);d.rounded_rectangle(b,80,fill='white',outline=K,width=12);d.polygon([(1452,396),(1418,530),(1546,396)],fill='white')
d.text((1640,340),'È NORMALE.',font=ImageFont.truetype(F,74),fill=K,anchor='mm');f.save(H+'/pronta_1.jpg',quality=94)
g=A[2].copy();txt(g,(250,130),'1 SEC',150,'#ffffff');txt(g,(1640,130),'14 ANNI',130,'#ffd92e');g.save(H+'/pronta_3.jpg',quality=94)
s=Image.new('RGB',(1290,970),'white')
for i,a in enumerate((A[0],A[1],A[2],f,g)):s.paste(a.resize((640,360) if i<2 else (425,239)),((i*650,0) if i<2 else ((i-2)*432,370)))
for i,a in enumerate((f,A[1],g)):s.paste(a.resize((168,94)),(i*180,620))
s.save(R+'/s.jpg')
