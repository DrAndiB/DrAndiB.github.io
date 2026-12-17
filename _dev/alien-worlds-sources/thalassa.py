"""02 · Thalassa: ocean super-Earth with rings.

3/4 at 90 bpm, so one bar = 2 seconds: a rolling swell instead of Ringrise's slow 4/4.
E-flat major, string-led with a wordless choir; no shared material with Ringrise.
  bars  1-4    0:00  arrival: the sea breathing, open fifths in the voices.
  bars  5-24   0:08  the day: theme in violas and cellos (morning), violins at noon (13-14),
                     sunset (15-16), night under ring-shine (17-20, sopranos), sunrise (21-24).
  bars 25-34   0:48  life: drifters and golden rafts. Swirling clarinet, pizzicato, oboe tune, in A-flat.
  bar  35      1:08  life switched off: one high violin note.
  bars 36-37   1:10  life on again, turning toward G-flat.
  bars 38-44   1:14  a closer look: the ring arc. Full choir and strings in G-flat, dimming into the planet's shadow.
  bars 45-63   1:28  Snowball: C minor, ice tremolo and tolling bells (45-56); algae hanging on, cor anglais (57-63).
  bars 64-70   2:06  Today: the theme in full.
  bars 71-85   2:20  Steam age: up a semitone to E, cloud towers build (71-79), then everything rises and thins away (80-85).
"""
import re
from music21 import instrument
from orch import build_score

N = 85
BPM, TS, TEMPO_TEXT = 90, '3/4', 'Like a long swell'


def oc(text, k):  # shift every pitch in a token string by k octaves
    return re.sub(r'(?<![A-Za-z])([A-G][#-]*)(\d)', lambda m: f'{m.group(1)}{int(m.group(2)) + k}', text)


def part(d, n=N):
    return ' | '.join(d.get(b, 'r:3') for b in range(1, n + 1))


# ───────────── harmony: [contrabass, cello, viola, violin 2, top] ─────────────
C = {
    'Eb': 'E-2 E-3 B-3 G4 B-4', 'AbM7/Eb': 'E-2 E-3 C4 G4 A-4', 'Cm7': 'C2 C3 G3 E-4 B-4', 'Fm7': 'F1 F2 C4 E-4 A-4',
    'Bb9': 'B-1 B-2 F3 D4 C5', 'DbM7': 'D-2 D-3 A-3 F4 C5', 'Ab9': 'A-1 A-2 E-3 C4 B-4', 'Bb6': 'B-1 B-2 F3 D4 G4',
    'Eb/G': 'G1 G2 B-3 E-4 G4', 'Ab': 'A-1 A-2 E-3 C4 A-4', 'Db9': 'D-2 D-3 A-3 E-4 F4', 'Cm9': 'C2 C3 G3 D4 E-4',
    'AbM7': 'A-1 A-2 E-3 C4 G4', 'Bbsus': 'B-1 B-2 F3 B-3 E-4', 'Ab/C': 'C2 C3 A-3 C4 E-4', 'Bb/D': 'D2 D3 B-3 D4 F4',
    'Bb7sus': 'B-1 B-2 F3 A-3 E-4', 'Bb': 'B-1 B-2 F3 B-3 D4', 'Db/Ab': 'A-1 A-2 F3 D-4 A-4', 'Bbm7': 'B-1 B-2 F3 D-4 A-4',
    'Eb7': 'E-2 E-3 G3 D-4 B-4', 'Ebsus': 'E-2 E-3 B-3 A-4 B-4', 'Db7': 'D-2 D-3 A-3 C-4 F4',
    'Gb': 'G-1 G-2 D-3 B-3 G-4', 'Cb9': 'C-2 C-3 G-3 D-4 E-4', 'Ebm7': 'E-2 E-3 B-3 D-4 G-4', 'Db': 'D-2 D-3 A-3 D-4 F4',
    'Gb/Bb': 'B-1 B-2 G-3 D-4 G-4', 'Abm': 'A-1 A-2 E-3 C-4 E-4', 'G': 'G1 G2 D3 B3 G4',
    'Cm': 'C2 C3 G3 E-4 G4', 'Fm/C': 'C2 C3 A-3 C4 F4', 'Db/C': 'C2 C3 A-3 D-4 F4', 'Gsus/C': 'C2 C3 D4 F4 G4',
    'E9': 'E2 E3 B3 F#4 G#4', 'D/E': 'E2 E3 A3 D4 F#4', 'C#11/E': 'E2 E3 G3 C4 F#4', 'F#/E': 'E2 E3 A#3 C#4 F#4',
    'F#7/E': 'E2 E3 A#3 C#4 E4', 'C#m9': 'C#2 C#3 G#3 D#4 E4', 'A9': 'A1 A2 E3 B3 C#4', 'F#m7': 'F#1 F#2 C#3 A3 E4',
    'A/B': 'B1 B2 A3 C#4 E4', 'Elyd': 'E2 E3 G#3 D#4 A#4',
}
C = {k: v.split() for k, v in C.items()}
THEME_H = ['Eb', 'AbM7/Eb', 'Cm7', 'Fm7', 'Bb9', 'DbM7', 'Ab9', 'Bb6']
H = {}
for b, ch in enumerate(['Eb', 'Eb', 'AbM7/Eb', 'Eb'], 1): H[b] = ch
for i, ch in enumerate(THEME_H): H[5 + i] = ch
H.update({13: 'Eb/G', 14: 'Ab', 15: 'Fm7', 16: 'Db9', 17: 'Cm9', 18: 'AbM7', 19: 'Cm9', 20: 'Bbsus',
          21: 'Ab/C', 22: 'Bb/D', 23: 'Cm7', 24: 'Bb7sus'})
