# script.txt → script_ru_en.html для чтения с телефона
import re,html
n=dict(N='',Y='Сын',M='Мама',D='Папа',A='Мия',C='Тренер',P='Полицейский',I='Инспектор',B='Сосед');o=[]
for r in open('script.txt'):
    if r.startswith('# ') and 'АКТ' in r:o.append(f'<h1>{r[2:].strip()}</h1>')
    elif r.startswith('## '):o.append(f'<h2>{r[6:].strip()}</h2>')
    m=re.match(r'([A-Z]): \[.*?\] (.*?) \| (.*)',r)
    if m:w=f'<b>{n[m[1]]}:</b> ' if n[m[1]] else '';o.append(f'<p>{w}{html.escape(m[2])}<br><i>{html.escape(m[3])}</i></p>')
open('script.html','w').write('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Yoops 3</title><style>body{font:18px/1.45 sans-serif;max-width:720px;margin:auto;padding:16px;color:#241040}i{color:#7a5aa8;font-style:normal}h1{color:#c8302a}h2{border-top:2px solid #eadcff;padding-top:12px}</style>'+''.join(o))
