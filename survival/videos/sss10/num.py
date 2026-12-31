import sys,re,glob
for A in sys.argv[1:]:
    d=glob.glob(A+'_*')[0];i=0;o=[]
    for r in open(d+'/script.txt'):
        if r.startswith('## '):o.append('\n#'+r[3:].split()[0]+' ')
        m=re.match(r'([A-Z]): (\[.*?\]) (.*)',r)
        if m:o.append(f"{i}:{' '.join(m[3].split(' | ')[0].split()[:3])};");i+=1
    print('==',A,' '.join(o))
