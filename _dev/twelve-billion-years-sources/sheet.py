"""The engraved score of the new cut, for the page in sheet/ that follows the music (after the Overscored player): python sheet.py

For each part: takes out/<name>.mscz as MuseScore made it from the score code, sets the page (A3, staves that rest are hidden, short instrument names, a heading),
engraves it once more from the score code with the harp on two staves (the played file has it on one), lets MuseScore write the pages as SVG, the score as PDF and the position of every bar (.mpos), and builds sheet/score.json:
{ parts: [ { id, no, tab, title, where, text, cues, facts, pages, ratio, duration, bars: [[seconds, page, x0, y0, x1, y1], ...] } ] }, the bar boxes as fractions of the page.
"""
import importlib, json, pathlib, re, shutil, subprocess, sys, zipfile
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from tbykit import rx                                          # tbykit finds rockorch/rx.py

HERE = pathlib.Path(__file__).parent; OUT = HERE / 'out'; SHEET = HERE / 'sheet'; BUILD = SHEET / 'build'
W_IN, H_IN, MARGIN, SPATIUM = 11.69, 16.54, 0.45, 1.35         # A3 upright; inches, and the staff space in mm
SHORT = {'Flutes': 'Fl.', 'Oboes': 'Ob.', 'Clarinets': 'Cl.', 'Bass Clarinet': 'B. Cl.', 'Bassoons': 'Bsn.', 'Horns': 'Hn. 1.2', 'Horns 3.4': 'Hn. 3.4', 'Trumpets': 'Tpt.',
         'Trombones': 'Tbn.', 'Tuba': 'Tba.', 'Timpani': 'Timp.', 'Crash Cymbals': 'Cym.', 'Bass Drum': 'B. D.', 'Tam-tam': 'T.-t.', 'Celesta': 'Cel.', 'Harp': 'Hp.',
         'Sopranos': 'S.', 'Altos': 'A.', 'Tenors': 'T.', 'Basses': 'B.', 'Solo Violoncello': 'Vc. solo', 'Violins 1': 'Vln. I', 'Violins 2': 'Vln. II', 'Violas': 'Vla.',
         'Violoncellos': 'Vc.', 'Contrabasses': 'Cb.'}
STYLE = {'pageWidth': W_IN, 'pageHeight': H_IN, 'pagePrintableWidth': round(W_IN - 2 * MARGIN, 4), 'pageEvenLeftMargin': MARGIN, 'pageOddLeftMargin': MARGIN,
         'pageEvenTopMargin': MARGIN, 'pageEvenBottomMargin': MARGIN, 'pageOddTopMargin': MARGIN, 'pageOddBottomMargin': MARGIN, 'spatium': SPATIUM,
         'staffDistance': 5, 'hideEmptyStaves': 1, 'dontHideStavesInFirstSystem': 0, 'measureNumberInterval': 1, 'showMeasureNumberOne': 1}

