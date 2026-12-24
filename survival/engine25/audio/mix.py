# звук: голос + природа + эффекты (всё синтез, без чужих записей и без музыки)
import numpy as np,subprocess,wave
SR=48000;D=29.4;N=int(SR*D);R=np.random.default_rng(3)
raw=subprocess.run("ffmpeg -v error -i vo.mp3 -af highpass=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120 -f f32le -ac 1 -ar 48000 -".split(),capture_output=True).stdout
vo=np.zeros(N);v=np.frombuffer(raw,"<f4");vo[:len(v)]=v;vo*=.19/np.sqrt(np.mean(vo[np.abs(vo)>.02]**2))
t=np.arange(N)/SR
def band(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(np.maximum(a,1)/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,len(x))
def env(*k):return np.interp(t,[a for a,_ in k],[b for _,b in k])
L=np.zeros(N);Rr=np.zeros(N)
def put(x,at,g=1,pan=0):
    i=int(at*SR);x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*(1-pan*.6);Rr[i:i+len(x)]+=x*g*(1+pan*.6)
def ns(d):return R.standard_normal(int(d*SR))
def T(d):return np.arange(int(d*SR))/SR
for S,p in((L,1),(Rr,2)):
    n=R.standard_normal(N);S+=band(n,150,900)*.030*env((0,1),(11.5,1),(12.6,.4),(23.9,.3),(24.1,1))*(1+.4*np.sin(t*.9+p))
    S+=band(R.standard_normal(N),900,9000)*.075*env((11.9,0),(13,1),(18.9,1),(19.1,0)) ; S+=band(R.standard_normal(N),250,1100)*.05*env((11.9,0),(13,1),(18.9,1),(19.1,0))
    w=band(R.standard_normal(N),220,900)*(.6+.4*np.sin(t*2.1+p)+.3*np.sin(t*5.3));S+=w*.21*env((19,0),(19.15,1),(21.6,.8),(23.95,.55),(24.05,0))
# птицы
for at,f,p in((.25,3400,-.6),(.6,3900,.5),(1.7,3100,.7),(4.0,3700,-.7),(5.2,3300,.6),(7.6,4000,-.5),(10.9,3500,.5),(24.4,3500,.6),(25.7,3900,-.5),(28.6,3300,.5)):
    for k in range(3):
        x=T(.09);put(np.sin(2*np.pi*(f*x+f*3*np.sin(x*30)/60))*np.sin(np.pi*x/.09)**2,at+k*.13,.022,p)
def whoosh(d,a,b):x=T(d);return band(ns(d),a,b)*np.sin(np.pi*x/d)**2
put(whoosh(1.3,200,1500),0,.12);put(whoosh(.35,300,2500),5.0,.12);put(whoosh(.3,500,4000),7.55,.15)
for at,g in((6.37,.5),(6.52,.25)):x=T(.06);put((np.sin(2*np.pi*1500*x)+.6*np.sin(2*np.pi*2370*x))*np.exp(-x*90),at,g*.35)
# чирк и вспышка
x=T(.17);put(band(ns(.17),2500,11000)*(x/.17)**.6,9.04,.33);x=T(.75);put(band(ns(.75),300,5000)*np.exp(-x*6)*np.minimum(1,x*60),9.14,.75);x=T(2.2);put(band(ns(2.2),200,1500)*(.6+.4*np.sin(x*31))*np.exp(-x*.6),9.5,.05)
# гром
x=T(2.6);put(band(ns(2.6),30,190)*np.minimum(1,x*9)*np.exp(-x*1.5)*(1+.6*np.sin(x*9)),11.75,1.5)
# капля гасит спичку
x=T(.08);put(np.sin(2*np.pi*(700*x+5000*x*x))*np.exp(-x*40),13.83,.4);x=T(.8);put(band(ns(.8),3000,12000)*np.exp(-x*5),13.86,.38)
for k in range(5):x=T(.05);put(np.sin(2*np.pi*(900+90*k)*x)*np.exp(-x*70),13.45+k*.27,.06,(-1)**k*.6)
# шаги по снегу
for at in(19.2,19.62,20.04):x=T(.2);put(band(ns(.2),500,3500)*np.exp(-x*17)*np.minimum(1,x*60),at,.4)
x=T(.5);put(band(ns(.5),300,4000)*np.exp(-x*6),20.42,.3)
# костёр
x=T(2.4);put(band(ns(2.4),120,1100)*np.minimum(1,x*2.5),21.6,.17)
for _ in range(34):x=T(.02);put(band(ns(.02),1500,9000)*np.exp(-x*260),21.7+R.random()*2.2,.2+R.random()*.5,R.random()-.5)
for at in(20.35,21.6):x=T(1.0);put(np.sin(2*np.pi*(62*x-9*x*x))*np.exp(-x*4),at,.4)
# шаги по гравию, «ой» и большой палец
for i in range(9):
    at=24+(i+.5)*1.0/2.35
    if at<26.55:x=T(.16);put(band(ns(.16),400,4500)*np.exp(-x*26)*np.minimum(1,x*90),at,.3,.1*(-1)**i)
put(whoosh(.25,500,4000),27.12,.14);x=T(.16);put(np.sin(2*np.pi*(420*x+1700*x*x))*np.exp(-x*16),27.2,.28);x=T(.12);put(np.sin(2*np.pi*880*x)*np.exp(-x*30),28.36,.25)
duck=1-.45*np.minimum(1,np.convolve(np.abs(vo),np.ones(4800)/4800,"same")*9)
o=np.stack([L*duck+vo,Rr*duck+vo],1)*env((0,1),(29.0,1),(29.4,0))[:,None];o=np.tanh(o*1.05)
w=wave.open("pre.wav","wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32000).astype("<i2").tobytes());w.close()
subprocess.run("ffmpeg -v error -y -i pre.wav -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 mix.wav".split())
