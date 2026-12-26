"""Build original spoken cues with VOICEVOX; no official sound is used."""
from pathlib import Path
from io import BytesIO
import argparse, wave, array, subprocess, sys, math, random
p=argparse.ArgumentParser(); p.add_argument('tts',type=Path); a=p.parse_args()
root=a.tts.resolve();sys.path.insert(0,str(root/'deps'))
from voicevox_core.blocking import OpenJtalk,Onnxruntime,Synthesizer,VoiceModelFile
sy=Synthesizer(Onnxruntime.load_once(filename=str(next(root.glob('**/libvoicevox_onnxruntime.so.1.17.3')).resolve())),OpenJtalk(str(next(root.glob('**/open_jtalk_dic_utf_8-1.11')).resolve())),cpu_num_threads=2)
with VoiceModelFile.open(str(next(root.glob('**/0.vvm')).resolve())) as f: sy.load_voice_model(f)
pcm=array.array('h',[0])*(int(5.45*24000))
for i,word in enumerate(['スリー！','ツー！','ワン！','ゴーシュート！']):
 style=3 if i==3 else 7
 q=sy.create_audio_query(word,style)
 q.speed_scale=1.28;q.pre_phoneme_length=.018;q.post_phoneme_length=.035
 q.intonation_scale=1.32
 if i==3:
  q.speed_scale=1.0
  moras=[m for phrase in q.accent_phrases for m in phrase.moras]
  for j,m in enumerate(moras):
   if m.consonant is None and m.vowel in ('o','u'):
    m.vowel_length=max(m.vowel_length,.44 if m.vowel=='o' else .49)
   elif m.text in ('ゴ','シュ'):
    m.vowel_length=max(m.vowel_length,.16)
   # Lift the attack and gradually settle instead of forcing a jump mid-vowel.
   if m.pitch:m.pitch+=max(.01,.10-.018*j)
 with wave.open(BytesIO(sy.synthesis(q,style))) as w:
  assert w.getframerate()==24000 and w.getnchannels()==1
  s=array.array('h',w.readframes(w.getnframes()))
 assert len(s)<24000 if i<3 else len(s)<int(2.4*24000), (i,len(s))
 pcm[i*24000:i*24000+len(s)]=s
# Short launch transients only, no music. Put the hit exactly at Shoot's visual cue.
rng=random.Random(14)
for i in range(4):
 length=.38 if i==3 else .095
 for n in range(round(length*24000)):
  t=n/24000
  if i==3:
   signal=(4400*math.sin(2*math.pi*(103*t-95*t*t))+2700*rng.uniform(-1,1))*math.exp(-t*14)
  else:
   signal=3400*math.sin(2*math.pi*(156+44*i)*t)*math.exp(-t*40)
  k=i*24000+n
  pcm[k]=max(-32767,min(32767,round(.97*pcm[k]+signal*min(1,t*1000))))
with wave.open('/tmp/bey-count.wav','wb') as w:
 w.setparams((1,2,24000,len(pcm),'NONE','not compressed'));w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/bey-count.wav','-af','volume=5dB,alimiter=limit=0.9:level=false:latency=true','-b:a','40k','countdown.mp3'],check=True)
