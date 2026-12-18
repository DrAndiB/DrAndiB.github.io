"""python peaks.py t3_diverge 4.5 102 ...: the strongest pitches of the raw render at these seconds, with their level"""
import sys, numpy as np, soundfile as sf
N=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']
y,sr=sf.read(f'out/{sys.argv[1]}-raw.wav'); y=y.mean(1)
for t in map(float,sys.argv[2:]):
    s=y[int(t*sr):int((t+.5)*sr)]; f=np.abs(np.fft.rfft(s*np.hanning(len(s)),1<<17))/len(s)*4; fr=np.fft.rfftfreq(1<<17,1/sr)
    r=[]
    for m in range(24,108):
        h=440*2**((m-69)/12); k=(fr>h*.975)&(fr<h*1.025); r.append((20*np.log10(f[k].max()+1e-9),N[m%12]+str(m//12-1)))
    print(f'{t:7.2f} s  rms {20*np.log10(np.sqrt((s**2).mean())+1e-9):6.1f}  '+'  '.join(f'{n} {v:.0f}' for v,n in sorted(r)[::-1][:8]))
