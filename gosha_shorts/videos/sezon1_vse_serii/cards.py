# титры «СЕРИЯ N» (PNG 1920×1080 с прозрачностью), «переключение канала» 0.44 с и финальная заставка
import numpy as np,subprocess,sys;from PIL import Image,ImageDraw,ImageFont
D='/tmp/claude-0/s/748031412713/scratchpad/long/'
F=lambda z:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',z)
T=['Мама на паузе','Субтитры','Десять секунд','Переключил папу','Ускорение ×16','Последняя котлета','Копия','Мама-Гоша','Финальный босс','Поиск','Дед вспомнил','Гость','Лёва','Красная кнопка']
for i,t in enumerate(T):
    k=2;W=Image.new('RGBA',(1920*k,1080*k));d=ImageDraw.Draw(W);f1,f2=F(34*k),F(54*k)
    a=d.textlength(f'СЕРИЯ {i+1}',font=f1);b=d.textlength(t.upper(),font=f2);x,y=64*k,860*k;w=max(a+56*k,b)+76*k
    d.rounded_rectangle((x,y,x+w,y+156*k),30*k,fill=(24,10,64,235),outline=(255,228,90,255),width=6*k)
    d.ellipse((x+34*k,y+31*k,x+34*k+28*k,y+31*k+28*k),fill=(232,32,46,255),outline=(255,255,255,255),width=4*k)
    d.text((x+76*k,y+25*k),f'СЕРИЯ {i+1}',font=f1,fill=(255,228,90,255));d.text((x+34*k,y+72*k),t.upper(),font=f2,fill='white')
    W.resize((1920,1080),Image.LANCZOS).save(D+f'card{i+1:02d}.png')
# помехи
rng=np.random.default_rng(3);sr=48000;N=22
for n in range(2,15):
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','50','-i','-','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p',D+f'z{n:02d}.mp4'],stdin=subprocess.PIPE)
    for j in range(N):
        g=rng.integers(30,215,(270,480)).astype(np.float32);bar=np.exp(-((np.arange(270)-(j*17+n*31)%330+30)/22.)**2)[:,None]*90
        g=np.clip(g*.75+bar,0,255);a=np.stack([g*.86,g*.9,g*1.05],-1).clip(0,255).astype(np.uint8)
        im=Image.fromarray(a).resize((1920,1080),Image.NEAREST);d=ImageDraw.Draw(im)
        d.text((1660,60),f'{n:02d}',font=F(150),fill=(110,255,120),stroke_width=10,stroke_fill=(10,30,20));p.stdin.write(im.tobytes())
    p.stdin.close();p.wait()
L=int(.44*sr);t=np.arange(L)/sr;x=rng.standard_normal(L)
x=np.convolve(x,np.ones(5)/5,'same')*.16*np.minimum(1,np.minimum(t/.01,(.44-t)/.05));c=np.exp(-t*260)*np.sin(2*np.pi*1900*t)*.5;c2=np.exp(-np.clip(t-.05,0,1)*300)*(t>.05)*np.sin(2*np.pi*1200*t)*.35
y=(x+c+c2)
import wave;w=wave.open(D+'z.wav','wb');w.setparams((2,2,sr,0,'NONE',''));w.writeframes((np.stack([y,y],1).clip(-1,1)*32767).astype('<i2').tobytes());w.close()
