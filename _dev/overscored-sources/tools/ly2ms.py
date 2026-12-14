"""Overscored for MuseScore 4 + Muse Sounds: generated .ly  ->  MusicXML  ->  .mscz  ->  -raw.wav

  python ly2ms.py ring [--no-audio]       writes OUT/ring.musicxml, ring.mscz, ring.mid, ring-raw.wav and ring-ly.mid
  (OUT is ms-out/ beside the piece folders, or the folder in OVERSCORED_WORK; MUSESCORE names MuseScore4.exe if it is elsewhere)

The bar times stay those of the LilyPond MIDI: the tempo marks are copied one for one and fermatas
are given no extra time, so the page's bar data (data/<piece>.json) still fits the new recording.
"""
import os, re, shutil, subprocess, sys, zipfile
from fractions import Fraction as F
from pathlib import Path
from music21 import (stream, note, chord, instrument, meter, tempo, dynamics, articulations, expressions, tie,
                     layout, clef, spanner, metadata)

sys.path.insert(0, str(Path(__file__).parent))
from lyparse import Ly, Reader, tokens

SRC = Path(__file__).resolve().parents[1]                       # _dev/overscored-sources
OUT = Path(os.environ.get('OVERSCORED_WORK', SRC / 'ms-out'))    # MusicXML, .mscz, MIDI and WAV files
MS = os.environ.get('MUSESCORE', r'C:\Program Files\MuseScore 4\bin\MuseScore4.exe')

# kind -> (music21 class, MusicXML instrument-sound or None to let the part name choose, drum pitch in MuseScore's map)
K = {
    'picc': (instrument.Piccolo, 'wind.flutes.flute.piccolo'), 'fl': (instrument.Flute, 'wind.flutes.flute'),
    'ob': (instrument.Oboe, 'wind.reed.oboe'), 'eh': (instrument.EnglishHorn, 'wind.reed.english-horn'),
    'cl': (instrument.Clarinet, 'wind.reed.clarinet.bflat'), 'bcl': (instrument.BassClarinet, 'wind.reed.clarinet.bass'),
    'bn': (instrument.Bassoon, 'wind.reed.bassoon'), 'cbn': (instrument.Contrabassoon, 'wind.reed.contrabassoon'),
    'hn': (instrument.Horn, 'brass.french-horn'), 'tpt': (instrument.Trumpet, 'brass.trumpet.bflat'),
    'tbn': (instrument.Trombone, 'brass.trombone'), 'btbn': (instrument.BassTrombone, 'brass.trombone.bass'),
    'tba': (instrument.Tuba, 'brass.tuba'), 'timp': (instrument.Timpani, 'drum.timpani'),
    'glk': (instrument.Glockenspiel, 'pitched-percussion.glockenspiel'), 'crot': (instrument.Glockenspiel, 'metal.crotales'),
    'cel': (instrument.Celesta, 'keyboard.celesta'), 'hp': (instrument.Harp, 'pluck.harp'),
    'pno': (instrument.Piano, 'keyboard.piano'), 'org': (instrument.PipeOrgan, 'keyboard.organ.pipe'),
    'synth': (instrument.ElectricBass, 'synth.tone.sine'), 'mand': (instrument.Mandolin, 'pluck.mandolin'),
    'sop': (instrument.Soprano, 'voice.soprano'), 'alt': (instrument.Alto, 'voice.alto'),
    'ten': (instrument.Tenor, 'voice.tenor'), 'bas': (instrument.Bass, 'voice.bass'),
    'vcsolo': (instrument.Violoncello, 'strings.cello'), 'cbsolo': (instrument.Contrabass, 'strings.contrabass'),
    'vn': (instrument.Violin, None), 'va': (instrument.Viola, None), 'vc': (instrument.Violoncello, None), 'cb': (instrument.Contrabass, None),
    # drums: one part per sound
    'bd': (instrument.BassDrum, 'drum.bass-drum', 36, {'bd', 'bassdrum'}),
    'taiko': (instrument.BassDrum, 'drum.taiko', 87, {'bd', 'bassdrum'}),
    'cym': (instrument.Cymbals, 'metal.cymbal.crash', 57, {'cymc', 'cymca', 'cymr', 'cyms', 'crashcymbal'}),
    'tamt': (instrument.TamTam, 'metal.tamtam', 52, {'tt', 'tamtam'}),
    'wbh': (instrument.Woodblock, 'wood.wood-block', 76, {'wbh', 'hiwoodblock'}),
    'wbl': (instrument.Woodblock, 'wood.wood-block', 77, {'wbl', 'lowoodblock'}),
}
STRINGS = [('Violins 1', 'vn', ['vAMusic']), ('Violins 2', 'vn', ['vBMusic']), ('Violas', 'va', ['vaMusic']),
           ('Violoncellos', 'vc', ['vcMusic']), ('Contrabasses', 'cb', ['kbMusic'])]