PARTS = [
 dict(mod='m0_signal', id='signal', no='Prologue', tab='Signal', title='Prologue: Signal', where='The cold open of the film · 5 bars · 20 seconds',
      text=['One note, a high A, once a second: the signal of Sputnik, heard before anything else exists. The whole piece hangs on this note. The theme begins on it, the ice of the fourth part is this A held still, and the fourth part ends with it alone.',
            'When the film\'s clock starts to run back, the A falls an octave a beat through the orchestra and lands on the low D that the first part begins with.'],
      cues=[[1, 'The launch site blinks three times: three rising harp notes'], [2, 'Lift-off. The A, eleven times, over chords that change under it'],
            [3, 'A distant horn with the first three notes of the theme'], [5, 'The clock runs back: the A falls through five octaves']],
      facts='Flute, clarinets, horn, timpani, celesta, harp and strings.'),
 dict(mod='m1_dust', id='out-of-dust', no='I', tab='Out of dust', title='I. Out of dust', where='Chapter 1 of the film · 30 bars · 1:50',
      text=['A cloud collapses, the Sun lights up, Jupiter and the rocky planets form. A horn finds three notes, A D E, and the harmony darkens under the last one. When the Sun ignites, the whole orchestra and the choir sing the theme those three notes begin, complete, in D major.',
            'The tempo is set so that the ignition falls on a bar line 32.22 seconds in, where the film has it. Every rock that hits Jupiter\'s core is one plucked note.'],
      cues=[[3, 'The blast of a supernova crosses the cloud'], [4, 'The horn: A D E'], [6, 'The disk spins up: violas in eighths, then triplets, then sixteenths'],
            [10, 'The Sun lights up: the theme, complete'], [15, 'Jupiter\'s core: one plucked note for each rock'], [17, 'Gas pours in: two figures turning against each other'],
            [23, 'The forge: Mercury gathers over low eighths'], [28, 'The large impact on Mercury; the orchestra rings on and sinks into the iron chord']],
      facts='Full orchestra, wordless choir, harp, celesta and tam-tam.'),
 dict(mod='m2_violent', id='the-violent-age', no='II', tab='The violent age', title='II. The violent age', where='Chapter 2 of the film · 35 bars · 2:08',
      text=['Theia strikes Earth and the Moon forms from the debris, Uranus is knocked on its side, the giant planets migrate, the first oceans appear. Theia is the loudest music of the first half: E-flat minor over a D in the bass that will not move, with the theme in minor and broken.',
            'The giants migrate as loops of 3, 4, 5 and 7 eighth notes that drift apart like orbits. The oceans arrive as the theme at half speed, a chorale.'],
      cues=[[1, 'Theia approaches: the theme creeps upward in the cellos'], [5, 'The impact'], [6, 'Aftershocks as the debris falls back: drum, low harp, bass clarinet'],
            [8, 'The Moon gathers: flute, harp and celesta'], [13, 'Uranus is hit, late in the third beat'], [14, 'The planet tips over; a tongue of gas rises and falls in the low reeds'],
            [19, 'The giants migrate: four loops of different lengths'], [23, 'Neptune, in D-flat major'], [28, 'The first oceans: a chorale'],
            [31, 'One large impact inside the chorale, which goes on']],
      facts='Full orchestra and wordless choir.'),
 dict(mod='m3_worlds', id='three-worlds', no='III', tab='Three worlds', title='III. Three worlds', where='Chapter 3 of the film · 12 bars · 0:44',
      text=['The slow movement. The first three notes of the theme are heard three times, once for each world, each in another light. Venus has them in the flute, and its last note, F sharp, stays. When the film cuts to Earth, that F sharp is the third of D major. When it cuts to Mars, the F sharp sinks to F and a solo cello plays the whole theme in D minor.',
            'Then the flute carries the three notes up a step, to Venus again. Minor chords creep up by half steps over a low E, each step shorter than the last: a greenhouse that runs away.'],
      cues=[[1, 'Venus: the flute over open fifths on E'], [2, 'Earth, on the fourth beat: horn and clarinet, D major'], [3, 'Mars, on the third beat: solo cello, D minor'],
            [6, 'The flute takes the three notes from the cello'], [10, 'The greenhouse: chords climbing by half steps, faster and faster'], [12, 'The crest. It lies there']],
      facts='Solo cello, flute, clarinet, harp and strings; brass, choir and tam-tam for the greenhouse.'),
 dict(mod='m4_living', id='the-living-planet', no='IV', tab='The living planet', title='IV. The living planet', where='Chapter 4 of the film · 41 bars · 2:26',
      text=['Variations on the three notes. They become the figure of life: first one clarinet, then more and more instruments, each at its own pace. They spread, freeze under a held high A, thaw, and circle Saturn as a ring.',
            'Chicxulub cuts the figures off in the middle of the afternoon. For five seconds the film is black and there is almost nothing: the ringing of a tam-tam and one low C. Then one clarinet finds the figure again. The movement ends with Sputnik: the high A once a second, at the end alone.'],
      cues=[[1, 'Life: one clarinet'], [7, 'Oxygen: bright strings climb; the B turns to B-flat'], [13, 'Snowball Earth: the high A, held'], [17, 'The thaw: one horn with the theme'],
            [20, 'Saturn\'s moon breaks up on the fourth beat'], [21, 'The ring: the theme in E, very high'], [26, 'A late afternoon on Earth'], [29, 'Chicxulub'],
            [31, 'Black: a tam-tam ringing and one low C'], [32, 'One clarinet finds the figure again'], [35, 'Sputnik: the A, once a second']],
      facts='Full orchestra and wordless choir. The last bar has two beats.'),
 dict(mod='m5_after', id='what-comes-after', no='V', tab='What comes after', title='V. What comes after', where='Chapter 5 of the film · 41 bars · 2:34',
      text=['The future. Mars gets a ring. Earth dries out, and the figures of life lose one note after another. For the two galaxies the choir sings the theme at half speed in F, and the tenors follow with the same tune six beats later.',
            'The Sun swells over a rising bass and a quickening pulse. At full size the theme is heard complete for the last time, the largest sound of the piece. Then it is handed from one fading instrument to the next, and when the film cuts to the white dwarf, a very high D stays behind alone.'],
      cues=[[1, 'Mars again: the cello line; Phobos circles in low triplets'], [4, 'Phobos breaks up: soft low brass'], [7, 'Earth dries out: the figures lose their notes'],
            [14, 'Andromeda: sopranos, and the tenors six beats behind'], [21, 'The Sun swells'], [27, 'Venus is swallowed: one hard blow, and what is left sinks into the climb'],
            [29, 'The red giant at full size: the theme, complete'], [34, 'The Sun sheds its shell: a chord that opens from the bottom up'],
            [36, 'The theme, handed from instrument to instrument'], [39, 'The white dwarf: a very high D stays behind']],
      facts='Full orchestra, wordless choir and solo cello.'),
 dict(mod='m6_dust', id='dust', no='Epilogue', tab='Dust', title='Epilogue: Dust', where='The coda of the film · 4 bars · 15 seconds',
      text=['The fifth part ended on the highest D of the piece. This begins on the lowest, the D the first part began with: a cloud like the first one.',
            'The horn finds A D E again and stops there. Nothing darkens under the last note this time, and nothing answers it.'],
      cues=[[1, 'The low D'], [2, 'The horn, on the third beat: A D E'], [4, 'The high A is the last thing to go']],
      facts='Horn, bass clarinet, celesta, harp, choir and strings.'),
]


