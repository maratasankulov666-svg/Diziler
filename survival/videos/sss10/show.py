# Строки сценария на всех языках: python3 show.py NN regex  (без regex: только английский)
import sys,re,glob
A=sys.argv[1];R=sys.argv[2] if len(sys.argv)>2 else None
d=glob.glob(A+'_*')[0];M=open(d+'/more.txt').read().rstrip('\n').split('\n');i=0
for r in open(d+'/script.txt'):
    m=re.match(r'([A-Z]): (\[.*?\]) (.*)',r)
    if not m:
        if r.strip() and not R:print(r.split(' | ')[0].strip() if r.startswith('# '+A) else r.strip())
        continue
    en=m[3].split(' | ')[0]
    if not R:print(m[1],m[2],en)
    elif re.search(R,en):print(m[3],'|',M[i])
    i+=1
