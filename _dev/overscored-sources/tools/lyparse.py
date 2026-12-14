"""Read the music of a generated Overscored .ly file: the subset of LilyPond its generators write.

parse(path) -> Ly with
  .vars[name]   -> list of voices; each voice a list of Ev (start, dur in whole notes as Fractions)
  .tempi        -> [(start, quarter notes per minute)] from the `marks` track
  .time         -> (num, den) from the `times` track
Pitches are MIDI numbers as written (c' = 60); drum notes keep their LilyPond name in .drum.
Things that only change the look of the page (clefs, ottava, overrides, breaks, colours) are skipped.
"""
import re
from dataclasses import dataclass, field
from fractions import Fraction as F

STEP = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
DYN = {'pppp', 'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'ffff', 'fp', 'sf', 'sfz', 'sff', 'sffz', 'sfp', 'rfz', 'fz'}
ART = {'.': 'st', '>': 'acc', '-': 'ten', '^': 'mar', '_': 'port', '!': 'stmo', '+': 'stopped'}
ART_CMD = {'staccato': 'st', 'accent': 'acc', 'tenuto': 'ten', 'marcato': 'mar', 'portato': 'port', 'staccatissimo': 'stmo',
           'fermata': 'fermata', 'flageolet': 'flag', 'arpeggio': 'arp', 'glissando': 'gliss', 'trill': 'trill', 'open': 'open', 'stopped': 'stopped'}
SKIP0 = {'break', 'pageBreak', 'noBreak', 'voiceOne', 'voiceTwo', 'voiceThree', 'voiceFour', 'oneVoice', 'dark', 'lit', 'stemUp', 'stemDown',
         'stemNeutral', 'once', 'startTextSpan', 'stopTextSpan', 'laissezVibrer', 'repeatTie', 'autoBeamOff', 'autoBeamOn', 'cadenzaOn',
         'cadenzaOff', 'mark', 'default', 'shape', 'tiny', 'small', 'normalsize', 'harmonic', 'sustainOn', 'sustainOff', 'unaCorda', 'treCorde',
         'startTrillSpan', 'stopTrillSpan', 'hideNotes', 'unHideNotes', 'improvisationOn', 'improvisationOff', 'xNotesOn', 'xNotesOff', 'ottava'}


@dataclass
class Ev:
    start: F
    dur: F
    pitches: list = field(default_factory=list)   # [] for a rest
    drum: str = None
    tie: bool = False
    arts: set = field(default_factory=set)
    dyns: list = field(default_factory=list)
    hair: list = field(default_factory=list)      # '<' '>' start, '!' stop
    texts: list = field(default_factory=list)
    trem: int = 0                                  # 8, 16, 32: single-note tremolo
    skip: bool = False                             # an s, not a rest


def strip_comments(s):
    s = re.sub(r'%\{.*?%\}', ' ', s, flags=re.S)
    out = []
    for line in s.split('\n'):
        q = False; cut = len(line)
        for i, ch in enumerate(line):
            if ch == '"' and (i == 0 or line[i - 1] != '\\'):
                q = not q
            elif ch == '%' and not q:
                cut = i; break
        out.append(line[:cut])
    return '\n'.join(out)


def block(s, i):
    """s[i] == '{': return the index after its matching '}' (strings respected)."""
    depth = 0; q = False
    while i < len(s):
        ch = s[i]
        if ch == '"' and s[i - 1] != '\\':
            q = not q
        elif not q:
            if ch == '{': depth += 1
            elif ch == '}':
                depth -= 1
                if depth == 0: return i + 1
        i += 1
    raise ValueError('unbalanced braces')


def definitions(src):
    """name = { ... } and name = \\drummode { ... }  ->  {name: (mode, body)}"""
    defs = {}
    for m in re.finditer(r'^([A-Za-z]+)\s*=\s*(\\(drummode|lyricmode)\s*)?\{', src, flags=re.M):
        j = block(src, m.end() - 1)
        defs[m.group(1)] = (m.group(3) or 'notes', src[m.end():j - 1])
    return defs


TOK = re.compile(r'''
   (?P<ws>\s+)
 | (?P<str>"(?:[^"\\]|\\.)*")
 | (?P<sep>\\\\)
 | (?P<cmd>\\(?:[A-Za-z][A-Za-z-]*|[<>!()\[\]]))
 | (?P<sim><<|>>)
 | (?P<ob>\{) | (?P<cb>\})
 | (?P<chord><[^<>]*>(?!>))
 | (?P<post>[-^_](?:[.>\-^_!+]|(?=\\|")))
 | (?P<word>[a-zA-Z]+[!?]?(?:[',]*)[!?]?)
 | (?P<frac>\d+/\d+(?![\d.*]))
 | (?P<dur>\d+\.*(?:\*\d+(?:/\d+)?)*)
 | (?P<trem>:\d+)
 | (?P<scheme>\#'?\([^()]*(?:\([^()]*\)[^()]*)*\)|\#[^\s{}]+)
 | (?P<other>[~|()\[\]=.,'<>*/:])
''', re.X)


def tokens(s):
    i = 0; out = []
    while i < len(s):
        m = TOK.match(s, i)
        if not m:
            raise ValueError(f'cannot read at {s[i:i + 40]!r}')
        if m.lastgroup != 'ws':
            out.append((m.lastgroup, m.group()))
        i = m.end()
    return out


def pitch(w):
    m = re.fullmatch(r"([a-g])((?:is|es|s)*)[!?]?([',]*)[!?]?", w)
    if not m: return None
    n, acc, octv = m.groups()
    a = 0
    for x in re.findall(r'is|es|s', acc):
        a += 1 if x == 'is' else -1
    if n in 'ae' and acc.startswith('s'):
        pass                                     # as, es (= aes, ees) already counted as -1
    return 48 + STEP[n] + a + 12 * (octv.count("'") - octv.count(','))


def dur_value(t):
    """'4.' -> F(3,8); '1*47' -> F(47); '\\breve' -> 2"""
    m = re.fullmatch(r'(\d+|\\breve|\\longa)(\.*)((?:\*\d+(?:/\d+)?)*)', t)
    base = {'\\breve': F(2), '\\longa': F(4)}.get(m.group(1)) or F(1, int(m.group(1)))
    v = base; add = base
    for _ in m.group(2):
        add /= 2; v += add
    for mult in re.findall(r'\*(\d+(?:/\d+)?)', m.group(3)):
        v *= F(mult)
    return v


def markup_text(toks, k):
    """toks[k] is \\markup or a string: return (plain text, next index)."""
    kind, val = toks[k]
    if kind == 'str':
        return val[1:-1], k + 1
    k += 1
    if toks[k][0] != 'ob':
        while toks[k][0] in ('cmd',) and toks[k][1] != '\\markup':   # \markup \italic "x"
            k += 1
        if toks[k][0] == 'str': return toks[k][1][1:-1], k + 1
        return '', k + 1
    depth = 0; words = []
    while True:
        kind, val = toks[k]
        if kind == 'ob': depth += 1
        elif kind == 'cb':
            depth -= 1
            if depth == 0: return ' '.join(words), k + 1
        elif kind == 'str': words.append(val[1:-1])
        elif kind == 'word' and depth > 0 and toks[k - 1][0] != 'cmd': words.append(val)
        k += 1


class Reader:
    def __init__(self, toks, mode, defs):
        self.t, self.mode, self.defs = toks, mode, defs
        self.k = 0; self.last = F(1, 4); self.scale = [F(1)]
        self.voices = {0: []}; self.nextv = 1
        self.tempi = []; self.time = None; self.transp = 0; self.vmap = {}

    def peek(self, o=0):
        return self.t[self.k + o] if self.k + o < len(self.t) else (None, None)

    def post(self, ev):
        """articulations, dynamics, hairpins, texts, ties after a note"""
        while self.k < len(self.t):
            kind, val = self.t[self.k]
            if kind == 'post':
                d = val[1:]
                if d and d in ART:
                    ev.arts.add(ART[d]); self.k += 1; continue
                self.k += 1; kind, val = self.t[self.k]
                if kind == 'str' or val == '\\markup':
                    tx, self.k = markup_text(self.t, self.k); ev.texts.append(tx); continue
                if kind == 'cmd' and val[1:] in ART_CMD:
                    ev.arts.add(ART_CMD[val[1:]]); self.k += 1; continue
                if kind == 'cmd' and val[1:] in DYN:
                    ev.dyns.append(val[1:]); self.k += 1; continue
                raise ValueError(f'post-event {val}')
            if kind == 'cmd':
                c = val[1:]
                if c in DYN: ev.dyns.append(c)
                elif c in ('<', '>'): ev.hair.append(c)
                elif c == '!': ev.hair.append('!')
                elif c in ART_CMD: ev.arts.add(ART_CMD[c])
                elif c in ('(', ')', '[', ']'): pass
                else: return
                self.k += 1; continue
            if kind == 'trem':
                ev.trem = int(val[1:]); self.k += 1; continue
            if kind == 'other' and val == '~':
                ev.tie = True; self.k += 1; continue
            if kind == 'other' and val in '()[]': self.k += 1; continue
            return

    def duration(self):
        kind, val = self.peek()
        if kind == 'dur':
            self.k += 1
            self.last = dur_value(re.sub(r'\*.*', '', val))
            return dur_value(val)
        if kind == 'cmd' and val in ('\\breve', '\\longa'):
            self.k += 1; self.last = dur_value(val); return self.last
        return self.last

    def note(self, pos, v, pitches=None, drum=None, skip=False):
        d = self.duration() * self.scale[-1]
        ev = Ev(pos, d, pitches or [], drum, skip=skip)
        self.post(ev)
        self.voices.setdefault(v, []).append(ev)
        return pos + d

    def music(self, pos, v, stop=None):
        """read until the closing brace or the end; return the position reached"""
        while self.k < len(self.t):
            kind, val = self.t[self.k]
            if kind == 'cb':
                self.k += 1; return pos
            if kind == 'ob':
                self.k += 1; pos = self.music(pos, v); continue
            if kind == 'sim':
                if val == '>>': self.k += 1; return pos
                self.k += 1; pos = self.simultaneous(pos, v); continue
            if kind == 'chord':
                self.k += 1
                if self.mode == 'drummode':
                    pos = self.note(pos, v, drum=' '.join(val[1:-1].split())); continue
                ps = [pitch(w) for w in re.findall(r"[a-g][a-z]*[!?]?[',]*[!?]?", val[1:-1])]
                if None in ps: raise ValueError(f'chord {val}')
                pos = self.note(pos, v, [p + self.transp for p in ps]); continue
            if kind == 'word':
                self.k += 1
                if val in ('r', 'R'):
                    pos = self.note(pos, v); continue
                if val == 's':
                    pos = self.note(pos, v, skip=True); continue
                if val == 'q':
                    prev = next(e for e in reversed(self.voices[v]) if e.pitches)
                    pos = self.note(pos, v, list(prev.pitches)); continue
                if self.mode == 'drummode':
                    pos = self.note(pos, v, drum=val.rstrip('!?')); continue
                p = pitch(val)
                if p is None: raise ValueError(f'word {val}')
                pos = self.note(pos, v, [p + self.transp]); continue
            if kind == 'cmd':
                pos = self.command(val[1:], pos, v); continue
            if kind in ('other',) and val in '|~()[]':
                self.k += 1; continue
            if kind == 'scheme':
                self.k += 1; continue
            raise ValueError(f'unexpected {kind} {val!r} near {self.t[self.k - 3:self.k + 3]}')
        return pos

    def voice(self, v, n):
        """the n-th branch of a << >> in voice v: the same voice number every time"""
        if n == 0: return v
        key = (v, n)
        if key not in self.vmap: self.vmap[key] = self.nextv; self.nextv += 1
        return self.vmap[key]

    def simultaneous(self, pos, v):
        """<< a \\\\ b >> or << { } \\new Voice { } >>: the first branch stays in voice v, the others get voices of their own"""
        ends = []; n = 0
        while True:
            kind, val = self.peek()
            if kind == 'sim' and val == '>>':
                self.k += 1; break
            if kind == 'sep':
                self.k += 1; continue
            if kind == 'cmd' and val == '\\new':
                self.k += 2
                if self.peek()[1] == '=': self.k += 2
                continue
            vv = self.voice(v, n); n += 1
            if kind == 'ob':
                self.k += 1; ends.append(self.music(pos, vv))
            elif kind == 'cmd':
                self.k += 1; ends.append(self.command(val[1:], pos, vv))
            else:
                raise ValueError(f'bare {kind} {val} inside << >>')
        return max(ends) if ends else pos

    def command(self, c, pos, v):
        t = self.t; self.k += 1
        if c in SKIP0:
            if c == 'ottava' and self.peek()[0] == 'scheme': self.k += 1
            return pos
        if c in DYN or c in ('<', '>', '!'):
            prev = self.voices[v][-1] if self.voices.get(v) else None
            if prev is None: raise ValueError(f'\\{c} before any note')
            (prev.dyns if c in DYN else prev.hair).append(c)
            return pos
        if c in ART_CMD:
            self.voices[v][-1].arts.add(ART_CMD[c]); return pos
        if c in ('clef',):
            self.k += 1; return pos
        if c == 'key':
            self.k += 2; return pos
        if c == 'time':
            n, d = t[self.k][1].split('/'); self.time = (int(n), int(d)); self.k += 1; return pos
        if c == 'bar':
            self.k += 1; return pos
        if c in ('override', 'revert', 'set', 'unset'):
            # \override Grob.prop = #value   |  \set Staff.x = ...  | \revert Grob.prop
            self.k += 1
            while self.peek()[1] in ('.',) or (self.peek()[0] == 'word' and self.t[self.k - 1][1] == '.'):
                self.k += 1
            if self.peek()[1] == '=':
                self.k += 1
                if self.peek()[0] == 'cmd' and self.peek()[1] == '\\markup': _, self.k = markup_text(self.t, self.k)
                else: self.k += 1
            elif self.peek()[0] == 'scheme' and c == 'override':   # \override X #'prop = #val
                self.k += 1
                if self.peek()[1] == '=': self.k += 2
            return pos
        if c == 'transposition':
            p = pitch(t[self.k][1]); self.k += 1; self.transp = p - 60; return pos
        if c in ('tuplet', 'times'):
            n, d = map(int, t[self.k][1].split('/')); self.k += 1
            f = F(d, n) if c == 'tuplet' else F(n, d)
            if self.peek()[0] == 'dur' or self.peek()[0] == 'num': self.k += 1    # \tuplet 3/2 8 { }
            self.scale.append(self.scale[-1] * f)
            if self.peek()[0] != 'ob': raise ValueError('tuplet without braces')
            self.k += 1; pos = self.music(pos, v); self.scale.pop(); return pos
        if c == 'repeat':
            kind = t[self.k][1]; n = int(t[self.k + 1][1]); self.k += 2
            if kind != 'unfold' and kind != 'percent': raise ValueError(f'\\repeat {kind}')
            start = self.k
            for _ in range(n):
                self.k = start + 1; pos = self.music(pos, v)
            return pos
        if c == 'tempo':
            txt = None
            if self.peek()[0] == 'str' or self.peek()[1] == '\\markup':
                txt, self.k = markup_text(self.t, self.k)
            bpm = None
            if self.peek()[0] in ('dur', 'num') and self.t[self.k + 1][1] == '=':
                unit = dur_value(self.peek()[1]); bpm = int(self.t[self.k + 2][1]) * unit * 4; self.k += 3
            self.tempi.append((pos, bpm, txt)); return pos
        if c == 'markup':
            self.k -= 1; _, self.k = markup_text(self.t, self.k); return pos
        if c == 'new':
            self.k += 1
            if self.peek()[1] == '=': self.k += 2
            return pos
        if c in self.defs:
            mode, body = self.defs[c]
            sub = Reader(tokens(body), mode, self.defs); sub.last = self.last
            end = sub.music(pos, 0)
            for vv, evs in sub.voices.items():
                self.voices.setdefault(v if vv == 0 else self.nextv + vv - 1, []).extend(evs)
            self.nextv += len(sub.voices) - 1
            return end
        if c in ('rest',):
            return pos
        raise ValueError(f'unknown command \\{c}')


class Ly:
    def __init__(self, path):
        src = strip_comments(open(path, encoding='utf-8').read())
        self.defs = definitions(src)
        self.vars = {}
        for name, (mode, body) in self.defs.items():
            if mode == 'lyricmode' or name in ('dark', 'lit') or name.endswith('Words'):
                continue
            try:
                r = Reader(tokens(body), mode, self.defs)
                end = r.music(F(0), 0)
            except Exception as e:
                self.errors = getattr(self, 'errors', {}); self.errors[name] = str(e)[:200]; continue
            self.vars[name] = r
            r.length = end
        self.tempi = self.vars['marks'].tempi if 'marks' in self.vars else []
        self.time = (self.vars.get('times') or self.vars.get('keys')).time if ('times' in self.vars or 'keys' in self.vars) else None


if __name__ == '__main__':
    import sys
    ly = Ly(sys.argv[1])
    print('time', ly.time, 'tempi', [(float(p), b and float(b), t) for p, b, t in ly.tempi])
    for n, e in getattr(ly, 'errors', {}).items(): print('ERROR', n, e)
    for n, r in ly.vars.items():
        evs = sum(len(x) for x in r.voices.values())
        print(f'{n:12s} voices {len(r.voices)}  events {evs:4d}  length {float(r.length):7.3f} wholes  transp {r.transp}')
