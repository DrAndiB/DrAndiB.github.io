"""Ballad swell, the full song (about 3:25). A minor at 72 bpm; the last chorus and the coda a tone higher, in B minor.

 bars  1-4   intro: piano arpeggios, the cellos play the tune
 bars  5-12  verse 1: voice and piano; cellos and violas come in halfway
 bars 13-20  chorus 1: the strings join, a horn underneath
 bars 21-24  the swell: drums, guitars, choir and the violins' tune, the moment from the sketch
 bars 25-32  verse 2: voice, piano, bass and a quiet beat
 bars 33-40  chorus 2: the whole band, strings, horns and a humming choir
 bars 41-48  bridge: half-time, building to a drum roll
 bars 49-56  last chorus, up a tone, everything
 bars 57-60  coda: piano and cellos alone, the voice sings "come home" once more, slowing to the end
"""
from rx import Part, Score
from sketches import n, N, pw
from doom import Kit

KINDS = ['pno', 'egtr', 'ebass', 'kit', 'ob', 'hn', 'tpt', 'tbn', 'timp', 'cym',
         'sop', 'alt', 'ten', 'bas', 'vn1', 'vn2', 'va', 'vc', 'cb']
BARS = 60
TEMPI = [(0, 72), (232, 66), (236, 58)]
STRINGS = ('vn1', 'vn2', 'va', 'vc', 'cb')


def T(bar, beat=1): return (bar - 1) * 4 + (beat - 1)


# chords in A minor: a root between E2 and Eb3, and the intervals above it
CH = {'Am': ('A2', (0, 3, 7)), 'F': ('F2', (0, 4, 7)), 'C': ('C3', (0, 4, 7)), 'G': ('G2', (0, 4, 7)),
      'Dm': ('D3', (0, 3, 7)), 'E': ('E2', (0, 4, 7))}
INTRO = ['Am', 'F', 'Dm', 'E']
VERSE = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E']
CHORUS = ['F', 'G', 'C', 'Am', 'F', 'G', 'E', 'E']
LAST = ['F', 'G', 'C', 'Am', 'F', 'G', 'E', 'Am']
BRIDGE = ['Dm', 'Am', 'F', 'C', 'Dm', 'Am', 'F', 'E']
CODA = ['F', 'Dm', 'E', 'Am']


def root(c, s=0): return n(CH[c][0]) + s


def tone(c, target, s=0):
    """the chord tone nearest to a target pitch"""
    pcs = {(root(c, s) + i) % 12 for i in CH[c][1]}
    return min((p for p in range(target - 6, target + 7) if p % 12 in pcs), key=lambda p: (abs(p - target), p))


def arp(c, s=0):
    r = root(c, s); th = CH[c][1][1]
    return [r, r + 7, r + 12, r + 12 + th, r + 19, r + 12 + th, r + 12, r + 7]


# ---------------------------------------------------------------- the voice
# (duration in beats, pitch or None for a rest, syllable); '+' carries a word on to the next note
V1 = [[(.5, 'C4', 'I'), (1.5, 'E4', 'left'), (.5, 'E4', 'a'), (1, 'A4', 'light'), (.5, 'G4', 'in'), (.5, 'E4', 'the'),
       (1, 'G4', 'window'), (1.5, 'F4', '+'), (1, None, '')],
      [(.5, 'C4', 'I'), (1.5, 'E4', 'left'), (.5, 'E4', 'the'), (1, 'A4', 'door'), (.5, 'G4', 'open'), (.5, 'E4', '+'),
       (2.5, 'D4', 'wide'), (1, None, '')],
      [(.5, 'E4', 'the'), (1, 'A4', 'road'), (.5, 'A4', 'was'), (1.5, 'C5', 'white'), (.5, 'B4', 'and'), (.5, 'A4', 'the'),
       (1, 'A4', 'wind'), (.5, 'G4', 'was'), (1.5, 'A4', 'cold'), (.5, None, '')],
      [(.25, 'E4', 'but'), (.25, 'E4', 'the'), (1.5, 'A4', 'flame'), (.5, 'G4', 'was'), (1.5, 'F4', 'burning'), (.5, 'E4', '+'),
       (3, 'E4', 'bright'), (1, None, '')]]
V2_WORDS = [['The', 'years', 'ran', 'by', 'like', 'a', 'river', '+'],
            ['the', 'walls', 'grew', 'quiet', '+', 'and', 'grey'],
            ['I', 'sang', 'your', 'name', 'to', 'the', 'silent', '+', 'room'],
            ['and', 'I', 'never', '+', 'looked', 'away', '+']]
