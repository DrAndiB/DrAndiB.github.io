"""Twelve billion years, file 3: the worlds diverge, from Mars to snowball Earth. 4/4 at 60, 32 bars = 128 s. Film 4:28 to 6:36.

The quiet file. Only Venus gets heavy.
  bars  1- 7  4:28  Mars: the cellos alone with the theme in minor over rippling harp; from bar 4 the ripples thin out, the cellos forget the end of the tune, bare wind
  bars  8-14  4:56  Venus: the theme in warm low flutes; from bar 11 beat 3 chords creep up by half steps over a low E, thick and hot, crest at bar 14, then it lies there
  bars 15-20  5:24  life: the theme's first three notes as a tiny figure, first one clarinet, then more and more, each at its own pace
  bars 21-26  5:48  oxygen: bright strings climb A D E F# E D B; the B turns to B-flat when oxygen proves a poison; the figures stop
  bars 27-32  6:12  snowball: the high A stays, bare and cold, celesta slower and slower; bar 30 beat 3 warmth from below; bars 31-32 theme and figures together
"""
from tbykit import Piece, n, up, grow, fade, sink, END, NOISE

BARS = 32
LOUD = -21.0                                                   # 3 dB under the other files: there is no full orchestra in it
RIDE = [(0, 10), (16, 10), (27, 9), (28, 5), (32, 2), (37, 1), (38.5, -3), (40, 2), (43, 2), (44, -1), (48, -2), (55, -1), (56.2, 0), (58, 13), (62, 11), (66, 7), (76, 5), (80, 8),
        (84, 6), (92, 4.5), (97, 4), (100, 8), (103, 11), (105, 17), (110, 14), (113, 11), (117, 10), (119, 4), (120, 3), (124, 2), (128, 3)]


