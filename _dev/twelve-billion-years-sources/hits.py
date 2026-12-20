"""Where does the sound jump? python hits.py m1_dust 32.22 98.75 ...  -> for each expected time, the moment of the largest rise in level within 0.6 s of it."""
import sys, subprocess, numpy as np, pathlib, shutil
name = sys.argv[1]; f = pathlib.Path('out') / f'{name}.mp3'
ff = shutil.which('ffmpeg') or 'ffmpeg'
raw = subprocess.run([ff, '-v', 'error', '-i', str(f), '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], capture_output=True).stdout
y = np.frombuffer(raw, dtype=np.float32); sr = 22050; h = 220
e = np.array([np.sqrt((y[i:i + 2 * h] ** 2).mean()) for i in range(0, len(y) - 2 * h, h)]); db = 20 * np.log10(e + 1e-7)
for t in map(float, sys.argv[2:]):
    i0, i1 = int((t - .6) * sr / h), int((t + .6) * sr / h)
    rise = db[i0 + 5:i1] - db[i0:i1 - 5]                       # rise over 50 ms
    j = int(np.argmax(rise)); at = (i0 + j + 5) * h / sr
    print(f'{t:8.2f}: largest rise {rise[j]:5.1f} dB at {at:7.2f} ({at - t:+.2f}); level before {db[i0:i0 + 20].mean():6.1f}, after {db[i0 + j + 5:i0 + j + 40].max():6.1f}')
