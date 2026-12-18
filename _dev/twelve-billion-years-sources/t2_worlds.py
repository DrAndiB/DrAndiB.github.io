"""Twelve billion years, file 2: from the rocky planets to the first oceans. 4/4 at 60, 43 bars = 172 s. Film 1:36 to 4:28.

  bars  1- 4  1:36  the forge: low eighths on D with a flat second while Mercury gathers; a blow for each of the three rocks that hit it
  bars  5- 8  1:52  Mercury against the Sun, held breath; bar 6 (1:56) the large impact, short and dry; bars 7-8 an iron chord
  bars  9-12  2:08  Theia comes, the camera behind it: the theme creeps upwards in the cellos over a slow drum; silence from bar 12 beat 4
  bars 13-15  2:24  the impact, the loudest moment of the first half; the theme in minor, broken, pulling away
  bars 16-19  2:36  the Moon gathers: flute, harp and celesta, B-flat with a raised fourth, opening into D major
  bars 20-21  2:52  Uranus: high, cold, E minor; the striker climbs in the low strings and is there after 6 2/3 s
  bar  21       2:58.7 the impact, on the last third of beat 3: high brass and metal, short
  bars 22-26  3:00  the planet tips over slowly: top voices sink, low voices rise; from 3:14 it rolls away on an open A
  bars 27-30  3:20  the giants migrate: loops of 3, 4, 5 and 7 eighths drift apart like the orbits
  bars 31-33  3:36  Neptune, D-flat major, wide
  bars 34-35  3:48  the whole system, thinned out
  bars 36-43  3:56  the first oceans: the Sun's theme at half speed as a chorale; small impacts are only distant glints;
                    bar 39 (4:10.1) one large impact, a low blow inside the chorale, which goes on; from bar 42 a harp rises with the water in the crater

Second version, 18 December 2026, after the picture was reworked: Mercury has three small impacts instead of thirteen, Earth none before Theia,
the Uranus impact came forward from 3:04 to 2:58.7, the bombardment has seven small impacts and one large one. The first version is out/t2_worlds.v1.py.
"""
from tbykit import Piece, n, up

BARS = 43
FORGE = [8.66, 12.13, 15.61]                                                                         # cues.json minus 96 s: small impacts on Mercury
LATE = [141.7, 143.11, 144.91, 146.26, 147.74, 148.89, 150.4]                                        # small impacts on Earth
BIG = 154.125                                                                                        # the large one: 154.08 in the film, on the nearest 32nd
# level curve of the mix, (second, dB): build-ups held back before the three impacts, quiet bars lifted
RIDE = [(0, 2), (15.5, 3), (17, 1), (18.5, -4), (19.5, -8), (19.95, -12), (20, 1), (21, 2), (24, 6), (32, 5), (40, 2), (45, -1), (47, -2), (47.95, -8), (48, 1.5), (54, 0.5),
        (59, 1), (62, 8), (72, 7), (75, 3), (79, 3), (81, 0), (82.2, -4), (82.62, -8), (82.667, 2), (83.2, 2), (84, 4), (85.5, 3), (95, 3), (96, 5), (99, 5), (104, 6), (108, 3), (116, 0),
        (119.5, -2), (120, 0.5), (130, 1), (133, 6), (139, 8), (142, 4), (150, 3), (160, 2), (166, 4), (172, 6)]
NOISE = [60]


def every(S, kinds, bar, beat, step, pitches, art='staccato', **first):
    for k in kinds.split():
        for i, p in enumerate(up(pitches)):
            S.P[k].add(S.T(bar, beat) + i * step, step, [p], art=[art], **(first if i == 0 else {}))


def grow(d):
    return dict(dyn=d, wedge='<')


def fade(d):
    return dict(dyn=d, wedge='>', wedge_end=True)


END = dict(wedge_end=True)


