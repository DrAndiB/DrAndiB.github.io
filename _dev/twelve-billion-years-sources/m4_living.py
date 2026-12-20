"""Twelve billion years, IV. The living planet. Chapter 4 of the film, 4:42 to 7:08 (146 s), 41 bars: 40 of 4/4 and a last one of 2/4.

Variations on the three notes the theme begins with. They become the figure of life, spread, freeze, thaw, are cut off, and return as a single repeated note:
the signal the prologue began with.
  bars  1- 6  4:42  quarter = 80    life: the three notes as a tiny figure, first one clarinet, then more and more, each at its own pace
  bars  7-12  5:00                  oxygen: bright strings climb A D E F# E D B; the B turns to B-flat when oxygen proves a poison; the figures stop
  bars 13-16  5:18  quarter = 65    snowball: the high A stays, bare and cold, celesta slower and slower
  bars 16-18  5:29                  the thaw comes slowly: a low D, one horn with the theme, the ice notes melt away, the violins take the theme over
  bars 19-20  5:40  quarter = 67    Saturn, A to B in E major: the moon circles as a celesta figure that gets faster; bar 20 beat 4 (5:46.2) it breaks: no blow, everything spreads
  bars 21-24  5:47  quarter = 64    the ring: the theme complete in E, very high, over harp, celesta, flutes and clarinets turning at different speeds
  bar  25      6:02                 the ring fades over the dominant of D
  bars 26-28  6:06  quarter = 60    a warm late afternoon on Earth, the figures of life; they suspect nothing
  bar  29      6:18                 Chicxulub cuts them off in the middle: short and hard
  bars 30-31  6:22                  the dust: low choir, low drum; from 6:26.5 nothing but the ringing of the tam-tam and one low C: the screen is black
  bars 32-33  6:31                  the air clears: D major comes back, one clarinet finds the figure again, an oboe answers; both are held over into B minor
  bar  34      6:38                 the launch site blinks three times (6:39, 6:40, 6:41): three soft rising harp notes
  bars 35-41  6:42                  Sputnik: one small high A repeats every second; the chords under it change, the note does not; at the end it is alone

New cut of 19 December 2026. Life, oxygen and snowball are the first score's file 3 from its bar 15, at a higher tempo. Saturn is new before the break
(two bars instead of four: the moon now breaks a quarter of the way into the event); the ring is file 4's. Chicxulub has a new dark passage for the five seconds of black.
Sputnik is file 4's from the lift-off on, which Andreas liked, one chord shorter.
"""
from tbykit import Piece, View, GAINS, reride, n, up, grow, fade, sink, END, NOISE
import t3_diverge as C, t4_rings as D

BREAK = 6.24                                                   # the moon of Saturn breaks up, seconds into its event
PLAN = [(12, 80), (6, 60 * 24 / 22), (2, 60 * 7 / BREAK), (5, 60 * 20 / (26 - 8 * BREAK / 7)), (8, 60), (8, 60)]
GAIN = 0


def saturn(S):
    """Bars 19-20: what was four bars is two. A major, F sharp minor, B: the way into E."""
    put, swell, line, run, loop = S.put, S.swell, S.line, S.run, S.loop
    line('cb', 19, 1, 'A1:4 F#1:2 B1:1', first=grow('mp'), last=END)
    line('vc', 19, 1, 'A2.E3:4 F#2.C#3:2 B2.F#3:1', first=grow('mp'), last=END)
    line('va', 19, 1, 'C#4.E4:4 A3.E4:2 A3.D#4:1', first=grow('p'), last=END)
    line('bn', 19, 1, 'A2:4 F#2:2 B2:1', first=grow('p'), last=END)
    line('hn', 19, 1, 'B3:1 E4:1 F#4:2 F#4:2 D#4:1', first=grow('mp'), last=END)
    line('hn2', 19, 1, 'A3:4 A3:2 B3:1', first=grow('p'), last=END)
    line('vn2', 19, 1, 'C#5.E5:4 C#5.E5:2 B4.F#5:1', first=grow('pp'), last=END)
    # the moon: three notes, round and round, faster as it comes closer
    run('cel', 19, 1, .5, 'B6 F#6 G#6 B6 F#6 G#6 B6 F#6', dyn='mp')
    run('cel', 20, 1, 1 / 3, 'B6 F#6 G#6 B6 F#6 G#6 B6 F#6 G#6', dyn='mf')
    loop('hp', 19, 1, 8, (0, 1, 3, 2, 4, 2, 3, 1), ['A2 E3 C#4 E4 B4'] * 2, dyn='mp')
    run('hp', 20, 1, .25, 'F#3 C#4 E4 A4 E4 C#4 A4 C#5 B3 F#4 A4 B4', dyn='mf')
    # pulled apart: the top climbs while the bass sinks
    for i, (b, bt, d, p) in enumerate(((19, 1, 2, 'G#5'), (19, 3, 2, 'A5'), (20, 1, 1, 'B5'), (20, 2, 1, 'C#6'), (20, 3, 1, 'D#6'))):
        put('vn1', b, bt, d, p, trem=3, **(grow('pp') if i == 0 else END if i == 4 else {}))
    swell('timp', 20, 1, 3, 'B2', '<', dyn='pp', trem=3)
    # it breaks: bar 20 beat 4, spreading over five octaves into the ring
    run('hp', 20, 4, .125, 'E5 F#5 G#5 B5 E6 F#6 G#6 B6', dyn='f')
    run('cel', 20, 4, .25, 'E7 B6 G#6 F#6', dyn='f')
    put('cym', 20, 4, 4, NOISE, dyn='p')
    put('tamt', 20, 4, 5, NOISE, dyn='p')
    for k, p in (('vn1', 'E6 B6'), ('vn2', 'G#5 E6'), ('va', 'B4 F#5'), ('vc', 'E3 B3'), ('cb', 'E2'), ('fl', 'B5'), ('cl', 'F#5'), ('hn', 'E4 G#4'), ('hn2', 'B3')):
        put(k, 20, 4, 1, p, dyn='mf')


