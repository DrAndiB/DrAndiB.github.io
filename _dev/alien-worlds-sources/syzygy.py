"""Syzygy: a pendulum wave for orchestra.

Sixteen instruments each own one note of an overtone series, and instrument k plays exactly k evenly spaced notes
in every bar: the 2nd partial twice, the 3rd three times, up to the 16th sixteen times. Pitch ratio and rhythm ratio
are the same number. All sixteen meet only on the bar line (the syzygy); in between they fan out and close in again,
and wherever some of them coincide they spell a chord: halfway through the bar the even partials (a seventh chord
on the fundamental), at the thirds the multiples of three (the dominant triad), at the fifths the multiples of five.
The 7th, 11th and 13th partials are rounded to the nearest note of the acoustic scale.

4/4 at 54 bpm, so one bar = one cycle = 4.44 seconds; 38 bars = 2:49.
  bars  1-8    0:00  Assembly, on C: the partials enter from the bottom, 1 to 16.
  bars  9-14   0:36  Primes, on A: only partials 2, 3, 5, 7, 11, 13 over the fundamental. Nothing coincides inside the bar.
                     A horn call on the natural notes of the series.
  bars 15-20   1:02  Gears, on D: all sixteen, then only the even ones (the wave turns twice a bar),
                     then only the multiples of three (three times a bar). Trumpet.
  bars 21-26   1:29  Ascent, on G: the top five alone, a cluster whose slow beat is the missing fundamental;
                     the lower partials return from the top down.
  bars 27-32   1:56  Syzygy, on C: all sixteen, the call in trumpet, horns and sopranos.
  bars 33-36   2:22  The partials leave from the bottom until only the 15th and 16th are left.
  bars 37-38   2:40  One last alignment: every instrument strikes once, together.

  python syzygy.py        -> out/syzygy.musicxml, .mscz, .pdf, -raw.wav, then mastered .wav and .mp3
"""
import sys
from pathlib import Path
from music21 import (stream, note, instrument, meter, tempo, duration, dynamics, articulations, expressions, clef,
                     metadata, pitch)

sys.path.insert(0, str(Path(__file__).parent))
import orch
from kit import merge, seq

N, BPM, TEMPO_TEXT = 38, 54, 'Like clockwork, unhurried'
BAR = 4 * 60 / BPM
FINAL = 37
R = range

# ───────────── the plan ─────────────
SECTIONS = [(1, 0, 'Assembly'), (9, -3, 'Primes'), (15, 2, 'Gears'), (21, 7, 'Ascent'), (27, 0, 'Syzygy'), (33, 0, 'Leaving'),
            (37, 0, 'Last alignment')]


def fund(b):
    """Semitones of bar b's fundamental above C2."""
    return [t for a, t, _ in SECTIONS if a <= b][-1]


ALL, PRIMES = set(R(1, 17)), {1, 2, 3, 5, 7, 11, 13}
ACTIVE = {1: {1}, 2: {1, 2, 3}, 3: set(R(1, 6)), 4: set(R(1, 8)), 5: set(R(1, 11)), 6: set(R(1, 14)), 7: ALL, 8: ALL,
          9: {1, 2, 3, 5}, 10: {1, 2, 3, 5, 7}, 11: PRIMES, 12: PRIMES, 13: PRIMES, 14: PRIMES,
          15: ALL, 16: ALL, 17: {1} | set(R(2, 17, 2)), 18: {1} | set(R(2, 17, 2)), 19: {1} | set(R(3, 17, 3)), 20: {1} | set(R(3, 17, 3)),
          21: set(R(12, 17)), 22: set(R(9, 17)), 23: set(R(6, 17)), 24: set(R(4, 17)), 25: set(R(2, 17)), 26: ALL,
          27: ALL, 28: ALL, 29: ALL, 30: ALL, 31: ALL, 32: ALL,
          33: {1} | set(R(5, 17)), 34: set(R(9, 17)), 35: set(R(13, 17)), 36: {15, 16}, 37: ALL, 38: set()}
