"""Twelve billion years, I. Out of dust. Chapter 1 of the film, 0:00 to 1:50 (110 s), 30 bars of 4/4.

The signal of the prologue has fallen through six octaves and lands on the low D this movement begins on.
  bars  1- 3  0:00  quarter = 67   one low D; the blast of the supernova crosses the cloud as a swell of strings and choir, crest at bar 3 beat 3 (0:09)
  bars  4- 5  0:11                 a horn finds the first three notes of the theme, A D E; the harmony darkens under the last one and turns to the dominant
  bars  6- 9  0:18                 the disk spins up, D minor: violas in eighths, triplets, sixteenths; horns with the theme in minor; jets in bar 8
  bars 10-14  0:32                 the Sun lights up (0:32.2): whole orchestra and choir, the theme complete in D major, then it recedes
  bars 15-16  0:50  quarter = 64   Jupiter's core, G minor: one plucked note for each rock that hits it, climbing
  bars 17-19  0:58                 (bar 17 beat 2) gas pours in, B-flat: two figures turning against each other, low brass swell
  bars 20-22  1:09                 seen from above: wide and still, down to the low D again
  bars 23-26  1:20                 the forge: low eighths on D with a flat second while Mercury gathers; a blow for each of the three rocks
  bars 27-30  1:35                 Mercury against the Sun, held breath; bar 28 (1:38.75) the large impact; it rings on and sinks into the iron chord that ends the movement

New cut of 19 December 2026: the events are shorter, so the tempo is higher than the 60 of the first score; the opening is new (bars 1 to 5 instead of 7 bars),
everything else is the first score's file 1 from its bar 8 and the Mercury bars of file 2, note for note.
"""
from tbykit import Piece, View, GAINS, lift, n, up, grow, fade, sink, END, NOISE
import t1_sun as A, t2_worlds as B

SUN = 32.22                                                    # the Sun lights up, seconds into the chapter (CUES.md)
PLAN = [(9, 60 * 36 / SUN), (5, 60 * 20 / (50 - SUN)), (16, 64)]
GAIN = 0


def cloud(S):
    put, swell, line, run = S.put, S.swell, S.line, S.run
    # bars 1-3: the low D, then the blast crossing the cloud
    put('hp', 1, 1, 2, 'D1 D2 D3', dyn='f')                      # where the falling signal of the prologue lands
    put('cb', 1, 1, 6, 'D1', dyn='pp')
    put('vc', 1, 1, 4, 'D2', dyn='pp')
    put('bcl', 1, 1, 8, 'D2', dyn='pp')
    swell('cb', 2, 3, 4, 'D1', '<', dyn='pp')
    swell('cb', 3, 3, 6, 'D1', '>', dyn='mf')
    swell('vc', 2, 1, 6, 'D2 A2', '<', dyn='ppp')
    swell('vc', 3, 3, 6, 'D2 A2', '>', dyn='mf')
    swell('va', 2, 3, 4, 'D4 A4', '<', dyn='pp', trem=3)
    swell('va', 3, 3, 4, 'E4 A4', '>', dyn='mf', trem=3)
    swell('vn1', 2, 1, 6, 'A6', '<', dyn='ppp')
    swell('vn1', 3, 3, 4, 'B6', '>', dyn='mf')
    put('vn1', 4, 3, 6, 'A6', dyn='ppp')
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
    # bars 4-5: the first three notes; B-flat under the last one, then the dominant, and an oboe leads into D minor
    line('hn', 4, 3, 'A3:1 D4:1 E4:2', first=dict(dyn='p'), last=fade('p'))
    line('va', 5, 1, 'Bb3.D4:2 D4.E4:2', first=dict(dyn='p'))
    line('vc', 5, 1, 'Bb2.F3:2 A2.E3:2', first=dict(dyn='p'))
    line('cb', 5, 1, 'Bb1:2 A1:2', first=dict(dyn='p'))
    put('vn2', 5, 1, 4, 'A5', dyn='ppp')
    line('ob', 5, 3, 'D5:0.5 E5:0.5 F5:1', first=dict(dyn='mp'), last=fade('mp'))
    line('cel', 4, 4, 'E6:1 r:1 A6:1', first=dict(dyn='pp'))


