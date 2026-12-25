# send.py файл… : пробует gofile (одна папка), litterbox (72ч), temp.sh по кругу; пишет имя+ссылку в links.txt
import subprocess as sp,json,sys,os,time
S='/tmp/claude-0/s/196603641695/scratchpad/';T0=time.time();G={}
def curl(*a,m=1500):
    r=sp.run(['curl','-sS','--connect-timeout','20','-m',str(m),*a],capture_output=True,text=True);return r.stdout.strip()
def gofile(f):
    if 'sv' not in G:
        G['sv']=json.loads(curl('https://api.gofile.io/servers',m=30))['data']['servers'][0]['name']
    a=['-F','file=@'+f]
    if 'tok' in G:a+=['-H','Authorization: Bearer '+G['tok'],'-F','folderId='+G['fol']]
    try:d=json.loads(curl(*a,f"https://{G['sv']}.gofile.io/uploadFile"))
    except Exception:G.pop('sv',None);raise
    assert d['status']=='ok';d=d['data']
    if 'tok' not in G:G.update(tok=d['guestToken'],fol=d['parentFolder'],link=d['downloadPage'])
    return G['link']
def litter(f):
    return curl('-F','reqtype=fileupload','-F','time=72h','-F','fileToUpload=@'+f,'https://litterbox.catbox.moe/resources/internals/api.php')
def temp(f):return curl('-F','file=@'+f,'https://temp.sh/upload')
def buzz(f):return 'https://buzzheavier.com/'+json.loads(curl('-T',f,'https://w.buzzheavier.com/'+os.path.basename(f)))['data']['id']
todo=sys.argv[1:];n=0
while todo and time.time()-T0<6600:
    f=todo[0];n+=1
    for h in (gofile,buzz,temp,litter):
        try:u=h(f)
        except Exception as e:u=type(e).__name__
        ok=u.startswith('https://') and len(u)<200
        print(time.strftime('%T'),h.__name__,os.path.basename(f),u if ok else 'сбой',flush=True)
        if ok:
            open(S+'links.txt','a').write(f'{os.path.basename(f)} {u}\n');todo.pop(0);break
    else:time.sleep(45)
print('НЕ ЗАГРУЖЕНО' if todo else 'ЗАГРУЖЕНО',todo)
