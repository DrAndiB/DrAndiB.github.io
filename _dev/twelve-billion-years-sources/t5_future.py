"""Twelve billion years, file 5: the future. 4/4 at 60, 41 bars = 164 s. Film 8:16 to 11:00.

  bars  1- 6  8:16  Mars again, the cello line of file 3, D minor; Phobos circles as low triplets; bar 4 (8:28) it breaks in soft low brass, a dark echo of Saturn
  bars  7-13  8:40  Earth dries out: the figures of life from file 3 lose one note after the other while the strings grow hot; at the end a single plucked note
  bars 14-20  9:08  Andromeda: wordless choir in F, the theme at half speed; the tenors follow with the same tune six beats later, like the other galaxy
  bars 21-26  9:36  the Sun swells: pulse in eighths, triplets, sixteenths over a rising bass; Mercury goes with a glint at the end of bar 24 (9:51.5);
                    from bar 25 Venus glows in front of the Sun
  bar  27      10:00  the build goes on a step higher for a second and a half; at 10:01.6 Venus is swallowed: one hard short blow, then suddenly soft, low and enormous
  bar  28      10:04  cut to scorched Earth: everything climbs
  bars 29-32 10:08  the red giant at full size: the theme complete, the largest sound of the film
  bars 32-33 10:20  it draws breath
  bars 34-35 10:28  the last great chord: no blow, it opens from the bottom to the top in a second and a half, then lets go
  bars 36-41 10:36  the long pull back: the theme once more, handed from one fading instrument to the next; above it a very high D, which stays behind alone;
                    a celesta note as the shell reaches Earth and Mars (10:34), Jupiter (10:41), Saturn (10:48) and Uranus (10:55)

Second version, 18 December 2026, after the picture was reworked: Mercury and Venus are now swallowed on screen and the cut to Earth came 4 s later;
each planet glows as the shell passes. The first version is out/t5_future.v1.py.
"""
from tbykit import Piece, n, up, grow, fade, sink, END, NOISE

BARS = 41
LOUD = -17.5
RIDE = [(0, 9), (4, 4), (12, 2), (24, 3), (28, 4), (31.5, 5), (33, 1), (40, 3), (44, 2), (48, 2), (50, 8), (51.9, 11), (52.4, 5), (56, 3), (60, 2), (64, 2), (76, 1), (80, 5), (84, 6), (92, 3),
        (96, 1), (100, -1), (104, -2), (105.2, -4), (105.58, -8), (105.625, 3), (106, 2), (106.15, 5), (107.9, 5), (108, 0), (111, -4), (111.9, -7), (112, 1.5), (124, 1), (127, 3), (128, 5), (131.5, 2), (132, 3), (134, 4), (138, 4), (140, 5),
        (148, 7), (155.5, 8), (157, 11), (160, 13), (164, 8)]


