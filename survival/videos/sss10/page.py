# Все сценарии одной страницей для телефона: python3 page.py → scripts.html (русский, кнопками включаются английский и итальянский)
import re,glob,html
e=html.escape;nav='';body=''
for f in sorted(glob.glob('[0-9][0-9]_*/script.txt')):
    R=open(f).read().split('\n');t=R[0][2:].split(' | ');n=t[0][:2];t[0]=t[0][3:];why,_,rl=R[1][2:].partition('N рассказчик');NM=dict(re.findall(r'\b([A-Z]) ([^,]+?)(?:,|$|\n)',re.sub(r'\([^)]*\)','',rl)))
    nav+=f'<a href="#v{n}">{int(n)}. {e(t[1])}</a>';body+=f'<section id="v{n}"><h1>{int(n)}. {e(t[1])}</h1><p class="en">{e(t[0])}</p><p class="it">{e(t[2])}</p><p class="why">{e(why.strip())}</p>'
    for r in R[2:]:
        if r.startswith('## '):body+=f'<h2>{e(re.sub(r"^## [0-9]+ ","",r))}</h2>'
        m=re.match(r'([A-Z]): \[.*?\] (.*)',r)
        if m:
            en,ru,it=[e(x) for x in m[2].split(' | ')];w=NM.get(m[1],'').strip().capitalize() if m[1]!='N' else '';body+=f'<div class="{"say" if w else ""}">{f"<b>{e(w)}</b>" if w else ""}<p>{ru}</p><p class="it">{it}</p><p class="en">{en}</p></div>'
    body+='</section>'
open('scripts.html','w').write('''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yoops: 10 сценариев SSS</title><style>
body{font:18px/1.5 system-ui,sans-serif;max-width:700px;margin:auto;padding:16px 16px 60px;color:#221338;background:#fff}
.bar{z-index:2;position:sticky;top:0;background:#fff;padding:10px 0;border-bottom:1px solid #ddd3ee;display:flex;gap:18px;font-size:16px}.bar input{width:20px;height:20px;vertical-align:-4px}
nav a{display:block;padding:9px 0;color:#5a2ca0;text-decoration:none;border-bottom:1px solid #eee7f7}h1{font-size:25px;line-height:1.25;margin:56px 0 8px;scroll-margin-top:66px}h2{font-size:18px;color:#b3261e;margin:30px 0 8px}
p{margin:0 0 4px}div{margin:0 0 13px}.say{padding-left:14px;border-left:3px solid #c9b3ec}.say b{color:#5a2ca0;font-size:15px}.it,.en{color:#6b5f7d;font-size:16px;display:none}.IT .it,.EN .en{display:block}.why{color:#6b5f7d;margin-top:8px}
</style><body><h1 style="margin-top:8px">10 сценариев, серия SSS</h1><div class="bar"><label><input type="checkbox" onchange="document.body.classList.toggle('IT',this.checked)"> итальянский</label><label><input type="checkbox" onchange="document.body.classList.toggle('EN',this.checked)"> английский</label></div><nav>'''+nav+'</nav>'+body+'</body></html>')
