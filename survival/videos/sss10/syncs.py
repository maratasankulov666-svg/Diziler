# syncs.py <рендер> <дубляж> <буква> [частей] — fin11 (-shortest) может срезать у части 1 кадр: убрать те же мс из дорожек на стыках
import sys,re,wave,subprocess as sp,os,json
R,D,PX=sys.argv[1:4];NP=int(sys.argv[4]) if len(sys.argv)>4 else 10;H=os.path.dirname(os.path.abspath(__file__));N=[];V=[]
for n in range(1,NP+1):
    N.append(round(float(re.search(r'END=([\d.]+)',open(f'{H}/../../engine25/src/words_{PX}{n}.js').read())[1])*25))
    V.append(int(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',f'{R}/e/yoops14_{PX}{n}_1080p.mp4'])))
print(N,V,sum(N)-sum(V))
for l in 'it en ru es de fr pt'.split():
    f=f'{D}/tracks/{l}.wav';w=wave.open(f);r=w.getframerate();p=w.getparams()
    if w.getnframes()<=sum(V)*r//25+10:print(l,'уже');continue
    o=wave.open(f+'.t','wb');o.setparams(p)
    for a,b in zip(N,V):d=w.readframes(a*r//25);o.writeframes(d[:b*r//25*p.nchannels*p.sampwidth])
    o.close();os.replace(f+'.t',f)
P=json.load(open(D+'/it_pieces.json'));e=s=0;off=[]
for a,b in zip(N,V):e+=a;s+=a-b;off.append((e/25,(s-(a-b))/25))
for x in P:
    k=next(z for t,z in off if x[2]<t);x[2]-=k;x[3]-=k
json.dump(P,open(D+'/it_sync.json','w'),ensure_ascii=False)
