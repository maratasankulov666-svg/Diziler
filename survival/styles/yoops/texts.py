# -*- coding: utf-8 -*-
# Тексты канала YOOPS на 7 языках → yoops_texts.html (кнопки «Копировать»)
import html
T=[
('🇬🇧 Английский (основной)', 'Yoops is YOU.\nOne impossible thing happens… and everything goes wrong. 👀'),
('🇷🇺 Русский', 'Yoops — это ТЫ.\nСлучается одна невозможная вещь… и всё идёт не так. 👀'),
('🇪🇸 Испанский', 'Yoops eres TÚ.\nPasa una cosa imposible… y todo sale mal. 👀'),
('🇩🇪 Немецкий', 'Yoops, das bist DU.\nEtwas Unmögliches passiert… und alles geht schief. 👀'),
('🇮🇹 Итальянский', 'Yoops sei TU.\nSuccede una cosa impossibile… e va tutto storto. 👀'),
('🇫🇷 Французский', "Yoops, c'est TOI.\nUne chose impossible arrive… et tout part de travers. 👀"),
('🇧🇷 Португальский', 'Yoops é VOCÊ.\nAcontece uma coisa impossível… e dá tudo errado. 👀')]
B=[('Название канала (одинаковое на всех языках)','Yoops'),('Ник (адрес канала)','YoopsTV'),('Запасной ник, если первый не дадут','YoopsStories')]+[('Описание: '+a,b) for a,b in T]+[('Ключевые слова канала (через запятую)','yoops, what if, what if story, animated story, animation, cartoon, funny animation, what if you, story animation, что если, y si, et si, was wäre wenn, e se')]
h='<!doctype html><html lang=ru><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Yoops: тексты канала</title><style>body{font:17px/1.45 system-ui;margin:0;padding:16px;background:#f3eeff;color:#2c0865;max-width:720px;margin:auto}section{background:#fff;border-radius:14px;padding:14px;margin:14px 0}h2{font-size:17px;margin:0 0 8px}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0 0 12px}button{font:600 17px system-ui;width:100%;padding:13px;border:0;border-radius:10px;background:#ffc62e;color:#2c0865}</style><h1>Yoops: тексты канала</h1>'
for a,b in B:
    assert len(b)<=1000,(a,len(b))
    h+=f'<section><h2>{html.escape(a)}</h2><pre>{html.escape(b)}</pre><button>Копировать</button></section>'
h+='''<script>document.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const p=b.previousElementSibling;try{await navigator.clipboard.writeText(p.textContent)}catch{const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy')}b.textContent='Скопировано ✓';setTimeout(()=>b.textContent='Копировать',1500)})</script></html>'''
open('out/yoops_texts.html','w').write(h)
