# gfam_sheet.py <кадры ep=gfam s000..s005> <выход> — листы вариантов семьи Гоши с именами и силуэтами
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1:3];F=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0];ft=lambda z:ImageFont.truetype(F,z)
N=['ДЕД','БАБУШКА','ПАПА','ГОША','МАМА','СЕСТРА','БРАТ'];X=[195,375,605,822,1022,1230,1385]
for i,(v,t) in enumerate((('A','Вариант А — «СИЛУЭТЫ»'),('B','Вариант Б — «СЕМЕЙНАЯ МОНОБРОВЬ»'),('C','Вариант В — «ВЕЩЬ НА ГОЛОВЕ»'))):
    P=Image.new('RGB',(1600,1330),'#2c0865');D=ImageDraw.Draw(P);D.text((40,22),t,font=ft(46),fill='#ffd34d')
    im=Image.open(f'{S}/s{i:03d}.00.jpg');k=im.size[0]/1600;c=im.crop((int(60*k),int(165*k),int(1500*k),int(800*k))).resize((1600,706),3);P.paste(c,(0,95))
    for n,x in zip(N,X):D.text(((x-60)*1600/1440,828),n,font=ft(28),fill='#fff',anchor='mm')
    D.text((40,868),'Узнаются ли по одной тени:',font=ft(28),fill='#c8b0ff')
    a=Image.open(f'{S}/s{i+3:03d}.00.jpg').crop((int(60*k),int(165*k),int(1500*k),int(800*k))).resize((900,397),3);P.paste(a,(350,915))
    P.save(f'{O}/gosha_family_{v}.jpg',quality=90)
