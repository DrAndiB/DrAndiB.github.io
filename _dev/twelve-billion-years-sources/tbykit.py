"""Twelve billion years: shared pieces for the five scores. Writes through rockorch/rx.py (MusicXML -> MuseScore 4 + Muse Sounds).
T(bar, beat) gives the position in quarter notes. In the first score (t1 to t5) every bar lasted 4 seconds; since the new cut of
19 December 2026 a piece has a tempo plan, [(bars, quarter notes a minute), ...], and sec(bar, beat) gives the time."""
import sys, re
from pathlib import Path
ROCK = Path(__file__).resolve().parents[3] / 'rockorch'
sys.path.insert(0, str(ROCK))
import rx
from rx import Part, Score
rx.DIV = 24                                                    # so 32nds can be written: impacts are placed to 1/16 s
rx.KIND.update({'hp': ('Harp', 'pluck.harp', ('G', 2, 0), None), 'cel': ('Celesta', 'keyboard.celesta', ('G', 2, 0), (7, 12)),
                'hn2': ('Horns 3.4', 'brass.french-horn', ('G', 2, 0), (-4, -7)), 'bcl': ('Bass Clarinet', 'wind.reed.clarinet.bass', ('G', 2, 0), (-8, -14)),
                # a cello line of its own; the solo cello sample was tried and is up to 20 dB louder on single notes
                'svc': ('Violoncellos', None, ('F', 4, 0), None)})
_pieces = rx.pieces


def pieces(start, dur, bar_start):
    """rx.pieces, but a note or rest that is exactly one triplet value is written as that, and a span that begins or ends
    on a third of a beat (the Uranus impact falls 6 2/3 s into its event) gets triplet values up to the next or from the last whole beat."""
    for v, name in rx.TRIP:
        if dur == v:
            return [(start, v, name, 0, 'trip')]
    F = rx.F
    off = lambda x: ((x - bar_start) * 8) % 1 != 0             # not on the grid of 32nds

    def thirds(a, b):
        out = []
        while a < b:
            v, name = next((v, name) for v, name in rx.TRIP if v <= b - a)
            out.append((a, v, name, 0, 'trip')); a += v
        return out
    end, head, tail = start + dur, [], []
    if off(start):
        nxt = bar_start + F(int(start - bar_start) + 1)
        head = thirds(start, min(end, nxt)); start = min(end, nxt)
    if start < end and off(end):
        last = max(start, bar_start + F(int(end - bar_start)))
        tail = thirds(last, end); end = last
    return head + (_pieces(start, end - start, bar_start) if start < end else []) + tail


rx.pieces = pieces
ORDER = ['fl', 'ob', 'cl', 'bcl', 'bn', 'hn', 'hn2', 'tpt', 'tbn', 'tba', 'timp', 'cym', 'bd', 'tamt', 'cel', 'hp',
         'sop', 'alt', 'ten', 'bas', 'svc', 'vn1', 'vn2', 'va', 'vc', 'cb']
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
RANGE = {'fl': (60, 96), 'ob': (58, 91), 'cl': (50, 91), 'bcl': (34, 77), 'bn': (34, 72), 'hn': (41, 77), 'hn2': (36, 77), 'tpt': (54, 84), 'tbn': (40, 72),
         'tba': (26, 60), 'timp': (38, 57), 'cel': (60, 108), 'hp': (24, 103), 'sop': (60, 81), 'alt': (53, 74), 'ten': (47, 69), 'bas': (40, 62),
         'vn1': (55, 100), 'vn2': (55, 96), 'va': (48, 86), 'vc': (36, 76), 'svc': (36, 81), 'cb': (24, 60)}

NOISE = [60]                                                   # any pitch, for the unpitched parts
# what the mastering of the first score added to each of its files, in dB: with these a passage keeps the level it had there
GAINS = {'t1': -3.6, 't2': -1.2, 't3': 0.1, 't4': 1.4, 't5': -2.9}
END = dict(wedge_end=True)


def grow(d): return dict(dyn=d, wedge='<')
def fade(d): return dict(dyn=d, wedge='>', wedge_end=True)
def sink(d): return dict(dyn=d, wedge='>')


def reride(pts, t0, t1, new):
    """Level points with those from second t0 to second t1 replaced by new ones."""
    return sorted([p for p in pts if not t0 <= p[0] <= t1] + [(round(t, 3), round(v, 2)) for t, v in new])


