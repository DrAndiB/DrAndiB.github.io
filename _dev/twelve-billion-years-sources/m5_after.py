"""Twelve billion years, V. What comes after. Chapter 5 of the film, 7:08 to 9:42 (154 s), 41 bars of 4/4.

  bars  1- 6  7:08  quarter = 80    Mars again, the cello line of the third movement, D minor; Phobos circles as low triplets;
                                    bar 4 (7:17) it breaks in soft low brass, a dark echo of Saturn
  bars  7-13  7:26  quarter = 76    Earth dries out: the figures of life lose one note after the other while the strings grow hot; at the end a single plucked note
  bars 14-20  7:48  quarter = 65    Andromeda: wordless choir in F, the theme at half speed; the tenors follow with the same tune six beats later, like the other galaxy
  bars 21-26  8:14  quarter = 60    the Sun swells: pulse in eighths, triplets, sixteenths over a rising bass; Mercury goes with a glint at the end of bar 24 (8:29.5)
  bar  27      8:38                 the build goes on a step higher; at 8:39.6 Venus is swallowed: one hard short blow; what is left, low and enormous, sinks into the climb
  bar  28      8:42                 cut to scorched Earth: everything climbs
  bars 29-32  8:46                  the red giant at full size: the theme complete, the largest sound of the piece (bar 32 at quarter = 54.5)
  bar  33      9:02  quarter = 54.5 it draws breath
  bars 34-35  9:06.8                the last great chord: no blow, it opens from the bottom to the top, then lets go
  bars 36-38  9:15.6                the theme once more, handed from one fading instrument to the next, as the shell passes the planets
  bars 39-41  9:28.8                the cut to the white dwarf alone: the cellos finish the theme, and above it a very high D stays behind

New cut of 19 December 2026: this is the first score's file 5, note for note, at the tempi the new lengths of the events ask for.
The film now ends close and still on the white dwarf, and the high D that was written for the pull back begins exactly on that cut.
"""
from tbykit import Piece, GAINS, reride
import t5_future as E

PLAN = [(6, 80), (7, 60 * 28 / 22), (7, 60 * 28 / 26), (11, 60), (10, 60 * 40 / 44)]      # 18 + 22 + 26 + 44 + 44 s
GAIN = 0


def ring(S):
    """After Venus is swallowed: what is left no longer begins suddenly soft, it begins strong and sinks over its two beats into the climb (20 December)."""
    S.mark('cb vc timp', 27, 3, dyn='f', wedge='>')
    S.mark('va vn2 vn1 bas ten alt sop tbn tba bcl', 27, 3, dyn='mf', wedge='>')


def build():
    S = Piece('V. What comes after', plan=PLAN)
    for part in (E.phobos, E.drying, E.andromeda, E.swelling, E.giant, E.shedding, E.away):
        part(S)
    ring(S)
    return S


def ride(S):
    base = S.ride(E.RIDE, (1, 41), 0, GAINS['t5']) + [(S.seconds() + 4, 8 + GAINS['t5'])]
    # after Venus (20 December): the level no longer steps down 5 dB on the bar line where the climb begins; it sinks into the climb over three seconds
    return reride(base, S.sec(27, 4.1), S.sec(28, 3.9), [(S.sec(28) + t, v) for t, v in ((-.8, 1.3), (-.3, 3.3), (.1, 3.0), (.5, 0), (1, -2.7), (2, -5))])


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | Phobos', round(S.sec(4), 3), '| Venus', round(S.sec(27, 2.625), 3), '| full size', round(S.sec(29), 3),
          '| shed', round(S.sec(34), 3), '| cut', round(S.sec(39), 3))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
