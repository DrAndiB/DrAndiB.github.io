"""07 · Rimefall: ice moon venting its ocean through cracks.

6/8 at 45 dotted-quarter beats (67.5 quarter), so one bar = 2 2/3 seconds. F-sharp Lydian, crystalline.
Jets are a rising stack of fifths; the salmon snow is falling staccato in piccolo, glockenspiel and pizzicato.
  bars  1-3    0:00  arrival: high glassy chord, one jet.
  bars  4-18   0:08  the day: theme (horns, 4-7), midday (8-9), sunset (10-11), night in F-sharp minor (12-15), sunrise (16-18).
  bars 19-27   0:48  life: from vents 40 km down, rising through the cracks, falling back as snow.
  bar  28      1:12  life switched off.
  bar  29      1:15  life on again.
  bars 30-37   1:17  a closer look: the jets, blazing, full orchestra.
  bars 38-50   1:39  Quiet shell: unbroken ice, a still woodwind chorale (38-46); life sealed in, a pizzicato heartbeat below (47-50).
  bars 51-55   2:13  Today: the jets return.
  bars 56-67   2:27  Tidal peak: the jets half as high again, the largest climax (56-62); the snow falls thick and the music settles (63-67).
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 67, 67.5, '6/8', 'Crystalline'

CH = {
    'F#lyd': 'F#1 F#2 C#3 B#3 E#4', 'F#': 'F#1 F#2 C#3 A#3 F#4', 'G#/F#': 'F#1 F#2 D#3 B#3 G#4', 'D#m7': 'D#2 D#3 A#3 C#4 F#4',
    'C#sus': 'C#2 C#3 G#3 F#4 G#4', 'C#': 'C#2 C#3 G#3 E#4 G#4', 'A#m7': 'A#1 A#2 E#3 G#3 C#4', 'D#m9': 'D#2 D#3 A#3 C#4 E#4',
    'F#m9': 'F#1 F#2 C#3 G#3 A3', 'DM7': 'D2 D3 A3 C#4 F#4', 'Bm9': 'B1 B2 F#3 C#4 D4', 'E': 'E2 E3 B3 G#4 B4',
    'D': 'D2 D3 A3 F#4 A4',
}
H = dict(enumerate(
    ['F#lyd'] * 3 +
    ['F#', 'G#/F#', 'D#m7', 'C#sus', 'F#lyd', 'G#/F#', 'A#m7', 'D#m9', 'F#m9', 'DM7', 'F#m9', 'C#sus', 'G#/F#', 'C#', 'F#lyd'] +
    ['F#m9', 'F#m9', 'DM7', 'DM7', 'Bm9', 'C#sus', 'F#lyd', 'G#/F#', 'C#'] +
    ['F#m9', 'C#sus'] +
    ['F#lyd', 'G#/F#', 'D#m7', 'E', 'F#lyd', 'G#/F#', 'D', 'C#'] +
    ['F#m9', 'F#m9', 'DM7', 'DM7', 'Bm9', 'Bm9', 'F#m9', 'C#sus', 'F#m9', 'F#m9', 'DM7', 'Bm9', 'C#sus'] +
    ['F#lyd', 'G#/F#', 'D#m7', 'C#sus', 'C#'] +
    ['F#lyd', 'G#/F#', 'E', 'D', 'F#lyd', 'G#/F#', 'C#', 'F#lyd', 'D#m9', 'G#/F#', 'F#lyd', 'F#lyd'], 1))
K = Kit(CH, H, 3, N)
R = range

T = ['C#4:1.5 F#4:1 G#4:0.5', 'A#4:1.5 B#4:1 C#5:0.5', 'D#5:1.5 C#5:1.5', 'G#4:3',
     'A#4:1.5 G#4:1 F#4:0.5', 'E#4:1.5 F#4:1.5', 'G#4:1.5 D#4:1.5', 'F#4:3']
JET = 'F#3:0.5 C#4:0.5 G#4:0.5 D#5:0.5 A#5:0.5 B#5:0.5'
SNOW = ['C#7:0.5.st B#6:0.5.st G#6:0.5.st F#6:0.5.st D#6:0.5.st C#6:0.5.st', 'B#6:0.5.st A#6:0.5.st F#6:0.5.st E#6:0.5.st C#6:0.5.st A#5:0.5.st']
BEAT = '{n}:0.5 r:0.5 {n}:0.5 r:1.5'
ROLL = [(1, .5), (2, .5), (3, .5), (4, .5), (3, .5), (2, .5)]


def jet(k=0, art=''):
    return ' '.join(t + art for t in oc(JET, k).split())


def snow(bars, k=0, dyn=None):
    dyn = dyn or {}
    return {b: (dyn.get(b, '') + ' ' + oc(SNOW[i % 2], k)).strip() for i, b in enumerate(bars)}


# ───────────── woodwinds ─────────────
picc = merge(
    snow(R(25, 28), 0, {25: 'p'}),
    snow((33, 35, 37), 0, {33: 'f'}),
    snow((58, 60, 62), 0, {58: 'f'}),
    snow(R(63, 67), 0, {63: 'mp', 65: 'p'}),
)
fl = merge(
    {3: 'pp ' + jet(1)},
    {8: 'mp ' + oc(T[0], 1), 9: oc(T[1], 1)},
    snow(R(16, 18), -1, {16: 'p'}),
    snow((26, 27), -1, {26: 'p'}),
    {b: ('f ' if b == 30 else '') + jet(1) for b in (30, 32, 34, 36)},
    snow((51, 53), -1, {51: 'mp'}),
    {b: ('ff ' if b == 56 else '') + jet(1) for b in (56, 57, 60, 61)},
    {67: 'pp F#6:3'},
)
ob = merge(
    seq(10, ['A#4:1.5 G#4:1.5', 'C#5:3'], {0: 'p'}),
    seq(38, ['C#5:3', 'C#5:1.5 A4:1.5', 'A4:3', 'C#5:1.5 F#5:1.5', 'D5:3', 'C#5:3', 'A4:3', 'G#4:3', 'A4:3'], {0: 'p'}),
    seq(56, T[:6], {0: 'f'}, k=1),
)
cl = merge(
    K.held(3, R(12, 16), {12: 'pp'}),
    seq(19, ['F#3:3', 'A3:1.5 G#3:1.5', 'A3:3', 'C#4:1.5 A3:1.5', 'D4:3', 'C#4:3'], {0: 'pp', 4: 'p'}),
    K.held(3, R(38, 47), {38: 'p'}),
    K.held(3, R(56, 63), {56: 'f'}),
)
bsn = merge(
    K.held(1, R(12, 16), {12: 'pp'}),
    K.held(1, R(19, 25), {19: 'pp', 23: 'p'}),
    K.held(2, R(38, 47), {38: 'p'}),
    K.held(1, R(56, 63), {56: 'f'}),
)

# ───────────── brass ─────────────
hn12 = merge(
    seq(4, T[:4], {0: 'mp'}),
    K.stack((3, 4), R(8, 10), {8: 'mf'}),
    seq(30, T, {0: 'f', 4: 'ff'}),
    seq(51, T[:4], {0: 'mf'}),
    seq(56, T[:6], {0: 'ff'}),
    {62: 'G#4.C#5:3'},
    K.stack((2, 3), R(63, 68), {63: 'mp', 65: 'p'}),
)
hn34 = merge(
    K.stack((2, 3), R(4, 8), {4: 'p'}),
    K.stack((2, 3), R(30, 38), {30: 'f'}),
    K.stack((2, 3), R(56, 63), {56: 'ff'}),
)
tpt = merge(
    {34: 'f ' + oc(T[0], 1), 35: oc(T[1], 1), 36: oc(T[2], 1), 37: 'ff ' + oc(T[3], 1)},
    {60: 'ff ' + oc(T[0], 1), 61: oc(T[1], 1), 62: oc(T[2], 1)},
)
tbn = merge(K.stack((1, 2), R(30, 38), {30: 'f'}), K.stack((1, 2), R(56, 63), {56: 'ff'}))
tba = merge(K.held(0, R(30, 38), {30: 'f'}), K.held(0, R(56, 63), {56: 'ff'}))

# ───────────── percussion, harp ─────────────
timp = merge(
    {3: 'pp < C#3:3.trem !', 18: 'p < C#3:3.trem !'},
    {19: 'ppp F#2:3.trem', 20: 'F#2:3.trem'},
    {b: ('f ' if b == 30 else '') + 'F#2:1.5.acc C#3:1.5' for b in R(30, 37)},
    {37: 'ff < C#3:3.trem !'},
    {47: 'p F#2:0.5 r:0.5 F#2:0.5 r:1.5', 49: 'F#2:0.5 r:0.5 F#2:0.5 r:1.5'},
    {b: ('ff ' if b == 56 else '') + 'F#2:1.5.acc C#3:1.5' for b in R(56, 62)},
    {62: 'fff < C#3:3.trem !', 67: 'ppp F#2:3.trem'},
)
glk = merge(
    {1: 'pp r:1.5 C#7:0.5 r:1'},
    {12: 'pp r:2 F#6:0.5 r:0.5', 14: 'r:0.5 C#7:0.5 r:2'},
    snow(R(25, 28), -1, {25: 'p'}),
    {b: ('f ' if b == 30 else '') + 'F#6.C#7:0.5 r:2.5' for b in (30, 32, 34, 36)},
    snow((52, 54), -1, {52: 'mp'}),
    snow(R(63, 68), -1, {63: 'mp', 66: 'pp'}),
)
hp = merge(
    K.fig(R(1, 4), ROLL, {1: 'p'}, k=2),
    K.fig(R(4, 12), ROLL, {4: 'p', 8: 'mf', 10: 'p'}, k=1),
    K.fig(R(16, 19), ROLL, {16: 'p'}, k=1),
    K.fig(R(25, 28), [(4, .5, 2), (3, .5, 2), (2, .5, 2), (4, .5, 1), (3, .5, 1), (2, .5, 1)], {25: 'p'}),
    {29: 'pp < ' + jet(0) + ' !'},
    K.fig(R(30, 38), ROLL, {30: 'f'}, k=1),
    K.fig(R(51, 56), ROLL, {51: 'mp'}, k=1),
    K.fig(R(56, 68), [(4, .5, 2), (3, .5, 2), (2, .5, 2), (4, .5, 1), (3, .5, 1), (2, .5, 1)], {56: 'ff', 63: 'mp', 66: 'p'}),
)

# ───────────── strings ─────────────
vn1 = merge(
    K.held(4, R(1, 4), {1: 'p'}, k=2),
    K.held(4, R(4, 8), {4: 'p'}, k=1),
    {8: 'mf ' + oc(T[0], 1), 9: oc(T[1], 1), 10: 'p ' + oc(T[2], 1), 11: oc(T[3], 1)},
    K.held(4, R(12, 16), {12: 'pp'}, k=1, art='.trem'),
    {16: 'p < ' + oc(T[4], 1), 17: oc(T[5], 1), 18: oc(T[7], 1) + ' !'},
    K.held(4, R(19, 25), {19: 'ppp', 23: 'pp'}, k=1),
    {25: 'p ' + jet(1), 26: jet(1), 27: jet(1)},
    {28: 'ppp E#6:3', 29: 'pp < ' + jet(1) + ' !'},
    seq(30, T, {0: 'f', 4: 'ff'}, k=1),
    K.held(4, R(38, 51), {38: 'pp'}, k=1),
    seq(51, T[:5], {0: 'mf'}, k=1),
    seq(56, T[:6], {0: 'ff'}, k=2),
    {62: 'G#6:3'},
    K.held(4, R(63, 68), {63: 'mp', 65: 'p', 67: 'pp'}, k=1),
)
vn2 = merge(
    K.held(3, R(1, 4), {1: 'p'}, k=2),
    K.held(3, R(4, 12), {4: 'p', 8: 'mf', 10: 'p'}, k=1),
    K.held(3, R(12, 16), {12: 'pp'}, k=1, art='.trem'),
    K.held(3, R(16, 19), {16: 'p <'}, {18: ' !'}, k=1),
    K.held(3, R(19, 25), {19: 'ppp', 23: 'pp'}, k=1),
    {b: ('"pizz." p ' if b == 25 else '') + oc(SNOW[b % 2], -1).replace('.st', '') for b in R(25, 28)},
    {29: '"arco" pp < ' + K.held(3, [29], k=1)[29] + ' !'},
    K.fig(R(30, 38), ROLL, {30: 'f'}, k=1),
    K.held(3, R(38, 51), {38: 'p'}, k=1),
    K.held(3, R(51, 56), {51: 'mf'}, k=1),
    K.fig(R(56, 63), ROLL, {56: 'ff'}, k=2),
    {b: ('"pizz." mp ' if b == 63 else '') + oc(SNOW[b % 2], -1).replace('.st', '') for b in R(63, 67)},
    {67: '"arco" pp ' + K.held(3, [67], k=1)[67]},
)
vla = merge(
    K.held(2, R(1, 4), {1: 'p'}, k=1),
    K.held(2, R(4, 19), {4: 'p', 8: 'mf', 10: 'p', 12: 'pp', 16: 'p'}),
    seq(19, ['F#3:3', 'A3:1.5 G#3:1.5', 'A3:3', 'C#4:1.5 A3:1.5', 'D4:3', 'C#4:3'], {0: 'pp', 4: 'p'}),
    {25: 'p ' + jet(0), 26: jet(0), 27: jet(0)},
    {29: 'pp < ' + K.held(2, [29])[29] + ' !'},
    K.fig(R(30, 38), ROLL, {30: 'f'}),
    K.held(2, R(38, 51), {38: 'p'}),
    K.held(2, R(51, 56), {51: 'mf'}),
    K.fig(R(56, 63), ROLL, {56: 'ff'}, k=1),
    K.held(2, R(63, 68), {63: 'mp', 65: 'p', 67: 'pp'}),
)
vc = merge(
    K.held(1, R(1, 19), {1: 'p', 4: 'p', 8: 'mf', 10: 'p', 12: 'pp', 16: 'p'}),
    K.held(1, R(19, 25), {19: 'pp', 23: 'p'}),
    {25: 'p ' + jet(-1), 26: jet(-1), 27: jet(-1)},
    {29: 'pp < ' + K.held(1, [29])[29] + ' !'},
    seq(30, T, {0: 'f', 4: 'ff'}, k=-1),
    K.held(1, R(38, 47), {38: 'p'}),
    {b: ('"pizz." mp ' if b == 47 else '') + BEAT.format(n=K.note(b, 1)) for b in R(47, 51)},
    {51: '"arco" mf ' + K.held(1, [51])[51]},
    K.held(1, R(52, 68), {56: 'ff', 63: 'mp', 65: 'p', 67: 'pp'}),
)
cb = merge(
    K.held(0, R(2, 28), {2: 'p', 4: 'p', 8: 'mf', 10: 'p', 12: 'pp', 16: 'p', 19: 'pp', 23: 'p'}),
    {28: 'ppp F#1:3', 29: 'pp < C#2:3 !'},
    K.held(0, R(30, 47), {30: 'f', 38: 'p'}),
    {b: ('"pizz." mp ' if b == 47 else '') + BEAT.format(n=K.note(b, 0)) for b in R(47, 51)},
    {51: '"arco" mf ' + K.held(0, [51])[51]},
    K.held(0, R(52, 68), {56: 'ff', 63: 'mp', 65: 'p', 67: 'pp'}),
)

PARTS = [
    ('Piccolo', instrument.Piccolo, K.part(picc)),
    ('Flute', instrument.Flute, K.part(fl)),
    ('Oboe', instrument.Oboe, K.part(ob)),
    ('Clarinet in Bb', instrument.Clarinet, K.part(cl)),
    ('Bassoon', instrument.Bassoon, K.part(bsn)),
    ('Horns 1.2', instrument.Horn, K.part(hn12)),
    ('Horns 3.4', instrument.Horn, K.part(hn34)),
    ('Trumpet', instrument.Trumpet, K.part(tpt)),
    ('Trombones', instrument.Trombone, K.part(tbn)),
    ('Tuba', instrument.Tuba, K.part(tba)),
    ('Timpani', instrument.Timpani, K.part(timp)),
    ('Glockenspiel', instrument.Glockenspiel, K.part(glk)),
    ('Harp', instrument.Harp, K.part(hp)),
    ('Violins 1', instrument.Violin, K.part(vn1)),
    ('Violins 2', instrument.Violin, K.part(vn2)),
    ('Violas', instrument.Viola, K.part(vla)),
    ('Violoncellos', instrument.Violoncello, K.part(vc)),
    ('Contrabasses', instrument.Contrabass, K.part(cb)),
]

BAR = 8 / 3
CUES = [(0, 'arrival'), (8, 'day'), (48, 'life'), (72, 'life off'), (74.7, 'life on'), (77.3, 'closer look: jets'),
        (98.7, 'age 1: Quiet shell'), (133.3, 'age 2: Today'), (146.7, 'age 3: Tidal peak'), (178.7, 'end')]
