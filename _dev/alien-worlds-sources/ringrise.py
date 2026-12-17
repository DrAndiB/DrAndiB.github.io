"""01 · Ringrise: cratered, airless moon of a ringed gas giant.

4/4 at 60 bpm, so one bar = 4 seconds and every tour cue lands on a bar line.
  bars  1-2   0:00  arrival: the name. Two high violin notes, the vacuum.
  bars  3-12  0:08  the day as a time-lapse. Horns state the theme (rising fifth, Lydian G#);
                    noon at bar 7, sunset bar 8, night bars 9-10 (celesta stars), sunrise bars 11-12.
  bars 13-17  0:48  life: the banded block. Clarinet and harp lay down layers, like the mats.
  bar  18     1:08  life switched off: everything stops but one violin note.
  bar  19     1:12  life on again, building.
  bars 20-23  1:16  a closer look: the giant. Chromatic shift to B-flat, full brass.
  bars 24-32  1:32  Tidal youth: tides heave in a 3+3+2 ostinato, the theme turned minor in the oboe.
  bars 33-36  2:08  Today: the theme again, calm.
  bars 37-44  2:24  Ring rain: everything falls, pizzicato and harp, back to the opening violin note.
"""
from music21 import instrument
from orch import build_score

N = 44
BPM, TS, TEMPO_TEXT = 60, "4/4", "Vast, unhurried"


def part(d, n=N):
    return ' | '.join(d.get(b, 'r:4') for b in range(1, n + 1))


def arp8(notes):  # eight eighth notes
    assert len(notes) == 8
    return ' '.join(f'{x}:0.5' for x in notes)


def tide(r, f, o):  # 3+3+2 ostinato in eighths
    return f'{r}:0.5.acc {f}:0.5 {o}:0.5 {r}:0.5.acc {f}:0.5 {o}:0.5 {r}:0.5.acc {f}:0.5'


