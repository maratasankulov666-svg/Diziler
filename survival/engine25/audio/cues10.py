# ЗВУК СЕРИИ 10: события берутся из постановки (fx в планах, время привязано к словам), здесь — как звучит каждое имя, и музыка по фразам
FD,SS,HA,TM,IV,CS,HW,VR,LF,RT,HM='Fluffing_a_Duck','Sneaky_Snitch','Hidden_Agenda','Thinking_Music','Investigations','Clean_Soul','Heartwarming','Volatile_Reaction','Local_Forecast_-_Elevator','Rising_Tide','Hitman'
def tone(at,fs,d=.4,g=.05,dec=5,pan=0,rev=.3,vib=0,h=(1,.35,.12)):
    x=np.arange(int(d*SR))/SR;f=np.interp(x,np.linspace(0,d,len(fs)),fs) if np.ndim(fs) else np.full(len(x),float(fs));ph=2*np.pi*np.cumsum(f*(1+vib*np.sin(2*np.pi*6*x)))/SR
    put(sum(a*np.sin(ph*(i+1)) for i,a in enumerate(h))*np.exp(-x*dec)*np.minimum(1,x*200)*np.minimum(1,(d-x)*30),at,g,pan,rev)
def padc(at,d,g=1,ch=(220,277.2,329.6,440)):
    x=np.arange(int(d*SR))/SR;y=sum(np.sin(2*np.pi*f*q*x+i)*(1+.2*np.sin(x*(1.3+i*.4))) for i,f in enumerate(ch) for q in(1,1.004));put(y*np.sin(np.pi*x/d)**.7,at,.013*g,0,.7)
def pluck(at,g=1,f=523):tone(at,f,.5,.09*g,9,h=(1,.6,.35,.15))
def noise(at,d,g,a,b,pan=0,at_=.1,rev=.1):n=int(d*SR);x=np.arange(n)/SR;y=band(R.standard_normal(n+4000),a,b)[:n];put(y/np.abs(y).max()*np.minimum(1,x/at_)*np.minimum(1,(d-x)/(d*.5)),at,g,pan,rev)
def childr(at,g=1,d=2.2):
    crowd(at,d,.55*g,1);[tone(at+.1+.17*i+.1*R.random(),[520+300*R.random(),700+300*R.random(),480+200*R.random()],.28,.012*g,3,.7*(-1)**i,.3,.02) for i in range(int(d*4))]
def flapw(at,g=1,n=3):[(whoosh(at+i*.16,.18,.13*g,150,1600,.3,-.3),P('paper_02',at+i*.16+.03,.05*g,.2,.8)) for i in range(n)]
def gallop(at,g=1,d=2.):
    k=0;t_=at
    while t_<at+d:[P('sfx100v2_footstep_0%d'%(1+(k+i)%2),t_+o,.12*g,.2*(-1)**i,.8) for i,o in enumerate((0,.07,.15))];k+=1;t_+=.34
def motor(at,d,g=1,r=1.):
    n=int(d*SR);x=np.arange(n)/SR;f=(46+10*np.sin(x*1.1))*r;ph=2*np.pi*np.cumsum(f)/SR;y=sum(np.sin(ph*k_)/k_**.7 for k_ in(1,2,3,4,6))+band(R.standard_normal(n+4000),60,500)[:n]*20;put(y/np.abs(y).max()*np.minimum(1,x*3)*np.minimum(1,(d-x)*2),at,.11*g,0,.05)
