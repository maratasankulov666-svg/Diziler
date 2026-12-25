# gfam3_sheet.py <кадры ep=gfam 30..39> <выход> — круг 3: три Гоши, мама и брат, семья с каждым Гошей
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1:3];F=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0];ft=lambda z:ImageFont.truetype(F,z);Y='#ffd34d'
def im(i,b):
    a=Image.open(f'{S}/s{i:03d}.00.jpg');k=a.size[0]/1600;a=a.crop([int(q*k) for q in b]);return a.resize((1600,int(1600*a.size[1]/a.size[0])),3)
def sheet(name,t,main,labs,rows):
    M=im(main,(0,60,1600,900));R=[(im(i,b),l) for i,b,l in rows];h=90+M.size[1]+100+sum(a.size[1]+50 for a,_ in R);P=Image.new('RGB',(1600,h),'#2c0865');D=ImageDraw.Draw(P)
    D.text((40,20),t,font=ft(44),fill=Y);P.paste(M,(0,90));y=90+M.size[1]
    for x,l,l2 in labs:D.text((x,y+28),l,font=ft(32),fill=Y,anchor='mm');D.text((x,y+68),l2,font=ft(24),fill='#fff',anchor='mm')
    y+=100
    for a,l in R:D.text((40,y+8),l,font=ft(26),fill='#c8b0ff');P.paste(a,(0,y+46));y+=a.size[1]+50
    P.save(f'{O}/{name}.jpg',quality=90)
T='повороты и эмоции'
sheet('gosha_v3','ГОША — главный герой, три образа',30,[(290,'1. КАШТАНОВЫЙ','красный бомбер с буквой «Г»'),(800,'2. СВЕТЛЫЙ','бирюзовое худи с молнией'),(1320,'3. РЫЖИЙ','джинсовка, звезда, веснушки')],[(32+j,(0,270,1600,780),f'Гоша {j+1}: '+T) for j in range(3)])
sheet('gosha_mama_brat_v3','МАМА и БРАТ (рядом с папой)',31,[(300,'МАМА','длинные светлые волосы'),(800,'ПАПА','без изменений'),(1320,'БРАТ','папа в молодости')],[(35,(0,240,1600,820),'Мама: '+T),(36,(0,240,1600,820),'Брат: '+T)])
A=im(37,(20,190,1580,860));P=Image.new('RGB',(1600,90+A.size[1]+60),'#2c0865');D=ImageDraw.Draw(P);D.text((40,20),'Семья целиком (с Гошей 1)',font=ft(44),fill=Y);P.paste(A,(0,90))
for n,x in zip(['ДЕД','БАБУШКА','ПАПА','ГОША','МАМА','СЕСТРА','БРАТ'],[175,360,595,822,1040,1240,1400]):D.text(((x-20)*1600/1560,P.size[1]-30),n,font=ft(28),fill='#fff',anchor='mm')
P.save(f'{O}/gosha_family_v3.jpg',quality=90)
