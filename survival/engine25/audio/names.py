# names.py w2 — каких звуков из ev_<часть>.json нет ни в cues10, ни в fx11, ни в fx12
import json,re,sys,os
H=os.path.dirname(os.path.abspath(__file__))+'/';E=json.load(open(H+f'ev_{sys.argv[1]}.json'));s=''.join(open(H+f).read() for f in('cues10.py','fx11.py','fx12.py'));print('нет:',*sorted({f[0] for e in E for f in e['fx'] if f[0]!='silence' and not re.search(r'\b'+f[0]+r'\s*=',s)}))