def honk(at,g=1,d=.45):tone(at,349,d,.05*g,.5,.2,.2,0,(1,.8,.6,.4,.3));tone(at,440,d,.05*g,.5,.2,.2,0,(1,.8,.6,.4,.3))
def meow(at,g=1,r=1.):tone(at,[560*r,900*r,820*r,520*r],.6,.05*g,.6,.1,.2,.01,(1,.7,.5,.35,.2))
def woof(at,g=1,r=1.):P('barking_02',at,.34*g,0,r,.12,.6)
def buzzm(at,g=1,d=1.):n=int(d*SR);x=np.arange(n)/SR;f=620+70*np.sin(x*13);ph=2*np.pi*np.cumsum(f)/SR;put(np.sign(np.sin(ph))*.5*np.sin(np.pi*x/d)*(.7+.3*np.sin(x*37)),at,.035*g,.3*np.sin(at),.1)
def coo(at,g=1):[tone(at+o,[330,392,350],.3,.05*g,2,.2,.15,.03,(1,.25)) for o in(0,.36)]
def tick(at,g=1,f=2400):tone(at,f,.05,.05*g,60,0,.1);P('switch_01',at,.06*g,0,1.8)
def tuba(at,g=1):[tone(at+i*.34,f,.34 if i<2 else .8,.09*g,2.5,0,.2,.01,(1,.8,.5,.3,.15)) for i,f in enumerate((110,98,82.4))]
def tada(at,g=1):[tone(at+o,f,.9 if o else .16,.035*g,2.5,0,.4,0,(1,.7,.5,.3)) for o in(0,.18) for f in((392,494,587) if o==0 else(523,659,784,1046))]
def brassh(at,g=1,d=1.6):[tone(at+o,f,dd,.03*g,1.2,0,.5,.004,(1,.8,.6,.4,.2)) for o,dd,fs in((0,.2,(262,330,392)),(.22,d,(349,440,523,698))) for f in fs]
def choir(at,g=1,d=2.4):padc(at,d,1.6*g,(261.6,329.6,392,523.2,659.2))
def spark(at,g=1):[tone(at+i*.045,f,.5,.03*g,7,.3*(-1)**i,.5) for i,f in enumerate((784,988,1175,1568,1976,2349))];whoosh(at-.05,.35,.12*g,900,7000);sub(at,.18*g,90,.25)
def shimmer(at,g=1):[tone(at+i*.09,1500+260*((i*5)%7),.5,.014*g,6,.5*(-1)**i,.6) for i in range(9)]
def riser(at,g=1,d=1.4):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*np.cumsum(np.interp(x,[0,d],[180,760]))/SR)*(x/d)**2*np.minimum(1,(d-x)*30),at,.05*g,0,.3);noise(at,d,.05*g,400,4000,0,d*.9)
def heart(at,g=1,n=3,dt=.75):[(sub(at+i*dt,.45*g,58,.2),sub(at+i*dt+.17,.3*g,50,.2)) for i in range(n)]
def waterr(at,g=1,d=2.4,r=1.):x=Z('loop_water_02',r)[:int(d*SR)].copy();k_=np.arange(len(x))/SR;put(x*np.minimum(1,k_*4)*np.minimum(1,(len(x)/SR-k_)*3),at,.16*g,0,.1)
def flood(at,g=1,d=2.8):waterr(at,1.6*g,d,.7);noise(at,d,.16*g,40,420,0,.5);sub(at,.4*g,40,1.2)
def rumble(at,g=1,d=2.2):noise(at,d,.2*g,25,140,0,.5);sub(at,.3*g,36,1.2)
def crackb(at,g=1):sub(at,.7*g,42,1);bigcrash(at,.9*g);P('stones_01',at+.1,.3*g);P('sfx100v2_thunder_01',at,.35*g,0,1.2,.3,1.4)
def windy(at,g=1,d=1.8):noise(at,d,.05*g,250,1400,0,.4,.2)
def slowmo(at,g=1):whoosh(at,.8,.2*g,80,900,-.4,.4);x=np.arange(int(1.*SR))/SR;put(np.sin(2*np.pi*np.cumsum(np.interp(x,[0,1.],[300,60]))/SR)*np.exp(-x*3),at,.16*g,0,.4)
def rewind(at,g=1,d=.6):[tone(at+i*.05,900+500*np.sin(i*2.1),.06,.02*g,4) for i in range(int(d/.05))];noise(at,d,.05*g,1200,6000)
def cricket(at,g=1):
    for o in(0,.42):x=np.arange(int(.26*SR))/SR;put(np.sin(2*np.pi*4300*x)*np.clip(np.sin(2*np.pi*23*x),0,1)*np.minimum(1,(.26-x)*30),at+o,.03*g,.4,.3)
