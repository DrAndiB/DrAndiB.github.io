"""A small text notation for orchestral parts, written out as MusicXML for MuseScore 4 / Muse Sounds.

Each part is a string of space-separated tokens; '|' marks a bar line and is checked against the time signature.
  D4:2          note, quarter-length 2 (pitches in music21 spelling, concert pitch: F#4, B-3)
  D4.A4.E5:4    chord
  r:4           rest
  ...~          tie into the next note (D4:4~ D4:2)
  ppp pp p mp mf f ff fff sfz fp   dynamic on the next note
  <  >          crescendo / diminuendo hairpin starting at the next note;  !  ends it at the previous note
  :2.trem       articulations after the duration: trem (tremolo / roll), acc, ten, st (staccato), mar, lv (let ring)
  "pizz."       text on the next note (pizz., arco, con sord., senza sord., sul tasto, ord.)
  =N            repeat the previous bar N more times (whole bars only)
"""
import re
from fractions import Fraction
from music21 import stream, note, chord, instrument, meter, tempo, dynamics, articulations, expressions, tie, key, spanner, layout

from music21 import clef
ABBR = {'Flute': 'Fl.', 'Flutes': 'Fl.', 'Piccolo': 'Picc.', 'Oboe': 'Ob.', 'English Horn': 'E.H.', 'Clarinet in Bb': 'Cl.', 'Bass Clarinet': 'B.Cl.',
        'Bassoon': 'Bsn.', 'Contrabassoon': 'Cbsn.', 'Horns 1.2': 'Hn. 1.2', 'Horns 3.4': 'Hn. 3.4', 'Trumpet': 'Tpt.', 'Trumpets': 'Tpt.',
        'Trombones': 'Tbn.', 'Tuba': 'Tba.', 'Timpani': 'Timp.', 'Glockenspiel': 'Glk.', 'Celesta': 'Cel.', 'Harp': 'Hp.',
        'Violins 1': 'Vn. I', 'Violins 2': 'Vn. II', 'Violas': 'Va.', 'Violoncellos': 'Vc.', 'Contrabasses': 'Cb.'}
