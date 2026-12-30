# Итог: python3 pack_it.py <папка дубляжа> <папка с Yoops_SSS_EN_1080p/720p.mp4 и a.m4a> → <папка дубляжа>/out
# видео с ИТАЛЬЯНСКИМ звуком (картинка без пересжатия), английский и остальные отдельными дорожками, субтитры IT
import sys,json,os,shutil,subprocess as sp
D,F=map(os.path.abspath,sys.argv[1:3]);O=D+'/out';os.makedirs(O,exist_ok=True);ff=lambda *a:sp.check_call(['ffmpeg','-v','error','-y',*a])
for q in('1080p','720p'):
    ff('-i',f'{F}/Yoops_SSS_EN_{q}.mp4','-i',f'{D}/all_it_n.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-map_metadata','-1','-metadata:s:a:0','language=ita','-movflags','+faststart',f'{O}/SSS_ITALIANO_{q}.mp4')
ff('-i',f'{F}/Yoops_SSS_EN_1080p.mp4','-vn','-c:a','libmp3lame','-b:a','256k',f'{O}/SSS_audio_EN.mp3')
for l in 'ru es de fr pt'.split():
    if os.path.exists(f'{D}/tracks/ep13_{l}.mp3'):shutil.copy(f'{D}/tracks/ep13_{l}.mp3',f'{O}/SSS_audio_{l.upper()}.mp3')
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
open(O+'/SSS_sottotitoli_IT.srt','w').write('\n'.join(f'{k+1}\n{t(a)} --> {t(b)}\n{c}\n' for k,(a,b,c) in enumerate(ev)))
sp.call(['ls','-la',O])
