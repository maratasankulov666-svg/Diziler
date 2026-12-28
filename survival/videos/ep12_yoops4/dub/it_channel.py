# Версия для итальянского канала из готовой серии: python3 it_channel.py <папка с ep.mp4, ep12_it.mp3, it_pieces.json> [с сек] [длина]
# субтитры IT (цвет по герою) + плашки глав + другой кадр и цвет + дорожка IT. Кодирование четырьмя кусками.
import sys,json,re,os,subprocess as sp
D=os.path.abspath(sys.argv[1]);H=os.path.dirname(os.path.abspath(__file__));F=os.path.abspath(H+'/../../../styles/yoops/src')
L=[l for l in open(H+'/../script.txt') if re.match(r'^(## \d+|[A-Z][A-Z0-9]*: ?\[)',l)];who=[];sc={}
for l in L:
    if l[0]=='#':sc[int(l.split()[1])]=len(who)
    else:who.append(l.split(':')[0])
CH={1:'',3:'LA CITTÀ DEI NUMERI',6:'SETTE ANNI. LA SCUOLA',10:'ROCCO',12:'IL PONTE',14:'LA CANTINA DELLA TORRE',17:'IL TURNO DI NOTTE',19:'VITA DA 999',22:'QUARANTA GUARDIE',24:'IL GIORNO DELLA CITTÀ',26:'LA TORRE',29:'CHI BUSSA?'}
COL=dict(N='&H00FFFFFF',Y='&H0033E1FF',M='&H00C9A0FF',G='&H007FE88A',O='&H00FFD08A',V='&H005A78FF')
P=json.load(open(D+'/it_pieces.json'));N=max(p[0] for p in P)+1
assert N==len(who),(N,len(who))
at={p[0]:p[2] for p in reversed(P)}
t=lambda s:f'{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}'
def split(s,m=34):
    o=[];c=''
    for w in s.split():
        if c and (len(c)+len(w)+1>m or re.search(r'[.!?…]["»]?$',c) and len(c)>12):o.append(c);c=w
        else:c=(c+' '+w).strip()
    return o+[c] if c else o
ev=[]
for k,(i,q,a,b,s) in enumerate(P):
    b=max(b,a+.3);C=split(s);n=sum(map(len,C));u=a
    nx=P[k+1][2] if k+1<len(P) else b+1
    for j,c in enumerate(C):
        v=u+(b-a)*len(c)/n;e=v if j<len(C)-1 else min(max(nx,v),v+.35)
        ev.append(f"Dialogue: 0,{t(u)},{t(e)},S,,0,0,0,,{{\\c{COL.get(who[i],'&H00FFFFFF')}\\fscx82\\fscy82\\t(0,90,\\fscx100\\fscy100)}}{c}");u=v
chap=[]
for s,n in CH.items():
    a=max(0,at[sc[s]]-.2) if s>1 else 0;chap.append((a,n or 'TRIPLO ZERO'))
    if n:ev.append(f'Dialogue: 1,{t(a)},{t(a+2.6)},C,,0,0,0,,{{\\move(-700,120,70,120,0,260)\\fad(0,220)}} {n} ')
q=at[sc[4]]-3.2;ev.append(f'Dialogue: 1,{t(q)},{t(q+3)},C,,0,0,0,,{{\\pos(70,120)\\fad(150,200)}} E TU? 0, 500 O 999? SCRIVILO! ')
open(D+'/it.ass','w').write(f'''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: S,Titan One,66,&H00FFFFFF,&H00FFFFFF,&H00180C20,&H80000000,0,0,0,0,100,100,0,0,1,6,2,2,80,80,46,1
Style: C,Titan One,58,&H00201020,&H00FFFFFF,&H0033D6FF,&H0033D6FF,0,0,0,0,100,100,1,0,3,14,0,7,70,70,120,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''+'\n'.join(ev))
open(D+'/capitoli.txt','w').write('\n'.join(f'{int(a//60)}:{int(a%60):02d} {n.capitalize()}' for a,n in chap))
dur=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',D+'/ep.mp4']));S=float(sys.argv[2]) if len(sys.argv)>2 else 0;T=float(sys.argv[3]) if len(sys.argv)>3 else dur-S
VF=f"crop=1846:1038:37:0,scale=1920:1080:flags=lanczos,eq=contrast=1.03:saturation=1.10,colorbalance=rm=.03:bm=-.03,ass={D}/it.ass:fontsdir={F}"
n=int(os.environ.get('K',4));X=round(T*25/n)/25;ps=[]
for k in range(n):
    a=S+k*X;d=X if k<n-1 else T-k*X+.5
    ps.append(sp.Popen(['ffmpeg','-v','error','-y','-ss',f'{a:.3f}','-to',f'{a+d-.005:.3f}','-copyts','-i',D+'/ep.mp4','-an','-vf',VF+',setpts=PTS-STARTPTS','-r','25','-c:v','libx264','-preset','veryfast','-crf','19','-threads','2' if n>1 else '4','-pix_fmt','yuv420p',f'{D}/c{k}.mp4']))
assert not any(p.wait() for p in ps)
open(D+'/l.txt','w').write('\n'.join(f"file 'c{k}.mp4'" for k in range(n)))
sp.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',D+'/l.txt','-ss',str(S),'-i',D+'/ep12_it.mp3','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-map_metadata','-1','-metadata:s:a:0','language=ita','-shortest','-movflags','+faststart',D+'/000_ITALIANO_1080p.mp4'])
print('ok',S,T)
