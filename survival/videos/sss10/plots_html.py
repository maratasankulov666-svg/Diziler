import re,html
s=open('PLOTS.md').read();o=[]
for l in s.split('\n'):
    l=html.escape(l);l=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',l)
    if l.startswith('# '):o.append(f'<h1>{l[2:]}</h1>')
    elif l.startswith('## '):o.append(f'<h2>{l[3:]}</h2>')
    elif l.startswith('EN: '):o.append(f'<p class=en>{l[4:]}</p>')
    elif l.startswith('RU: '):o.append(f'<p class=ru>{l[4:]}</p>')
    elif l.startswith('Жанр'):o.append(f'<p class=g>{l}</p>')
    elif l:o.append(f'<p>{l}</p>')
open('plots.html','w').write('''<!DOCTYPE html><html lang=ru><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Yoops: 10 сюжетов</title><style>body{font:18px/1.55 system-ui,sans-serif;max-width:680px;margin:0 auto;padding:20px 18px 60px;background:#fff;color:#1c1c1c}h1{font-size:28px;line-height:1.2}h2{font-size:24px;margin:48px 0 8px;padding-top:20px;border-top:2px solid #ddd}.en{color:#666;margin:0;font-size:16px}.ru{font-weight:700;margin:4px 0 8px}.g{color:#7a3db8;font-size:16px;margin:0 0 12px}@media(prefers-color-scheme:dark){body{background:#151515;color:#eee}h2{border-color:#444}.en{color:#aaa}.g{color:#c79bf0}}</style>'''+'\n'.join(o))