def lift(pts, t0, deltas):
    """Level points with the stretch covered by deltas, [(seconds after t0, dB), ...], raised or lowered by those amounts. The first and the last
    of them should be 0, so that the curve joins what is around it."""
    pts = sorted(pts); ts, vs = zip(*pts)
    lev = lambda t: vs[0] if t <= ts[0] else vs[-1] if t >= ts[-1] else next(v0 + (v1 - v0) * (t - a) / (b - a) for (a, v0), (b, v1) in zip(pts, pts[1:]) if a <= t <= b)
    return reride(pts, t0 + deltas[0][0], t0 + deltas[-1][0], [(t0 + dt, lev(t0 + dt) + d) for dt, d in deltas])


def n(s):
    m = re.fullmatch(r'([A-G])([#b]*)(-?\d)', s)
    return PC[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)


def up(chord):
    return [n(x) for x in chord.split()]


class Piece:
    def __init__(self, title, bars=None, bpm=60, beats=4, flats=False, plan=None, last=None):
        """plan: [(bars, bpm), ...]; last: the number of beats of the last bar, if it is shorter than the others."""
        self.plan = plan or [(bars, bpm)]
        bars = sum(b for b, _ in self.plan)
        self.title, self.bars, self.bpm, self.beats, self.flats, self.last = title, bars, self.plan[0][1], beats, flats, last
        self.bpms = [round(t, 3) for b, t in self.plan for _ in range(b)]
        self.P = {k: Part(k) for k in ORDER}

    def total(self):
        return self.bars * self.beats - (self.beats - self.last if self.last else 0)

    def sec_at(self, q):
        """Seconds at the quarter-note position q."""
        q, t, b = float(q), 0.0, 0
        while b < self.bars - 1 and q >= (b + 1) * self.beats:
            t += self.beats * 60 / self.bpms[b]; b += 1
        return t + (q - b * self.beats) * 60 / self.bpms[b]

    def sec(self, bar, beat=1):
        return self.sec_at(self.T(bar, beat))

    def seconds(self):
        return self.sec_at(self.total())

    def cut(self, kinds, bar, beat, bar2, beat2=1):
        """Take out what begins from (bar, beat) up to, not including, (bar2, beat2)."""
        a, b = self.T(bar, beat), self.T(bar2, beat2)
        for k in kinds.split():
            p = self.P[k]; d = getattr(p, 'd', 0); real = getattr(p, 'part', p)
            real.events[:] = [e for e in real.events if not a + d <= e.start < b + d]

    def mark(self, kinds, bar, beat, **a):
        """Change the marks of the note that begins at (bar, beat): mark('vc', 27, 3, dyn='f', wedge='>')."""
        t = self.T(bar, beat)
        for k in kinds.split():
            p = self.P[k]; d = getattr(p, 'd', 0); real = getattr(p, 'part', p)
            hit = [e for e in real.events if abs(e.start - (t + d)) < 1e-6]
            assert hit, ('no note there', k, bar, beat)
            for e in hit: e.attrs.update(a)

    def ride(self, old, bars, shift=0, gain=0.0):
        """Level points [(second, dB)] of a passage of the first score (60 to the minute, 4 s a bar), for its bars (first, last), moved to where they are now."""
        a, b = (bars[0] - 1) * 4.0, bars[1] * 4.0
        ts, vs = zip(*old)
        lev = lambda t: vs[0] if t <= ts[0] else vs[-1] if t >= ts[-1] else next(v0 + (v1 - v0) * (t - t0) / (t1 - t0) for (t0, v0), (t1, v1) in zip(old, old[1:]) if t0 <= t <= t1)
        pts = [(a, lev(a))] + [(t, v) for t, v in old if a < t < b] + [(b - .01, lev(b - .01))]
        return [(round(self.sec_at(t + shift * 4), 3), round(v + gain, 2)) for t, v in pts]

    def T(self, bar, beat=1):
        return (bar - 1) * self.beats + (beat - 1)

    def put(self, kinds, bar, beat, dur, pitches, **a):
        """One note or chord ('D3 A3') in one or several parts."""
        ps = up(pitches) if isinstance(pitches, str) else list(pitches)
        for k in kinds.split():
            self.P[k].add(self.T(bar, beat), dur, ps, **a)

    def swell(self, kinds, bar, beat, dur, pitches, way, **a):
        """A note with a hairpin over its whole length."""
        self.put(kinds, bar, beat, dur, pitches, wedge=way, wedge_end=True, **a)

    def line(self, kinds, bar, beat, text, oct=0, first=None, last=None):
        """A melody: 'A3:1 D4:1 E4:2', 'r:1' rests, 'D3.A3:2' chords, '*' after the length for an accent."""
        toks = text.split()
        notes = [i for i, t in enumerate(toks) if not t.startswith('r:')]
        for k in kinds.split():
            t = self.T(bar, beat)
            for i, tok in enumerate(toks):
                p, d = tok.split(':')
                acc = d.endswith('*')
                d = float(d.rstrip('*'))
                if p != 'r':
                    a = dict(first or {}) if i == notes[0] else {}
                    if i == notes[-1]:
                        a.update(last or {})
                    if acc:
                        a['art'] = ['accent']
                    self.P[k].add(t, d, [n(x) + 12 * oct for x in p.split('.')], **a)
                t += d

    def run(self, kinds, bar, beat, step, pitches, **first):
        """Equal notes, one after the other."""
        ps = up(pitches) if isinstance(pitches, str) else pitches
        for k in kinds.split():
            for i, p in enumerate(ps):
                self.P[k].add(self.T(bar, beat) + i * step, step, [p], **(first if i == 0 else {}))

    def loop(self, kinds, bar, beat, count, pattern, book, step=.5, oct=0, **first):
        """An endless pattern of chord-tone numbers; book holds one chord for every 2 beats, so the harmony may change under it."""
        for k in kinds.split():
            for i in range(count):
                c = up(book[min(int(i * step // 2), len(book) - 1)])
                self.P[k].add(self.T(bar, beat) + i * step, step, [c[pattern[i % len(pattern)]] + 12 * oct], **(first if i == 0 else {}))

    def cells(self, kind, bar, beat, until, period, book, oct=0, size=3, step=.5, **first):
        """The figure of life: three short rising notes, again every `period` steps up to the bar `until`; book: {bar: 'A4 D5 E5'}."""
        q, end, new = self.T(bar, beat), self.T(until + 1), True
        while q < end:
            for i in range(size):
                at = q + i * step
                if at + step > end: break
                self.P[kind].add(at, step, [up(book[int(at // self.beats) + 1])[i] + 12 * oct], **(first if new else {})); new = False
            q += period * step

    def score(self):
        parts = [p for p in self.P.values() if p.events]
        for p in parts:
            p.events.sort(key=lambda e: e.start)
            close = None                                       # a hairpin that is still open ends where the next dynamic or hairpin begins
            for a, e in zip([None] + p.events, p.events):
                if close and (e.attrs.get('dyn') or e.attrs.get('wedge')):
                    a.attrs['wedge_end'] = True; close = None; self.closed = getattr(self, 'closed', 0) + 1
                if e.attrs.get('wedge') in ('<', '>'): close = e
                if e.attrs.get('wedge_end'): close = None
        bars = [(self.beats, 4)] * self.bars
        if self.last: bars[-1] = (self.last, 4)
        tempi = [(b * self.beats, t) for b, t in enumerate(self.bpms) if b == 0 or t != self.bpms[b - 1]]
        return Score(self.title, bars, tempi, parts, self.flats)

    def problems(self):
        total, bad = self.total(), []
        bar = lambda q: round(float(q) / self.beats + 1, 3)
        for k, p in self.P.items():
            evs = sorted(p.events, key=lambda e: e.start)
            for a, b in zip(evs, evs[1:]):
                if b.start < a.start + a.dur:
                    bad.append((k, 'overlap', bar(a.start), bar(b.start)))
            if evs and evs[-1].start + evs[-1].dur > total:
                bad.append((k, 'past the end'))
            for e in evs:
                for x in e.pitches:
                    if k in RANGE and not RANGE[k][0] <= x <= RANGE[k][1]:
                        bad.append((k, 'range', x, bar(e.start)))
        return bad


class _Shifted:
    def __init__(self, part, d): self.part, self.d = part, d
    def add(self, start, dur, pitches=(), **a): self.part.add(start + self.d, dur, pitches, **a); return self
    @property
    def events(self): return self.part.events


class View(Piece):
    """A passage written with the bar numbers of another score: its bar b is bar b + shift of the piece S.
    Everything a passage does goes through P[...].add, so only that is moved; books that are keyed by bar keep their own numbers."""
    def __init__(self, S, shift):
        self.S, self.beats, self.shift = S, S.beats, shift
        self.P = {k: _Shifted(p, shift * S.beats) for k, p in S.P.items()}