def phobos(S):
    put, swell, line, run, loop = S.put, S.swell, S.line, S.run, S.loop
    line('svc', 1, 2, 'A3:1 D4:1 E4:1 F4:1 E4:0.5 D4:0.5 Bb4:2 A4:1 G4:1 E4:1', first=dict(dyn='mp'), last=fade('mp'))
    line('cb', 1, 1, 'D1:4 Bb1:4 G1:2 A1:2', first=grow('p'), last=END)
    line('vc', 1, 1, 'D2.A2:4 Bb2.F3:4 G2.D3:2 A2.E3:2', first=grow('p'), last=END)
    line('va', 1, 1, 'D3.A3:4 D3.F3:4 D3.Bb3:2 E3.C#4:2', first=grow('pp'), last=END)
    # the moon: the figure of Saturn's moon, low, faster and faster
    run('hp', 1, 1, 1, 'A4 E4 F4 A4', dyn='mp')
    run('hp', 2, 1, .5, 'A4 E4 F4 A4 E4 F4 A4 E4', dyn='mp')
    run('hp', 3, 1, 1 / 3, 'A4 E4 F4 A4 E4 F4 A4 E4 F4 A4 E4 F4', dyn='mf')
    run('bcl', 2, 1, 1, 'A3 E3 F3 A3', dyn='p')
    run('bcl', 3, 1, .5, 'D3 A3 Bb3 D3 E3 A3 C#4 E3', dyn='mp')
    swell('timp', 3, 1, 4, 'A2', '<', dyn='pp', trem=3)
    # it breaks: soft low brass
    for k, t in (('tbn', 'D3.A3.F4:4 D3.Bb3.F4:2 D3.G3.Bb3:2 E3.A3.C#4:4'), ('hn2', 'A3.D4:4 Bb3.D4:2 G3.D4:2 A3.C#4:4'), ('tba', 'D1:4 Bb1:2 G1:2 A1:4'), ('cb', 'D1:4 Bb1:2 G1:2 A1:4'),
                 ('bn', 'D2.A2:4 Bb2:2 G2:2 A2:4'), ('vc', 'D2.A2:4 Bb2.F3:2 G2.D3:2 A2.E3:4')):
        line(k, 4, 1, t, first=dict(dyn='mf', wedge='>'), last=END)
    line('hn', 4, 1, 'A3:1 D4:1 E4:2 F4:1 E4:0.5 D4:0.5 Bb4:2 A4:4', first=dict(dyn='mf', wedge='>'), last=END)
    for k, t in (('ten', 'F4:4 F4:2 D4:2 E4:4'), ('bas', 'D3:4 Bb2:2 G2:2 A2:4')):
        line(k, 4, 1, t, first=dict(dyn='mp', wedge='>'), last=END)
    put('tamt', 4, 1, 8, NOISE, dyn='mp')
    put('bd', 4, 1, 2, NOISE, dyn='mp')
    swell('timp', 4, 1, 3, 'D2', '>', dyn='mp', trem=3)
    book = ['D4 F4 A4 E5', 'D4 F4 A4 E5', 'D4 F4 Bb4 D5', 'D4 G4 Bb4 D5', 'C#4 E4 A4 E5', 'C#4 E4 A4 E5']
    loop('hp', 4, 1, 22, (3, 2, 1, 0, 1, 2), book, dyn='mf')
    loop('cl', 4, 1, 20, (3, 1, 2, 0, 2), book, dyn='mp')
    loop('cel', 4, 1, 20, (3, 2, 1), book, oct=1, dyn='mp')
    swell('vn2', 4, 1, 12, 'A5', '>', dyn='mp', trem=3)


