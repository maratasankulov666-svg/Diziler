import sys,os;sys.path.insert(0,'/home/user/Diziler/tools');from fish_tts import speak
T=dict(en="[whispering] What is he hiding? [excited] The full story is in the link below!",ru="[whispering] Что он скрывает? [excited] Вся история — по ссылке внизу!",es="[whispering] ¿Qué está ocultando? [excited] ¡La historia completa, en el enlace de abajo!",de="[whispering] Was verheimlicht er? [excited] Die ganze Geschichte gibt's im Link unten!",it="[whispering] Che cosa nasconde? [excited] La storia completa è nel link qui sotto!",fr="[whispering] Qu'est-ce qu'il cache ? [excited] Toute l'histoire est dans le lien en bas !",pt="[whispering] O que ele está escondendo? [excited] A história completa está no link aqui embaixo!")
D='/tmp/claude-0/s/196603641695/scratchpad/cta10';os.makedirs(D,exist_ok=True)
for l in sys.argv[1:]:
    for k in(0,1):
        o=f'{D}/{l}_{k}.wav'
        if not os.path.exists(o):speak(T[l],'2d3034bc66024ce3aaf6aac610aa3f7f',o,temperature=.9);print(o,flush=True)
