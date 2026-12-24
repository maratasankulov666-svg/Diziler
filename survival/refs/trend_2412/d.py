import sys,re,subprocess,json,concurrent.futures as C
def f(i):
    h=subprocess.run(['curl','-sL','--max-time','25','-A','Mozilla/5.0 (X11; Linux x86_64) Chrome/130','-H','Accept-Language: en-US','-H','Cookie: SOCS=CAI','https://www.youtube.com/watch?v='+i+'&hl=en'],capture_output=True,text=True).stdout
    g=lambda p:(re.search(p,h) or [0,''])[1]
    return i,g(r'"(?:publishDate|uploadDate)":"([^"]+)')or g(r'"dateText":\{"simpleText":"([^"]+)'),g(r'"viewCount":"(\d+)'),g(r'subscriberCountText":.*?"simpleText":"([^"]+)')
with C.ThreadPoolExecutor(2) as p:
    for r in p.map(f,sys.argv[1:]):print(*r,sep=' | ')