H.update({25: 'Ab', 26: 'Db/Ab', 27: 'Fm7', 28: 'Eb', 29: 'Ab', 30: 'Db/Ab', 31: 'Bbm7', 32: 'Eb7', 33: 'Db9', 34: 'Ebsus',
          36: 'Ab', 37: 'Db7'})
H.update({38: 'Gb', 39: 'Cb9', 40: 'Ebm7', 41: 'Db', 42: 'Gb/Bb', 43: 'Abm', 44: 'G'})
for b in range(45, 49): H[b] = 'Cm9'
H.update({49: 'Ab/C', 50: 'Ab/C', 51: 'Fm/C', 52: 'Fm/C', 53: 'Db/C', 54: 'Db/C', 55: 'Gsus/C', 56: 'Cm',
          57: 'Cm', 58: 'Ab', 59: 'Eb/G', 60: 'Fm7', 61: 'Ab/C', 62: 'Bbsus', 63: 'Bb7sus'})
for i, ch in enumerate(THEME_H[:7]): H[64 + i] = ch
H.update({71: 'E9', 72: 'D/E', 73: 'C#11/E', 74: 'D/E', 75: 'E9', 76: 'F#/E', 77: 'C#11/E', 78: 'D/E', 79: 'F#7/E',
          80: 'C#m9', 81: 'A9', 82: 'F#m7', 83: 'A/B', 84: 'Elyd', 85: 'Elyd'})


def held(voice, bars, dyn=None, last=None, k=0, tie=True):
    """Dotted-half chord tones for each bar, tied where the next bar repeats the note. dyn: {bar: 'p <'}, last: {bar: ' !'}"""
    dyn, last, out, bars = dyn or {}, last or {}, {}, list(bars)
    for i, b in enumerate(bars):
        n = oc(C[H[b]][voice], k)
        nxt = bars[i + 1] if i + 1 < len(bars) else None
        t = '~' if tie and nxt == b + 1 and oc(C[H[nxt]][voice], k) == n and nxt not in dyn else ''
        out[b] = f"{dyn.get(b, '')} {n}:3{t}{last.get(b, '')}".strip()
    return out


def dyad(v1, v2, bars, dyn=None, last=None, k=0, art=''):
    dyn, last = dyn or {}, last or {}
    return {b: f"{dyn.get(b, '')} {oc(C[H[b]][v1], k)}.{oc(C[H[b]][v2], k)}:3{art}{last.get(b, '')}".strip() for b in bars}


