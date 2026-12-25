# kids_sheet.py <папка кадров s000..s013> <папка выхода> — два листа: gosha_sheet.jpg, nico_sheet.jpg
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1:3];ft=lambda z:ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],z)
L=lambda i:Image.open(f'{S}/s{i:03d}.00.jpg')
for f,t,g,n,k in(('gosha','ГОША — русский канал',12,['ГОША, 10 лет','БАТЯ','МАМА'],0),('nico','LA CLASSE DI NICO — итальянский канал («Класс Нико»)',13,['NICO (Нико)','GIULIA (Джулия)','PROF. FERRI (Феррѝ, учительница)'.replace('ѝ','и')],3)):
    W=2000;P=Image.new('RGB',(W,2920),'#2c0865');D=ImageDraw.Draw(P);D.text((30,22),t,font=ft(46),fill='#ffd34d')
    P.paste(L(g).resize((1940,1091),3),(30,95));y=1200
    for j in range(3):
        D.text((30,y),n[j],font=ft(36),fill='#ffd34d')
        for q,i in enumerate((k+j,6+k+j)):
            im=L(i);w,h=im.size;c=(.06,.94) if q==0 else (.12,1);im=im.crop((0,int(h*c[0]),w,int(h*c[1])));P.paste(im.resize((965,int(965*im.size[1]/w)),3),(30+q*975,y+52))
        y+=570
    P.save(f'{O}/{f}_sheet.jpg',quality=88)
