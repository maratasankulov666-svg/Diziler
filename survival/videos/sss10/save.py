# Лучшие дубли → в репозиторий: python3 save.py <папка записей> [языки] → NN_*/voice/<язык>/<пачка>.opus (моно 64 кбит) + words.json (слова со временем). Берёт только проверенные (есть .json)
import sys,os,json,glob,subprocess
H=os.path.dirname(os.path.abspath(__file__));V=sys.argv[1];LG=sys.argv[2:] or['en','it','ru','es','de','fr','pt']
for l in LG:
    n=m=0
    for d in sorted(glob.glob(H+'/[0-9][0-9]_*')):
        G=json.load(open(d+'/packs.json'));o=f'{d}/voice/{l}';W={}
        for j in range(len(G)):
            m+=1;T=[(json.load(open(f)),f) for f in sorted(glob.glob(f'{V}/{os.path.basename(d)[:2]}/{l}/{j:02d}_[0-9].json'))]
            if not T:continue
            q,f=max(T,key=lambda x:(round(min(x[0]['lines']),1)-max(0,x[0]['ratio']-1.1)*3,x[0]['score']));n+=1;W[j]=dict(take=int(f[-6]),score=q['score'],dur=q['dur'],words=q['words'])
            r=f'{o}/{j:02d}.opus';os.makedirs(o,exist_ok=True);old=json.load(open(o+'/words.json')).get(str(j),{}).get('take') if os.path.exists(o+'/words.json') and os.path.exists(r) else None
            if old!=W[j]['take']:subprocess.run(['ffmpeg','-v','error','-y','-i',f[:-5]+'.ogg','-c:a','libopus','-b:a','64k','-application','audio',r],check=True)
        if W:json.dump(W,open(o+'/words.json','w'),ensure_ascii=False,separators=(',',':'))
    print(l,n,'из',m)
