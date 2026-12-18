"""Twelve billion years, file 4: Saturn's rings, Chicxulub, Sputnik. 4/4 at 60, 25 bars = 100 s. Film 6:36 to 8:16.

  bars  1- 4  6:36  Saturn, E major, broad; the moon circles as a celesta figure that gets faster; strings pull apart; bar 4 beat 4 (6:51) it breaks: no blow, everything spreads
  bars  5- 8  6:52  the ring: the Sun's theme complete in E, very high, over harp, celesta, flutes and clarinets turning at different speeds
  bars  9-11  7:08  a warm late afternoon on Earth, the figures of life; they suspect nothing
  bars 12-14  7:20  Chicxulub cuts them off in the middle: short and hard, then almost nothing: low drum, low choir
  bars 15-16  7:32  one clarinet finds the figure again, an oboe answers; D, then A over C sharp, so that the bass walks down into Sputnik's B minor
  bar  17       7:40  the launch site blinks three times (7:41, 7:42, 7:43): three soft rising harp notes
  bars 18-25  7:44  Sputnik: one small high A repeats every second; the chords under it change, the note does not; at the end it is alone

Second version, 18 December 2026, after Andreas's review ("transition from 15 to 16 is not so great"): the first version went from F major to B minor, a tritone apart,
and dropped 11 dB at the bar line after a crescendo. Bars 18 to 25 are unchanged, he liked them. The first version is out/t4_rings.v1.py.
"""
from tbykit import Piece, n, up, grow, fade, sink, END, NOISE

BARS = 25
LOUD = -19.0
RIDE = [(0, 0), (4, -1), (14.6, -2), (15, 1), (27, 1), (28, 3), (32, 5), (35.5, 5), (37, 3), (43.9, 3), (44, -3), (50, 0), (52, 5), (58, 4), (63.9, 3), (64.1, 6.5), (65, 6), (65.6, 3), (66.3, 3), (66.7, 5), (67.4, 5), (67.7, 3), (68, -4), (69.5, 1), (71, 2), (80, 2), (88, 4), (95, 5), (98, 13), (100, 13)]


