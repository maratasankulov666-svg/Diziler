import os,sys;os.environ['GS']='20';sys.path.insert(0,'../../season1');from mixkit import *
auto(.2);SN=.85;GO=2.4;BR=7.9;IN=11.0;TH=15.35;HT=15.68;JO=19.7;TV=23.0;GV=40.0;PC=46.3
heart(.15,.4);heart(.6,.5);whoosh(SN-.1,.4,.5,300,4200);P('sfx100v2_wood_01',SN,.4,-.1,1.2);sub(SN,.4,50,.7)
hp=[1.5+i/1.9 for i in range(2)]+[(i+1)/2.1 for i in range(5,17)]+[(i+1)/2.1 for i in range(20,24)]
for a in hp:P('sfx100v2_footstep_wet_01',a,.3,-.1,.7,.25);P('hit_02',a,.12,0,.6,.2)
for i in range(18):P('sfx100v2_footstep_01',2.5+.3*i,.14,.15,1.2,.15)
wind(0,IN,.05,.3,.3,300,2300);whoosh(GO-.2,.5,.3,300,4000)
P('bfh1_wood_breaking_01',BR,.7,.1,1.1);sub(BR,.5,45,.9);P('cute_03',8.45,.2,.2);pop(9.55,.2)
whoosh(IN-.25,.5,.3,300,4000);P('sfx100v2_door_01',IN+.05,.5,-.3);loopf('sfx100v2_loop_machine_01',IN+.3,END if 0 else 45,.012,1,.5,1)
whoosh(TH-.05,.35,.4,400,5000);P('hit_02',HT,.6,.1,.8);P('sfx100v2_footstep_wet_02',HT+.02,.5,.1);sub(HT,.5,48,.8);P('metal_08',HT+.35,.2,.1,1.3,.2)
P('paper_02',17.6,.25,-.2);heart(18.6,.3);heart(19.2,.4)
chord(JO,(523,659,784,1047,1319),.09,.09);[ding(JO+.15+.1*i,1568+(i*331)%1300,.05,-.3+.06*i,6) for i in range(10)];whoosh(JO-.1,.9,.25,200,5000)
P('switch_01',TV,.4,.4);loopf('sfx100v2_air_02',TV,25.2,.05,1,.05,.5)
pop(36.05,.3);P('stones_01',36.45,.3,.1,1.5,.15);P('stones_01',36.85,.15,.1,1.6,.1)
ding(GV,784,.06,0,4);[P('plop_01',39.9+.91*i,.13,.2,1.4+.05*(i%3),.2) for i in range(14)]
for i in range(5):P('sfx100v2_footstep_wood_01',42.25+.17*i,.2,-.2,1.2,.12)
P('sfx100v2_footstep_wet_02',43.1,.4,-.3,.9);[P('sfx100v2_footstep_wet_01',44.7+.2*i,.3,.1,1.1,.15) for i in range(4)]
[ding(PC+.55*i,880,.07 if i<3 else .035,0,14) for i in range(15)];drone(PC,D-.05,.04,49)
[pop(49.2+.33*i,.1) for i in range(7)];chord(52.1,(587,784),.06,.06);[heart(52.2+.55*i,.35+.06*i) for i in range(5)]
finish([mus(S_,0,GO,14.9,.085,.15,.1),mus(H_,0,JO,45.8,.075,.5,.5)])
