# sheet.py <папка с кадрами 12..237> <выход.jpg> — лист семьи: слева повороты, справа эмоции
import sys,glob
from PIL import Image,ImageDraw,ImageFont
S,O=sys.argv[1:3];N=['СЫН — главный герой','МАМА','ПАПА','ДЕДУШКА','БАБУШКА'];F=[12,37,62,87,112];W,H=1500,844
P=Image.new('RGB',(W*2+60,(H+100)*5+20),'#2c0865');D=ImageDraw.Draw(P);ft=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],56)
for i,n in enumerate(N):
    y=20+i*(H+100);D.text((30,y+8),n,font=ft,fill='#ffd34d')
    for j in(0,1):P.paste(Image.open(f'{S}/{F[i]+125*j:05d}.jpg').resize((W,H),3),(20+j*(W+20),y+84))
P.save(O,quality=88)