def saturn(S):
    put, swell, line, run, loop = S.put, S.swell, S.line, S.run, S.loop
    line('cb', 1, 1, 'E1:4 C#2:4 A1:4 F#1:2 B1:1', first=grow('mp'), last=END)
    line('vc', 1, 1, 'E2.B2:4 C#3.G#3:4 A2.E3:4 F#2.C#3:2 B2.F#3:1', first=grow('mp'), last=END)
    line('va', 1, 1, 'G#3.B3:4 G#3.E4:4 C#4.E4:4 A3.E4:2 A3.E4:1', first=grow('p'), last=END)
    line('hn', 1, 3, 'B3:1 E4:1 F#4:3 E4:1 D#4:2 C#4:2 E4:3', first=grow('mp'), last=END)
    line('hn2', 2, 1, 'C#3.G#3:4 A3:4 A3:2 B3:1', first=grow('p'), last=END)
    line('bn', 1, 1, 'E2:4 C#3:4 A2:4 F#2:2 B2:1', first=grow('p'), last=END)
    line('vn2', 2, 1, 'B4.E5:4 B4.E5:4 C#5.E5:2 B4.E5:1', first=grow('pp'), last=END)
    # the moon: three notes, round and round, faster as it comes closer
    run('cel', 1, 2, 1, 'B6 F#6 G#6 B6 F#6 G#6 B6', dyn='mp')
    run('cel', 3, 1, .5, 'B6 F#6 G#6 B6 F#6 G#6 B6 F#6', dyn='mp')
    run('cel', 4, 1, 1 / 3, 'B6 F#6 G#6 B6 F#6 G#6 B6 F#6 G#6', dyn='mf')
    loop('hp', 1, 1, 24, (0, 1, 3, 2, 4, 2, 3, 1), ['E3 B3 E4 G#4 F#5'] * 2 + ['C#3 G#3 E4 G#4 F#5'] * 2 + ['A2 E3 C#4 E4 B4'] * 2, dyn='mp')
    run('hp', 4, 1, .25, 'F#3 C#4 E4 A4 E4 C#4 A4 C#5 B3 F#4 A4 B4', dyn='mf')
    # pulled apart: the top climbs while the bass sinks
    for i, (b, bt, d, p) in enumerate(((3, 1, 2, 'G#5'), (3, 3, 2, 'A5'), (4, 1, 1, 'B5'), (4, 2, 1, 'C#6'), (4, 3, 1, 'D#6'))):
        put('vn1', b, bt, d, p, trem=3, **(grow('pp') if i == 0 else END if i == 4 else {}))
    swell('timp', 4, 1, 3, 'B2', '<', dyn='pp', trem=3)
    # it breaks: bar 4 beat 4, spreading over five octaves into bar 5
    run('hp', 4, 4, .125, 'E5 F#5 G#5 B5 E6 F#6 G#6 B6', dyn='f')
    run('cel', 4, 4, .25, 'E7 B6 G#6 F#6', dyn='f')
    put('cym', 4, 4, 4, NOISE, dyn='p')
    put('tamt', 4, 4, 5, NOISE, dyn='p')
    for k, p in (('vn1', 'E6 B6'), ('vn2', 'G#5 E6'), ('va', 'B4 F#5'), ('vc', 'E3 B3'), ('cb', 'E2'), ('fl', 'B5'), ('cl', 'F#5'), ('hn', 'E4 G#4'), ('hn2', 'B3')):
        put(k, 4, 4, 1, p, dyn='mf')
    # 5-8: the ring
    line('vn1', 5, 1, 'B5:1 E6:1 F#6:2 G#6:1 F#6:0.5 E6:0.5 C#7:2 D7:1.5 C#7:0.5 B6:1 A6:1 B6:4', first=dict(dyn='mf'), last=fade('mp'))
    line('hn', 5, 1, 'B3:1 E4:1 F#4:2 G#4:1 F#4:0.5 E4:0.5 C#5:2 D5:1.5 C#5:0.5 B4:1 A4:1 B4:4', first=dict(dyn='mp'), last=fade('p'))
    line('cb', 5, 1, 'E1:4 C#2:2 A1:2 D2:2 G1:2 E1:4', first=dict(dyn='mp'), last=fade('p'))
    line('vc', 5, 1, 'E2.B2:4 C#3.G#3:2 A2.E3:2 D3.A3:2 G2.D3:2 E2.B2:4', first=dict(dyn='mp'), last=fade('p'))
    line('va', 5, 1, 'G#3.E4:4 G#3.E4:2 A3.E4:2 A3.F#4:2 B3.G4:2 G#3.E4:4', first=dict(dyn='mp'), last=fade('p'))
    line('vn2', 5, 1, 'B4.G#5:4 C#5.G#5:2 C#5.E5:2 D5.F#5:2 D5.G5:2 B4.G#5:4', first=dict(dyn='p'), last=fade('p'))
    for k, t in (('sop', 'G#5:4 E5:4 F#5:2 G5:2 E5:4'), ('alt', 'B4:4 C#5:4 A4:2 B4:2 B4:4'), ('ten', 'E4:4 E4:4 D4:4 G#3:4'), ('bas', 'E3:4 C#3:2 A2:2 D3:2 G2:2 E3:4')):
        line(k, 5, 1, t, first=dict(dyn='mp'), last=fade('p'))
    book = ['E4 F#4 G#4 B4', 'E4 G#4 B4 E5', 'E4 G#4 B4 C#5', 'E4 A4 C#5 E5', 'D4 F#4 A4 D5', 'D4 G4 B4 D5', 'E4 F#4 G#4 B4', 'E4 G#4 B4 E5']
    loop('hp', 5, 1, 32, (0, 1, 2, 3, 2, 1, 2), book, oct=1, dyn='mf')
    loop('cel', 5, 1, 28, (3, 1, 2), book, oct=2, dyn='mp')
    loop('cl', 5, 1, 48, (3, 2, 1, 0, 2), book, step=.25, dyn='mp')
    loop('fl', 5, 1, 48, (0, 2, 1, 3, 2, 1, 0), book, step=.25, oct=1, dyn='mp')


LIFE = {9: 'A4 D5 E5', 10: 'F#4 B4 D5', 11: 'G4 B4 E5', 15: 'A4 D5 E5', 16: 'A4 C5 F5'}


