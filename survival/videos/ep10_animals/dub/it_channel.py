# Итальянский канал, эп.10: python3 it_channel.py <папка с ep.mp4, sh.mp4, tracks/> [сек пробы] → <папка>/out
# Лёгкая уникализация нашей же серии: кадр крупнее на 4 %, чуть теплее и сочнее, новое кодирование. Длина и ритм НЕ меняются, иначе разойдутся 6 дорожек.
# Без вшитых субтитров: канал мультиязычный.
import sys,os,shutil,subprocess as sp
D=os.path.abspath(sys.argv[1]);T=['-t',sys.argv[2]] if len(sys.argv)>2 else [];O=D+('/test' if T else '/out');os.makedirs(O,exist_ok=True)
ff=lambda *a:sp.check_call(['ffmpeg','-v','error','-y',*a])
C='eq=saturation=1.07:contrast=1.03:gamma=1.01,colorbalance=rm=.02:bm=-.02,format=yuv420p'
for v,t,w,h,o,n in(('sh','short10',1080,1920,'2_SHORT_ITALIANO','4_SHORT'),('ep','ep10',1920,1080,'1_SERIE_ITALIANO_1080p','3_SERIE')):
    ff('-i',f'{D}/{v}.mp4','-i',f'{D}/tracks/{t}_it.mp3',*T,'-map','0:v','-map','1:a','-vf',f'scale={int(w*1.04)//2*2}:{int(h*1.04)//2*2}:flags=lanczos,crop={w}:{h},{C}',
       '-c:v','libx264','-preset','medium','-crf','18','-c:a','aac','-b:a','256k','-map_metadata','-1','-metadata:s:a:0','language=ita','-movflags','+faststart',f'{O}/{o}.mp4')
    if T:continue
    ff('-i',f'{D}/{v}.mp4','-vn','-c:a','libmp3lame','-b:a','256k',f'{O}/{n}_audio_EN.mp3')
    for l in 'ru es de fr pt'.split():shutil.copy(f'{D}/tracks/{t}_{l}.mp3',f'{O}/{n}_audio_{l.upper()}.mp3')
    print(o,flush=True)
