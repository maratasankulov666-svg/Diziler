import sys,os;from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'/home/user/Diziler/tools');from fish_tts import speak
T=dict(en="[whispering] Who's coming? [excited] The full story is in the link below!",ru="[whispering] Кто там идёт? [excited] Вся история — по ссылке внизу!",es="[whispering] ¿Quién viene ahí? [excited] ¡La historia completa, en el enlace de abajo!",de="[whispering] Wer kommt da? [excited] Die ganze Geschichte gibt's im Link unten!",it="[whispering] Chi sta arrivando? [excited] La storia completa è nel link qui sotto!",fr="[whispering] Qui arrive ? [excited] Toute l'histoire est dans le lien en bas !",pt="[whispering] Quem está vindo? [excited] A história completa está no link aqui embaixo!")
def go(a):
    l,k=a;o=f'/tmp/claude-0/s/196603641695/scratchpad/cta/{l}_{k}.wav'
    for _ in range(3):
        try:
            if not os.path.exists(o):speak(T[l],'2d3034bc66024ce3aaf6aac610aa3f7f',o,temperature=.9)
            return
        except Exception as e:print(l,str(e)[:150])
with ThreadPoolExecutor(4) as x:list(x.map(go,[(l,k) for l in T for k in(0,1)]))
