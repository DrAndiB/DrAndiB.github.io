"""10 · Gemina: temperate world of two suns; the last world of the tour.

3/4 at 72 bpm, so one bar = 2.5 seconds; an unhurried pastoral. C major, the plainest light of the ten.
Two suns, two shadows: the theme is always followed one bar later by its own shadow, an octave down.
  bars  1-3    0:00  arrival: open C, strings and harp.
  bars  4-19   0:08  the day, starting in the afternoon: two suns set, two horn calls a bar apart (7-10); night (11-13);
                     cut (14); sunrise (15-16); midday (17-18); afternoon again (19).
  bars 20-27   0:48  life: wine-red turf everywhere; the theme in full strings.
  bar  28      1:08  life switched off.
  bar  29      1:10  life on again.
  bars 30-36   1:12  a closer look: twin suns. The theme in horns, its shadow in trombones and cellos.
  bars 37-51   1:30  Ice age: C minor, a glacier grinding (37-47); the plants in retreat, the theme far off in the oboe (48-51).
  bars 52-57   2:08  Today: the theme again in C.
  bars 58-71   2:23  Warm peak: up a step to D major, the theme and its shadow at full warmth (58-66); climbing, a broad ending (67-71).
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 71, 72, '3/4', 'Warm, unhurried'

CH = {
    'Cadd9': 'C2 C3 G3 D4 E4', 'Gsus': 'G1 G2 D3 C4 G4', 'C': 'C2 C3 G3 E4 G4', 'Am7': 'A1 A2 E3 G3 C4',
    'FM7': 'F1 F2 C3 E4 A4', 'Bb': 'B-1 B-2 F3 D4 F4', 'F': 'F1 F2 C3 A3 F4', 'Cm9': 'C2 C3 G3 D4 E-4',
    'AbM7': 'A-1 A-2 E-3 G3 C4', 'G': 'G1 G2 D3 B3 G4', 'C/E': 'E2 E3 G3 C4 E4', 'Em7': 'E2 E3 B3 D4 G4',
    'Cm': 'C2 C3 G3 E-4 G4', 'Fm': 'F1 F2 C3 A-3 F4', 'Eb': 'E-2 E-3 B-3 G4 B-4', 'Ab': 'A-1 A-2 E-3 C4 A-4',
    'G7': 'G1 G2 D3 F3 B3', 'D': 'D2 D3 A3 F#4 A4', 'D/F#': 'F#1 F#2 D3 A3 F#4', 'Bm7': 'B1 B2 F#3 A3 D4',
    'F#m7': 'F#1 F#2 C#3 A3 E4', 'Asus': 'A1 A2 E3 D4 A4', 'A': 'A1 A2 E3 C#4 A4', 'GM7': 'G1 G2 D3 F#4 B4',
    'Dadd9': 'D2 D3 A3 E4 F#4',
}
H = dict(enumerate(
    ['Cadd9', 'Cadd9', 'Gsus'] +
    ['C', 'Am7', 'FM7', 'Bb', 'F', 'Bb', 'Gsus', 'Cm9', 'AbM7', 'Cm9', 'Gsus', 'FM7', 'G', 'C', 'C/E', 'Gsus'] +
    ['C', 'C/E', 'Am7', 'Em7', 'F', 'C/E', 'G', 'Gsus'] +
    ['C', 'Gsus'] +
    ['C', 'C/E', 'Am7', 'Em7', 'F', 'C/E', 'G'] +
    ['Cm', 'Cm', 'AbM7', 'AbM7', 'Fm', 'Fm', 'Cm9', 'Cm9', 'Eb', 'Ab', 'G7', 'Cm', 'AbM7', 'Fm', 'G7'] +
    ['C', 'C/E', 'Am7', 'Em7', 'F', 'G'] +
    ['D', 'D/F#', 'Bm7', 'F#m7', 'G', 'D/F#', 'Em7', 'Asus', 'A', 'D', 'GM7', 'G', 'Dadd9', 'Dadd9'], 1))
K = Kit(CH, H, 3, N)
R = range

T = ['G4:2 C5:1', 'E5:2 D5:1', 'C5:1 D5:1 E5:1', 'G5:3', 'A5:2 G5:1', 'E5:2 C5:1', 'D5:3', 'D5:3']
TD = ['A4:2 D5:1', 'F#5:2 E5:1', 'D5:1 E5:1 F#5:1', 'A5:3', 'B5:2 A5:1', 'F#5:2 D5:1', 'E5:3', 'E5:3']
FLOW = [(1, .5), (2, .5), (3, .5), (4, .5), (3, .5), (2, .5)]
GRIND = [(1, 1, 0, '.trem'), (1, 1, 0, '.trem'), (2, 1, 0, '.trem')]
CALL1, CALL2 = 'G4:1 C5:2', 'D4:1 G4:2'

# ───────────── woodwinds ─────────────
fl = merge(
    {11: 'pp G5:3', 12: 'C6:2 B-5:1', 13: 'G5:3'},
    seq(17, ['E6:2 D6:1', 'C6:3', 'D6:3'], {0: 'mf'}),
    seq(24, T[4:8], {0: 'mf'}, k=1),
    seq(54, T[2:6], {0: 'mf'}, k=1),
    seq(62, TD[4:8], {0: 'f'}, k=1),
    {67: 'f A5:2 D6:1', 68: 'F#6:2 E6:1', 69: 'D6:1 E6:1 F#6:1', 70: 'A6:3', 71: '> A6:3 !'},
)
ob = merge(
    seq(4, ['E5:3', 'C5:2 E5:1', 'A5:3'], {0: 'p'}),
    {48: 'pp ' + oc('G4:2 C5:1', 0).replace('C5', 'C5'), 49: 'E-5:2 D5:1', 50: 'C5:3', 51: 'B4:3'},
    seq(52, T[:6], {0: 'mp'}),
)
cl = merge(
    K.held(3, R(11, 14), {11: 'pp'}),
    K.fig(R(20, 28), [(2, .5, 1), (3, .5), (4, .5), (3, .5), (2, .5, 1), (3, .5)], {20: 'p'}),
    K.held(3, R(37, 48), {37: 'pp'}),
    K.fig(R(58, 72), [(2, .5, 1), (3, .5), (4, .5), (3, .5), (2, .5, 1), (3, .5)], {58: 'mp', 67: 'mf', 71: '>'}, {71: ' !'}),
)
bsn = merge(
    K.held(1, R(4, 20), {4: 'p', 11: 'pp', 15: 'p'}, k=1),
    K.held(1, R(37, 52), {37: 'p', 48: 'pp'}),
    K.held(1, R(58, 72), {58: 'mf'}, k=1),
)
cbsn = merge(K.held(0, R(37, 52), {37: 'p', 48: 'pp'}))

# ───────────── brass ─────────────
hn12 = merge(
    {7: 'mf ' + CALL1, 9: 'mp ' + CALL1},
    K.stack((3, 4), R(17, 19), {17: 'mp'}),
    seq(30, T[:7], {0: 'f'}, k=-1),
    K.stack((2, 3), R(37, 48), {37: 'pp'}),
    seq(58, TD[:8], {0: 'f'}, k=-1),
    {66: 'ff A4:3', 67: 'F#4.A4:3', 68: 'F#4.B4:3', 69: 'G4.B4:3', 70: 'F#4.A4:3', 71: '> F#4.A4:3 !'},
)
hn34 = merge(
    {8: 'p ' + CALL2, 10: 'pp ' + CALL2},
    K.stack((2, 3), R(20, 28), {20: 'p'}),
    K.stack((2, 3), R(52, 58), {52: 'mp'}),
    K.stack((2, 3), R(58, 72), {58: 'mf', 67: 'f', 71: '>'}, {71: ' !'}),
)
tpt = merge(
    seq(31, T[:6], {0: 'mf'}),
    {64: 'f E5:3', 65: 'D5:3', 66: 'ff C#5:3', 67: 'D5:2 F#5:1', 68: 'B5:3', 69: 'A5:2 B5:1', 70: 'A5:3', 71: '> A5:3 !'},
)
tbn = merge(
    seq(31, T[:6], {0: 'mf'}, k=-2),
    K.stack((1, 2), R(41, 48), {41: 'pp'}),
    seq(59, TD[:7], {0: 'mf'}, k=-2),
    K.stack((1, 2), R(66, 72), {66: 'f', 71: '>'}, {71: ' !'}),
)
tba = merge(
    K.held(0, R(30, 37), {30: 'mf'}),
    K.held(0, R(41, 48), {41: 'pp'}),
    K.held(0, R(62, 72), {62: 'mf', 66: 'f', 71: '>'}, {71: ' !'}),
)

# ───────────── percussion, harp ─────────────
timp = merge(
    {3: 'pp < G2:3.trem !', 14: 'pp < G2:3.trem !', 29: 'p < G2:3.trem !'},
    {30: 'mf C3:1 r:2', 34: 'F2:1 r:2', 36: 'f < G2:3.trem !'},
    {37: 'pp C3:3.trem', 39: 'A-2:3.trem', 41: 'F2:3.trem', 43: 'C3:3.trem', 47: 'p < G2:3.trem !'},
    {58: 'f D3:1 r:2', 62: 'G2:1 r:2', 65: 'mf < A2:3.trem', 66: 'f A2:3.trem !', 67: 'D3:1 r:2', 70: 'p < D3:3.trem', 71: 'f D3:1 ! r:2'},
)
glk = {11: 'pp r:2 G6:1', 12: 'r:1 E-7:1 r:1', 13: 'r:2 C7:1', 70: 'mp r:2 A6:1', 71: 'D7:1 r:2'}
hp = merge(
    K.fig(R(1, 4), FLOW, {1: 'p'}),
    K.fig(R(4, 11), FLOW, {4: 'p'}, k=1),
    {11: 'pp C3.G3:3', 12: 'A-2.E-3:3', 13: 'C3.G3:3'},
    K.fig(R(15, 28), FLOW, {15: 'p', 17: 'mf', 20: 'mp'}, k=1),
    {29: 'pp < ' + ' '.join(f'{n}:0.25' for n in ['G2', 'D3', 'G3', 'C4', 'D4', 'G4', 'C5', 'D5', 'G5', 'C6', 'D6', 'G6']) + ' !'},
    K.fig(R(30, 37), FLOW, {30: 'mf'}, k=1),
    K.fig(R(52, 72), FLOW, {52: 'mp', 58: 'mf', 67: 'f'}, k=1),
)

# ───────────── strings ─────────────
vn1 = merge(
    K.held(4, R(1, 4), {1: 'pp'}, k=1),
    seq(4, ['G5:2 E5:1', 'E5:2 C5:1', 'C6:3'], {0: 'p'}),
    K.held(4, R(7, 11), {7: 'p'}, k=1),
    K.held(4, R(11, 14), {11: 'ppp'}, k=1),
    {14: 'ppp G5:3', 15: 'p < A5:2 C6:1', 16: 'D6:2 B5:1 !'},
    {17: 'mf E6:2 D6:1', 18: 'C6:3', 19: 'D6:3'},
    seq(20, T, {0: 'mf', 4: 'f'}, k=1),
    {28: 'ppp G6:3', 29: 'pp < G5:3 !'},
    K.held(4, R(30, 37), {30: 'mf'}, k=1),
    K.held(4, R(37, 48), {37: 'pp'}, k=1, art='.trem'),
    K.held(4, R(48, 52), {48: 'ppp'}, k=1),
    seq(52, T[:6], {0: 'mf'}, k=1),
    seq(58, TD, {0: 'f'}, k=1),
    seq(66, ['ff C#6:3', 'D6:2 F#6:1', 'B6:3', 'A6:2 B6:1', 'A6:3', '> A6:3 !'], {}),
)
vn2 = merge(
    K.held(3, R(1, 4), {1: 'pp'}, k=1),
    K.held(3, R(4, 20), {4: 'p', 11: 'ppp', 14: 'pp', 15: 'p', 17: 'mf'}, k=1),
    seq(21, T[:7], {0: 'mf', 4: 'f'}),
    {29: 'pp < ' + K.held(3, [29], k=1)[29] + ' !'},
    K.held(3, R(30, 37), {30: 'mf'}, k=1),
    K.held(3, R(37, 52), {37: 'pp', 48: 'ppp'}, k=1, art='.trem'),
    K.held(3, R(52, 58), {52: 'mp'}, k=1),
    seq(59, TD[:7], {0: 'f'}),
    K.held(3, R(66, 72), {66: 'ff', 71: '>'}, {71: ' !'}, k=1),
)
vla = merge(
    K.held(2, R(1, 28), {1: 'pp', 4: 'p', 11: 'ppp', 14: 'pp', 15: 'p', 17: 'mf', 20: 'mp'}),
    {29: 'pp < ' + K.held(2, [29])[29] + ' !'},
    K.held(2, R(30, 37), {30: 'mf'}),
    K.fig(R(37, 48), GRIND, {37: 'pp'}, k=1),
    K.held(2, R(48, 58), {48: 'ppp', 52: 'mp'}),
    K.held(2, R(58, 72), {58: 'mf', 66: 'f', 71: '>'}, {71: ' !'}),
)
vc = merge(
    K.held(1, R(1, 21), {1: 'pp', 4: 'p', 11: 'ppp', 14: 'pp', 15: 'p', 17: 'mf'}),
    seq(21, T[:7], {0: 'mp', 4: 'mf'}, k=-1),
    {29: 'pp < ' + K.held(1, [29])[29] + ' !'},
    seq(31, T[:6], {0: 'mf'}, k=-1),
    K.fig(R(37, 48), GRIND, {37: 'pp'}),
    K.held(1, R(48, 59), {48: 'ppp', 52: 'mp', 58: 'mf'}),
    seq(59, TD[:7], {0: 'mf'}, k=-2),
    K.held(1, R(66, 72), {66: 'f', 71: '>'}, {71: ' !'}),
)
del vc[37]
vc.update(K.fig((37,), GRIND, {37: 'pp'}))
cb = merge(
    K.held(0, R(1, 28), {1: 'pp', 4: 'p', 11: 'ppp', 14: 'pp', 15: 'p', 17: 'mf', 20: 'mp'}),
    {29: 'pp < G1:3 !'},
    K.held(0, R(30, 72), {30: 'mf', 37: 'pp', 48: 'ppp', 52: 'mp', 58: 'mf', 66: 'f', 71: '>'}, {71: ' !'}),
)

PARTS = [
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

CUES = [(0, 'arrival'), (7.5, 'day'), (47.5, 'life'), (67.5, 'life off'), (70, 'life on'), (72.5, 'closer look: twin suns'),
        (90, 'age 1: Ice age'), (127.5, 'age 2: Today'), (142.5, 'age 3: Warm peak'), (177.5, 'end')]