def engrave(S, p):
    """The same notes as the played file, written out again for reading: the harp's low notes (below middle C) on a bass staff of their own."""
    import tbykit
    rx.KIND['hp2'] = ('Harp', 'pluck.harp', ('F', 4, 0), None)
    sc = S.score(); parts = []
    for part in sc.parts:
        if part.kind != 'hp': parts.append(part); continue
        hi, lo = rx.Part('hp'), rx.Part('hp2')
        for e in part.events:
            a = [x for x in e.pitches if x >= 60]; b = [x for x in e.pitches if x < 60]
            if a: hi.events.append(rx.Ev(e.start, e.dur, a, dict(e.attrs)))
            if b: lo.events.append(rx.Ev(e.start, e.dur, b, {} if a else dict(e.attrs)))
        parts += [x for x in (hi, lo) if x.events]
    xml = BUILD / f"{p['id']}.musicxml"; rx.write(rx.Score(sc.title, sc.bars, sc.tempi, parts, sc.flats), str(xml))
    raw = BUILD / f"{p['id']}-raw.mscz"; rx.ms('-o', raw, xml); rx.fix_mscz(str(raw))
    return raw


def prepare(p, src):
    """A copy of the MuseScore file with the page set up for reading."""
    dst = BUILD / f"{p['id']}.mscz"
    z = zipfile.ZipFile(src); files = {n: z.read(n) for n in z.namelist()}; z.close()
    name = next(n for n in files if n.endswith('.mscx')); s = files[name].decode('utf-8')
    if s.count('<longName>Violoncellos</longName>') == 2:        # the first of two is the solo cello
        i = s.index('<longName>Violoncellos</longName>'); j = s.index('</Instrument>', i)
        s = s[:s.rindex('<Part ', 0, i)] + s[s.rindex('<Part ', 0, i):j].replace('Violoncellos', 'Solo Violoncello') + s[j:]
    s = re.sub(r'<longName>([^<]*)</longName>', lambda m: m.group(0) + f'\n        <shortName>{SHORT.get(m.group(1), "")}</shortName>', s)
    s = s.replace('<followText>1</followText>', '<followText>0</followText>')          # the tempo marks as whole numbers; the tempo itself stays
    s = re.sub(r'(</sym> = )(\d+\.\d+)(</text>)', lambda m: m.group(1) + str(round(float(m.group(2)))) + m.group(3), s)
    head = f"<text>{p['title']}</text>\n          </Text>\n        <Text>\n          <style>subtitle</style>\n          <text>Twelve billion years</text>\n          </Text>\n" \
           f"        <Text>\n          <style>composer</style>\n          <text>Claude, 2026</text>\n          </Text>"
    old = re.search(r'<text>[^<]*</text>\s*</Text>(?=\s*</VBox>)', s); assert old, 'no heading'
    s = s[:old.start()] + head + s[old.end():]
    files[name] = s.encode('utf-8')
    st = files['score_style.mss'].decode('utf-8')
    for k, v in STYLE.items():
        st, n = re.subn(rf'<{k}>[^<]*</{k}>', f'<{k}>{v}</{k}>', st); assert n == 1, k
    files['score_style.mss'] = st.encode('utf-8')
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as z:
        for n, b in files.items(): z.writestr(n, b)
    return dst


