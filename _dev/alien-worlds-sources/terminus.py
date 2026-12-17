"""04 · Terminus: tidally locked planet of a red dwarf; the star never moves.

6/4 at 90 bpm, so one bar = 4 seconds. B minor over a B pedal. A quarter-note ostinato runs
nearly throughout and never changes speed, like a star that never moves (it stops only for "life off" and the flare years' aftermath).
  bars  1-2    0:00  arrival: low B, the ostinato starting.
  bars  3-8    0:08  "star fixed": a solo horn over the pulse.
  bars  9-13   0:32  life: the fronds all face one point, so every voice plays one line in octaves.
  bar  14      0:52  life switched off: the pulse stops; only the pedal.
  bar  15      0:56  life on again.
  bars 16-20   1:00  a closer look: the ice front. Brass chorale, a wall of sound; C major (the flat second) for blue ice.
  bars 21-29   1:20  Flare years: bursts every bar over B Phrygian (21-26); then sterile stillness, no pulse (27-29).
  bars 30-33   1:56  Today: the pulse and the horn return, settled.
  bars 34-43   2:12  Long thaw: D major, woodwind lines braid like meltwater (34-40); thriving, ends in B major (41-43).
"""
from music21 import instrument
from kit import Kit, merge, seq, oc

N, BPM, TS, TEMPO_TEXT = 43, 90, '6/4', 'Steady, unmoving'

CH = {
    'B5': 'B1 B2 F#3 B3 F#4', 'Bm9': 'B1 B2 F#3 D4 C#5', 'GM7/B': 'B1 B2 G3 D4 F#4', 'Bm': 'B1 B2 F#3 D4 F#4',
    'Em/B': 'B1 B2 G3 E4 G4', 'A/B': 'B1 B2 A3 C#4 E4', 'G': 'G1 G2 D3 B3 G4', 'D/F#': 'F#1 F#2 D3 A3 F#4',
    'Em': 'E2 E3 B3 E4 G4', 'F#sus': 'F#1 F#2 C#3 B3 F#4', 'C': 'C2 C3 G3 E4 G4', 'F#': 'F#1 F#2 C#3 A#3 F#4',
    'Bphr': 'B1 B2 F#3 C4 D4', 'C/B': 'B1 B2 G3 C4 E4', 'D': 'D2 D3 A3 F#4 A4', 'GM7': 'G1 G2 D3 F#4 B4',
    'Bm7': 'B1 B2 F#3 A3 D4', 'A': 'A1 A2 E3 C#4 A4', 'Asus': 'A1 A2 E3 D4 A4', 'Gadd9': 'G1 G2 D3 A3 B3',
    'Badd9': 'B1 B2 F#3 D#4 C#5', 'Em9': 'E2 E3 B3 F#4 G4',
}
H = dict(enumerate(['B5', 'B5', 'Bm9', 'GM7/B', 'Bm', 'Em/B', 'Bm9', 'A/B',
                    'Bm', 'G', 'D/F#', 'Em', 'F#sus', 'B5', 'Bm9',
                    'G', 'C', 'Em', 'C', 'F#',
                    'Bphr', 'C/B', 'Bphr', 'C/B', 'Bphr', 'F#', 'B5', 'C/B', 'B5',
                    'Bm9', 'GM7/B', 'Bm', 'A/B',
                    'D', 'GM7', 'Bm7', 'Em9', 'D', 'GM7', 'Asus', 'Gadd9', 'Badd9', 'Badd9'], 1))
