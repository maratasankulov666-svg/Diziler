import os,sys;os.environ['GS']='10';sys.path.insert(0,'../../season1');from mixkit import *
auto(.2);L=Lb;CK=4.75;T=[0,6.0,11.9,17.3,28.6,32.0];RW=D-.45
def crash(at,g=.34,p=.05):
    P('bfh1_glass_breaking_01',at,g,p,1.05,1.1);P('dishes_03',at+.02,g*.55,p,1.2,.6);sub(at,g*1.1,72,.3)
def rew(at,d,g=.2):   # перемотка: визг ленты вверх
    n=int(d*SR);x=np.arange(n)/SR;f=np.interp(x,[0,d*.5,d],[500,2300,700]);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.25+.75*band(R.standard_normal(n),600,6000)/3;put(s*(.6+.4*np.sin(x*150))*np.sin(np.pi*x/d)**.5,at,g*.55);P('switch_02',at,.3,0,1.2,.1);P('switch_01',at+d-.03,.25,0,.9,.08)
def boing(at,g=.2,r=1):P('spring_01',at,g,0,r,.5)
def tock(at,g=.2):P('wood_04',at,g,.1,2.0,.08)
def ballkick(o,k=1):P('plop_01',o,.24*k,-.1,.8,.2);P('hit_01',o+.42,.2*k,.1,1.3,.2);P('dishes_01',o+.43,.16*k,.1,1.4,.3)
for o in T[:4]+[T[5]]:ballkick(o)
crash(1.5);snap(CK,1);rew(5.1,.9)
whoosh(T[1]+.95,.5,.1,200,1500);sub(T[1]+3.1,.25,90,.25);boing(T[1]+3.1,.3,.9);whoosh(T[1]+3.2,1.1,.16,300,2600);crash(T[1]+4.4,.32,-.3);rew(T[1]+5.0,.9)
P('bfh1_metal_hit_02',T[2]+2.05,.22,.1,1.2,.5);ding(T[2]+2.1,1568,.06);P('hit_02',T[2]+2.86,.22,0,1.5,.15);P('bfh1_metal_falling_01',T[2]+3.1,.14,.1,1.2,.5);crash(T[2]+3.44,.34,.1);rew(T[2]+4.6,.8)
o=T[3];pop(o+2.85,.22,1.2);ding(o+2.95,1319,.07);ding(o+3.05,1760,.05)
rumble(o+3.2,o+8.3,.4,.9,.35,26,120);P('bfh1_wood_breaking_01',o+3.55,.5,-.7,.7,1.2);P('stones_01',o+3.6,.4,-.7,.8,1.0);P('stones_02',o+4.1,.25,-.5,.9,.8);sub(o+3.55,.7,45,.8)
hum(o+3.7,o+8.2,.045);loopf('loop_rain',o+3.6,o+8.2,.03,.6)
n=int(1.3*SR);x=np.arange(n)/SR;put(np.sin(2*np.pi*np.cumsum(1500+260*np.sin(x*60)-300*x)/SR)*np.minimum(1,x*6)*np.clip((1.3-x)*4,0,1),o+6.95,.07,-.3) # тормоза
for a in(o+8.66,o+8.86):
    m=int(.15*SR);x=np.arange(m)/SR;put((np.sign(np.sin(2*np.pi*415*x))+np.sign(np.sin(2*np.pi*523*x)))*.4*np.minimum(1,x*200)*np.clip((.15-x)*60,0,1),a,.3,-.2)
whoosh(o+8.75,.7,.12);crash(o+9.52,.38);rew(o+10.5,.8)
for i in range(4):
    a=T[4]+i*.85;ballkick(a-.1,.5);crash(a+.5,.2);rew(a+.62,.23,.16)
for i in range(46):P('switch_01',T[4]+.05+i*.07,.035,.3,1.6,.04)
crash(33.5,.26);P('nose',35.72,.06,0,1.1,.3)
for i in range(5):tock(37.0+i,.16+.03*i);
for i in range(3):heart(39.0+1.05*i,.18)
tock(42.0,.3);pop(42.9,.1,.6)
P('nose',44.6,.07,-.1,1.3,.3);whoosh(48.5,.4,.12,300,2500);P('paper_02',47.6,.08,.2,1.2,.2)
for i in range(3):tock(48.95+.5*i,.24)
for i in range(5):P('stones_02',50.0+.33*i,.05,-.5+.1*i,1.6,.1)
for a in(50.4,50.62):
    m=int(.11*SR);x=np.arange(m)/SR;put(np.sign(np.sin(2*np.pi*620*x))*.3*np.minimum(1,x*200)*np.clip((.11-x)*60,0,1),a,.12,-.4)
P('paper_03',50.85,.16,0,1.0,.3);chord(51.5,(523,622,784),.035,.16);drone(53.8,RW,.014,55);heart(54.9,.16);heart(55.4,.2)
rew(RW,.43,.24);snap(RW+.02,.8)
finish([mus(Q_,0,0,1.5,.05,.03,.05),mus(S_,0,2.0,5.0,.035,.2,.1),mus(Q_,0,6.1,10.3,.045,.1,.05),mus(Q_,8,12.0,15.3,.048,.1,.05),mus(S_,4,17.4,20.8,.045,.1,.1),mus(Q_,16,28.7,32.0,.055,.05,.1),mus(H_,2,42.6,48.4,.04,.5,.3),mus(S_,0,48.9,50.6,.045,.1,.2)])
