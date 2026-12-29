# Итальянский канал: python3 it_channel.py <папка с ep.mp4, sh.mp4, tracks/, it_pieces.json> → <папка>/out
# Картинка чистая (канал мультиязычный: вшитые субтитры мешали бы другим языкам), дорожка IT вшита, английская вынесена в mp3, субтитры в srt.
import sys,json,re,os,shutil,subprocess as sp
D=os.path.abspath(sys.argv[1]);O=D+'/out';os.makedirs(O,exist_ok=True)
ff=lambda *a:sp.check_call(['ffmpeg','-v','error','-y',*a])
for v,t,o in(('ep','ep11','1_SERIE_ITALIANO_1080p'),('sh','short','2_SHORT_ITALIANO')):
    ff('-i',f'{D}/{v}.mp4','-i',f'{D}/tracks/{t}_it.mp3','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-map_metadata','-1','-metadata:s:a:0','language=ita','-movflags','+faststart',f'{O}/{o}.mp4')
    n='3_SERIE' if v=='ep' else '4_SHORT'
    ff('-i',f'{D}/{v}.mp4','-vn','-c:a','libmp3lame','-b:a','256k',f'{O}/{n}_audio_EN.mp3')
    for l in 'ru es de fr pt'.split():shutil.copy(f'{D}/tracks/{t}_{l}.mp3',f'{O}/{n}_audio_{l.upper()}.mp3')
if os.path.exists(D+'/it_pieces.json'):
    P=json.load(open(D+'/it_pieces.json'));t=lambda s:f'{int(s//3600):02d}:{int(s%3600//60):02d}:{int(s%60):02d},{int(s*1000%1000):03d}'
    def split(s,m=42):
        o=[];c=''
        for w in s.split():
            if c and len(c)+len(w)+1>m:o.append(c);c=w
            else:c=(c+' '+w).strip()
        return o+[c]
    ev=[]
    for i,q,a,b,s in P:
        L=split(s);C=['\n'.join(L[k:k+2]) for k in range(0,len(L),2)];n=sum(map(len,C));u=a;b=max(b,a+.3)
        for c in C:v=u+(b-a)*len(c)/n;ev.append((u,v,c));u=v
    open(O+'/5_SOTTOTITOLI_IT.srt','w').write('\n'.join(f'{k+1}\n{t(a)} --> {t(b)}\n{c}\n' for k,(a,b,c) in enumerate(ev)))
    # главы: начало первой реплики каждой сцены сценария
    at={};[at.setdefault(p[0],p[2]) for p in P];i=0
    for l in open(os.path.dirname(os.path.abspath(__file__))+'/../script.txt'):
        if l[:3]=='## ':
            s=max(0,at.get(i,0)-.2) if i else 0;print(f'{int(s//60)}:{int(s%60):02d}',l[3:].strip())
        elif re.match(r'[A-Z]: ',l):i+=1