PIECES = {
    'lunaison': dict(title='Lunaison', bpm=58, time=(4, 4), extra={'door': ('drummode', 'R1*47 r2 bd4-> r4')}, parts=[
        ('Piano', 'pno', ['rightSound', 'left']),
        ('Bass Drum', 'bd', ['door'])]),
    'nachtmusik': dict(title='Nachtmusik', transp={'kbMusic': -12, 'sbassMusic': -12}, fade=6.0, parts=[
        ('Flutes', 'fl', ['flMusic']), ('Oboes', 'ob', ['obMusic']), ('English Horn', 'eh', ['ehMusic']),
        ('Clarinets', 'cl', ['clMusic']), ('Bassoons', 'bn', ['fgMusic']), ('Horns', 'hn', ['hnAMusic']),
        ('Distant Horn', 'hn', ['hnFMusic']), ('Trombones', 'tbn', ['posMusic']), ('Timpani', 'timp', ['timpMusic']),
        ('Herd Bells', 'crot', ['herdMusic']), ('Celesta', 'cel', ['celMusic']), ('Harps', 'hp', ['harpRMusic', 'harpLMusic']),
        ('Mandolin', 'mand', ['mandMusic']), ('Solo Contrabass', 'cbsolo', ['sbassMusic'])] + STRINGS),
    'omnibus': dict(title='Omnibus', parts=[
        ('Piccolo', 'picc', ['picMusic']), ('Flutes', 'fl', ['flMusic']), ('Oboes', 'ob', ['obMusic']),
        ('Clarinets', 'cl', ['clMusic']), ('Bassoons', 'bn', ['fgMusic']), ('Contrabassoon', 'cbn', ['cfgMusic']),
        ('Horns 1-3', 'hn', ['hnAMusic']), ('Horns 4-6', 'hn', ['hnBMusic']), ('Trumpets', 'tpt', ['tptMusic']),
        ('Trombones', 'tbn', ['tbnMusic']), ('Tuba', 'tba', ['tbaMusic']), ('Timpani', 'timp', ['timpMusic']),
        ('Bass Drum', 'bd', ['percMusic']), ('Cymbals', 'cym', ['percMusic']), ('Glockenspiel', 'glk', ['glockMusic']),
        ('Celesta', 'cel', ['celMusic']), ('Harp', 'hp', ['harpRMusic', 'harpLMusic'])] + STRINGS),
    'ring': dict(title='Ring', duck='duckMusic', parts=[
        ('Flutes', 'fl', ['flMusic']), ('Oboes', 'ob', ['obMusic']), ('English Horn', 'eh', ['ehMusic']),
        ('Clarinets', 'cl', ['clMusic']), ('Bass Clarinet', 'bcl', ['bklMusic']), ('Bassoons', 'bn', ['fgMusic'])]
        + [(f'Horn {i + 1}', 'hn', [f'hn{c}Music']) for i, c in enumerate('ABCDEFGH')] + [
        ('Trumpets', 'tpt', ['tptMusic']), ('Trombones', 'tbn', ['posMusic']), ('Contrabass Tuba', 'tba', ['tbaMusic']),
        ('Timpani', 'timp', ['timpMusic']), ('Cymbals', 'cym', ['percMusic']), ('Harps', 'hp', ['harpRMusic', 'harpLMusic'])] + STRINGS),
    'waterspout': dict(title='Waterspout', parts=[
        ('Horns 1-4', 'hn', ['hnAMusic']), ('Horns 5-8', 'hn', ['hnBMusic']), ('Trombones', 'tbn', ['tbnMusic']),
        ('Bass Trombones', 'btbn', ['btbnMusic']), ('Tubas', 'tba', ['tubaMusic']), ('Timpani', 'timp', ['timpMusic']),
        ('Wood Block high', 'wbh', ['tickMusic']), ('Wood Block low', 'wbl', ['tickMusic']),
        ('Bass Drum', 'bd', ['drumsMusic']), ('Taiko', 'taiko', ['drumsMusic']), ('Tam-tam', 'tamt', ['drumsMusic']),
        ('Organ', 'org', ['orgRMusic', 'orgLMusic', 'orgPMusic']), ('Piano', 'pno', ['pnoRMusic', 'pnoLMusic']),
        ('Synthesizer', 'synth', ['synthMusic']),
        ('Sopranos', 'sop', ['chWMusic'], 'top'), ('Altos', 'alt', ['chWMusic'], 'bottom'),
        ('Tenors', 'ten', ['chMMusic'], 'top'), ('Basses', 'bas', ['chMMusic'], 'bottom'),
        ('Solo Cello', 'vcsolo', ['soloMusic'])] + STRINGS[:4] + [('Contrabasses', 'cb', ['dbMusic'])]),
}
ART = {'acc': [articulations.Accent], 'st': [articulations.Staccato], 'ten': [articulations.Tenuto],
       'mar': [articulations.StrongAccent], 'port': [articulations.Tenuto, articulations.Staccato],
       'stmo': [articulations.Staccatissimo], 'flag': [articulations.Harmonic], 'stopped': [articulations.Stopped]}