CH_MEL = [[(.5, 'A4', 'Come'), (1.5, 'C5', 'home'), (.5, 'A4', 'come'), (1.5, 'D5', 'home'), (.5, 'D5', 'through'), (.5, 'C5', 'the'),
           (2.5, 'B4', 'snow'), (.5, None, '')],
          [(1, 'E5', 'follow'), (.5, 'D5', '+'), (.5, 'C5', 'the'), (1.5, 'E5', 'light'), (.5, 'D5', 'that'), (.5, 'C5', 'I'),
           (2.5, 'A4', 'hold'), (1, None, '')],
          [(1, 'C5', 'all'), (.5, 'C5', 'of'), (.5, 'B4', 'the'), (1.5, 'A4', 'miles'), (.5, 'B4', 'between'), (1.5, 'D5', '+'),
           (1, 'B4', 'us'), (1, None, '')],
          [(.5, 'C5', 'fall'), (.5, 'B4', 'away'), (2.5, 'E5', '+'), (.5, 'D5', 'when'), (.5, 'C5', "you're"), (3, 'B4', 'home'), (1, None, '')]]
CH_END = [(.5, 'C5', 'fall'), (.5, 'B4', 'away'), (2.5, 'E5', '+'), (.5, 'D5', 'welcome'), (.5, 'C5', '+'), (4, 'A4', 'home')]
BR_MEL = [[(1, 'D4', 'Long'), (.5, 'F4', 'is'), (.5, 'G4', 'the'), (1.5, 'A4', 'road'), (.25, 'G4', 'and'), (.25, 'F4', 'the'),
           (1, 'C5', 'night'), (.5, 'B4', 'is'), (2, 'A4', 'deep'), (.5, None, '')],
          [(1, 'F4', 'cold'), (.5, 'A4', 'is'), (.5, 'C5', 'the'), (1.5, 'A4', 'wind'), (.25, 'G4', 'on'), (.25, 'F4', 'the'),
           (3, 'G4', 'hill'), (1, None, '')],
          [(1, 'A4', 'look'), (.5, 'A4', 'for'), (.5, 'A4', 'the'), (1, 'D5', 'window'), (1, 'C5', '+'),
           (1, 'C5', 'look'), (.5, 'C5', 'for'), (.5, 'B4', 'the'), (1.5, 'E5', 'flame')],
          [(.5, 'E5', "I'm"), (1, 'F5', 'waiting'), (.5, 'E5', '+'), (1.5, 'C5', 'here'), (.5, 'D5', 'for'), (.5, 'C5', 'you'),
           (3, 'B4', 'still'), (1, None, '')]]
CODA_MEL = [(1, 'B4', 'come'), (4, 'A4', 'home')]

LYRICS = [('Verse 1', ['I left a light in the window,', 'I left the door open wide,', 'the road was white and the wind was cold,',
                       'but the flame was burning bright.']),
          ('Chorus', ['Come home, come home through the snow,', 'follow the light that I hold,', 'all of the miles between us',
                      "fall away when you're home."]),
          ('Verse 2', ['The years ran by like a river,', 'the walls grew quiet and grey,', 'I sang your name to the silent room',
                       'and I never looked away.']),
          ('Bridge', ['Long is the road and the night is deep,', 'cold is the wind on the hill,', 'look for the window, look for the flame,',
                      "I'm waiting here for you still."]),
          ('Last chorus', ['Come home, come home through the snow,', 'follow the light that I hold,', 'all of the miles between us',
                           'fall away, welcome home.']),
          ('Coda', ['Come home.'])]


def vocal():
    """every sung note: (start in quarters, duration, MIDI pitch, syllable)"""
    out = []

    def put(t, items, s=0, words=None):
        k = 0
        for d, p, w in items:
            if p:
                out.append((t, d, n(p) + s, words[k] if words else w)); k += 1
            t += d
        return t

    t = T(5) - .5
    for line in V1: t = put(t, line)
    t = T(25) - .5
    for line, w in zip(V1, V2_WORDS): t = put(t, line, words=w)
    for bar in (13, 33):
        t = T(bar)
        for line in CH_MEL: t = put(t, line)
    t = T(41)
    for line in BR_MEL: t = put(t, line)
    t = T(49)
    for line in CH_MEL[:3] + [CH_END]: t = put(t, line, 2)
    put(T(59, 4), CODA_MEL, 2)
    return sorted(out)


# ---------------------------------------------------------------- the band and orchestra
MEL = []                # (part, event) of every melody note, for the balance check