def mars(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    line('svc', 1, 1, 'A3:1 D4:1 E4:2 F4:1 E4:0.5 D4:0.5 Bb4:2 A4:1.5 G4:0.5 F4:1 E4:1 D4:2 C4:1 Bb3:1 A3:3', first=dict(dyn='mp'), last=fade('p'))
    line('svc', 6, 1, 'A3:1 D4:1 E4:3', first=dict(dyn='p'), last=fade('p'))
    run('hp', 1, 1, .5, 'D3 A3 D4 F4 A4 E5 A4 F4 Bb2 F3 Bb3 D4 A4 D5 A4 D4 G2 D3 Bb3 D4 F4 A4 F4 D4', dyn='mp')
    run('hp', 4, 1, 1, 'A2 G3 Bb3 D4', dyn='p')
    run('hp', 5, 1, 2, 'D3 A3 D3', dyn='pp')
    line('cb', 1, 1, 'D2:4 Bb1:4 G1:4 A1:4 D1:8', first=dict(dyn='pp'), last=fade('pp'))
    line('vc', 1, 1, 'D3:4 Bb2.F3:4 G2.D3:4 A2:4 D2:4', first=dict(dyn='pp'), last=fade('pp'))
    line('va', 1, 1, 'F3.A3:4 F3.D4:4 F3.Bb3:4 E3.Bb3:4 D3.A3:4', first=dict(dyn='pp'), last=fade('pp'))
    line('vn2', 1, 1, 'A4:4 A4:4 D5:4 G4:4', first=dict(dyn='ppp'))
    line('cl', 2, 1, 'D4:2 F4:2 Bb3:2 D4:2', first=dict(dyn='pp'), last=fade('pp'))
    # the solar wind: bare high strings, a breath that comes and goes
    put('vn1', 5, 1, 12, 'A6', dyn='p')
    swell('vn2', 5, 3, 2, 'E6', '<', dyn='ppp', trem=3)
    swell('vn2', 6, 1, 3, 'D6', '>', dyn='p', trem=3)
    line('fl', 6, 4, 'A4:1 D5:1 E5:2', first=dict(dyn='pp'), last=fade('pp'))


def venus(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    line('fl', 8, 3, 'B4:1 E5:1 F#5:2 G5:1 F#5:0.5 E5:0.5 C6:2 B5:1 A5:0.5 G5:0.5 F#5:2', first=dict(dyn='mp'), last=fade('mp'))
    line('cl', 8, 1, 'G4:2 G4:1 B4:1 B4:2 E4:1 C5:1 E5:2 D5:1 C5:1 B4:2', first=dict(dyn='p'), last=fade('p'))
    run('hp', 8, 1, .5, 'E3 B3 E4 G4 B4 F#5 B4 G4 C3 G3 C4 E4 B4 E5 B4 E4 A2 E3 A3 C4 E4 B4 E4 C4', dyn='p')
    line('cb', 8, 1, 'E1:4 C2:4 A1:4 E1:12 E1:4', first=grow('p'), last=fade('f'))
    line('vc', 8, 1, 'E2.B2:4 C3.G3:4 A2.E3:4 E2.B2:2', first=dict(dyn='p'))
    line('va', 8, 1, 'E4.G4:4 E4.G4:4 C4.E4:4 C4.F#4:2', first=dict(dyn='p'))
    put('bcl', 8, 1, 4, 'E2', dyn='p')
    # the greenhouse: minor chords a half step higher every two beats, over the low E
    steps = ['E3 G3 B3', 'F3 Ab3 C4', 'F#3 A3 C#4', 'G3 Bb3 D4', 'Ab3 B3 Eb4', 'A3 C4 E4']
    at = [(11, 3), (12, 1), (12, 3), (13, 1), (13, 3), (14, 1)]

    def rising(kinds, idx, pick, oct=0, start=0, d='pp', top='f', trem=None):
        for k in kinds.split():
            for j, i in enumerate(range(start, 6)):
                c = [x + 12 * oct for x in up(steps[i])]
                a = grow(d) if j == 0 else fade(top) if i == 5 else {}
                if trem: a = dict(a, trem=trem)
                put(k, *at[i], 4 if i == 5 else 2, [c[x] for x in pick], **a)
    rising('tbn', 0, (0, 1, 2), d='p')
    rising('hn2', 0, (0, 2), d='p')
    rising('hn', 0, (1, 2), start=2, d='p')
    rising('va', 0, (0, 1), oct=1, d='p', trem=3)
    rising('vn2', 0, (1, 2), oct=1, d='p', trem=3)
    rising('vn1', 0, (0, 2), oct=2, start=1, d='pp', trem=3)
    rising('bas', 0, (0,), start=1, d='p')
    rising('ten', 0, (2,), start=1, d='p')
    rising('alt', 0, (0,), oct=1, start=1, d='p')
    rising('sop', 0, (2,), oct=1, start=2, d='p')
    rising('ob', 0, (2,), oct=1, start=3, d='mp')
    put('vc', 11, 3, 10, 'E2 B2', trem=3, **grow('p'))
    put('vc', 14, 1, 4, 'E2 Bb2', trem=3, **fade('f'))
    put('tba', 12, 1, 8, 'E1', **grow('p'))
    put('tba', 14, 1, 4, 'E1', **fade('f'))
    put('bn', 12, 1, 8, 'E2 B2', **grow('p'))
    put('bn', 14, 1, 4, 'E2 Bb2', **fade('f'))
    put('timp', 12, 1, 8, 'E2', trem=3, **grow('pp'))
    put('timp', 14, 1, 4, 'E2', trem=3, **fade('mf'))
    swell('bd', 13, 1, 4, NOISE, '<', dyn='pp', trem=3)
    put('bd', 14, 1, 2, NOISE, dyn='mf')
    put('tamt', 14, 1, 8, NOISE, dyn='mf')


LIFE = {15: 'D4 G4 A4', 16: 'D4 G4 B4', 17: 'D4 F#4 B4', 18: 'E4 G4 B4', 19: 'E4 F#4 C5', 20: 'E4 A4 B4',
        21: 'A4 D5 E5', 22: 'A4 C#5 E5', 23: 'F#4 B4 D5', 24: 'G#4 B4 E5', 25: 'G4 Bb4 D5', 26: 'A4 D5 E5', 31: 'A4 D5 E5', 32: 'F#4 B4 D5'}


def life(S):
    put, swell, line, run, cells = S.put, S.swell, S.line, S.run, S.cells
    cells('cl', 15, 2, 24, 8, LIFE, dyn='mp')
    cells('ob', 16, 3.5, 23, 7, LIFE, dyn='p')
    cells('fl', 17, 2, 24, 6, LIFE, oct=1, dyn='p')
    cells('hp', 17, 3.5, 24, 5, LIFE, dyn='mp')
    cells('cel', 18, 4, 24, 9, LIFE, oct=2, dyn='p')
    cells('bn', 19, 1, 23, 11, LIFE, oct=-1, dyn='mp')
    line('vc', 15, 3, 'G2.D3:6 B2.F#3:4 E2.B2:4 C3.G3:4 A2.E3:4', first=grow('pp'), last=END)
    line('cb', 16, 1, 'G1:4 B1:4 E1:4 C2:4 A1:4', first=grow('pp'), last=END)
    line('va', 17, 1, 'F#3.D4:4 G3.B3:4 G3.E4:4 A3.D4:2 A3.C#4:2', first=grow('pp'), last=END)
    line('vn2', 19, 1, 'E4.B4:4 E4.B4:2 E4.A4:2', first=grow('pp'), last=END)
    line('hn', 19, 3, 'E3:1 G3:1 A3:4', first=dict(dyn='p'), last=fade('p'))


def oxygen(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    line('vn1', 21, 1, 'A5:2 D6:2 E6:4 F#6:2 E6:1 D6:1 B6:4', first=grow('p'), last=END)
    put('vn1', 25, 1, 4, 'Bb6', **fade('mp'))
    put('vn1', 26, 1, 16, 'A6', dyn='p')
    line('vn2', 21, 1, 'D5.F#5:4 C#5.A5:4 D5.B5:4 E5.G#5:4 D5.G5:4 E5:4', first=grow('p'), last=fade('pp'))
    line('va', 21, 1, 'D4.A4:4 F#4.A4:4 F#4.B4:4 G#4.B4:4 Bb3.G4:4 A3.E4:4', first=grow('p'), last=fade('pp'))
    line('vc', 21, 1, 'D3.A3:4 F#2.C#3:4 B2.F#3:4 E3.B3:4 G2.E3:4 A2.E3:4', first=grow('p'), last=fade('pp'))
    line('cb', 21, 1, 'D2:4 F#1:4 B1:4 E1:4 G1:4 A1:4', first=grow('p'), last=fade('pp'))
    line('hn', 22, 1, 'A3.C#4:4 B3.D4:4 B3.E4:4', first=grow('p'), last=END)
    swell('hn', 25, 1, 4, 'Bb3 D4', '>', dyn='mp')
    for k, t in (('sop', 'C#5:4 D5:4 E5:4 D5:4'), ('alt', 'A4:4 F#4:4 G#4:4 G4:4'), ('ten', 'C#4:4 B3:4 B3:4 Bb3:4')):
        line(k, 22, 1, t, first=grow('pp'), last=fade('mp'))
    swell('tbn', 25, 1, 4, 'G2 E3 Bb3', '>', dyn='p')
    put('bcl', 25, 1, 7, 'G2', **fade('p'))
    run('cl', 25, 2, 1, 'G4 Bb4', dyn='p')
    run('hp', 25, 1, 1.5, 'G4 Bb4 D5', dyn='p')
    line('cel', 25, 3, 'D6:1 r:3 E6:1', first=dict(dyn='pp'))


def snow(S):
    put, swell, line, run, cells = S.put, S.swell, S.line, S.run, S.cells
    # the ice: one voice after the other stops moving (violins 1 hold the A from bar 26)
    put('vn2', 27, 3, 14, 'E6', dyn='pp')
    put('va', 28, 1, 12, 'B5', dyn='pp')
    swell('sop', 28, 1, 6, 'E5', '<', dyn='ppp')
    swell('sop', 29, 3, 6, 'E5', '>', dyn='p')
    swell('alt', 28, 3, 4, 'B4', '<', dyn='ppp')
    swell('alt', 29, 3, 6, 'B4', '>', dyn='p')
    line('cel', 27, 2, 'E7:1 B6:1 F#7:1 E7:1.5 B6:1.5 F#7:2 E7:2 B6:3 r:1 E7:3', first=dict(dyn='p'), last=dict(dyn='pp'))
    line('hp', 27, 2.5, 'B5:1 r:2 E6:1 r:3 B5:1 r:4 E5:1', first=dict(dyn='pp'))
    # warmth from below
    swell('cb', 30, 3, 2, 'D1', '<', dyn='p')
    swell('vc', 30, 3, 2, 'D2 A2', '<', dyn='p')
    swell('bcl', 30, 3, 2, 'D2', '<', dyn='p')
    swell('timp', 30, 3, 2, 'D2', '<', dyn='pp', trem=3)
    swell('hn2', 30, 3, 2, 'D3 A3', '<', dyn='p')
    swell('bas', 30, 3, 2, 'D3', '<', dyn='p')
    # the thaw: the theme, warm, with all the small figures
    line('vn1', 31, 1, 'A5:1 D6:1 E6:2 F#6:1 E6:0.5 D6:0.5 B6:2', first=grow('mf'), last=fade('f'))
    line('vn2', 31, 1, 'A4:1 D5:1 E5:2 F#5:1 E5:0.5 D5:0.5 B4:2', first=grow('mf'), last=fade('f'))
    line('hn', 31, 1, 'A3:1 D4:1 E4:2 F#4:1 E4:0.5 D4:0.5 B4:2', first=grow('mf'), last=fade('f'))
    line('va', 31, 1, 'F#4.A4:4 F#4.B4:2 D4.G4:2', first=grow('mf'), last=fade('mf'))
    line('vc', 31, 1, 'D2.A2:4 B2.F#3:2 G2.D3:2', first=grow('mf'), last=fade('mf'))
    line('cb', 31, 1, 'D1:4 B1:2 G1:2', first=grow('mf'), last=fade('mf'))
    line('hn2', 31, 1, 'D3.A3:4 D3.B3:2 D3.G3:2', first=grow('mp'), last=fade('mf'))
    line('bn', 31, 1, 'D2.A2:4 B2:2 G2:2', first=grow('mp'), last=fade('mf'))
    for k, t in (('sop', 'D5:2 E5:2 F#5:2 D5:2'), ('alt', 'A4:4 F#4:2 G4:2'), ('ten', 'F#3:2 A3:2 B3:4'), ('bas', 'D3:4 B2:2 G2:2')):
        line(k, 31, 1, t, first=grow('mp'), last=fade('mf'))
    put('timp', 31, 1, 2, 'D2', dyn='mp', trem=3)
    cells('cl', 31, 1.5, 32, 4, LIFE, dyn='mf')
    cells('fl', 31, 2, 32, 5, LIFE, oct=1, dyn='mf')
    cells('ob', 31, 2.5, 32, 6, LIFE, dyn='mp')
    cells('hp', 31, 1, 32, 3, LIFE, dyn='mf')
    cells('cel', 31, 3, 32, 4, LIFE, oct=2, dyn='mp')


def build():
    S = Piece('The worlds diverge', BARS)
    for part in (mars, venus, life, oxygen, snow):
        part(S)
    return S


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems())
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