def ring(S):
    """The ring, with the bar numbers of the first score's file 4 (5 to 8)."""
    line, loop = S.line, S.loop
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


def link(S):
    """Bar 25: the E of the ring becomes the fifth of A, the way back to the D of Earth."""
    put, line, run = S.put, S.line, S.run
    line('va', 25, 1, 'D4.G4:2 C#4.G4:2', first=dict(dyn='p'))
    for k, p in (('cb', 'A1'), ('vc', 'A2 E3'), ('vn2', 'A4 E5')):
        put(k, 25, 1, 4, p, dyn='p')
    line('hn', 25, 1, 'E4:2 G4:1 E4:1', first=dict(dyn='p'), last=fade('p'))
    run('hp', 25, 1, .5, 'A2 E3 A3 D4 E4 G4 A4 E5', dyn='p')
    line('cel', 25, 1, 'E6:1 r:1 A6:1', first=dict(dyn='pp'))
    put('vn1', 25, 1, 4, 'E6', dyn='pp')


def chicxulub(S):
    """With the bar numbers of the first score's file 4 (9 to 16). Bars 9 to 12 are as they were."""
    put, swell, line, run, cells = S.put, S.swell, S.line, S.run, S.cells
    LIFE = D.LIFE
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
    # 13: the dust spreads: low choir, low drum; they are gone when the screen goes black (20.6 s into the event)
    swell('bas', 13, 1, 2, 'C3', '<', dyn='p')
    swell('bas', 13, 3, 2.5, 'B2', '>', dyn='mf')
    swell('ten', 13, 2, 1, 'G3', '<', dyn='p')
    swell('ten', 13, 3, 2.5, 'F#3', '>', dyn='mf')
    swell('bd', 13, 3, 2.5, NOISE, '>', dyn='p', trem=3)
    # 14: black. The tam-tam of the blow rings out, one low C is hardly there
    put('cb', 14, 1.5, 4.5, 'C1', dyn='pp')
    # 15-16: the air clears from the second beat of bar 15 (25 s); both wind lines are held over into Sputnik's B minor
    line('va', 15, 2, 'F#3.D4:3 E3.C#4:4', first=grow('pp'), last=sink('mp'))
    line('vc', 15, 2, 'D3.A3:3 C#3.A3:4', first=grow('pp'), last=sink('mp'))
    line('cb', 15, 2, 'D2:3 C#2:4', first=grow('pp'), last=sink('mp'))
    line('vn2', 15, 2, 'A4:3 A4.E5:4', first=grow('pp'), last=sink('mp'))
    line('cl', 15, 3, 'A4:0.5 D5:0.5 E5:1.5 r:0.5 A4:0.5 C#5:0.5 F#5:1 E5:1 D5:2', first=dict(dyn='mp'), last=fade('mp'))
    line('ob', 16, 2, 'A4:0.5 D5:0.5 C#5:1 B4:3', first=dict(dyn='mp'), last=fade('mp'))