# Three textures for the pulses. The dynamic each instrument gets is taken from a calibration render (every instrument
# alone at mp, mf, f, ff): the same marking differs by up to 15 dB between them, so each has its own, chosen so that
# all sixteen partials carry about the same energy per bar.
TEXTURE = {**{b: 'mid' for b in R(1, 19)}, 19: 'loud', 20: 'loud', **{b: 'mid' for b in R(21, 25)},
           **{b: 'loud' for b in R(25, 34)}, 34: 'mid', 35: 'soft', 36: 'soft', 37: 'loud', 38: 'loud'}
#          partial: 1     2     3     4     5     6     7     8     9     10    11    12    13    14    15    16
DYN = {'soft': ['f', 'mf', 'mp', 'f', 'mp', 'p', 'mf', 'p', 'mf', 'mp', 'mf', 'mf', 'mf', 'mp', 'mp', 'mf'],
       'mid': ['ff', 'ff', 'mf', 'ff', 'mf', 'mp', 'ff', 'mp', 'f', 'mf', 'mf', 'f', 'f', 'mf', 'f', 'ff'],
       'loud': ['ff', 'ff', 'f', 'ff', 'f', 'mf', 'ff', 'f', 'f', 'ff', 'ff', 'ff', 'ff', 'f', 'ff', 'ff']}

HARM = [0, 12, 19, 24, 28, 31, 34, 36, 38, 40, 42, 43, 45, 46, 47, 48]
BASE = {1: 'whole', 2: 'half', 4: 'quarter', 8: 'eighth', 16: '16th'}
# partial: part name, instrument, technique
VOICES = {
    1: ('Contrabasses', instrument.Contrabass, 'pizz.'),
    2: ('Violoncellos', instrument.Violoncello, 'pizz.'),
    3: ('Marimba', instrument.Marimba, None),
    4: ('Violas', instrument.Viola, 'pizz.'),
    5: ('Harp', instrument.Harp, None),
    6: ('Vibraphone', instrument.Vibraphone, None),
    7: ('Clarinet in Bb', instrument.Clarinet, 'st'),
    8: ('Piano', instrument.Piano, None),
    9: ('Violins 2', instrument.Violin, 'pizz.'),
    10: ('Oboe', instrument.Oboe, 'st'),
    11: ('Harpsichord', instrument.Harpsichord, None),
    12: ('Violins 1', instrument.Violin, 'pizz.'),
    13: ('Flute', instrument.Flute, 'st'),
    14: ('Celesta', instrument.Celesta, None),
    15: ('Piccolo', instrument.Piccolo, 'st'),
    16: ('Glockenspiel', instrument.Glockenspiel, None),
}


def spell(k, b):
    t = fund(b)
    p = pitch.Pitch(midi=36 + t + HARM[k - 1])
    if t == -3 and p.pitchClass == 3:
        p = pitch.Pitch(f'D#{p.octave}')
    return p


def new_part(name, cls):
    p = stream.Part(id=''.join(c for c in name if c.isalnum()))
    ins = cls(); ins.partName = name; ins.instrumentName = name; ins.partAbbreviation = orch.ABBR.get(name, name[:4] + '.')
    p.insert(0, ins)
    return p


def whole_rest():
    r = note.Rest(); r.duration = duration.Duration('whole')
    return r


def pulse_part(k, first=False):
    """Partial k: k equal notes in every bar it is active, as one k-tuplet over the bar."""
    name, cls, tech = VOICES[k]
    p = new_part(name, cls)
    base = 1 << (k.bit_length() - 1)
    cur, told = None, False
    for b in R(1, N + 1):
        m = stream.Measure(number=b)
        if b == 1:
            m.timeSignature = meter.TimeSignature('4/4')
            m.clef = clef.AltoClef() if cls is instrument.Viola else clef.BassClef() if k <= 2 else clef.TrebleClef()
            if first:
                m.insert(0, tempo.MetronomeMark(text=TEMPO_TEXT, number=BPM, referent=note.Note(type='quarter')))
        if k not in ACTIVE[b]:
            m.append(whole_rest()); p.append(m); continue
        lv = DYN[TEXTURE[b]][k - 1]
        if lv != cur:
            m.insert(0, dynamics.Dynamic(lv)); cur = lv
        if tech == 'pizz.' and not told:
            te = expressions.TextExpression('pizz.'); te.style.fontStyle = 'italic'; m.insert(0, te); told = True
        if b == FINAL:                      # the last alignment: one note, left to ring
            n = note.Note(spell(k, b)); n.duration = duration.Duration('whole'); m.append(n)
            p.append(m); continue
        for i in range(k):
            n = note.Note(spell(k, b)); n.duration = duration.Duration(BASE[base])
            if k != base:
                n.duration.appendTuplet(duration.Tuplet(k, base, BASE[base]))
            if tech == 'st':
                n.articulations.append(articulations.Staccato())
            if i == 0 and TEXTURE[b] != 'soft' and k > 1:
                n.articulations.append(articulations.Accent())
            m.append(n)
        p.append(m)
    return p


