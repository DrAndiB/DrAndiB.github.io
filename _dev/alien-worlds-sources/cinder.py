"""05 · Cinder: lava planet; its ages run from living reef to magma ocean.

4/4 at 120 bpm, so one bar = 2 seconds; driving eighths. F Phrygian (the G-flat burns).
The only world that ends loud: the last of the seabed goes under the lava.
  bars  1-4    0:00  arrival: low rumble, a brass stab.
  bars  5-14   0:08  "star fixed": a star filling a quarter of the sky; the star motif over the magma ostinato.
  bars 15-25   0:28  life, which is gone: a cello lament for the reefs, the ostinato quiet beneath.
  bar  26      0:50  life switched off: only the rumble.
  bars 27-28   0:52  life on again.
  bars 29-35   0:56  a closer look: the spatter cone. Clots of brass and timpani welding together.
  bars 36-52   1:10  Reef sea: F Lydian, clear and still, flutes, harp and glockenspiel (36-46); shell-builders, staccato woodwinds (47-52).
  bars 53-67   1:44  Boiling off: the reef tune warps upward as the star grows (53-62); dying, hollowing out (63-67).
  bars 68-76   2:08  Today: the inferno, full orchestra; a last glint of the reef tune, swallowed.
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 76, 120, '4/4', 'Driving, molten'

CH = {
    'F5': 'F1 F2 C3 C4 F4', 'Gb/F': 'F1 F2 D-3 B-3 G-4', 'Fm': 'F1 F2 C3 A-3 F4', 'Db': 'D-2 D-3 A-3 F4 A-4',
    'Gb': 'G-1 G-2 D-3 B-3 G-4', 'Ebm': 'E-2 E-3 B-3 G-4 B-4', 'C7': 'C2 C3 G3 B-3 E4', 'Fm/Ab': 'A-1 A-2 F3 C4 F4',
    'Bbm': 'B-1 B-2 F3 D-4 F4', 'F': 'F1 F2 C3 A3 F4', 'G/F': 'F1 F2 D3 B3 G4', 'Am7': 'A1 A2 E3 G3 C4',
    'Dm7': 'D2 D3 A3 C4 F4', 'C': 'C2 C3 G3 E4 G4', 'BbM7': 'B-1 B-2 F3 A3 D4', 'FM7': 'F1 F2 C3 E4 A4',
    'FM9': 'F1 F2 C3 E4 G4', 'FmM7': 'F1 F2 C3 A-3 E4', 'Dbaug': 'D-2 D-3 A3 F4 A4', 'E/F': 'F1 F2 B2 E4 G#4',
}
H = dict(enumerate(
    ['F5', 'F5', 'Gb/F', 'F5'] +
    ['F5', 'F5', 'Db', 'Db', 'Gb', 'Gb', 'Ebm', 'Ebm', 'C7', 'C7'] +
    ['Fm', 'Fm', 'Db', 'Db', 'Bbm', 'Bbm', 'Fm/Ab', 'Fm/Ab', 'Gb', 'C7', 'C7'] +
    ['F5', 'Fm', 'C7'] +
    ['F5', 'Gb/F', 'F5', 'Gb/F', 'Db', 'C7', 'C7'] +
    ['FM7', 'FM7', 'G/F', 'G/F', 'Am7', 'Dm7', 'BbM7', 'C', 'FM9', 'G/F', 'FM7'] +
    ['F', 'Dm7', 'BbM7', 'C', 'F', 'F'] +
    ['Fm', 'FmM7', 'Db', 'Dbaug', 'Bbm', 'E/F', 'Gb', 'E/F', 'C7', 'C7'] +
    ['Fm', 'Fm', 'Db', 'Gb/F', 'F5'] +
    ['F5', 'Gb/F', 'F5', 'Gb/F', 'Db', 'Gb', 'C7', 'F5', 'F5'], 1))
K = Kit(CH, H, 4, N)
R = range

MAGMA = [(1, .5, 0, '.acc'), (1, .5), (2, .5), (1, .5), (1, .5, 0, '.acc'), (2, .5), (1, .5), (2, .5)]
STAR = ['F3:1 C4:1 G-4:2', 'F4:4']
LAMENT = ['C4:2 A-4:2', 'G4:3 F4:1', 'E-4:2 D-4:2', 'C4:4', 'D-4:2 F4:2', 'B-4:3 A-4:1', 'A-4:2 G4:1 F4:1', 'F4:4',
          'G-4:2 F4:1 E-4:1', 'E4:4', 'E4:2 G4:2']
REEF = ['C5:2 A4:1 B4:1', 'C5:2 E5:2', 'D5:1 C5:1 B4:1 G4:1', 'A4:4', 'E5:2 C5:1 D5:1', 'F5:2 E5:1 C5:1', 'D5:3 F5:1',
        'E5:2 G5:2', 'G5:2 E5:1 C5:1', 'B4:2 D5:2', 'C5:4']
STAC = 'C5:0.5.st A4:0.5.st F5:0.5.st C5:0.5.st A5:0.5.st F5:0.5.st C6:0.5.st r:0.5'
WARP = ['C5:2 A-4:1 B-4:1', 'C5:2 E5:2', 'D-5:1 C5:1 B-4:1 A4:1', 'A4:4', 'F5:2 D-5:1 E-5:1', 'G#5:2 E5:1 C#5:1',
        'B-5:2 G-5:2', 'G#5:2 B5:2', 'C6:4', 'C6:4']

# ───────────── woodwinds ─────────────
picc = merge(
    {44: 'pp r:2 G6:1 E7:1', 45: 'D7:2 B6:2', 46: 'C7:4'},
    {47: 'p ' + oc(STAC, 1), 49: oc(STAC, 1).replace('C5', 'D5').replace('C6', 'D6'), 51: oc(STAC, 1)},
    {59: 'f < G-6:4.trem', 60: 'G#6:4.trem', 61: 'ff B-6:4.trem', 62: 'C7:4.trem !'},
)
fl = merge(
    {11: 'mf G-5:4.trem', 12: 'B-5:4.trem', 13: 'f E6:4.trem', 14: '> E6:4.trem !'},
    seq(36, REEF, {0: 'p', 4: 'mp'}),
    {47: 'p ' + STAC, 48: STAC.replace('C5', 'D5').replace('C6', 'D6'), 49: STAC, 50: STAC.replace('A4', 'G4').replace('A5', 'G5'),
     51: STAC, 52: 'A5:4'},
    seq(53, WARP, {0: 'mp', 6: 'f'}),
    {76: 'pp C6:1 A5:1 r:2'},
)
ob = merge(
    seq(40, REEF[4:8], {0: 'p'}),
    {48: 'p r:2 D5:0.5.st F5:0.5.st A5:1', 50: 'r:2 E5:0.5.st G5:0.5.st C6:1', 52: 'F5:4'},
    seq(53, WARP[:8], {0: 'p'}),
    {63: 'p C5:2 A-4:2', 64: 'G4:3 F4:1', 65: 'pp E-4:4', 66: 'D-4:4', 67: 'r:4'},
)
cl = merge(
    K.stack((3, 4), R(36, 47), {36: 'pp'}),
    {47: 'p F4:0.5.st A4:0.5.st C5:0.5.st A4:0.5.st r:2', 49: 'B-3:0.5.st D4:0.5.st F4:0.5.st D4:0.5.st r:2',
     51: 'F4:0.5.st A4:0.5.st C5:0.5.st A4:0.5.st r:2'},
    K.stack((3, 4), R(53, 63), {53: 'p', 57: 'mf', 61: 'f'}),
)
bsn = merge(
    K.fig(R(5, 15), MAGMA, {5: 'mf'}),
    K.held(1, R(36, 47), {36: 'pp'}),
    {48: 'p D3:0.5.st r:1.5 A2:0.5.st r:1.5', 50: 'C3:0.5.st r:1.5 G2:0.5.st r:1.5'},
    K.fig(R(68, 75), MAGMA, {68: 'ff'}),
    {75: 'ff F2:1.acc r:3'},
)
cbsn = merge(
    K.held(0, R(1, 5), {1: 'pp <'}, {4: ' !'}),
    K.held(0, R(5, 26), {5: 'mf', 15: 'p'}),
    K.held(0, (26,), {26: 'pp'}),
    K.held(0, R(29, 36), {29: 'f'}),
    K.held(0, R(53, 68), {53: 'p', 57: 'mf', 61: 'f', 63: 'p'}),
    K.held(0, R(68, 75), {68: 'ff'}),
    {75: 'ff F1:1.acc r:3', 76: 'pp F1:4'},
)

# ───────────── brass ─────────────
hn12 = merge(
    {2: 'sfz C4.F4:1.acc r:3', 4: 'sfz D-4.G-4:1.acc r:3'},
    seq(5, STAR * 3, {0: 'f'}, k=0),
    {11: 'ff E-4.G-4:4', 12: 'E-4.B-4:4', 13: 'E4.G4:4', 14: '> E4.B-4:4 !'},
    K.stack((2, 3), R(17, 25), {17: 'pp'}),
    {29: 'ff C4.F4:0.5.acc r:1 C4.F4:0.5.acc r:2', 30: 'r:1 D-4.G-4:1.acc r:0.5 D-4.G-4:0.5.acc r:1', 31: 'C4.F4:0.5.acc r:0.5 C4.F4:0.5.acc r:2.5',
     32: 'r:0.5 D-4.G-4:1.acc r:2.5', 33: 'D-4.F4:2.acc r:2', 34: 'C4.E4:1.acc r:1 C4.E4:1.acc r:1', 35: 'C4.G4:4'},
    K.stack((2, 3), R(47, 53), {47: 'pp'}),
    seq(68, STAR * 3, {0: 'ff'}),
    {74: 'ff E4.B-4:4', 75: 'ff C4.F4:1.acc r:3'},
)
hn34 = merge(
    K.stack((1, 2), R(5, 15), {5: 'mf', 11: 'f'}, k=1),
    K.stack((1, 2), R(29, 36), {29: 'f'}, k=1),
    K.stack((1, 2), R(57, 63), {57: 'mf', 61: 'f'}, k=1),
    K.stack((1, 2), R(68, 75), {68: 'ff'}, k=1),
    {75: 'ff F3.C4:1.acc r:3'},
)
tpt = merge(
    {9: 'f G-5:4', 10: 'F5:4', 11: 'ff G-5:2 B-5:2', 12: 'B-5:4', 13: 'C6:4', 14: '> B-5:4 !'},
    {29: 'ff F5:0.5.acc r:1 F5:0.5.acc r:2', 30: 'r:1 G-5:1.acc r:0.5 G-5:0.5.acc r:1', 31: 'F5:0.5.acc r:0.5 F5:0.5.acc r:2.5',
     32: 'r:0.5 G-5:1.acc r:2.5', 33: 'F5:2.acc r:2', 34: 'E5:1.acc r:1 G5:1.acc r:1', 35: 'E5:4'},
    {61: 'f < C6:4', 62: 'ff D-6:4 !'},
    seq(70, ['F5:1 C6:1 G-6:2', 'F6:4', 'F5:1 A-5:1 D-6:2', 'G-5:2 B-5:2', 'ff E6:4'], {0: 'ff'}, k=-1),
    {75: 'ff F5:1.acc r:3'},
)
tbn = merge(
    {2: 'sfz F2.C3:1.acc r:3', 4: 'sfz F2.D-3:1.acc r:3'},
    K.stack((1, 2), R(7, 15), {7: 'f'}),
    K.stack((1, 2), R(29, 36), {29: 'ff'}),
    K.stack((1, 2), R(59, 63), {59: 'f'}),
    K.stack((1, 2), R(68, 75), {68: 'ff'}),
    {75: 'ff F2.C3:1.acc r:3'},
)
tba = merge(
    {2: 'sfz F1:1.acc r:3', 4: 'sfz F1:1.acc r:3'},
    K.held(0, R(7, 15), {7: 'f'}),
    K.held(0, R(29, 36), {29: 'ff'}),
    K.held(0, R(68, 75), {68: 'ff'}),
    {75: 'ff F1:1.acc r:3'},
)

# ───────────── percussion, harp ─────────────
timp = merge(
    {1: 'pp < F2:4.trem', 2: 'F2:1.acc ! r:3', 3: 'p < F2:4.trem', 4: 'F2:1.acc ! r:3'},
    {b: ('mf ' if b == 5 else '') + 'F2:1.acc r:3' for b in R(5, 11)},
    {11: 'f < E-2:4.trem', 12: 'E-2:4.trem', 13: 'C3:4.trem', 14: 'ff C3:2.trem ! C2:2'},
    {26: 'ppp F2:4.trem'},
    {29: 'ff F2:0.5.acc r:1 F2:0.5.acc C3:1.acc C3:1.acc', 30: 'r:1 F2:1.acc r:0.5 F2:0.5.acc C3:1', 31: 'F2:0.5.acc r:0.5 F2:0.5.acc r:1 C3:1.5',
     32: 'r:0.5 F2:1.acc C3:0.5 F2:2.trem', 33: 'D-3:2.acc F2:2.trem', 34: 'C3:1.acc r:1 C3:1.acc r:1', 35: 'C3:4.trem'},
    {57: 'p < F2:4.trem', 58: 'F2:4.trem', 59: 'F2:4.trem', 60: 'F2:4.trem', 61: 'f C3:4.trem', 62: 'ff C3:4.trem !'},
    {b: 'ff F2:1.acc F2:0.5 F2:0.5 C3:1.acc F2:1' for b in R(68, 75)},
    {75: 'fff F2:1.acc r:3', 76: 'pp > F2:4.trem !'},
)
glk = merge(
    {36: 'pp r:3 A6:1', 38: 'r:2 B6:1 r:1', 40: 'r:3 E7:1', 42: 'r:1 D7:1 r:2', 44: 'r:2 G6:1 E7:1', 46: 'C7:1 r:3'},
    {48: 'p r:3 A6:1', 50: 'r:3 G6:1', 52: 'F6.C7:1 r:3'},
    {76: 'ppp r:2 C7:1 A6:1'},
)
hp = merge(
    K.fig(R(36, 47), [(2, .5), (3, .5), (4, .5), (3, .5), (2, .5, 1), (3, .5, 1), (4, .5), (3, .5)], {36: 'p'}),
    K.fig(R(47, 53), [(1, 1), (3, 1), (2, 1), (4, 1)], {47: 'mp'}),
    {63: 'pp F2.C3:4', 65: 'D-2.A-2:4', 67: 'F1.C2:4'},
)

# ───────────── strings ─────────────
vn1 = merge(
    {3: 'pp < G-6:4.trem', 4: 'F6:4.trem !'},
    K.held(4, R(5, 15), {5: 'f', 11: 'ff', 14: '>'}, {14: ' !'}, k=1, art='.trem'),
    K.held(4, R(15, 26), {15: 'pp'}, k=1),
    {26: 'r:4'},
    {27: 'pp < ' + K.held(4, [27], k=1)[27], 28: K.held(4, [28], k=1)[28] + ' !'},
    K.held(4, R(29, 36), {29: 'ff'}, k=1, art='.trem'),
    seq(36, REEF, {0: 'p', 4: 'mp'}, k=1),
    K.held(4, R(47, 53), {47: 'p'}, k=1),
    seq(53, WARP, {0: 'mp', 6: 'f'}, k=1),
    K.held(4, R(63, 68), {63: 'p', 65: 'pp'}, k=1),
    K.held(4, R(68, 75), {68: 'ff'}, k=1, art='.trem'),
    {75: 'fff F5.F6:1.acc r:3'},
)
del vn1[26]
vn2 = merge(
    K.held(3, R(5, 15), {5: 'f', 11: 'ff', 14: '>'}, {14: ' !'}, k=1, art='.trem'),
    K.held(3, R(15, 26), {15: 'pp'}),
    K.held(3, R(27, 29), {27: 'pp <'}, {28: ' !'}),
    K.fig(R(29, 36), MAGMA, {29: 'ff'}, k=2),
    K.held(3, R(36, 47), {36: 'pp'}),
    {b: ('"pizz." p ' if b == 47 else '') + f'{K.note(b, 3, 1)}:1 r:1 {K.note(b, 4, 1)}:1 r:1' for b in R(47, 53)},
    {53: '"arco" ' + K.held(3, [53], k=1)[53]},
    K.held(3, R(54, 68), {54: 'p', 57: 'mf', 61: 'f', 63: 'p', 65: 'pp'}, k=1, art='.trem'),
    K.held(3, R(68, 75), {68: 'ff'}, k=1, art='.trem'),
    {75: 'fff C5.C6:1.acc r:3'},
)
vla = merge(
    K.fig(R(5, 15), MAGMA, {5: 'mf'}, k=1),
    K.held(2, R(15, 26), {15: 'pp'}),
    K.held(2, R(27, 29), {27: 'pp <'}, {28: ' !'}),
    K.fig(R(29, 36), MAGMA, {29: 'ff'}, k=1),
    K.held(2, R(36, 47), {36: 'pp'}),
    {b: ('"pizz." p ' if b == 47 else '') + f'r:1 {K.note(b, 2)}:1 r:1 {K.note(b, 3)}:1' for b in R(47, 53)},
    {53: '"arco" p ' + K.fig([53], MAGMA, k=1)[53]},
    K.fig(R(54, 63), MAGMA, {57: 'mf', 61: 'f'}, k=1),
    K.held(2, R(63, 68), {63: 'p', 65: 'pp'}),
    K.fig(R(68, 75), MAGMA, {68: 'ff'}, k=1),
    {75: 'fff F3.C4:1.acc r:3'},
)
vc = merge(
    K.held(1, R(1, 5), {1: 'pp <'}, {4: ' !'}, art='.trem'),
    K.fig(R(5, 15), MAGMA, {5: 'mf'}),
    seq(15, LAMENT, {0: 'mp'}, k=-1),
    K.held(1, R(27, 29), {27: 'pp <'}, {28: ' !'}),
    K.fig(R(29, 36), MAGMA, {29: 'ff'}),
    K.held(1, R(36, 47), {36: 'pp'}),
    {b: ('"pizz." p ' if b == 47 else '') + f'{K.note(b, 1)}:1 r:3' for b in R(47, 53)},
    {53: '"arco" p ' + K.fig([53], MAGMA)[53]},
    K.fig(R(54, 63), MAGMA, {57: 'mf', 61: 'f'}),
    K.held(1, R(63, 68), {63: 'p', 65: 'pp'}),
    K.fig(R(68, 75), MAGMA, {68: 'ff'}),
    {75: 'fff F2:1.acc r:3', 76: 'pp > F2:4.trem !'},
)
cb = merge(
    K.held(0, R(1, 5), {1: 'pp <'}, {4: ' !'}, art='.trem'),
    K.fig(R(5, 15), MAGMA, {5: 'mf'}, k=-1),
    K.held(0, R(15, 27), {15: 'p', 26: 'pp'}),
    K.held(0, R(27, 29), {27: 'pp <'}, {28: ' !'}),
    K.fig(R(29, 36), MAGMA, {29: 'ff'}, k=-1),
    K.held(0, R(36, 47), {36: 'pp'}),
    {b: ('"pizz." p ' if b == 47 else '') + f'{K.note(b, 0)}:1 r:3' for b in R(47, 53)},
    {53: '"arco" p ' + K.held(0, [53])[53]},
    K.held(0, R(54, 68), {57: 'mf', 61: 'f', 63: 'p', 65: 'pp'}),
    K.fig(R(68, 75), MAGMA, {68: 'ff'}, k=-1),
    {75: 'fff F1:1.acc r:3', 76: 'pp > F1:4.trem !'},
)

PARTS = [
    ('Piccolo', instrument.Piccolo, K.part(picc)),
    ('Flute', instrument.Flute, K.part(fl)),
    ('Oboe', instrument.Oboe, K.part(ob)),
    ('Clarinet in Bb', instrument.Clarinet, K.part(cl)),
    ('Bassoon', instrument.Bassoon, K.part(bsn)),
    ('Contrabassoon', instrument.Contrabassoon, K.part(cbsn)),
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

CUES = [(0, 'arrival'), (8, 'star fixed'), (28, 'life'), (50, 'life off'), (52, 'life on'), (56, 'closer look: spatter cone'),
        (70, 'age 1: Reef sea'), (104, 'age 2: Boiling off'), (134, 'age 3: Today'), (152, 'end')]