def sputnik(S):
    """Bars 34 to 41. The chords and the note are the first score's; its last chord but one is left out, the event is six seconds shorter."""
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # the launch site blinks at 1, 2 and 3 seconds
    run('hp', 34, 2, 1, 'B4 D5 F#5', dyn='mf')
    for i in range(3): put('cel', 34, 2 + i, .5, 'A5', **(dict(dyn='mp') if i == 0 else {}))
    # held strings; each chord has an A in it or leans on one
    chords = (('B1', 'B2 F#3', 'D4 F#4', 'A4 D5'), ('G1', 'G2 D3', 'B3 F#4', 'D5 F#5'), ('E1', 'E2 B2', 'G3 D4', 'B4 F#5'), ('C2', 'C3 G3', 'E4 B4', 'E5 G5'),
              ('F1', 'F2 C3', 'A3 E4', 'C5 G5'), ('D2', 'D3 A3', 'F4 C5', 'A4 E5'), ('Bb1', 'Bb2 F3', 'D4 A4', 'D5 F5'))
    for i, c in enumerate(chords):
        for k, p in zip(('cb', 'vc', 'va', 'vn2'), c):
            put(k, 34 + i, 1, 4, p, **(grow('p') if i == 0 else sink('mp') if i == 4 else END if i == 6 else {}))
    # the note: 26 times, once a second from the lift-off (4 s into the event) to the fade
    for q in range(26):
        a = dict(dyn='ff') if q == 0 else dict(dyn='f') if q == 4 else dict(dyn='mf') if q == 22 else {}
        S.P['cel'].add(S.T(35) + q, .5, up('A6'), **a)
        if q < 22: S.P['fl'].add(S.T(35) + q, .25, up('A6'), art=['staccato'], **(dict(dyn='f') if q == 0 else dict(dyn='mf') if q == 4 else {}))
        S.P['hp'].add(S.T(35) + q, .5, up('A6') if q else up('G3 D4 A4 D5 A6'), **(dict(dyn='f') if q == 0 else dict(dyn='mf') if q == 4 else dict(dyn='mp') if q == 22 else {}))
    # a distant horn with the first notes of the theme; a choir that is hardly there
    line('hn', 36, 1, 'A3:1 D4:1 E4:4', first=dict(dyn='p'), last=fade('p'))
    line('hn', 39, 1, 'A3:1 D4:1 E4:1 F4:3', first=dict(dyn='p'), last=fade('p'))
    for k, t in (('sop', 'C5:4 E5:4 D5:4'), ('alt', 'G4:4 A4:4 A4:4'), ('ten', 'E4:4 F4:4 F4:4')):
        line(k, 38, 1, t, first=grow('pp'), last=fade('p'))
    put('vn1', 40, 1, 6, 'A5', dyn='pp')
    swell('cb', 41, 1, 2, 'D2', '>', dyn='pp')
    swell('vc', 41, 1, 2, 'D3 A3', '>', dyn='pp')


def build():
    S = Piece('IV. The living planet', plan=PLAN, last=2)
    V = View(S, -14)                                           # file 3 of the first score from its bar 15
    C.life(V); C.oxygen(V); C.snow(V)
    saturn(S); ring(View(S, 16)); link(S); chicxulub(View(S, 17)); sputnik(S)
    return S


# After Chicxulub (20 December): the blow no longer stands at one level for seven seconds and then drops into the dark within one; it sinks from the
# third second on, about 2 dB a second, and the tam-tam's ringing is lifted so that the dark is reached on a slope. (seconds after the blow, dB)
DUST = [(2.25, -.6), (3.25, -1.6), (4.25, -3.1), (5.25, -3.6), (6.25, -4.1), (6.75, -4.6), (7.25, -2.6), (7.75, -1.6), (8.25, 2.4), (8.75, 10.9), (9.25, 10), (9.75, 9), (10.25, 4),
        (11.25, 2), (12.25, 2), (12.9, 3)]


def ride(S):
    return reride(ride0(S), S.sec(29) + .5, S.sec(32, 1.95), [(S.sec(29) + t, v) for t, v in DUST])


def ride0(S):
    g = GAINS['t4']; s = S.sec
    return (S.ride(C.RIDE, (15, 32), -14, GAINS['t3']) + [(s(19), -1 + g), (s(20, 3.9), -2 + g), (s(20, 4), 1 + g)] + S.ride(D.RIDE, (5, 8), 16, g)
            + [(s(25), 5 + g), (s(26) - .01, 5 + g)] + S.ride(D.RIDE, (9, 12), 17, g)
            + [(s(30), -1 + g), (s(30, 3), 2 + g), (s(31, 1.5), 2 + g), (s(31, 2), 0), (s(32, 1.9), 0), (s(32, 2), 6 + g), (s(34) - .01, 5 + g)]
            + S.ride(D.RIDE, (17, 23), 17, g) + [(s(41), 6 + g), (S.seconds(), 11 + g), (S.seconds() + 4, 11 + g)])


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | snowball', round(S.sec(13), 3), '| Saturn', round(S.sec(19), 3), 'breaks', round(S.sec(20, 4), 3), '| impact', round(S.sec(29), 3),
          '| lift-off', round(S.sec(35), 3))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
