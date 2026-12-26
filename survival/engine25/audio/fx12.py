# ОБЩИЕ ЗВУКИ эпизода 12 «000» (cues_wN.py). Основа — fx11
_a,_b=open(H+'/fx11.py').read().split("exec('STOPS=[]'+_post)",1);exec(_a)
def fanf(a,g=1):[tone(a+o,f,d,.05*g,2.2,p,.4,.004,(1,.7,.55,.4,.25,.15)) for o,f,d,p in((0,523,.2,-.3),(.13,659,.2,.1),(.26,784,.2,.3),(.4,1046,.9,0),(.4,784,.9,-.4),(.4,659,.9,.4))]
def reel(a,g=1):[P('switch_01',a+i*.045,.09*g,.3*(-1)**i,1.5+.03*i) for i in range(20)];tone(a,[300,900],.9,.012*g,1,0,.1)
def orbhum(a,g=1):tone(a,[180,240,330],1.5,.045*g,.8,0,.5,.03,(1,.5,.35,.2));shimmer(a+.2,.5*g)
FX.update(tink=lambda a,g=1:(tone(a,2093,1.8,.09*g,2.6,0,.7,0,(1,.5,.35,.2)),tone(a,3140,1.2,.03*g,4,0,.6)))
FX.update(flick=lambda a,g=1:(P('switch_01',a,.4*g,0,.8),P('sfx100v2_wood_hit_02',a+.02,.4*g,0,1.5,.4),sub(a,.6*g,55,.6)))
FX.update(cute=lambda a,g=1:cute(a,3,1.2*g),sad=lambda a,g=1:[tone(a+i*.24,f,.3,.04*g,2,0,.2,.04,(1,.8,.6,.5,.3)) for i,f in enumerate((392,370,349,311))],trainwh=lambda a,g=1:[(tone(a+o,f,d,.035*g,.8,.2,.5,.01,(1,.6,.4,.3))) for o,d in((0,.35),(.45,.9)) for f in(466,587,698)],whale=lambda a,g=1:(tone(a,[190,330,240,150],1.7,.09*g,.5,0,.6,.03,(1,.5,.25)),tone(a+.2,[520,760,430],1.2,.02*g,.8,.3,.6,.05)),zip=lambda a,g=1:tone(a,[500,1700],.22,.03*g,2,.2,.1))
FX.update(reel1=lambda a,g=1:([P('metal_03',a+i*.16,.1*g,.2*(-1)**i,1.3) for i in range(5)],creak(a,.3*g,1.2)),rustle=lambda a,g=1:rustle(a,2.2*g,5),shutter=lambda a,g=1:(P('switch_01',a,.3*g,0,1.2),P('switch_01',a+.07,.2*g,0,1.6),noise(a+.05,.5,.02*g,2000,8000)))
FX.update(balloonpop=lambda a,g=1:(P('bfh1_glass_hit_01',a,.12*g,0,.7),noise(a,.16,.5*g,200,6000,0,.002),sub(a,.4*g,95,.15)),clap1=lambda a,g=1:(noise(a,.09,.5*g,700,5000,0,.002),P('hit_03',a,.3*g,0,1.5,.4),sub(a+.02,.5*g,48,1.0)))
FX.update(stones=V('stones_01',.32,.9),toll=lambda a,g=1:toll(a,g),yawn=lambda a,g=1:tone(a,[240,330,260,170],1.0,.05*g,.6,0,.2,.03,(1,.6,.4,.3)),march=lambda a,g=1:([brassh(a+i*1.15,.6*g) for i in range(2)],[(sub(a+i*.55,.4*g,70,.2),P('hit_03',a+i*.55,.16*g)) for i in range(7)]))
FX.update(cash=lambda a,g=1:(P('key_open_01',a,.2*g),ding(a+.12,1.6*g,1568),[P('paper_03',a+.1+i*.12,.08*g,.4*(-1)**i,1.8,.1,.12) for i in range(9)]),elevator=lambda a,g=1:(ding(a,1.1*g,880),noise(a+.15,.8,.06*g,150,900,0,.2),P('metal_02',a+.9,.08*g)),
 knock=lambda a,g=1:[(P('sfx100v2_wood_hit_02',a+i*.3,.3*g,0,.75,.3),sub(a+i*.3,.25*g,80,.2)) for i in range(3)],paper=V('paper_02',.3,1.2),sneeze=lambda a,g=1:(noise(a-.5,.45,.07*g,400,2400,0,.35),noise(a,.35,.3*g,500,5000,0,.01),P('spit_03',a,.3*g,0,.9)),
 spoonstir=lambda a,g=1:[P('dishes_01',a+i*.42,.05*g,.2*(-1)**i,1.8,.2,.15) for i in range(5)],twist=lambda a,g=1:(P('spring_03',a,.2*g,.1,1.1),creak(a,.5*g,1.4),tone(a,[400,900,1500],.45,.03*g,2,.1,.2)),wood=V('sfx100v2_wood_hit_02',.26,1.1))
