# build.sh — титр серии + «переключение канала» + 14 серий → out/gosha_sezon1.mp4, главы → long/chap.txt
S=/tmp/claude-0/s/748031412713/scratchpad; cd $S/long; N=22; : > list.txt; : > alist.txt
E="-c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 28M -pix_fmt yuv420p -g 100 -video_track_timescale 90000"
for i in $(seq 1 14); do n=$(printf %02d $i); k=$(printf %02d $((i+7))); V=$S/out/s${k}L.mp4; F=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $V)
 [ $i -gt 1 ] && { ffmpeg -y -v error -i z$n.mp4 -c copy -video_track_timescale 90000 zz$n.mp4 && mv zz$n.mp4 z$n.mp4; echo "file z$n.mp4" >> list.txt; } # одна шкала времени, иначе помехи сожмутся в один кадр
 [ -s p$n.mp4 ] || nice ffmpeg -y -v error -i $V -loop 1 -framerate 50 -t 4.2 -i card$n.png -filter_complex "[1]format=rgba,fade=in:st=0.7:d=0.25:alpha=1,fade=out:st=3.7:d=0.35:alpha=1[c];[0][c]overlay=x='if(lt(t,.95),-500*pow(1-min(max((t-.7)/.25,0),1),2),0)':eof_action=pass" -an $E p$n.mp4
 echo "file p$n.mp4" >> list.txt; echo "$i $F" >> alist.txt; done
ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy v.mp4
python3 - <<'P'
import subprocess,numpy as np,glob
S='/tmp/claude-0/s/748031412713/scratchpad/';sr=48000
rd=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
z=rd('z.wav');out=[];pos=0;ch=[]
T=['Мама на паузе','Субтитры','Десять секунд','Переключил папу','Ускорение ×16','Последняя котлета','Копия','Мама-Гоша','Финальный босс','Поиск','Дед вспомнил','«Мальчик, тебе кого?»','Лёва','Красная кнопка']
for l in open('alist.txt'):
    i,F=map(int,l.split())
    if i>1: n=22*sr//50;out.append(np.pad(z,((0,max(0,n-len(z))),(0,0)))[:n]);pos+=22
    a=rd(S+f'snap_gs{i+7}L/mix.wav');n=F*sr//50;a=np.pad(a,((0,max(0,n-len(a))),(0,0)))[:n];q=int(.02*sr);a[-q:]*=np.linspace(1,0,q)[:,None];out.append(a)
    s=0 if i==1 else pos//50;ch.append(f'{s//60}:{s%60:02d} Серия {i}. {T[i-1]}');pos+=F
x=np.concatenate(out);open('a.f32','wb').write(x.tobytes());open('chap.txt','w').write('\n'.join(ch));print(pos/50,len(x)/sr)
P
ffmpeg -y -v error -f f32le -ar 48000 -ac 2 -i a.f32 -i v.mp4 -map 1:v -map 0:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $S/out/gosha_sezon1.mp4; rm -f a.f32 v.mp4; ffprobe -v error -show_entries format=duration,size -of csv=p=0 $S/out/gosha_sezon1.mp4; cat chap.txt