def perc_part(name, cls, hits):
    """Unpitched: hits = {bar: dynamic} for a stroke on the bar line, or {bar: (dynamic, 'roll')} for a crescendo roll."""
    p = new_part(name, cls)
    for b in R(1, N + 1):
        m = stream.Measure(number=b)
        if b == 1:
            m.timeSignature = meter.TimeSignature('4/4'); m.clef = clef.PercussionClef()
        if b not in hits:
            m.append(whole_rest()); p.append(m); continue
        h = hits[b]
        n = note.Unpitched(); n.duration = duration.Duration('whole')
        m.insert(0, dynamics.Dynamic(h if isinstance(h, str) else h[0]))
        m.append(n)
        if not isinstance(h, str):
            tr = expressions.Tremolo(); tr.numberOfMarks = 3; n.expressions.append(tr)
            p.insert(0, dynamics.Crescendo(n, n))
        p.append(m)
    return p


def text_part(name, cls, d):
    text = ' | '.join(d.get(b, 'r:4') for b in R(1, N + 1))
    p, length = orch.build_part(name, cls, text, bar_len=4.0)
    assert abs(length - 4 * N) < 1e-6, (name, length)
    p.insert(0, meter.TimeSignature('4/4'))
    return p


def held(n, a, b, dyn=None, hair=None, cut=()):
    """Whole notes n over bars a..b, tied, with a dynamic at a, an optional hairpin over the span,
    and a fresh attack at each bar in cut ({bar: dynamic})."""
    cut = dict(cut); out = {}
    for x in R(a, b + 1):
        d = dyn if x == a else cut.get(x, '')
        tie = '~' if x < b and x + 1 not in cut else ''
        out[x] = f"{d or ''} {hair if hair and x == a else ''} {n}:4{tie}{' !' if hair and x == b else ''}".strip()
    return out


# ───────────── the call: only notes 6 to 12 of the series, as on a natural horn ─────────────
CALL_A = ['A4:2 E4:1 A4:1', 'C#5:3 B4:1', 'A4:1 G4:1 E4:2', '> E4:4 !']
CALL_D = ['D5:1 F#5:1 G#5:2', 'A5:3 G#5:1', 'F#5:4/3 E5:4/3 C5:4/3', 'D5:4']
CALL_C = ['C5:2 G4:1 C5:1', 'E5:3 D5:1', 'C5:1 E5:1 F#5:2', 'G5:3 E5:1', 'F#5:1 E5:1 D5:1 B-4:1', 'C5:4']

