# gfam2_sheet.py <кадры ep=gfam 6,7,9,10,11,20..23> <выход> — листы круга 2: Гоши, мама и брат, семья целиком
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1:3];F=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0];ft=lambda z:ImageFont.truetype(F,z);Y='#ffd34d'
def im(i,b,w):
    a=Image.open(f'{S}/s{i:03d}.00.jpg');k=a.size[0]/1600;a=a.crop([int(q*k) for q in b]);return a.resize((w,int(w*a.size[1]/a.size[0])),3)
def sheet(name,t,main,box,sil,sbox,turn,tb,labs):
    A=im(main,box,1600);T=[im(i,tb,790) for i in turn];Z=im(sil,sbox,790);h=95+A.size[1]+110;P=Image.new('RGB',(1600,h+T[0].size[1]+60+Z.size[1]+20),'#2c0865');D=ImageDraw.Draw(P)
    D.text((40,22),t,font=ft(44),fill=Y);P.paste(A,(0,95));y=95+A.size[1]
    for x,l,l2 in labs:D.text(((x-box[0])*1600/(box[2]-box[0]),y+30),l,font=ft(30),fill=Y,anchor='mm');D.text(((x-box[0])*1600/(box[2]-box[0]),y+70),l2,font=ft(24),fill='#fff',anchor='mm')
    P.paste(T[0],(0,h));P.paste(T[1],(810,h));y=h+T[0].size[1]+20;P.paste(Z,(405,y));D.text((385,y+30),'Одной тенью:',font=ft(28),fill='#c8b0ff',anchor='rm');P.save(f'{O}/{name}.jpg',quality=90)
sheet('gosha_v2',"ГОША — четыре новых идеи",6,(30,150,1590,840),7,(30,150,1590,840),(20,21),(0,250,1600,850),[(190,'1. ВОПРОС','вихор = знак «?»'),(592,'2. ЛОКАТОРЫ','огромные уши'),(1010,'3. ВЗРЫВ','рыжие волосы дыбом'),(1430,'4. МИНИ-ПАПА','усы фломастером')])
sheet('gosha_mama_brat_v2',"МАМА и БРАТ — доработка",9,(30,130,1590,890),10,(30,130,1590,890),(22,23),(0,150,1600,850),[(225,'МАМА 1','башня из бигуди'),(610,'МАМА 2','корона из бигуди'),(990,'БРАТ 1','чёлка вместо глаз'),(1380,'БРАТ 2','эмо из 2007-го')])
A=im(11,(60,180,1500,815),1600);P=Image.new('RGB',(1600,95+A.size[1]+60),'#2c0865');D=ImageDraw.Draw(P);D.text((40,22),'Семья целиком (Гоша 1, мама 1, брат 1)',font=ft(44),fill=Y);P.paste(A,(0,95))
for n,x in zip(['ДЕД','БАБУШКА','ПАПА','ГОША','МАМА','СЕСТРА','БРАТ'],[195,375,605,822,1025,1230,1385]):D.text(((x-60)*1600/1440,P.size[1]-30),n,font=ft(28),fill='#fff',anchor='mm')
P.save(f'{O}/gosha_family_v2.jpg',quality=90)