def slim(svg):
    """One decimal is enough at these sizes (1200 units to the inch)."""
    return re.sub(r'(\d+\.\d)\d+', r'\1', svg)


def main():
    shutil.rmtree(BUILD, ignore_errors=True); BUILD.mkdir(parents=True)
    for d in ('pages', 'audio', 'pdf'):
        shutil.rmtree(SHEET / d, ignore_errors=True); (SHEET / d).mkdir()
    data = []
    for p in PARTS:
        S = importlib.import_module(p['mod']).build(); mscz = prepare(p, engrave(S, p))
        for ext in ('svg', 'mpos', 'pdf'): rx.ms('-o', BUILD / f"{p['id']}.{ext}", mscz)
        pages = sorted(BUILD.glob(f"{p['id']}-*.svg"), key=lambda f: int(f.stem.rsplit('-', 1)[1]))
        for i, f in enumerate(pages, 1):
            (SHEET / 'pages' / f"{p['id']}-{i:02d}.svg").write_text(slim(f.read_text(encoding='utf-8')), encoding='utf-8')
        shutil.copyfile(BUILD / f"{p['id']}.pdf", SHEET / 'pdf' / f"{PARTS.index(p)}-{p['id']}.pdf")
        shutil.copyfile(OUT / f"{p['mod']}.mp3", SHEET / 'audio' / f"{p['id']}.mp3")
        mp = (BUILD / f"{p['id']}.mpos").read_text(encoding='utf-8')
        el = re.findall(r'<element id="(\d+)" x="([\d.]+)" y="([\d.]+)" sx="([\d.]+)" sy="([\d.]+)" page="(\d+)"', mp)
        assert len(el) == S.bars, (p['id'], len(el), S.bars)
        k = 14400                                              # .mpos counts 14400 units to the inch
        bars = [[round(S.sec(b + 1), 3), int(pg) + 1, round(float(x) / k / W_IN, 4), round(float(y) / k / H_IN, 4),
                 round((float(x) + float(sx)) / k / W_IN, 4), round((float(y) + float(sy)) / k / H_IN, 4)] for b, (_, x, y, sx, sy, pg) in enumerate(el)]
        assert bars[0][1] == 1, (p['id'], 'the first system does not fit under the heading')
        d = {k_: p[k_] for k_ in ('id', 'no', 'tab', 'title', 'where', 'text', 'cues', 'facts')}
        d.update(pages=len(pages), ratio=round(H_IN / W_IN, 4), duration=round(S.seconds(), 3), bars=bars)
        data.append(d)
        size = sum(f.stat().st_size for f in (SHEET / 'pages').glob(p['id'] + '-*.svg')) / 1e6
        print(f"{p['title']:<24} {S.bars:>3} bars  {len(pages):>2} pages  {size:5.1f} MB of pages")
    (SHEET / 'score.json').write_text(json.dumps({'parts': data}, ensure_ascii=False, separators=(',', ':')).replace('},{"id"', '},\n{"id"'), encoding='utf-8')
    print('pages in all:', sum(d['pages'] for d in data), '| seconds in all:', round(sum(d['duration'] for d in data), 1))


if __name__ == '__main__':
    main()
