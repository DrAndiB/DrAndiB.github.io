"""Twelve billion years, II. The violent age. Chapter 2 of the film, 1:50 to 3:58 (128 s), 35 bars of 4/4.

  bars  1- 4  1:50  quarter = 66    Theia comes, the camera behind it: the theme creeps upwards in the cellos over a slow drum; silence before the blow
  bars  5- 7  2:04.5                the impact, the loudest moment of the first half: E-flat minor on a D that will not move; the theme in minor, broken, pulling away;
                                    three aftershocks as the clumps fall back (2:07.5, 2:09.3, 2:11.2): bass drum, low harp, bass clarinet
  bars  8-11  2:15                  the Moon gathers: flute, harp and celesta, B-flat with a raised fourth, opening into D major; a quiet hold
  bars 12-13  2:30  quarter = 70    Uranus: high, cold, E minor; the striker climbs in the low strings
  bar  13      2:35.7               the impact, on the last third of beat 3: high brass and metal, short
  bars 14-18  2:36.9                the planet tips over slowly: top voices sink, low voices rise; a tongue of gas rises and falls back in the low reeds (to 2:42);
                                    from 2:48 it rolls away on an open A
  bars 19-22  2:54  quarter = 67.5  the giants migrate: loops of 3, 4, 5 and 7 eighths drift apart like the orbits
  bars 23-25  3:08                  Neptune, D-flat major, wide
  bars 26-27  3:19                  the whole system, thinned out
  bars 28-35  3:26  quarter = 60    the first oceans: the Sun's theme at half speed as a chorale; small impacts are distant glints;
                                    bar 31 (3:40.1) one large impact, a low blow inside the chorale, which goes on; from bar 34 a harp rises with the water in the crater

New cut of 19 December 2026: this is the first score's file 2 from its bar 9, at the tempi the shortened events ask for.
New in it: the three aftershocks after Theia, and the tongue of gas on Uranus.
"""
from tbykit import Piece, View, GAINS, n, up, grow, fade, sink, END, NOISE
import t2_worlds as B

PLAN = [(11, 66), (7, 70), (9, 67.5), (8, 60)]                 # 40 + 24 + 32 + 32 s
GAIN = 0


def aftermath(V):
    """Three clumps of the debris fall back on Earth, 3.0, 4.7 and 6.6 s after the blow. Bar numbers of the first score's file 2."""
    put = V.put
    Q = ((13, 4.25), (14, 2.125), (14, 4.25))
    V.cut('bd', 13, 1, 16)
    put('bd', 13, 1, 2, NOISE, dyn='fff')
    put('bd', 13, 3, 1.25, NOISE, dyn='ff')
    put('bd', *Q[0], .75, NOISE, dyn='ff')
    put('bd', 14, 1, 1.125, NOISE, dyn='f')
    put('bd', *Q[1], 2.125, NOISE, dyn='f')
    put('bd', *Q[2], .75, NOISE, dyn='f')
    put('bd', 15, 1, 2, NOISE, dyn='mf')
    V.cut('timp', 13, 1, 15)                                   # the kettledrum joins them, between its own strokes
    put('timp', 13, 1, 3.25, 'D2', dyn='fff', trem=3)
    put('timp', *Q[0], .75, 'D2', dyn='ff', art=['accent'])
    put('timp', 14, 1, 1.125, 'Bb2', dyn='f', art=['accent'])
    put('timp', *Q[1], .875, 'D2', dyn='f', art=['accent'])
    put('timp', 14, 3, 1.25, 'G2', dyn='mf', art=['accent'])
    put('timp', *Q[2], .75, 'D2', dyn='f', art=['accent'])
    for (b, bt), d, low in zip(Q, ('f', 'f', 'mf'), ('D1 D2 Eb2', 'D1 D2', 'D1 D2')):
        put('hp', b, bt, 1, low, dyn=d)
        put('bcl', b, bt, 1, 'D2', dyn=d, art=['accent'])


def tongue(V):
    """Uranus sloshes: a tongue of gas rises out of it and falls back, in bass clarinet and bassoon under the sinking chords."""
    V.line('bcl bn', 22, 1, 'Gb2:0.5 Bb2:0.5 Db3:0.5 Eb3:0.5 Gb3:0.5 Bb3:0.5 C4:1 Ab3:0.5 Eb3:0.5 C3:0.5 Ab2:0.5 Bb2:3', first=grow('mp'), last=fade('mp'))


def build():
    S = Piece('II. The violent age', plan=PLAN)
    V = View(S, -8)                                            # file 2 of the first score from its bar 9
    B.theia(V); aftermath(V); B.moon(V); B.uranus(V); tongue(V); B.giants(V); B.oceans(V)
    return S


def ride(S):
    return S.ride(B.RIDE, (9, 43), -8, GAINS['t2']) + [(S.seconds() + 4, 6 + GAINS['t2'])]


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | Theia', round(S.sec(5), 3), '| Uranus', round(S.sec(13, 3 + 2 / 3), 3), '| large impact', round(S.sec_at(B.BIG - 32), 3))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
