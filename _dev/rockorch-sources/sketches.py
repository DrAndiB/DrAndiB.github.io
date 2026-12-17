"""Ten sketches for rock band and symphony orchestra, each under 30 seconds. Original material throughout."""
import re
from rx import Part, Score, KIND

KIND['hp'] = ('Harp', 'pluck.harp', ('G', 2, 0), None)
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def n(s):
    m = re.fullmatch(r'([A-G])(#|b)?(-?\d)', s); p = NAMES[m.group(1)] + {'#': 1, 'b': -1, None: 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + p


def N(*names): return [n(x) for x in names]
def pw(root): r = n(root) if isinstance(root, str) else root; return [r, r + 7, r + 12]


def seq(part, t, items, first=None):
    """items: (dur, pitches or None, {attrs}); returns the end time"""
    for k, it in enumerate(items):
        d, p = it[0], it[1]; a = dict(it[2]) if len(it) > 2 else {}
        if k == 0 and first: a = {**first, **a}
        if p not in (None, []):
            part.add(t, d, p if isinstance(p, list) else [p], **a)
        t += d
    return t


def drums(kit, start, bars, kick=(), snare=(), hat=(), ride=(), crash=(), china=(), n16=16, hatname='hat', vary=None):
    for b in range(bars):
        for i in range(n16):
            hits = [x for x, pos in (('kick', kick), ('snare', snare), (hatname, hat), ('ride', ride), ('crash', crash if b == 0 else ()), ('china', china)) if i in pos]
            if vary: hits = vary(b, i, hits)
            if hits: kit.add(start + b * n16 / 4 + i / 4, .25, hits)


def fill(kit, t, pattern):   # pattern: list of drum names (or lists) per 16th, None for nothing
    for k, h in enumerate(pattern):
        if h: kit.add(t + k / 4, .25, h if isinstance(h, list) else [h])


def parts(*kinds): return {k: Part(k) for k in kinds}


# ------------------------------------------------------------------ 1
def s1():
    """Unison: the riff is played by the band and the whole low orchestra at once; horns and violins sing over it."""
    P = parts('egtr', 'ebass', 'kit', 'bn', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'cym', 'vn1', 'vn2', 'va', 'vc', 'cb')
    R1 = [(.5, 'E2'), (.25, 'E2'), (.25, 'E2'), (.5, 'G2'), (.5, 'E2'), (.5, 'A2'), (.5, 'E2'), (.5, 'Bb2'), (.5, 'A2')]
    R1m = [(d, 'B2' if x == 'Bb2' else x) for d, x in R1]
    R2 = [(.5, 'E2'), (.25, 'E2'), (.25, 'E2'), (.5, 'G2'), (.5, 'E2'), (1, 'D3'), (.5, 'C3'), (.5, 'B2')]
    def riff(t, R, who, first_dyn=None):
        for k in who:
            p = P[k]; sh = {'egtr': 0, 'ebass': -12, 'vc': 0, 'cb': -12, 'bn': 0, 'tbn': 0, 'tba': -12, 'va': 12}[k]
            items = []
            for d, x in R:
                m = n(x) + sh
                pit = pw(m) if (k == 'egtr' and x != 'E2') else [m]
                items.append((d, pit, {'art': ['accent']} if x == 'E2' and d == .5 else {}))
            seq(p, t, items, first={'dyn': first_dyn} if first_dyn else None)
    riff(0, R1, ['egtr'], 'f'); riff(4, R2, ['egtr'])
    P['egtr'].events[0].attrs['tech'] = 'normal'
    low = ['egtr', 'ebass', 'vc', 'cb', 'bn', 'tbn', 'tba', 'va']
    for b in range(2, 12):
        R = (R1 if b < 6 else R1m) if b % 2 == 0 else R2
        riff(b * 4, R, low, 'ff' if b == 2 else None)
    drums(P['kit'], 0, 2, hat=range(0, 16, 2))
    kick = (0, 3, 6, 10, 12); snare = (4, 12)
    drums(P['kit'], 8, 10, kick=(0, 2, 3, 6, 10, 11), snare=(4, 12), hat=range(0, 16, 2), crash=(0,),
          vary=lambda b, i, h: (h + ['crash'] if (b in (4, 8) and i == 0) else h))
    P['kit'].events[0].attrs['dyn'] = 'mf'
    mel = [(2, 'E4'), (1, 'G4'), (1, 'A4'), (3, 'B4'), (.5, 'A4'), (.5, 'G4'), (2, 'F#4'), (1, 'G4'), (1, 'A4'), (4, 'B4'),
           (2, 'C5'), (1, 'B4'), (1, 'A4'), (1, 'B4'), (1, 'C5'), (2, 'D5')]
    seq(P['hn'], 24, [(d, [n(x)]) for d, x in mel], first={'dyn': 'ff'})
    seq(P['vn1'], 24, [(d, [n(x) + 12]) for d, x in mel], first={'dyn': 'ff'})
    seq(P['vn2'], 24, [(d, [n(x)]) for d, x in mel], first={'dyn': 'f'})
    seq(P['tpt'], 40, [(d, [n(x)]) for d, x in mel[10:]], first={'dyn': 'ff'})
    # bar 13: everything on an E minor chord; bar 14: one unison hit
    hold = {'egtr': pw('E2'), 'ebass': N('E1'), 'bn': N('E2', 'B2'), 'hn': N('E5'), 'tpt': N('E5'), 'tbn': N('E3', 'G3'), 'tba': N('E1'),
            'vn1': N('E6'), 'vn2': N('B5'), 'va': N('G4'), 'vc': N('E3'), 'cb': N('E2')}
    for k, p in hold.items():
        a = {'dyn': 'fff'}
        if k in ('vn1', 'vn2', 'va', 'vc', 'cb'): a['trem'] = 3
        P[k].add(48, 4, p, **a)
    P['timp'].add(48, 4, N('E2'), trem=3, dyn='ff')
    for b in range(2, 12): P['timp'].add(b * 4, 1, N('E2') if b % 2 == 0 else N('B2'), art=['accent'], **({'dyn': 'f'} if b == 2 else {}))
    fill(P['kit'], 48, [['crash', 'kick'], None, None, None, 'kick', None, 'kick', None, 'tom1', 'tom1', 'tom2', 'tom2', 'ftom', 'ftom', 'ftom2', 'ftom2'])
    for k in hold:
        P[k].add(52, .5, [hold[k][0]], art=['strong-accent'])
    P['kit'].add(52, .5, ['crash', 'kick']); P['timp'].add(52, .5, N('E2'), art=['strong-accent'])
    for t in (8, 24, 40, 48, 52): P['cym'].add(t, 1, ['x'], **({'dyn': 'f'} if t == 8 else {}))
    return Score('Unison', [(4, 4)] * 14, [(0, 132)], list(P.values()), flats=False)


# ------------------------------------------------------------------ 2
def s2():
    """Fanfare into gallop: a brass fanfare, then the band gallops and the strings take the fanfare tune."""
    P = parts('egtr', 'ebass', 'kit', 'fl', 'ob', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'cym', 'vn1', 'vn2', 'va', 'vc', 'cb')
    fan = [(1.5, 'D5'), (.5, 'A4'), (1, 'D5'), (1, 'F5'), (1.5, 'E5'), (.5, 'D5'), (1, 'C5'), (1, 'A4'),
           (1.5, 'Bb4'), (.5, 'C5'), (1, 'D5'), (1, 'F5'), (4, 'E5')]
    seq(P['tpt'], 0, [(d, [n(x)], {'art': ['accent']} if d == 1.5 else {}) for d, x in fan], first={'dyn': 'ff'})
    chords = [N('D4', 'F4', 'A4'), N('C4', 'E4', 'G4'), N('Bb3', 'D4', 'F4'), N('A3', 'C#4', 'E4')]
    roots = N('D3', 'C3', 'Bb2', 'A2')
    for b in range(4):
        P['hn'].add(b * 4, 4, chords[b], **({'dyn': 'f'} if b == 0 else {}))
        P['tbn'].add(b * 4, 4, [roots[b], roots[b] + 7], **({'dyn': 'f'} if b == 0 else {}))
        P['tba'].add(b * 4, 4, [roots[b] - 12], **({'dyn': 'f'} if b == 0 else {}))
        P['timp'].add(b * 4, 4, [n('D2') if b % 2 == 0 else n('A2')], trem=3, **({'dyn': 'mf', 'wedge': '<'} if b == 0 else {}))
    fill(P['kit'], 12, ['snare'] * 12 + ['tom1', 'tom2', 'ftom', 'ftom2'])
    P['kit'].events[0].attrs.update(dyn='p', wedge='<')
    # gallop, bars 5-12
    prog = ['D2', 'D2', 'C2', 'C2', 'Bb1', 'C2', 'D2', 'D2']
    for b, r in enumerate(prog):
        t0 = 16 + b * 4
        for q in range(4):
            for off, d in ((0, .5), (.5, .25), (.75, .25)):
                gt = n(r) + 12 if n(r) + 12 >= 40 else n(r) + 24
                P['egtr'].add(t0 + q + off, d, pw(gt), **({'dyn': 'ff', 'tech': 'normal'} if b == 0 and q == 0 and off == 0 else {}),
                              **({'art': ['accent']} if off == 0 and q == 0 else {}))
                P['ebass'].add(t0 + q + off, d, [n(r) + 12 if n(r) + 12 < 40 else n(r)], **({'dyn': 'ff'} if b == 0 and q == 0 and off == 0 else {}))
        P['cb'].add(t0, 4, [n(r) + 12], **({'dyn': 'ff'} if b == 0 else {}))
        P['vc'].add(t0, 4, [n(r) + 12, n(r) + 19], **({'dyn': 'ff'} if b == 0 else {}))
        P['tba'].add(t0, 4, [n(r)], **({'dyn': 'ff'} if b == 0 else {}))
        P['hn'].add(t0, 4, [n(r) + 36, n(r) + 43] if n(r) + 36 < 69 else [n(r) + 24, n(r) + 31])
    drums(P['kit'], 16, 8, kick=(0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15), snare=(4, 12), hat=(0, 2, 4, 6, 8, 10, 12, 14),
          vary=lambda b, i, h: (h + ['crash'] if (b % 2 == 0 and i == 0) else h))
    P['kit'].events[16].attrs['dyn'] = 'ff'
    # the strings sing the fanfare twice (second time with trumpets, horns, flutes and oboes)
    for k, sh in (('vn1', 12), ('vn2', 0), ('va', -12)):
        seq(P[k], 16, [(d, [n(x) + sh]) for d, x in fan], first={'dyn': 'ff'})
        seq(P[k], 32, [(d, [n(x) + sh]) for d, x in fan])
    seq(P['tpt'], 32, [(d, [n(x)], {'art': ['accent']} if d == 1.5 else {}) for d, x in fan])
    seq(P['fl'], 32, [(d, [n(x) + 12]) for d, x in fan], first={'dyn': 'ff'})
    seq(P['ob'], 32, [(d, [n(x)]) for d, x in fan], first={'dyn': 'ff'})
    # bar 13: D major, everything
    end = {'egtr': pw('D3'), 'ebass': N('D2'), 'hn': N('D4', 'F#4', 'A4'), 'tpt': N('D5', 'F#5'), 'tbn': N('D3', 'A3'), 'tba': N('D2'),
           'fl': N('A5', 'D6'), 'ob': N('F#5'), 'vn1': N('D6'), 'vn2': N('F#5'), 'va': N('A4'), 'vc': N('D3'), 'cb': N('D3')}
    for k, p in end.items(): P[k].add(48, 4, p, dyn='fff', **({'trem': 3} if k in ('vn1', 'vn2', 'va', 'vc', 'cb') else {}))
    P['timp'].add(48, 4, N('D2'), trem=3, dyn='ff'); P['kit'].add(48, 1, ['crash', 'kick'])
    for t in (0, 16, 32, 48): P['cym'].add(t, 1, ['x'], **({'dyn': 'f'} if t == 0 else {}))
    return Score('Fanfare into gallop', [(4, 4)] * 13, [(0, 152)], list(P.values()), flats=True)


# ------------------------------------------------------------------ 3
def s3():
    """Ballad swell: piano and cellos alone, then drums, guitars and choir lift the same song."""
    P = parts('pno', 'egtr', 'ebass', 'kit', 'hn', 'timp', 'cym', 'sop', 'alt', 'ten', 'bas', 'vn1', 'vn2', 'va', 'vc', 'cb')
    arps = [N('A2', 'E3', 'A3', 'C4', 'E4', 'C4', 'A3', 'E3'), N('F2', 'C3', 'F3', 'A3', 'C4', 'A3', 'F3', 'C3'),
            N('D2', 'A2', 'D3', 'F3', 'A3', 'F3', 'D3', 'A2'), N('E2', 'B2', 'E3', 'G#3', 'B3', 'G#3', 'E3', 'B2')]
    for b in range(8):
        for i, p in enumerate(arps[b % 4]):
            P['pno'].add(b * 4 + i * .5, .5, [p], **({'dyn': 'mp'} if b == 0 and i == 0 else {'dyn': 'f'} if b == 4 and i == 0 else {}))
    seq(P['vc'], 0, [(2, N('A3')), (1, N('C4')), (1, N('B3')), (2, N('A3')), (1, N('G3')), (1, N('F3'))], first={'dyn': 'mp'})
    seq(P['vn1'], 8, [(2, N('F5')), (1, N('E5')), (1, N('D5')), (3, N('E5')), (1, N('G#4'))], first={'dyn': 'mf', 'wedge': '<'})
    seq(P['va'], 8, [(4, N('A3', 'D4')), (4, N('B3', 'E4'))], first={'dyn': 'mp'})
    seq(P['vc'], 8, [(4, N('D3')), (4, N('E3'))])
    seq(P['cb'], 8, [(4, N('D3')), (4, N('E3'))], first={'dyn': 'mp'})
    fill(P['kit'], 14, ['tom1', 'tom1', 'tom2', 'tom2', 'ftom', 'ftom', 'ftom2', 'ftom2'])
    P['kit'].events[0].attrs.update(dyn='mf', wedge='<')
    roots = ['A2', 'F2', 'D2', 'E2']
    for b in range(4):
        t = 16 + b * 4; r = roots[b]
        P['egtr'].add(t, 4 if b < 3 else 4, pw(n(r) + 12 if n(r) + 12 <= 47 else n(r)), **({'dyn': 'ff', 'tech': 'normal'} if b == 0 else {}))
        for q in range(4): P['ebass'].add(t + q, 1, [n(r) - 12 if n(r) - 12 >= 28 else n(r)], **({'dyn': 'f'} if b == 0 and q == 0 else {}))
        P['cb'].add(t, 4, [n(r) + 12], **({'dyn': 'f'} if b == 0 else {}))
    drums(P['kit'], 16, 4, kick=(0, 6, 10), snare=(4, 12), hat=range(0, 16, 2), crash=(0,))
    next(e for e in P['kit'].events if e.start == 16).attrs['dyn'] = 'ff'
    seq(P['vn1'], 16, [(2, N('A5')), (1, N('B5')), (1, N('C6')), (4, N('A5')), (2, N('F5')), (1, N('E5')), (1, N('D5')), (4, N('E5'))], first={'dyn': 'ff'})
    seq(P['vn2'], 16, [(2, N('A4')), (1, N('B4')), (1, N('C5')), (4, N('A4')), (2, N('F4')), (1, N('E4')), (1, N('D4')), (4, N('E4'))], first={'dyn': 'f'})
    seq(P['va'], 16, [(4, N('C4', 'E4')), (4, N('C4', 'F4')), (4, N('D4', 'F4')), (4, N('B3', 'E4'))], first={'dyn': 'f'})
    seq(P['vc'], 16, [(4, N('A2')), (4, N('F2')), (4, N('D3')), (4, N('E2'))], first={'dyn': 'f'})
    seq(P['hn'], 16, [(4, N('E4')), (4, N('F4')), (2, N('F4')), (2, N('A4')), (4, N('G#4'))], first={'dyn': 'f'})
    choir = {'sop': ['E5', 'F5', 'F5', 'E5'], 'alt': ['C5', 'C5', 'D5', 'B4'], 'ten': ['A3', 'A3', 'A3', 'G#3'], 'bas': ['A2', 'F2', 'D3', 'E2']}
    for k, ps in choir.items(): seq(P[k], 16, [(4, N(x)) for x in ps], first={'dyn': 'f'})
    P['timp'].add(28, 4, N('E2'), trem=3, dyn='mf', wedge='<'); P['cym'].add(16, 1, ['x'], dyn='f')
    return Score('Ballad swell', [(4, 4)] * 8, [(0, 72)], list(P.values()))


# ------------------------------------------------------------------ 4
def s4():
    """Role reversal: the strings chug like rhythm guitars while the guitars hold long chords like a string section."""
    P = parts('egtr', 'ebass', 'kit', 'fl', 'cl', 'hn', 'tbn', 'timp', 'cym', 'vn1', 'vn2', 'va', 'vc', 'cb')
    pat = [0, 2, 3, 6, 8, 9, 11, 14]          # 16ths that sound
    acc = {0, 6, 11}
    roots = ['C2', 'C2', 'Ab1', 'Bb1'] * 3
    for b in range(12):
        r = n(roots[b]) + (12 if n(roots[b]) < 36 else 0); t0 = b * 4
        if b == 10: break
        for i in pat:
            a = {'art': ['staccato', 'accent'] if i in acc else ['staccato']}
            first = b == 0 and i == 0
            P['vc'].add(t0 + i / 4, .25, [r], **a, **({'dyn': 'mf', 'wedge': '<'} if first else {}))
            P['cb'].add(t0 + i / 4, .25, [r], **a, **({'dyn': 'mf'} if first else {}))
            P['va'].add(t0 + i / 4, .25, [r + 12], **a, **({'dyn': 'mf'} if first else {}))
            if b >= 2:
                P['ebass'].add(t0 + i / 4, .25, [r - 12 if r - 12 >= 28 else r], **({'dyn': 'ff'} if b == 2 and i == 0 else {}))
        if b >= 2:
            g = r if r >= 40 else r + 12
            P['egtr'].add(t0, 4, pw(g), **({'dyn': 'ff', 'tech': 'normal'} if b == 2 else {}))
    for k in ('vc', 'cb', 'va'):
        for e in P[k].events:
            if e.start == 8: e.attrs['dyn'] = 'ff'
    drums(P['kit'], 8, 8, kick=tuple(pat), snare=(4, 12), hat=(), china=(0,) , ride=(0, 4, 8, 12),
          vary=lambda b, i, h: (h + ['crash'] if (b % 4 == 0 and i == 0) else h))
    P['kit'].events[0].attrs['dyn'] = 'ff'
    # woodwinds: fast runs; horns and violins: a melody over the top (bars 7-10)
    run = N('C5', 'D5', 'Eb5', 'F5', 'G5', 'Ab5', 'Bb5', 'C6', 'Bb5', 'Ab5', 'G5', 'F5', 'Eb5', 'D5', 'C5', 'B4')
    for b in range(6, 10):
        for i, p in enumerate(run):
            P['fl'].add(b * 4 + i / 4, .25, [p + 12], **({'dyn': 'f'} if b == 6 and i == 0 else {}))
            P['cl'].add(b * 4 + i / 4, .25, [p], **({'dyn': 'f'} if b == 6 and i == 0 else {}))
    mel = [(3, 'G4'), (1, 'Ab4'), (2, 'G4'), (2, 'F4'), (3, 'Eb4'), (1, 'F4'), (4, 'D4')]
    seq(P['hn'], 24, [(d, [n(x)]) for d, x in mel], first={'dyn': 'ff'})
    seq(P['vn1'], 24, [(d, [n(x) + 12]) for d, x in mel], first={'dyn': 'ff'})
    seq(P['vn2'], 24, [(d, [n(x) + 7]) for d, x in mel], first={'dyn': 'f'})
    seq(P['tbn'], 24, [(4, N('C3', 'G3')), (4, N('Ab2', 'Eb3')), (4, N('Bb2', 'F3')), (4, N('G2', 'D3'))], first={'dyn': 'f'})
    # bars 11-12: a stop, then one huge chord
    end = {'egtr': pw('C3'), 'ebass': N('C2'), 'hn': N('C4', 'Eb4', 'G4'), 'tbn': N('C3', 'G3'), 'fl': N('C6'), 'cl': N('G4'),
           'vn1': N('C6'), 'vn2': N('G5'), 'va': N('Eb4'), 'vc': N('C3'), 'cb': N('C3')}
    for k, p in end.items(): P[k].add(42, 6, p, dyn='fff', **({'trem': 3} if k in ('vn1', 'vn2', 'va', 'vc', 'cb') else {}))
    fill(P['kit'], 40, [['snare', 'kick'], 'snare', 'snare', 'snare', 'tom1', 'tom1', 'tom2', 'tom2'])
    P['kit'].add(42, .5, ['crash', 'kick']); P['timp'].add(40, 2, N('C2'), trem=3, dyn='f', wedge='<'); P['timp'].add(42, 1, N('C2'), art=['accent'], dyn='ff')
    for t in (8, 24, 42): P['cym'].add(t, 1, ['x'], **({'dyn': 'f'} if t == 8 else {}))
    return Score('Role reversal', [(4, 4)] * 12, [(0, 140)], list(P.values()), flats=True)


# ------------------------------------------------------------------ 5
def s5():
    """Seven: a riff in 7/8 (2+2+3) that the orchestra learns bit by bit, then plays a tone higher."""
    P = parts('egtr', 'ebass', 'kit', 'cl', 'bn', 'hn', 'tpt', 'tbn', 'timp', 'cym', 'vn1', 'vn2', 'va', 'vc', 'cb')
    rA = ['A2', 'A2', 'C3', 'A2', 'G2', 'E2', 'G2']
    rB = ['A2', 'A2', 'C3', 'D3', 'Eb3', 'D3', 'C3']
    bars = 21; BL = 3.5
    def riff(b, up, who, dyn=None, art_all=None):
        r = rA if b % 2 == 0 else rB
        for i, x in enumerate(r):
            m = n(x) + up; t = b * BL + i * .5; acc = i in (0, 2, 4)
            for k in who:
                sh = {'egtr': 0, 'ebass': -12, 'vc': 0, 'cb': 0, 'bn': 0, 'cl': 12, 'va': 12, 'vn2': 24, 'tbn': 0}[k]
                pit = pw(m) if (k == 'egtr' and acc) else [m + sh]
                a = {'art': ['accent'] if acc else []}
                if art_all: a['art'] = a['art'] + art_all
                if dyn and i == 0: a['dyn'] = dyn
                P[k].add(t, .5, pit, **a)
    for b in range(0, 4): riff(b, 0, ['egtr', 'ebass'], 'f' if b == 0 else None)
    P['egtr'].events[0].attrs['tech'] = 'normal'
    for b in range(4, 12): riff(b, 0, ['egtr', 'ebass'])
    for b in range(4, 12):
        riff(b, 0, ['vn2', 'va', 'vc'], 'mf' if b == 4 else None)
        riff(b, 0, ['cl', 'bn'], 'mf' if b == 4 else None, ['staccato'])
    P['vn2'].events[0].attrs['tech'] = 'pizz.'; P['va'].events[0].attrs['tech'] = 'pizz.'; P['vc'].events[0].attrs['tech'] = 'pizz.'
    for b in range(12, 20):
        riff(b, 2, ['egtr', 'ebass', 'vc', 'cb', 'bn', 'tbn'], 'ff' if b == 12 else None)
        riff(b, 2, ['va', 'vn2'], 'ff' if b == 12 else None)
    for k in ('vn2', 'va', 'vc'):
        e = next(e for e in P[k].events if e.start == 12 * BL); e.attrs['tech'] = 'arco'
    # horns and violins: a long melody in 7 over bars 9-16
    mel = [(2, 'E4'), (1.5, 'D4'), (3.5, 'C4'), (2, 'D4'), (1.5, 'E4'), (3.5, 'A4'),
           (2, 'F#4'), (1.5, 'E4'), (3.5, 'D4'), (2, 'E4'), (1.5, 'F#4'), (3.5, 'B4')]
    seq(P['hn'], 8 * BL, [(d, [n(x)]) for d, x in mel], first={'dyn': 'f'})
    seq(P['vn1'], 8 * BL, [(d, [n(x) + 12]) for d, x in mel], first={'dyn': 'f'})
    # brass stabs on the 3-group from bar 13
    for b in range(12, 20):
        P['tpt'].add(b * BL + 2, .5, N('B4', 'E5', 'F#5'), art=['accent', 'staccato'], **({'dyn': 'ff'} if b == 12 else {}))
    # last bar: one hit
    hit = {'egtr': pw('B2'), 'ebass': N('B1'), 'cl': N('B4'), 'bn': N('B2'), 'hn': N('B4'), 'tpt': N('B4', 'F#5'), 'tbn': N('B2', 'F#3'),
           'vn1': N('B5'), 'vn2': N('F#5'), 'va': N('B4'), 'vc': N('B2'), 'cb': N('B2')}
    for k, p in hit.items(): P[k].add(20 * BL, .5, p, art=['strong-accent'], dyn='fff')
    P['timp'].add(20 * BL, .5, N('B2'), art=['strong-accent'], dyn='ff')
    def v(b, i, h):
        if b == 0 and i == 0: h = h + ['crash']
        return h
    for b in range(0, 20):
        drums(P['kit'], b * BL, 1, kick=(0, 8), snare=(4, 12), hat=(0, 2, 4, 6, 8, 10, 12), n16=14, vary=(lambda bb, i, h, b=b: h + ['crash'] if (b % 4 == 0 and i == 0) else h))
    P['kit'].events[0].attrs['dyn'] = 'f'
    P['kit'].add(20 * BL, .5, ['crash', 'kick'])
    for b in (0, 4, 8, 12, 16): P['cym'].add(b * BL, .5, ['x'], **({'dyn': 'f'} if b == 0 else {}))
    P['cym'].add(20 * BL, .5, ['x'])
    return Score('Seven', [(7, 8)] * bars, [(0, 160)], list(P.values()), flats=True)


# ------------------------------------------------------------------ 6
def s6():
    """Doom choir: a slow, heavy riff under a choir, tam-tam and low brass."""
    P = parts('egtr', 'ebass', 'kit', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'tamt', 'sop', 'alt', 'ten', 'bas', 'vn1', 'vn2', 'va', 'vc', 'cb')
    P['tamt'].add(0, 4, ['x'], dyn='mf')
    for k, p in (('vc', N('D2')), ('cb', N('D2'))): P[k].add(0, 4, p, trem=3, dyn='pp', wedge='<')
    P['timp'].add(0, 4, N('D2'), trem=3, dyn='pp', wedge='<')
    choir = {'sop': ['D5', 'D5', 'F5', 'D5', 'D5', 'C#5'], 'alt': ['A4', 'A4', 'A4', 'Bb4', 'A4', 'A4'],
             'ten': ['F4', 'F4', 'D4', 'F4', 'F4', 'E4'], 'bas': ['D3', 'D3', 'D3', 'Bb2', 'D3', 'A2']}
    for k, ps in choir.items(): seq(P[k], 0, [(4, N(x)) for x in ps], first={'dyn': 'p', 'wedge': '<'})
    for k in choir: P[k].events[1].attrs['dyn'] = 'ff'
    riff = [(3, 'D2'), (1, 'Eb2'), (2, 'D2'), (1, 'F2'), (1, 'E2'), (2, 'Bb1'), (2, 'A1'), (4, 'D2')]
    t = 4
    for d, x in riff:
        r = n(x)
        P['egtr'].add(t, d, pw(r + 12 if r + 12 >= 38 else r + 24) if r < 38 else pw(r), **({'dyn': 'fff', 'tech': 'normal'} if t == 4 else {}))
        P['ebass'].add(t, d, [r + 12 if r < 28 else r], **({'dyn': 'ff'} if t == 4 else {}))
        P['tba'].add(t, d, [r], **({'dyn': 'ff'} if t == 4 else {}))
        P['tbn'].add(t, d, [r + 12, r + 19], **({'dyn': 'ff'} if t == 4 else {}))
        P['cb'].add(t, d, [r + 12], **({'dyn': 'ff'} if t == 4 else {}))
        P['vc'].add(t, d, [r + 12], **({'dyn': 'ff'} if t == 4 else {}))
        t += d
    for b in range(1, 5):
        drums(P['kit'], b * 4, 1, kick=(0,), snare=(8,), crash=(0, 4, 8) if b == 3 else (0, 4, 8, 12))
        P['timp'].add(b * 4, 1, N('D2'), art=['accent'], **({'dyn': 'ff'} if b == 1 else {}))
        P['timp'].add(b * 4 + 2, 1, N('A2'))
    fill(P['kit'], 15.25, ['tom1', 'tom2', 'ftom'])
    P['kit'].events[0].attrs['dyn'] = 'ff'
    seq(P['hn'], 4, [(4, N('D4', 'F4', 'A4')), (4, N('D4', 'F4', 'A4')), (4, N('D4', 'F4', 'Bb4')), (4, N('D4', 'F4', 'A4')), (4, N('C#4', 'E4', 'A4'))], first={'dyn': 'ff'})
    seq(P['tpt'], 16, [(4, N('D5')), (4, N('C#5', 'E5'))], first={'dyn': 'fff'})
    for k, p in (('vn1', 'D6'), ('vn2', 'A5'), ('va', 'F4')):
        seq(P[k], 4, [(16, N(p)), (4, N({'D6': 'C#6', 'A5': 'A5', 'F4': 'E4'}[p]))], first={'dyn': 'f', 'trem': 3})
    P['egtr'].add(20, 4, pw('A2')); P['ebass'].add(20, 4, N('A1')); P['tba'].add(20, 4, N('A1')); P['tbn'].add(20, 4, N('A2', 'E3'))
    P['cb'].add(20, 4, N('A2')); P['vc'].add(20, 4, N('A2', 'E3'))
    P['kit'].add(20, 1, ['crash', 'kick']); P['timp'].add(20, 4, N('A2'), trem=3); P['tamt'].add(20, 4, ['x'], dyn='ff')
    return Score('Doom choir', [(4, 4)] * 6, [(0, 56)], list(P.values()), flats=True)


# ------------------------------------------------------------------ 7
def s7():
    """Tremolo storm: tremolo-picked guitars and tremolo strings in one roar, double kick under, horns and trumpets above."""
    P = parts('egtr', 'ebass', 'kit', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'cym', 'vn1', 'vn2', 'va', 'vc', 'cb')
    fill(P['kit'], 0, ['snare'] * 32); P['kit'].events[0].attrs.update(dyn='p', wedge='<')
    P['timp'].add(0, 8, N('E2'), trem=3, dyn='p', wedge='<')
    for k, p in (('vn1', 'E5'), ('vn2', 'B4'), ('va', 'G4'), ('vc', 'E3'), ('cb', 'E2')):
        P[k].add(0, 8, N(p), trem=3, dyn='p', wedge='<')
    prog = ['E2', 'E2', 'C3', 'C3', 'A2', 'A2', 'B2', 'B2'] * 2
    chords = {'E2': (N('E4', 'G4', 'B4'), N('B5')), 'C3': (N('E4', 'G4', 'C5'), N('C6')), 'A2': (N('E4', 'A4', 'C5'), N('A5')), 'B2': (N('D#4', 'F#4', 'B4'), N('B5'))}
    for b, r in enumerate(prog):
        t = 8 + b * 4; root = n(r)
        g = root if root >= 40 else root + 12
        P['egtr'].add(t, 4, pw(g), trem=2, **({'dyn': 'ff', 'tech': 'normal'} if b == 0 else {}))
        for i in range(8): P['ebass'].add(t + i * .5, .5, [root - 12 if root - 12 >= 28 else root], **({'dyn': 'ff'} if b == 0 and i == 0 else {}))
        lo, hi = chords[r]
        P['va'].add(t, 4, lo[:2], trem=3, **({'dyn': 'ff'} if b == 0 else {}))
        P['vn2'].add(t, 4, [lo[2] + 12], trem=3, **({'dyn': 'ff'} if b == 0 else {}))
        P['vn1'].add(t, 4, hi, trem=3, **({'dyn': 'ff'} if b == 0 else {}))
        P['vc'].add(t, 4, [root], trem=3, **({'dyn': 'ff'} if b == 0 else {}))
        P['cb'].add(t, 4, [root], **({'dyn': 'ff'} if b == 0 else {}))
    drums(P['kit'], 8, 16, kick=range(16), snare=(4, 12), ride=(0, 2, 4, 6, 8, 10, 12, 14),
          vary=lambda b, i, h: (h + ['crash'] if (b % 4 == 0 and i == 0) else h))
    e = next(e for e in P['kit'].events if e.start == 8); e.attrs['dyn'] = 'ff'
    mel = [(4, 'E4'), (2, 'F#4'), (2, 'G4'), (4, 'E4'), (4, 'C4'), (4, 'A3'), (2, 'B3'), (2, 'C4'), (8, 'B3')]
    seq(P['hn'], 8, [(d, [n(x)]) for d, x in mel], first={'dyn': 'ff'})
    seq(P['tbn'], 8, [(d, [n(x) - 12]) for d, x in mel], first={'dyn': 'ff'})
    seq(P['hn'], 40, [(d, [n(x)]) for d, x in mel])
    seq(P['tbn'], 40, [(d, [n(x) - 12]) for d, x in mel])
    seq(P['tpt'], 40, [(d, [n(x) + 12]) for d, x in mel], first={'dyn': 'fff'})
    for b in range(16):
        P['tba'].add(8 + b * 4, 4, [n(prog[b]) - 12 if n(prog[b]) - 12 >= 28 else n(prog[b])], **({'dyn': 'ff'} if b == 0 else {}))
    end = {'egtr': pw('E2'), 'ebass': N('E1'), 'hn': N('E4', 'G4', 'B4'), 'tpt': N('E5', 'B5'), 'tbn': N('E3', 'B3'), 'tba': N('E1'),
           'vn1': N('E6'), 'vn2': N('B5'), 'va': N('G4'), 'vc': N('E3'), 'cb': N('E2')}
    for k, p in end.items(): P[k].add(72, .5, p, art=['strong-accent'], dyn='fff')
    P['kit'].add(72, .5, ['crash', 'kick']); P['timp'].add(72, .5, N('E2'), art=['strong-accent'], dyn='ff')
    for t in (8, 24, 40, 56, 72): P['cym'].add(t, 1, ['x'], **({'dyn': 'f'} if t == 8 else {}))
    return Score('Tremolo storm', [(4, 4)] * 19, [(0, 180)], list(P.values()))


# ------------------------------------------------------------------ 8
def s8():
    """Call and response: a bluesy guitar riff asks, the brass section answers, then they play together."""
    P = parts('egtr', 'ebass', 'kit', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'cym', 'vn1', 'vn2', 'va', 'vc', 'cb')
    call = [(.5, 'G2'), (.25, 'G2'), (.25, 'Bb2'), (.5, 'C3'), (.25, 'C#3'), (.75, 'D3'), (.5, 'F3'), (.5, 'D3'), (.5, 'C3')]
    def callbar(t, who, dyn=None):
        for k in who:
            sh = {'egtr': 0, 'ebass': -12, 'vc': 0, 'cb': 0, 'tbn': 0, 'tba': -12, 'va': 12, 'vn2': 24, 'vn1': 24}[k]
            seq(P[k], t, [(d, [n(x) + sh] if not (k == 'egtr' and d >= .75) else pw(n(x))) for d, x in call], first={'dyn': dyn} if dyn else None)
    # the answer: G7#9 stabs
    stab_t = [(0, .25, ['staccato', 'accent']), (.75, .5, ['accent']), (1.5, .25, ['staccato']), (2.5, 1.5, ['accent'])]
    voic = {'tpt': N('Bb4', 'D5'), 'hn': N('F4', 'B4'), 'tbn': N('G2', 'F3'), 'tba': N('G1')}
    def answer(t, dyn=None):
        for k, p in voic.items():
            for j, (o, d, art) in enumerate(stab_t):
                P[k].add(t + o, d, p, art=art, **({'dyn': dyn} if dyn and j == 0 else {}))
        P['ebass'].add(t, 1, N('G1')); P['ebass'].add(t + 2.5, 1.5, N('G1'))
    for b in range(8):
        if b % 2 == 0: callbar(b * 4, ['egtr', 'ebass'], 'f' if b == 0 else None)
        else: answer(b * 4, 'ff' if b == 1 else None)
    P['egtr'].events[0].attrs['tech'] = 'normal'
    drums(P['kit'], 0, 8, kick=(0, 3, 8, 10), snare=(4, 12), hat=range(0, 16, 2),
          vary=lambda b, i, h: (h + ['crash'] if (b % 2 == 1 and i == 0) else h))
    P['kit'].events[0].attrs['dyn'] = 'f'
    # together: riff + brass on the riff's long notes + strings
    for b in (8, 9):
        callbar(b * 4, ['egtr', 'ebass', 'vc', 'cb', 'va', 'tbn'], 'ff' if b == 8 else None)
        for k, p in voic.items():
            if k in ('tbn',): continue
            P[k].add(b * 4 + 1.5, .75, p, art=['accent']); P[k].add(b * 4 + 3, 1, p, art=['accent'])
    seq(P['vn1'], 32, [(4, N('G5')), (4, N('Bb5'))], first={'dyn': 'ff', 'trem': 3})
    seq(P['vn2'], 32, [(4, N('D5')), (4, N('F5'))], first={'dyn': 'ff', 'trem': 3})
    drums(P['kit'], 32, 2, kick=(0, 3, 8, 10), snare=(4, 12), hat=range(0, 16, 2), crash=(0,))
    # bar 11: a unison run down; bar 12: the last chord
    run = N('G4', 'F4', 'D4', 'C4', 'Bb3', 'A3', 'G3', 'F3', 'D3', 'C3', 'Bb2', 'A2', 'G2', 'F2', 'D2', 'C#2')
    for k, sh in (('egtr', -12), ('ebass', -24), ('vn1', 12), ('vn2', 0), ('va', 0), ('vc', -12), ('cb', -12), ('hn', 0), ('tbn', -12)):
        for i, p in enumerate(run):
            q = p + sh
            lo = {'egtr': 40, 'ebass': 28, 'vn1': 55, 'vn2': 55, 'va': 48, 'vc': 36, 'cb': 28, 'hn': 41, 'tbn': 40}[k]
            while q < lo: q += 12
            P[k].add(40 + i * .25, .25, [q])
    fill(P['kit'], 40, ['snare', 'snare', 'tom1', 'tom1', 'snare', 'snare', 'tom2', 'tom2', 'snare', 'tom1', 'tom2', 'ftom', 'ftom', 'ftom2', 'ftom2', 'kick'])
    end = {'egtr': pw('G2'), 'ebass': N('G1'), 'hn': N('F4', 'B4'), 'tpt': N('Bb4', 'D5'), 'tbn': N('G2', 'F3'), 'tba': N('G1'),
           'vn1': N('Bb5'), 'vn2': N('F5'), 'va': N('B4'), 'vc': N('G2'), 'cb': N('G2')}
    for k, p in end.items(): P[k].add(44, 4, p, dyn='fff', **({'trem': 3} if k in ('vn1', 'vn2', 'va', 'vc') else {}))
    P['kit'].add(44, 1, ['crash', 'kick']); P['timp'].add(44, 2, N('G2'), trem=3, dyn='ff')
    for t in (4, 12, 20, 28, 32, 44): P['cym'].add(t, 1, ['x'], **({'dyn': 'f'} if t == 4 else {}))
    return Score('Call and response', [(4, 4)] * 12, [(0, 112)], list(P.values()), flats=True)


# ------------------------------------------------------------------ 9
def s9():
    """Layers: one four-chord loop played six times, each pass adding a layer, from harp and pizzicato to everything."""
    P = parts('hp', 'egtr', 'ebass', 'kit', 'fl', 'ob', 'hn', 'tpt', 'tbn', 'timp', 'cym', 'sop', 'alt', 'ten', 'bas', 'vn1', 'vn2', 'va', 'vc', 'cb')
    chords = [('A2', N('A3', 'C4', 'E4')), ('F2', N('A3', 'C4', 'F4')), ('D2', N('A3', 'D4', 'F4')), ('E2', N('G#3', 'B3', 'E4'))]
    dyn_pass = ['mp', 'mf', 'f', 'f', 'ff', 'fff']
    mel = [(1.5, 'E5'), (.5, 'D5'), (1, 'C5'), (1, 'A4'), (1.5, 'F5'), (.5, 'E5'), (1, 'D5'), (1, 'B4')]
    for p in range(6):
        t0 = p * 8; d = dyn_pass[p]
        for c, (root, ch) in enumerate(chords):
            t = t0 + c * 2; r = n(root)
            arp = [r + 12, ch[0], ch[1], ch[2]]
            for i, x in enumerate(arp + arp[::-1][1:3]):
                pass
            for i, x in enumerate([r + 12, ch[0], ch[1], ch[2]]):
                P['hp'].add(t + i * .5, .5, [x], **({'dyn': d} if c == 0 and i == 0 else {}))
            P['vc'].add(t, 1, [r + 12], **({'dyn': d, 'tech': 'pizz.'} if p == 0 and c == 0 else {'dyn': d, 'tech': 'arco'} if p == 3 and c == 0 else {'dyn': d} if c == 0 else {}))
            P['vc'].add(t + 1, 1, [r + 12])
            if p >= 1:
                for i in range(4): P['ebass'].add(t + i * .5, .5, [r - 12 if r - 12 >= 28 else r], **({'dyn': d} if c == 0 and i == 0 else {}))
                P['cb'].add(t, 2, [r + 12], **({'dyn': d} if c == 0 else {}))
            if p >= 2:
                g = r + 12 if r + 12 <= 47 else r
                for i in range(4): P['egtr'].add(t + i * .5, .5, pw(g), **({'dyn': d, 'tech': 'normal'} if p == 2 and c == 0 and i == 0 else {}))
                P['va'].add(t, 2, ch[:2], **({'dyn': d} if c == 0 else {}))
            if p >= 3:
                P['hn'].add(t, 2, ch, **({'dyn': d} if c == 0 else {}))
                P['tbn'].add(t, 2, [r + 12, r + 19], **({'dyn': d} if c == 0 else {}))
            if p >= 4:
                for k, idx in (('sop', 2), ('alt', 1), ('ten', 0)):
                    P[k].add(t, 2, [ch[idx] + 12 if k != 'ten' else ch[idx]], **({'dyn': d} if c == 0 else {}))
                P['bas'].add(t, 2, [r + 12], **({'dyn': d} if c == 0 else {}))
                P['timp'].add(t, 1, [r + 12 if r + 12 <= 57 else r], art=['accent'], **({'dyn': d} if c == 0 else {}))
        if p >= 2:
            seq(P['vn1'], t0, [(dd, [n(x) + (12 if p >= 4 else 0)]) for dd, x in mel], first={'dyn': d})
            seq(P['vn2'], t0, [(dd, [n(x) - (12 if p < 4 else 0)]) for dd, x in mel], first={'dyn': d})
        if p >= 3:
            seq(P['fl'], t0, [(dd, [n(x) + 12]) for dd, x in mel], first={'dyn': d})
            seq(P['ob'], t0, [(dd, [n(x)]) for dd, x in mel], first={'dyn': d})
        if p >= 4:
            seq(P['tpt'], t0, [(dd, [n(x)]) for dd, x in mel], first={'dyn': d})
        if p == 1: drums(P['kit'], t0, 2, kick=(0, 8), hat=range(0, 16, 2), snare=())
        if p == 2: drums(P['kit'], t0, 2, kick=(0, 6, 8), snare=(4, 12), hat=range(0, 16, 2))
        if p >= 3: drums(P['kit'], t0, 2, kick=(0, 3, 6, 8, 10), snare=(4, 12), hat=range(0, 16, 2), crash=(0,))
        if p >= 4: P['cym'].add(t0, 1, ['x'], **({'dyn': 'f'} if p == 4 else {}))
    P['kit'].events[0].attrs['dyn'] = 'mp'
    end = {'egtr': pw('A2'), 'ebass': N('A1'), 'hp': N('A2', 'E3', 'A3', 'C4'), 'fl': N('A5'), 'ob': N('E5'), 'hn': N('A3', 'C4', 'E4'), 'tpt': N('A4', 'E5'),
           'tbn': N('A2', 'E3'), 'sop': N('A5'), 'alt': N('E5'), 'ten': N('C4'), 'bas': N('A2'),
           'vn1': N('A6'), 'vn2': N('E6'), 'va': N('C5'), 'vc': N('A2'), 'cb': N('A2')}
    for k, p in end.items(): P[k].add(48, 4, p, dyn='fff')
    P['kit'].add(48, 1, ['crash', 'kick']); P['timp'].add(48, 4, N('A2'), trem=3); P['cym'].add(48, 1, ['x'])
    return Score('Layers', [(4, 4)] * 13, [(0, 108)], list(P.values()))


# ------------------------------------------------------------------ 10
def s10():
    """Breakdown: a slow, syncopated breakdown where every guitar chug is also an orchestral hit."""
    P = parts('egtr', 'ebass', 'kit', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'bd', 'cym', 'tamt', 'vn1', 'vn2', 'va', 'vc', 'cb')
    for k, p in (('vn1', N('D6', 'Eb6')), ('vn2', N('A5', 'Bb5')), ('va', N('D5', 'Eb5')), ('vc', N('D3', 'A3')), ('cb', N('D2'))):
        P[k].add(0, 8, p, trem=3, dyn='pp', wedge='<')
    P['timp'].add(0, 8, N('D2'), trem=3, dyn='pp', wedge='<')
    fill(P['kit'], 4, ['snare'] * 16); P['kit'].events[0].attrs.update(dyn='p', wedge='<')
    P['egtr'].add(0, 8, [n('D3')], dyn='mf', wedge='<', tech='normal')
    pat = [0, 3, 6, 8, 11, 14]; hits = {0, 6, 11}
    for b in range(6):
        t0 = 8 + b * 4
        for i in pat:
            t = t0 + i / 4; d = .5 if i in hits else .25
            first = b == 0 and i == 0
            P['egtr'].add(t, d, pw('D2'), **({'dyn': 'fff'} if first else {}), art=['accent'] if i in hits else [])
            P['ebass'].add(t, d, N('D2'), **({'dyn': 'fff'} if first else {}))
            if i in hits:
                orch = {'hn': N('D4', 'A4', 'Eb5'), 'tpt': N('Eb5', 'A5'), 'tbn': N('D3', 'Eb3'), 'tba': N('D2'),
                        'vn1': N('Eb6', 'A6'), 'vn2': N('D6', 'A5'), 'va': N('Eb4', 'A4'), 'vc': N('D3', 'Eb3'), 'cb': N('D2')}
                if b >= 4: orch['hn'] = N('D4', 'G#4', 'Eb5')
                for k, p in orch.items(): P[k].add(t, .25, p, art=['staccato', 'strong-accent'], **({'dyn': 'fff'} if first else {}))
                P['bd'].add(t, .5, ['x'], **({'dyn': 'ff'} if first else {}))
        drums(P['kit'], t0, 1, kick=tuple(pat), snare=(8,), china=(0, 8), hat=(2, 4, 10, 12))
    e = next(e for e in P['kit'].events if e.start == 8); e.attrs['dyn'] = 'ff'
    P['cym'].add(8, 1, ['x'], dyn='ff'); P['cym'].add(24, 1, ['x'])
    P['timp'].add(8, .5, N('D2'), art=['strong-accent'], dyn='ff')
    # bar 9: silence, then one hit on beat 3; bar 10: the last chord, held
    end = {'egtr': pw('D2'), 'ebass': N('D2'), 'hn': N('D4', 'A4', 'D5'), 'tpt': N('D5', 'A5'), 'tbn': N('D3', 'A3'), 'tba': N('D2'),
           'vn1': N('D6'), 'vn2': N('A5'), 'va': N('D5'), 'vc': N('D3'), 'cb': N('D2')}
    for k, p in end.items():
        P[k].add(34, .5, p, art=['strong-accent'], dyn='fff')
        P[k].add(36, 4, p, **({'trem': 3} if k in ('vn1', 'vn2', 'va', 'vc', 'cb') else {}))
    P['kit'].add(34, .5, ['china', 'kick']); P['kit'].add(36, 1, ['crash', 'kick']); P['timp'].add(34, .5, N('D2'), art=['strong-accent'])
    P['timp'].add(36, 4, N('D2'), trem=3); P['tamt'].add(36, 4, ['x'], dyn='ff'); P['cym'].add(36, 1, ['x']); P['bd'].add(36, 1, ['x'])
    return Score('Breakdown', [(4, 4)] * 10, [(0, 100)], list(P.values()), flats=True)


SKETCHES = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10]
