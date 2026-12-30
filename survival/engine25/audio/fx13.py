# ОБЩИЕ ЗВУКИ эпизода 13 «SSS». Основа — fx12. Эпика: braam (медь), choir (хор), ignite (зажигание буквы), launch, moonhit
_c,_d=open(H+'/fx12.py').read().split('exec("exec(',1);exec(_c)
def saw(at,fs,d,g,lp=(200,2200),att=.05,pan=0,rev=.6):
    n=int(d*SR);x=np.arange(n)/SR;y=np.zeros(n)
    for f in fs:
        for dt,k in((-.004,.8),(0,1),(.005,.8)):
            for h in range(1,13):
                if f*h*(1+dt)<9000:y+=k*np.sin(2*np.pi*f*h*(1+dt)*x+h*dt*900)/h
    e=np.minimum(1,x/att)*np.minimum(1,(d-x)/(d*.55));lo,hi=band(y,30,lp[0]),band(y,30,lp[1]);m=np.minimum(1,x/(d*.18))*np.exp(-np.maximum(0,x-d*.18)*1.6/d);y=(lo*(1-m)+hi*m)*e;put(y/np.abs(y).max(),at,g,pan,rev)
def braam(at,g=1,r=1.,d=2.2):saw(at,[55*r,82.4*r,110*r],d,.3*g,(180,1900));saw(at+.01,[164.8*r],d*.8,.08*g,(300,2600),.05,.35);sub(at,.7*g,40*r+6,1.3);P('hit_04',at,.35*g,0,.45,.4);P('slam_03',at,.22*g,0,.5,.4)
def choir(at,d,g=1,fs=(220,261.6,329.6,440)):
    for i,f in enumerate(fs):
        n=int(d*SR);x=np.arange(n)/SR;v=1+.006*np.sin(2*np.pi*(4.8+.3*i)*x+i);ph=2*np.pi*f*np.cumsum(v)/SR;y=sum(np.sin(ph*h)*a for h,a in((1,1),(2,.55),(3,.4),(4,.18),(5,.12)));e=np.minimum(1,x/(.25*d))*np.minimum(1,(d-x)/(.4*d));put(y*e,at,.022*g,(-1)**i*.45,.8)
def riserf(at,d,g=1):n=int(d*SR);x=np.arange(n)/SR;y=band(R.standard_normal(n+4000),400,6000)[:n]*(x/d)**3;put(y/np.abs(y).max(),at,.22*g,0,.3);put(np.sin(2*np.pi*np.cumsum(90+900*(x/d)**3)/SR)*(x/d)**2,at,.05*g,0,.4)
def trainloop(at,d,g,up=True):
    n=int(d*SR);x=np.arange(n)/SR;e=(x/d)**2 if up else np.exp(-x*1.6);y=band(R.standard_normal(n+4000),40,900)[:n];put(y/np.abs(y).max()*e,at,.34*g,0,.2)
    k=0;q=.0
    while q<d:put(Z('metal_02',.7)[:int(.2*SR)],at+q,.10*g*float(np.interp(q,[0,d],[.2,1] if up else [1,.05])),.2*(-1)**k,.3);q+=.13 if k%2==0 else .3;k+=1