def impact(S):
    put, swell, line, run, cells = S.put, S.swell, S.line, S.run, S.cells
    line('vc', 9, 1, 'D3.A3:4 B2.F#3:4 G2.D3:2 A2.E3:2', first=dict(dyn='mp'))
    line('cb', 9, 1, 'D2:4 B1:4 G1:2 A1:2', first=dict(dyn='p'))
    line('va', 9, 1, 'F#4.A4:4 F#4.B4:4 G4.B4:2 A4.C#5:2', first=dict(dyn='p'))
    line('vn2', 9, 1, 'A4.D5:4 B4.D5:4 B4.D5:2 C#5.E5:2', first=dict(dyn='p'))
    line('vn1', 9, 3, 'F#5:1 E5:0.5 D5:0.5 B5:3 A5:1 G5:2 A5:2', first=dict(dyn='mp'))
    line('hn', 10, 1, 'D4:2 F#4:2 E4:4', first=dict(dyn='p'))
    cells('cl', 9, 1.5, 11, 5, LIFE, dyn='mp')
    cells('fl', 9, 3, 11, 6, LIFE, oct=1, dyn='mp')
    cells('ob', 10, 2, 11, 7, LIFE, dyn='mp')
    cells('hp', 9, 1, 11, 4, LIFE, dyn='mp')
    # 12: C minor with a B in it, all at once
    top = dict(dyn='fff', art=['accent'])
    for k, p in (('tpt', 'Eb5 G5 B5'), ('hn', 'C4 Eb4 G4'), ('hn2', 'G3 B3'), ('tbn', 'C3 G3 Eb4'), ('tba', 'C2'), ('bn', 'C2 G2'), ('fl', 'G6 B6'), ('ob', 'Eb5 G5'), ('cl', 'B4 Eb5'),
                 ('vn1', 'G5 B6'), ('vn2', 'Eb5 C6'), ('va', 'G3 Eb4'), ('vc', 'C2 G2'), ('cb', 'C1'), ('sop', 'G5'), ('alt', 'B4'), ('ten', 'Eb4'), ('bas', 'G2')):
        put(k, 12, 1, 1, p, **top)
    put('timp', 12, 1, 2, 'C3', dyn='fff', trem=3)
    put('timp', 12, 3, 2, 'G2', trem=3, **fade('f'))
    put('bd', 12, 1, 1, NOISE, dyn='fff')
    put('bd', 12, 2, 1, NOISE, dyn='ff')
    put('bd', 12, 3, 4, NOISE, trem=3, **fade('f'))
    put('cym', 12, 1, 3, NOISE, dyn='fff')
    put('tamt', 12, 1, 12, NOISE, dyn='ff')
    for k in ('hn', 'hn2', 'tbn'):
        put(k, 12, 2, 2, {'hn': 'C4 Eb4 F#4', 'hn2': 'G3 B3', 'tbn': 'C3 G3 Eb4'}[k], **fade('ff'))
    put('tba', 12, 2, 3, 'C2', **fade('ff'))
    put('vc', 12, 2, 6, 'C2 G2', trem=3, **fade('ff'))
    put('cb', 12, 2, 7, 'C1', **fade('ff'))
    run('vn1', 12, 2, .25, 'B5 Ab5 G5 F5 Eb5 C5 B4 Ab4', dyn='ff', wedge='>')
    run('vn2', 12, 2.5, .25, 'Ab5 G5 F5 Eb5 C5 B4 Ab4 G4', dyn='ff', wedge='>')
    run('va', 12, 3, .25, 'Eb5 C5 B4 Ab4 G4 F4 Eb4 C4', dyn='f', wedge='>')
    # 13-14: darkness
    swell('bas', 13, 1, 4, 'C3', '<', dyn='pp')
    swell('bas', 14, 1, 3, 'B2', '>', dyn='mp')
    swell('ten', 13, 3, 2, 'G3', '<', dyn='pp')
    swell('ten', 14, 1, 3, 'F#3', '>', dyn='mp')
    put('cb', 14, 1, 4, 'C1', dyn='p')
    swell('bd', 13, 3, 4, NOISE, '>', dyn='p', trem=3)
    put('vn2', 14, 1, 4, 'G5', dyn='p')
    # 15-16: the air clears
    # both lines are held over the bar line into Sputnik's B minor, so that the join is not a hole
    line('cl', 15, 1, 'A4:0.5 D5:0.5 E5:2 r:1 A4:0.5 C#5:0.5 F#5:2 E5:1 D5:2', first=dict(dyn='mp'), last=fade('mp'))
    line('ob', 15, 4, 'A4:0.5 D5:0.5 C#5:2 A4:1 B4:3', first=dict(dyn='mp'), last=fade('mp'))
    line('va', 15, 1, 'F#3.D4:4 E3.C#4:4', first=grow('p'), last=sink('mp'))
    line('vc', 15, 1, 'D3.A3:4 C#3.A3:4', first=grow('p'), last=sink('mp'))
    line('cb', 15, 1, 'D2:4 C#2:4', first=grow('p'), last=sink('mp'))
    line('vn2', 15, 1, 'A4:4 A4.E5:4', first=grow('p'), last=sink('mp'))


