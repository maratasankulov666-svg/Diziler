# Проверка записей распознаванием: python3 asr.py <папка записей> [loop]. Рядом с каждой записью кладёт .json (слова со временем, доля совпавших слов по репликам); слабые печатает
import sys,os,json,re,time,glob,subprocess,unicodedata,numpy as np
from difflib import SequenceMatcher
sys.stdout.reconfigure(line_buffering=True);OUT=sys.argv[1];LOOP='loop' in sys.argv;_a=sys.argv;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/../ep13_sss/dub'];from letters import say
s=open(H+'/rec.py').read().split('def price')[0].replace('from fish_tts import speak;','');exec(s)
from num2words import num2words
norm=lambda s:re.sub(r'[^\w]','',unicodedata.normalize('NFKC',s.lower()).replace('ё','е'))
def toks(l,t):
    t=say(l,t) if l!='en' else t;t=re.sub(r'(?<=\d)[.,\s](?=\d{3})','',t);t=re.sub(r'(\d+)\s*%',r'\1 percent',t)
    t=re.sub(r'\d+',lambda m:' '+num2words(int(m[0]),lang='pt_BR' if l=='pt' else l)+' ',t);return [norm(w) for w in re.split(r"[\s\-—–'’…]+",t) if norm(w)]
def score(l,ws,S):
    A=[x for w in ws for x in toks(l,w[2])];A=[c for w in A for c in w];Bk=[(c,k) for k,x in enumerate(S) for w in toks(l,x) for c in w];hit=np.zeros(len(S));cnt=np.zeros(len(S)) # по буквам: слитное/раздельное написание не важно
    for _,k in Bk:cnt[k]+=1
    for a,b,n in SequenceMatcher(None,A,[c for c,_ in Bk],autojunk=False).get_matching_blocks():
        if n>2:
            for j in range(b,b+n):hit[Bk[j][1]]+=1
    return hit.sum()/max(1,cnt.sum()),(hit/np.maximum(cnt,1)).round(2).tolist(),len(A)/max(1,len(Bk))
m=None
while 1:
    P={os.path.basename(os.path.dirname(f))[:2]:packs(f) for f in glob.glob(H+'/[0-9][0-9]_*/script.txt')};n=0
    F=sorted(glob.glob(OUT+'/[0-9][0-9]/*/[0-9][0-9]_[0-9].ogg'),key=lambda f:(LG.index(f.split('/')[-2]),f[-5],f))
    for f in F:
        o=f[:-4]+'.json'
        if os.path.exists(o):continue
        v,l,b=f.split('/')[-3:];L,G=P[v];S=[L[i][3][l] for i in G[int(b[:2])]];n+=1
        if m is None:
            from faster_whisper import WhisperModel;m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').copy();best=None
        for kw in(dict(beam_size=2),dict(beam_size=4,vad_filter=True)):
            sg,_=m.transcribe(a,language=l,word_timestamps=True,condition_on_previous_text=False,**kw);ws=[[round(w.start,2),round(w.end,2),w.word.strip()] for q in sg for w in q.words];sc=score(l,ws,S)
            if best is None or sc[0]>best[1][0]:best=(ws,sc)
            if sc[0]>.9:break
        ws,(sc,h,r)=best;d=dict(dur=round(len(a)/16000,2),score=round(sc,3),lines=h,ratio=round(r,2),words=ws,text=S);json.dump(d,open(o,'w'),ensure_ascii=False)
        low=[f'{S[k][:60]} ({h[k]})' for k in range(len(S)) if h[k]<.6];print(v,l,b[:4],d['score'],d['ratio'],d['dur'],'  СЛАБО: '+' | '.join(low) if low or sc<.85 or r>1.15 else '');break # после каждой записи список заново: язык раньше — важнее
    if n==0:
        if not LOOP:break
        time.sleep(15)
