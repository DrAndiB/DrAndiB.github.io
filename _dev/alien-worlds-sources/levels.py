"""Short-term loudness (LUFS, 3 s window) of mastered tracks, sampled every 4 s, with the section cues,
and a warning for any stretch quieter than -34 LUFS for 8 s or more (other than the intended life-off moment).

  python levels.py ringrise thalassa ...
"""
import json, re, subprocess, sys
from master import FF, OUT


def curve(name, step=1.0):
    r = subprocess.run([FF, '-hide_banner', '-i', str(OUT / f'{name}.wav'), '-af', 'ebur128=metadata=1,ametadata=print:key=lavfi.r128.S',
                        '-f', 'null', '-'], capture_output=True, text=True)
    vals = [float(v) for v in re.findall(r'r128\.S=(-?[0-9.]+|-inf)', r.stderr.replace('-inf', '-120'))]
    n = int(step * 10)
    return [vals[i] for i in range(0, len(vals), n)]


def main(names):
    cues = json.loads((OUT / 'cues.json').read_text())
    for name in names:
        c = curve(name)
        marks = {int(x['t']): x['section'] for x in cues[name]['cues']}
        print(f'\n{name}')
        line = []
        for t in range(0, len(c), 4):
            tag = next((s for k, s in marks.items() if t <= k < t + 4), '')
            line.append(f'{t:>3}s {c[t]:6.1f}' + (f'  <- {tag}' if tag else ''))
        print('\n'.join(line))
        off = next((x['t'] for x in cues[name]['cues'] if x['section'] == 'life off'), -99)
        run = 0
        for t, v in enumerate(c):
            quiet = v < -34 and not (off - 1 <= t <= off + 5) and 4 < t < cues[name]['length'] - 4
            run = run + 1 if quiet else 0
            if run == 8:
                print(f'  !! quiet stretch from {t - 7}s')


if __name__ == '__main__':
    main(sys.argv[1:])