DYN = {'pppp', 'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'sfz', 'fp', 'sf', 'sffz'}
ART = {'acc': articulations.Accent, 'ten': articulations.Tenuto, 'st': articulations.Staccato, 'mar': articulations.StrongAccent}


def _dur(s):
    return float(Fraction(s))


def build_part(name, inst_cls, text, bar_len=4.0, clef_obj=None, keysig=None):
    p = stream.Part(id=re.sub(r'\W', '', name))
    ins = inst_cls(); ins.partName = name; ins.instrumentName = name; ins.partAbbreviation = ABBR.get(name, name[:4] + '.')
    p.insert(0, ins)
    if clef_obj is None and inst_cls is instrument.Viola:
        clef_obj = clef.AltoClef()
    if clef_obj is not None:
        p.insert(0, clef_obj)
    pending_dyn, pending_txt, hair, hair_kind, last = None, [], None, None, None
    bars, cur = [], []
    toks = text.split()
    # expand '=N' repeats into copies of the previous bar's tokens
    out, barbuf, prevbar = [], [], []
    for t in toks:
        if t == '|':
            out += barbuf + ['|']; prevbar = barbuf; barbuf = []
        elif re.fullmatch(r'=\d+', t):
            for _ in range(int(t[1:])):
                out += prevbar + ['|']
        else:
            barbuf.append(t)
    out += barbuf
    elems, pos, barno, barpos = [], 0.0, 1, 0.0
    for t in out:
        if t == '|':
            if abs(barpos - bar_len) > 1e-6 and barpos != 0:
                raise ValueError(f'{name}: bar {barno} has {barpos} beats')
            barno += 1; barpos = 0.0; continue
        if t in DYN:
            pending_dyn = t; continue
        if t in ('<', '>'):
            hair_kind = t; hair = 'start'; continue
        if t == '!':
            if isinstance(hair, list) and last is not None:
                hair.append(last)
                sp = (dynamics.Crescendo if hair_kind == '<' else dynamics.Diminuendo)(hair[0], hair[-1])
                p.insert(0, sp)
            hair = None; continue
        if t.startswith('"'):
            pending_txt.append(t.strip('"').replace('_', ' ')); continue
        m = re.fullmatch(r'([^:]+):([0-9/.]+?)((?:\.[a-z]+)*)(~?)', t)
        if not m:
            raise ValueError(f'{name}: bad token {t!r} in bar {barno}')
        pit, d, arts, tied = m.group(1), _dur(m.group(2)), [a for a in m.group(3).split('.') if a], m.group(4)
        if pit == 'r':
            n = note.Rest(quarterLength=d)
        elif '.' in pit:
            n = chord.Chord(pit.split('.'), quarterLength=d)
        else:
            n = note.Note(pit, quarterLength=d)
        for a in arts:
            if a == 'trem':
                tr = expressions.Tremolo(); tr.numberOfMarks = 3; n.expressions.append(tr)
            elif a == 'lv':
                pass
            else:
                n.articulations.append(ART[a]())
        if tied and pit != 'r':
            n.tie = tie.Tie('start')
        if last is not None and getattr(last, 'tie', None) is not None and last.tie.type in ('start', 'continue') and pit != 'r':
            n.tie = tie.Tie('continue' if tied else 'stop')
        if pending_dyn:
            p.insert(pos, dynamics.Dynamic(pending_dyn)); pending_dyn = None
        for tx in pending_txt:
            te = expressions.TextExpression(tx); te.style.fontStyle = 'italic'; p.insert(pos, te)
        pending_txt = []
        p.insert(pos, n)
        if hair == 'start':
            hair = [n]
        if pit != 'r':
            last = n
        pos += d; barpos += d
    if abs(barpos - bar_len) > 1e-6 and barpos != 0:
        raise ValueError(f'{name}: last bar {barno} has {barpos} beats')
    return p, pos


def build_score(title, parts, bpm=60, ts='4/4', tempo_text=None):
    s = stream.Score()
    s.insert(0, __import__('music21').metadata.Metadata(title=title, composer='Claude for Ten alien worlds'))
    total = None
    for i, (name, cls, text, *rest) in enumerate(parts):
        p, length = build_part(name, cls, text, bar_len=meter.TimeSignature(ts).barDuration.quarterLength, clef_obj=rest[0] if rest else None)
        if total is None:
            total = length
        elif abs(total - length) > 1e-6:
            raise ValueError(f'{name} is {length} beats, expected {total}')
        p.insert(0, meter.TimeSignature(ts))
        if i == 0:
            p.insert(0, tempo.MetronomeMark(text=tempo_text, number=bpm, referent=note.Note(type='quarter')))
        s.insert(0, p)
    return s, total


# Part names whose MuseScore instrument is only found through an explicit MusicXML <instrument-sound>.
SOUND = {'Sopranos': 'voice.soprano', 'Altos': 'voice.alto', 'Tenors': 'voice.tenor', 'Basses': 'voice.bass',
         'Tubular Bells': 'pitched-percussion.tubular-bells'}


def write_xml(score, path):
    """Write MusicXML at sounding pitch, adding <instrument-sound> where MuseScore needs it to pick the right instrument."""
    import re
    score.atSoundingPitch = True
    score.write('musicxml', str(path))
    s = open(path, encoding='utf-8').read()
    def rep(m):
        blk = m.group(0); name = re.search(r'<part-name>([^<]*)', blk).group(1)
        if name in SOUND and '<instrument-sound>' not in blk:
            blk = re.sub(r'(<instrument-name>[^<]*</instrument-name>)', rf'\1<instrument-sound>{SOUND[name]}</instrument-sound>', blk, count=1)
        return blk
    open(path, 'w', encoding='utf-8').write(re.sub(r'<score-part .*?</score-part>', rep, s, flags=re.S))
