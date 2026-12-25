# ЗВУК крючка эпизода 11. Общие звуки — cues10; здесь свои: падение вверх, бум о доски, лампа, железный шаг, крик, ремень, младенец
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
exec('STOPS=[]'+_post)
_w="You're one second old The doctor drops you Up Everyone screams Only two people aren't surprised Your mom And the man in the corner in iron boots He's got his father's feet"
M(HW,0,_w,_w,1.0,.1,.1);M(VR,30,'Everyone screams','Everyone screams',1.05,.02,.06);M(SS,0,"Only two people aren't surprised","Only two people aren't surprised",1.05,.05,.3);M(RT,24,"In fourteen years, you'll take your boots off","And you'll ask your mom to let go",1.25,.5,.1);M(FD,0,'But right now, somebody needs a ladder','But right now, somebody needs a ladder',1.05,.02,.3);M(LF,2,'And your mom told you everyone does','And your mom told you everyone does',1.1,.05,.12)