# ───────────── strings ─────────────
vn1 = {
    1: 'p E6:4~', 2: 'E6:4~', 3: 'E6:4~', 4: 'E6:4~', 5: 'E6:4~', 6: 'E6:4',
    7: 'mf < F#5:2 A5:1 D6:1 !', 8: '> C#6:3 B5:1 !',
    9: 'pp A5:4~', 10: 'A5:4', 11: '< A5:4', 12: 'G#5:3 F#5:1 !',
    13: 'p E5:4', 14: 'C#5:4', 15: 'D5:4', 16: 'B4:4', 17: 'E5:4',
    18: 'ppp A5:4', 19: 'p < D5:2 D5:2 !',
    20: 'f D6:2 F6:2', 21: 'E6:3 D6:1', 22: 'B-5:2 C6:1 E6:1', 23: '> E6:4 !',
    28: 'mf D5:2 A5:2', 29: 'F5:3 G5:1', 30: '< B5:2 A5:1 G5:1 !', 31: '> A5:4 !', 32: 'p G5:2 E5:2',
    33: 'mf D5:2 A5:2', 34: 'G#5:3 F#5:1', 35: 'F#5:2 E5:1 C#6:1', 36: '> B5:2 A5:2 !',
    37: 'mp A5:4', 38: 'F#5:4', 39: 'G5:4', 40: 'F#5:4', 41: '> D5:4', 42: 'E5:4 !',
    43: 'ppp E6:4~', 44: 'E6:4',
}
vn2 = {
    1: 'p A5:4~', 2: 'A5:4', 3: 'pp A4:4', 4: 'B4:4', 5: 'C#5:4', 6: 'A4:2 A4:2',
    7: 'mf D5:2 F#5:1 A5:1', 8: '> G5:2 E5:2 !',
    9: 'pp F#4:4', 10: 'F#4:4', 11: '< E5:4', 12: 'B4:4 !',
    13: 'p A4:4', 14: 'A4:4', 15: 'B4:4', 16: 'F#4:4', 17: 'G4:4',
    19: 'p < A4:2 G4:2 !',
    20: 'f D5:2 F5:2', 21: 'E5:3 D5:1', 22: 'B-4:2 C5:1 E5:1', 23: '> E5:4 !',
    24: 'p A4.E5:4.trem', 25: 'C5.F5:4.trem', 26: 'B-4.D5:4.trem', 27: 'C#5.E5:4.trem',
    28: 'A4.E5:4.trem', 29: 'C5.F5:4.trem', 30: 'B4.D5:4.trem', 31: 'C#5.E5:4.trem', 32: 'D5:2 C#5:2',
    33: 'p A4:4', 34: 'B4:4', 35: 'C#5:4', 36: 'B4:2 A4:2',
    37: '"pizz." mp A5:0.5 F#5:0.5 D5:0.5 A4:0.5 r:2', 38: 'B5:0.5 F#5:0.5 D5:0.5 B4:0.5 r:2',
    39: 'p F#5:0.5 D5:0.5 B4:0.5 G4:0.5 r:2', 40: 'F#5:0.5 E5:0.5 B4:0.5 G4:0.5 r:2',
    41: 'pp D5:0.5 B4:0.5 G4:0.5 D4:0.5 r:2', 42: 'E5:0.5 D5:0.5 A4:0.5 E4:0.5 r:2',
    43: '"arco" ppp A5:4~', 44: 'A5:4',
}
vla = {
    3: 'pp A3.F#4:4', 4: 'B3.G#4:4', 5: 'D4.F#4:4', 6: 'B3.D4:2 C#4.E4:2',
    7: 'mf A3.D4:4', 8: 'B3.F#4:2 B3.G4:2',
    9: 'pp C#4.D4:4', 10: 'B3.C#4:4', 11: '< D4:2 C#4:2', 12: 'E4.G#4:4 !',
    13: 'p A3.F#4:4', 14: 'A3.E4:4', 15: 'B3.F#4:4', 16: 'G3.D4:4', 17: 'D4:2 C#4:2',
    19: 'p < F#4:2 E4:2 !',
    20: 'f D4.F4:4', 21: 'C4.F4:2 B-3.F4:2', 22: 'G3.E-4:2 G3.C4:2', 23: '> D4:2 C#4:2 !',
    24: 'mp < F3.A3:4 !', 25: '> F3.B-3:4 !', 26: '< G3.B-3:4 !', 27: '> E3.A3:4 !',
    28: '< F3.A3:4 !', 29: '> F3.B-3:4 !', 30: 'mp < G3.B3:4 !', 31: '> E3.A3:4 !', 32: 'p B-3.E4:2 A3.C#4:2',
    33: 'p A3.F#4:4', 34: 'B3.G#4:4', 35: 'D4.F#4:4', 36: 'B3.D4:2 C#4.E4:2',
    37: 'p A3.D4:4', 38: 'B3.F#4:4', 39: 'G3.D4:4', 40: 'B3.E4:4', 41: '> D4.G4:4', 42: 'D4.E4:4 !',
    43: 'ppp A3.F#4:4~', 44: 'A3.F#4:4',
}
vc = {
    2: 'p D3:4', 3: 'D3.A3:4', 4: 'D3.B3:4', 5: 'B2.F#3:4', 6: 'G2.D3:2 A2.E3:2',
    7: 'mf F#2.D3:4', 8: 'G2.D3:2 E2.B2:2',
    9: 'pp B2.F#3:4', 10: 'G2.D3:4', 11: '< A2.E3:4', 12: 'D3.B3:4 !',
    13: 'p D3:4', 14: 'F#2.C#3:4', 15: 'G2.D3:4', 16: 'E2.B2:4', 17: 'A2.E3:4',
    19: 'p < D3.A3:2 C3.G3:2 !',
    20: 'f B-2.F3:4', 21: 'A2.F3:2 G2.D3:2', 22: 'E-2.B-2:2 E2.C3:2', 23: '> A2.E3:4 !',
    24: 'mp ' + tide('D2', 'A2', 'D3'), 25: tide('D2', 'B-2', 'F3'), 26: tide('D2', 'G2', 'B-2'), 27: tide('C#2', 'A2', 'E3'),
    28: tide('D2', 'A2', 'D3'), 29: tide('D2', 'B-2', 'F3'), 30: 'mp ' + tide('D2', 'G2', 'B2'), 31: tide('C#2', 'A2', 'E3'),
    32: 'p G2:0.5.acc D3:0.5 E3:0.5 G2:0.5 A2:0.5.acc E3:0.5 A3:0.5 E3:0.5',
    33: 'p D3.A3:4', 34: 'D3.B3:4', 35: 'B2.F#3:4', 36: 'G2.D3:2 A2.E3:2',
    37: 'p F#2.D3:4', 38: 'G2.D3:4', 39: 'E2.B2:4', 40: 'C3.G3:4', 41: '> B2.G3:4', 42: 'A2.E3:4 !',
    43: 'ppp D3.A3:4~', 44: 'D3.A3:4',
}
cb = {
    2: 'p < D2:4 !', 3: 'p D2:4', 4: 'D2:4', 5: 'B1:4', 6: 'G1:2 A1:2',
    7: 'mp F#1:4', 8: 'G1:2 E1:2',
    9: 'pp B1:4', 10: 'G1:4', 11: '< A1:4', 12: 'D2:4 !',
    13: 'p D2:4', 14: 'F#1:4', 15: 'G1:4', 16: 'E1:4', 17: 'A1:4',
    19: 'p < D2:2 C2:2 !',
    20: 'f B-1:4', 21: 'A1:2 G1:2', 22: 'E-2:2 E2:2', 23: '> A1:4 !',
    24: 'mp < D2:4 !', 25: '> D2:4 !', 26: '< D2:4 !', 27: '> C#2:4 !',
    28: '< D2:4 !', 29: '> D2:4 !', 30: 'mp < D2:4 !', 31: '> C#2:4 !', 32: 'p B-1:2 A1:2',
    33: 'p D2:4', 34: 'D2:4', 35: 'B1:4', 36: 'G1:2 A1:2',
    37: 'p F#1:4', 38: 'G1:4', 39: 'E1:4', 40: 'C2:4', 41: '> B1:4', 42: 'A1:4 !',
    43: 'pp D2:4~', 44: '> D2:4 !',
}

