"""Render and master several worlds, and write out/cues.json with each world's section times.

  python batch.py ringrise thalassa ochre ...      (no names: every world module found)
"""
import importlib, json, sys, time
from pathlib import Path
from music21 import meter
import render, master

ORDER = ['ringrise', 'thalassa', 'ochre', 'terminus', 'cinder', 'tholin', 'rimefall', 'aeolus', 'erebus', 'gemina']
HERE = Path(__file__).parent


def length(mod):
    beats = mod.N * meter.TimeSignature(getattr(mod, 'TS', '4/4')).barDuration.quarterLength
    return beats * 60 / getattr(mod, 'BPM', 60)


def main(names):
    cues_file = render.OUT / 'cues.json'
    cues = json.loads(cues_file.read_text()) if cues_file.exists() else {}
    for name in names:
        t = time.time()
        mod = importlib.import_module(name)
        secs = length(mod)
        render.main(name)
        master.main(name, secs)
        cues[name] = {'length': round(secs, 2), 'bpm': mod.BPM, 'time': getattr(mod, 'TS', '4/4'),
                      'cues': [{'t': round(c[0], 2), 'section': c[1]} for c in mod.CUES]}
        cues_file.write_text(json.dumps(cues, indent=1))
        print(f'== {name} done in {time.time() - t:.0f} s', flush=True)


if __name__ == '__main__':
    main(sys.argv[1:] or [n for n in ORDER if (HERE / f'{n}.py').exists()])