def drying(S):
    put, swell, line, run, cells = S.put, S.swell, S.line, S.run, S.cells
    L = {7: 'A4 D5 E5', 8: 'A4 D5 E5', 9: 'F#4 B4 D5', 10: 'G4 C5 E5', 11: 'G4 Bb4 D5', 12: 'E4 A4 C5', 13: 'D4 A4 D5'}
    # three notes, then two, then one; each instrument leaves in turn
    cells('cl', 7, 1.5, 8, 4, L, dyn='mf')
    cells('cl', 9, 2, 10, 5, L, size=2, dyn='mp')
    cells('cl', 11, 2, 11, 6, L, size=1, dyn='mp')
    cells('fl', 7, 2, 8, 5, L, oct=1, dyn='mf')
    cells('fl', 9, 2.5, 10, 6, L, oct=1, size=2, dyn='mp')
    cells('ob', 7, 2.5, 8, 6, L, dyn='mp')
    cells('ob', 9, 4, 9, 6, L, size=2, dyn='mp')
    cells('cel', 7, 3, 8, 7, L, oct=2, dyn='mp')
    cells('cel', 9, 3, 11, 9, L, oct=2, size=1, dyn='mp')
    cells('hp', 7, 1, 8, 3, L, dyn='mf')
    cells('hp', 9, 1, 10, 5, L, size=2, dyn='mf')
    cells('hp', 11, 1, 12, 5, L, size=1, dyn='mf')
    put('hp', 13, 2, 2, 'D4', dyn='mf')
    # the heat: warm, then thick, then dry
    line('cb', 7, 1, 'D2:8 B1:4 C2:4 Bb1:4 A1:4', first=grow('p'), last=fade('mf'))
    line('vc', 7, 1, 'D3.A3:8 B2.F#3:4 C3.G3:4 Bb2.F3:4 A2.E3:4', first=grow('p'), last=fade('mf'))
    line('va', 7, 1, 'F#4.A4:8 F#4.B4:4 E4.G4:4 D4.G4:4 C#4.G4:4', first=grow('p'), last=fade('mf'))
    line('vn2', 8, 1, 'D5:4 B4.D5:4 C5.E5:4 Bb4.D5:4 Bb4.E5:4', first=grow('pp'), last=fade('mf'))
    for i, (b, p) in enumerate(((9, 'F#5'), (10, 'G5'), (11, 'G5 Bb5'), (12, 'G5 A5'))):
        put('vn1', b, 1, 4, p, trem=3, **(grow('pp') if i == 0 else fade('mf') if i == 3 else {}))
    line('hn', 9, 3, 'F#4:1 E4:1 G4:2 E4:2 F4:2 D4:2 E4:4', first=grow('p'), last=fade('mf'))
    put('vc', 13, 1, 4, 'D2 A2', dyn='pp')
    line('svc', 13, 3, 'A3:1 D4:1', first=dict(dyn='p'), last=fade('p'))


