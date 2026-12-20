"""Level after a blow: python env.py m2_violent 14.55 45.71 [--old] [--raw]   prints, for each time, the level in half seconds from 1 s before to 15 s after,
each value under the second (after the blow) at which its half second begins. --old: the version in out/v1; --raw: MuseScore's render before the level curve."""
import sys, soundfile as sf, numpy as np
name = sys.argv[1]; old = '--old' in sys.argv; raw = '--raw' in sys.argv
x, sr = sf.read(f'out/{"v1/" if old else ""}{name}{"-raw" if raw else ""}.wav'); x = x.mean(1) if x.ndim > 1 else x
steps = [i / 2 for i in range(-2, 31)]
print('   after:', ' '.join(f'{s:5.1f}' for s in steps))
for t0 in [float(a) for a in sys.argv[2:] if not a.startswith('--')]:
    row = []
    for s in steps:
        a = x[int(max(t0 + s, 0) * sr):int((t0 + s + .5) * sr)]
        row.append(20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9) if len(a) else -120)
    print(f'{t0:7.2f}{"o" if old else "r" if raw else " "}:', ' '.join(f'{v:5.1f}' for v in row))