K = Kit(CH, H, 6, N)
R = range
PULSE = [(2, 1), (3, 1), (4, 1), (3, 1), (2, 1), (3, 1)]
PULSE_BARS = [b for b in R(1, N + 1) if b not in (14, 27, 28, 29)]
HORN = ['F#4:4 B4:2', 'A4:6', 'F#4:3 E4:1.5 D4:1.5', 'E4:6', 'C#5:4 B4:2', 'A4:6']
UNI = ['B2:2 C#3:2 D3:2', 'D3:3 B2:3', 'F#3:4 E3:2', 'G3:3 F#3:1.5 E3:1.5', 'F#3:6']
BURST = 'sfz B4:0.25 C5:0.25 D5:0.25 F5:0.25 F#5:0.25 G#5:0.25 A5:0.25 C6:0.25 r:4'
BRAID_A = ['F#5:0.5 A5:0.5 E5:0.5 A5:0.5 D5:0.5 A5:0.5 F#5:0.5 A5:0.5 E5:0.5 A5:0.5 D5:1']


def burst_bars(bars, k=0):
    return {b: oc(BURST, k) for b in bars}


# ───────────── woodwinds ─────────────
fl = merge(
    burst_bars((21, 23, 25), 1),
    {34: 'p F#5:0.5 A5:0.5 E5:0.5 A5:0.5 D5:0.5 A5:0.5 F#5:0.5 A5:0.5 E5:0.5 A5:0.5 D5:1',
     35: 'F#5:0.5 B5:0.5 D5:0.5 B5:0.5 F#5:0.5 B5:0.5 A5:0.5 B5:0.5 F#5:0.5 D5:0.5 B4:1',
     36: 'D5:0.5 F#5:0.5 A5:0.5 F#5:0.5 D5:0.5 F#5:0.5 A5:2 r:1',
     37: 'mp G5:0.5 B5:0.5 F#5:0.5 B5:0.5 E5:0.5 B5:0.5 G5:0.5 B5:0.5 F#5:0.5 E5:0.5 B4:1',
     38: 'F#5:0.5 A5:0.5 E5:0.5 A5:0.5 D5:0.5 A5:0.5 F#5:0.5 A5:0.5 E5:0.5 A5:0.5 D5:1',
     39: 'mf F#5:0.5 B5:0.5 D6:0.5 B5:0.5 F#5:0.5 B5:0.5 A5:2 G5:1', 40: 'A5:3 D6:3',
     41: 'f B5:3 A5:1.5 F#5:1.5', 42: 'F#5:6', 43: '> F#5:6 !'},
)
ob = merge(
    burst_bars((22, 24), 0),
    {35: 'p r:1 D5:1 F#5:1 E5:2 D5:1', 36: 'C#5:3 D5:1.5 F#5:1.5', 37: 'E5:3 D5:1.5 B4:1.5', 38: 'A4:2 D5:2 F#5:2',
     39: 'mf G5:3 F#5:1.5 D5:1.5', 40: 'E5:6', 41: 'f D5:4 C#5:2', 42: 'D#5:6', 43: '> D#5:6 !'},
)
cl = merge(
    seq(9, UNI, {0: 'p'}, k=1),
    {21: 'sf C5.D5:6.trem', 23: 'sf C5.D5:6.trem', 25: 'sf C5.D5:6.trem'},
    {36: 'p A4:0.5 D5:0.5 F#5:0.5 D5:0.5 A4:0.5 D5:0.5 F#5:0.5 D5:0.5 A4:0.5 D5:0.5 F#4:1',
     37: 'B4:0.5 E5:0.5 G5:0.5 E5:0.5 B4:0.5 E5:0.5 G5:0.5 E5:0.5 B4:0.5 E5:0.5 G4:1',
     38: 'mp A4:0.5 D5:0.5 F#5:0.5 D5:0.5 A4:0.5 D5:0.5 F#5:0.5 D5:0.5 A4:0.5 D5:0.5 F#4:1',
     39: 'B4:0.5 D5:0.5 F#5:0.5 D5:0.5 B4:0.5 D5:0.5 F#5:0.5 D5:0.5 B4:0.5 D5:0.5 G4:1',
     40: 'A4:3 D5:3', 41: 'mf B4:6', 42: 'B4:6', 43: '> B4:6 !'},
)
bcl = merge(
    K.held(1, R(1, 9), {1: 'pp'}),
    seq(9, UNI, {0: 'p'}),
    K.held(1, R(30, 34), {30: 'pp'}),
)
bsn = merge(
    seq(9, UNI, {0: 'p'}),
    K.held(1, R(16, 21), {16: 'f', 20: '>'}, {20: ' !'}),
    K.held(1, R(34, 44), {34: 'p', 39: 'mf'}),
)
cbsn = merge(
    K.held(0, R(1, 9), {1: 'pp'}),
    seq(9, UNI, {0: 'p'}, k=-1),
    K.held(0, R(16, 27), {16: 'f', 21: 'ff', 26: '>'}, {26: ' !'}),
    K.held(0, R(27, 30), {27: 'pp'}),
)

