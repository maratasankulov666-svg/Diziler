# призыв в конце тизера: python3 cta.py <папка> ru en …
import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../../../tools');from fish_tts import speak
T=dict(en="[whispering, mysterious] So what's up there? [excited] The full story is in the link below!",ru="[whispering, mysterious] А что там, наверху? [excited] Вся история — по ссылке внизу!",es="[whispering, mysterious] ¿Y qué hay ahí arriba? [excited] ¡La historia completa, en el enlace de abajo!",de="[whispering, mysterious] Und was ist da oben? [excited] Die ganze Geschichte gibt's im Link unten!",it="[whispering, mysterious] E lassù che cosa c'è? [excited] La storia completa è nel link qui sotto!",fr="[whispering, mysterious] Et là-haut, il y a quoi ? [excited] Toute l'histoire est dans le lien en bas !",pt="[whispering, mysterious] E o que tem lá em cima? [excited] A história completa está no link aqui embaixo!")
D=sys.argv[1]+'/cta';os.makedirs(D,exist_ok=True)
for l in sys.argv[2:]:
    o=f'{D}/{l}_0.wav'
    if not os.path.exists(o):speak(T[l],'2d3034bc66024ce3aaf6aac610aa3f7f',o,temperature=.9);print(o,flush=True)