def andromeda(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    line('sop', 14, 1, 'C5:2 F5:2 G5:4 A5:2 G5:1 F5:1 D5:4 Eb5:3 D5:1 C5:2 Bb4:2 A4:2 C#5:2', first=grow('mp'), last=END)
    line('ten', 15, 3, 'C4:2 F4:2 G4:2 A4:2 G4:1 F4:1 D4:2 Eb4:2 Eb4:4 E4:4', first=grow('mp'), last=END)
    line('alt', 14, 1, 'A4:4 C5:4 A4:4 F4:4 G4:4 Ab4:4 E4:2 A4:2', first=grow('mp'), last=END)
    line('bas', 14, 1, 'F2:4 C3:4 D3:4 Bb2:4 Eb3:4 Ab2:4 A2:4', first=grow('mp'), last=END)
    line('cb', 14, 1, 'F1:4 C2:4 D2:4 Bb1:4 Eb2:4 Ab1:4 A1:4', first=grow('p'), last=END)
    line('vc', 14, 1, 'F2.C3:4 C3.G3:4 D3.A3:4 Bb2.F3:4 Eb3.Bb3:4 Ab2.Eb3:4 A2.E3:4', first=grow('p'), last=END)
    line('va', 16, 1, 'F4.A4:4 D4.F4:4 Bb3.G4:4 C4.Ab4:4 A3.E4:2 C#4.A4:2', first=grow('pp'), last=END)
    line('vn2', 17, 1, 'D5.F5:4 G4.Bb4:4 C5.Eb5:4 E5.A5:4', first=grow('pp'), last=END)
    line('vn1', 14, 1, 'C6:4 C6:4 C6:4 D6:4 Bb6:4 Ab6:2 G6:2 A6:4', first=grow('pp'), last=END)
    line('hn', 18, 1, 'G3.Bb3:4 Ab3.Eb4:4 A3.E4:4', first=grow('p'), last=END)
    # stars, far apart
    line('cel', 14, 2.5, 'C7:1 r:2 G6:1 r:2.5 E7:1 r:1 C7:1 r:2 A6:1 r:1.5 F7:1 r:2 D7:1 r:0.5 Bb6:1 r:1 G7:1 r:1.5 Eb7:1 r:0.5 C7:1 r:1 A6:1', first=dict(dyn='mp'))
    line('hp', 14, 1, 'F2.C3.A3.C4:4 C3.G3.C4.E4:4 D3.A3.D4.F4:4 Bb2.F3.A3.D4:4 Eb3.Bb3.Eb4.G4:4 Ab2.Eb3.C4.Eb4:4 A2.E3.A3.C#4:4', first=dict(dyn='mp'))
    swell('timp', 20, 1, 4, 'A2', '<', dyn='pp', trem=3)


def swelling(S):
    put, swell, line, run, loop = S.put, S.swell, S.line, S.run, S.loop
    chord = {21: 'D4 A4 D5 E5', 22: 'D4 F4 A4 D5', 23: 'D4 F4 Bb4 D5', 24: 'E4 G4 C5 E5', 25: 'F4 A4 C5 F5', 26: 'G4 B4 D5 G5'}
    wave = lambda c: [c[i] for i in (0, 1, 2, 3, 2, 1, 2, 1)]
    three = lambda c: [c[i] for i in (0, 1, 2, 3, 2, 1)] * 2
    for b in (21, 22, 23): run('va', b, 1, .5, wave(up(chord[b])), **(grow('p') if b == 21 else {}))
    for b in (22, 23): run('vn2', b, 1, .5, wave(up(chord[b])[::-1]), **(grow('p') if b == 22 else {}))
    for b in (24, 25):
        run('va', b, 1, 1 / 3, three(up(chord[b])))
        run('vn2', b, 1, 1 / 3, three(up(chord[b])[::-1]))
    c = up(chord[26]); d = up('F4 A4 D5 F5')
    run('va', 26, 1, .25, wave(c) + wave(c)); run('vn2', 26, 1, .25, wave(c[::-1]) + wave(c[::-1]))
    line('cb', 21, 1, 'D1:4 D1:4 D1:4 E1:4 F1:4 G1:4', first=grow('p'), last=END)
    line('vc', 21, 1, 'D2.A2:4 D2.A2:4 D2.Bb2:4 E2.C3:4 F2.C3:4 G2.D3:4', first=grow('p'), last=END)
    line('bn', 22, 1, 'D2:4 D2:4 E2:4 F2:4 G2:4', first=grow('p'), last=END)
    line('hn', 22, 1, 'A3:1 D4:1 E4:2 F4:1 E4:0.5 D4:0.5 Bb4:2 C4:1 E4:1 G4:2 A4:1 G4:0.5 F4:0.5 C5:2 D5:1.5 C5:0.5 B4:1 G4:1', first=grow('mp'), last=END)
    line('hn2', 24, 1, 'C4:1 E4:1 G4:2 A4:1 G4:0.5 F4:0.5 C5:2 D5:1.5 C5:0.5 B4:1 G4:1', first=grow('mp'), last=END)
    line('cl', 23, 1, 'F4:1 E4:0.5 D4:0.5 Bb4:2 C5:1 E5:1 G5:2 A5:1 G5:0.5 F5:0.5 C6:2 D6:1.5 C6:0.5 B5:1 G5:1', first=grow('mp'), last=END)
    line('tbn', 24, 1, 'E3.G3.C4:4 F3.A3.C4:4 G3.B3.D4:4', first=grow('mp'), last=END)
    line('tba', 24, 1, 'E2:4 F2:4 G1:4', first=grow('mp'), last=END)
    line('vn1', 24, 1, 'G5:4 C6:4 D6:4', first=grow('mp'), last=END)
    line('ob', 25, 1, 'A5:1 G5:0.5 F5:0.5 C6:2 D6:1.5 C6:0.5 B5:1 G5:1', first=grow('mf'), last=END)
    line('fl', 25, 1, 'F6:4 G6:4', first=grow('mf'), last=END)
    line('tpt', 25, 1, 'C5.F5:4 D5.G5:4', first=grow('mf'), last=END)
    for k, t in (('sop', 'F5:4 G5:4'), ('alt', 'C5:4 D5:4'), ('ten', 'A3:4 B3:4'), ('bas', 'F2:4 G2:4')):
        line(k, 25, 1, t, first=grow('mp'), last=END)
    put('bd', 24, 4.5, .5, NOISE, dyn='mf')                  # Mercury: a flash at the edge of the Sun (95.55 s)
    put('cel', 24, 4.5, .5, 'C7', dyn='f')
    put('hp', 24, 4.5, .5, 'C6 E6', dyn='f')
    swell('timp', 24, 1, 4, 'E2', '<', dyn='p', trem=3)
    line('timp', 25, 1, 'F2:4', first=dict(dyn='mf'))
    swell('timp', 26, 1, 4, 'G2', '<', dyn='mf', trem=3)
    run('hp', 26, 3, .25, 'G3 B3 D4 G4 B4 D5 G5 B5', dyn='f')
    # 27, up to the blow: the same again a half step higher, Venus still glowing
    d = 1.625; more = dict(dyn='f', wedge='<', wedge_end=True)
    ab = up('Ab4 C5 Eb5 Ab5')
    run('va', 27, 1, .25, wave(ab)[:6], dyn='f'); run('vn2', 27, 1, .25, wave(ab[::-1])[:6], dyn='f')
    for k, p in (('cb', 'Ab1'), ('vc', 'Ab2 Eb3'), ('bn', 'Ab2'), ('tbn', 'Ab3 C4 Eb4'), ('tba', 'Ab1'), ('vn1', 'Eb6'), ('fl', 'Ab6'), ('ob', 'C6'), ('cl', 'Eb5'), ('tpt', 'Eb5 Ab5'),
                 ('hn', 'C4 Eb4'), ('hn2', 'Ab3'), ('sop', 'Ab5'), ('alt', 'C5'), ('ten', 'Eb4'), ('bas', 'Ab2')):
        put(k, 27, 1, d, p, **more)
    put('timp', 27, 1, d, 'Ab2', trem=3, **more)
    # Venus is swallowed (105.65 s): one hard short blow
    HIT = (27, 2.625); blow = dict(dyn='ff', art=['accent'])
    for k, p in (('tpt', 'Bb4 E5 Ab5'), ('hn', 'Db4 E4 Ab4'), ('hn2', 'Ab3 Db4'), ('tbn', 'Db3 Ab3 E4'), ('tba', 'Db2'), ('bn', 'Db2 Ab2'), ('fl', 'E6 Bb6'), ('ob', 'E5 Bb5'), ('cl', 'Db5 E5'),
                 ('vn1', 'E6 Bb6'), ('vn2', 'Db5 Bb5'), ('va', 'E4 Bb4'), ('vc', 'Db2 Ab2'), ('cb', 'Db1')):
        put(k, *HIT, .375, p, **blow)
    put('timp', *HIT, .375, 'Db3', dyn='ff')
    put('bd', *HIT, 1.375, NOISE, dyn='ff')
    put('cym', *HIT, 1.375, NOISE, dyn='f')
    put('tamt', *HIT, 5.375, NOISE, dyn='f')
    # what is left: suddenly soft, low and enormous
    put('cb', 27, 3, 2, 'Db1', dyn='mp', trem=3)
    put('vc', 27, 3, 2, 'Db2 Ab2', dyn='mp', trem=3)
    put('va', 27, 3, 2, 'E4 Bb4', dyn='p', trem=3)
    put('vn2', 27, 3, 2, 'Db5 Bb5', dyn='p', trem=3)
    put('vn1', 27, 3, 2, 'E6', dyn='p', trem=3)
    for k, p in (('bas', 'Db3'), ('ten', 'Bb3'), ('alt', 'E4'), ('sop', 'Bb4')): put(k, 27, 3, 2, p, dyn='mp')
    put('tbn', 27, 3, 2, 'Db3 E3 Bb3', dyn='p')
    put('tba', 27, 3, 2, 'Db2', dyn='p')
    put('bcl', 27, 3, 2, 'Db3', dyn='p')
    put('timp', 27, 3, 2, 'Db3', dyn='p', trem=3)
    # 28: cut to scorched Earth (108.2 s); everything climbs
    put('timp', 28, 1, 4, 'A2', trem=3, **dict(grow('mp'), wedge_end=True))
    swell('bd', 28, 3, 2, NOISE, '<', dyn='p', trem=3)
    for k, t in (('cb', 'A1:4'), ('bn', 'A2.E3:4'), ('tba', 'A1:4')):
        line(k, 28, 1, t, first=dict(grow('mp'), wedge_end=True))
    put('vc', 28, 1, 4, 'A2 E3', trem=3, **dict(grow('mp'), wedge_end=True))
    for k, t in (('hn', 'A3:1 D4:1 E4:1 A4:1'), ('hn2', 'A3:1 D4:1 E4:1 A4:1'), ('tbn', 'E3.A3.D4:2 E3.A3.C#4:2'), ('tpt', 'D5.E5:2 C#5.E5:2'), ('ob', 'A4:1 D5:1 E5:1 A5:1'),
                 ('sop', 'D5:2 E5:2'), ('alt', 'A4:4'), ('ten', 'D4:2 C#4:2'), ('bas', 'A2:4')):
        if k == 'alt' or k == 'bas': line(k, 28, 1, t, first=dict(grow('mp'), wedge_end=True))
        else: line(k, 28, 1, t, first=grow('mp'), last=END)
    a = up('A4 D5 E5 A5'); b = up('A4 C#5 E5 A5')
    run('vn2 cl', 28, 1, .25, wave(a) + wave(b), **grow('mp'))
    run('va', 28, 1, .25, [x - 12 for x in wave(a) + wave(b)], **grow('mp'))
    run('vn1 fl', 28, 1, .25, [x + 12 for x in wave(a) + wave(b)], **grow('mp'))


def giant(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    ff = dict(dyn='fff')
    theme = 'A4:1* D5:1* E5:2* F#5:1* E5:0.5 D5:0.5 B5:2* C6:1.5* B5:0.5 A5:1* G5:1* '
    line('vn1', 29, 1, theme + 'A5:4', oct=1, first=ff, last=fade('f'))
    line('fl', 29, 1, theme + 'A5:4', oct=1, first=ff, last=fade('f'))
    line('vn2', 29, 1, theme + 'A5:4', first=ff, last=fade('f'))
    line('tpt', 29, 1, theme + 'A5:4', first=dict(dyn='ff'), last=fade('f'))
    line('hn hn2', 29, 1, theme + 'A5:4', oct=-1, first=ff, last=fade('f'))
    line('ob', 29, 1, 'F#5:4 F#5:2 G5:2 G5:2 F5:2 F#5:4', first=ff, last=fade('f'))
    line('tbn', 29, 1, 'D3.A3.F#4:2* D3.A3.F#4:2* D3.B3.F#4:2* D3.B3.G4:2* E3.C4.G4:2* F3.C4.A4:2* D3.A3.F#4:4', first=ff, last=fade('mf'))
    line('tba cb', 29, 1, 'D1:4* B1:2* G1:2* C2:2* F1:2* D1:4', first=ff, last=fade('mf'))
    line('bn', 29, 1, 'D2.A2:4 B2:2 G2:2 C3:2 F2:2 D2.A2:4', first=ff, last=fade('mf'))
    for i, (b, bt, d, v, c) in enumerate(((29, 1, 4, 'D4 A4', 'D3 A3'), (30, 1, 2, 'D4 B4', 'B2 F#3'), (30, 3, 2, 'D4 B4', 'G2 D3'), (31, 1, 2, 'E4 C5', 'C3 G3'), (31, 3, 2, 'F4 C5', 'F2 C3'),
                                          (32, 1, 4, 'D4 A4', 'D2 A2'))):
        a = ff if i == 0 else fade('f') if i == 5 else {}
        put('va', b, bt, d, v, trem=3, **a); put('vc', b, bt, d, c, trem=3, **a)
    wave = lambda c, k=1: [c[i] for i in (0, 1, 2, 3, 2, 1, 2, 1)] * k
    D, B, G, C, F = (up(x) for x in ('D5 F#5 A5 D6', 'D5 F#5 B5 D6', 'D5 G5 B5 D6', 'E5 G5 C6 E6', 'F5 A5 C6 F6'))
    run('cl', 29, 1, .25, wave(D, 2) + wave(B) + wave(G) + wave(C) + wave(F), dyn='ff')
    swell('cl', 32, 1, 4, 'D5', '>', dyn='mf')
    line('sop', 29, 1, 'F#5:4* F#5:2 G5:2 G5:2 A5:2 F#5:4', first=ff, last=fade('f'))
    line('alt', 29, 1, 'A4:4* B4:2 B4:2 C5:2 C5:2 A4:4', first=ff, last=fade('f'))
    line('ten', 29, 1, 'D4:4* D4:2 D4:2 E4:2 F4:2 D4:4', first=ff, last=fade('f'))
    line('bas', 29, 1, 'D3:4* B2:2 G2:2 C3:2 F2:2 D3:4', first=ff, last=fade('f'))
    for b, v in ((29, 'fff'), (30, 'ff'), (31, 'ff')): put('cym', b, 1, 4, NOISE, dyn=v)
    put('tamt', 29, 1, 12, NOISE, dyn='ff')
    for b, bt, v in ((29, 1, 'fff'), (30, 1, 'ff'), (30, 3, 'ff'), (31, 1, 'ff'), (31, 3, 'ff'), (32, 1, 'f')): put('bd', b, bt, 2, NOISE, dyn=v)
    put('timp', 29, 1, 4, 'D2', dyn='fff', trem=3)
    line('timp', 30, 1, 'B2:2* G2:2* C3:2* F2:2*', first=dict(dyn='ff'))
    swell('timp', 32, 1, 4, 'D2', '>', dyn='f', trem=3)
    line('hp', 29, 1, 'D2.A2.D3.F#3.A3.D4:4 B1.F#2.B2.D3.F#3:2 G1.D2.G2.B2.D3:2 C2.G2.C3.E3.G3:2 F1.C2.F2.A2.C3:2', first=ff)
    run('hp', 32, 1, .5, 'D3 A3 D4 F#4 A4 D5 F#5 A5', dyn='f')
    run('cel', 32, 1, .5, 'D7 A6 F#6 D6 A6 F#6 D6 A5', dyn='mf')
    # 33: a breath, G minor
    for k, p, d in (('cb', 'Bb1', 'mp'), ('vc', 'Bb2 G3', 'mp'), ('va', 'D4 G4', 'p'), ('vn2', 'Bb4 E5', 'p'), ('vn1', 'G5', 'p'), ('hn', 'G3 D4', 'p'), ('bn', 'Bb2', 'p'),
                    ('sop', 'E5', 'p'), ('alt', 'Bb4', 'p'), ('ten', 'D4', 'p'), ('bas', 'G2', 'p'), ('tbn', 'Bb2 G3', 'p')):
        swell(k, 33, 1, 4, p, '<', dyn=d)
    swell('timp', 33, 3, 2, 'G2', '<', dyn='p', trem=3)


def shedding(S):
    """Bar 34: D major with E, B and G# above it, opened from the bottom to the top."""
    put, swell, line, run = S.put, S.swell, S.line, S.run
    rows = [(0, (('cb', 'D1'), ('tba', 'D1'), ('bd', None), ('timp', 'D2'))), (.25, (('vc', 'D2 A2'), ('bn', 'D2 A2'), ('bas', 'D3'))), (.5, (('tbn', 'A2 F#3 A3'), ('hn2', 'D3 A3'))),
            (.75, (('va', 'F#4 A4'), ('ten', 'A3'), ('hn', 'F#4 A4'))), (1, (('vn2', 'D5 A5'), ('alt', 'F#4'), ('cl', 'E5'))), (1.25, (('tpt', 'A4 D5 F#5'), ('sop', 'E5'), ('ob', 'A5'))),
            (1.5, (('vn1', 'F#6 B6'), ('fl', 'E6 A6')))]
    for lag, row in rows:
        for k, p in row:
            if k == 'bd': put('bd', 34, 1, 2, NOISE, dyn='mf'); continue
            top = {'vn1': 'ff', 'vn2': 'ff', 'sop': 'ff', 'cb': 'f', 'timp': 'mf'}.get(k, 'f')
            trem = dict(trem=3) if k == 'timp' else {}
            put(k, 34, 1 + lag, 4 - lag, p, dyn=top, **trem)
            if k in ('tpt', 'tba', 'ob'): put(k, 35, 1, 1, p, **fade('mp'))
            elif k == 'timp': put(k, 35, 1, 2, p, trem=3, **fade('mp'))
            elif k != 'vn1': put(k, 35, 1, 3, p, **fade('mf'))
    put('vn1', 35, 1, 2, 'F#6 B6', **fade('mf'))
    put('cym', 34, 2.5, 4, NOISE, dyn='mf')
    put('tamt', 34, 1, 8, NOISE, dyn='mf')
    run('hp', 34, 1, .125, 'D2 A2 D3 F#3 A3 D4 F#4 A4 D5 F#5 A5 D6 F#6', dyn='f')
    run('cel', 34, 2.5, .5, 'E7 B6 F#7 E7 D7 B6 A6 F#6', dyn='mf')


def away(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # the white dwarf: one clear point, and a glint for each planet the shell passes
    line('cel', 35, 3, 'A6:2 r:5 F#6:1 r:6 E7:1 r:6 D7:1', first=dict(dyn='mp'))          # the shell reaches Earth and Mars, Jupiter (145 s), Saturn (152 s), Uranus (159 s)
    # the strings drift apart: the top climbs, the bottom sinks
    line('vn2', 36, 1, 'A5:4 B5:4 D6:4 E6:4 D6:2', first=sink('mp'), last=END)
    line('va', 36, 1, 'F#4.A4:4 F#4.D5:4 G4.B4:4 G4.C5:4', first=sink('mp'), last=END)
    line('vc', 36, 1, 'D3.A3:4 B2.F#3:4 G2.D3:4 C3.G3:4 D3.A3:2', first=sink('p'), last=END)
    line('cb', 36, 1, 'D2:4 B1:4 G1:4 C2:4 D2:2', first=sink('p'), last=END)
    for k, t in (('sop', 'F#5:4 D5:4 D5:4'), ('alt', 'A4:4 F#4:4 G4:4'), ('ten', 'D4:4 D4:4 B3:4')):
        line(k, 36, 1, t, first=sink('mp'), last=END)
    # the theme, handed on
    line('hn', 36, 3, 'A3:1 D4:1 E4:3', first=dict(dyn='f'), last=fade('mp'))
    line('ob', 37, 3, 'F#5:1 E5:0.5 D5:0.5 B5:3', first=dict(dyn='mf'), last=fade('mp'))
    line('svc', 39, 1, 'C4:1.5 B3:0.5 A3:1 G3:1 A3:4', first=dict(dyn='f'), last=fade('mp'))
    line('hp', 36, 1, 'D3.A3.F#4:4 B2.F#3.D4:4 G2.D3.B3:4 C3.G3.E4:4 D3.A3:4', first=dict(dyn='mp'))
    put('vn1', 37, 1, 4, 'D6', dyn='p')
    put('vn1', 38, 1, 4, 'A6', dyn='p')
    put('vn1', 39, 1, 12, 'D7', dyn='mp')


def build():
    S = Piece('The future', BARS)
    for part in (phobos, drying, andromeda, swelling, giant, shedding, away):
        part(S)
    return S


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems())
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
