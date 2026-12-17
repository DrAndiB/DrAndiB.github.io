"""03 · Ochre: cold dust desert, once a lake.

5/4 at 75 bpm, so one bar = 4 seconds; the bar falls 3+2, uneven like wind over dunes.
G minor/Dorian, an elegy led by alto flute; no trumpets, no choir.
  bars  1-2    0:00  arrival: alto flute alone over an open fifth.
  bars  3-12   0:08  the day, which starts in the afternoon: sunset glows blue (4-5, E-flat with a raised 4th),
                     night (6-7), cut and sunrise (8-9), dusty midday (10-11), afternoon again (12).
  bars 13-17   0:48  life, which is stone now: a canon, voices entering a bar apart like mats laying layers.
  bar  18      1:08  life switched off: only the low G.
  bar  19      1:12  life on again.
  bars 20-22   1:16  a closer look: the dunes, marching on a 3+3+2+2 ostinato; an avalanche down the slip face.
  bars 23-30   1:28  Lake era: the theme turned major under a blue sky (23-27); the mounds alive, clarinet (28-30).
  bars 31-37   2:00  Drying: oboe lament (31-34); the layers drop out one by one as the mats die (35-37).
  bars 38-41   2:28  Today: the alto flute again, stark, over a Phrygian shadow.
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 41, 75, '5/4', 'Slow, dry, uneven'

CH = {
    'G5': 'G1 G2 D3 D4 A4', 'Gm9': 'G1 G2 D3 B-3 A4', 'Cm9': 'C2 C3 G3 E-4 D5', 'EbM7#11': 'E-2 E-3 B-3 D4 A4',
    'Bb': 'B-1 B-2 F3 D4 F4', 'F': 'F1 F2 C3 A3 F4', 'Dsus': 'D2 D3 A3 D4 G4', 'D': 'D2 D3 A3 F#4 A4',
    'Ab/G': 'G1 G2 E-3 C4 A-4', 'Eb/G': 'G1 G2 E-3 B-3 G4', 'Eb': 'E-2 E-3 B-3 G4 B-4',
    'G': 'G1 G2 D3 B3 G4', 'CM7': 'C2 C3 G3 B3 E4', 'Em7': 'E2 E3 B3 D4 G4', 'Cadd9': 'C2 C3 G3 D4 E4',
    'Am7': 'A1 A2 E3 G3 C4', 'D/F#': 'F#1 F#2 D3 A3 F#4', 'Gm': 'G1 G2 D3 B-3 G4', 'Cm/Eb': 'E-2 E-3 C4 G4 C5',
    'D7b9': 'D2 D3 C4 F#4 E-5',
}
H = dict(enumerate(['G5', 'G5', 'Gm9', 'EbM7#11', 'EbM7#11', 'Cm9', 'G5', 'Bb', 'F', 'Gm9', 'Eb', 'Dsus',
                    'G5', 'G5', 'G5', 'G5', 'G5', 'G5', 'G5', 'G5', 'Ab/G', 'Eb/G',
                    'G', 'CM7', 'Em7', 'Cadd9', 'D', 'G', 'Am7', 'D/F#',
                    'Gm', 'Eb', 'Cm/Eb', 'D7b9', 'Gm9', 'EbM7#11', 'G5',
                    'G5', 'Ab/G', 'G5', 'G5'], 1))
K = Kit(CH, H, 5, N)
R = range

T = ['G4:1.5 B-4:0.5 C5:1 D5:2', 'F5:1 E-5:0.5 D5:0.5 C5:1 D5:2', 'B-4:1.5 A4:0.5 G4:1 A4:1 F4:1', 'G4:3~ G4:2']
TM = ['G4:1.5 B4:0.5 C5:1 D5:2', 'E5:1 D5:0.5 C5:0.5 B4:1 D5:2', 'B4:1.5 A4:0.5 G4:1 F#4:1 E4:1', 'E4:1 G4:1 C5:1 D5:2', 'F#4:3~ F#4:2']
ROLL = [(1, .5), (2, .5), (3, .5), (4, .5), (3, .5), (2, .5), (3, .5), (4, .5), (3, .5), (2, .5)]
OST = [(1, .5, 0, '.acc'), (2, .5), (1, .5), (1, .5, 0, '.acc'), (2, .5), (1, .5), (1, .5, 0, '.acc'), (2, .5), (1, .5, 0, '.acc'), (2, .5)]

# ───────────── woodwinds ─────────────
afl = merge(
    seq(1, T, {0: 'pp'}),
    {13: 'r:3 r:2'},
    seq(38, T, {0: 'p'}),
)
del afl[13]
fl = merge(
    K.fig(R(4, 6), [(4, .5, 1), (3, .5, 1), (4, .5, 1), (3, .5, 1), (4, .5, 1), (3, .5, 1), (4, .5, 1), (3, .5, 1), (4, 1, 1)], {4: 'pp'}),
    {16: 'p ' + oc(T[0], 1), 17: 'D6:3~ D6:2'},
    seq(25, TM[2:4], {0: 'mp'}, k=1),
)
ob = merge(
    seq(10, T[:2], {0: 'mf'}),
    seq(31, ['G4:1.5 B-4:0.5 C5:1 D5:2', 'G5:1 F5:0.5 E-5:0.5 D5:1 B-4:2', 'C5:1.5 B-4:0.5 A4:1 G4:1 E-4:1', 'F#4:3~ F#4:2',
             'B-4:3 A4:2', 'A4:3~ A4:2', '> G4:3~ G4:2 !'], {0: 'mp', 4: 'p'}),
)
cl = merge(
    K.stack((2, 3), R(4, 6), {4: 'pp'}),
    {14: 'p ' + T[0], 15: T[1], 16: T[2], 17: T[3]},
    {28: 'mp D5:2 B4:1 G4:1 A4:1', 29: 'C5:2 E5:1 D5:1 C5:1', 30: '> A4:3~ A4:2 !'},
)
bsn = merge(
    K.held(1, R(6, 8), {6: 'pp'}),
    {13: 'p ' + oc(T[0], -1), 14: oc(T[1], -1), 15: oc(T[2], -1), 16: oc(T[3], -1), 17: 'D3:3~ D3:2'},
    K.held(1, R(31, 36), {31: 'p'}),
    K.held(1, R(38, 42), {38: 'pp'}),
)

# ───────────── brass ─────────────
hn12 = merge(
    {8: 'pp < D4:1.5 F4:0.5 G4:1 A4:2', 9: 'C5:1 B-4:0.5 A4:0.5 F4:1 A4:2 !'},
    seq(10, T[:2], {0: 'mf'}),
    {12: '> A4.D5:3~ A4.D5:2 !'},
    {20: 'f ' + T[0], 21: 'A-4:1 G4:0.5 F4:0.5 E-4:1 C4:2', 22: '> B-3:1.5 C4:0.5 E-4:1 G4:2 !'},
    K.stack((2, 3), R(28, 31), {28: 'pp'}),
)
hn34 = merge(
    K.stack((2, 3), R(10, 13), {10: 'mp'}),
    K.stack((2, 3), R(20, 23), {20: 'mf'}),
    K.stack((2, 3), R(32, 35), {32: 'pp'}),
)
tbn = merge(
    K.stack((1, 2), R(10, 12), {10: 'mp'}),
    K.stack((1, 2), R(21, 23), {21: 'mf <'}, {22: ' !'}),
    K.stack((1, 2), (34,), {34: 'p'}),
)
tba = merge(K.held(0, R(10, 12), {10: 'mp'}, k=1), K.held(0, R(21, 23), {21: 'mf'}, k=1))

# ───────────── timpani, harp ─────────────
timp = merge(
    {1: 'ppp < G2:3.trem~ G2:2.trem !', 10: 'mf G2:1.acc r:2 D3:2.trem', 11: 'E-2:3.trem~ E-2:2.trem', 12: '> D3:3.trem~ D3:2.trem !'},
    {20: 'mf G2:1.5.acc G2:1.5.acc D3:1.acc G2:1.acc', 21: 'G2:1.5.acc G2:1.5.acc E-2:1.acc G2:1.acc', 22: 'f G2:1.5.acc G2:1.5.acc D3:1.acc G2:1.acc'},
    {34: 'pp D3:3.trem~ D3:2.trem', 41: 'ppp G2:3.trem~ G2:2.trem'},
)
hp = merge(
    K.fig(R(4, 6), ROLL, {4: 'p'}, k=1),
    {6: 'pp C3:3 G3:2', 7: 'G2:3 D3:2'},
    K.fig((13, 14, 15, 16, 17), [(1, 1), ('r', 4)], {13: 'p'}),
    {19: 'pp < ' + ' '.join(f'{n}:0.5' for n in ['G2', 'D3', 'A3', 'D4', 'G4', 'A4', 'D5', 'G5', 'A5', 'D6']) + ' !'},
    {22: 'mf ' + 'r:3 ' + ' '.join(f'{n}:0.25' for n in ['G6', 'E-6', 'B-5', 'G5', 'E-5', 'B-4', 'G4', 'E-4'])},
    K.fig(R(23, 31), ROLL, {23: 'p', 28: 'mp'}),
    {31: 'p G2.D3:5'.replace(':5', ':3~ G2.D3:2'), 33: 'E-2.C3:3~ E-2.C3:2'},
    {40: 'pp D5:1 r:4'},
)

# ───────────── strings ─────────────
vn1 = merge(
    K.held(4, R(3, 6), {3: 'p', 4: 'pp'}, k=1, art=''),
    {6: 'r:3 r:2'},
    K.held(4, R(8, 10), {8: 'pp <'}, {9: ' !'}),
    seq(10, T[:2], {0: 'f'}, k=1),
    {12: '> A5:3 G5:2 !'},
    {19: 'pp ' + K.held(4, [19], k=1)[19]},
    K.held(4, R(20, 22), {20: 'mf'}, k=1),
    {22: 'f r:3 G6:0.25 F6:0.25 E-6:0.25 D6:0.25 C6:0.25 B-5:0.25 A-5:0.25 G5:0.25'},
    seq(23, TM, {0: 'p', 2: 'mf'}, k=1),
    K.held(4, R(28, 31), {28: 'p'}, k=1),
    K.held(4, R(31, 36), {31: 'p'}),
    {38: 'ppp D6:3~ D6:2~', 39: 'D6:3~ D6:2~', 40: 'D6:3~ D6:2~', 41: 'D6:3~ D6:2'},
)
del vn1[6]
vn2 = merge(
    K.held(3, R(1, 3), {1: 'pp'}),
    K.held(3, (3,), {3: 'p'}),
    K.held(4, R(4, 6), {4: 'pp'}, k=1, art='.trem'),
    K.held(3, R(8, 13), {8: 'pp <', 10: 'f', 12: '>'}, {9: ' !', 12: ' !'}),
    K.held(3, R(19, 23), {19: 'pp', 20: 'mf'}),
    K.held(3, R(23, 31), {23: 'p', 25: 'mf', 28: 'p'}),
    K.held(3, R(31, 36), {31: 'p'}),
    K.held(3, (39,), {39: 'ppp'}, art='.trem'),
)
vla = merge(
    K.held(2, R(1, 4), {1: 'pp', 3: 'p'}),
    K.held(3, R(4, 6), {4: 'pp'}, art='.trem'),
    K.held(2, R(8, 13), {8: 'pp <', 10: 'f', 12: '>'}, {9: ' !', 12: ' !'}),
    {15: 'p ' + oc(T[0], -1), 16: oc(T[1], -1), 17: 'B-3:3~ B-3:2'},
    K.held(2, R(19, 23), {19: 'pp', 20: 'mf'}),
    K.held(2, R(23, 31), {23: 'p', 25: 'mf', 28: 'p'}),
    K.held(2, R(31, 36), {31: 'p'}),
    K.held(2, (39,), {39: 'pp'}, art='.trem'),
)
vc = merge(
    K.held(1, R(1, 13), {1: 'pp', 3: 'p', 6: 'pp', 8: 'pp <', 10: 'f', 12: '>'}, {9: ' !', 12: ' !'}),
    K.held(1, R(13, 18), {13: 'pp'}),
    K.held(1, (19,), {19: 'pp'}),
    K.fig(R(20, 23), OST, {20: 'mf', 22: 'f'}),
    K.held(1, R(23, 38), {23: 'p', 25: 'mf', 28: 'p', 31: 'p', 35: 'pp'}),
    K.held(1, R(38, 42), {38: 'pp'}),
)
cb = merge(
    K.held(0, R(1, 18), {1: 'pp', 3: 'p', 6: 'pp', 8: 'pp <', 10: 'f', 12: '>', 13: 'pp'}, {9: ' !', 12: ' !'}),
    K.held(0, (18,), {18: 'ppp'}),
    K.held(0, (19,), {19: 'pp'}),
    K.fig(R(20, 23), OST, {20: 'mf', 22: 'f'}, k=-1),
    K.held(0, R(23, 42), {23: 'p', 25: 'mf', 28: 'p', 31: 'p', 35: 'pp', 38: 'pp', 41: 'ppp'}),
)

PARTS = [
    ('Alto Flute', instrument.Flute, K.part(afl)),
    ('Flute', instrument.Flute, K.part(fl)),
    ('Oboe', instrument.Oboe, K.part(ob)),
    ('Clarinet in Bb', instrument.Clarinet, K.part(cl)),
    ('Bassoon', instrument.Bassoon, K.part(bsn)),
    ('Horns 1.2', instrument.Horn, K.part(hn12)),
    ('Horns 3.4', instrument.Horn, K.part(hn34)),
    ('Trombones', instrument.Trombone, K.part(tbn)),
    ('Tuba', instrument.Tuba, K.part(tba)),
    ('Timpani', instrument.Timpani, K.part(timp)),
    ('Harp', instrument.Harp, K.part(hp)),
    ('Violins 1', instrument.Violin, K.part(vn1)),
    ('Violins 2', instrument.Violin, K.part(vn2)),
    ('Violas', instrument.Viola, K.part(vla)),
    ('Violoncellos', instrument.Violoncello, K.part(vc)),
    ('Contrabasses', instrument.Contrabass, K.part(cb)),
]

CUES = [(0, 'arrival'), (8, 'day'), (48, 'life'), (68, 'life off'), (72, 'life on'), (76, 'closer look: dunes'),
        (88, 'age 1: Lake era'), (120, 'age 2: Drying'), (148, 'age 3: Today'), (164, 'end')]