def roll(bars, dyn=None, last=None, k=0, idx=(1, 2, 3, 4, 3, 2)):
    dyn, last = dyn or {}, last or {}
    return {b: (dyn.get(b, '') + ' ' + ' '.join(f'{oc(C[H[b]][i], k)}:0.5' for i in idx) + last.get(b, '')).strip() for b in bars}


def swell(bars, dyn=None, last=None):  # cello hemiola: two dotted quarters per bar, rocking
    dyn, last = dyn or {}, last or {}
    return {b: f"{dyn.get(b, '')} {C[H[b]][1]}:1.5 {C[H[b]][2]}:1.5{last.get(b, '')}".strip() for b in bars}


def merge(*ds):
    out = {}
    for d in ds:
        for b, v in d.items():
            assert b not in out, f'bar {b} written twice'
            out[b] = v
    return out


R = range
PZ = '"pizz." p '
THEME = ['B-3:1 E-4:2', 'B-4:2 A-4:1', 'G4:3', 'F4:1 G4:1 A-4:1', 'B-4:2 C5:1', 'D-5:2 C5:1', 'B-4:3', 'G4:2 F4:1']

# ───────────── strings ─────────────
vn1 = merge(
    held(4, R(1, 5), {1: 'pp'}, k=1),
    {5: 'r:3', 6: 'r:3', 7: 'r:3', 8: 'r:3', 9: 'p B-4:3', 10: 'D-5:3', 11: 'E-5:3', 12: 'D5:3',
     13: 'f G5:2 B-5:1', 14: 'C6:3', 15: 'A-5:1 G5:1 F5:1', 16: '> F5:3 !',
     17: 'pp G5:3.trem', 18: 'G5:3.trem', 19: 'D5:3.trem', 20: 'E-5:3.trem',
     21: 'p < E-5:3', 22: 'F5:3', 23: 'G5:3', 24: 'mf E-5:2 F5:1 !'},
    {25: 'p E-5:3', 26: 'F5:3', 27: 'E-5:3', 28: 'r:3', 29: 'E-5:3', 30: 'F5:3', 31: 'F5:3', 32: 'G5:3', 33: 'F5:3', 34: 'E-5:3',
     35: 'ppp E-6:3', 36: 'pp < E-5:3', 37: 'F5:3 !'},
    {38: 'mp < D-6:3', 39: 'E-6:3', 40: 'f G-6:2 F6:1', 41: 'F6:3', 42: '> D-6:2 E-6:1', 43: 'p E-6:3 !', 44: 'pp D6:3'},
    {b: ('ppp ' if b == 45 else '') + 'C6.G6:3.trem' for b in R(45, 57)},
    held(4, R(57, 64), {57: 'p'}, k=1),
    {64 + i: ('mf ' if i == 0 else 'f ' if i == 2 else '') + oc(t, 1) for i, t in enumerate(THEME[:7])},
    {71: 'p G#5:3', 72: 'F#5:3', 73: 'G5:3', 74: 'F#5:3', 75: '< G#5:3', 76: 'A#5:3', 77: 'f C6:3', 78: 'ff D6:3', 79: '> E6:3 !',
     80: 'p D#6:3', 81: 'C#6:3', 82: 'pp C#6:3', 83: 'B5:3', 84: 'ppp D#6:3~', 85: 'D#6:3'},
)
vn2 = merge(
    held(3, R(1, 5), {1: 'pp'}, k=1),
    roll(R(5, 13), {5: 'pp'}, k=1, idx=(2, 3, 4, 3, 2, 3)),
    dyad(3, 4, R(13, 17), {13: 'mf'}, {16: ''}),
    dyad(3, 4, R(17, 21), {17: 'pp'}, art='.trem'),
    held(3, R(21, 25), {21: 'p <'}, {24: ' !'}),
    {b: f'{PZ if b == 25 else ""}r:1 {C[H[b]][3]}:1 {C[H[b]][4]}:1' for b in R(25, 35)},
    {36: '"arco" pp < ' + C[H[36]][3] + ':3', 37: C[H[37]][3] + ':3 !'},
    held(4, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !', 42: ''}),
    {b: ('ppp ' if b == 45 else '') + f'{C[H[b]][3]}.{oc(C[H[b]][4], 1)}:3.trem' for b in R(45, 57)},
    held(3, R(57, 64), {57: 'p'}, k=1),
    {64 + i: ('mf ' if i == 0 else 'f ' if i == 2 else '') + t for i, t in enumerate(THEME[:7])},
    held(4, R(71, 80), {71: 'p', 75: '<', 77: 'f', 78: 'ff', 79: '>'}, {76: ' !', 79: ' !'}, k=1),
    held(4, R(80, 86), {80: 'p', 82: 'pp', 84: 'ppp'}, k=1),
)
vla = merge(
    held(2, R(1, 5), {1: 'pp'}),
    {5 + i: ('p ' if i == 0 else 'mp ' if i == 4 else '') + t for i, t in enumerate(THEME)},
    dyad(2, 3, R(13, 17), {13: 'mf'}),
    held(2, R(17, 21), {17: 'pp'}),
    held(2, R(21, 25), {21: 'p <'}, {24: ' !'}),
    {b: f'{PZ if b == 25 else ""}r:1 {C[H[b]][2]}:1 r:1' for b in R(25, 35)},
    {36: '"arco" pp < ' + C[H[36]][2] + ':3', 37: C[H[37]][2] + ':3 !'},
    held(2, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    {57: 'p G3:2 C4:1', 58: 'C4:2 E-4:1', 59: 'B-3:3', 60: 'C4:3', 61: 'C4:2 E-4:1', 62: 'F4:3', 63: 'F4:3'},
    held(2, R(64, 71), {64: 'mf', 66: 'f'}),
    roll(R(71, 80), {71: 'p <', 77: 'f', 78: 'ff', 79: '>'}, {76: ' !', 79: ' !'}, idx=(1, 2, 3, 2, 3, 4)),
    held(2, R(80, 86), {80: 'p', 82: 'pp', 84: 'ppp'}),
)
vc = merge(
    swell(R(1, 5), {1: 'pp <'}, {4: ' !'}),
    {5 + i: ('p ' if i == 0 else 'mp ' if i == 4 else '') + oc(t, -1) for i, t in enumerate(THEME)},
    swell(R(13, 17), {13: 'mf'}),
    held(1, R(17, 21), {17: 'pp'}),
    swell(R(21, 25), {21: 'p <'}, {24: ' !'}),
    {b: f'{PZ if b == 25 else ""}{C[H[b]][1]}:1 r:2' for b in R(25, 35)},
    {36: '"arco" pp < ' + C[H[36]][1] + ':3', 37: C[H[37]][1] + ':3 !'},
    held(1, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    held(1, R(57, 64), {57: 'p'}),
    swell(R(64, 71), {64: 'mf', 66: 'f'}),
    roll(R(71, 80), {71: 'p <', 77: 'f', 78: 'ff', 79: '>'}, {76: ' !', 79: ' !'}, k=-1, idx=(1, 2, 3, 2, 3, 2)),
    held(1, R(80, 86), {80: 'p', 82: 'pp', 84: 'ppp'}),
)
cb = merge(
    held(0, R(1, 5), {1: 'pp <'}, {4: ' !'}),
    held(0, R(5, 13), {5: 'p', 9: 'mp'}),
    held(0, R(13, 17), {13: 'mf'}, {}),
    held(0, R(17, 21), {17: 'pp'}),
    held(0, R(21, 25), {21: 'p <'}, {24: ' !'}),
    {b: f'{PZ if b == 25 else ""}{C[H[b]][0]}:1 r:2' for b in R(25, 35)},
    {36: '"arco" pp < ' + C[H[36]][0] + ':3', 37: C[H[37]][0] + ':3 !'},
    held(0, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    held(0, R(45, 57), {45: 'pp'}),
    held(0, R(57, 64), {57: 'p'}),
    held(0, R(64, 71), {64: 'mf', 66: 'f'}),
    held(0, R(71, 80), {71: 'p <', 77: 'f', 78: 'ff', 79: '>'}, {76: ' !', 79: ' !'}),
    held(0, R(80, 86), {80: 'p', 82: 'pp', 84: 'ppp'}),
)

# ───────────── choir (wordless) ─────────────
sop = merge(
    {17: 'pp G5:3', 18: 'G5:2 E-5:1', 19: 'D5:3', 20: 'E-5:3'},
    {38: 'mp < B-4:2 D-5:1', 39: 'E-5:3', 40: 'f G-5:2 F5:1', 41: 'F5:3 !', 42: '> D-5:2 E-5:1', 43: 'p E-5:3 !', 44: 'pp D5:3'},
    held(4, R(64, 71), {64: 'mp', 66: 'mf'}),
    {80: 'pp B4:3', 81: 'C#5:3', 82: 'E5:3', 83: '< F#5:3', 84: 'A#5:3 !', 85: 'ppp B5:3'},
)
alt = merge(
    held(3, R(1, 5), {1: 'pp'}),
    held(3, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    held(3, R(64, 71), {64: 'mp', 66: 'mf'}),
    held(3, R(75, 80), {75: 'p <', 78: 'f', 79: '>'}, {77: ' !', 79: ' !'}),
)
ten = merge(
    held(2, R(1, 5), {1: 'pp'}),
    held(2, R(17, 21), {17: 'pp'}),
    held(2, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    held(2, R(64, 71), {64: 'mp', 66: 'mf'}),
    held(2, R(75, 80), {75: 'p <', 78: 'f', 79: '>'}, {77: ' !', 79: ' !'}),
)
bas = merge(
    held(1, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    held(1, R(64, 71), {64: 'mp', 66: 'mf'}),
)

# ───────────── woodwinds ─────────────
fl = merge(
    {13: 'mf G5:2 B-5:1', 14: 'C6:3', 15: 'A-5:1 G5:1 F5:1', 16: '> F5:3 !'},
    {b: ('p ' if b == 25 else '') + ' '.join(f'{oc(C[H[b]][i], 1)}:0.5' for i in (2, 3, 4, 3, 4, 3)) for b in (25, 26, 27, 29, 30, 31)},
    {45: 'r:3', 46: 'pp G4:2 C5:1', 47: 'E-5:3', 48: 'D5:2 C5:1', 49: 'E-5:3~', 50: 'E-5:2 r:1', 51: 'F5:2 A-4:1', 52: 'C5:3',
     53: 'D-5:3', 54: 'C5:2 B-4:1', 55: 'G4:3'},
    {66 + i: ('mf ' if i == 0 else '') + oc(t, 1) for i, t in enumerate(THEME[2:7])},
    {80: 'p G#5:2 B5:1', 81: 'C#6:3', 82: 'A5:2 C#6:1', 83: '> B5:3 !'},
)
ob = merge(
    {9: 'p B-4:3', 10: 'D-5:3', 11: 'B-4:3', 12: 'r:3'},
    {25: 'mp E-5:2 C5:1', 26: 'D-5:1 F5:1 A-5:1', 27: 'G5:2 F5:1', 28: 'E-5:3', 29: 'E-5:2 C5:1', 30: 'D-5:1 F5:1 B-5:1',
     31: 'A-5:1 F5:1 D-5:1', 32: 'G5:3', 33: 'F5:2 E-5:1', 34: '> E-5:3 !'},
    {64 + i: ('mf ' if i == 0 else '') + t for i, t in enumerate(THEME[:7])},
)
eh = merge(
    {57: 'p r:1 G4:1 C5:1', 58: 'E-5:3', 59: 'B-4:2 G4:1', 60: 'A-4:2 C5:1', 61: 'C5:2 E-5:1', 62: '< F5:3', 63: 'D5:2 A-4:1 !'},
    {71: 'p B3:3', 72: 'E4:3', 73: 'B4:3', 74: 'A4:3'},
)
cl = merge(
    {17: 'pp E-4:3', 18: 'E-4:3', 19: 'D4:3', 20: 'D4:3'},
    {b: ('p ' if b == 25 else '') + ' '.join(f'{C[H[b]][i]}:0.5' for i in (2, 3, 4, 3, 2, 3)) for b in R(25, 35)},
    {36: 'pp < ' + ' '.join(f'{C[H[36]][i]}:0.5' for i in (2, 3, 4, 3, 2, 3)), 37: ' '.join(f'{C[H[37]][i]}:0.5' for i in (2, 3, 4, 3, 2, 3)) + ' !'},
    {80: 'p G#4:2 B4:1', 81: 'C#5:3', 82: 'A4:2 C#5:1', 83: 'B4:3'},
)
bcl = merge(
    {45: 'pp C3:3~', 46: 'C3:3', 47: 'B-2:3', 48: 'A-2:3', 49: 'A-2:3', 50: 'G2:3', 51: 'F2:3', 52: 'F2:3', 53: 'D-3:3', 54: 'D-3:3', 55: 'G2:3', 56: 'C3:3'},
    {71: 'p E3:3', 72: 'E3:3', 73: 'E3:3', 74: 'E3:3', 75: '< E3:3', 76: 'E3:3 !'},
)
bsn = merge(
    held(1, R(5, 13), {5: 'pp'}),
    held(1, R(64, 71), {64: 'mf'}),
    held(1, R(71, 80), {71: 'p <', 77: 'f', 79: '>'}, {76: ' !', 79: ' !'}),
)

# ───────────── brass ─────────────
hn12 = merge(
    dyad(2, 3, R(1, 5), {1: 'pp'}),
    {21: 'p < B-3:1 E-4:2', 22: 'B-4:2 A-4:1', 23: 'G4:3', 24: 'mf F4:2 E-4:1 !'},
    dyad(2, 3, R(29, 35), {29: 'pp'}),
    dyad(3, 4, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}),
    {57: 'pp C4.E-4:3', 58: 'C4.E-4:3', 59: 'B-3.E-4:3', 60: 'C4.E-4:3'},
    {64 + i: ('mf ' if i == 0 else 'f ' if i == 2 else '') + t for i, t in enumerate(THEME[:7])},
    {71: 'p < B3:3', 72: 'E4:3', 73: 'B4:3', 74: 'A4:3', 75: 'mf B4:3', 76: 'C#5:3 !', 77: 'f G4.C5:3', 78: 'ff A4.D5:3', 79: '> A#4.E5:3 !'},
)
hn34 = merge(
    dyad(1, 2, R(38, 45), {38: 'mp <', 40: 'f', 42: '>', 43: 'p', 44: 'pp'}, {41: ' !'}, k=1),
    dyad(2, 3, R(64, 71), {64: 'mf', 66: 'f'}),
    dyad(2, 3, R(75, 80), {75: 'mf <', 78: 'ff', 79: '>'}, {77: ' !', 79: ' !'}),
)
tpt = merge(
    {40: 'mf G-5:2 F5:1', 41: '> F5:3 !'},
    {77: 'f E5:3', 78: 'ff F#5:3', 79: '> G#5:3 !'},
)
tbn = merge(
    dyad(1, 2, R(38, 45), {38: 'p <', 40: 'mf', 42: '>', 43: 'pp'}, {41: ' !'}),
    dyad(1, 2, R(66, 71), {66: 'mf'}),
    dyad(1, 2, R(77, 80), {77: 'f', 78: 'ff', 79: '>'}, {79: ' !'}),
)
tba = merge(
    held(0, R(39, 43), {39: 'p <'}, {41: ' !'}, k=1),
    held(0, R(66, 71), {66: 'mf'}, k=1),
    held(0, R(77, 80), {77: 'f', 79: '>'}, {79: ' !'}, k=1),
)

# ───────────── percussion, harp ─────────────
timp = {3: 'ppp < E-2:3.trem', 4: 'E-2:3.trem !', 23: 'p < E-2:3.trem', 24: 'B-2:3.trem !',
        39: 'p < D-3:3.trem', 40: 'f G-2:1.acc r:2', 41: 'r:3',
        45: 'ppp C2:3.trem', 49: 'C2:3.trem', 53: 'C2:3.trem',
        66: 'mf E-2:1.acc r:2', 70: 'B-2:1 r:2',
        76: 'p < E2:3.trem', 77: 'E2:3.trem', 78: 'ff B2:1.acc r:1 B2:1', 79: '> E2:3.trem !'}
bells = {45: 'pp C4:3', 49: 'C4:3', 53: 'D-4:3', 55: 'G4:3', 57: 'p C5:3'}
hp = merge(
    roll(R(1, 5), {1: 'pp'}, idx=(1, 2, 3, 4, 3, 2)),
    roll(R(5, 13), {5: 'p'}, idx=(0, 1, 2, 3, 4, 3)),
    {13: 'mf ' + ' '.join(f'{oc(C["Eb/G"][i], 1)}:0.25' for i in (1, 2, 3, 4, 3, 4, 3, 2, 1, 2, 3, 4)), 14: 'A-2.E-3.C4.A-4:3'},
    {17: 'pp ' + ' '.join(f'{oc(C[H[17]][i], 2)}:1' for i in (2, 3, 4)), 18: ' '.join(f'{oc(C[H[18]][i], 2)}:1' for i in (2, 3, 4)),
     19: ' '.join(f'{oc(C[H[19]][i], 2)}:1' for i in (2, 3, 4)), 20: ' '.join(f'{oc(C[H[20]][i], 2)}:1' for i in (2, 3, 4))},
    roll(R(25, 35), {25: 'p'}, k=1, idx=(1, 2, 3, 4, 3, 2)),
    {36: 'pp < ' + ' '.join(f'{C[H[36]][i]}:0.25' for i in (1, 2, 3, 4, 3, 4, 3, 2, 1, 2, 3, 4)) + ' !', 37: C[H[37]][1] + '.' + C[H[37]][3] + ':3'},
    roll(R(38, 45), {38: 'mf', 43: 'p'}, idx=(0, 1, 2, 3, 4, 3)),
    roll(R(64, 71), {64: 'mf'}, idx=(0, 1, 2, 3, 4, 3)),
    {80: 'p ' + ' '.join(f'{oc(C[H[80]][i], 1)}:0.5' for i in (2, 3, 4, 3, 4, 3)),
     82: ' '.join(f'{oc(C[H[82]][i], 1)}:0.5' for i in (2, 3, 4, 3, 4, 3)),
     84: 'pp ' + ' '.join(f'{oc(C[H[84]][i], 1)}:0.5' for i in (2, 3, 4)) + ' ' + ' '.join(f'{oc(C[H[84]][i], 2)}:0.5' for i in (2, 3, 4)),
     85: oc(C[H[85]][4], 2) + ':3'},
)

PARTS = [
    ('Flute', instrument.Flute, part(fl)),
    ('Oboe', instrument.Oboe, part(ob)),
    ('English Horn', instrument.EnglishHorn, part(eh)),
    ('Clarinet in Bb', instrument.Clarinet, part(cl)),
    ('Bass Clarinet', instrument.BassClarinet, part(bcl)),
    ('Bassoon', instrument.Bassoon, part(bsn)),
    ('Horns 1.2', instrument.Horn, part(hn12)),
    ('Horns 3.4', instrument.Horn, part(hn34)),
    ('Trumpet', instrument.Trumpet, part(tpt)),
    ('Trombones', instrument.Trombone, part(tbn)),
    ('Tuba', instrument.Tuba, part(tba)),
    ('Timpani', instrument.Timpani, part(timp)),
    ('Tubular Bells', instrument.TubularBells, part(bells)),
    ('Harp', instrument.Harp, part(hp)),
    ('Sopranos', instrument.Soprano, part(sop)),
    ('Altos', instrument.Alto, part(alt)),
    ('Tenors', instrument.Tenor, part(ten)),
    ('Basses', instrument.Bass, part(bas)),
    ('Violins 1', instrument.Violin, part(vn1)),
    ('Violins 2', instrument.Violin, part(vn2)),
    ('Violas', instrument.Viola, part(vla)),
    ('Violoncellos', instrument.Violoncello, part(vc)),
    ('Contrabasses', instrument.Contrabass, part(cb)),
]

CUES = [(0, 'arrival'), (8, 'day'), (48, 'life'), (68, 'life off'), (70, 'life on'), (74, 'closer look: ring arc'),
        (88, 'age 1: Snowball'), (126, 'age 2: Today'), (140, 'age 3: Steam age'), (170, 'end')]
