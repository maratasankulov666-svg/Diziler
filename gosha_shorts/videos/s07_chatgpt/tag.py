# что слышно в файлах (плач, смех, крик): python3 tag.py файлы… ; открытая модель AST AudioSet, onnx
import sys,subprocess,json,numpy as np,onnxruntime as ort
from huggingface_hub import hf_hub_download as h
import kaldi_native_fbank as K
def fe(a):
    o=K.FbankOptions();o.frame_opts.dither=0;o.frame_opts.window_type='hanning';o.frame_opts.frame_shift_ms=10;o.mel_opts.num_bins=128;o.htk_compat=True;o.use_energy=False
    b=K.OnlineFbank(o);b.accept_waveform(16000,((a-a.mean())).tolist());b.input_finished();m=np.array([b.get_frame(i) for i in range(b.num_frames_ready)],'f4')[:1024]
    m=np.pad(m,((0,1024-len(m)),(0,0)));return ((m+4.2677393)/(4.5689974*2))[None].astype('f4')
R='Xenova/ast-finetuned-audioset-10-10-0.4593';s=ort.InferenceSession(h(R,'onnx/model_quantized.onnx'));L=json.load(open(h(R,'config.json')))['id2label']
for f in sys.argv[1:]:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,'f4')
    p=1/(1+np.exp(-s.run(None,{s.get_inputs()[0].name:fe(a)})[0][0]))
    print(f[-14:],*(f"{L[str(i)]} {p[i]:.2f}" for i in p.argsort()[::-1][:6]),sep=' | ')
