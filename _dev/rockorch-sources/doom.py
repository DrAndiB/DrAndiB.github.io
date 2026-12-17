"""Doom choir, the full piece (about 3:45). D minor, 56 bpm, slowing to 50 and 46 at the end.

 bars  1-6   intro: tam-tam, low string tremolo, the choir hums, a horn sings the first half of the hymn
 bars  7-14  the riff twice: first band and low brass, then with choir, horns and high tremolo violins
 bars 15-22  the hymn: the choir sings the whole melody over slow power chords and a half-time beat
 bars 23-26  the climb: tremolo guitars and strings over a D pedal, Eb, G minor, A; snare and toms build
 bars 27-34  the hymn at full force: choir, trumpets, horns and violins in unison over chugging chords
 bars 35-40  interlude: clean guitar arpeggios, an oboe sings the hymn, then everything swells back
 bars 41-48  the riff twice more; the last time slower, with the whole orchestra and choir on the riff
 bars 49-51  one last D, the band fades, the choir is left alone
"""
from fractions import Fraction as F
from rx import Part, Score
from sketches import n, N, pw

KINDS = ['egtr', 'egtr2', 'ebass', 'kit', 'ob', 'bn', 'hn', 'tpt', 'tbn', 'tba', 'timp', 'cym', 'tamt',
         'sop', 'alt', 'ten', 'bas', 'vn1', 'vn2', 'va', 'vc', 'cb']
BARS = 51
TEMPI = [(0, 56), (176, 50), (192, 46)]
STRINGS = ('vn1', 'vn2', 'va', 'vc', 'cb')


def T(bar, beat=1): return (bar - 1) * 4 + (beat - 1)


def gp(r): return pw(r if r >= 38 else r + 12)          # guitar power chord on a root (drop-D tuning)


class Kit:
    def __init__(self): self.h, self.a = {}, {}
    def hit(self, t, *names, **a):
        t = F(t).limit_denominator(48); self.h.setdefault(t, set()).update(names)
        if a: self.a.setdefault(t, {}).update(a)
    def part(self):
        p = Part('kit'); ts = sorted(self.h)
        for i, t in enumerate(ts):
            nxt = ts[i + 1] if i + 1 < len(ts) else t + 1
            p.add(t, min(F(1, 4), nxt - t), sorted(self.h[t]), **self.a.get(t, {}))
        return p


# ---------------------------------------------------------------- material
RIFF = [(3, 'D2'), (1, 'Eb2'), (2, 'D2'), (1, 'F2'), (1, 'E2'), (2, 'Bb1'), (2, 'A1'), (4, 'D2')]
# the hymn: eight bars over D minor, Bb, G minor, A, D minor, Bb, Eb, A
HYMN = [[(3, 'A4'), (1, 'D5')], [(2, 'D5'), (1, 'C5'), (1, 'Bb4')], [(2, 'Bb4'), (1, 'A4'), (1, 'G4')], [(4, 'A4')],
        [(3, 'F5'), (1, 'E5')], [(2, 'D5'), (1, 'C5'), (1, 'D5')], [(2, 'G5'), (1, 'F5'), (1, 'Eb5')], [(1, 'D5'), (3, 'C#5')]]
ALTO = ['F4', 'F4', 'D4', 'E4', 'A4', 'F4', 'Bb4', 'E4']
TENOR = ['D4', 'D4', 'Bb3', 'C#4', 'D4', 'D4', 'Eb4', 'A3']
BASS = ['D3', 'Bb2', 'G2', 'A2', 'D3', 'Bb2', 'Eb3', 'A2']
ROOT = ['D2', 'Bb1', 'G1', 'A1', 'D2', 'Bb1', 'Eb2', 'A1']
TIMP = ['D2', 'Bb2', 'G2', 'A2', 'D2', 'Bb2', 'Eb3', 'A2']
ARP = {'Dm': N('D3', 'A3', 'D4', 'F4', 'A4', 'F4', 'D4', 'A3'), 'Bb': N('Bb2', 'F3', 'Bb3', 'D4', 'F4', 'D4', 'Bb3', 'F3'),
       'Gm': N('G2', 'D3', 'G3', 'Bb3', 'D4', 'Bb3', 'G3', 'D3'), 'A': N('A2', 'E3', 'A3', 'C#4', 'E4', 'C#4', 'A3', 'E3')}