def drip(at,g=1):tone(at,[900,1500],.09,.07*g,16,.3,.6);tone(at+.1,[1300,1700],.07,.03*g,20,-.3,.6)
def echo(at,g=1):[tone(at+i*.28,2600,.07,.045*g*.55**i,18,.5*(-1)**i,.7) for i in range(5)]
def crk(at,g=1):creak(at,g)
def whistle(at,g=1):[tone(at+o,[1900,2100,2050],.22,.03*g,1,.2,.3,.02,(1,.1)) for o in(0,.27)]
def pour(at,g=1):[P('plop_01',at+i*.11,.08*g,.2,1.3+i*.06) for i in range(6)]
def bellsch(at,g=1,d=1.3):n=int(d*SR);x=np.arange(n)/SR;put((np.sin(2*np.pi*1760*x)+.6*np.sin(2*np.pi*2637*x)+.4*np.sin(2*np.pi*4010*x))*(.55+.45*np.sign(np.sin(2*np.pi*26*x)))*np.minimum(1,(d-x)*6),at,.028*g,.3,.4)
def siren(at,g=1,d=1.6):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*np.cumsum(700+260*np.sin(x*5))/SR)*np.minimum(1,x*6)*np.minimum(1,(d-x)*4),at,.035*g,-.4,.3)
def rev(f):return lambda at,g=1:f(at,g)
V=lambda n,g0,r=1.,cut=None,pan=0:(lambda at,g=1:P(n,at,g0*g,pan,r,.12,cut))
def infra(at,g=1,d=2.2):x=np.arange(int(d*SR))/SR;put(np.sin(2*np.pi*43*x)*(.6+.4*np.sin(2*np.pi*2.2*x))*np.sin(np.pi*x/d),at,.42*g);put(np.sin(2*np.pi*86*x)*(.6+.4*np.sin(2*np.pi*2.2*x))*np.sin(np.pi*x/d),at,.12*g)
FX=dict(
 applause=lambda a,g=1:applause(a,2.4,1.5*g),bang=lambda a,g=1:(boom(a,1.1*g),P('bfh1_metal_hit_01',a,.3*g)),bell=lambda a,g=1:bell(a,g,1.2),bellsch=bellsch,birds=V('birds-isaiah658_0',.1,1,2.4),bite=V('eat_01',.22),blow=lambda a,g=1:noise(a,.7,.12*g,300,2600),
 bottle=lambda a,g=1:P('bfh1_glass_hit_01',a,.12*g,0,1.2),brake=lambda a,g=1:(tone(a,[2100,1500,1150],.75,.03*g,.8,0,.2,.03,(1,.6,.5)),noise(a,.75,.07*g,900,4200)),brass=brassh,bubbles=lambda a,g=1:[P('bubble_0%d'%(1+i%3),a+i*.17,.14*g,.2*(-1)**i) for i in range(6)],
 bus=lambda a,g=1:(motor(a,1.6,g),creak(a+.1,.5*g,.6)),busgo=lambda a,g=1:motor(a,2.8,1.2*g,1.25),busin=lambda a,g=1:motor(a,2.2,g,1),engine=lambda a,g=1:motor(a,2.4,.8*g,1.1),rev=lambda a,g=1:motor(a,1.4,1.2*g,1.9),
 buzz=lambda a,g=1:buzzm(a,g,1.1),chair=lambda a,g=1:creak(a,.7*g,1.2),cheer=lambda a,g=1:childr(a,1.8*g,2.4),choir=choir,clack=lambda a,g=1:(P('dishes_01',a,.2*g),P('wood_04',a,.2*g)),clatter=lambda a,g=1:[P('bfh1_wood_falling_01',a,.2*g),P('wooden_01',a+.12,.14*g),P('metal_02',a+.2,.08*g)],
 click=V('switch_02',.25,1.3),clock=lambda a,g=1:[tick(a+i*.5,.7*g,1900-400*(i%2)) for i in range(3)],coo=coo,cough=lambda a,g=1:[P('spit_03',a+i*.3,.22*g,0,.8) for i in range(2)],crackbig=crackb,crash=lambda a,g=1:bigcrash(a,.7*g),creak=lambda a,g=1:creak(a,.9*g,.7),
 cricket=cricket,crowd=lambda a,g=1:crowd(a,2.4,1.2*g,1),crunch=V('eat_04',.25),deflate=lambda a,g=1:(tone(a,[700,240,160],.7,.05*g,1.2,0,.2,.05),noise(a,.7,.06*g,700,4500)),ding=lambda a,g=1:ding(a,1.4*g,1046),drag=lambda a,g=1:noise(a,.5,.1*g,150,900),drip=drip,drop=lambda a,g=1:P('wooden_01',a,.18*g,0,1.5),
 eagle=lambda a,g=1:tone(a,[2300,3000,2500,1900],.7,.03*g,1,.3,.6,.03,(1,.5,.3)),echo=echo,eggs=lambda a,g=1:[P('slime_04',a+i*.14,.14*g,.3*(-1)**i,1.2) for i in range(4)],feedback=lambda a,g=1:tone(a,[2900,3100,3080],.9,.022*g,.6,0,.5),film=lambda a,g=1:[tick(a+i*.07,.35*g,900) for i in range(16)],fizz=lambda a,g=1:noise(a,.7,.07*g,2500,9000,0,.02),
 flap=flapw,flood=flood,flop=lambda a,g=1:land(a,.7*g,0),flopwet=lambda a,g=1:(P('slime_04',a,.25*g,0,.8),sub(a,.2*g,60,.3)),fly=lambda a,g=1:fly(a,.9,g),frog=V('burp_01',.2,1.3),gallop=lambda a,g=1:gallop(a,.9*g,2.2),gasp=lambda a,g=1:(crowd(a,.8,1.*g,2),noise(a,.45,.07*g,900,3500)),gate=lambda a,g=1:creak(a,g,.55),
 giggle=lambda a,g=1:cute(a,2,.8*g,1.3),glass=lambda a,g=1:P('bfh1_glass_breaking_01',a,.22*g),glug=pour,growl=lambda a,g=1:P('bear_01',a,.24*g,0,.8,.1,1.2),hammer=lambda a,g=1:P('hit_01',a,.3*g,0,1.1),heart=heart,heart2=lambda a,g=1:heart(a,.8*g,2,.42),heroic=lambda a,g=1:(brassh(a,1.4*g,2.2),choir(a+.2,.7*g,2.4)),
 hit=lambda a,g=1:boom(a,.9*g),horn=honk,infra=infra,inhale=lambda a,g=1:noise(a,1.1,.12*g,300,2400,0,.9),keys=lambda a,g=1:[P('key_open_01',a+i*.16,.14*g,.2,1.2+i*.1) for i in range(4)],kids=lambda a,g=1:childr(a,.8*g),land=lambda a,g=1:land(a,.8*g,0),laugh=lambda a,g=1:(crowd(a,2.2,1.4*g,2),[cute(a+.2+i*.3,1+i,.5*g,1.) for i in range(5)]),
 leaf=lambda a,g=1:rustle(a,g,4),leap=lambda a,g=1:(P('spring_02',a,.14*g),whoosh(a,.4,.2*g)),lick=lambda a,g=1:[P('slime_04',a+i*.35,.1*g,.2,1.6) for i in range(2)],meow=meow,owl=lambda a,g=1:[tone(a+o,[400,430,390],.35,.045*g,1.5,-.4,.5,.01,(1,.15)) for o in(0,.5,.72)],pad=lambda a,g=1:padc(a,3.,1.2*g),page=lambda a,g=1:P('book_01',a,.2*g),
 pant=lambda a,g=1:[noise(a+i*.26,.2,.06*g,500,2800) for i in range(6)],paperfly=lambda a,g=1:rustle(a,1.6*g,7),peck=lambda a,g=1:[P('wood_04',a+i*.13,.1*g,.2,2) for i in range(3)],pen=lambda a,g=1:pen(a,1.2*g,7),plop=lambda a,g=1:P('plop_02',a,.3*g,0,.9),pluck=lambda a,g=1:(pluck(a,g,523),pluck(a+.12,.8*g,392)),pluckoff=lambda a,g=1:P('plop_01',a,.32*g,0,1.4),pop=lambda a,g=1:pop(a,g,1.2),
 powerdown=lambda a,g=1:tone(a,[900,300,90,50],1.2,.09*g,1.,0,.4),pulse=lambda a,g=1:[sub(a+i*.45,.25*g,70,.25) for i in range(3)],purr=lambda a,g=1:(lambda x:put(np.sin(2*np.pi*52*x)*(.5+.5*np.sign(np.sin(2*np.pi*24*x)))*np.sin(np.pi*x/1.4),a,.16*g))(np.arange(int(1.4*SR))/SR),rainb=lambda a,g=1:noise(a,2.4,.05*g,800,7000,0,.4),rewind=rewind,ring=lambda a,g=1:ring(a,1.2*g),rip=lambda a,g=1:rip(a,1.4*g),riser=riser,roar=lambda a,g=1:roar(a,.75*g,.8,.15),
 rollc=lambda a,g=1:[P('dishes_02',a+i*.12,.09*g,-.4+i*.15,1.4) for i in range(6)],rumble=rumble,scrape=lambda a,g=1:(noise(a,.7,.05*g,700,2600),P('dishes_03',a,.07*g,0,.7)),scratch=lambda a,g=1:scratch(a,g,5),shimmer=shimmer,shiver=lambda a,g=1:[tick(a+i*.06,.5*g,1500) for i in range(12)],sigh=lambda a,g=1:noise(a,.9,.1*g,200,1500,0,.2),sip=V('eat_02',.14,1.5),siren=siren,slowmo=slowmo,
 slurp=lambda a,g=1:noise(a,.45,.09*g,900,3200,0,.3),smash=lambda a,g=1:(P('bfh1_glass_breaking_01',a,.3*g),P('dishes_04',a,.2*g)),sniff=lambda a,g=1:[P('nose',a+i*.3,.16*g,0,1.2) for i in range(2)],snore=V('snore',.16,1),snoredog=V('snore',.14,1.35),spark=spark,sparkle=lambda a,g=1:shimmer(a,1.2*g),spit=V('spit_03',.22,1.2),splash=lambda a,g=1:splash(a,.8*g),splat=V('slime_04',.3,.9),
 spring=lambda a,g=1:P('spring_01',a,.22*g),squeak=lambda a,g=1:[tone(a+i*.3,[1500,1900],.14,.02*g,3,.3,.2) for i in range(4)],stamp=lambda a,g=1:(P('hit_03',a,.24*g),P('paper_02',a,.14*g)),stampede=lambda a,g=1:(gallop(a,1.2*g,1.6),crowd(a,1.8,1.6*g,2)),steps2=lambda a,n=4,g=1:steps(a,int(n),.32,.8*g),strain=lambda a,g=1:(creak(a,.7*g,.5),P('grunt_01',a,.12*g)),sub=lambda a,g=1:sub(a,.5*g,48,.9),
 tada=tada,tap=lambda a,g=1:P('wood_04',a,.2*g,0,1.6),thump=lambda a,g=1:sub(a,.35*g,72,.2),thunder=lambda a,g=1:thunder(a,g),thunk=lambda a,g=1:(P('hit_04',a,.3*g),sub(a,.3*g,60,.3)),tick=tick,tinkle=lambda a,g=1:P('bfh1_glass_hit_01',a,.14*g,.2,1.5),tiny=lambda a,g=1:pluck(a,.8*g,1318),tuba=tuba,water=lambda a,g=1:waterr(a,.7*g,2.4),whine=lambda a,g=1:tone(a,[700,950,800,600],.7,.03*g,.8,0,.3,.02),whistle=whistle,
 whoosh=lambda a,g=1:whoosh(a,.42,.26*g,250,4500),wind=windy,woof=woof,zing=lambda a,g=1:tone(a,[1800,3400],.3,.035*g,6),zoom=lambda a,g=1:(whoosh(a,.3,.2*g,500,6000),tick(a+.28,.8*g)))
STOPS=[];_un=set()
for e in EV:
    for n,a,*r in e['fx']:
        if n in('musicstop','silence'):STOPS.append((a,e))
        elif n in FX:FX[n](a,*r)
        else:_un.add(n)
if _un:print('НЕТ ЗВУКА:',_un)
def _i(ph):
    k=[i for i,e in enumerate(EV) if e['ph']==ph];assert k,('нет фразы',ph);return k[0]
_cut=sorted((a,(EV[EV.index(e)+1]['b'] if EV.index(e)+1<len(EV) else D)-.35 if (EV[EV.index(e)+1]['b']-a if EV.index(e)+1<len(EV) else 0)<5 else a+3.2) for a,e in STOPS)
def M(f,at,p0,p1,g=1,fi=.4,fo=.6):
    a,b=EV[_i(p0)]['a'],EV[_i(p1)]['b'];s=a
    for x,y in _cut:
        if s<x<b:mus(f,at+s-a,s,x,g,fi if s==a else .5,.08);s=min(y,b)
    if b-s>1.:mus(f,at+s-a,s,b,g,fi if s==a else .5,fo)