# ───────────── brass ─────────────
hn12 = merge(
    seq(10, CALL_A, {0: 'mf'}),
    held('B3.F4', 24, 26, 'p', '<', {25: 'mf'}),
    seq(27, CALL_C, {0: 'f'}, k=-1),
    held('C4.G4', 37, 38, 'pp', '>'),
)
hn34 = merge(
    held('G3.C4', 5, 8, 'pp', '<'),
    held('D4.F#4', 15, 20, 'p', None, {17: 'mp', 19: 'mp'}),
    held('G3.D4', 23, 26, 'p', '<', {25: 'mf'}),
    held('E4.B-4', 27, 32, 'mf', None, {29: 'mf', 31: 'mf'}),
    held('E4.B-4', 33, 34, 'p', '>'),
    held('E3.C4', 37, 38, 'pp', '>'),
)
tpt = merge(
    seq(17, CALL_D, {0: 'mf'}),
    held('D5', 25, 26, 'mp', '<'),
    seq(27, CALL_C, {0: 'f'}),
)
tbn = merge(
    held('A2.E3', 11, 14, 'p'),
    held('D3.A3', 17, 20, 'p', None, {19: 'mp'}),
    held('G2.D3', 24, 26, 'p', '<', {25: 'mf'}),
    held('C3.G3', 27, 32, 'mf', None, {29: 'mf', 31: 'mf'}),
    held('C3.G3', 37, 38, 'pp', '>'),
)
tba = merge(
    held('D2', 17, 20, 'p', None, {19: 'mp'}),
    held('G1', 25, 26, 'mp', '<'),
    held('C2', 27, 32, 'mf', None, {29: 'mf', 31: 'mf'}),
    held('C2', 37, 38, 'pp', '>'),
)

# ───────────── timpani ─────────────
timp = merge(
    {19: 'f A2:4/3 A2:4/3 A2:4/3', 20: 'A2:4/3 A2:4/3 A2:4/3'},
    {25: 'mp < G2:4.trem', 26: 'f G2:4.trem !'},
    {b: ('ff ' if b == 27 else '') + 'C3:2 G2:2' for b in R(27, 33)},
    {37: 'mf C3:4'},
)

# ───────────── choir: the low partials, sung ─────────────
sop = merge(
    held('B-4', 6, 8, 'p', '<'),
    held('G4', 9, 14, 'mp', None, {12: 'mp'}),
    held('C5', 15, 20, 'mp', None, {17: 'mp', 19: 'mf'}),
    held('B4', 21, 26, 'p', None, {23: 'mp', 25: 'mf'}),
    seq(27, CALL_C, {0: 'f'}),
    held('B-4', 33, 36, 'mp', '>', {35: 'pp'}),
    held('C5', 37, 38, 'p', '>'),
)
alt = merge(
    held('E4', 4, 8, 'p', None, {7: 'mp'}),
    held('C#4', 9, 14, 'mp', None, {12: 'mp'}),
    held('F#4', 15, 20, 'mp', None, {17: 'mp', 19: 'mf'}),
    held('F4', 21, 26, 'p', None, {23: 'mp', 25: 'mf'}),
    held('G4', 27, 32, 'mf', None, {29: 'mf', 31: 'mf'}),
    held('E4', 33, 36, 'mp', '>', {35: 'pp'}),
    held('E4', 37, 38, 'p', '>'),
)
ten = merge(
    held('G3', 2, 8, 'p', None, {5: 'mp', 7: 'mp'}),
    held('E3', 9, 14, 'mp', None, {12: 'mp'}),
    held('A3', 15, 20, 'mp', None, {17: 'mp', 19: 'mf'}),
    held('D4', 21, 26, 'p', None, {23: 'mp', 25: 'mf'}),
    held('C4', 27, 32, 'mf', None, {29: 'mf', 31: 'mf'}),
    held('G3', 33, 34, 'mp', '>'),
    held('G3', 37, 38, 'p', '>'),
)
bas = merge(
    held('C3', 1, 8, 'p', None, {4: 'mp', 7: 'mp'}),
    held('A2', 9, 14, 'mp', None, {12: 'mp'}),
    held('D3', 15, 20, 'mp', None, {17: 'mp', 19: 'mf'}),
    held('G2', 23, 26, 'mp', None, {25: 'mf'}),
    held('C3', 27, 32, 'mf', None, {29: 'mf', 31: 'mf'}),
    held('C3', 33, 34, 'mp', '>'),
    held('C3', 37, 38, 'p', '>'),
)

# ───────────── unpitched: the bar line itself ─────────────
bd = {**{b: 'mf' for b in R(1, 21)}, 26: ('mp', 'roll'), **{b: 'ff' for b in R(27, 33)}, 33: 'f', 37: 'f'}
tam = {1: 'mf', 9: 'mp', 15: 'mp', 27: 'ff', 37: 'mf'}
cym = {26: ('mf', 'roll')}