def mercury(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    a, b, c = 'D2 D2 Eb2 D2 F2 D2 Eb2 C2', 'D2 D2 Eb2 D2 Ab2 G2 F2 Eb2', 'D2 Eb2 F2 D2 Eb2 C2 D2 D2'
    every(S, 'vc', 1, 1, .5, ' '.join((a, b, a, c)), dyn='mp')
    every(S, 'bn', 2, 1, .5, ' '.join((b, a, c)), dyn='mp')
    line('cb', 1, 1, 'D1:8 D1:4 D1:4', first=dict(dyn='mp'))
    line('va', 3, 1, 'D3.Ab3:4 D3.G3:4', first=dict(dyn='p'))
    line('cl', 3, 1, 'Ab3:2 G3:2 F3:2 Eb3:2', first=dict(dyn='mp'), last=fade('p'))
    for i, t in enumerate(FORGE):                                            # the blows, on the nearest 32nd
        q = round(t * 8) / 8
        lead = dict(dyn='mf') if i == 0 else {}
        S.P['tbn'].add(q, .25, up(('D3 Ab3', 'D3 Eb3', 'F3 Gb3')[i % 3]), art=['staccato', 'accent'], **lead)
        S.P['timp'].add(q, .25, up(('D2', 'A2')[i % 2]), **lead)
        if i % 2 == 0: S.P['bd'].add(q, .25, NOISE, **({'dyn': 'mp'} if i == 0 else {}))
    # 5: close up against the Sun
    swell('vn1', 5, 1, 4, 'A5', '<', dyn='pp', trem=3)
    swell('vn2', 5, 1, 4, 'Eb5', '<', dyn='pp', trem=3)
    swell('va', 5, 1, 4, 'D4', '<', dyn='pp', trem=3)
    swell('cb', 5, 1, 4, 'D1', '<', dyn='pp')
    swell('bd', 5, 3, 2, NOISE, '<', dyn='pp', trem=3)
    # 6: the blow, short and dry
    for k, p in (('hn', 'A3 D4 Eb4'), ('hn2', 'D3 Ab3'), ('tpt', 'D5 Eb5 Ab5'), ('tbn', 'D3 Ab3 Eb4'), ('tba', 'D1'), ('vn1', 'Ab5'), ('vn2', 'D5 Eb5'), ('va', 'Ab3 D4'),
                 ('vc', 'D2 Ab2'), ('cb', 'D1'), ('bn', 'D2'), ('ob', 'Ab5'), ('cl', 'Eb5')):
        put(k, 6, 1, .5, p, dyn='ff', art=['accent'])
    put('timp', 6, 1, .5, 'D2', dyn='ff')
    put('bd', 6, 1, 1, NOISE, dyn='ff')
    put('cym', 6, 1, 1, NOISE, dyn='f')
    put('tamt', 6, 1, 4, NOISE, dyn='p')
    run('fl', 6, 1.5, .25, 'Ab6 G6 F6 Eb6 D6 C6 Ab5 G5 F5 Eb5', dyn='mf')
    run('cl', 6, 2.5, .25, 'Ab5 F5 Eb5 D5 C5 Ab4 F4 Eb4 D4', dyn='mp')
    run('hp', 6, 2, .25, 'D5 C5 Ab4 F4 Eb4 D4 C4 Ab3 F3 Eb3 D3', dyn='mf')
    put('vc', 6, 2, 3, 'D2', dyn='pp', trem=3)
    # 7-8: the iron core
    line('tbn', 7, 1, 'D3.A3:3 Eb3.Bb3:1 D3.A3:4', first=dict(dyn='p'), last=fade('p'))
    line('tba', 7, 1, 'D2:3 C2:1 D2:4', first=dict(dyn='p'), last=fade('p'))
    line('hn2', 7, 1, 'A2:1 D3:1 Eb3:2 D3:4', first=dict(dyn='mp'), last=fade('p'))
    put('cb', 7, 1, 8, 'D1', dyn='p')
    put('va', 7, 1, 8, 'F3', dyn='pp')
    put('vn2', 8, 1, 4, 'A4', dyn='ppp', trem=3)


def theia(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # 9-12: it comes; everything stops one second before the impact
    line('cb', 9, 1, 'D1:8 Eb1:4 E1:3', first=grow('p'), last=END)
    line('vc', 9, 1, 'A2:1 D3:1 Eb3:2 F3:1 Eb3:0.5 D3:0.5 Bb3:2 C4:1.5 Bb3:0.5 C4:1 Db4:1 D4:1 Eb4:1 E4:1', first=grow('mp'), last=END)
    for k, t in (('va', ('D3 A3', 'Eb3 Bb3', 'Gb3 C4', 'G3 C#4')), ('vn2', (None, None, 'Gb4 C5', 'G4 C#5')), ('vn1', (None, None, 'Eb5', 'Bb5'))):
        bars = [(9 + i, p) for i, p in enumerate(t) if p]
        for i, (b, p) in enumerate(bars):
            put(k, b, 1, 3 if b == 12 else 4, p, trem=3, **(grow('pp') if i == 0 else {}), **(END if b == 12 else {}))
    for k, t in (('bas', 'D3:8 Eb3:4 E3:3'), ('ten', 'A3:4 Bb3:4 C4:4 C#4:3'), ('hn2', 'r:8 Eb3.Gb3:4 E3.G3:3')):
        line(k, 9, 1, t, first=grow('pp'), last=END)
    for k, t in (('alt', 'Gb4:4 G4:3'), ('sop', 'C5:4 C#5:3'), ('hn', 'C4.Gb4:4 C#4.G4:3'), ('bn', 'Eb2.Bb2:4 E2.Bb2:3')):
        line(k, 11, 1, t, first=grow('p'), last=END)
    line('tbn', 12, 1, 'E3.Bb3.C#4:3', first=dict(dyn='mp', wedge='<', wedge_end=True))
    line('tpt', 12, 2, 'C#5.G5:2', first=dict(dyn='mp', wedge='<', wedge_end=True))
    for i, (b, bt) in enumerate(((9, 1), (9, 3), (10, 1), (10, 3), (11, 1), (11, 2), (11, 3))):       # the ride towards Earth: a slow drum that closes up
        put('timp', b, bt, .5, 'Eb2' if b == 11 else 'D2', **(dict(dyn='p') if i == 0 else dict(dyn='mp') if i == 4 else {}))      # the bass steps up to E flat in bar 11
    put('timp', 11, 4, 1, 'A2', dyn='mp', trem=3, wedge='<')
    put('timp', 12, 1, 3, 'A2', trem=3, wedge_end=True)
    swell('bd', 12, 1, 3, NOISE, '<', dyn='mp', trem=3)
    run('cl', 12, 1, .25, 'E4 F4 G4 G#4 A#4 B4 C#5 D5 E5 F5 G5 G#5', dyn='f')
    run('fl', 12, 1, .25, 'E5 F5 G5 G#5 A#5 B5 C#6 D6 E6 F6 G6 G#6', dyn='f')
    # 13: E-flat minor on a D that will not move
    top = dict(dyn='fff', art=['accent'])
    for k, p in (('tpt', 'Eb5 Gb5 Bb5'), ('tbn', 'D3 Gb3 Bb3'), ('tba', 'D1'), ('cb', 'D1'), ('bn', 'D2 A2'), ('fl', 'Eb6 Gb6'), ('ob', 'Gb5 Bb5'), ('cl', 'Gb5'),
                 ('sop', 'Gb5'), ('alt', 'Bb4'), ('ten', 'Eb4'), ('bas', 'D3')):
        put(k, 13, 1, 4, p, **top)
    for k, p in (('vn1', 'Gb6'), ('vn2', 'Bb5 Eb6'), ('va', 'Eb4 Bb4'), ('vc', 'D2 D3')):
        put(k, 13, 1, 4, p, trem=3, **top)
    for k in ('hn', 'hn2'):
        put(k, 13, 1, 1, 'Bb3 D4 Gb4', **top)
        line(k, 13, 2, 'A3:1* D4:1* Eb4:1* F4:1* Eb4:0.5 D4:0.5 Bb4:2* C5:1.5* Bb4:0.5 A4:1 G4:1', last=END)
    put('timp', 13, 1, 4, 'D2', dyn='fff', trem=3)
    put('bd', 13, 1, 2, NOISE, dyn='fff')
    put('bd', 13, 3, 2, NOISE, dyn='ff')
    put('cym', 13, 1, 4, NOISE, dyn='fff')
    put('tamt', 13, 1, 12, NOISE, dyn='ff')
    # 14-15: both worlds melt; it pulls away
    for k, t in (('tpt', 'D5.F5:2 D5.G5:2 C5.Eb5:2 C5.Eb5:2'), ('tbn', 'F3.Bb3.D4:2 G3.Bb3.D4:2 G3.C4.Eb4:2 Eb3.A3.C4:2'), ('tba', 'Bb1:2 G1:2 C2:2 A1:2'), ('cb', 'Bb1:2 G1:2 C2:2 A1:2'),
                 ('bn', 'Bb2:2 G2:2 C3:2 A2:2'), ('sop', 'F5:2 G5:2 G5:2 Eb5:2'), ('alt', 'D4:2 Bb4:2 G4:2 G4:2'), ('ten', 'Bb3:2 D4:2 Eb4:2 C4:2'), ('bas', 'Bb2:2 G2:2 C3:2 A2:2'),
                 ('fl', 'F6:1 Eb6:0.5 D6:0.5 Bb6:2 C6:1.5 Bb5:0.5 A5:1 G5:1'), ('ob', 'F5:1 Eb5:0.5 D5:0.5 Bb5:2 C6:1.5 Bb5:0.5 A5:1 G5:1')):
        line(k, 14, 1, t, first=dict(dyn='ff', wedge='>'), last=END)
    for k, t in (('vn1', 'D6 Bb6 G6 Eb6'), ('vn2', 'F5 G5 C6 A5'), ('va', 'D4 D4 Eb4 C4'), ('vc', 'Bb2 G2 C3 A2')):
        for i, p in enumerate(t.split()):
            put(k, 14 + i // 2, 1 + 2 * (i % 2), 2, p, trem=3, **(dict(dyn='ff', wedge='>') if i == 0 else END if i == 3 else {}))
    line('timp', 14, 1, 'Bb2:2* G2:2* C3:2* A2:2', first=dict(dyn='f', wedge='>'), last=END)
    put('bd', 14, 1, 2, NOISE, dyn='f')
    put('bd', 15, 1, 2, NOISE, dyn='mf')


def moon(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    line('fl', 16, 1, 'A4:1 D5:1 E5:2 F5:1 E5:0.5 D5:0.5 A5:2 G5:1.5 F5:0.5 D5:1 E5:1 F#5:4', first=dict(dyn='mp'), last=fade('p'))
    run('hp', 16, 1, .5, 'Bb2 F3 Bb3 D4 A4 D4 Bb3 F3 A2 F3 A3 C4 F4 C4 A3 F3 G2 D3 Bb3 D4 C3 G3 C4 E4 D3 A3 D4 F#4 A4 D5 F#5 A5', dyn='p')
    line('cel', 16, 2.5, 'A6:1 r:1 E6:1 r:1.5 C7:1 r:1 A6:1 r:1 D6:1 r:1 E6:1 r:1 A6:1 F#6:1', first=dict(dyn='pp'))
    for k, t in (('vn1', 'D5:4 C5:4 Bb4:2 C5:2 A4:4'), ('vn2', 'F4:4 F4:4 D4:2 E4:2 F#4:4'), ('va', 'Bb3:4 A3:4 G3:2 G3:2 A3:4'), ('vc', 'Bb2.F3:4 A2.F3:4 G2.D3:2 C3.G3:2 D2.A2:4'), ('cb', 'Bb1:4 A1:4 G1:2 C2:2 D2:4')):
        line(k, 16, 1, t, first=dict(dyn='pp'), last=fade('pp'))
    for k, t in (('sop', 'A4:4 Bb4:2 C5:2 A4:4'), ('alt', 'F4:4 G4:2 G4:2 F#4:4')):
        line(k, 17, 1, t, first=dict(dyn='pp'), last=fade('pp'))
    line('hn', 19, 1, 'A3:1 D4:1 E4:2', first=dict(dyn='p'))


def uranus(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    third = 1 / 3
    HIT = (21, 3 + 2 * third)                                                # 6 2/3 s into the event
    # 20 to the impact: cold and short, the striker is nearly there
    put('vn1', 20, 1, 4, 'B6', dyn='ppp')
    swell('vn1', 21, 1, 2 + 2 * third, 'B6', '<', dyn='pp', trem=3)
    put('vn2', 20, 1, 4, 'E6', dyn='ppp')
    swell('vn2', 21, 1, 2 + 2 * third, 'E6', '<', dyn='pp', trem=3)
    put('va', 20, 1, 4, 'B4', dyn='pp')
    swell('va', 21, 1, 2 + 2 * third, 'G4 C5', '<', dyn='p', trem=3)
    line('cel', 20, 1, 'E7:1 B6:1 F#7:1 B6:1 G7:1 B6:1', first=dict(dyn='p'))
    line('hp', 20, 1.5, 'B5:1 E5:1 F#5:1 B5:1', first=dict(dyn='pp'))
    put('cb', 20, 1, 4, 'E1', dyn='pp', wedge='<')
    put('cb', 21, 1, 2 + 2 * third, 'C1', wedge_end=True)
    climb = ((20, 1, 2, 'E2'), (20, 3, 2, 'F#2'), (21, 1, 1, 'G2'), (21, 2, 1, 'A2'), (21, 3, third, 'Bb2'), (21, 3 + third, third, 'B2'))
    for i, (b, bt, d, p) in enumerate(climb):
        put('vc', b, bt, d, p, **(dict(trem=3) if d >= 1 else {}), **(grow('pp') if i == 0 else END if i == 5 else {}))
        put('bcl', b, bt, d, p, **(grow('pp') if i == 0 else END if i == 5 else {}))
    line('hn', 20, 1, 'B3:1 E4:1 F#4:2 G4:1 F#4:0.5 E4:0.5', first=grow('p'), last=END)
    swell('timp', 21, 2, 1 + 2 * third, 'E2', '<', dyn='pp', trem=3)
    # the impact: cold, high brass and metal, little below; smaller than the other three
    hit = dict(dyn='f', art=['accent'])
    for k, p in (('tpt', 'E5 G5 B5'), ('hn', 'B3 E4 G4'), ('hn2', 'E3 Bb3'), ('tbn', 'E3 Bb3 E4'), ('tba', 'E1'), ('fl', 'E6 B6'), ('ob', 'G5 Bb5'), ('cl', 'E5')):
        put(k, *HIT, third, p, **hit)
    for k, p in (('vn1', 'B6'), ('vn2', 'G5 E6'), ('va', 'E4 Bb4'), ('vc', 'E2 B2'), ('cb', 'E1')):
        put(k, *HIT, third, p, **hit)
    for k, p in (('vn1', 'B6'), ('vn2', 'G5 E6'), ('va', 'E4 Bb4'), ('vc', 'E2 B2')):
        put(k, 21, 4, 1, p, trem=3, dyn='mf', wedge='>', wedge_end=True)
    put('cb', 21, 4, 1, 'E1', dyn='mf', wedge='>', wedge_end=True)
    put('cym', *HIT, third, NOISE, dyn='f')
    put('tamt', *HIT, third, NOISE, dyn='mf')
    put('bd', *HIT, third, NOISE, dyn='mf')
    put('timp', *HIT, third, 'E2', dyn='f')
    run('cel', 21, 4, .25, 'E7 D7 B6 G6', dyn='f')
    run('hp', 21, 4, .25, 'B5 G5 F#5 E5', dyn='mf')
    # 22-26: it tips over, slowly: the top sinks, the bottom rises; from bar 25 beat 3 it rolls away on an open A
    for k, t in (('vn1', 'Bb5:3 Ab5:3 F5:6 Gb5:2 E5:6'), ('vn2', 'Gb5:3 Eb5:3 Db5:6 Db5:2 D5:6'), ('va', 'Eb4.Bb4:3 C4.Ab4:3 F4.Bb4:6 Db4.Gb4:2 A3.E4:6'),
                 ('vc', 'Gb2:3 Ab2:3 Bb2:6 Gb2:2 A2:6'), ('cb', 'Gb1:3 Ab1:3 Bb1:6 Gb1:2 A1:6')):
        line(k, 22, 1, t, first=dict(dyn='mp', wedge='>'), last=END)
    for k, t in (('hn', 'Bb3.Eb4:3 C4.Eb4:3 Bb3.Db4:6'), ('tbn', 'Gb3:3 Ab3:3 F3:6')):
        line(k, 22, 1, t, first=dict(dyn='p', wedge='>'), last=END)
    line('ob', 23, 3, 'F5:1.5 Eb5:0.75 Db5:0.75 Bb4:3 Db5:2 D5:3 E5:3', first=dict(dyn='mp'), last=END | dict(wedge='>'))
    line('cel', 23, 3, 'F6:1 r:2 Db6:1 r:2 Gb6:1 r:1 E6:1 r:2 A6:1', first=dict(dyn='pp'))


def giants(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run

    def loop(k, bar, beat, bars, pattern, book, i0=0, art=None, **first):
        """an endless pattern of chord-tone numbers in eighths; the chord may change under it"""
        i = 0
        for e in range(bars * 8):
            q = S.T(bar, beat) + e * .5
            c = up(book[min(int(e // 4), len(book) - 1)])
            S.P[k].add(q, .5, [c[pattern[(e + i0) % len(pattern)]]], **(first if e == 0 else {}))
            i += 1
    mid = ['D4 F4 A4 D5'] * 4 + ['D4 F4 Bb4 D5'] * 2 + ['D4 G4 Bb4 D5', 'E4 G4 C5 E5']
    high = ['A4 D5 F5 A5'] * 4 + ['Bb4 D5 F5 Bb5'] * 2 + ['Bb4 D5 G5 Bb5', 'C5 E5 G5 C6']
    loop('va', 27, 1, 4, (0, 2, 1, 3), mid, dyn='p', wedge='<')
    loop('vn2', 27, 1, 4, (0, 1, 2), high, dyn='p', wedge='<')
    loop('cl', 27, 1, 4, (3, 2, 1, 0, 2), mid, dyn='p', wedge='<')
    loop('hp', 27, 1, 4, (0, 1, 2, 3, 2, 1, 2), high, dyn='p')
    line('cb', 27, 1, 'D1:8 Bb1:4 G1:2 C2:2', first=grow('p'), last=END)
    line('vc', 27, 1, 'D2.A2:8 Bb2.F3:4 G2.D3:2 C3.G3:2', first=grow('p'), last=END)
    line('bn', 28, 1, 'D2:4 Bb2:4 G2:2 C3:2', first=grow('p'), last=END)
    line('hn', 28, 1, 'A3:1 D4:1 E4:2 F4:1 E4:0.5 D4:0.5 Bb4:2 A4:2 G4:1 C5:1', first=grow('mp'), last=END)
    line('hn2', 29, 1, 'F3.Bb3:4 G3.Bb3:2 E3.C4:2', first=grow('p'), last=END)
    line('vn1', 28, 1, 'A5:4 Bb5:4 D6:2 E6:2', first=grow('pp'), last=END)
    line('fl', 29, 1, 'F5:4 G5:2 G5:2', first=grow('p'), last=END)
    line('tbn', 30, 1, 'D3.G3.Bb3:2 E3.G3.C4:2', first=grow('mp'), last=END)
    swell('timp', 30, 1, 4, 'C3', '<', dyn='pp', trem=3)
    for k, t in (('sop', 'D5:2 E5:2'), ('alt', 'Bb4:2 C5:2'), ('ten', 'D4:2 G4:2'), ('bas', 'G2:2 C3:2')):
        line(k, 30, 1, t, first=grow('p'), last=END)
    # 31-33: Neptune
    f = dict(dyn='f')
    line('vn1', 31, 1, 'Ab5:1 Db6:1 Eb6:2 F6:1 Eb6:0.5 Db6:0.5 Bb5:2 Bb5:1 Ab5:0.5 F5:0.5 Eb5:2', first=f, last=END | dict(wedge='>'))
    line('vn2 hn', 31, 1, 'Ab4:1 Db5:1 Eb5:2 F5:1 Eb5:0.5 Db5:0.5 Bb4:2 Bb4:1 Ab4:0.5 F4:0.5 Eb4:2', first=f, last=END | dict(wedge='>'))
    line('hn2', 31, 1, 'F3.Ab3:4 Gb3.Db4:4 Gb3.Bb3:2 Ab3.Db4:2', first=f, last=END | dict(wedge='>'))
    line('tpt', 31, 1, 'F5.Ab5:4 Gb5.Bb5:4 Gb5:2 Eb5:2', first=dict(dyn='mf'), last=END | dict(wedge='>'))
    line('tbn', 31, 1, 'Db3.Ab3.F4:4 Db3.Bb3.Gb4:4 Db3.Gb3.Bb3:2 Db3.Ab3.Eb4:2', first=dict(dyn='mf'), last=END | dict(wedge='>'))
    line('tba', 31, 1, 'Db2:4 Gb1:4 Gb1:2 Ab1:2', first=dict(dyn='mf'), last=END | dict(wedge='>'))
    line('cb', 31, 1, 'Db1:4 Gb1:4 Gb1:2 Ab1:2', first=f, last=END | dict(wedge='>'))
    line('vc', 31, 1, 'Db2.Ab2:4 Gb2.Db3:4 Gb2.Db3:2 Ab2.Eb3:2', first=f, last=END | dict(wedge='>'))
    line('bn', 31, 1, 'Db3:4 Gb2:4 Gb2:2 Ab2:2', first=dict(dyn='mf'), last=END | dict(wedge='>'))
    wave = lambda c, k=1: [c[i] for i in (3, 2, 1, 0, 1, 2, 3, 1)] * k
    db, gb, ab = up('F4 Ab4 Db5 F5'), up('Gb4 Bb4 Db5 Gb5'), up('Eb4 Ab4 Db5 Eb5')
    run('va', 31, 1, .25, wave(db, 2) + wave(gb, 2) + wave(gb) + wave(ab), dyn='mf')
    run('cl', 31, 1, .25, wave(db[::-1], 2) + wave(gb[::-1], 2) + wave(gb[::-1]) + wave(ab[::-1]), dyn='mf')
    sparks = 'F7 Db7 Ab6 F6 Ab6 Db7 Ab6 F6 Gb7 Db7 Bb6 Gb6 Bb6 Db7 Bb6 Gb6 Gb7 Db7 Bb6 Gb6 Eb7 Db7 Ab6 Eb6'
    run('cel', 31, 1, .5, sparks, dyn='mf')
    run('fl', 31, 1, .5, 'F6 Db6 Ab5 F6 Eb6 Db6 Ab5 F5 Gb6 Db6 Bb5 Gb6 F6 Db6 Bb5 Gb5 Gb6 Db6 Bb5 Gb5 Eb6 Db6 Ab5 Eb5', dyn='mf')
    line('hp', 31, 1, 'Db2.Ab2.Db3.F3.Ab3:4 Gb1.Db2.Gb2.Bb2.Db3:4 Gb1.Db2.Gb2.Bb2:2 Ab1.Eb2.Ab2.Db3:2', first=f)
    for k, t in (('sop', 'F5:4 Gb5:4 Gb5:2 Eb5:2'), ('alt', 'Ab4:4 Bb4:4 Bb4:2 Ab4:2'), ('ten', 'Db4:4 Db4:4 Db4:4'), ('bas', 'Ab2:4 Gb2:4 Gb2:2 Ab2:2')):
        line(k, 31, 1, t, first=dict(dyn='mf'), last=END | dict(wedge='>'))
    put('cym', 31, 1, 4, NOISE, dyn='mf')
    put('bd', 31, 1, 2, NOISE, dyn='mf')
    put('bd', 32, 1, 2, NOISE, dyn='mp')
    put('timp', 31, 1, 4, 'Ab2', dyn='mf', trem=3)
    swell('timp', 32, 1, 4, 'Gb2', '>', dyn='mf', trem=3)
    # 34-35: the whole system, thinned out
    for k, t in (('vn1', 'F5:4 F5:2 D5:2'), ('vn2', 'Db5:4 Bb4:2 A4:2'), ('va', 'F4:4 D4:2 E4:2'), ('vc', 'Bb2.Ab3:4 G2.F3:2 A2.G3:2'), ('cb', 'Bb1:4 G1:2 A1:2')):
        line(k, 34, 1, t, first=dict(dyn='p', wedge='>'), last=END)
    loop('hp', 34, 1, 2, (0, 1, 2, 3, 2, 1, 2), ['Bb4 Db5 F5 Ab5'] * 2 + ['Bb4 D5 F5 G5', 'A4 D5 E5 G5'], dyn='p')
    loop('cl', 34, 1, 1, (3, 2, 1, 0, 2), ['Db4 F4 Ab4 Bb4'] * 2, dyn='pp')
    line('cel', 34, 1.5, 'F6:1 Ab6:1 Db7:1 Bb6:1 F6:1 G6:1 E6:1', first=dict(dyn='pp'))
    line('hn', 34, 3, 'F3:1 Bb3:1 C4:2 C#4:2', first=dict(dyn='p'), last=fade('p'))


def oceans(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    for k, t in (('vn1', 'A4:2 D5:2 E5:4 F#5:2 E5:1 D5:1 B5:4 C6:3 B5:1 A5:2 G5:2 A5:8'),
                 ('vn2', 'F#4:4 A4:4 B4:4 D5:4 E5:4 C5:4 D5:8'),
                 ('va', 'D4:4 E4:4 F#4:4 G4:4 G4:4 F4:2 E4:2 G4:4 F#4:4'),
                 ('vc', 'D3.A3:4 C#3.A3:4 B2.F#3:4 G2.D3:4 C3.G3:4 F2.C3:2 E2.C3:2 D2.A2:8'),
                 ('cb', 'D2:4 C#2:4 B1:4 G1:4 C2:4 F1:2 E1:2 D1:8')):
        line(k, 36, 1, t, first=dict(dyn='mp'), last=fade('mp'))
    for k, t in (('sop', 'D5:4 D5:4 E5:4 F5:2 E5:2 D5:8'), ('alt', 'B4:4 B4:4 G4:4 A4:2 G4:2 G4:4 F#4:4'), ('ten', 'F#3:4 G3:4 C4:4 C4:4 A3:8'), ('bas', 'B2:4 G2:4 C3:4 F2:2 E2:2 D3:8')):
        line(k, 38, 1, t, first=dict(dyn='mp'), last=fade('p'))
    line('hn', 38, 1, 'B3.D4:4 B3.D4:4 C4.E4:4 C4.F4:2 C4.E4:2 A3.D4:4', first=dict(dyn='mp'), last=fade('mp'))
    line('ob', 39, 1, 'B4:4 C5:3 B4:1 A4:2 G4:2 A4:4', first=dict(dyn='mp'), last=fade('mp'))
    line('bn', 39, 1, 'G2:4 C3:4 F2:2 E2:2 D2:4', first=dict(dyn='mp'), last=fade('mp'))
    line('tbn', 40, 1, 'C3.G3:4 F3.C4:2 E3.C4:2', first=dict(dyn='mp'), last=fade('mp'))
    line('tba', 40, 1, 'C2:4 F1:2 E1:2', first=dict(dyn='mp'), last=fade('mp'))
    put('timp', 40, 1, 2, 'C3', dyn='p', trem=3)
    chords = {36: 'D5 F#5 A5', 37: 'C#5 E5 A5', 38: 'D5 F#5 B5', 39: 'D5 G5 B5', 40: 'E5 G5 C6', 41: 'C5 F5 A5', 42: 'D5 G5 A5', 43: 'D5 F#5 A5'}
    at = [round(t * 4) / 4 for t in LATE]                                    # the small impacts: glints, each a note of the chord that sounds
    for i, q in enumerate(at):
        c = up(chords[int(q // 4) + 1])
        d = min(1, (at[i + 1] if i + 1 < len(at) else q + 1) - q)
        S.P['cel'].add(q, d, [c[(i * 2) % 3] + 12], **(dict(dyn='p') if i == 0 else {}))
        S.P['hp'].add(q, d, [c[(i * 2) % 3]], **(dict(dyn='p') if i == 0 else {}))

    # the large impact, seen from close by: a low blow on the G that is sounding; the chorale is not interrupted
    q = BIG
    for k, p in (('tbn', 'G2 D3 G3'), ('tba', 'G1'), ('hn2', 'G2 D3'), ('bcl', 'G2'), ('timp', 'G2')):
        S.P[k].add(q, .875, up(p), dyn='f', art=['accent'])
    S.P['bd'].add(q, .875, NOISE, dyn='f')
    S.P['tamt'].add(q, 1.875, NOISE, dyn='mp')
    S.P['cym'].add(q, .875, NOISE, dyn='mp')
    S.P['hp'].add(q, .875, up('G1 D2 G2 D3 G3'), dyn='f')
    S.P['cel'].add(q, .875, up('D6 G6 B6'), dyn='mf')
    # the water rises in the crater
    run('hp', 42, 1, 1, 'D3 A3 D4 G4 A4 D5 F#5 A5', dyn='p')
    put('cel', 43, 3, 2, 'D6', dyn='pp')


def build():
    S = Piece('From the rocky planets to the first oceans', BARS)
    for part in (mercury, theia, moon, uranus, giants, oceans):
        part(S)
    return S


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems())
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