def ring(V):
    """After the blow on Mercury the orchestra rings on and sinks into the iron core; until 20 December the blow was short and dry and the music
    fell away within a second. Bar numbers of the first score's file 2: the blow is its bar 6."""
    put = V.put
    V.cut('vc', 6, 2, 7); V.cut('tamt cym', 6, 1, 7)
    put('tamt', 6, 1, 12, NOISE, dyn='mf')
    put('cym', 6, 1, 3, NOISE, dyn='f')
    put('vn1', 6, 1.5, 2.5, 'Ab5', trem=3, **fade('f'))
    put('vn2', 6, 1.5, 2.5, 'D5 Eb5', trem=3, **fade('f'))
    put('va', 6, 1.5, 3.5, 'Ab3 D4', trem=3, **sink('f'))        # sinks to its F, pp
    put('vc', 6, 1.5, 3.5, 'D2 Ab2', trem=3, **sink('f'))
    put('vc', 7, 1, 4, 'D2 A2', trem=3, **fade('p'))
    put('cb', 6, 1.5, 3.5, 'D1', **sink('f'))
    put('tbn', 6, 1.5, 3.5, 'D3 Ab3', **sink('mf'))              # the tritone of the blow closes into the fifth of the iron core
    put('tba', 6, 1.5, 3.5, 'D1', **sink('mf'))
    put('hn2', 6, 1.5, 3, 'D3 Ab3', **sink('mf'))
    put('timp', 6, 1.5, 2.5, 'D2', trem=3, **fade('f'))
    put('bd', 6, 2, 3, NOISE, trem=3, **fade('mf'))
    V.mark('tbn tba', 7, 1, dyn='mp', wedge='>')                 # the iron core takes over a step stronger than it was and sinks to its p
    V.mark('cb', 7, 1, dyn='mp', wedge='>', wedge_end=True)
    V.mark('va', 7, 1, dyn='p')


def build():
    S = Piece('I. Out of dust', plan=PLAN)
    cloud(S)
    V = View(S, -2)                                            # file 1 of the first score from its bar 8
    A.disk(V); A.sun(V); A.jupiter(V)
    V = View(S, 22)                                            # the first eight bars of its file 2
    B.mercury(V); ring(V)
    return S


def ride(S):
    r = ride0(S)
    # 20 December. Bar 6: the picture now runs on from the cloud into the disk without a dip, so the music may not step down 7 dB there either
    r = lift(r, S.sec(6), [(-.6, 0), (-.1, -1), (.1, 3.5), (.85, 3), (1.35, 2), (1.85, .5), (2.35, 0)])
    # after the blow on Mercury: one slope from the blow down to the iron core
    return lift(r, S.sec(28), [(.25, 0), (.75, -.5), (1.25, -3), (1.75, -2), (2.25, -3), (2.75, -4), (3.25, -4), (3.75, -1.5), (4.25, 3), (4.75, 0)])


def ride0(S):
    g = GAINS['t1']
    return ([(0, 10 + g), (S.sec(1, 2), 10 + g), (S.sec(1, 3), 14 + g), (S.sec(2, 3), 11 + g), (S.sec(3), 5 + g), (S.sec(3, 3), 4 + g), (S.sec(4), 4 + g), (S.sec(4, 3), 9 + g), (S.sec(5), 13 + g), (S.sec(6) - .01, 9 + g)]
            + S.ride(A.RIDE, (8, 24), -2, g) + S.ride(B.RIDE, (1, 8), 22, GAINS['t2']) + [(S.seconds() + 4, 6 + GAINS['t2'])])


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | Sun at', round(S.sec(10), 3), '| Mercury at', round(S.sec(28), 3))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
