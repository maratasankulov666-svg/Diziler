# тексты тизера: mkshort.py <файл.json> <выход.txt>; json: {"ep","file","mus":[..],"tags":"#..","ttags":"..","pin":[it,ru],"l":{it:[название,описание1],en:..,ru:..,es:..,de:..,fr:..,pt:..}}
import json,sys
d=json.load(open(sys.argv[1]));N=dict(it='🇮🇹 Итальянский (основной)',en='🇬🇧 Английский',ru='🇷🇺 Русский',es='🇪🇸 Испанский',de='🇩🇪 Немецкий',fr='🇫🇷 Французский',pt='🇧🇷 Португальский')
F=dict(it='Storia completa nel link qui sotto! 👇',en='Full story in the link below! 👇',ru='Вся история по ссылке внизу! 👇',es='¡Historia completa en el enlace de abajo! 👇',de="Die ganze Geschichte gibt's im Link unten! 👇",fr="Toute l'histoire est dans le lien en bas ! 👇",pt='História completa no link abaixo! 👇')
o=[f"ШОРТС-ТИЗЕР «{d['ep']}»: ТЕКСТЫ ДЛЯ YOUTUBE",f"Видео: {d['file']}, звук итальянский. Дорожки: short_en.mp3, short_ru.mp3, short_es.mp3, short_de.mp3, short_fr.mp3, short_pt.mp3",'После загрузки: поле «Похожее видео» → выбрать длинную серию (стрелка в конце показывает на эту ссылку).']
for k in N:
    t,a=d['l'][k];rt,ra=d['l']['ru'];assert len(t)<=100,t
    o+=['',f'══════ {N[k]} ══════']+([f'Дорожка: short_{k}.mp3'] if k!='it' else [])+['--- Название ---',t]+([f'({rt})'] if k!='ru' else [])+['--- Описание ---',a]+([f'({ra})'] if k!='ru' else [])+[F[k]]
    if k=='it':o+=['','Musica: Kevin MacLeod (incompetech.com), CC BY 4.0 http://creativecommons.org/licenses/by/4.0/ : '+', '.join(f'"{m}"' for m in d['mus']),'',d['tags'],'--- Теги ---',d['ttags'],'--- Закреплённый комментарий ---',d['pin'][0],f"({d['pin'][1]})"]
open(sys.argv[2],'w').write('\n'.join(o)+'\n')