FX.update(power=lambda a,g=1:(noise(a,2.2,.30*g,28,170,0,.5,.3),tone(a,[55,58,55,61],2.2,.09*g,.4,0,.5,.06,(1,.8,.6,.5,.4)),[P('sfx100v2_stones_02',a+.3+i*.33,.10*g,.4*(-1)**i,.8,.3) for i in range(4)]),shock=lambda a,g=1:(sub(a,.8*g,40,.9),noise(a,.7,.3*g,60,700,0,.004,.5),whoosh(a+.03,.7,.35*g,90,1800,0,0)),
 carhit=lambda a,g=1:(sub(a,1.1*g,46,.7),P('bfh1_metal_hit_03',a,.75*g,-.1,.55,.25),P('bfh1_metal_falling_01',a+.03,.4*g,.15,.8,.2,1.0),P('bfh1_glass_breaking_01',a+.02,.45*g,.1,1.05,.25),P('slam_03',a,.6*g,0,.6,.3),P('hit_04',a,.6*g,0,.6,.2),noise(a,.35,.35*g,80,3500,0,.002)),
 clank=lambda a,g=1:(P('bfh1_metal_hit_05',a,.4*g,-.2,.6,.3),sub(a,.6*g,52,.4),P('bfh1_metal_falling_02',a+.12,.16*g,.3,1.1,.3)),
 engine=lambda a,g=1:saw(a,[62,93],1.0,.10*g,(200,900),.03,-.2,.1),slowmo=lambda a,g=1:(tone(a,[420,60],1.1,.07*g,1,0,.6,0,(1,.7,.5,.3)),noise(a,1.2,.12*g,60,500,0,.05,.5),sub(a+.1,.5*g,38,1.1)),
 heart=lambda a,g=1:heart(a,1.5*g,1),tick=lambda a,g=1:tick(a,1.5*g,1900),creak1=lambda a,g=1:creak(a,g,1.3),fly=lambda a,g=1:tone(a,[190,225,180,240,200],1.5,.02*g,.8,.3,.1,.05,(1,.8,.7,.5,.4,.3)),
 crack1=lambda a,g=1:(crack(a,.9*g),tone(a,[900,2600],.3,.04*g,6,0,.6),braam(a+.02,.45*g,.9,1.2)),riser=lambda a,g=1:riserf(a,.68,g),
 ignite=lambda a,g=1:(braam(a,.62*g,{1:1,1.15:1.122,1.5:1.335}.get(g,1),2.4 if g>1.3 else 1.0),noise(a,.9,.2*g,120,2600,0,.02,.4),tone(a,[2200,900],.5,.03*g,5,0,.8),choir(a,1.7 if g>1.3 else .7,.9*g,(220,277.2,329.6,440) if g<1.3 else (293.7,370,440,587.3))),
 braam=lambda a,g=1:braam(a,.8*g),bigcrash=lambda a,g=1:(P('bfh1_wood_breaking_01',a,.4*g,0,.7,.2),P('hit_04',a,.45*g,0,.6,.3),P('bfh1_falling_05',a+.05,.35*g,.2,.8),sub(a,.8*g,50,.7),noise(a,.7,.3*g,80,2400,0,.01)),rm=lambda a,g=1:(sub(a,.5*g,34,1.6),noise(a,1.6,.22*g,30,260,0,.3)),
 launch=lambda a,g=1:(sub(a,1.0*g,58,.7),whoosh(a,.9,.6*g,120,4200,-.1,-.5),P('bfh1_metal_hit_03',a,.25*g,0,.8,.3),tone(a+.05,[240,1500],1.1,.03*g,1,-.3,.6),noise(a,.4,.3*g,60,900,0,.004)),
 moonhit=lambda a,g=1:(braam(a,.75*g,1.335,1.6),P('sfx100v2_thunder_01',a,.35*g,0,.8,.6,1.4),[tone(a+.1+i*.07,2093+260*((i*5)%7),.5,.016*g,5,.5*(-1)**i,.8) for i in range(8)],choir(a,1.2,g,(293.7,440,587.3,740))),
 cheer=lambda a,g=1:(crowd(a,2.8,2.0*g,1),crowd(a+.3,2.2,1.2*g,1)),popper=lambda a,g=1:[(P('plop_01',a+o,.3*g,p,1.3),noise(a+o,.3,.2*g,900,7000,p,.003)) for o,p in((0,-.6),(.18,.6),(.42,-.2))],
 trainin=lambda a,g=1:trainloop(a,1.9 if g<1.3 else 2.1,g),trainout=lambda a,g=1:trainloop(a,2.0,g,False),railhum=lambda a,g=1:(tone(a,[330,392,520],2.4,.02*g,.4,0,.8),noise(a,2.5,.07*g,30,160,0,1.2)),
 clinkdrop=lambda a,g=1:[P('bfh1_metal_hit_06',a+o,.2*g*v,.2,1.9,.6) for o,v in((0,1),(.17,.6),(.27,.4),(.34,.25),(.39,.15))],wind=lambda a,g=1:noise(a,1.9,.07*g,200,900,0,.7,.5),
 doorhum=lambda a,g=1:tone(a,[196,196],2.4,.03*g,.5,0,.7,.01,(1,.4,.3)),doorslide=lambda a,g=1:(noise(a,1.0,.12*g,300,2400,0,.3),P('door_close_01',a+1.0,.35*g,0,.7,.5),ding(a-.15,.7*g,784)),
 bell1=lambda a,g=1:bell(a,1.6*g,.9),sweep=lambda a,g=1:(whoosh(a,1.1,.35*g,150,2600,-.9,.9),braam(a+.35,.3*g,.84,1.4)))
exec('exec("exec('+_d)