# ───────────── brass ─────────────
hn12 = merge(
    seq(3, HORN, {0: 'mp'}),
    seq(9, UNI, {0: 'p'}, k=1),
    K.stack((3, 4), R(16, 21), {16: 'f', 17: 'ff', 20: '>'}, {20: ' !'}),
    {21: 'sfz B4.C5:1.acc r:5', 22: 'r:3 sfz C5.E5:1.acc r:2', 23: 'sfz B4.C5:1.acc r:5', 24: 'r:3 sfz C5.E5:1.acc r:2',
     25: 'sfz B4.C5:1.acc r:5', 26: 'f < F#4.A#4:6 !'},
    seq(30, HORN[:4], {0: 'mp'}),
    K.stack((2, 3), R(38, 44), {38: 'p', 41: 'mf'}),
)
hn34 = merge(
    K.stack((2, 3), R(16, 21), {16: 'f', 17: 'ff', 20: '>'}, {20: ' !'}),
    K.stack((2, 3), R(34, 38), {34: 'pp'}),
    K.stack((2, 3), R(41, 44), {41: 'mf'}),
)
tpt = merge(
    {17: 'ff G5:4 E5:2', 18: 'B5:6', 19: 'C6:3 G5:3', 20: '> A#5:6 !'},
    {21: 'sfz C5.F#5:1.acc r:5', 23: 'sfz C5.F#5:1.acc r:5', 25: 'sfz C5.F#5:1.acc r:5'},
    {42: 'mf < D#5:6', 43: 'F#5:6 !'},
)
tbn = merge(
    K.stack((1, 2), R(16, 21), {16: 'f', 17: 'ff', 20: '>'}, {20: ' !'}),
    {22: 'sfz B2.C3:6.trem', 24: 'sfz B2.C3:6.trem', 26: 'f < F#2.C#3:6 !'},
    K.stack((1, 2), R(41, 44), {41: 'mp'}),
)
tba = merge(
    K.held(0, R(16, 27), {16: 'f', 17: 'ff', 20: '>', 21: 'f'}, {20: ' !'}, k=1),
    K.held(0, R(41, 44), {41: 'mp'}, k=1),
)

# ───────────── timpani, harp ─────────────
timp = merge(
    {1: 'ppp < F#2:6.trem !'},
    {16: 'f G2:1.acc r:5', 17: 'ff C3:1.acc r:2 C3:3.trem', 18: 'E2:1.acc r:5', 19: 'C3:1.acc r:2 C3:3.trem', 20: '> F#2:6.trem !'},
    {b: 'ff B2:0.5.acc B2:0.5.acc B2:1.acc r:4' for b in (21, 23, 25)},
    {22: 'f B2:6.trem', 24: 'f B2:6.trem', 26: 'ff F#2:6.trem'},
    {42: 'p < B2:6.trem', 43: 'B2:6.trem !'},
)
hp = merge(
    K.fig([b for b in PULSE_BARS if b < 21 or b > 29], PULSE, {1: 'p', 15: 'pp', 30: 'p', 34: 'mp'}),
    {22: 'f B5.C6:1 r:5', 24: 'f B5.C6:1 r:5'},
)

