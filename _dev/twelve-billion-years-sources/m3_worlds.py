"""Twelve billion years, III. Three worlds. Chapter 3 of the film, 3:58 to 4:42 (44 s), 12 bars of 4/4, quarter = 65. The slow movement.

The first three notes of the theme, three times, once for each world, each time in another light; the note they share turns the harmony.
  bar  1     3:58    Venus, with oceans, under the chapter title: a flute over open fifths on E; its last note, F sharp, stays
  bar  2     4:04.4  (beat 4) the cut to Earth: horn and clarinet, D major; the flute's F sharp is now its third
  bar  3     4:07.2  (beat 3) the cut to Mars: a solo cello, and the F sharp sinks to F: D minor
  bars 3- 7          Mars: the cello has the whole theme in minor over rippling harp; the ripples thin out as the sea shrinks; a bare high A, the solar wind
  bar  6     4:18    (beat 3) the flute takes the three notes from the cello and carries them up a step,
  bars 7-10  4:22    to Venus again: the theme in the flute over E minor, warm and low
  bars 10-11 4:32    (bar 10 beat 2) the greenhouse: minor chords creep up by half steps over the low E, each step shorter than the last: it runs away
  bar 12     4:38.3  the crest, thick and hot; it lies there

New cut of 19 December 2026: newly put together. The cello line, the flute theme and the greenhouse are the first score's (file 3, bars 1 to 14), which took 56 s for them;
the opening with the three worlds is new.
"""
from tbykit import Piece, n, up, grow, fade, sink, END, NOISE

PLAN = [(12, 60 * 48 / 44)]
GAIN = 0


