import subprocess as sp,json,sys,os,hashlib,concurrent.futures as cf
def up(f,n,G=None):
    a=['curl','-sS','-m','550','-F','file=@'+f]
    if G:a+=['-H','Authorization: Bearer '+G[0],'-F','folderId='+G[1]]
    for k in range(4):
        r=sp.run(a+[f'https://store{(n+k)%10+1}.gofile.io/contents/uploadfile'],capture_output=True,text=True)
        try:
            d=json.loads(r.stdout);assert d['status']=='ok';d=d['data']
            h=hashlib.md5()
            with open(f,'rb') as q:
                while b:=q.read(1<<22):h.update(b)
            print(os.path.basename(f),'цел' if h.hexdigest()==d['md5'] else 'MD5 НЕ СОВПАЛ',d['downloadPage'],flush=True);return d
        except Exception as e:print(os.path.basename(f),'сбой',r.stdout[:120],r.stderr[:120],flush=True)
F=sys.argv[1:];d=up(F[0],0);G=(d['guestToken'],d['parentFolder'])
with cf.ThreadPoolExecutor(3) as ex:list(ex.map(lambda x:up(x[1],x[0]+1,G),enumerate(F[1:])))