# ───────────── woodwinds ─────────────
fl = {
    7: 'mf A5:4', 8: '> G5:2 E5:2 !',
    11: 'p < A5:2 B5:2', 12: 'G#5:4 !',
    16: 'p r:2 B5:1 A5:1', 17: '> G5:2 E5:2 !',
    20: 'f B-5:4', 21: 'A5:2 B-5:2', 22: 'B-5:2 G5:2', 23: '> A5:4 !',
    37: 'mp A5:2 D5:2', 38: 'F#5:3 E5:1', 39: '> G5:2 F#5:1 E5:1', 40: 'E5:4 !',
}
ob = {
    11: 'p < E5:4', 12: 'E5:4 !',
    15: 'p r:2 F#5:1 A5:1', 16: 'G5:3 F#5:1', 17: 'E5:4',
    20: 'f F5:4', 21: 'F5:2 D5:2', 22: 'E-5:2 E5:2', 23: '> E5:4 !',
    24: 'mf D5:2 A5:2', 25: 'F5:3 E5:1', 26: 'D5:2 B-4:1 D5:1', 27: 'C#5:2 E5:2',
    28: 'D5:2 A5:2', 29: 'F5:3 G5:1', 30: '< B5:2 A5:1 G5:1 !', 31: '> A5:4 !', 32: 'p G5:2 E5:2',
}
cl = {
    9: 'pp D4:4', 10: 'C#4:4',
    13: 'p r:1 F#4:1 A4:1 E5:1', 14: 'C#5:3 A4:1', 15: 'B4:2 F#4:1 D5:1', 16: 'B4:2 G4:1 F#4:1', 17: 'E4:2 C#4:2',
    19: 'p < D4:1 F#4:1 A4:1 E5:1 !',
    20: 'f D5:4', 21: 'C5:2 B-4:2', 22: 'G4:2 G4:2', 23: '> E4:4 !',
    28: 'p D4:2 A4:2', 29: 'F4:3 G4:1', 30: 'B4:2 A4:1 G4:1', 31: 'A4:4',
}
bsn = {
    9: 'pp B2:4', 10: 'G2:4',
    13: 'p D3:4', 14: 'F#2:4', 15: 'G2:4', 16: 'E2:4', 17: 'A2:4',
    20: 'f B-2:4', 21: 'A2:2 G2:2', 22: 'E-2:2 E2:2', 23: '> A2:4 !',
    24: 'p D3:4', 25: 'D3:4', 26: 'D3:4', 27: 'C#3:4', 28: 'D3:4', 29: 'D3:4', 30: 'D3:4', 31: 'C#3:4',
    37: 'p F#2:4', 38: 'G2:4', 39: 'E2:4', 40: 'C3:4', 41: '> B2:4', 42: 'A2:4 !', 43: 'pp D3:4',
}

