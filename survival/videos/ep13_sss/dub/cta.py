# призыв в конце тизера: python3 cta.py <папка> it en … (два дубля на язык)
import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H+'/../../../../tools',H];from fish_tts import speak;from letters import say
T=dict(en="[whispering, sly] How long can you hide an SSS? [excited] Full story in the link below!",ru="[whispering, sly] Сколько можно прятать SSS? [excited] Вся история — по ссылке внизу!",it="[whispering, sly] Per quanto tempo si può nascondere un SSS? [excited] Storia completa nel link qui sotto!",es="[whispering, sly] ¿Cuánto tiempo se puede esconder un SSS? [excited] ¡Historia completa en el enlace de abajo!",de="[whispering, sly] Wie lange kann man ein SSS verstecken? [excited] Die ganze Geschichte gibt's im Link unten!",fr="[whispering, sly] Combien de temps peut-on cacher un SSS ? [excited] Toute l'histoire est dans le lien en bas !",pt="[whispering, sly] Até quando dá pra esconder um SSS? [excited] História completa no link abaixo!",tr="[whispering, sly] Bir SSS ne kadar saklanabilir? [excited] Hikâyenin tamamı aşağıdaki linkte!",pl="[whispering, sly] Jak długo można ukrywać SSS? [excited] Cała historia w linku poniżej!",id="[whispering, sly] Berapa lama SSS bisa disembunyikan? [excited] Cerita lengkapnya di link di bawah!")
D=sys.argv[1]+'/cta';os.makedirs(D,exist_ok=True)
for l in sys.argv[2:]:
    for k in(0,1):
        o=f'{D}/{l}_{k}.wav'
        if not os.path.exists(o):speak(T[l] if l=='en' else say(l,T[l]),'2d3034bc66024ce3aaf6aac610aa3f7f',o,temperature=.9);print(o,flush=True)
