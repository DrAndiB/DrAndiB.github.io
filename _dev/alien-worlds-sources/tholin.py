"""06 · Tholin: hazy moon with methane seas.

3/2 at 90 bpm (quarter), so one bar = 4 seconds; broad, without pulse.
C-sharp minor; the strings play muted (con sord.) through the smog, and take the mutes off
only when the haze thins in the red-giant age, where the music opens into D-flat (C-sharp) major.
  bars  1-2    0:00  arrival: muted strings, a haze chord.
  bars  3-10   0:08  the day: sun a brighter patch only. Theme low in the clarinet (3-6); evening (7-8), cut (9), next rise (10).
                     Big, slow raindrops in harp and pizzicato basses.
  bars 11-16   0:40  life: methane cells, iridescent films. Augmented chords, celesta and harp shimmer.
  bar  17      1:04  life off, then on.
  bars 18-22   1:08  a closer look: drowned valleys. The theme in horns over a still sea.
  bars 23-31   1:28  Dry epoch: the shoreline falls in steps, a pause at each (23-28); dormant crust (29-31).
  bars 32-35   2:04  Today: the sea back, the theme in violas, rain again.
  bars 36-45   2:20  Red giant: mutes off, D-flat major, warm and full (36-40); perhaps life begins again (41-45).
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 45, 90, '3/2', 'Hazy, very still'

CH = {
    'C#m9': 'C#2 C#3 G#3 D#4 E4', 'AM7': 'A1 A2 E3 G#3 C#4', 'E/G#': 'G#1 G#2 E3 B3 E4', 'F#m9': 'F#1 F#2 C#3 G#3 A3',
    'C#m': 'C#2 C#3 G#3 E4 G#4', 'G#sus': 'G#1 G#2 D#3 C#4 G#4', 'G#7': 'G#1 G#2 D#3 B#3 F#4', 'Aaug': 'A1 A2 F3 C#4 F4',
    'Caug': 'C2 C3 E3 G#3 C4', 'E7#11': 'E2 E3 G#3 D4 A#4', 'EM9': 'E2 E3 B3 D#4 F#4', 'C#m/B': 'B1 B2 G#3 C#4 E4',
    'F#m': 'F#1 F#2 C#3 A3 F#4', 'DM7#11': 'D2 D3 A3 C#4 G#4',
    'Db': 'D-2 D-3 A-3 F4 A-4', 'Gb/Db': 'D-2 D-3 B-3 G-4 B-4', 'Bbm9': 'B-1 B-2 F3 C4 D-4', 'GbM7': 'G-1 G-2 D-3 F4 B-4',
    'Ab': 'A-1 A-2 E-3 C4 A-4', 'Dbadd9': 'D-2 D-3 A-3 E-4 F4', 'Gb#11': 'G-1 G-2 D-3 F4 C5',
}
H = dict(enumerate(['C#m9', 'C#m9', 'AM7', 'E/G#', 'F#m9', 'EM9', 'C#m/B', 'AM7', 'G#sus', 'C#m9',
                    'Caug', 'E7#11', 'Aaug', 'DM7#11', 'Caug', 'G#7', 'C#m9',
                    'AM7', 'E/G#', 'F#m9', 'EM9', 'G#sus',
                    'C#m', 'C#m/B', 'AM7', 'F#m', 'DM7#11', 'G#sus', 'C#m9', 'C#m9', 'G#7',
                    'C#m9', 'AM7', 'E/G#', 'G#sus',
                    'Db', 'Gb/Db', 'Bbm9', 'GbM7', 'Ab', 'Db', 'Gb#11', 'Bbm9', 'Dbadd9', 'Dbadd9'], 1))
K = Kit(CH, H, 6, N)
R = range
CS, SS = '"con_sord." ', '"senza_sord." '

THEME = ['C#4:2 E4:2 G#4:2', 'B4:3 G#4:1 E4:2', 'F#4:4 A4:2', 'G#4:3 F#4:1 D#4:2', 'D#4:3 C#4:3']
DROP = {3: 'r:3.5 C#3:0.5 r:2', 5: 'r:1 F#2:0.5 r:4.5', 7: 'r:4 B1:0.5 r:1.5', 8: 'r:2.5 E2:0.5 r:3', 10: 'r:5 C#3:0.5 r:0.5',
        33: 'r:2 A2:0.5 r:3.5', 34: 'r:4.5 G#2:0.5 r:1', 35: 'r:1.5 C#3:0.5 r:4'}
STEPS = ['G#4:1.st E4:1.st C#4:1.st r:3', 'E4:1.st C#4:1.st B3:1.st r:3', 'C#4:1.st A3:1.st G#3:1.st r:3',
         'A3:1.st F#3:1.st E3:1.st r:3', 'F#3:1.st D3:1.st C#3:1.st r:3', 'D#3:1.st C#3:1.st G#2:1.st r:3']
SHIMMER = [(2, .5, 2), (3, .5, 2), (4, .5, 2), (3, .5, 2), (2, .5, 2), (4, .5, 1), (2, .5, 2), (3, .5, 2), (4, .5, 2), (3, .5, 2), (2, .5, 2), (4, .5, 1)]

# ───────────── woodwinds ─────────────
fl = merge(
    K.held(4, R(11, 17), {11: 'pp'}, k=1),
    {41: 'p D-5:1 E-5:1 F5:1 A-5:1 C6:2', 42: 'B-5:3 C6:1 F5:2', 43: 'F5:6', 44: 'pp < D-5:1 E-5:1 F5:1 A-5:1 E-6:2', 45: 'F6:6 !'},
)
cl = merge(
    {2: 'pp r:4 G#3:2'},
    {3: 'p C#4:2 E4:2 G#4:2', 4: 'F#4:3 E4:1 D#4:2', 5: 'E4:4 C#4:2', 6: 'D#4:6', 7: 'C#4:3 B3:3', 8: 'C#4:6', 9: 'pp D#4:6'},
    {23 + i: ('mf ' if i == 0 else '') + t for i, t in enumerate(STEPS[:4])},
    K.stack((3, 4), R(36, 41), {36: 'mf'}),
)
bcl = merge(
    {1: 'pp C#3:6~', 2: 'C#3:6'},
    K.held(1, R(3, 11), {3: 'pp'}),
    {29: 'mp C#3:4 r:2', 30: 'G#2:4 r:2', 31: 'B#2:4 r:2'},
    K.held(1, R(32, 36), {32: 'p'}),
)
bsn = merge(
    K.held(1, R(18, 23), {18: 'pp'}, k=1),
    {23 + i: ('mf ' if i == 0 else '') + oc(t, -1) for i, t in enumerate(STEPS[:4])},
    {27: STEPS[4], 28: STEPS[5]},
    K.held(1, R(36, 41), {36: 'mf'}, k=1),
)
cbsn = merge(
    K.held(0, R(1, 11), {1: 'pp'}),
    K.held(0, R(18, 23), {18: 'pp'}),
    K.held(0, R(36, 41), {36: 'mf', 39: 'f'}),
)

# ───────────── brass ─────────────
hn12 = merge(
    seq(18, THEME, {0: 'mp'}),
    {36: 'f D-4:2 F4:2 A-4:2', 37: 'B-4:3 A-4:1 G-4:2', 38: 'F4:4 D-4:2', 39: 'F4:3 B-4:1 D-5:2', 40: '> C5:3 A-4:3 !'},
)
hn34 = merge(
    K.stack((2, 3), R(11, 17), {11: 'pp'}),
    K.stack((2, 3), R(18, 23), {18: 'pp'}),
    K.stack((2, 3), R(36, 41), {36: 'f'}),
    K.stack((2, 3), R(41, 46), {41: 'pp'}),
)
tpt = {38: 'mf < F5:4 A-5:2', 39: 'f B-5:6 !', 40: '> C6:3 A-5:3 !'}
tbn = merge(K.stack((1, 2), R(18, 23), {18: 'pp'}), K.stack((1, 2), R(36, 41), {36: 'mf', 39: 'f'}))
tba = merge(K.held(0, R(36, 41), {36: 'mf', 39: 'f'}))

# ───────────── percussion, keys, harp ─────────────
timp = {9: 'pp < G#2:6.trem !', 22: 'pp G#2:6.trem', 35: 'pp < G#2:6.trem !',
        36: 'mf D-3:1.acc r:5', 39: 'f < G-2:6.trem', 40: 'A-2:6.trem !', 45: 'ppp D-3:6.trem'}
glk = {13: 'p r:1 F6:0.5 r:4.5', 15: 'r:3 G#6:0.5 r:2.5', 26: 'pp r:4 A6:0.5 r:1.5', 30: 'r:2 G#6:0.5 r:3.5',
       42: 'pp r:5 C7:1', 44: 'r:4 F6:1 A-6:1'}
cel = merge(
    K.fig(R(11, 17), SHIMMER, {11: 'p'}),
    {17: 'pp r:4 G#5:1 D#6:1'},
    K.fig(R(41, 46), SHIMMER, {41: 'pp'}),
)
hp = merge(
    {b: ('mp ' if b == 3 else '') + t for b, t in DROP.items()},
    K.fig(R(11, 17), [(1, 1), (2, 1), (3, 1), (4, 1), (3, 1), (2, 1)], {11: 'p'}),
    K.fig(R(18, 23), [(1, 2), (2, 1), (3, 1), (4, 2)], {18: 'p'}),
    K.fig(R(36, 41), [(0, 1, 1), (1, 1, 1), (2, 1, 1), (3, 1, 1), (4, 1, 1), (4, 1, 2)], {36: 'mf'}),
)

# ───────────── strings ─────────────
vn1 = merge(
    K.held(4, R(1, 11), {1: CS + 'ppp', 3: 'pp', 9: 'ppp'}, k=1),
    K.held(4, R(11, 17), {11: 'pp'}, k=2, art='.trem'),
    {17: 'ppp ' + K.held(4, [17], k=1)[17]},
    K.held(4, R(18, 23), {18: 'pp'}, k=1),
    {23: 'pp G#6:6~', 24: 'G#6:6~', 25: 'G#6:6~', 26: 'G#6:6~', 27: 'G#6:6~', 28: 'G#6:6', 29: 'r:6', 30: 'r:6', 31: 'r:6'},
    K.held(4, R(32, 36), {32: 'p'}, k=1),
    {36: SS + 'f D-5:2 F5:2 A-5:2', 37: 'B-5:3 A-5:1 G-5:2', 38: 'F5:4 D-5:2', 39: 'ff F5:3 B-5:1 D-6:2', 40: '> C6:3 A-5:3 !'},
    K.held(4, R(41, 46), {41: 'p', 44: 'pp'}, k=1),
)
for b in (29, 30, 31):
    del vn1[b]
vn2 = merge(
    K.held(3, R(1, 11), {1: CS + 'ppp', 3: 'pp', 9: 'ppp'}, k=1),
    K.held(3, R(11, 17), {11: 'pp'}, k=2, art='.trem'),
    K.held(3, R(18, 23), {18: 'pp'}, k=1),
    K.held(3, R(23, 29), {23: 'p'}, k=1),
    K.held(3, R(32, 36), {32: 'p'}, k=1),
    {36: SS + 'f ' + K.held(4, [36])[36]},
    K.held(4, R(37, 41), {39: 'ff', 40: '>'}, {40: ' !'}),
    K.held(3, R(41, 46), {41: 'p', 44: 'pp'}, k=1),
)
vla = merge(
    K.held(2, R(1, 11), {1: CS + 'ppp', 3: 'pp', 9: 'ppp'}),
    K.held(3, R(11, 17), {11: 'pp'}, art='.trem'),
    K.held(2, R(18, 23), {18: 'pp'}),
    K.held(2, R(23, 29), {23: 'p'}),
    {32: 'mf G#3:2 C#4:2 E4:2', 33: 'C#4:2 E4:2 G#4:2', 34: 'B4:3 G#4:1 E4:2', 35: 'D#4:3 C#4:3'},
    {36: SS + 'f ' + K.held(2, [36])[36]},
    K.held(2, R(37, 46), {39: 'ff', 40: '>', 41: 'p', 44: 'pp'}, {40: ' !'}),
)
vc = merge(
    K.held(1, R(1, 11), {1: CS + 'ppp', 3: 'pp', 9: 'ppp'}),
    K.held(1, R(11, 18), {11: 'pp', 17: 'ppp'}),
    K.held(1, R(18, 23), {18: 'pp'}),
    K.held(1, R(29, 32), {29: 'p'}),
    K.held(1, R(32, 36), {32: 'p'}),
    {36: SS + 'f ' + K.held(1, [36])[36]},
    K.held(1, R(37, 46), {39: 'ff', 40: '>', 41: 'p', 44: 'pp'}, {40: ' !'}),
)
cb = merge(
    {1: CS + 'ppp C#2:6~', 2: 'C#2:6'},
    {b: ('"pizz." mp ' if b == 3 else '') + t.replace('C#3', 'C#2').replace('A2', 'A1').replace('G#2', 'G#1') for b, t in DROP.items() if b < 11},
    {11: '"arco" pp ' + K.held(0, [11])[11]},
    K.held(0, R(12, 23), {}),
    K.held(0, R(29, 32), {29: 'p'}),
    {33: '"pizz." p ' + DROP[33].replace('A2', 'A1'), 34: DROP[34].replace('G#2', 'G#1'), 35: DROP[35].replace('C#3', 'C#2')},
    {36: '"arco" ' + SS + 'f ' + K.held(0, [36])[36]},
    K.held(0, R(37, 46), {39: 'ff', 40: '>', 41: 'p', 44: 'pp'}, {40: ' !'}),
)

PARTS = [
    ('Flute', instrument.Flute, K.part(fl)),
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
    ('Glockenspiel', instrument.Glockenspiel, K.part(glk)),
    ('Celesta', instrument.Celesta, K.part(cel)),
    ('Harp', instrument.Harp, K.part(hp)),
    ('Violins 1', instrument.Violin, K.part(vn1)),
    ('Violins 2', instrument.Violin, K.part(vn2)),
    ('Violas', instrument.Viola, K.part(vla)),
    ('Violoncellos', instrument.Violoncello, K.part(vc)),
    ('Contrabasses', instrument.Contrabass, K.part(cb)),
]

CUES = [(0, 'arrival'), (8, 'day'), (40, 'life'), (64, 'life off'), (66, 'life on'), (68, 'closer look: drowned valleys'),
        (88, 'age 1: Dry epoch'), (124, 'age 2: Today'), (140, 'age 3: Red giant'), (180, 'end')]