# ───────────── brass ─────────────
hn12 = {
    3: 'p < D4:2 A4:2', 4: 'G#4:3 F#4:1', 5: 'mp F#4:2 E4:1 C#5:1', 6: '> B4:2 A4:2 !',
    7: 'mf A3.D4:4', 8: '> B3.D4:2 B3.E4:2 !',
    11: 'p < D4.A4:2 C#4.A4:2', 12: 'D4.B4:2 E4.G#4:2 !',
    20: 'f F4.B-4:4', 21: 'F4.A4:2 F4.B-4:2', 22: 'G4.B-4:2 G4.C5:2', 23: '> A4.D5:2 A4.C#5:2 !',
    24: 'mp < A3.D4:4 !', 25: '> B-3.D4:4 !', 26: '< B-3.D4:4 !', 27: '> A3.C#4:4 !',
    28: '< A3.D4:4 !', 29: '> B-3.D4:4 !', 30: '< B3.D4:4 !', 31: '> A3.C#4:4 !', 32: 'B-3.D4:2 A3.C#4:2',
    33: 'mf D4:2 A4:2', 34: 'G#4:3 F#4:1', 35: 'F#4:2 E4:1 C#5:1', 36: '> B4:2 A4:2 !',
    37: 'pp D4.F#4:4', 38: 'D4.F#4:4', 39: 'B3.E4:4', 40: 'C4.E4:4', 41: '> B3.D4:4', 42: 'A3.D4:4 !',
}
hn34 = {
    7: 'mf F#3:4', 8: 'G3:2 G3:2',
    19: 'p < r:2 C4.E4:2 !',
    20: 'f D4.B-3:4', 21: 'C4.F3:2 D4.G3:2', 22: 'E-4.B-3:2 E4.G3:2', 23: '> E4.A3:4 !',
    33: 'p A3.D4:4', 34: 'B3.D4:4', 35: 'B3.D4:4', 36: 'B3.D4:2 C#4.E4:2',
}
tpt = {20: 'f D5:2 F5:2', 21: 'E5:3 D5:1', 22: 'B-4:2 C5:1 E5:1', 23: '> E5:4 !'}
tbn = {19: 'p < r:2 C3.G3:2 !', 20: 'f B-2.F3:4', 21: 'A2.F3:2 G2.D3:2', 22: 'G2.E-3:2 E2.C3:2', 23: '> A2.E3:4 !'}
tba = {19: 'p < r:2 C2:2 !', 20: 'f B-1:4', 21: 'A1:2 G1:2', 22: 'E-1:2 E1:2', 23: '> A1:4 !'}