def build():
    S = Piece('III. Three worlds', plan=PLAN)
    at = lambda q: (int(q // 4) + 1, q % 4 + 1)
    put = lambda k, q, *a, **kw: S.put(k, *at(q), *a, **kw)
    line = lambda k, q, *a, **kw: S.line(k, *at(q), *a, **kw)
    run = lambda k, q, *a, **kw: S.run(k, *at(q), *a, **kw)

    # Venus, with oceans: open fifths on E, the three notes in the flute; the F sharp is held through Earth
    line('fl', 1, 'B4:1 E5:1 F#5:7', first=dict(dyn='mf'))
    run('hp', 0, .5, 'E3 B3 E4 F#4 B4 F#4 E4 B3 E3 B3 E4 F#4 B4 F#4', dyn='mp')
    put('vc', 0, 7, 'E2 B2', dyn='p')
    put('va', 0, 7, 'B3 E4', dyn='p')
    put('vn2', 0, 7, 'B4', dyn='ppp')
    # Earth: D major
    line('hn', 7, 'A3:1 D4:1 E4:1', first=dict(dyn='mp'))
    line('cl', 7, 'A4:1 D5:1 E5:1', first=dict(dyn='mp'))
    run('hp', 7, .5, 'D3 A3 D4 F#4 A4 E5', dyn='mp')
    put('cb', 7, 3, 'D2', dyn='pp')
    put('vc', 7, 3, 'D3 A3', dyn='p')
    put('va', 7, 3, 'A3 F#4', dyn='p')
    put('vn2', 7, 3, 'A4 D5', dyn='pp')
    # Mars: the cello with the theme in D minor
    line('svc', 10, 'A3:1 D4:1 E4:2 F4:1 E4:0.5 D4:0.5 Bb4:2 A4:1.5 G4:0.5 F4:1 E4:1 D4:3', first=dict(dyn='mp'), last=fade('p'))
    run('hp', 10, .5, 'D3 A3 D4 F4 A4 E5 A4 F4 Bb2 F3 Bb3 D4 A4 D5 A4 D4', dyn='mp')
    run('hp', 18, 1, 'G2 Bb3 A2 G3', dyn='p')
    put('hp', 22, 2, 'D3', dyn='pp')
    line('cb', 10, 'D2:4 Bb1:4 G1:2 A1:2 D1:2', first=dict(dyn='pp'), last=fade('pp'))
    line('vc', 10, 'D3:4 Bb2.F3:4 G2.D3:2 A2.E3:2 D2.A2:2', first=dict(dyn='pp'), last=fade('pp'))
    line('va', 10, 'F3.A3:4 F3.D4:4 G3.Bb3:2 E3.Bb3:2 D3.A3:2', first=dict(dyn='pp'), last=fade('pp'))
    line('vn2', 10, 'A4:4 A4:4 D5:2 G4:2', first=dict(dyn='ppp'))
    line('cl', 14, 'D4:2 F4:2 Bb3:2 D4:2', first=dict(dyn='pp'), last=fade('pp'))
    put('vn1', 16, 8, 'A6', dyn='p')                           # the solar wind
    # the flute takes the three notes over and carries them up a step, into the theme of Venus
    line('fl', 22, 'A4:1 D5:1 E5:2 B4:1 E5:1 F#5:2 G5:1 F#5:0.5 E5:0.5 C6:2 B5:1 A5:0.5 G5:0.5 F#5:2', first=dict(dyn='p'), last=fade('mp'))
    line('cl', 24, 'G4:2 G4:1 B4:1 B4:2 E4:1 C5:1 E5:2 D5:1 C5:1 B4:2', first=dict(dyn='p'), last=fade('p'))
    run('hp', 24, .5, 'E3 B3 E4 G4 B4 F#5 B4 G4 C3 G3 C4 E4 B4 E5 B4 E4 A2 E3 A3 C4 E4 B4 E4 C4', dyn='p')
    line('cb', 24, 'E1:4 C2:4 A1:4 E1:8 E1:4', first=grow('p'), last=fade('f'))
    line('vc', 24, 'E2.B2:4 C3.G3:4 A2.E3:4 E2.B2:1', first=dict(dyn='p'))
    line('va', 24, 'E4.G4:4 E4.G4:4 C4.E4:4 C4.F#4:1', first=dict(dyn='p'))
    put('bcl', 24, 4, 'E2', dyn='p')
    # the greenhouse: minor chords a half step higher each time, each step shorter than the last
    steps = ['E3 G3 B3', 'F3 Ab3 C4', 'F#3 A3 C#4', 'G3 Bb3 D4', 'Ab3 B3 Eb4', 'A3 C4 E4']
    when = [(37, 2), (39, 1.5), (40.5, 1.5), (42, 1), (43, 1), (44, 4)]

    def rising(kinds, pick, oct=0, start=0, d='pp', top='f', trem=None):
        for k in kinds.split():
            for j, i in enumerate(range(start, 6)):
                c = [x + 12 * oct for x in up(steps[i])]
                a = grow(d) if j == 0 else fade(top) if i == 5 else {}
                if trem: a = dict(a, trem=trem)
                put(k, when[i][0], when[i][1], [c[x] for x in pick], **a)
    rising('tbn', (0, 1, 2), d='p')
    rising('hn2', (0, 2), d='p')
    rising('hn', (1, 2), start=2, d='p')
    rising('va', (0, 1), oct=1, d='p', trem=3)
    rising('vn2', (1, 2), oct=1, d='p', trem=3)
    rising('vn1', (0, 2), oct=2, start=1, d='pp', trem=3)
    rising('bas', (0,), start=1, d='p')
    rising('ten', (2,), start=1, d='p')
    rising('alt', (0,), oct=1, start=1, d='p')
    rising('sop', (2,), oct=1, start=2, d='p')
    rising('ob', (2,), oct=1, start=3, d='mp')
    put('vc', 37, 7, 'E2 B2', trem=3, **grow('p'))
    put('vc', 44, 4, 'E2 Bb2', trem=3, **fade('f'))
    put('tba', 39, 5, 'E1', **grow('p'))
    put('tba', 44, 4, 'E1', **fade('f'))
    put('bn', 39, 5, 'E2 B2', **grow('p'))
    put('bn', 44, 4, 'E2 Bb2', **fade('f'))
    put('timp', 39, 5, 'E2', trem=3, **grow('pp'))
    put('timp', 44, 4, 'E2', trem=3, **fade('mf'))
    S.swell('bd', *at(42), 2, NOISE, '<', dyn='pp', trem=3)
    put('bd', 44, 2, NOISE, dyn='mf')
    put('tamt', 44, 4, NOISE, dyn='mf')
    return S


def ride(S):
    q = lambda x: round(S.sec_at(x), 2)
    return [(0, 10), (q(24), 10), (q(37), 9), (q(39), 5), (q(42), 2), (q(44), 1), (q(45.5), -3), (q(47), 2), (S.seconds() + 4, 2)]


if __name__ == '__main__':
    S = build()
    print('problems:', S.problems(), '|', round(S.seconds(), 3), 's | Earth', round(S.sec_at(7), 2), '| Mars', round(S.sec_at(10), 2), '| Venus', round(S.sec_at(26), 2),
          '| greenhouse', round(S.sec_at(37), 2), '| crest', round(S.sec_at(44), 2))
    sc = S.score()
    print(len(sc.parts), 'parts,', sum(len(p.events) for p in sc.parts), 'events')
