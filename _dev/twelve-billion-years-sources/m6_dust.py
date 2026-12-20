"""Twelve billion years, Epilogue: Dust. The coda of the film, 4 bars of 4/4, quarter = 64, 15 s.

The fifth movement ended on the highest D of the piece, alone. This begins on the lowest: the D the first movement began with. A cloud like the first one.
  bar  1     9:42    the low D
  bars 1- 2          a swell of strings and choir on the open fifth, but no blast crosses it this time
  bars 2- 4  9:47.6  (bar 2 beat 3) the horn finds the first three notes of the theme again, A D E, and stops there. Nothing darkens under the last one; nothing answers it.
                     The high A is the last thing to go.

New, 19 December 2026. It is the opening of the first movement (bars 1 to 5) remembered: the director's notes suggested a return of the opening music here.
"""
from tbykit import Piece, n, up, grow, fade, sink, END, NOISE

PLAN = [(4, 64)]
GAIN = 0


def build():
    S = Piece('Epilogue: Dust', plan=PLAN)
    put, swell, line, run = S.put, S.swell, S.line, S.run
    put('hp', 1, 1, 2, 'D1 D2 D3', dyn='mf')
    put('cb', 1, 1, 4, 'D1', dyn='pp')
    put('bcl', 1, 1, 6, 'D2', dyn='pp')
    swell('cb', 2, 1, 2, 'D1', '<', dyn='pp')
    swell('cb', 2, 3, 10, 'D1', '>', dyn='mp')
    swell('vc', 1, 3, 4, 'D2 A2', '<', dyn='ppp')
    swell('vc', 2, 3, 10, 'D2 A2', '>', dyn='mp')
    swell('va', 1, 3, 4, 'D4 A4', '<', dyn='ppp')
    swell('va', 2, 3, 8, 'D4 A4', '>', dyn='mp')
    swell('vn2', 2, 1, 2, 'D5 A5', '<', dyn='ppp')
    swell('vn2', 2, 3, 6, 'D5 A5', '>', dyn='p')
    swell('sop', 2, 1, 2, 'D5', '<', dyn='pp')
    swell('sop', 2, 3, 4, 'D5', '>', dyn='mp')
    swell('alt', 2, 1, 2, 'A4', '<', dyn='pp')
    swell('alt', 2, 3, 4, 'A4', '>', dyn='mp')
    run('hp', 2, 1, .5, 'D2 A2 D3 A3', dyn='p')
    put('hp', 2, 3, 2, 'D4 A4 E5', dyn='mp')
    line('hn', 2, 3, 'A3:1 D4:1 E4:6', first=dict(dyn='p'), last=fade('p'))
    put('vn1', 3, 1, 8, 'A6', **fade('pp'))
    line('cel', 3, 2, 'E6:1 r:3 A6:1', first=dict(dyn='pp'))
    return S


def ride(S):
    return [(0, 12), (S.sec(2), 10), (S.sec(2, 3), 6), (S.sec(2, 4), 4), (S.sec(3), 5), (S.sec(4), 4.5), (S.seconds() + 4, 5)]


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | horn', round(S.sec(2, 3), 2))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
