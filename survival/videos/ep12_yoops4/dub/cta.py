# призыв в конце тизера: python3 cta.py <папка> ru en …
import sys,os;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../../../tools');from fish_tts import speak
T=dict(en="[whispering, mysterious] What are those three zeros hiding? [excited] The full story is in the link below!",ru="[whispering, mysterious] Что же прячут эти три нуля? [excited] Вся история — по ссылке внизу!",es="[whispering, mysterious] ¿Qué esconden esos tres ceros? [excited] ¡Historia completa en el enlace!",de="[whispering, mysterious] Was verbergen die drei Nullen? [excited] Die ganze Geschichte gibt's im Link unten!",it="[whispering, mysterious] Cosa nascondono quei tre zeri? [excited] Storia completa nel link!",fr="[whispering, mysterious] Que cachent ces trois zéros ? [excited] Toute l'histoire est dans le lien en bas !",pt="[whispering, mysterious] O que esses três zeros escondem? [excited] A história completa está no link aqui embaixo!")
D=sys.argv[1]+'/cta';os.makedirs(D,exist_ok=True)
for l in sys.argv[2:]:
    o=f'{D}/{l}_0.wav'
    if not os.path.exists(o):speak(T[l],'2d3034bc66024ce3aaf6aac610aa3f7f',o,temperature=.9);print(o,flush=True)
