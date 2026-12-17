"""Render Doom choir as stems and check every note against the score."""
import copy
from collections import Counter
from rx import render, Score, KIT
from build import played
import doom

OUT = 'C:/Users/andib/dev/rockorch/doom-out'


def stems(sc):
    pick = lambda *ks: [p for p in sc.parts if p.kind in ks]
    g = pick('egtr')[0]; gd = copy.deepcopy(g)
    for e in gd.events: e.attrs.pop('tech', None)
    gd.events[0].attrs['tech'] = 'distortion'
    mk = lambda ps: Score(sc.title, sc.bars, sc.tempi, ps, sc.flats)
    return {'orch': (mk([p for p in sc.parts if p.kind not in ('egtr', 'egtr2', 'ebass')]), 'Muse Sounds'),
            'gtr': (mk([g]), 'MuseScore Basic'), 'gtrd': (mk([gd]), 'MuseScore Basic'),
            'gtrc': (mk(pick('egtr2')), 'MuseScore Basic'), 'bass': (mk(pick('ebass')), 'MuseScore Basic')}


def expected(sc):
    out = []
    for p in sc.parts:
        for e in p.events:
            if e.attrs.get('trem'): continue
            for x in e.pitches:
                if p.kind == 'kit': x = KIT[x][0]
                elif p.kind in ('cym', 'bd', 'tamt'): x = {'cym': 57, 'bd': 36, 'tamt': 52}[p.kind]
                out.append((round(doom.seconds(float(e.start)), 2), x))
    return out


def missing(sc, names):
    exp = Counter(expected(sc)); got = Counter()
    for s in names: got += Counter(played(f'{OUT}/{s}.mid'))
    miss = []
    for (t, x), c in exp.items():
        for _ in range(c):
            for dt in (0, -.01, .01, -.02, .02, -.03, .03):
                k = (round(t + dt, 2), x)
                if got[k] > 0: got[k] -= 1; break
            else: miss.append((t, x))
    return miss


if __name__ == '__main__':
    sc = doom.build(); assert not doom.validate(sc)
    for tag, (s, prof) in stems(sc).items():
        render(s, OUT, tag, profile=prof); print('rendered', tag, flush=True)
    m = missing(sc, ['orch', 'gtr', 'gtrc', 'bass'])
    print('notes missing from the render:', len(m), sorted(m)[:12])
