import os,re,sys,json,difflib,librosa,time
sys.path.insert(0,'../../../tools');from fish_tts import speak
from faster_whisper import WhisperModel
from script import S,V
asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
n=lambda s:''.join(re.findall('[а-я]+',s.lower().replace('ё','е').replace('25','двадцать пять').replace('35','тридцать пять').replace('62-й','шестьдесят второй').replace('62','шестьдесят второй')))
only=sys.argv[1:]
for name,who,text,tag in S:
    if only and name not in only:continue
    for k in range(2):
        f=f'vo/raw/{name}_{k}.wav'
        if os.path.exists(f) and not only:continue
        speak(f'{tag} {text}',V[who],f,temperature=.8)
        a,_=librosa.load(f,sr=16000);h=' '.join(x.text for x in asr.transcribe(a,language='ru')[0])
        print(name,k,round(difflib.SequenceMatcher(None,n(text),n(h)).ratio(),2),round(len(a)/16000,2),h,flush=True)
