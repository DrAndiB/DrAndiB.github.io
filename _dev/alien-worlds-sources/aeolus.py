"""08 · Aeolus: drifting between the cloud layers of a ringed gas giant.

4/4 at 96 bpm, so one bar = 2.5 seconds. A Lydian (the raised D-sharp gives lift); no ground, nothing lands.
The floaters sing in low brass, slow and legato, like great animals.
  bars  1-3    0:00  arrival: wind, a harp sweep, the Lydian chord.
  bars  4-16   0:07  the day: air theme in strings (morning, 4-7), midday (8-10), golden descent (11-13), cut (14), rise (15-16).
  bars 17-24   0:40  life: the floaters' song in tuba, trombones and horns; microbes flicker up the updrafts in woodwinds.
  bar  25      1:00  life switched off.
  bars 26-27   1:02  life on again.
  bars 28-31   1:07  a closer look: the ring arc overhead, trumpets and high strings.
  bars 32-45   1:17  Hot youth: storm towers and lightning (32-41); nothing alive yet, the storm grumbling on (42-45).
  bars 46-50   1:52  Today: the air theme, settled.
  bars 51-64   2:05  White dwarf: cold, thin, a sky dark enough for stars (51-60); the floaters gone, one distant horn echo (61-64).
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 64, 96, '4/4', 'Floating'

CH = {
    'A#11': 'A1 A2 E3 C#4 D#4', 'Aadd9': 'A1 A2 E3 B3 C#4', 'B/A': 'A1 A2 F#3 B3 D#4', 'F#m7': 'F#1 F#2 C#3 A3 E4',
    'Esus': 'E2 E3 B3 A4 B4', 'D': 'D2 D3 A3 F#4 A4', 'E': 'E2 E3 B3 G#4 B4', 'DM7': 'D2 D3 A3 C#4 F#4',
    'C#m7': 'C#2 C#3 G#3 B3 E4', 'Bm7': 'B1 B2 F#3 A3 D4', 'E/G#': 'G#1 G#2 E3 B3 E4', 'A5': 'A1 A2 E3 A3 E4',
    'Ahot': 'A1 A2 E3 F3 C4', 'Bb/A': 'A1 A2 F3 B-3 D4', 'Ahot2': 'A1 A2 D#3 G3 C4', 'F/A': 'A1 A2 F3 C4 F4',
    'E7b9': 'E2 E3 G#3 D4 F4', 'Asus2': 'A1 A2 E3 B3 E4', 'FM7/A': 'A1 A2 F3 C4 E4', 'Em9': 'E2 E3 B3 F#4 G4',
    'CM7': 'C2 C3 G3 B3 E4',
}
H = dict(enumerate(
    ['A#11', 'A#11', 'B/A'] +
    ['Aadd9', 'B/A', 'F#m7', 'Esus', 'A#11', 'D', 'E', 'DM7', 'C#m7', 'Bm7', 'Esus', 'Aadd9', 'B/A'] +
    ['A#11', 'F#m7', 'D', 'E/G#', 'A#11', 'C#m7', 'DM7', 'Esus'] +
    ['A5', 'Aadd9', 'Esus'] +
    ['DM7', 'E', 'C#m7', 'E7b9'] +
    ['Ahot', 'Bb/A', 'Ahot', 'Bb/A', 'Ahot2', 'F/A', 'Ahot', 'Bb/A', 'E7b9', 'E7b9', 'Ahot', 'F/A', 'Ahot', 'E7b9'] +
    ['Aadd9', 'B/A', 'F#m7', 'Esus', 'A#11'] +
    ['Asus2', 'Asus2', 'FM7/A', 'FM7/A', 'Em9', 'Em9', 'CM7', 'CM7', 'Asus2', 'Asus2', 'FM7/A', 'Em9', 'Asus2', 'A5'], 1))
K = Kit(CH, H, 4, N)
R = range

AIR = ['E4:3 A4:1', 'B4:2 C#5:1 D#5:1', 'E5:3 C#5:1', 'B4:4']
AIR2 = ['A5:2 E5:1 C#5:1', 'F#5:3 E5:1', 'D#5:2 B4:2', 'E5:4']
SONG = ['A2:2 E3:2', 'F#3:3 E3:1', 'D3:2 C#3:2', 'B2:4', 'A2:2 C#3:2', 'G#2:3 B2:1', 'A2:4', 'E2:4']
UP = '{a}:0.25 {b}:0.25 {c}:0.25 {d}:0.25 r:3'
SWEEP = [(1, .25), (2, .25), (3, .25), (4, .25), (1, .25, 1), (2, .25, 1), (3, .25, 1), (4, .25, 1), (1, .25, 2), (2, .25, 2), (3, .25, 2), (4, .25, 2), (4, 1, 2)]
FLOW = [(1, .5), (2, .5), (3, .5), (4, .5), (3, .5, 1), (4, .5), (3, .5), (2, .5)]
STORM = [(1, .25, 0, '.acc'), (2, .25), (3, .25), (2, .25)] * 4


def updraft(bars, k=1, dyn=None):
    dyn = dyn or {}
    return {b: (dyn.get(b, '') + ' ' + UP.format(a=K.note(b, 1, k + 1), b=K.note(b, 2, k), c=K.note(b, 3, k), d=K.note(b, 4, k))).strip() for b in bars}


# ───────────── woodwinds ─────────────
fl = merge(
    {1: 'pp r:2 D#6:2', 2: 'E6:4', 3: 'D#6:4'},
    seq(8, ['E6:3 A6:1', 'F#6:4', 'G#6:2 B6:2'], {0: 'mf'}),
    updraft((18, 20, 22, 24), 2, {18: 'p'}),
    {28: 'mf C#6:4', 29: 'B5:4', 30: 'G#5:4', 31: 'D6:2 F6:2'},
    {33: 'f ' + oc(STORM_T := 'A5:0.25 B-5:0.25 C6:0.25 D6:0.25 F6:1 r:2', 0), 35: STORM_T, 39: STORM_T},
    {53: 'pp r:2 E6:1 r:1', 55: 'r:1 F#6:1 r:2', 57: 'r:3 G6:1', 59: 'pp B5:4~', 60: 'B5:4'},
)
ob = merge(
    seq(11, ['F#5:3 E5:1', 'E5:2 G#5:2', 'F#5:4'], {0: 'mp'}),
    seq(46, AIR, {0: 'mp'}, k=1),
)
cl = merge(
    K.held(3, R(4, 8), {4: 'p'}),
    updraft((17, 19, 21, 23), 1, {17: 'p'}),
    K.held(3, R(46, 51), {46: 'p'}),
    {61: 'pp E4:4', 62: 'F#4:4', 63: 'E4:4~', 64: 'E4:4'},
)
bsn = merge(
    K.held(1, R(4, 17), {4: 'pp', 8: 'mp', 11: 'p'}),
    K.held(1, R(32, 46), {32: 'f', 42: 'p'}),
)

# ───────────── brass ─────────────
hn12 = merge(
    K.stack((3, 4), R(8, 11), {8: 'mf'}),
    seq(17, SONG, {0: 'mp'}, k=1),
    {32: 'f A3.F4:1.acc r:3', 34: 'f A3.F4:1.acc r:3', 36: 'ff G3.C#4:1.acc r:3', 38: 'f A3.F4:1.acc r:3', 40: 'ff G#3.D4:4'},
    seq(46, AIR, {0: 'mf'}),
    {61: 'pp A3:2 E4:2', 62: 'F#4:3 E4:1', 63: 'D4:2 C#4:2', 64: 'ppp A3:4'},
)
hn34 = merge(
    K.stack((2, 3), R(8, 11), {8: 'mf'}),
    K.stack((2, 3), R(17, 25), {17: 'p'}),
    K.stack((2, 3), R(32, 42), {32: 'f'}),
    K.stack((2, 3), R(46, 51), {46: 'mp'}),
)
tpt = merge(
    {9: 'mf F#5:4', 10: 'G#5:2 B5:2'},
    {28: 'mf < F#5:2 A5:2', 29: 'G#5:3 B5:1', 30: 'f G#5:4', 31: '> F5:4 !'},
    {33: 'ff B-4.D5:1.acc r:3', 35: 'ff B-4.D5:1.acc r:3', 37: 'ff C5.F5:1.acc r:3', 39: 'ff B-4.D5:1.acc r:3', 41: 'ff G#4.D5:4'},
)
tbn = merge(
    seq(17, SONG, {0: 'mp'}),
    K.stack((1, 2), R(32, 42), {32: 'f'}),
    K.stack((1, 2), R(42, 46), {42: 'mp', 44: 'p'}),
)
tba = merge(
    seq(17, SONG, {0: 'mp'}, k=-1),
    K.held(0, R(32, 46), {32: 'f', 42: 'mp', 44: 'p'}),
)

# ───────────── percussion, harp ─────────────
timp = merge(
    {14: 'pp < E2:4.trem !'},
    {b: ('f ' if b == 32 else '') + 'A2:1.acc r:1 A2:2.trem' for b in R(32, 40)},
    {40: 'ff < E2:4.trem', 41: 'E2:4.trem !', 42: 'mp A2:4.trem', 43: 'p > A2:4.trem !', 45: 'pp E2:4.trem'},
)
glk = merge(
    {1: 'pp r:3 D#6:1', 9: 'p r:2 F#7:1 r:1'},
    {28: 'mf C#7:1 r:3', 30: 'G#6:1 r:1 E7:1 r:1'},
    {52: 'pp r:3 B6:1', 54: 'r:2 E7:1 r:1', 56: 'r:1 F#6:1 r:2', 58: 'r:3 E7:1', 60: 'r:2 B6:1 r:1'},
)
hp = merge(
    K.fig((1,), SWEEP, {1: 'pp'}),
    K.fig(R(4, 17), FLOW, {4: 'p', 8: 'mf', 11: 'p'}, k=1),
    K.fig(R(17, 25), FLOW, {17: 'p'}),
    {26: 'pp < ' + K.fig((26,), SWEEP)[26] + ' !'},
    K.fig(R(28, 32), FLOW, {28: 'mf'}, k=1),
    K.fig(R(46, 51), FLOW, {46: 'p'}, k=1),
    {51: 'pp E6:1 r:3', 53: 'C6:1 r:3', 55: 'B5:1 r:3', 57: 'G5:1 r:3'},
)

# ───────────── strings ─────────────
vn1 = merge(
    K.held(4, R(1, 4), {1: 'pp <'}, {3: ' !'}, k=1),
    seq(4, AIR, {0: 'p'}, k=1),
    seq(8, AIR2, {0: 'mf'}),
    seq(12, ['B5:2 G#5:2', 'F#5:4', 'E5:4', 'p < E5:2 A5:2', 'B5:4 !'], {}),
    K.held(4, R(17, 25), {17: 'p'}, k=1),
    {25: 'pp A5:4'},
    K.held(4, R(26, 28), {26: 'pp <'}, {27: ' !'}, k=1),
    K.held(4, R(28, 32), {28: 'f'}, k=2, art='.trem'),
    K.fig(R(32, 42), STORM, {32: 'f'}, k=2),
    K.held(4, R(42, 46), {42: 'p'}, k=1, art='.trem'),
    seq(46, AIR, {0: 'mp'}, k=1),
    K.held(4, R(51, 65), {51: 'ppp'}, k=2),
)
vn2 = merge(
    K.held(3, R(1, 4), {1: 'pp <'}, {3: ' !'}, k=1),
    K.held(3, R(4, 17), {4: 'p', 8: 'mf', 11: 'p', 14: 'pp', 15: 'p'}, k=1),
    K.held(3, R(17, 25), {17: 'p'}, k=1),
    K.held(3, R(26, 28), {26: 'pp <'}, {27: ' !'}, k=1),
    K.held(3, R(28, 32), {28: 'f'}, k=2, art='.trem'),
    K.fig(R(32, 42), STORM, {32: 'f'}, k=1),
    K.held(3, R(42, 46), {42: 'p'}, k=1, art='.trem'),
    K.held(3, R(46, 51), {46: 'p'}, k=1),
    K.held(3, R(51, 61), {51: 'ppp'}, k=2),
)
vla = merge(
    K.held(2, R(1, 17), {1: 'pp', 4: 'p', 8: 'mf', 11: 'p', 14: 'pp', 15: 'p'}),
    K.held(2, R(17, 25), {17: 'p'}),
    K.held(2, R(26, 32), {26: 'pp', 28: 'mf'}),
    K.fig(R(32, 42), STORM, {32: 'f'}, k=1),
    K.held(2, R(42, 51), {42: 'p', 46: 'p'}),
    K.held(2, R(51, 61), {51: 'ppp'}, k=1),
)
vc = merge(
    K.held(1, R(1, 17), {1: 'pp', 4: 'p', 8: 'mf', 11: 'p', 14: 'pp', 15: 'p'}),
    seq(17, SONG, {0: 'p'}),
    K.held(1, R(26, 32), {26: 'pp', 28: 'mf'}),
    K.fig(R(32, 42), STORM, {32: 'f'}),
    K.held(1, R(42, 51), {42: 'p', 46: 'p'}),
    K.held(1, R(51, 65), {51: 'pp', 61: 'ppp'}),
)
cb = merge(
    K.held(0, R(1, 25), {1: 'pp', 4: 'p', 8: 'mf', 11: 'p', 14: 'pp', 15: 'p', 17: 'p'}),
    K.held(0, R(26, 32), {26: 'pp', 28: 'mf'}),
    K.held(0, R(32, 51), {32: 'f', 42: 'p', 46: 'p'}, art=''),
    K.held(0, R(51, 65), {51: 'pp', 61: 'ppp'}),
)

PARTS = [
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

CUES = [(0, 'arrival'), (7.5, 'day'), (40, 'life'), (60, 'life off'), (62.5, 'life on'), (67.5, 'closer look: ring arc'),
        (77.5, 'age 1: Hot youth'), (112.5, 'age 2: Today'), (125, 'age 3: White dwarf'), (160, 'end')]
