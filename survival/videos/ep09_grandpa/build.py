# script.txt -> script.html (для телефона) + voice.txt (текст озвучки). Время: 200 слов/мин + паузы сцен
import re,html
WPM=200;W={'N':'','D':'Дед','Y':'Ты','O':'Нора','R':'Рекс','T':'Инструктор','A':'Директор / судья','K':'Миссис Келлер','B':'Мальчик','M':'Мужчина','F':'Водитель','C':'Марта, начальница спасателей'}
o=[];v=[];t=0;n=0;toc=[];e=html.escape
f=lambda x:f'{int(x//60)}:{int(x%60):02d}'
for l in open('script.txt').read().splitlines():
    if l.startswith('# '):o.append(f'<h2>{e(l[2:])}</h2>')
    elif l.startswith('## '):
        n+=1;a,b=l[3:].split(' | ');t+=1.2;toc.append((f(t),a));o.append(f'<h3><b>{f(t)}</b> {n}. {e(a)} <i>{b}</i></h3>');v.append(f'\n[{n}]')
    elif l.startswith('@ '):o.append(f'<p class=s>🎬 {e(l[2:])}</p>')
    elif l.startswith('! '):o.append(f'<p class=h>🪝 {e(l[2:])}</p>')
    elif l:
        m=re.match(r'([A-Z]): (.*?) \| (.*)',l);k=W[m[1]];t+=len(m[2].split())/WPM*60
        o.append(f'<div class="l {"d" if k else ""}">'+(f'<small>{k}</small>' if k else '')+f'<p>{e(m[2])}</p><p class=r>{e(m[3])}</p></div>');v.append(f'{m[1]}: {m[2]}')
css='''*{box-sizing:border-box}body{margin:0 auto;max-width:720px;padding:20px 16px 60px;font:17px/1.45 system-ui,sans-serif;background:#fbf7ef;color:#26180f}h1{font-size:25px;line-height:1.2;margin:0 0 6px}h2{margin:44px 0 8px;font-size:20px;color:#5b2a86}h3{margin:32px 0 8px;font-size:18px;border-top:2px solid #e8dcc6;padding-top:14px}h3 b{background:#f3b61f;border-radius:6px;padding:1px 7px;font-size:15px}h3 i{font-weight:400;color:#6d5f50;font-size:15px;font-style:normal;white-space:nowrap}p{margin:0}.s,.h{font-size:15px;padding:8px 10px;border-radius:8px;margin:6px 0}.s{background:#e9eef6}.h{background:#fdeecb}.l{margin:12px 0}.r{color:#6d5f50;font-size:16px}.d{border-left:3px solid #5b2a86;padding-left:10px}small{color:#5b2a86;font-weight:600}'''
head=f'''<h1>What If Your GRANDPA Had Been Secretly Preparing You to Survive for 10 YEARS?</h1><p class=r>А если бы дед 10 лет тайно готовил тебя к выживанию?</p><p style="margin:14px 0">Длина около {round(t/60)} минут. Сверху английский текст, под ним русский перевод. 🎬 что в кадре, 🪝 зачем эта сцена удерживает зрителя. Время примерное, до озвучки.</p>'''
open('script.html','w').write(f'<!doctype html><html lang=ru><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Сценарий: дед</title><style>{css}</style>{head}'+'\n'.join(o))
open('voice.txt','w').write('\n'.join(v).strip()+'\n')
print(f(t),sum(len(x[3:].split()) for x in v if x[1:2]==':'),*toc,sep='\n')
