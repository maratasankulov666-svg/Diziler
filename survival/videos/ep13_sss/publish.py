# Собирает из publish_ep13.txt и publish_short13.txt страницу publish_sss.html: вкладки, языки, кнопки «Копировать».
# Правки текстов вносить в txt, потом запустить: python3 publish.py
import re, html

RU = '[А-Яа-яЁё]'
CODES = dict(Английский='en', Русский='ru', Испанский='es', Немецкий='de', Итальянский='it', Французский='fr', Португальский='pt', Турецкий='tr', Польский='pl', Индонезийский='id')


def parse(path, kind):
    text = open(path).read()
    out, music = [], None
    for name, block in re.findall(r'══════ (.+?) ══════\n(.*?)(?=\n══════|\Z)', text, re.S):
        if not any(c in name for c in CODES):
            continue  # раздел про обложки
        ru = 'Русский' in name
        items = []
        for title, body in re.findall(r'--- (.+?) ---\n(.*?)(?=\n--- |\Z)', block, re.S):
            lines, spare = body.strip().split('\n'), []
            if 'Запасные для теста:' in lines:
                i = lines.index('Запасные для теста:')
                lines, spare = lines[:i], lines[i + 1:]
            keep, hint = [], []
            for l in lines:
                if re.match(r'\((музыка|music)', l, re.I):
                    keep.append(music)
                elif not ru and l.startswith('(') and re.search(RU, l):
                    hint.append(l.strip('()'))
                else:
                    keep.append(l)
            clean = '\n'.join(keep).strip()
            if title == 'Описание' and music is None:
                music = re.search(r'Music.*?(?=\n\n)', clean, re.S)[0]
            if title == 'Название':
                assert len(clean) <= 100 and '\n' not in clean, (name, clean)
            if not ru and title != 'Теги':
                assert not re.search(RU, clean), (name, title, clean)
            items.append((title, clean, ' '.join(hint)))
            for a in spare:
                m = re.match(r'(.+?) \((.*' + RU + r'.*)\)$', a)
                if m:
                    items.append(('Запасное название для теста', m[1], m[2]))
        flag, lang = name.replace(' (основной)', '').split(' ', 1)
        code = CODES[lang]
        file = (('SSS_ITALIANO_1080p.mp4 (само видео)' if code == 'it' else f'SSS_audio_{code.upper()}.mp3 (аудиодорожка)') if kind == 's' else ('SSS_SHORT_ITALIANO.mp4' if code == 'it' else f'SSS_SHORT_audio_{code.upper()}.mp3'))
        out.append((code, flag, lang, file, items))
    assert len(out) == 10, len(out)
    return out


data = {'s': parse('publish_ep13.txt', 's'), **({'t': parse('publish_short13.txt', 't')} if __import__('os').path.exists('publish_short13.txt') else {})}
e = html.escape
body = ''
for k in data:
    for code, flag, lang, file, items in data[k]:
        body += f'<section id="{k}-{code}" hidden><p class="file">Файл: <b>{file}</b></p>'
        for title, clean, hint in items:
            body += f'<article><header><h2>{title}</h2><button>Копировать</button></header><pre>{e(clean)}</pre>'
            if hint:
                body += f'<p class="hint">Перевод: {e(hint)}</p>'
            body += '</article>'
        body += '</section>'
langs = ''.join(f'<button data-l="{c}">{f} {n}</button>' for c, f, n, _, _ in data['s'])
page = open('publish_template.html').read().replace('@@LANGS@@', langs).replace('@@BODY@@', body)
open('publish_sss.html', 'w').write(page)
print('publish_sss.html', len(page))