# ───────────── strings ─────────────
vn1 = merge(
    K.held(4, R(3, 9), {3: 'pp'}, k=1),
    K.held(4, R(16, 21), {16: 'mf <', 17: 'f', 20: '>'}, {16: ' !', 20: ' !'}, k=1, art='.trem'),
    {21: 'ff ' + oc(BURST[4:], 1), 22: 'B6.C7:6.trem', 23: oc(BURST[4:], 1), 24: 'C7:6.trem', 25: oc(BURST[4:], 1), 26: 'f F#6:6.trem'},
    {27: 'pp B6:6~', 28: 'B6:6~', 29: 'B6:6'},
    K.held(4, R(30, 34), {30: 'pp'}, k=1),
    K.held(4, R(34, 41), {34: 'p', 37: 'mp', 39: 'mf'}, k=1),
    K.held(4, R(41, 44), {41: 'f', 43: '>'}, {43: ' !'}, k=1),
)
vn2 = merge(
    K.fig([b for b in PULSE_BARS if b < 16], PULSE, {1: '"pizz." pp', 15: 'pp'}, k=1),
    K.held(3, R(16, 21), {16: '"arco" mf <', 17: 'f', 20: '>'}, {16: ' !', 20: ' !'}, k=1),
    {b: 'f C6.D6:6.trem' for b in (21, 23, 25)},
    {22: 'mf B5:6.trem', 24: 'mf B5:6.trem', 26: 'f C#6:6.trem'},
    K.fig(R(30, 44), PULSE, {30: '"pizz." p', 34: 'mp', 39: 'mf'}, k=1),
)
vla = merge(
    K.held(2, R(1, 9), {1: 'pp'}),
    seq(9, UNI, {0: 'p'}, k=1),
    K.held(2, R(16, 21), {16: 'f', 17: 'ff', 20: '>'}, {20: ' !'}),
    K.held(2, R(21, 27), {21: 'f'}, art='.trem'),
    K.held(3, R(30, 34), {30: 'pp'}),
    K.held(2, R(34, 44), {34: 'p', 39: 'mf'}),
)
vc = merge(
    K.held(1, R(1, 9), {1: 'pp'}),
    seq(9, UNI, {0: 'p'}),
    K.held(1, R(14, 16), {14: 'ppp', 15: 'pp'}),
    K.held(1, R(16, 21), {16: 'f', 17: 'ff', 20: '>'}, {20: ' !'}),
    K.held(1, R(21, 27), {21: 'f'}, art='.trem'),
    K.held(1, R(27, 44), {27: 'p', 30: 'pp', 34: 'p', 39: 'mf', 43: '>'}, {43: ' !'}),
)
cb = merge(
    K.held(0, R(1, 9), {1: 'pp <'}, {2: ' !'}),
    seq(9, UNI, {0: 'p'}, k=-1),
    K.held(0, R(14, 44), {14: 'ppp', 15: 'pp', 16: 'f', 17: 'ff', 20: '>', 21: 'f', 27: 'p', 30: 'pp', 34: 'p', 39: 'mf', 43: '>'},
           {20: ' !', 43: ' !'}),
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
    ('Harp', instrument.Harp, K.part(hp)),
    ('Violins 1', instrument.Violin, K.part(vn1)),
    ('Violins 2', instrument.Violin, K.part(vn2)),
    ('Violas', instrument.Viola, K.part(vla)),
    ('Violoncellos', instrument.Violoncello, K.part(vc)),
    ('Contrabasses', instrument.Contrabass, K.part(cb)),
]

CUES = [(0, 'arrival'), (8, 'star fixed'), (32, 'life'), (52, 'life off'), (56, 'life on'), (60, 'closer look: ice front'),
        (80, 'age 1: Flare years'), (116, 'age 2: Today'), (132, 'age 3: Long thaw'), (172, 'end')]
