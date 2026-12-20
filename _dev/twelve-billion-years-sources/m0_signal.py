"""Twelve billion years, Prologue: Signal. The cold open of the film, 5 bars of 4/4, 20.5 s. It begins half a second after the cold open does.

One note, a high A, repeated once a second: the signal of Sputnik, and the note everything else in the piece hangs on (the theme begins on it, the ice of the
fourth movement is this A held, the fourth movement ends with it alone). Here it is heard first, before anything else exists.
  bar  1     0:00.5  quarter = 60   night side of Earth: held strings, B minor with a seventh; the launch site blinks three times (beats 2, 3, 4): three rising harp notes
  bars 2- 4  0:04.5                 lift-off: the A, once a second, eleven times; the chords under it change (G, E minor, C), the note does not;
                                    a distant horn plays the first three notes of the theme
  bar  4     0:15.5                 (beat 4) the clock starts to run back: the A falls an octave
  bar  5     0:16.5  quarter = 53   and falls, an octave a beat, through the whole orchestra, while the picture goes black. It lands on the low D the first movement begins with.

New, 19 December 2026. The chords and the signal are those of Sputnik in the fourth movement, so that scene is now a return.
"""
from tbykit import Piece, n, up, grow, fade, sink, END, NOISE

PLAN = [(4, 60), (1, 60 * 4 / 4.5)]
GAIN = 0


def build():
    S = Piece('Prologue: Signal', plan=PLAN)
    put, swell, line, run = S.put, S.swell, S.line, S.run
    chords = (('B1', 'B2 F#3', 'D4 F#4', 'A4 D5'), ('G1', 'G2 D3', 'B3 F#4', 'D5 F#5'), ('E1', 'E2 B2', 'G3 D4', 'B4 F#5'), ('C2', 'C3 G3', 'E4 B4', 'E5 G5'))
    for i, c in enumerate(chords):
        for k, p in zip(('cb', 'vc', 'va', 'vn2'), c):
            put(k, 1 + i, 1, 4, p, **(grow('pp') if i == 0 else sink('mp') if i == 3 else {}))
    # the launch site blinks
    run('hp', 1, 2, 1, 'B4 D5 F#5', dyn='mf')
    for i in range(3): put('cel', 1, 2 + i, .5, 'A5', **(dict(dyn='mp') if i == 0 else {}))
    # the signal
    for q in range(11):
        S.P['cel'].add(4 + q, .5, up('A6'), **(dict(dyn='ff') if q == 0 else dict(dyn='f') if q == 3 else {}))
        S.P['fl'].add(4 + q, .25, up('A6'), art=['staccato'], **(dict(dyn='f') if q == 0 else dict(dyn='mf') if q == 3 else {}))
        S.P['hp'].add(4 + q, .5, up('A6') if q else up('G3 D4 A4 D5 A6'), **(dict(dyn='f') if q == 0 else dict(dyn='mf') if q == 3 else {}))
    line('hn', 3, 1, 'A3:1 D4:1 E4:4', first=dict(dyn='p'), last=fade('p'))
    # the clock runs back: the A falls through six octaves on to the dominant of D
    for i, (p, d) in enumerate(zip('A5 A4 A3 A2 A1'.split(), ('f', 'mf', 'mf', 'mp', 'p'))):
        put('hp', 4, 4 + i, 1, p, dyn=d)
    put('cel', 4, 4, 1, 'A5', dyn='f')
    put('cel', 5, 1, 1, 'A4', dyn='mf')
    put('fl', 4, 4, 1, 'A5', dyn='mf')
    put('cl', 5, 1, 1, 'A4', dyn='mp')
    put('hn', 5, 2, 1, 'A3', dyn='p')
    put('bcl', 5, 3, 1, 'A2', dyn='p')
    put('timp', 5, 4, 1, 'A2', dyn='pp')
    put('cb', 5, 1, 4, 'A1', **fade('p'))
    put('vc', 5, 1, 4, 'A2 E3', **fade('p'))
    put('va', 5, 1, 3, 'E4', **fade('pp'))
    return S


def ride(S):
    return [(0, 9), (4, 9), (4.5, 5), (15, 5), (16.5, 8), (S.seconds() + 4, 10)]


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | lift-off', round(S.sec(2) + .5, 3), '| the fall begins', round(S.sec(4, 4) + .5, 3))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