def build():
    MEL.clear()
    P = {k: Part(k) for k in KINDS}; K = Kit()
    first = {}

    def add(k, t, d, pitches, dyn=None, **a):
        """add a note; a dynamic is written only where it changes"""
        if dyn and first.get(k) != dyn: a['dyn'] = dyn; first[k] = dyn
        P[k].add(t, d, pitches if isinstance(pitches, list) else [pitches], **a)

    def line(k, t, notes, s=0, dyn=None, **a):
        for i, (d, x) in enumerate(notes):
            add(k, t, d, [n(x) + s], dyn if i == 0 else None, **(a if i == 0 else {})); t += d

    def piano(bar, chords, s=0, dyn='mp'):
        for b, c in enumerate(chords):
            for i, p in enumerate(arp(c, s)): add('pno', T(bar + b) + i * .5, .5, [p], dyn if b == 0 and i == 0 else None)

    def pads(bar, chords, voices, s=0, dyn='mp', **a):
        """voices: {part: target pitch}, or (target, offset) for the root an octave or two below"""
        for k, tg in voices.items():
            for b, c in enumerate(chords):
                p = root(c, s) + tg[1] if isinstance(tg, tuple) else tone(c, tg, s)
                add(k, T(bar + b), 4, [p], dyn if b == 0 else None, **(a if b == 0 else {}))

    def gtr(bar, chords, s=0, dyn='f', pattern=((0, 1.5), (1.5, 1.5), (3, 1))):
        for b, c in enumerate(chords):
            r = root(c, s); g = r if r >= 40 else r + 12; rb = r - 12 if r - 12 >= 28 else r
            for o, d in pattern:
                add('egtr', T(bar + b) + o, d, pw(g), dyn if b == 0 and o == 0 else None)
                add('ebass', T(bar + b) + o, d, [rb], dyn if b == 0 and o == 0 else None)

    def melody(k, a, z, sh=0, dyn=None, last=None):
        """the sung line, played: repeated notes that were there only for the words are tied into one"""
        m = []
        for t, d, p, w in vocal():
            if not a <= t < z: continue
            if m and m[-1][2] == p and abs(m[-1][0] + m[-1][1] - t) < 1e-9: m[-1][1] += d
            else: m.append([t, d, p])
        for i, (t, d, p) in enumerate(m):
            add(k, t, d, [p + sh], dyn if i == 0 else None, **(last if last and i == len(m) - 1 else {}))
            MEL.append((k, P[k].events[-1]))

    hook_lo = [(2, 'A3'), (1, 'C4'), (1, 'B3'), (2, 'A3'), (1, 'G3'), (1, 'F3'), (2, 'F3'), (1, 'E3'), (1, 'D3'), (2, 'E3'), (1.5, 'G#3')]

    # ============================================================ intro, bars 1-4
    piano(1, INTRO, dyn='mp')
    line('vc', T(1), hook_lo, dyn='mp')

    # ============================================================ verse 1, bars 5-12
    piano(5, VERSE, dyn='mp')
    melody('vc', T(5) - .5, T(13), dyn='mf')
    pads(9, VERSE[4:], {'cb': (0, -12), 'va': 57}, dyn='p')

    # ============================================================ chorus 1, bars 13-20
    piano(13, CHORUS, dyn='mf')
    melody('vn1', T(13), T(21), dyn='mf')
    pads(13, CHORUS, {'vn2': 66, 'va': 60, 'vc': (0, 0), 'cb': (0, -12)}, dyn='mp')
    pads(17, CHORUS[4:], {'hn': 60}, dyn='mp')
    for i, h in enumerate(['tom1', 'tom1', 'tom2', 'tom2', 'ftom', 'ftom', 'ftom2', 'ftom2']):
        K.hit(T(20, 3) + i * .25, h, **({'dyn': 'mf', 'wedge': '<'} if i == 0 else {}))
    add('timp', T(20), 4, N('E2'), 'p', trem=3, wedge='<', wedge_end=True)

    # ============================================================ the swell, bars 21-24 (from the sketch)
    piano(21, INTRO, dyn='f')
    gtr(21, INTRO, dyn='ff', pattern=((0, 4),))
    for b in range(4):
        for i in range(8): K.hit(T(21 + b) + i * .5, 'hat', *(['kick'] if i in (0, 3, 5) else []), *(['snare'] if i in (2, 6) else []),
                                 *(['crash'] if i == 0 and b in (0, 2) else []), **({'dyn': 'ff'} if b == 0 and i == 0 else {}))
    line('vn1', T(21), [(2, 'A5'), (1, 'B5'), (1, 'C6'), (4, 'A5'), (2, 'F5'), (1, 'E5'), (1, 'D5'), (4, 'E5')], dyn='ff')
    line('vn2', T(21), [(2, 'A4'), (1, 'B4'), (1, 'C5'), (4, 'A4'), (2, 'F4'), (1, 'E4'), (1, 'D4'), (4, 'E4')], dyn='f')
    pads(21, INTRO, {'va': 64, 'vc': (0, 0), 'cb': (0, -12)}, dyn='f')
    line('hn', T(21), [(4, 'E4'), (4, 'F4'), (2, 'F4'), (2, 'A4'), (4, 'G#4')], dyn='f')
    for k, ps in {'sop': ['E5', 'F5', 'F5', 'E5'], 'alt': ['C5', 'C5', 'D5', 'B4'], 'ten': ['A3', 'A3', 'A3', 'G#3'],
                  'bas': ['A2', 'F2', 'D3', 'E2']}.items():
        line(k, T(21), [(4, x) for x in ps], dyn='f')
    add('timp', T(24), 4, N('E2'), 'mf', trem=3, wedge='>', wedge_end=True)
    add('cym', T(21), 1, ['x'], 'f')

    # ============================================================ verse 2, bars 25-32
    piano(25, VERSE, dyn='mp')
    pads(25, VERSE, {'va': 57, 'vc': (0, 0)}, dyn='p')
    pads(29, VERSE[4:], {'vn2': 76}, dyn='pp')
    melody('ob', T(25) - .5, T(33), dyn='mf')
    for b, c in enumerate(VERSE):
        r = root(c); add('ebass', T(25 + b), 4, [r - 12 if r - 12 >= 28 else r], 'mp')
        for i in range(8):
            K.hit(T(25 + b) + i * .5, 'hatp' if i % 2 == 0 else 'hat', *(['kick'] if i in (0, 5) else []), *(['rim'] if i in (2, 6) else []),
                  **({'dyn': 'mp'} if b == 0 and i == 0 else {}))
    for i, h in enumerate(['snare', 'snare', 'tom1', 'tom2', 'ftom', 'ftom', 'ftom2', 'ftom2']):
        K.hit(T(32, 3) + i * .25, h, **({'dyn': 'mf', 'wedge': '<'} if i == 0 else {}))

    # ============================================================ chorus 2, bars 33-40
    piano(33, CHORUS, dyn='f')
    gtr(33, CHORUS, dyn='f')
    melody('vn1', T(33), T(41), 12, dyn='f'); melody('vn2', T(33), T(41), dyn='f'); melody('hn', T(33), T(41), -12, dyn='f')
    pads(33, CHORUS, {'va': 64, 'vc': (0, 0), 'cb': (0, -12)}, dyn='f')
    pads(33, CHORUS, {'sop': 76, 'alt': 69, 'ten': 62, 'bas': (0, 0)}, dyn='mf')
    for b, c in enumerate(CHORUS):
        t = T(33 + b)
        for i in range(8): K.hit(t + i * .5, 'ride' if b >= 4 else 'hat', *(['kick'] if i in (0, 3, 5) else []), *(['snare'] if i in (2, 6) else []),
                                 *(['crash'] if i == 0 and b in (0, 4) else []), **({'dyn': 'f'} if b == 0 and i == 0 else {}))
        add('timp', t, 1, [root(c) if root(c) <= 50 else root(c) - 12], 'mf')
    add('cym', T(33), 1, ['x'], 'f')

    # ============================================================ bridge, bars 41-48
    piano(41, BRIDGE, dyn='mf')
    gtr(41, BRIDGE, dyn='f', pattern=((0, 4),))
    melody('va', T(41), T(49), dyn='mf'); melody('vc', T(41), T(49), -12, dyn='mf')
    pads(41, BRIDGE[:4], {'vn1': 81, 'vn2': 76, 'cb': (0, -12)}, dyn='mp')
    pads(45, BRIDGE[4:], {'vn1': 84, 'vn2': 79, 'cb': (0, -12)}, dyn='mf', wedge='<')
    pads(45, BRIDGE[4:], {'sop': 76, 'alt': 69, 'ten': 62, 'bas': (0, 0)}, dyn='p', wedge='<')
    pads(45, BRIDGE[4:], {'hn': 65, 'tbn': (0, 0)}, dyn='mp', wedge='<')
    for k in ('vn1', 'vn2', 'cb', 'sop', 'alt', 'ten', 'bas', 'hn', 'tbn'): P[k].events[-1].attrs['wedge_end'] = True
    for b in range(7):
        t = T(41 + b); K.hit(t, 'kick', *(['crash'] if b in (0, 4) else []), **({'dyn': 'mf'} if b == 0 else {}))
        K.hit(t + 2, 'snare'); K.hit(t + 2.5, 'kick')
        for q in range(4): K.hit(t + q, 'ride')
    for s16 in range(16):
        K.hit(T(48) + s16 * .25, 'snare' if s16 < 12 else ['tom1', 'tom2', 'ftom', 'ftom2'][s16 % 4], *(['kick'] if s16 % 4 == 0 else []),
              **({'dyn': 'mf', 'wedge': '<'} if s16 == 0 else {}))
    add('timp', T(47), 8, N('E2'), 'p', trem=3, wedge='<', wedge_end=True)

    # ============================================================ last chorus, bars 49-56, a tone higher
    s = 2
    piano(49, LAST, s, dyn='ff')
    gtr(49, LAST[:7], s, dyn='ff')
    melody('vn1', T(49), T(57), 12, dyn='ff'); melody('vn2', T(49), T(57), dyn='ff'); melody('hn', T(49), T(57), -12, dyn='ff')
    pads(49, LAST, {'va': 67, 'vc': (0, 0), 'cb': (0, -12)}, s, dyn='ff')
    pads(49, LAST, {'sop': 76, 'alt': 71, 'ten': 64, 'bas': (0, 0)}, s, dyn='f')
    pads(49, LAST, {'tpt': 67}, s, dyn='mf')
    pads(49, LAST, {'tbn': (0, 0)}, s, dyn='f')
    for b in range(7):
        t = T(49 + b)
        for i in range(8): K.hit(t + i * .5, 'ride', *(['kick'] if i in (0, 3, 5) else []), *(['snare'] if i in (2, 6) else []),
                                 *(['crash'] if i == 0 and b in (0, 2, 4, 6) else []), **({'dyn': 'ff'} if b == 0 and i == 0 else {}))
        add('timp', t, 1, [root(LAST[b], s) if root(LAST[b], s) <= 50 else root(LAST[b], s) - 12], 'f')
    r = root('Am', s); add('egtr', T(56), 4, pw(r), wedge='>', wedge_end=True); add('ebass', T(56), 4, [r - 12])
    K.hit(T(56), 'crash', 'kick'); add('cym', T(49), 1, ['x'], 'ff'); add('cym', T(56), 1, ['x'])
    add('timp', T(56), 4, [r], trem=3, wedge='>', wedge_end=True)

    # ============================================================ coda, bars 57-60
    piano(57, CODA[:3], s, dyn='p')
    rr = root('Am', s); add('pno', T(60), 4, [rr - 12, rr, rr + 7, rr + 12 + 3, rr + 19], fermata=True)
    line('vc', T(57), [(2, 'A3'), (1, 'G3'), (1, 'F3'), (2, 'F3'), (1, 'E3'), (1, 'D3'), (2, 'E3'), (2, 'G#3')], s, dyn='mp')
    add('vc', T(60), 4, [n('A2') + s], fermata=True)
    add('va', T(60), 4, [n('E4') + s], 'pp', fermata=True); add('vn2', T(60), 4, [n('C5') + s], 'pp', fermata=True)
    add('cb', T(60), 4, [n('A1') + s], 'pp', fermata=True)

    melody('vn1', T(57), T(61), dyn='p', last={'fermata': True})
    P['kit'] = K.part()
    return Score('Ballad swell', [(4, 4)] * BARS, TEMPI, [P[k] for k in KINDS])


def validate(sc):
    total = BARS * 4; bad = []
    for p in sc.parts:
        evs = sorted(p.events, key=lambda e: e.start); p.events = evs
        for a, b in zip(evs, evs[1:]):
            if b.start < a.start + a.dur: bad.append((p.kind, float(a.start), float(a.dur), float(b.start)))
        if evs and evs[-1].start + evs[-1].dur > total: bad.append((p.kind, 'past the end', float(evs[-1].start)))
    v = vocal()
    for a, b in zip(v, v[1:]):
        if b[0] < a[0] + a[1]: bad.append(('voice', a, b))
    return bad


def seconds(q):
    s = 0.0; pts = TEMPI + [(10 ** 9, None)]
    for (t0, bpm), (t1, _) in zip(pts, pts[1:]):
        if q <= t0: break
        s += (min(q, t1) - t0) * 60 / bpm
    return s


if __name__ == '__main__':
    sc = build(); print('overlaps:', validate(sc)); print('length', round(seconds(BARS * 4), 1), 's')
    print({p.kind: len(p.events) for p in sc.parts})
    v = vocal(); print(len(v), 'sung notes, range', min(x[2] for x in v), max(x[2] for x in v))
