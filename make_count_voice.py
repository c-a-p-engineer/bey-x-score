"""Build original spoken cues with VOICEVOX; no official sound is used."""
from pathlib import Path
from io import BytesIO
import argparse, wave, array, subprocess, sys
p=argparse.ArgumentParser(); p.add_argument('tts',type=Path); a=p.parse_args()
root=a.tts.resolve();sys.path.insert(0,str(root/'deps'))
from voicevox_core.blocking import OpenJtalk,Onnxruntime,Synthesizer,VoiceModelFile
sy=Synthesizer(Onnxruntime.load_once(filename=str(next(root.glob('**/libvoicevox_onnxruntime.so.1.17.3')).resolve())),OpenJtalk(str(next(root.glob('**/open_jtalk_dic_utf_8-1.11')).resolve())),cpu_num_threads=2)
with VoiceModelFile.open(str(next(root.glob('**/0.vvm')).resolve())) as f: sy.load_voice_model(f)
pcm=array.array('h',[0])*(5*24000)
for i,word in enumerate(['スリー','ツー','ワン','ゴーシュート！']):
 q=sy.create_audio_query(word,3); q.speed_scale=1.26;q.pre_phoneme_length=.04;q.post_phoneme_length=.03
 with wave.open(BytesIO(sy.synthesis(q,3))) as w:
  assert w.getframerate()==24000 and w.getnchannels()==1
  s=array.array('h',w.readframes(w.getnframes()))
  assert len(s)<24000 if i<3 else len(s)<48000
  pcm[i*24000:i*24000+len(s)]=s
with wave.open('/tmp/bey-count.wav','wb') as w:
 w.setparams((1,2,24000,len(pcm),'NONE','not compressed'));w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/bey-count.wav','-af','volume=2dB,alimiter=limit=0.9:level=false:latency=true','-b:a','40k','countdown.mp3'],check=True)