def sputnik(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # the launch site blinks at 1, 2 and 3 seconds
    run('hp', 17, 2, 1, 'B4 D5 F#5', dyn='mf')
    for i in range(3): put('cel', 17, 2 + i, .5, 'A5', **(dict(dyn='mp') if i == 0 else {}))
    # held strings; each chord has an A in it or leans on one
    bars = {17: ('B1', 'B2 F#3', 'D4 F#4', 'A4 D5'), 18: ('G1', 'G2 D3', 'B3 F#4', 'D5 F#5'), 19: ('E1', 'E2 B2', 'G3 D4', 'B4 F#5'), 20: ('C2', 'C3 G3', 'E4 B4', 'E5 G5'),
            21: ('F1', 'F2 C3', 'A3 E4', 'C5 G5'), 22: ('D2', 'D3 A3', 'F4 C5', 'A4 E5'), 23: ('Bb1', 'Bb2 F3', 'D4 A4', 'D5 F5'), 24: ('G1', 'G2 D3', 'B3 E4', 'B4 D5')}
    for i, (b, c) in enumerate(bars.items()):
        for k, p in zip(('cb', 'vc', 'va', 'vn2'), c):
            put(k, b, 1, 4, p, **(grow('p') if i == 0 else sink('mp') if i == 4 else END if i == 7 else {}))
    # the note
    for q in range(32):
        a = dict(dyn='ff') if q == 0 else dict(dyn='f') if q == 4 else dict(dyn='mf') if q == 28 else {}
        S.P['cel'].add(S.T(18) + q, .5, up('A6'), **a)
        if q < 28: S.P['fl'].add(S.T(18) + q, .25, up('A6'), art=['staccato'], **(dict(dyn='f') if q == 0 else dict(dyn='mf') if q == 4 else {}))
        S.P['hp'].add(S.T(18) + q, .5, up('A6') if q else up('G3 D4 A4 D5 A6'), **(dict(dyn='f') if q == 0 else dict(dyn='mf') if q == 4 else dict(dyn='mp') if q == 28 else {}))
    # a distant horn with the first notes of the theme; a choir that is hardly there
    line('hn', 19, 1, 'A3:1 D4:1 E4:4', first=dict(dyn='p'), last=fade('p'))
    line('hn', 22, 1, 'A3:1 D4:1 E4:1 F4:3', first=dict(dyn='p'), last=fade('p'))
    for k, t in (('sop', 'C5:4 E5:4 D5:4 D5:4'), ('alt', 'G4:4 A4:4 A4:4 G4:4'), ('ten', 'E4:4 F4:4 F4:4 E4:4')):
        line(k, 21, 1, t, first=grow('pp'), last=fade('p'))
    put('vn1', 23, 1, 8, 'A5', dyn='pp')
    swell('cb', 25, 1, 2, 'D2', '>', dyn='pp')
    swell('vc', 25, 1, 2, 'D3 A3', '>', dyn='pp')


def build():
    S = Piece('Rings, fire and a small high note', BARS)
    for part in (saturn, impact, sputnik):
        part(S)
    return S


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems())
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
