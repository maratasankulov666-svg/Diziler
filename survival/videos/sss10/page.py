# Все сценарии одной страницей для телефона: python3 page.py → scripts.html (русский, кнопками включаются английский и итальянский)
import re,glob,html,order
TG={'nurse':'Медсестра','judge':'Судья','doctor':'Врач','tour guide':'Экскурсовод','mayor':'Мэр','guard':'Охранник','boy':'Мальчик','muffled boy':'Голос за стеной','small child':'Ребёнок','old woman':'Старушка','baby dragon voice':'Пуговка','news voice':'Диктор'}
e=html.escape;nav='';body=''
for f in sorted(glob.glob('[0-9][0-9]_*/script.txt')):
    R=open(f).read().split('\n');t=R[0][2:].split(' | ');n=t[0][:2];t[0]=t[0][3:];why,_,rl=R[1][2:].partition('N рассказчик');NM=dict(re.findall(r'\b([A-Z]) ([^,]+?)(?:,|$|\n)',re.sub(r'\([^)]*\)','',rl)))
    nav+=f'<a href="#v{n}">{int(n)}. {e(t[1])}</a>';body+=f'<section id="v{n}"><h1>{int(n)}. {e(t[1])}</h1><p class="en">{e(t[0])}</p><p class="it">{e(t[2])}</p><p class="why">{e(why.strip())}</p>'
    L,S=order.order(f[:-11])
    for c,h,x in S:
        body+=f'<h2>{e(h)}</h2>'
        for j in x:
            l=L[j];en,ru,it=[e(q) for q in l[2:5]];w=re.sub(r'(?<= )(пенни|стоун|прайс|слива|бисквит|норд|колосс|уиллоу|рихтер|финч|пип|макс|орсон)\b',lambda q:q[0].capitalize(),NM.get(l[0],'').strip().capitalize()) if l[0]!='N' else ''
            for k,v in TG.items():
                if l[0]!='N' and re.search(r'\b'+k+r'\b',l[1]):w=v
            body+=f'<div class="{"say" if w else ""}">{f"<b>{e(w)}</b>" if w else ""}<p>{ru}</p><p class="it">{it}</p><p class="en">{en}</p></div>'
    body+='</section>'
open('scripts.html','w').write('''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yoops: 10 сценариев по 20 минут</title><style>
body{font:18px/1.5 system-ui,sans-serif;max-width:700px;margin:auto;padding:16px 16px 60px;color:#221338;background:#fff}
.bar{z-index:2;position:sticky;top:0;background:#fff;padding:10px 0;border-bottom:1px solid #ddd3ee;display:flex;gap:18px;font-size:16px}.bar input{width:20px;height:20px;vertical-align:-4px}
nav a{display:block;padding:9px 0;color:#5a2ca0;text-decoration:none;border-bottom:1px solid #eee7f7}h1{font-size:25px;line-height:1.25;margin:56px 0 8px;scroll-margin-top:66px}h2{font-size:18px;color:#b3261e;margin:30px 0 8px}
p{margin:0 0 4px}div{margin:0 0 13px}.say{padding-left:14px;border-left:3px solid #c9b3ec}.say b{color:#5a2ca0;font-size:15px}.it,.en{color:#6b5f7d;font-size:16px;display:none}.IT .it,.EN .en{display:block}.why{color:#6b5f7d;margin-top:8px}
</style><body><h1 style="margin-top:8px">10 сценариев по 20 минут</h1><div class="bar"><label><input type="checkbox" onchange="document.body.classList.toggle('IT',this.checked)"> итальянский</label><label><input type="checkbox" onchange="document.body.classList.toggle('EN',this.checked)"> английский</label></div><nav>'''+nav+'</nav>'+body+'</body></html>')