orch.SOUND.update({'Tam-Tam': 'metal.tamtam', 'Suspended Cymbal': 'metal.cymbal.suspended'})
orch.ABBR.update({'Bass Drum': 'B.D.', 'Tam-Tam': 'T.-t.', 'Suspended Cymbal': 'Sus.Cym.', 'Vibraphone': 'Vib.', 'Marimba': 'Mar.',
                  'Harpsichord': 'Hpsd.', 'Piano': 'Pno.', 'Sopranos': 'S.', 'Altos': 'A.', 'Tenors': 'T.', 'Basses': 'B.'})

CUES = [((a - 1) * BAR, name) for a, _, name in SECTIONS] + [(N * BAR, 'end')]


def build(only=None):
    """only: None for the full score, or 'pulse' / 'pad' / 'perc' for a stem (to check balance)."""
    V = pulse_part
    T = lambda *a: ('pad', text_part(*a))
    P = lambda *a: ('perc', perc_part(*a))
    parts = [
        V(15, first=True), V(13), V(10), V(7),
        T('Horns 1.2', instrument.Horn, hn12), T('Horns 3.4', instrument.Horn, hn34),
        T('Trumpet', instrument.Trumpet, tpt), T('Trombones', instrument.Trombone, tbn),
        T('Tuba', instrument.Tuba, tba),
        ('perc', text_part('Timpani', instrument.Timpani, timp)),
        P('Bass Drum', instrument.BassDrum, bd), P('Tam-Tam', instrument.TamTam, tam),
        P('Suspended Cymbal', instrument.SuspendedCymbal, cym),
        V(16), V(6), V(3), V(14), V(11), V(8), V(5),
        T('Sopranos', instrument.Soprano, sop), T('Altos', instrument.Alto, alt),
        T('Tenors', instrument.Tenor, ten), T('Basses', instrument.Bass, bas),
        V(12), V(9), V(4), V(2), V(1),
    ]
    s = stream.Score()
    s.insert(0, metadata.Metadata(title='Syzygy', composer='Claude'))
    mark = lambda: tempo.MetronomeMark(text=TEMPO_TEXT, number=BPM, referent=note.Note(type='quarter'))
    first = True
    for p in parts:
        kind, p = p if isinstance(p, tuple) else ('pulse', p)
        if only is None or kind == only:
            if first and only:               # a stem without the piccolo still needs the tempo
                m1 = p.getElementsByClass(stream.Measure).first()
                (m1 if m1 is not None else p).insert(0, mark())
            first = False
            s.insert(0, p)
    return s


def main():
    import render, master
    out = render.OUT; out.mkdir(exist_ok=True)
    stems = [a.split('=')[1] for a in sys.argv if a.startswith('--stem=')]
    if stems:                                # python syzygy.py --stem=pulse --stem=pad --stem=perc
        for st in stems:
            xml, mscz = out / f'syzygy-{st}.musicxml', out / f'syzygy-{st}.mscz'
            orch.write_xml(build(st), xml)
            render.ms('-o', mscz, xml); render.fix_techniques(mscz)
            render.ms('-o', out / f'syzygy-{st}-raw.wav', '--sound-profile', 'Muse Sounds', mscz)
        return
    xml, mscz = out / 'syzygy.musicxml', out / 'syzygy.mscz'
    orch.write_xml(build(), xml)
    # the staff size travels in the MusicXML and wins over the style file: 4.6 mm staves (music21 writes 7 mm)
    xml.write_text(xml.read_text(encoding='utf-8').replace('<millimeters>7</millimeters>', '<millimeters>4.6</millimeters>'), encoding='utf-8')
    render.ms('-S', Path(__file__).with_name('syzygy.mss'), '-o', mscz, xml)   # A3, empty staves hidden: 29 staves in the tutti
    render.fix_techniques(mscz)
    if '--quick' not in sys.argv:
        render.ms('-o', out / 'syzygy.pdf', mscz)
    render.ms('-o', out / 'syzygy.mid', mscz)
    render.ms('-o', out / 'syzygy-raw.wav', '--sound-profile', 'Muse Sounds', mscz)
    master.main('syzygy', N * BAR)


if __name__ == '__main__':
    main()
