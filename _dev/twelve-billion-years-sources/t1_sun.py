"""Twelve billion years, file 1: the Sun and Jupiter. 4/4 at 60, one bar = 4 seconds, 24 bars = 96 s. Film 0:00 to 1:36.

D, first without a third, then minor, then D major when the Sun lights up; Jupiter in B-flat.
The Sun's theme is four bars: A D E | F# E D B' | C' B A G | A. Before the Sun burns we hear only its first three notes, then its minor shadow.
  bars  1-3   0:00  one low D. The supernova flash (2.6 s) gets nothing; as the blast crosses, strings and choir swell, crest at bar 3 beat 3 (10 s)
  bars  4-7   0:12  a horn finds the first three notes, an oboe answers a step further
  bars  8-11  0:28  the disk spins up: violas in eighths, then triplets, then sixteenths; horns with the theme in minor; jets in bar 10
  bars 12-16  0:44  the Sun lights up: whole orchestra and choir, the theme complete (12-15), then it recedes (16)
  bars 17-18  1:04  Jupiter's core: one plucked note for each rock that hits it, climbing
  bars 19-21  1:13  (bar 19 beat 2) gas pours in: two figures turning against each other, low brass swell
  bars 22-24  1:24  seen from above: wide and still, down to the low D again
"""
from tbykit import Piece, n, up

BARS = 24
IMPACTS = [65.08, 66.01, 66.63, 67.72, 68.49, 69.34, 70.15, 71.03, 71.72, 72.67]    # cues.json, small impacts on Jupiter's core
# level curve of the mix, (second, dB): the quiet bars lifted, the build held back, a short breath before the Sun
RIDE = [(0, 10), (6, 8), (8, 4), (12, 4), (16, 11), (27, 10), (32, 5), (36, 1), (40, -2), (43.45, -3), (43.95, -9), (44, 1), (55, 1), (60, 6), (64, 3), (72, 3), (76, 1),
        (83.9, 0), (84, 1), (87, 3), (89, 8), (96, 9)]
NOISE = [60]                                                                        # any pitch, for the unpitched parts