# ───────────── percussion, keyboards, harp ─────────────
timp = {
    2: 'pp < D2:4.trem !', 11: 'p < A2:4.trem', 12: 'D2:2.trem ! r:2',
    20: 'f B-2:1.acc r:1 B-2:2.trem', 22: 'r:2 mf E2:2.trem', 23: '> A2:4.trem !',
    24: 'p < D2:4.trem !', 25: '> D2:4.trem !', 28: '< D2:4.trem !', 29: '> D2:4.trem !',
    43: 'ppp D2:4.trem', 44: 'D2:4.trem',
}
glk = {
    10: 'pp r:3 C#7:1', 20: 'mf F6.B-6:1 r:3',
    24: 'mp r:3 A6:1', 25: 'r:1.5 E7:0.5 r:2', 26: 'r:3 D7:1', 27: 'r:2 E7:0.5 r:1.5',
    28: 'r:3 A6:1', 29: 'r:1.5 F6:0.5 r:2', 30: 'r:3 B6:1', 31: 'r:2 E7:0.5 C#7:0.5 r:1',
}
cel = {
    1: 'p r:3 A6:1', 2: 'D7:2 r:2',
    9: 'p r:1 F#6:0.5 r:1.5 C#7:0.5 r:0.5', 10: 'r:2 B6:0.5 r:0.5 F#7:0.5 r:0.5',
    18: 'pp r:2 A6:1 r:1',
    33: 'mp r:2 A6:1 E7:1', 35: 'r:2 C#7:1 r:1',
    39: 'p r:3 B6:1', 41: 'r:2 D7:1 r:1', 43: 'pp r:1 E6:1 A6:1 D7:1', 44: 'D7:4',
}
hp = {
    3: 'p D3:1 A3:1 E4:1 F#4:1', 4: 'D3:1 B3:1 E4:1 G#4:1', 5: 'B2:1 F#3:1 C#4:1 D4:1', 6: 'G2:1 D3:1 A2:1 E3:1',
    11: 'p < ' + ' '.join(f'{x}:0.25' for x in ['A2', 'D3', 'E3', 'A3', 'D4', 'E4', 'A4', 'D5']) + ' C#5.E5.A5:2 !',
    12: 'mf D3.B3.E4.G#4:4',
    13: 'p ' + arp8(['D3', 'A3', 'E4', 'F#4', 'A4', 'F#4', 'E4', 'A3']),
    14: arp8(['F#2', 'C#3', 'A3', 'E4', 'A4', 'E4', 'C#4', 'A3']),
    15: arp8(['G2', 'D3', 'B3', 'F#4', 'B4', 'F#4', 'D4', 'B3']),
    16: arp8(['E2', 'B2', 'G3', 'D4', 'F#4', 'D4', 'B3', 'G3']),
    17: arp8(['A2', 'E3', 'D4', 'G4', 'A4', 'G4', 'E4', 'C#4']),
    19: 'p < ' + arp8(['D3', 'A3', 'F#4', 'A4', 'C3', 'G3', 'E4', 'G4']) + ' !',
    20: 'f B-1.F2.B-2.D3:1 r:3',
    33: 'mp D3:1 A3:1 E4:1 F#4:1', 34: 'D3:1 B3:1 E4:1 G#4:1', 35: 'B2:1 F#3:1 C#4:1 D4:1', 36: 'G2:1 D3:1 A2:1 E3:1',
    37: 'mp r:2 D6:0.25 A5:0.25 F#5:0.25 D5:0.25 A4:1', 38: 'r:2 B5:0.25 F#5:0.25 D5:0.25 B4:0.25 G4:1',
    39: 'p r:2 G5:0.25 E5:0.25 B4:0.25 G4:0.25 E4:1', 40: 'r:2 F#5:0.25 E5:0.25 B4:0.25 G4:0.25 C4:1',
    41: 'pp r:2 D5:0.25 B4:0.25 G4:0.25 D4:0.25 B3:1', 42: 'r:2 E5:0.25 D5:0.25 A4:0.25 E4:0.25 A3:1',
    43: 'D3.A3.E4.F#4:4',
}

PARTS = [
    ('Flute', instrument.Flute, part(fl)),
    ('Oboe', instrument.Oboe, part(ob)),
    ('Clarinet in Bb', instrument.Clarinet, part(cl)),
    ('Bassoon', instrument.Bassoon, part(bsn)),
    ('Horns 1.2', instrument.Horn, part(hn12)),
    ('Horns 3.4', instrument.Horn, part(hn34)),
    ('Trumpet', instrument.Trumpet, part(tpt)),
    ('Trombones', instrument.Trombone, part(tbn)),
    ('Tuba', instrument.Tuba, part(tba)),
    ('Timpani', instrument.Timpani, part(timp)),
    ('Glockenspiel', instrument.Glockenspiel, part(glk)),
    ('Celesta', instrument.Celesta, part(cel)),
    ('Harp', instrument.Harp, part(hp)),
    ('Violins 1', instrument.Violin, part(vn1)),
    ('Violins 2', instrument.Violin, part(vn2)),
    ('Violas', instrument.Viola, part(vla)),
    ('Violoncellos', instrument.Violoncello, part(vc)),
    ('Contrabasses', instrument.Contrabass, part(cb)),
]

CUES = [  # seconds, for syncing the tour
    (0, 'arrival'), (8, 'day'), (48, 'life'), (68, 'life off'), (72, 'life on'), (76, 'closer look: the giant'),
    (92, 'age 1: Tidal youth'), (128, 'age 2: Today'), (144, 'age 3: Ring rain'), (176, 'end'),
]

if __name__ == '__main__':
    s, beats = build_score('Ringrise', PARTS, bpm=60, tempo_text='Vast, unhurried')
    s.atSoundingPitch = True
    s.write('musicxml', 'ringrise.musicxml')
    print('ok', beats, 'beats =', beats, 's')