FX.update(orbhum=orbhum,touch=lambda a,g=1:(P('plop_02',a,.16*g,0,1.3),tone(a,[520,880],.5,.05*g,5,0,.5)),fanfare=fanf,reel=reel,boom=lambda a,g=1:boom(a,1.3*g),bodyfall=lambda a,g=1:(P('hit_03',a,.34*g,0,.8),P('paper_02',a,.2*g),sub(a,.35*g,70,.25)),
 city=lambda a,g=1:(noise(a,2.4,.05*g,200,1400,0,.3),P('bell_02',a+.5,.05*g,.5,1.3,.4)),crack=lambda a,g=1:(crack(a,1.4*g),P('stones_01',a+.15,.3*g,.2,.8),rumble(a,.8*g,1.4)),
 cupdrop=lambda a,g=1:(P('bfh1_glass_breaking_01',a,.42*g,-.3,1.2,.2),P('splash_01',a,.2*g,-.3,1.4)),doorbang=lambda a,g=1:(slam(a,1.4*g),P('sfx100v2_wood_hit_02',a+.02,.4*g,0,.8,.3)),
 doorfall=lambda a,g=1:(P('slam_03',a,.55*g,0,.75,.3),P('bfh1_wood_falling_01',a+.03,.34*g,.1),sub(a,.75*g,55,.5),P('dishes_03',a+.25,.06*g,.4)),dustpuff=lambda a,g=1:noise(a,.8,.08*g,300,2200),
 file=lambda a,g=1:[P('paper_03',a+i*.21,.07*g,-.5,2.7,.05,.1) for i in range(6)],groan=lambda a,g=1:P('grunt_02',a,.12*g,.2,.9),grunt=lambda a,g=1:P('grunt_01',a,.22*g,.2,1.0),
 hum=lambda a,g=1:(tone(a,[110,116,110],1.1,.06*g,.8,0,.4,.05,(1,.7,.6,.5,.3)),tone(a,[1500,2300,1500],.9,.012*g,1,.2,.6,.05)),knees=lambda a,g=1:[(P('hit_03',a+o,.24*g,p,.75),sub(a+o,.3*g,66,.25)) for o,p in((0,-.4),(.09,.4),(.17,-.1),(.26,.6))],
 lever=lambda a,g=1:(P('lock_02',a,.3*g,.1,.8),P('metal_03',a+.1,.14*g,.1,.8),P('spring_02',a+.16,.08*g,.1,1.1)),murmur=lambda a,g=1:crowd(a,2.0,1.1*g,0),phonering=lambda a,g=1:ring(a,g),
 run=lambda a,g=1:[P('sfx100v2_footstep_0%d'%(1+i%2),a+i*.15,.14*g,.3*(-1)**i,1.2) for i in range(7)],skid=lambda a,g=1:(tone(a,[1700,1200],.35,.03*g,2,.3,.1,.05,(1,.6,.5)),noise(a,.35,.12*g,600,3500,.3,.02)),
 squeakroll=lambda a,g=1:[tone(a+i*.22,[620+40*(i%2),760],.14,.02*g,5,-.2,.2) for i in range(6)],teeth=lambda a,g=1:[P('switch_01',a+i*.075,.10*g,.2,2.1,.05,.05) for i in range(18)])
exec("exec('STOPS=[]'+_post)"+_b)