def cloud(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # bars 1-3: the low D, then the blast crossing the cloud
    put('cb', 1, 1, 6, 'D1', dyn='pp')
    put('vc', 1, 1, 4, 'D2', dyn='pp')           # an octave up as well, so that small speakers have it
    put('bcl', 1, 1, 8, 'D2', dyn='pp')
    swell('cb', 2, 3, 4, 'D1', '<', dyn='pp')
    swell('cb', 3, 3, 6, 'D1', '>', dyn='mf')
    swell('vc', 2, 1, 6, 'D2 A2', '<', dyn='ppp')
    swell('vc', 3, 3, 6, 'D2 A2', '>', dyn='mf')
    swell('va', 2, 3, 4, 'D4 A4', '<', dyn='pp', trem=3)
    swell('va', 3, 3, 4, 'E4 A4', '>', dyn='mf', trem=3)
    swell('vn1', 2, 1, 6, 'A6', '<', dyn='ppp')
    swell('vn1', 3, 3, 4, 'B6', '>', dyn='mf')
    put('vn1', 4, 3, 10, 'A6', dyn='ppp')
    swell('vn2', 2, 3, 4, 'D5 A5', '<', dyn='ppp', trem=3)
    swell('vn2', 3, 3, 4, 'E5 B5', '>', dyn='mf', trem=3)
    swell('sop', 2, 3, 4, 'D5', '<', dyn='pp')
    swell('sop', 3, 3, 5, 'E5', '>', dyn='mf')
    swell('alt', 2, 3, 4, 'A4', '<', dyn='pp')
    swell('alt', 3, 3, 5, 'A4', '>', dyn='mf')
    swell('ten', 3, 1, 2, 'A3', '<', dyn='p')
    swell('ten', 3, 3, 4, 'B3', '>', dyn='mf')
    run('hp', 3, 1, .25, 'D2 A2 D3 E3 A3 B3 D4 E4', dyn='p')
    put('hp', 3, 3, 2, 'A4 E5 B5', dyn='mf')
    put('tamt', 3, 3, 4, NOISE, dyn='p')
    swell('bd', 3, 1, 2, NOISE, '<', dyn='pp', trem=3)
    put('bd', 3, 3, 1, NOISE, dyn='mp')
    swell('hn2', 3, 3, 4, 'D3 A3', '>', dyn='mp')
    # bars 4-7: the first three notes
    line('hn', 4, 3, 'A3:1 D4:1 E4:4', first=dict(dyn='p'))
    line('ob', 6, 1, 'A4:1 D5:1 E5:1 F5:4', first=dict(dyn='p'))
    line('va', 5, 1, 'D4.F4:4 D4.G4:4 D4.E4:4', first=dict(dyn='pp'))
    line('vc', 5, 1, 'Bb2.F3:4 G2.Bb2:4 A2.E3:4', first=dict(dyn='pp'))
    line('cb', 5, 1, 'Bb1:4 G1:4 A1:4', first=dict(dyn='pp'))
    put('vn2', 5, 1, 12, 'A5', dyn='ppp')
    put('vn1', 7, 1, 4, 'A6', dyn='ppp')
    line('cel', 4, 4, 'E6:1 r:2 A6:1 r:4 D6:1 r:1.5 E6:1', first=dict(dyn='pp'))


def disk(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    dm, bb, gm, cc, asus, aa = (up(x) for x in ('D4 F4 A4 D5', 'D4 F4 Bb4 D5', 'D4 G4 Bb4 D5', 'E4 G4 C5 E5', 'D4 E4 A4 D5', 'C#4 E4 A4 C#5'))
    wave = lambda c, k=1: [c[i] for i in (0, 1, 2, 3, 2, 1, 2, 1)] * k
    three = lambda c: [c[i] for i in (0, 1, 2, 3, 2, 1)] * 2
    run('va', 8, 1, .5, wave(dm), dyn='p')
    run('va', 9, 1, 1 / 3, three(bb), dyn='mp')
    run('va vn2', 10, 1, .25, wave(gm) + wave(cc), dyn='mf', wedge='<')
    run('va vn2', 11, 1, .25, wave(asus) + wave(aa), dyn='f')
    swell('vn2', 9, 3, 2, 'F5 Bb5', '<', dyn='pp')
    line('vc', 8, 1, 'D2.A2:4 Bb2.F3:4 G2.D3:2 C3.G3:2 A2.E3:4', first=dict(dyn='p', wedge='<'), last=dict(wedge_end=True))
    put('cb', 8, 1, 8, 'D1', dyn='p')
    line('cb', 10, 1, 'D1:4 A1:4', first=dict(dyn='mf', wedge='<'), last=dict(wedge_end=True))
    put('bn', 8, 1, 8, 'D2', dyn='p')
    line('bn', 10, 1, 'D2.G2:4 A2.E3:4', first=dict(dyn='mf', wedge='<'), last=dict(wedge_end=True))
    line('hn', 8, 1, 'A3:1 D4:1 E4:2 F4:1 E4:0.5 D4:0.5 Bb4:2', first=dict(dyn='mp'))
    line('hn hn2', 10, 1, 'A4:1.5 G4:0.5 A4:1 Bb4:1 A4:2 A4:1 C#5:0.5', first=dict(dyn='mf', wedge='<'), last=dict(wedge_end=True))
    line('cl', 9, 1, 'F4:1 E4:0.5 D4:0.5 Bb4:2 A4:1.5 G4:0.5 A4:1 Bb4:1 A4:2 A4:1 C#5:0.5', first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    line('vn1', 8, 1, 'A5:4 Bb5:4', first=dict(dyn='pp', wedge='<'), last=dict(wedge_end=True))
    put('vn1', 10, 1, 6, 'D6', dyn='mf', trem=3)
    put('vn1', 11, 3, 1.5, 'E6', dyn='f', trem=3)
    # the jets: a rush upwards from 38.5 s
    run('fl', 10, 3.5, .25, 'E5 F5 G5 A5 Bb5 C6', dyn='mf')
    line('fl', 11, 1, 'D6:2 E6:1.5', first=dict(dyn='f'))
    run('hp', 10, 3.5, .25, 'C3 E3 G3 C4 E4 G4', dyn='mf')
    run('hp', 11, 1, .25, 'A2 E3 A3 D4 E4 A4 D5 E5 C#5 A4 E5 A5 C#6 E6', dyn='f')
    put('ob', 11, 1, 3.5, 'A5', dyn='f')
    line('tbn', 10, 1, 'D3.G3.Bb3:2 E3.G3.C4:2 E3.A3.D4:2 E3.A3.C#4:1.5', first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    line('tba', 10, 1, 'D2:4 A1:3.5', first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    line('tpt', 11, 1, 'D5:2 C#5.E5:1.5', first=dict(dyn='mf', wedge='<'), last=dict(wedge_end=True))
    put('timp', 10, 1, 4, 'D2', dyn='pp', trem=3, wedge='<')
    put('timp', 11, 1, 4, 'A2', dyn='mf', trem=3, wedge_end=True)
    swell('bd', 11, 1, 4, NOISE, '<', dyn='p', trem=3)
    for k, t in (('sop', 'D5:2 E5:1.5'), ('alt', 'A4:3.5'), ('ten', 'E4:3.5'), ('bas', 'A2:3.5')):
        line(k, 11, 1, t, first=dict(dyn='p', wedge='<'), last=dict(wedge_end=True) if ' ' in t else dict(dyn='p', wedge='<', wedge_end=True))


def sun(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    ff = dict(dyn='ff')
    fade = lambda d: dict(dyn=d, wedge='>', wedge_end=True)
    theme = 'A4:1* D5:1 E5:2 F#5:1 E5:0.5 D5:0.5 B5:2 C6:1.5 B5:0.5 A5:1 G5:1 '
    line('vn1 fl', 12, 1, theme + 'A5:4', first=ff, last=fade('f'))
    line('hn hn2', 12, 1, theme + 'A5:4', oct=-1, first=ff, last=fade('f'))
    line('vn2', 12, 1, theme, oct=-1, first=ff)
    put('vn2', 15, 1, 4, 'D5 A5', **fade('f'))
    line('ob sop', 12, 1, 'A4:1 D5:1 E5:2 F#5:1 E5:0.5 D5:0.5 G5:2 G5:2 F5:2 F#5:4', first=ff, last=fade('f'))
    line('tpt', 12, 1, 'D5.F#5:2* D5.A5:2 D5.F#5:2 D5.G5:2 E5.G5:2 F5.A5:2 D5.F#5:4', first=ff, last=fade('f'))
    line('tbn', 12, 1, 'D3.A3.F#4:4* D3.B3.F#4:2 D3.B3.G4:2 E3.C4.G4:2 F3.C4.F4:2 D3.A3.D4:4', first=ff, last=fade('mf'))
    line('tba cb', 12, 1, 'D1:4* B1:2 G1:2 C2:2 F1:2 D1:4', first=ff, last=fade('mf'))
    line('bn', 12, 1, 'D2.A2:4 B2:2 G2:2 C3:2 F2:2 D2:4', first=ff, last=fade('mf'))
    for b, bt, d, v, c in ((12, 1, 4, 'D4 F#4', 'D3 A3'), (13, 1, 2, 'D4 F#4', 'B2 F#3'), (13, 3, 2, 'D4 G4', 'G2 D3'), (14, 1, 2, 'E4 G4', 'C3 G3'), (14, 3, 2, 'F4 A4', 'F2 C3')):
        put('va', b, bt, d, v, trem=3, **(ff if b == 12 else {}))
        put('vc', b, bt, d, c, trem=3, **(ff if b == 12 else {}))
    line('va', 15, 1, 'D4.G4:1.5 D4.F#4:2.5', first=dict(dyn='mf'))
    swell('vc', 15, 1, 4, 'D2 A2', '>', dyn='mf')
    wave = lambda c, k=1: [c[i] for i in (0, 1, 2, 3, 2, 1, 2, 1)] * k
    D, B, G, C, F = (up(x) for x in ('D4 F#4 A4 D5', 'D4 F#4 B4 D5', 'D4 G4 B4 D5', 'E4 G4 C5 E5', 'F4 A4 C5 F5'))
    run('cl', 12, 1, .25, wave(D, 2) + wave(B) + wave(G) + wave(C) + wave(F), dyn='ff')
    swell('cl', 15, 1, 4, 'D5', '>', dyn='mf')
    line('alt', 12, 1, 'F#4:4 F#4:2 B4:2 G4:2 A4:2 G4:1.5 F#4:2.5', first=ff, last=fade('mf'))
    line('ten', 12, 1, 'A3:4 B3:2 D4:2 C4:2 C4:2 A3:4', first=ff, last=fade('mf'))
    line('bas', 12, 1, 'D3:4 B2:2 G2:2 C3:2 F2:2 D3:4', first=ff, last=fade('mf'))
    put('tamt', 12, 1, 8, NOISE, dyn='f')
    put('cym', 12, 1, 4, NOISE, dyn='ff')
    put('cym', 14, 1, 4, NOISE, dyn='mf')
    for b, bt, v in ((12, 1, 'ff'), (13, 3, 'f'), (14, 1, 'f'), (15, 1, 'mf')):
        put('bd', b, bt, 2, NOISE, dyn=v)
    put('timp', 12, 1, 4, 'D2', dyn='ff', trem=3)
    line('timp', 13, 1, 'B2:2* G2:2* C3:2* F2:2*', first=dict(dyn='f'))
    swell('timp', 15, 1, 4, 'D2', '>', dyn='mf', trem=3)
    line('hp', 12, 1, 'D2.A2.D3.F#3.A3.D4:4 B1.F#2.B2.D3.F#3:2 G1.D2.G2.B2.D3:2 C2.G2.C3.E3.G3:2 F1.C2.F2.A2.C3:2', first=ff)
    run('hp', 15, 1, .5, 'D3 A3 D4 F#4 A4 D5 F#5 A5', dyn='mf')
    # bar 16: it recedes
    line('hn', 16, 1, 'A3:1 D4:1 E4:2', first=dict(dyn='p'))
    line('vn1', 16, 1, 'D6:4', first=dict(dyn='pp'))
    put('vn2', 16, 1, 4, 'A5', dyn='pp')
    put('va', 16, 1, 4, 'D4 A4', dyn='pp')
    swell('vc', 16, 1, 4, 'D2 A2', '>', dyn='p')
    swell('cb', 16, 1, 4, 'D1', '>', dyn='p')
    swell('alt', 16, 1, 4, 'F#4', '>', dyn='pp')
    swell('ten', 16, 1, 4, 'A3', '>', dyn='pp')
    run('cel', 15, 3, .5, 'A6 F#6 D6 A5 F#6 D6 A5 E6 D6 A5', dyn='p')


def jupiter(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # bars 17-18: one plucked note for each rock, placed to 1/8 of a beat
    climb = ['G2', 'D3', 'G3', 'Bb3', 'C4', 'D4', 'F4', 'G4', 'A4', 'Bb4']
    at = [round(t * 8) / 8 for t in IMPACTS] + [73]
    for i, p in enumerate(climb):
        d = min(.5, at[i + 1] - at[i])
        lead = dict(dyn='mp') if i == 0 else dict(dyn='mf') if i == 6 else {}
        S.P['hp'].add(at[i], d, [n(p) - 12, n(p)], **lead)
        S.P['vc'].add(at[i], d, [n(p)], **lead, **({'tech': 'pizz.'} if i == 0 else {}))
        S.P['cel'].add(at[i], d, [n(p) + (24 if n(p) + 24 >= 72 else 36)], **(dict(dyn='p') if i == 0 else {}))
    put('cb', 17, 1, 8, 'G1', dyn='pp')
    swell('bcl', 17, 1, 8, 'G2', '<', dyn='pp')
    swell('bn', 17, 3, 6, 'D3', '<', dyn='pp')
    swell('cl', 18, 1, 4, 'Bb3', '<', dyn='pp')
    put('vn2', 17, 1, 8, 'D5', dyn='ppp', trem=3)
    swell('vn1', 18, 1, 4, 'A5', '<', dyn='ppp', trem=3)
    put('va', 17, 1, 8, 'G3', dyn='pp')
    # bars 19-21: gas pours in, with the cut on beat 2 of bar 19
    line('cb', 19, 1, 'Bb1:4 Gb1:4 Eb1:2 F1:2', first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    put('timp', 19, 2, 3, 'Bb2', dyn='mp', trem=3)
    put('bd', 19, 2, 1, NOISE, dyn='mf')
    put('tamt', 19, 2, 4, NOISE, dyn='pp')
    hi = {'Bb': 'F4 Bb4 D5 F5', 'Gb': 'Gb4 Bb4 Db5 Gb5', 'Ebm': 'Gb4 Bb4 Eb5 Gb5', 'F': 'F4 A4 C5 F5'}
    lo = {'Bb': 'D4 F4 Bb4 D5', 'Gb': 'Db4 Gb4 Bb4 Db5', 'Ebm': 'Eb4 Gb4 Bb4 Eb5', 'F': 'C4 F4 A4 C5'}
    rise = lambda c, k: up(c) * k
    fall = lambda c, k: up(c)[::-1] * k
    for k, way, book in (('vn2', rise, hi), ('va', fall, lo), ('cl', fall, lo)):
        run(k, 19, 2, .25, way(book['Bb'], 3), dyn='p')
        run(k, 20, 1, .25, way(book['Gb'], 4), dyn='mp')
        run(k, 21, 1, .25, way(book['Ebm'], 2) + way(book['F'], 2), dyn='mf')
    run('fl', 20, 1, .25, fall('Gb5 Bb5 Db6 Gb6', 4), dyn='mp')
    run('fl', 21, 1, .25, fall('Gb5 Bb5 Eb6 Gb6', 2) + fall('F5 A5 C6 F6', 2), dyn='mf')
    low = 'F3:1 Bb3:1 C4:1 Db4:1 C4:0.5 Bb3:0.5 Gb4:2 F4:1.5 Eb4:0.5 C4:1 F4:1'
    line('hn hn2', 19, 2, low, first=dict(dyn='mf', wedge='<'), last=dict(wedge_end=True))
    line('tbn', 19, 2, low, first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    line('tba', 19, 2, 'Bb1:3 Gb1:4 Eb2:2 F1:2', first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    line('bn', 19, 2, 'Bb2:3 Gb2:4 Eb2:2 F2:2', first=dict(dyn='mp', wedge='<'), last=dict(wedge_end=True))
    put('vc', 19, 2, 3, 'Bb2 F3', dyn='mf', tech='arco', trem=3)
    put('vc', 20, 1, 4, 'Gb2 Db3', trem=3)
    put('vc', 21, 1, 2, 'Eb2 Bb2', dyn='f', trem=3)
    put('vc', 21, 3, 2, 'F2 C3', trem=3)
    put('vn1', 20, 1, 4, 'Db6', dyn='mp', trem=3, wedge='<')
    put('vn1', 21, 1, 2, 'Eb6', trem=3)
    put('vn1', 21, 3, 2, 'F6', trem=3, wedge_end=True)
    line('ten', 19, 2, 'F3:3 Gb3:4 Gb3:2 A3:2', first=dict(dyn='p', wedge='<'), last=dict(wedge_end=True))
    line('bas', 19, 2, 'Bb2:3 Gb2:4 Bb2:2 F2:2', first=dict(dyn='p', wedge='<'), last=dict(wedge_end=True))
    line('timp', 20, 1, 'Gb2:4 Eb2:2', first=dict(dyn='mp'))
    swell('timp', 21, 3, 2, 'F2', '<', dyn='mf', trem=3)
    line('tpt', 21, 1, 'Bb4.Eb5:2 C5.F5:2', first=dict(dyn='p', wedge='<'), last=dict(wedge_end=True))
    # bars 22-24: from above
    for k, p, v in (('cb', 'Bb1', 'f'), ('vc', 'Bb2 F3', 'f'), ('va', 'D4 F4', 'mf'), ('vn2', 'C5 F5', 'mf'), ('vn1', 'D6', 'mf'), ('hn', 'D4 F4', 'f'), ('hn2', 'Bb3', 'f'),
                    ('sop', 'F5', 'mp'), ('alt', 'C5', 'mp'), ('ten', 'D4', 'mp'), ('bas', 'Bb2', 'mp')):
        swell(k, 22, 1, 4, p, '>', dyn=v)
    swell('tbn', 22, 1, 3, 'F3 Bb3', '>', dyn='mf')
    swell('tba', 22, 1, 3, 'Bb1', '>', dyn='mf')
    put('bd', 22, 1, 2, NOISE, dyn='mf')
    put('tamt', 22, 1, 8, NOISE, dyn='mp')
    swell('timp', 22, 1, 2, 'Bb2', '>', dyn='mf', trem=3)
    swell('sop', 23, 1, 4, 'D5', '>', dyn='pp')
    swell('alt', 23, 1, 4, 'Bb4', '>', dyn='pp')
    run('hp', 22, 1, .5, 'Bb2 F3 Bb3 C4 D4 F4 C5 D5', dyn='mf')
    run('hp', 23, 1, .5, 'Eb3 Bb3 D4 F4 G4 Bb4 D5 F5', dyn='p')
    run('hp', 24, 1, .5, 'D3 Bb3 D4 G4', dyn='pp')
    run('cel', 22, 1, 1, 'F6 D6 C6 D6 G6 F6 D6 F6', dyn='p')
    put('cel', 24, 1, 2, 'D6', dyn='pp')
    for k, p, v in (('cb', 'Eb1', 'p'), ('vc', 'Eb2 Bb2', 'p'), ('va', 'G3 D4', 'pp'), ('vn2', 'F5', 'pp'), ('vn1', 'D6', 'pp')):
        put(k, 23, 1, 4, p, dyn=v)
    line('hn', 23, 3, 'F3:1 Bb3:1 A3:4', first=dict(dyn='p'), last=dict(wedge='>', wedge_end=True))
    swell('cb', 24, 1, 4, 'D1', '>', dyn='pp')
    line('vc', 24, 1, 'D2.G2:2 D2.A2:2', first=dict(dyn='pp'))
    line('va', 24, 1, 'Bb3.D4:2 A3.D4:2', first=dict(dyn='pp'))
    put('vn2', 24, 1, 4, 'D5', dyn='ppp')
    put('vn1', 24, 1, 4, 'A5', dyn='ppp')


def build():
    S = Piece('The Sun and Jupiter', BARS)
    cloud(S); disk(S); sun(S); jupiter(S)
    return S


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems())
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
