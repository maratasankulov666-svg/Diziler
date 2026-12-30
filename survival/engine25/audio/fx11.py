# ОБЩИЕ ЗВУКИ эпизода 11 (все части u1…u5; вызываются из cues_uN.py). Общие звуки — cues10; здесь свои: падение вверх, бум о доски, лампа, железный шаг, крик, ремень, младенец
_pre,_post=open(H+'/cues10.py').read().split('STOPS=[]',1);exec(_pre)
def voice(at,f,d,g,vib=7,dep=.03,form=(1,.9,.7,.5,.3,.2)):tone(at,f,d,g,.5,0,.35,dep,form)
def scream(at,g=1):
    for i,(o,f,d) in enumerate(((0,(520,900,860,800,600),1.25),(.06,(700,1180,1120,1040,820),1.1),(.12,(330,560,540,500,380),1.15))):voice(at+o,f,d,.026*g)
    crowd(at,1.4,1.5*g,2)
def irons(at,g=1):sub(at,.75*g,46,.7);P('bfh1_metal_hit_03',at,.34*g,0,.55,.35);P('hit_04',at,.34*g,0,.5,.3);P('chain_01',at+.05,.12*g,0,.7);P('dishes_03',at+.12,.06*g,.4,.8,.3)
def bonk(at,g=1):P('sfx100v2_wood_hit_02',at,.42*g,0,.8,.3);sub(at,.4*g,88,.25);tone(at,[420,250],.18,.06*g,10,0,.3);P('stones_02',at+.06,.05*g,.2,1.5)
def babyc(at,g=1):[tone(at+o,[f,f*1.35,f*1.1],.26,.035*g,2,.1,.2,.02,(1,.35,.1)) for o,f in((0,620),(.3,740))]
def upw(at,g=1):whoosh(at,.6,.32*g,200,5200,-.1,.1);x=np.arange(int(.62*SR))/SR;put(np.sin(2*np.pi*np.cumsum(260+1500*x**1.4)/SR)*np.sin(np.pi*x/.62)**.6,at,.05*g,0,.25)
FX.update(yell=lambda a,g=1:voice(a,(420,760,720,690,540),.95,.034*g),clank=lambda a,g=1:(P('bfh1_metal_hit_02',a,.2*g,-.2,.8,.2),P('metal_03',a+.13,.1*g,.2,.9)),kitchen=lambda a,g=1:(P('dishes_02',a,.05*g,-.5,1.1,.3),tick(a+.6,.3*g)),
 baby=babyc,coo=babyc,chime=lambda a,g=1:shimmer(a,.6*g),slip=lambda a,g=1:(P('plop_01',a,.24*g,0,1.5),tone(a+.05,[900,420],.22,.04*g,4)),bonk=bonk,lampsq=lambda a,g=1:[P('spring_04',a+i*.52,.05*g*.7**i,.3*(-1)**i,1.6,.3,.3) for i in range(3)],scream=scream,
 trolley=lambda a,g=1:(P('bfh1_metal_hit_05',a,.22*g,.4,.9,.2),P('dishes_04',a+.08,.12*g,.5)),metal=lambda a,g=1:(P('metal_05',a,.16*g,.4,1.2,.25),P('metal_02',a+.09,.1*g,.5,1.5,.25)),muffle=lambda a,g=1:noise(a,1.6,.03*g,200,700,-.7,.05,.2),cloth=lambda a,g=1:rustle(a,.8*g,3),
 low=lambda a,g=1:(sub(a,.4*g,41,1.6),padc(a,1.7,1.1*g,(82.4,98,123.5))),stomp=irons,buckle=lambda a,g=1:(P('lock_01',a,.28*g,.1,1.1),P('chain_02',a+.08,.12*g,.1,1.3),creak(a-.15,.3*g,1.1)),step=lambda a,g=1:P('sfx100v2_footstep_wood_02',a,.24*g,0,.9),
 chain=lambda a,g=1:chain(a,g,3),upw=upw,phew=lambda a,g=1:noise(a,1.4,.05*g,300,2600,0,.3,.4))


def hiss(a,g=1):noise(a,1.8,.12*g,1800,9000,0,.04);tone(a,[600,200],.9,.03*g,1.5,0,.3,.05)
def firec(a,g=1):noise(a,1.3,.16*g,90,1400,0,.12);noise(a,1.1,.05*g,1500,6000,.1,.1)
def caro(a,g=1):[tone(a+i*.24,f,.34,.022*g,5,.4*(-1)**i,.5,.004,(1,.5,.35,.15)) for i,f in enumerate((523,784,659,784,587,784,659,880))]
FX.update(munch=lambda a,g=1:[P('eat_0%d'%(1+i%3),a+i*.22,.17*g,.1,1.1) for i in range(3)],slap=lambda a,g=1:(P('sfx100v2_wood_hit_02',a,.22*g,0,1.7,.25),P('hit_03',a,.3*g,0,1.2,.2),sub(a,.35*g,85,.2)),snap=lambda a,g=1:(P('bfh1_wood_breaking_01',a,.34*g,0,1.6,.3),tone(a,[1400,180],.2,.07*g,12,0,.4),whoosh(a,.3,.2*g,600,6000)),
 thud=lambda a,g=1:(sub(a,.5*g,60,.35),P('hit_04',a,.28*g,0,.7,.2)),boing=lambda a,g=1:P('spring_04',a,.12*g,.1,1.2,.3,.8),crickets=lambda a,g=1:(cricket(a,g),cricket(a+1.1,.8*g)),carousel=caro,hiss=hiss,fire=firec,screech=lambda a,g=1:(tone(a,[2300,1700,1200],.6,.03*g,1,0,.3,.03,(1,.6,.5)),noise(a,.6,.06*g,1200,5200)),
 door=lambda a,g=1:door(a,g),dish=lambda a,g=1:P('dishes_02',a,.09*g,.2,1.2),kick=lambda a,g=1:(P('hit_03',a,.34*g,0,.9),P('bfh1_metal_hit_02',a,.2*g,0,.9),sub(a,.4*g,70,.3)),bird=lambda a,g=1:[tone(a+i*.17,[2600,3300,2800],.12,.02*g,3,.4,.4) for i in range(3)])
FX.update(rain=lambda a,g=1:noise(a,2.4,.05*g,800,7000,0,.4),pour=pour)
exec('STOPS=[]'+_post)
def m(f,at,a,b,g=1,fi=.4,fo=.8):
    p=[e['ph'] for e in EV];q=lambda s:([x for x in p if x.startswith(s)]+[x for x in p if s.lower() in x.lower()] or [None])[0] or exit('НЕТ ПЛАНА: '+s);M(f,at,q(a),q(b),g,fi,fo)
