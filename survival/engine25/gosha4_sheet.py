# gosha4_sheet.py <кадры ep=gfam 42..45> <выход> — Гоша в ушанке
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1:3];F=glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0];ft=lambda z:ImageFont.truetype(F,z);Y='#ffd34d'
def im(i,b):
    a=Image.open(f'{S}/s{i:03d}.00.jpg');k=a.size[0]/1600;a=a.crop([int(q*k) for q in b]);return a.resize((1600,int(1600*a.size[1]/a.size[0])),3)
M=im(42,(0,190,1600,900));A=im(43,(0,220,1600,800));B=im(44,(0,250,1600,850));h=90+710+100+50+A.size[1]+110+B.size[1]+60
P=Image.new('RGB',(1600,h),'#2c0865');D=ImageDraw.Draw(P);D.text((40,20),'ГОША В УШАНКЕ',font=ft(44),fill=Y);P.paste(M,(0,90));y=800
for x,l,l2 in((290,'1. СИНЯЯ','белый мех, жёлтые шнурки'),(800,'2. РЫЖАЯ','кожа и золотистый мех'),(1320,'3. СЕРАЯ','серебристый мех')):D.text((x,y+28),l,font=ft(32),fill=Y,anchor='mm');D.text((x,y+68),l2,font=ft(24),fill='#fff',anchor='mm')
y+=100;D.text((40,y+8),'Со всех сторон',font=ft(26),fill='#c8b0ff');P.paste(A,(0,y+46));y+=46+A.size[1]
D.text((40,y+10),'Уши шапки двигаются вместе с эмоциями',font=ft(26),fill='#c8b0ff');P.paste(B,(0,y+48));y+=48+B.size[1]
for x,l in zip((250,525,800,1075,1350),('радость','испуг','хитрость','грусть','подвязаны')):D.text((x,y+28),l,font=ft(24),fill='#fff',anchor='mm')
P.crop((0,0,1600,y+56)).save(f'{O}/gosha_v4_ushanka.jpg',quality=90)
A=im(45,(20,190,1580,860));P=Image.new('RGB',(1600,90+A.size[1]+60),'#2c0865');D=ImageDraw.Draw(P);D.text((40,20),'Семья Гоши',font=ft(44),fill=Y);P.paste(A,(0,90))
for n,x in zip(['ДЕД','БАБУШКА','ПАПА','ГОША','МАМА','СЕСТРА','БРАТ'],[175,360,595,822,1040,1240,1400]):D.text(((x-20)*1600/1560,P.size[1]-30),n,font=ft(28),fill='#fff',anchor='mm')
P.save(f'{O}/gosha_family_v4.jpg',quality=90)
