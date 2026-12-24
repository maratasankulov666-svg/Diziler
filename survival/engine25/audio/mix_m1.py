# звук первой минуты эп. 9: голос + природа + эффекты синтезом, без музыки
import numpy as np,subprocess,wave
SR=48000;D=61.6;N=int(SR*D);R=np.random.default_rng(5)
w=wave.open("m1_vo.wav");v=np.frombuffer(w.readframes(10**9),"<i2").astype("f4")/32768;vo=np.zeros(N);v=v[:N];vo[:len(v)]=v;vo*=.17/np.sqrt(np.mean(vo[np.abs(vo)>.02]**2))
t=np.arange(N)/SR;L=np.zeros(N);Rr=np.zeros(N)
def band(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(F/(1+(np.maximum(a,1)/np.maximum(f,1e-3))**4)**.5/(1+(f/b)**4)**.5,len(x))
env=lambda *k:np.interp(t,[a for a,_ in k],[b for _,b in k]);T=lambda d:np.arange(int(d*SR))/SR;ns=lambda d:R.standard_normal(int(d*SR))
def put(x,at,g=1,pan=0):
    i=int(at*SR);x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*(1-pan*.6);Rr[i:i+len(x)]+=x*g*(1+pan*.6)
storm=env((37.55,0),(37.7,1),(42.55,1),(42.65,0),(44.0,0),(44.08,1.15),(46.3,1),(46.4,0));sunny=1-np.minimum(1,storm)
for S,p in((L,1),(Rr,2)):
    S+=band(R.standard_normal(N),150,900)*.022*sunny*(1+.4*np.sin(t*.9+p));S+=band(R.standard_normal(N),900,9000)*.07*storm;S+=band(R.standard_normal(N),180,900)*.09*storm*(.7+.3*np.sin(t*2.3+p))
for k in range(34):
    at=.3+k*1.8+R.random()*.9
    if sunny[min(N-1,int(at*SR))]>.9:
        f=3100+R.random()*900
        for j in range(3):x=T(.08);put(np.sin(2*np.pi*(f*x+f*.05*np.sin(x*30)))*np.sin(np.pi*x/.08)**2,at+j*.12,.016,R.random()*1.6-.8)
wh=lambda d,a,b:band(ns(d),a,b)*np.sin(np.pi*T(d)/d)**2
def thud(at,g=.6,f=70):x=T(.45);put(np.sin(2*np.pi*(f*x-f*.35*x*x))*np.exp(-x*11),at,g);x=T(.12);put(band(ns(.12),100,1800)*np.exp(-x*35),at,g*.5)
def boing(at,f=260,g=.2):x=T(.5);put(np.sin(2*np.pi*(f*x+14*np.sin(x*55)*np.exp(-x*5)/6.28*3))*np.exp(-x*7),at,g)
def pop(at,g=.25):x=T(.09);put(np.sin(2*np.pi*(480*x+3800*x*x))*np.exp(-x*32),at,g)
def drop(at,g=.12):x=T(.07);put(np.sin(2*np.pi*(900*x+5200*x*x))*np.exp(-x*45),at,g,R.random()-.5)
def roar(at,d,g,f0=62):
    x=T(d);ph=2*np.pi*np.cumsum(f0*(1+.35*np.sin(np.pi*x/d))*(1+.05*band(ns(d),2,30)/.02*.02))/SR;s=np.sign(np.sin(ph))*.35+np.sin(ph)+.6*np.sin(2.01*ph)+.5*np.sin(3.02*ph);am=.65+.35*np.sin(2*np.pi*27*x+3*np.sin(x*9));s=np.tanh((s*am+band(ns(d),150,1400)*2.2*am)*1.5)
    put(band(s,60,1700)*np.sin(np.pi*np.minimum(1,x/d))**.55*np.minimum(1,x*14),at,g)
def thunder(at,g=1.1):x=T(2.6);put(band(ns(2.6),28,200)*np.minimum(1,x*14)*np.exp(-x*1.5)*(1+.6*np.sin(x*9)),at,g)
def squeak(at,f=900,g=.09,d=.22):x=T(d);put(np.sin(2*np.pi*(f*x+f*.6*x*x))*np.sin(np.pi*x/d)**1.5*(1+.4*np.sin(x*180)),at,g)
def crunch(at,g=.5):
    x=T(.16);put(band(ns(.16),250,3200)*np.exp(-x*22),at,g)
    for _ in range(7):x=T(.02);put(band(ns(.02),900,7000)*np.exp(-x*220),at+R.random()*.12,g*(.4+R.random()*.7),R.random()-.5)
# склейки-взмахи
for at in(1.95,8.9,18.45,24.15,49.0,55.65):put(wh(.32,350,3500),at-.12,.10)
for i in range(3):thud(2.05+i*.42,.55,48)
put(wh(.3,300,5000),3.35,.2);roar(3.5,.95,.34);thud(3.6,.5)
boing(5.75,300,.12);pop(6.98,.2)
for at in(7.05,7.4,7.75):squeak(at,700,.05,.1)
put(wh(.35,250,2200),9.0,.13);pop(9.4,.2)
for k in range(9):drop(9.6+k*.31,.07)
x=T(.5);put(band(ns(.5),700,6000)*(.5+.5*np.sin(x*150))*np.sin(np.pi*x/.5),11.1,.22);thud(10.42,.25,110)
pop(11.8,.2);squeak(14.0,1000,.07);
for at in(16.15,16.75,17.35):x=T(.3);put(band(ns(.3),120,1500)*np.exp(-x*9)*np.minimum(1,x*40),at,.42,-.4);thud(at-.03,.3,95)
put(wh(.3,400,5000),19.2,.2);thud(19.43,.6,60);boing(19.45,150,.14)
squeak(22.6,850,.05);put(wh(.7,200,3000),24.4,.2)
for i in range(6):x=T(.05);put(band(ns(.05),600,5000)*np.exp(-x*70),25.18+i*.085,.22,.3-.05*i)
for i in range(9):crunch(25.68+i*.145,.62)
for at in(25.77,26.15,26.53,26.87):crunch(at,.9);thud(at,.35,120)
x=T(.35);put(band(np.sign(np.sin(2*np.pi*(95*x-40*x*x))),80,700)*np.exp(-x*6),27.35,.22) # отрыжка
for i in range(7):crunch(28.1+i*.3,.12)
for i in range(6):x=T(.03);put(np.sin(2*np.pi*(1250 if i%2 else 950)*x)*np.exp(-x*140),31.35+i*.42,.1)
drop(32.0,.16);drop(33.0,.16);pop(34.9,.28);boing(34.92,420,.09)
put(wh(.5,300,2500),36.2,.12);x=T(.06);put((np.sin(2*np.pi*2100*x)+np.sin(2*np.pi*3170*x))*np.exp(-x*75),36.85,.3);thud(36.85,.25,130);x=T(.8);put(np.sin(2*np.pi*2637*x)*np.exp(-x*6),36.9,.05)
thunder(38.15,1.0);thunder(41.9,.6);x=T(.1);put(band(ns(.1),300,4000)*np.exp(-x*45),41.2,.5);put(band(ns(.1),300,4000)*np.exp(-x*45),41.34,.4)
squeak(43.2,950,.06);thunder(44.05,1.5);thud(44.05,.9,45);roar(44.3,1.55,.5,54)
x=T(.12);put(np.sin(2*np.pi*(300*x+900*x*x))*np.exp(-x*18),47.9,.2)
for i,at in enumerate((48.33,48.52,48.62)):x=T(.5);put((np.sin(2*np.pi*2093*x)+.5*np.sin(2*np.pi*3520*x))*np.exp(-x*(9+4*i)),at,.12*(.7**i))
for i in range(5):thud(49.42+i*.42,.12,150);
squeak(50.3,880,.05);squeak(51.0,980,.05)
x=T(.35);put(band(ns(.35),200,1500)*(.5+.5*np.sin(x*240))*np.sin(np.pi*x/.35),54.6,.28);crunch(56.07,.4);x=T(.7);put(band(np.sign(np.sin(2*np.pi*(74*x))),60,600)*(.6+.4*np.sin(x*170))*np.sin(np.pi*x/.7),56.15,.13)
x=T(.5);put(band(ns(.5),180,900)*(.5+.5*np.sin(x*300))*np.sin(np.pi*x/.5),57.1,.25)
thud(57.82,.7,80);put(wh(1.0,300,3500),57.8,.42,.3);x=T(.9);put(np.sin(2*np.pi*(1500*x-560*x*x))*np.sin(np.pi*x/.9)**.7,57.85,.05)
x=T(.7);put(band(ns(.7),300,6000)*np.exp(-x*7),58.78,.75);thud(58.78,.9,62)
for i in range(10):x=T(.05);put(band(ns(.05),1500,8000)*np.exp(-x*60),59.1+i*.13,.1,R.random()-.5)
x=T(.3);put(band(ns(.3),500,6000)*np.exp(-x*12),60.25,.35);pop(60.3,.2)
duck=1-.42*np.minimum(1,np.convolve(np.abs(vo),np.ones(4800)/4800,"same")*9)
o=np.stack([L*duck+vo,Rr*duck+vo],1)*env((0,1),(D-.15,1),(D,0))[:,None];o=np.tanh(o*1.05)
w=wave.open("m1_pre.wav","wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32000).astype("<i2").tobytes());w.close()
subprocess.run("ffmpeg -v error -y -i m1_pre.wav -af loudnorm=I=-14.5:TP=-1.5:LRA=9 -ar 48000 mix_m1.wav".split())