TREM = {8: 1, 16: 2, 32: 3, 64: 4}


def staff(voices, nbars, bl, transp=0, drums=None, pick=None, rest_voice_hidden=True):
    """voices: {v: [Ev]} -> (measures, spanners). bl = bar length in quarter notes."""
    measures = [stream.Measure(number=i + 1) for i in range(nbars)]
    multi = len(voices) > 1
    vstreams = {}
    if multi:
        for vi, v in enumerate(sorted(voices)):
            for i, m in enumerate(measures):
                vs = stream.Voice(id=str(vi + 1)); m.insert(0, vs); vstreams[(v, i)] = vs
    spans = []
    for v, evs in voices.items():
        hair = None; last = None; tie_in = set(); gliss = None
        for ev in evs:
            ps = sorted(set(p + transp for p in ev.pitches))
            if drums is not None:
                ps = [60] if ev.drum and set(ev.drum.split()) & drums else []
            if pick and len(ps) > 1:
                ps = [ps[-1]] if pick == 'top' else [ps[0]]
            a = ev.start * 4; end = a + ev.dur * 4; pieces = []
            while a < end:
                b = int(a // bl); e = min(end, (b + 1) * bl); pieces.append((b, a - b * bl, e - a)); a = e
            first = None; made = []
            for k, (b, off, d) in enumerate(pieces):
                if b >= nbars: break
                if ps:
                    el = note.Note(midi=ps[0], quarterLength=d) if len(ps) == 1 else chord.Chord([note.Note(midi=p) for p in ps], quarterLength=d)
                    notes = [el] if len(ps) == 1 else list(el.notes)
                    for n in notes:
                        inc = (k > 0) or (k == 0 and n.pitch.midi in tie_in)
                        out = (k < len(pieces) - 1) or ev.tie
                        if inc or out:
                            n.tie = tie.Tie('continue' if inc and out else ('stop' if inc else 'start'))
                    if ev.trem:
                        tr = expressions.Tremolo(); tr.numberOfMarks = TREM.get(ev.trem, 3); el.expressions.append(tr)
                else:
                    el = note.Rest(quarterLength=d)
                    if (ev.skip or drums is not None) and multi and v != min(voices):
                        el.style.hideObjectOnPrint = True
                tgt = vstreams[(v, b)] if multi else measures[b]
                tgt.insert(off, el); made.append(el)
                if k == 0:
                    first = el
                    for dy in ev.dyns:
                        measures[b].insert(off, dynamics.Dynamic(dy))
                    for tx in ev.texts:
                        te = expressions.TextExpression(tx); te.style.fontStyle = 'italic'; measures[b].insert(off, te)
            if not made:
                continue
            tie_in = set(ps) if ev.tie else set()
            if ps:
                for a_ in ev.arts:
                    for cls in ART.get(a_, []):
                        made[0].articulations.append(cls())
                if 'fermata' in ev.arts: made[-1].expressions.append(expressions.Fermata())
                if 'arp' in ev.arts and len(ps) > 1: made[0].expressions.append(expressions.ArpeggioMark())
                if gliss is not None:
                    spans.append(spanner.Glissando(gliss, made[0])); gliss = None
                if 'gliss' in ev.arts: gliss = made[-1]
            # hairpins: a dynamic or \! on this note ends the running one at the note before; \< \> start one here
            if hair and (ev.dyns or '!' in ev.hair or '<' in ev.hair or '>' in ev.hair):
                kind, start = hair
                endn = last if last is not None else start
                spans.append((dynamics.Crescendo if kind == '<' else dynamics.Diminuendo)(start, endn)); hair = None
            for h in ev.hair:
                if h in '<>': hair = (h, made[0])
            last = made[-1]
        if hair:
            spans.append((dynamics.Crescendo if hair[0] == '<' else dynamics.Diminuendo)(hair[1], last))
    return measures, spans


def best_clef(voices, transp, kind):
    if kind == 'va': return clef.AltoClef()
    if len(K[kind]) > 2: return clef.PercussionClef()
    ps = [p + transp for evs in voices.values() for e in evs for p in e.pitches]
    if not ps: return clef.TrebleClef()
    mean = sum(ps) / len(ps)
    return clef.TrebleClef() if mean >= 60 else clef.BassClef()


def build(piece):
    cfg = PIECES[piece]
    ly = Ly(SRC / piece / f'{piece}.ly')
    for name, (mode, body) in cfg.get('extra', {}).items():
        r = Reader(tokens(body), mode, ly.defs); r.length = r.music(F(0), 0); ly.vars[name] = r
    num, den = cfg.get('time') or ly.time
    bl = F(4 * num, den)
    total = max(r.length for r in ly.vars.values()) * 4
    nbars = int(-(-total // bl))
    tempi = [(p, b, t) for p, b, t in ly.tempi] or [(F(0), F(cfg['bpm']), None)]
    sc = stream.Score(); sc.insert(0, metadata.Metadata(title=cfg['title'], composer='Overscored'))
    sounds = {}; drum_pitch = {}; first_part = None
    for spec in cfg['parts']:
        name, kind, names = spec[:3]; pick = spec[3] if len(spec) > 3 else None
        k = K[kind]; drums = k[3] if len(k) > 3 else None
        group = []
        for j, vn in enumerate(names):
            r = ly.vars[vn]; transp = cfg.get('transp', {}).get(vn, 0)
            p = (stream.PartStaff if len(names) > 1 else stream.Part)(id=re.sub(r'\W', '', name) + (str(j + 1) if len(names) > 1 else ''))
            ins = k[0](); ins.partName = name; ins.instrumentName = name; ins.partAbbreviation = name[:5] + '.'
            if drums: ins.percMapPitch = k[2]; ins.inGMPercMap = True
            p.insert(0, ins)
            ms, sp = staff(r.voices, nbars, bl, transp, drums, pick)
            ms[0].insert(0, best_clef(r.voices, transp, kind)); ms[0].insert(0, meter.TimeSignature(f'{num}/{den}'))
            for m in ms: p.append(m)
            for s in sp: p.insert(0, s)
            sc.insert(0, p); group.append(p)
            if first_part is None: first_part = p
        if len(group) > 1:
            sc.insert(0, layout.StaffGroup(group, name=name, symbol='brace'))
        if k[1]: sounds[name] = k[1]
        if drums: drum_pitch[name] = k[2]
    # tempo marks: exactly those of the LilyPond MIDI, in quarter notes per minute
    for pos, bpm, txt in tempi:
        q = pos * 4; b = int(q // bl); off = q - b * bl
        m = first_part.getElementsByClass(stream.Measure)[b]
        if bpm:
            mm = tempo.MetronomeMark(text=txt, number=float(bpm), referent=note.Note(type='quarter'))
            m.insert(off, mm)
        elif txt:
            te = expressions.TextExpression(txt); te.style.fontWeight = 'bold'; m.insert(off, te)
    return sc, sounds, drum_pitch, ly, tempi, nbars, bl


def write_xml(sc, path, sounds):
    sc.atSoundingPitch = True
    sc.write('musicxml', str(path))
    s = path.read_text(encoding='utf-8')
    def rep(m):
        blk = m.group(0); name = re.search(r'<part-name>([^<]*)', blk).group(1)
        if name in sounds and '<instrument-sound>' not in blk:
            blk = re.sub(r'(<instrument-name>[^<]*</instrument-name>)', rf'\1<instrument-sound>{sounds[name]}</instrument-sound>', blk, count=1)
        return blk
    path.write_text(re.sub(r'<score-part .*?</score-part>', rep, s, flags=re.S), encoding='utf-8')


def technique(txt):
    t = txt.lower()
    if t.startswith('pizz'): return 'pizzicato'
    if t.startswith('arco') or t.startswith('ord'): return 'natural'
    if 'senza sord' in t or 'ohne dämpfer' in t: return 'open'
    if 'con sord' in t or 'mit dämpfer' in t: return 'mute'
    return None


def fix_mscz(mscz, drum_pitch):
    """playing techniques from text, drum notes onto MuseScore's drum map, fermatas without extra time"""
    TPC = {0: 14, 1: 21, 2: 16, 3: 11, 4: 18, 5: 13, 6: 20, 7: 15, 8: 10, 9: 17, 10: 12, 11: 19}
    tmp = mscz.with_suffix('.tmp'); report = {}
    with zipfile.ZipFile(mscz) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for it in zi.infolist():
            data = zi.read(it.filename)
            if it.filename.endswith('.mscx'):
                s = data.decode('utf-8')
                n = 0
                def rep(m):
                    nonlocal n
                    tt = technique(re.sub(r'<[^>]+>', '', m.group(2)).strip())
                    if tt:
                        n += 1
                        return f'<PlayTechAnnotation>{m.group(1)}<playTechType>{tt}</playTechType>\n<text>{m.group(2)}</text>\n</PlayTechAnnotation>'
                    return m.group(0)
                s = re.sub(r'<StaffText>(\s*<eid>[^<]*</eid>\s*)<text>(.*?)</text>\s*</StaffText>', rep, s, flags=re.S)
                report['techniques'] = n
                # MuseScore picks the first instrument with a sound id; two of those have no Muse Sounds voice
                for old, new in (('traverso', 'flute'), ('contralto', 'alto')):
                    s = s.replace(f'<Instrument id="{old}">', f'<Instrument id="{new}">')
                # staff ids of drum parts, by track name
                staff_pitch = {}; sid = 0
                for part in re.findall(r'<Part id="\d+">.*?</Part>', s, flags=re.S):
                    tn = re.search(r'<trackName>([^<]*)', part); nst = len(re.findall(r'<Staff>', part))
                    if tn and tn.group(1) in drum_pitch:
                        have = [int(x) for x in re.findall(r'<Drum pitch="(\d+)">', part)]
                        want = drum_pitch[tn.group(1)]
                        pitch = want if want in have else (have[0] if have else want)
                        report.setdefault('drums', []).append((tn.group(1), pitch, have))
                        for k in range(nst): staff_pitch[str(sid + k + 1)] = pitch
                    sid += nst
                def drum_staff(m):
                    sid = m.group(1)
                    if sid not in staff_pitch: return m.group(0)
                    p = staff_pitch[sid]
                    body = re.sub(r'<pitch>\d+</pitch>', f'<pitch>{p}</pitch>', m.group(2))
                    body = re.sub(r'<tpc>-?\d+</tpc>', f'<tpc>{TPC[p % 12]}</tpc>', body)
                    body = re.sub(r'<tpc2>-?\d+</tpc2>', f'<tpc2>{TPC[p % 12]}</tpc2>', body)
                    return f'<Staff id="{sid}">{body}</Staff>'
                score_start = s.index('<Staff id="1">', s.rindex('</Part>'))
                s = s[:score_start] + re.sub(r'<Staff id="(\d+)">(.*?)</Staff>', drum_staff, s[score_start:], flags=re.S)
                report['drum staves'] = len(staff_pitch)
                # fermatas: the LilyPond MIDI gave them no time, so neither do we
                nf = 0
                def ferm(m):
                    nonlocal nf; nf += 1
                    body = re.sub(r'\s*<timeStretch>[^<]*</timeStretch>', '', m.group(1))
                    return f'<Fermata>{body}<timeStretch>1</timeStretch>\n</Fermata>'
                s = re.sub(r'<Fermata>(.*?)</Fermata>', ferm, s, flags=re.S)
                report['fermatas'] = nf
                data = s.encode('utf-8')
            zo.writestr(it, data)
    shutil.move(tmp, mscz)
    return report


def ms(*args):
    r = subprocess.run([MS, *map(str, args)], capture_output=True, text=True, timeout=3600)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:]); raise SystemExit(f'MuseScore failed: {args}')


def lilypond_midi(piece):
    """LilyPond's own MIDI of the piece, OUT/<piece>-ly.mid: check.py compares against it and master_ms.py times Ring's duck from it."""
    exe = shutil.which('lilypond')
    if not exe:
        import lilypond; exe = str(lilypond.executable())
    base = OUT / f'{piece}-ly'
    subprocess.run([exe, '-s', '-o', str(base), str(SRC / piece / f'{piece}.ly')], check=True)
    for ext in ('.mid', '.midi'):
        if base.with_suffix(ext).exists() and ext != '.mid': base.with_suffix(ext).replace(base.with_suffix('.mid'))
    for f in (base.with_suffix('.pdf'),): f.unlink(missing_ok=True)


def main(piece, audio=True):
    OUT.mkdir(parents=True, exist_ok=True)
    lilypond_midi(piece)
    sc, sounds, drum_pitch, *_ = build(piece)
    xml = OUT / f'{piece}.musicxml'; write_xml(sc, xml, sounds)
    mscz = OUT / f'{piece}.mscz'; ms('-o', mscz, xml)
    print(piece, fix_mscz(mscz, drum_pitch))
    ms('-o', OUT / f'{piece}.mid', mscz)
    if audio:
        ms('-o', OUT / f'{piece}-raw.wav', '--sound-profile', 'Muse Sounds', mscz)
        print('rendered', OUT / f'{piece}-raw.wav')


if __name__ == '__main__':
    main(sys.argv[1], '--no-audio' not in sys.argv)