def build():
    P = {k: Part(k) for k in KINDS}; K = Kit()
    P['egtr2'].name = 'Clean Guitar'

    def line(k, t, notes, shift=0, first=None, each=None):
        for i, (d, x) in enumerate(notes):
            a = dict(each or {})
            if i == 0 and first: a.update(first)
            P[k].add(t, d, [n(x) + shift] if isinstance(x, str) else [p + shift for p in x], **a); t += d
        return t

    def hymn_bars(bars):
        return [nt for b in bars for nt in HYMN[b]]

    def chord(k, t, d, pitches, **a): P[k].add(t, d, N(*pitches) if isinstance(pitches[0], str) else pitches, **a)

    # ============================================================ intro, bars 1-6
    P['tamt'].add(0, 4, ['x'], dyn='mp')
    P['cb'].add(0, 8, N('D2'), trem=3, dyn='pp', wedge='<', wedge_end=True)
    P['vc'].add(0, 8, N('D3'), trem=3, dyn='pp', wedge='<', wedge_end=True)
    P['timp'].add(0, 4, N('D2'), trem=3, dyn='pp', wedge='<', wedge_end=True)
    P['bas'].add(4, 4, N('D3'), dyn='pp', wedge='<', wedge_end=True)
    for b in range(4):                                     # bars 3-6: the first half of the hymn on horn
        t = T(3 + b); f = b == 0
        chord('alt', t, 4, [ALTO[b]], **({'dyn': 'p'} if f else {}))
        chord('ten', t, 4, [TENOR[b]], **({'dyn': 'p'} if f else {}))
        chord('bas', t, 4, [BASS[b]], **({'dyn': 'p'} if f else {}))
        chord('cb', t, 4, [ROOT[b]], **({'dyn': 'p'} if f else {}))
        chord('vc', t, 4, [n(ROOT[b]) + 12], **({'dyn': 'p'} if f else {}))
        for beat in (1, 3):
            P['timp'].add(T(3 + b, beat), 1, N(TIMP[b] if b != 1 else 'D2'), **({'dyn': 'mp'} if f and beat == 1 else {}))
    line('hn', T(3), hymn_bars(range(4)), first={'dyn': 'mp'})
    P['vn1'].add(T(5), 8, N('A5'), trem=3, dyn='pp', wedge='<', wedge_end=True)
    P['vn2'].add(T(5), 8, N('D5'), trem=3, dyn='pp', wedge='<', wedge_end=True)
    for i in range(8): K.hit(T(6, 3) + i * .25, 'ftom2' if i < 4 else ['tom2', 'tom1', 'ftom', 'ftom2'][i % 4], **({'dyn': 'mf', 'wedge': '<'} if i == 0 else {}))

    # ============================================================ the riff, bars 7-14 and 41-48
    def riff(bar, rpass):
        """rpass 1: band and low brass; 2: with choir, horns, high strings; 3: same, louder; 4: everyone on the riff"""
        t0 = T(bar); f = {'dyn': 'fff'} if rpass in (1, 3) else {}
        t = t0
        for i, (d, x) in enumerate(RIFF):
            r = n(x); a = f if i == 0 else {}
            P['egtr'].add(t, d, gp(r), **a, **({'tech': 'normal'} if i == 0 and rpass == 1 else {}))
            P['ebass'].add(t, d, [r], **a)
            P['tba'].add(t, d, [r], **a)
            P['tbn'].add(t, d, [r + 12, r + 19], **a)
            P['cb'].add(t, d, [r], **a)
            P['vc'].add(t, d, [r + 12], **a)
            if rpass >= 2: P['bn'].add(t, d, [r + 12], **({'dyn': 'ff'} if i == 0 and rpass in (2, 3) else {}))
            if rpass == 4:
                for k, sh in (('hn', 24), ('tpt', 36), ('vn1', 36), ('vn2', 24), ('va', 24), ('ten', 24), ('bas', 12)):
                    P[k].add(t, d, [r + sh], **({'dyn': 'fff'} if i == 0 else {}))
            K.hit(t, 'kick')
            t += d
        for b in range(4):
            tb = t0 + b * 4
            if rpass == 1:
                K.hit(tb, 'crash', **({'dyn': 'ff'} if b == 0 else {})); K.hit(tb + 1, 'ride'); K.hit(tb + 2, 'snare'); K.hit(tb + 3, 'ride')
            else:
                for q in range(4): K.hit(tb + q, 'crash' if q != 2 else 'china' if b % 2 else 'crash2')
                K.hit(tb + 2, 'snare')
            P['timp'].add(tb, 1, N('D2') if b != 2 else N('Bb2'), art=['accent'], **({'dyn': 'ff'} if b == 0 else {}))
            P['timp'].add(tb + 2, 1, N('A2'))
        if rpass < 4:
            hc = [N('D4', 'F4', 'A4'), N('D4', 'F4', 'A4'), N('D4', 'F4', 'Bb4'), N('D4', 'F4', 'A4')]
            for b in range(4): P['hn'].add(t0 + b * 4, 4, hc[b], **({'dyn': 'f' if rpass == 1 else 'ff'} if b == 0 else {}))
        if rpass >= 2:
            ch = {'sop': ['D5', 'F5', 'D5', 'D5'], 'alt': ['A4', 'A4', 'Bb4', 'A4'], 'ten': ['F4', 'D4', 'F4', 'F4'], 'bas': ['D3', 'D3', 'Bb2', 'D3']}
            for k, ps in ch.items():
                if rpass == 4 and k in ('ten', 'bas'): continue
                for b in range(4): P[k].add(t0 + b * 4, 4, N(ps[b] if rpass < 4 else ps[0]), **({'dyn': 'ff' if rpass == 2 else 'fff'} if b == 0 else {}))
        if rpass in (2, 3):
            for k, p in (('vn1', 'D6'), ('vn2', 'A5'), ('va', 'F4')):
                P[k].add(t0, 16, N(p), trem=3, dyn='f', wedge='<', wedge_end=True)
            P['tpt'].add(t0 + 8, 8, N('D5', 'A5'), dyn='fff' if rpass == 3 else 'ff')
        P['cym'].add(t0, 1, ['x'], dyn='ff')

    riff(7, 1); riff(11, 2)
    for i, h in enumerate(['tom1', 'tom1', 'tom2', 'tom2']): K.hit(T(14, 4) + i * .25, h)

    # ============================================================ the hymn, bars 15-22
    t0 = T(15)
    line('sop', t0, hymn_bars(range(8)), first={'dyn': 'f'})
    for b in range(8):
        t = t0 + b * 4; f = b == 0; r = n(ROOT[b])
        chord('alt', t, 4, [ALTO[b]], **({'dyn': 'mf'} if f else {}))
        chord('ten', t, 4, [TENOR[b]], **({'dyn': 'mf'} if f else {}))
        chord('bas', t, 4, [BASS[b]], **({'dyn': 'mf'} if f else {}))
        P['egtr'].add(t, 4, gp(r), **({'dyn': 'f'} if f else {}))
        P['ebass'].add(t, 4, [r], **({'dyn': 'f'} if f else {}))
        P['cb'].add(t, 4, [r], **({'dyn': 'mp'} if f else {}))
        P['vc'].add(t, 4, [r + 12], **({'dyn': 'mp'} if f else {}))
        P['va'].add(t, 4, [n(TENOR[b])], **({'dyn': 'mp'} if f else {}))
        K.hit(t, 'kick', *(['crash'] if b in (0, 4) else []), **({'dyn': 'mf'} if f else {})); K.hit(t + 1.5, 'kick'); K.hit(t + 2, 'snare')
        for e8 in range(8): K.hit(t + e8 * .5, 'ride')
        if b >= 4:
            P['tbn'].add(t, 4, [r + 12, r + 19], **({'dyn': 'mp'} if b == 4 else {}))
            P['hn'].add(t, 4, N(ALTO[b], TENOR[b]) if n(ALTO[b]) - n(TENOR[b]) > 2 else N(TENOR[b]), **({'dyn': 'mf'} if b == 4 else {}))
            P['timp'].add(t, 2, N(TIMP[b]), **({'dyn': 'mp'} if b == 4 else {}))
    line('vn1', T(19), hymn_bars(range(4, 8)), shift=12, first={'dyn': 'mf'})
    line('vn2', T(19), hymn_bars(range(4, 8)), first={'dyn': 'mf'})
    P['cym'].add(t0, 1, ['x'], dyn='f')

    # ============================================================ the climb, bars 23-26
    climb = [('D2', 'D2', ['D5', 'A4', 'F4', 'D3']), ('Eb2', 'D2', ['Eb5', 'Bb4', 'G4', 'D3']),
             ('G2', 'D2', ['G5', 'Bb4', 'D4', 'D3']), ('A2', 'A1', ['A5', 'C#5', 'E4', 'A2'])]
    for b, (g, ped, (s, a_, te, bs)) in enumerate(climb):
        t = T(23 + b); f = b == 0
        P['egtr'].add(t, 4, gp(n(g)), trem=3, **({'dyn': 'f', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 3 else {}))
        for e8 in range(8): P['ebass'].add(t + e8 * .5, .5, N(ped), **({'dyn': 'f'} if f and e8 == 0 else {}))
        P['cb'].add(t, 4, N(ped), trem=3, **({'dyn': 'f'} if f else {}))
        P['tba'].add(t, 4, N(ped), **({'dyn': 'mf', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 3 else {}))
        for k, p in (('sop', s), ('alt', a_), ('ten', te), ('bas', bs)):
            P[k].add(t, 4, N(p), **({'dyn': 'mf', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 3 else {}))
        for k, p in (('vn1', n(s) + 12), ('vn2', n(s)), ('va', n(a_) - 12 if n(a_) - 12 >= 48 else n(a_))):
            P[k].add(t, 4, [p], trem=3, **({'dyn': 'mf', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 3 else {}))
        P['vc'].add(t, 4, [n(ped) + 12], trem=3, **({'dyn': 'f'} if f else {}))
        P['hn'].add(t, 4, N(a_, te) if n(a_) <= 74 else N(te), **({'dyn': 'mf', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 3 else {}))
        P['tbn'].add(t, 4, [n(ped) + 12, n(ped) + 19], **({'dyn': 'mf'} if f else {}))
    line('tpt', T(25), [(2, 'Bb4'), (2, 'C5'), (4, 'C#5')], first={'dyn': 'f', 'wedge': '<'})
    for q in range(12): P['timp'].add(T(23) + q, 1, N('D2'), **({'dyn': 'mf', 'wedge': '<'} if q == 0 else {}))
    P['timp'].add(T(26), 4, N('A2'), trem=3, wedge_end=True)
    for q in range(4): K.hit(T(23) + q, 'kick', 'ftom', *(['crash'] if q == 0 else []), **({'dyn': 'mf', 'wedge': '<'} if q == 0 else {}))
    for e8 in range(8): K.hit(T(24) + e8 * .5, 'kick' if e8 % 2 == 0 else 'ftom2', 'ftom' if e8 % 2 == 0 else 'tom2')
    for e8 in range(8): K.hit(T(25) + e8 * .5, 'snare', *(['kick'] if e8 % 2 == 0 else []))
    for s16 in range(12): K.hit(T(26) + s16 * .25, 'snare', *(['kick'] if s16 % 4 == 0 else []))
    for i, h in enumerate(['tom1', 'tom2', 'ftom', 'ftom2']): K.hit(T(26, 4) + i * .25, h, 'kick')
    P['cym'].add(T(23), 1, ['x'], dyn='mf')

    # ============================================================ the hymn at full force, bars 27-34
    t0 = T(27)
    line('sop', t0, hymn_bars(range(8)), first={'dyn': 'fff'})
    line('tpt', t0, hymn_bars(range(8)), first={'dyn': 'fff'})
    line('hn', t0, hymn_bars(range(8)), shift=-12, first={'dyn': 'fff'})
    line('vn1', t0, hymn_bars(range(8)), shift=12, first={'dyn': 'ff'})
    line('vn2', t0, hymn_bars(range(8)), first={'dyn': 'ff'})
    line('ob', t0, hymn_bars(range(8)), first={'dyn': 'ff'})
    for b in range(8):
        t = t0 + b * 4; f = b == 0; r = n(ROOT[b]); fff = {'dyn': 'fff'} if f else {}
        chord('alt', t, 4, [ALTO[b]], **fff); chord('ten', t, 4, [TENOR[b]], **fff); chord('bas', t, 4, [BASS[b]], **fff)
        P['va'].add(t, 4, [n(ALTO[b])], **({'dyn': 'ff'} if f else {}))
        P['vc'].add(t, 4, [r + 12], **({'dyn': 'ff'} if f else {}))
        P['cb'].add(t, 4, [r], **({'dyn': 'ff'} if f else {}))
        P['bn'].add(t, 4, [r + 12], **({'dyn': 'ff'} if f else {}))
        P['tbn'].add(t, 4, [r + 12, r + 19], **fff)
        P['tba'].add(t, 4, [r], **fff)
        for o, d in ((0, 1.5), (1.5, .5), (2, 2)):
            P['egtr'].add(t + o, d, gp(r), **({'dyn': 'fff'} if f and o == 0 else {}), **({'art': ['accent']} if o == 0 else {}))
            P['ebass'].add(t + o, d, [r], **({'dyn': 'fff'} if f and o == 0 else {}))
            K.hit(t + o, 'kick')
        K.hit(t, 'crash', **({'dyn': 'ff'} if f else {})); K.hit(t + 1, 'ride'); K.hit(t + 2, 'snare', 'crash2' if b % 2 else 'china'); K.hit(t + 3, 'ride')
        P['timp'].add(t, 1, N(TIMP[b]), art=['accent'], **({'dyn': 'ff'} if f else {}))
        P['timp'].add(t + 2, 1, N(TIMP[b]))
    P['cym'].add(T(27), 1, ['x'], dyn='ff'); P['cym'].add(T(31), 1, ['x'])
    P['tamt'].add(T(34), 4, ['x'], dyn='f')
    K.hit(T(34, 4) + .5, 'kick'); K.hit(T(34, 4) + .75, 'snare')

    # ============================================================ interlude, bars 35-40
    harm = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'A']
    for b, h in enumerate(harm):
        for i, p in enumerate(ARP[h]):
            a = {}
            if b == 0 and i == 0: a = {'dyn': 'mp', 'tech': 'clean'}
            if b == 4 and i == 0: a = {'dyn': 'mf', 'wedge': '<'}
            if b == 5 and i == 7: a = {'wedge_end': True}
            P['egtr2'].add(T(35 + b) + i * .5, .5, [p], **a)
    line('ob', T(35), hymn_bars(range(4)), first={'dyn': 'mp'})
    for b in range(4):
        r = n(['D2', 'Bb1', 'G1', 'A1'][b])
        P['cb'].add(T(35 + b), 1, [r + 12], **({'dyn': 'p', 'tech': 'pizz.'} if b == 0 else {}))
        P['cb'].add(T(35 + b, 3), 1, [r + 12])
        P['vc'].add(T(35 + b), 4, [r + 12], **({'dyn': 'pp'} if b == 0 else {}))
    P['vn1'].add(T(35), 16, N('A5'), dyn='pp')
    P['alt'].add(T(37), 8, N('D4'), dyn='pp')
    # bars 39-40: the swell back
    sw = [('D5', 'A4', 'F4', 'D3'), ('E5', 'C#5', 'E4', 'A2')]
    for b, (s, a_, te, bs) in enumerate(sw):
        t = T(39 + b); f = b == 0
        for k, p in (('sop', s), ('alt', a_), ('ten', te), ('bas', bs)):
            P[k].add(t, 4, N(p), **({'dyn': 'p', 'wedge': '<'} if f and k != 'alt' else {}), **({'wedge_end': True} if b == 1 else {}))
        for k, p in (('vn1', n(s) + 12), ('vn2', n(s)), ('va', n(te))):
            P[k].add(t, 4, [p], trem=3, **({'dyn': 'p', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 1 else {}))
        P['vc'].add(t, 4, [n(bs)], trem=3, **({'dyn': 'p', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 1 else {}))
        P['cb'].add(t, 4, [n(bs) - 12], trem=3, **({'dyn': 'p', 'tech': 'arco', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 1 else {}))
        P['hn'].add(t, 4, N(te) if b == 0 else N('E4'), **({'dyn': 'p', 'wedge': '<'} if f else {}), **({'wedge_end': True} if b == 1 else {}))
    P['alt'].events[-2].attrs.update(dyn='p', wedge='<')
    P['timp'].add(T(39), 4, N('D2'), trem=3, dyn='pp', wedge='<'); P['timp'].add(T(40), 4, N('A2'), trem=3, wedge_end=True)
    for s16 in range(16): K.hit(T(40) + s16 * .25, 'snare' if s16 < 12 else ['tom1', 'tom2', 'ftom', 'ftom2'][s16 % 4], **({'dyn': 'p', 'wedge': '<'} if s16 == 0 else {}))

    # ============================================================ the riff again, bars 41-48, and the end
    riff(41, 3); riff(45, 4)
    for i, h in enumerate(['snare', 'snare', 'tom1', 'tom2']): K.hit(T(44, 4) + i * .25, h)
    for i, h in enumerate(['tom1', 'tom2', 'ftom', 'ftom2']): K.hit(T(48, 4) + i * .25, h)
    t = T(49)
    end = {'egtr': gp(n('D2')), 'ebass': N('D2'), 'hn': N('D4', 'A4'), 'tpt': N('D5', 'A5'), 'tbn': N('D3', 'A3'), 'tba': N('D2'), 'bn': N('D3'),
           'ob': N('D5'), 'vn1': N('D6'), 'vn2': N('A5'), 'va': N('D4'), 'vc': N('D3'), 'cb': N('D2')}
    for k, p in end.items():
        a = {'dyn': 'fff'}
        if k in STRINGS: a['trem'] = 3
        if k not in ('egtr', 'ebass'): a.update(wedge='>', wedge_end=True)
        P[k].add(t, 8, p, **a)
    for k, p in (('sop', 'D5'), ('alt', 'A4'), ('ten', 'D4'), ('bas', 'D3')):
        P[k].add(t, 8, N(p), dyn='fff', wedge='>', wedge_end=True)
    fin = {'sop': 'A4', 'alt': 'F4', 'ten': 'D4', 'bas': 'D3'}
    for k, p in fin.items(): P[k].add(T(51), 4, N(p), dyn='pp', wedge='>', wedge_end=True, fermata=True)
    P['timp'].add(t, 8, N('D2'), trem=3, dyn='fff', wedge='>', wedge_end=True)
    P['tamt'].add(t, 4, ['x'], dyn='fff'); P['cym'].add(t, 1, ['x'], dyn='ff')
    K.hit(t, 'crash', 'crash2', 'kick', dyn='ff')

    P['kit'] = K.part()
    return Score('Doom choir', [(4, 4)] * BARS, TEMPI, [P[k] for k in KINDS], flats=True)


def validate(sc):
    total = BARS * 4; bad = []
    for p in sc.parts:
        evs = sorted(p.events, key=lambda e: e.start); p.events = evs
        for a, b in zip(evs, evs[1:]):
            if b.start < a.start + a.dur: bad.append((p.kind, float(a.start), float(a.dur), float(b.start)))
        if evs and evs[-1].start + evs[-1].dur > total: bad.append((p.kind, 'past the end', float(evs[-1].start)))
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
