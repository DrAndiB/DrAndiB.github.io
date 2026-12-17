"""09 · Erebus: rogue planet in orbit around a black hole.

3/4 at 45 bpm, so one bar = 4 seconds; very slow. B-flat minor, the darkest score.
The theme is always answered by its own mirror inversion, like the disc's light bent over the top of the hole.
  bars  1-2    0:00  arrival: lowest B-flat, a thin high ring.
  bars  3-10   0:08  the day: theme low, its mirror high (disc climbing 3-6, sinking 7-8, cut 9, rising 10).
  bars 11-16   0:40  life: tufa and pink brine. D-flat major, violas and clarinets in thirds, a faint glow.
  bar  17      1:04  life off, then on.
  bars 18-24   1:08  a closer look: the black hole. Low male voices, full brass, harmony bending chromatically.
  bars 25-33   1:36  Under a sun: memory of a blue sky, D-flat major, woodwinds (25-30); mats laying limestone, a slow ostinato (31-33).
  bars 34-37   2:12  Today: the theme and its mirror again.
  bars 38-48   2:28  Starved: the disc an ember, the brine a mirror (38-43); sleeping cells, rarer and rarer glints (44-48).
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 48, 45, '3/4', 'Very slow, immense'

CH = {
    'Bb5': 'B-1 B-2 F3 B-3 F4', 'Bbm': 'B-1 B-2 F3 D-4 F4', 'Gb': 'G-1 G-2 D-3 B-3 G-4', 'Ebm': 'E-2 E-3 B-3 G-4 B-4',
    'Bbm/F': 'F1 F2 D-3 B-3 F4', 'Fsus': 'F1 F2 C3 B-3 F4', 'F': 'F1 F2 C3 A3 F4', 'Bbm9': 'B-1 B-2 F3 C4 D-4',
    'GbM7': 'G-1 G-2 D-3 F3 B-3', 'Db': 'D-2 D-3 A-3 F4 A-4', 'Dbadd9': 'D-2 D-3 A-3 E-4 F4', 'Ab': 'A-1 A-2 E-3 C4 A-4',
    'Gb/Bb': 'B-1 B-2 G-3 D-4 G-4', 'Ebm9': 'E-2 E-3 B-3 F4 G-4', 'BbmM7': 'B-1 B-2 F3 D-4 A4', 'Cb': 'C-2 C-3 G-3 E-4 G-4',
    'Gb+': 'G-1 G-2 D3 B-3 G-4', 'E/Bb': 'B-1 B-2 E3 G#3 B3', 'F7b9': 'F1 F2 E-3 A3 G-4', 'Gb/Db': 'D-2 D-3 B-3 G-4 B-4',
    'Ab/C': 'C2 C3 E-3 A-3 C4', 'Bbm7': 'B-1 B-2 F3 A-3 D-4', 'Absus': 'A-1 A-2 E-3 D-4 A-4',
}
H = dict(enumerate(
    ['Bb5', 'Bb5'] +
    ['Bbm', 'Gb', 'Ebm', 'Bbm/F', 'Gb', 'Ebm', 'Fsus', 'F'] +
    ['Db', 'Dbadd9', 'GbM7', 'Bbm9', 'Gb/Bb', 'Ab'] +
    ['Bb5'] +
    ['Bbm', 'Cb', 'Gb+', 'Ebm9', 'E/Bb', 'F7b9', 'BbmM7'] +
    ['Db', 'Gb/Db', 'Ab/C', 'Bbm7', 'GbM7', 'Absus', 'Db', 'Dbadd9', 'Ab'] +
    ['Bbm', 'Gb', 'Ebm', 'Fsus'] +
    ['Bbm9', 'Bbm9', 'GbM7', 'GbM7', 'Ebm9', 'Ebm9', 'Bb5', 'Bbm9', 'GbM7', 'Bb5', 'Bb5'], 1))
K = Kit(CH, H, 3, N)
R = range

T = ['B-3:1 D-4:1 F4:1', 'G-4:2 F4:1', 'E-4:3', 'D-4:2 C4:1', 'B-3:1 C4:1 D-4:1', 'E-4:2 G-4:1', 'F4:3', 'F4:3']
TI = ['C5:1 A-4:1 F4:1', 'E-4:2 F4:1', 'G-4:3', 'A-4:2 B-4:1', 'C5:1 B-4:1 A-4:1', 'G-4:2 E-4:1', 'F4:3', 'F4:3']
SUN = ['F5:2 A-5:1', 'G-5:2 F5:1', 'E-5:3', 'D-5:2 F5:1', 'B-4:2 D-5:1', 'E-5:3']
LAYER = [(1, 1), (2, 1), (3, 1)]
PING = {44: 'r:2 F7:1', 45: 'r:1 C7:1 r:1', 46: 'r:3', 47: 'r:2.5 D-7:0.5', 48: 'r:3'}

# ───────────── woodwinds ─────────────
fl = merge(
    seq(25, SUN, {0: 'p'}),
    {38: 'pp ' + oc(TI[0], 1), 39: oc(TI[1], 1), 40: oc(TI[2], 1), 41: oc(TI[3], 1), 42: 'pp ' + oc(TI[6], 1), 43: oc(TI[7], 1)},
)
ob = merge(seq(27, SUN[:4], {0: 'p'}, k=-1))
cl = merge(
    {11: 'p A-4:3', 12: 'A-4:2 B-4:1', 13: 'B-4:3', 14: 'C5:2 D-5:1', 15: 'D-5:3', 16: 'C5:3'},
    K.held(3, R(25, 31), {25: 'pp'}),
    {31: 'p ' + ' '.join(f'{K.note(31, v)}:1' for v in (2, 3, 4)), 32: ' '.join(f'{K.note(32, v)}:1' for v in (2, 3, 4)),
     33: ' '.join(f'{K.note(33, v)}:1' for v in (2, 3, 4))},
)
bcl = merge(
    K.held(1, R(1, 11), {1: 'pp', 3: 'p', 9: 'pp'}),
    K.held(1, R(34, 44), {34: 'pp', 38: 'pp'}),
)
bsn = merge(
    K.held(1, R(11, 17), {11: 'pp'}, k=1),
    K.held(1, R(18, 25), {18: 'f', 24: '>'}, {24: ' !'}),
    K.held(1, R(25, 34), {25: 'pp'}),
)
cbsn = merge(
    K.held(0, R(1, 11), {1: 'pp <', 3: 'p', 9: 'pp'}, {2: ' !'}),
    K.held(0, R(18, 25), {18: 'f', 21: 'ff', 24: '>'}, {24: ' !'}),
    K.held(0, R(44, 49), {44: 'pp'}),
)

# ───────────── voices ─────────────
ten = merge(K.held(2, R(18, 25), {18: 'mp <', 21: 'f', 24: '>'}, {20: ' !', 24: ' !'}))
bas = merge(K.held(1, R(18, 25), {18: 'mp <', 21: 'f', 24: '>'}, {20: ' !', 24: ' !'}))

# ───────────── brass ─────────────
hn12 = merge(
    seq(3, T[:4], {0: 'p'}),
    seq(18, ['B-3.D-4:3', 'C-4.E-4:2 B-3.D-4:1', 'B-3.D4:3', 'B-3.G-4:2 A3.F4:1', 'G#3.B3:3', 'A3.E-4:3', 'A3.D-4:3'], {0: 'f', 3: 'ff', 6: '>'}),
    seq(34, T[:4], {0: 'mp'}),
)
hn34 = merge(
    K.stack((2, 3), R(3, 11), {3: 'pp'}),
    K.stack((2, 3), R(18, 25), {18: 'f', 21: 'ff', 24: '>'}, {24: ' !'}),
    K.stack((2, 3), R(25, 31), {25: 'pp'}),
)
tpt = merge(
    {20: 'mf < D5:3', 21: 'ff G-5:2 F5:1', 22: 'G#5:3', 23: 'A5:2 G-5:1', 24: '> F5:3 !'},
)
tbn = merge(
    K.stack((1, 2), R(18, 25), {18: 'f', 21: 'ff', 24: '>'}, {24: ' !'}),
)
tba = merge(K.held(0, R(18, 25), {18: 'f', 21: 'ff', 24: '>'}, {24: ' !'}))

# ───────────── percussion, keys, harp ─────────────
timp = merge(
    {1: 'ppp < B-2:3.trem', 2: 'B-2:3.trem !'},
    {18: 'mf < B-2:3.trem', 19: 'C-3:3.trem', 20: 'D3:3.trem !', 21: 'ff E-3:1.acc r:2', 22: 'E3:3.trem', 23: 'F2:3.trem', 24: '> B-2:3.trem !'},
    {47: 'pp B-2:3.trem', 48: 'B-2:3.trem'},
)
cel = merge(
    {11: 'pp r:2 F6:1', 12: 'r:1 E-6:1 r:1', 13: 'r:2 B-6:1', 14: 'r:1 C7:1 r:1', 15: 'r:2 G-6:1', 16: 'A-6:1 r:2'},
    {b: ('pp ' if b == 44 else '') + t for b, t in PING.items()},
)
hp = merge(
    K.fig(R(11, 17), [(1, 1), (3, 1), (4, 1)], {11: 'pp'}),
    K.fig(R(25, 34), [(1, 1), (2, 1, 1), (3, 1)], {25: 'p'}),
    {45: 'pp r:2 B-5:1', 47: 'r:1 F5:1 r:1', 48: 'B-4:3'},
)

# ───────────── strings ─────────────
vn1 = merge(
    {1: 'ppp F6:3~', 2: 'F6:3'},
    seq(3, TI, {0: 'pp', 2: 'p', 6: 'pp'}, k=1),
    K.held(4, R(11, 17), {11: 'pp'}, k=1),
    {17: 'ppp F6:3'},
    seq(18, TI[:7], {0: 'f', 3: 'ff', 6: '>'}, k=1),
    K.held(4, R(25, 34), {25: 'p'}, k=1),
    seq(34, TI[:4], {0: 'p'}, k=1),
    K.held(4, R(38, 45), {38: 'pp'}, k=2),
)
vn2 = merge(
    {1: 'ppp B-5:3~', 2: 'B-5:3'},
    K.held(4, R(3, 11), {3: 'pp'}),
    K.held(3, R(11, 17), {11: 'pp'}, k=1),
    K.held(4, R(18, 25), {18: 'f', 21: 'ff', 24: '>'}, {24: ' !'}, art='.trem'),
    K.held(3, R(25, 34), {25: 'p'}, k=1),
    K.held(4, R(34, 38), {34: 'pp'}),
    K.held(3, R(38, 44), {38: 'pp'}, k=1),
)
vla = merge(
    K.held(2, R(3, 11), {3: 'pp'}),
    {11: 'p F4:3', 12: 'F4:2 G-4:1', 13: 'G-4:3', 14: 'A-4:2 B-4:1', 15: 'B-4:3', 16: 'A-4:3'},
    K.held(2, R(18, 25), {18: 'f', 21: 'ff', 24: '>'}, {24: ' !'}, art='.trem'),
    K.held(2, R(25, 31), {25: 'p'}),
    K.fig(R(31, 34), LAYER, {31: 'p'}, k=1),
    K.held(2, R(34, 44), {34: 'pp', 38: 'pp'}),
)
vc = merge(
    K.held(1, R(1, 3), {1: 'pp'}),
    seq(3, T, {0: 'p', 6: 'pp'}, k=-1),
    K.held(1, R(11, 17), {11: 'pp'}),
    seq(18, T[:7], {0: 'f', 3: 'ff', 6: '>'}, k=-1),
    K.held(1, R(25, 31), {25: 'p'}),
    K.fig(R(31, 34), LAYER, {31: 'p'}),
    seq(34, T[:4], {0: 'p'}, k=-1),
    K.held(1, R(38, 49), {38: 'pp'}),
)
cb = merge(
    K.held(0, R(1, 17), {1: 'pp <', 3: 'p', 9: 'pp', 11: 'pp'}, {2: ' !'}),
    K.held(0, R(18, 49), {18: 'f', 21: 'ff', 24: '>', 25: 'p', 34: 'pp', 38: 'pp'}, {24: ' !'}),
)

PARTS = [
    ('Flute', instrument.Flute, K.part(fl)),
    ('Oboe', instrument.Oboe, K.part(ob)),
    ('Clarinet in Bb', instrument.Clarinet, K.part(cl)),
    ('Bass Clarinet', instrument.BassClarinet, K.part(bcl)),
    ('Bassoon', instrument.Bassoon, K.part(bsn)),
    ('Contrabassoon', instrument.Contrabassoon, K.part(cbsn)),
    ('Horns 1.2', instrument.Horn, K.part(hn12)),
    ('Horns 3.4', instrument.Horn, K.part(hn34)),
    ('Trumpet', instrument.Trumpet, K.part(tpt)),
    ('Trombones', instrument.Trombone, K.part(tbn)),
    ('Tuba', instrument.Tuba, K.part(tba)),
    ('Timpani', instrument.Timpani, K.part(timp)),
    ('Celesta', instrument.Celesta, K.part(cel)),
    ('Harp', instrument.Harp, K.part(hp)),
    ('Tenors', instrument.Tenor, K.part(ten)),
    ('Basses', instrument.Bass, K.part(bas)),
    ('Violins 1', instrument.Violin, K.part(vn1)),
    ('Violins 2', instrument.Violin, K.part(vn2)),
    ('Violas', instrument.Viola, K.part(vla)),
    ('Violoncellos', instrument.Violoncello, K.part(vc)),
    ('Contrabasses', instrument.Contrabass, K.part(cb)),
]

CUES = [(0, 'arrival'), (8, 'day'), (40, 'life'), (64, 'life off'), (66, 'life on'), (68, 'closer look: black hole'),
        (96, 'age 1: Under a sun'), (132, 'age 2: Today'), (148, 'age 3: Starved'), (192, 'end')]
