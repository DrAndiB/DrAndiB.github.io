"""Shared helpers for writing a score from a bar-by-bar harmony plan.

A chord is five voices, low to high: [contrabass, cello, viola, violin 2, top].
H maps bar -> chord name. Each helper returns {bar: token string} for orch.py's notation.
"""
import re


def oc(text, k):
    """Shift every pitch in a token string by k octaves."""
    return re.sub(r'(?<![A-Za-z])([A-G][#-]*)(\d)', lambda m: f'{m.group(1)}{int(m.group(2)) + k}', text)


def split(n, beats, art=''):
    """A note filling a whole bar, written as tied notes music21 can notate (e.g. 5 beats -> 3~2)."""
    if beats in (1, 1.5, 2, 3, 4, 6):
        return f'{n}:{beats:g}{art}'
    if beats in (5, 7):
        a, b = (3, 2) if beats == 5 else (4, 3)
        return f'{n}:{a}{art}~ {n}:{b}{art}'
    raise ValueError(beats)


class Kit:
    def __init__(self, chords, H, beats, n):
        self.C = {k: v.split() for k, v in chords.items()}
        self.H, self.beats, self.n = H, beats, n

    def note(self, b, v, k=0):
        return oc(self.C[self.H[b]][v], k)

    def part(self, d):
        rest = f'r:{self.beats:g}' if self.beats in (1, 2, 3, 4, 6) else ' '.join(['r:3', 'r:2'] if self.beats == 5 else ['r:4', 'r:3'])
        return ' | '.join(d.get(b, rest) for b in range(1, self.n + 1))

    def held(self, v, bars, dyn=None, last=None, k=0, art=''):
        """Whole-bar chord tones, tied over when the next bar repeats the note."""
        dyn, last, out, bars = dyn or {}, last or {}, {}, list(bars)
        for i, b in enumerate(bars):
            n = self.note(b, v, k)
            nxt = bars[i + 1] if i + 1 < len(bars) else None
            tie = '~' if not art and nxt == b + 1 and self.note(nxt, v, k) == n and nxt not in dyn else ''
            out[b] = f"{dyn.get(b, '')} {split(n, self.beats, art)}{tie}{last.get(b, '')}".strip()
        return out

    def stack(self, vs, bars, dyn=None, last=None, k=0, art=''):
        """Whole-bar chord of several voices on one staff."""
        dyn, last = dyn or {}, last or {}
        out = {}
        for b in bars:
            n = '.'.join(self.note(b, v, k) for v in vs)
            out[b] = f"{dyn.get(b, '')} {split(n, self.beats, art)}{last.get(b, '')}".strip()
        return out

    def fig(self, bars, pattern, dyn=None, last=None, k=0):
        """A repeating figure per bar. pattern: list of (voice, length[, octave, art]) or ('r', length)."""
        dyn, last = dyn or {}, last or {}
        out = {}
        for b in bars:
            toks = []
            for p in pattern:
                if p[0] == 'r':
                    toks.append(f'r:{p[1]:g}'); continue
                v, ln = p[0], p[1]
                kk = k + (p[2] if len(p) > 2 else 0)
                art = p[3] if len(p) > 3 else ''
                toks.append(f'{self.note(b, v, kk)}:{ln:g}{art}')
            out[b] = (dyn.get(b, '') + ' ' + ' '.join(toks) + last.get(b, '')).strip()
        return out


def merge(*ds):
    out = {}
    for d in ds:
        for b, v in d.items():
            if b in out:
                raise ValueError(f'bar {b} written twice')
            out[b] = v
    return out


def seq(start, items, dyn=None, k=0):
    """Consecutive bars from a list of token strings, optionally shifted by k octaves; dyn: {index: 'mf'}."""
    dyn = dyn or {}
    return {start + i: (dyn.get(i, '') + ' ' + oc(t, k)).strip() for i, t in enumerate(items)}
