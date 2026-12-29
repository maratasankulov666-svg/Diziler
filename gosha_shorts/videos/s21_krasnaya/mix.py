import os,sys;os.environ['GS']='21';sys.path.insert(0,'../../season1');from mixkit import *
auto(.2);CK=16.4;HM=18.3;HO=46.3;SB=52.45;OU=53.7;C2=D-.42
[heart(.1+.8*i,.4) for i in range(5)];drone(0,4.6,.035,49);P('sfx100v2_door_01',2.55,.45,-.4);wind(2.5,4.6,.05,.1,.5,300,2200)
for i in range(6):P('sfx100v2_footstep_wood_01',2.8+.25*i,.2,-.4+.05*i,1,.15)
P('paper_02',5.72,.25);P('paper_03',6.0,.15);P('paper_03',6.35,.12)
[P('plop_01',.9+1.45*i,.1,.3,1.4,.2) for i in range(10)]
P('hit_02',10.68,.18,0,1.3,.12);[P('sfx100v2_footstep_wood_02',10.6+.27*i,.2,-.2+.08*i,.9,.15) for i in range(5)];P('hit_02',13.58,.18,0,1.1,.12)
loopf('sfx100v2_wood_01',13.75,15.0,.12,.7,.05,.2);P('sfx100v2_wood_02',15.2,.25,.2,1.1);heart(15.5,.5);heart(16.0,.55)
snap(CK,1);sub(CK,1.4,32,1.8);P('slam_03',CK,.35,0,.7);whoosh(CK-.02,.5,.3,300,3000)
[P('switch_01',17.0+.25*i,.12,0,.8,.05) for i in range(3)]
whoosh(HM-.15,1.0,.5,200,6000);chord(HM,(523,659,784,1047,1319,1568),.09,.08);[ding(HM+.1+.08*i,1568+(i*331)%1400,.045,-.4+.06*i,7) for i in range(12)]
wind(20.4,24.5,.03,.2,.5,2000,6000)
for i in range(5):P('sfx100v2_footstep_wood_01',22.8+.18*i,.22,-.3,1.4,.1)
for i in range(4):P('sfx100v2_footstep_wood_02',24.15+.18*i,.22,.3,.8,.12)
pop(26.2,.3);P('cute_03',27.4,.2);heart(30.2,.3);chord(36.4,(659,784,1047),.08,.08)
P('dishes_01',37.95,.35);P('dishes_02',38.3,.2);pop(42.7,.25);P('cute_05',43.6,.25)
hb=1/2.3
for i in range(9):
    P('sfx100v2_footstep_wood_01',HO+hb*i,.45,-.2,.7,.15);P('sfx100v2_footstep_wood_02',HO+hb*i+.05,.35,.2,.8,.15);P('hit_02',HO+hb*i,.18,0,.6,.15)
    if i%2:P('dishes_01',HO+hb*i,.06,.2,1.2,.1)
pop(50.5,.35);snap(SB,.9);chord(SB+.03,(784,988,1175,1568),.06,.1);sub(SB,.4,60,.5)
whoosh(OU-.25,.7,.3,2000,200);drone(OU+.2,C2,.05,46);[P('sfx100v2_loop_machine_01',55.4+.1*i,.1,.1,1.5,.05) for i in range(5)];ding(55.8,440,.08,0,2)
[heart(56.2+.75*i,.35+.08*i) for i in range(3)];P('switch_01',56.9,.2,.4);snap(C2,1);sub(C2,.4,40,.7)
finish([mus(H_,0,6.6,15.3,.07,.8,.5),mus(H_,20,29.4,37.7,.075,.5,.4),mus(Q_,0,18.7,29.2,.05,.1,.4),mus(Q_,16,37.8,53.6,.075,.2,.15)])
