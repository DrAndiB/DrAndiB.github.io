"""Render each sketch as stems: orchestra and drums (Muse Sounds), rhythm guitar clean and with MuseScore's distortion,
and electric bass (MuseScore Basic, which has no Muse Sounds guitar or bass). Then check every note against the score.
python build.py [1-10 ...]"""
import copy, sys, os
from fractions import Fraction as F
import mido
from rx import render, Score, KIT
from sketches import SKETCHES

OUT = 'C:/Users/andib/dev/rockorch/out'


def subsets(sc):
    orch = [p for p in sc.parts if p.kind not in ('egtr', 'ebass')]
    g = next((p for p in sc.parts if p.kind == 'egtr'), None); b = next((p for p in sc.parts if p.kind == 'ebass'), None)
    gd = copy.deepcopy(g)
    for e in gd.events: e.attrs.pop('tech', None)
    first = min(gd.events, key=lambda e: e.start); first.attrs['tech'] = 'distortion'
    mk = lambda ps: Score(sc.title, sc.bars, sc.tempi, ps, sc.flats)
    return {'orch': (mk(orch), 'Muse Sounds'), 'gtr': (mk([g]), 'MuseScore Basic'), 'gtrd': (mk([gd]), 'MuseScore Basic'), 'bass': (mk([b]), 'MuseScore Basic')}


def expected(sc):
    bpm = sc.tempi[0][1]; out = []
    for p in sc.parts:
        for e in p.events:
            if e.attrs.get('trem'): continue
            for x in e.pitches:
                if p.kind == 'kit': x = KIT[x][0]
                elif p.kind in ('cym', 'bd', 'tamt'): x = {'cym': 57, 'bd': 36, 'tamt': 52}[p.kind]
                out.append((round(float(e.start) * 60 / bpm, 2), x))
    return out


def played(mid):
    m = mido.MidiFile(mid); out = []
    t = 0.0
    for msg in m:                                    # iterating a MidiFile gives seconds, tempo applied
        t += msg.time
        if msg.type == 'note_on' and msg.velocity > 0: out.append((round(t, 2), msg.note))
    return out


def check(sc, stems):
    from collections import Counter
    exp = Counter(expected(sc)); got = Counter()
    for stem in stems: got += Counter(played(f'{OUT}/{stem}.mid'))
    def near(c, key):
        for dt in (0, -.01, .01, -.02, .02):
            k = (round(key[0] + dt, 2), key[1])
            if c[k] > 0: return k
    missing = []
    for key, cnt in exp.items():
        for _ in range(cnt):
            k = near(got, key)
            if k: got[k] -= 1
            else: missing.append(key)
    return missing


def main(which):
    os.makedirs(OUT, exist_ok=True)
    for i in which:
        sc = SKETCHES[i - 1]()
        for tag, (s, prof) in subsets(sc).items():
            render(s, OUT, f'{i:02d}-{tag}', profile=prof)
        miss = check(sc, [f'{i:02d}-orch', f'{i:02d}-gtr', f'{i:02d}-bass'])
        print(f'{i:02d} {sc.title}: {len(sum((p.events for p in sc.parts), []))} events; notes missing from the render: {len(miss)} {miss[:8]}', flush=True)


if __name__ == '__main__':
    main([int(x) for x in sys.argv[1:]] or range(1, 11))
