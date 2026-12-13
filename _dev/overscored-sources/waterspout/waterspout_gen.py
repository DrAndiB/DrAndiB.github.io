#!/usr/bin/env python3
"""WATERSPOUT - after the nursery rhyme of the very small spider.
One arc in 12/8. The traditional tune is never varied; it runs at four speeds at once:
  cantus : one note per bar in the basses (the harmony of the piece IS the tune)
  meso   : horns, six times slower than sung (three times slower in the rain and the sun)
  micro  : strings, all twelve notes of the first line in every bar
  x1     : solo piano, once, when the sun comes out
The chorus is wordless."""
from pathlib import Path
HERE = Path(__file__).resolve().parent
import re

NB = 44
TOKEN = re.compile(r"^([<(\[]*)([a-g](?:is|es)?)([',]*)(.*)$")


def tr(music, shift):
    out = []
    for tok in music.split(" "):
        m = TOKEN.match(tok)
        if m and not (m.group(4)[:1].isalpha()):
            pre, note, octv, rest = m.groups()
            n = octv.count("'") - octv.count(",") + shift
            out.append(pre + note + ("'" * n if n >= 0 else "," * -n) + rest)
        else:
            out.append(tok)
    return " ".join(out)


def it(text):
    return '^\\markup{\\italic "%s"}' % text


def first(music, extra):
    start = music.index(">") if music.startswith("<") else 0
    j = music.find(" ", start)
    if j < 0:
        j = len(music)
    return music[:j] + extra + music[j:]


P = {}


def put(part, start, lst):
    for i, m in enumerate(lst):
        P.setdefault(part, {})[start + i] = m


def add(part, bar, extra):
    P[part][bar] = first(P[part][bar], extra)


# ───────── pitch helpers: D natural minor, step 0 = d (D3) ─────────
SC = ["d", "e", "f", "g", "a", "bes", "c"]


def pit(n):
    name = SC[n % 7]
    o = n // 7 + (1 if name == "c" else 0)
    return name + ("'" * o if o >= 0 else "," * -o)


LINE = [0, 0, 0, 1, 2, 2, 2, 1, 0, 1, 2, 0]          # the first line of the tune, as scale steps


def ost(n):                                             # micro: the whole line in one bar
    return " ".join(pit(n + s) + ("8" if i == 0 else "") for i, s in enumerate(LINE))


def fall(n, count, dur):                                # rain: descending scale
    return " ".join(pit(n - i) + (dur if i == 0 else "") for i in range(count))


# ───────── cantus: the tune, one note per bar ─────────
CANTUS = {2: "a,"}
for b, n in zip(range(3, 15), "d d d e f f f e d e f d".split()): CANTUS[b] = n            # climbed up the spout
for b, n in zip(range(15, 25), "f f g a a g f g a f".split()): CANTUS[b] = n               # the rain
for b, n in zip(range(26, 36), "d d e fis fis e d e fis d".split()): CANTUS[b] = n         # the sun (major)
CANTUS[36] = CANTUS[37] = "a,"
for b, n in zip(range(38, 44), "d d d e f f".split()): CANTUS[b] = n                       # ...again
CDYN = {2: "\\pp", 6: "\\p", 9: "\\mf", 12: "\\f\\<", 15: "\\fff", 20: "\\ff\\>", 24: "\\pp", 26: "\\pp", 36: "\\pp", 38: "\\p\\<", 43: "\\fff"}


def cantus(part, shift=0, octaves=False, dyn=True, bars=None):
    for b, n in CANTUS.items():
        if bars and b not in bars:
            continue
        n2 = tr(n, shift)
        note = "<%s %s>1." % (tr(n2, -1), n2) if octaves else n2 + "1."
        P.setdefault(part, {})[b] = note + (CDYN.get(b, "") if dyn else "")


cantus("db"); add("db", 2, it("senza vibrato, forever"))
cantus("synth", -1); add("synth", 2, it("sub-bass: felt, not heard"))
cantus("orgP", dyn=False)
cantus("pnoL", octaves=True, bars=set(range(3, 25)) | set(range(38, 44)))
P["pnoL"][3] = first(P["pnoL"][3], "\\pp" + it("like a door closing, far away"))

# ───────── the tick ─────────
TICK = "wbh8-. r4 wbl8-. r4 wbh8-. r4 wbl8-. r4"
put("tick", 1, [first(TICK, "\\pp" + it("a dripping tap, close-miked"))] + [TICK] * 24)
put("tick", 26, ["R1." + it("(the dripping stops)")])
put("tick", 36, [first(TICK, "\\pp" + it("(it starts again)"))] + [TICK] * 7)
put("tick", 44, ["wbh8-.\\pp" + it("D.C. ad infinitum") + " r4 r4. r2.\\fermata"])

# ───────── braams (bars 2 and 36) ─────────
for b in (2, 36):
    put("tbn", b, ["<a, e>2.\\fp\\<~ <a, e>2.\\mf"])
    put("btbn", b, ["a,2.\\fp\\<~ a,2.\\mf"])
    put("tuba", b, ["a,,2.\\fp\\<~ a,,2.\\mf"])
add("tbn", 2, it("braam (there is no other word)"))

# ═════════ A. THE CLIMB (bars 3-14) ═════════
M6 = ["d'1.", "d'2. d'2.~", "d'2. e'2.", "f'1.~", "f'2. f'2.~", "f'2. f'2.", "e'1.", "d'2. e'2.~", "e'2. f'2.", "d'1.~", "d'1.~", "d'1."]
put("hnA", 3, M6)
add("hnA", 3, "\\p" + it("the tune, six times too slow; bells down (for now)")); add("hnA", 9, "\\mf"); add("hnA", 12, "\\<")
put("hnB", 9, M6[6:]); add("hnB", 9, "\\mf"); add("hnB", 12, "\\<")
put("tbn", 9, [tr(x, -1) for x in M6[6:]]); add("tbn", 9, "\\mf"); add("tbn", 12, "\\<")
cantus("btbn", bars=set(range(9, 21)), dyn=False); add("btbn", 9, "\\mf"); add("btbn", 12, "\\<"); add("btbn", 15, "\\fff")
cantus("tuba", -1, bars=set(range(9, 21)), dyn=False); add("tuba", 9, "\\mf"); add("tuba", 12, "\\<"); add("tuba", 15, "\\fff")

CL = {3: 0, 4: 0, 5: 0, 6: 1, 7: 2, 8: 2, 9: 2, 10: 1, 11: 0, 12: 1, 13: 2, 14: 0}      # ostinato base = cantus
LAYER = {"vc": (0, 3), "va": (4, 6), "vB": (9, 9), "vA": (14, 12)}                         # (interval above, entry bar)
for part, (up, entry) in LAYER.items():
    for b, n in CL.items():
        if b >= entry:
            put(part, b, [ost(n + up)])
add("vc", 3, "\\pp" + it("spicc., at the tip: eight legs")); add("vc", 6, "\\p"); add("vc", 9, "\\mf"); add("vc", 12, "\\f\\<")
add("va", 6, "\\p" + it("spicc.")); add("va", 9, "\\mf"); add("va", 12, "\\f\\<")
add("vB", 9, "\\mp" + it("spicc.")); add("vB", 12, "\\f\\<")
put("vA", 2, ["a'''1.\\ppp\\flageolet" + it("a single thread") + "~"] + ["a'''1.~"] * 8 + ["a'''1."])
add("vA", 12, "\\mf\\<" + it("spicc."))

D1 = "bd4.-> r4. bd4-> bd8 r4."
D2 = "bd4.-> bd4 bd8 bd4.-> bd8 bd bd"
D2T = "<bd tt>4.-> bd4 bd8 bd4.-> bd8 bd bd"
put("drums", 9, [first(D1, "\\mp" + it("taiko and bass drum")), D1, D1, first(D2, "\\f\\<"), D2, D2])
put("timp", 12, ["e1.:32\\p\\<", "f1.:32", "d1.:32"])
CH = {"d": "<d' f' a'>", "e": "<e' g' bes'>", "f": "<f' a' c''>"}
put("orgR", 9, [CH[CANTUS[b]] + "1." for b in range(9, 15)]); add("orgR", 9, "\\p"); add("orgR", 12, "\\<")
put("orgL", 12, [tr(CH[CANTUS[b]], -1) + "1." for b in range(12, 15)])
put("chW", 12, ["<g' bes'>1.\\p\\<(", "<a' c''>1.", "<a' d''>1.)"])
put("chM", 12, ["<e bes>1.\\p\\<(", "<f c'>1.", "<d a>1.)"])

# ═════════ B. THE RAIN (bars 15-24) ═════════
def meso3(A, B, C):       # a line of the tune, three times too slow, laid across six bars
    return ["%s2.~ %s4. %s4.~" % (A, A, A), "%s4. %s4. %s2.~" % (A, B, C), "%s4. r2. %s4." % (C, C),
            "%s2. %s4. %s4.~" % (B, A, B), "%s4. %s4. %s2.~" % (B, C, A), "%s1." % A]
RAIN = meso3("f'", "g'", "a'")
put("hnA", 15, RAIN); add("hnA", 15, "\\fff" + it("bells up; tutta forza"))
put("hnB", 15, RAIN); add("hnB", 15, "\\fff" + it("bells up; tutta forza"))
put("tbn", 15, [tr(x, -1) for x in RAIN]); add("tbn", 15, "\\fff")
PL = {15: 0, 16: 0, 17: 3, 18: 4, 19: 7}
for part, (up, _) in LAYER.items():
    for b, n in PL.items():
        put(part, b, [ost(n + up)])
    add(part, 15, "\\fff")
put("drums", 15, [first(D2T, "\\fff"), D2, D2, D2T, D2, "<bd tt>4.-> r4. r2."])
put("timp", 15, ["f,1.:32\\fff", "f,1.:32", "g,1.:32", "a,1.:32", "a,1.:32", "g,4.-> r4. r2."])
put("orgR", 15, ["<d' f' a' d''>1.\\fff" + it("everything"), "<d' f' a' d''>1.", "<d' g' bes' d''>1.", "<e' a' c'' e''>1.", "<f' a' d'' f''>1.", "<d' g' bes'>2.\\>~ <d' g' bes'>2.\\p"])
put("orgL", 15, ["<d f a d'>1.", "<d f a d'>1.", "<d g bes d'>1.", "<e a c' e'>1.", "<f a d' f'>1.", "<d g bes>1."])
put("chW", 15, ["<a' d''>1.\\fff(", "<a' d''>1.", "<bes' d''>1.", "<a' e''>1.", "<a' f''>1.", "<bes' d''>2.\\>~ <bes' d''>2.\\p)"])
put("chM", 15, ["<f d'>1.\\fff(", "<f d'>1.", "<g d'>1.", "<a e'>1.", "<a f'>1.", "<g d'>2.~ <g d'>2.)"])
# the wash-out
put("vA", 20, [first(fall(25, 12, "16"), "\\ff" + it("rain")) + " " + fall(23, 12, "16"), first(fall(21, 12, "16"), "\\f") + " " + fall(18, 12, "16"),
               first(fall(18, 12, "8"), "\\mf\\>"), "a'4.\\p^\"pizz.\" f'4. d'4. a4.", "d'4.\\pp r4. r2."])
put("vB", 20, ["r4. " + first(fall(21, 12, "16"), "\\ff" + it("rain")) + " r4.", "r4. " + first(fall(18, 12, "16"), "\\f") + " r4.",
               first(fall(16, 12, "8"), "\\mf\\>"), "r4. f'4.\\p^\"pizz.\" d'4. a4."])
put("va", 20, ["r2. " + first(fall(18, 12, "16"), "\\ff" + it("rain")), first(fall(14, 12, "16"), "\\f") + " r2.",
               first(fall(11, 12, "8"), "\\mf\\>"), "d'4.\\p^\"pizz.\" a4. f4. d4."])
put("vc", 20, [first(ost(3), "\\f"), first(ost(0), "\\mf"), first(ost(3), "\\mp\\>"), "a4.\\p^\"pizz.\" r4. e4. r4."])

# ═════════ C. THE SUN (bars 26-35, D major) ═════════
SUN = meso3("d'", "e'", "fis'")
put("solo", 26, SUN); add("solo", 26, "\\mp(" + it("senza vibrato; then, slowly, with all of it"))
P["solo"][31] = "d'1.)"
put("solo", 36, ["a1.\\pp" + it("the memory of it") + "~", "a1."])
T = ["d''4 d''8 d''4 e''8 fis''4. fis''4 fis''8", "e''4 d''8 e''4 fis''8 d''2.", "fis''4. fis''4 g''8 a''4. r4 a''8", "g''4 fis''8 g''4 a''8 fis''2.",
     "d''4. d''4 e''8 fis''4. r4 fis''8", "e''4 d''8 e''4 fis''8 d''4. r8 a'8 a'", "d''4 d''8 d''4 e''8 fis''4. fis''4 fis''8", "e''4 d''8 e''4 fis''8 d''2."]
put("pnoR", 27, ["r2. r4. r4 a'8\\p" + it("simply; as if for the first time")] + T)
put("pnoL", 28, ["e1.", "fis1.", "fis1.", "e1.", "d1.", "e1.", "fis1.", "<d, d>1."])
def sus(part, notes, text=None):
    lst = [n + "1." for n in notes[:9]] + ["%s2.\\>~ %s2.\\pp" % (notes[9], notes[9])]
    put(part, 26, lst); add(part, 26, "\\pp" + (it(text) if text else "")); add(part, 32, "\\mp\\<"); add(part, 34, "\\mf")
sus("vA", ["a''", "a''", "a''", "a''", "b''", "b''", "a''", "a''", "a''", "a''"], "arco, like light through a window")
sus("vB", ["fis'", "fis'", "e'", "fis'", "fis'", "g'", "fis'", "g'", "fis'", "fis'"], "arco")
sus("va", ["d'", "d'", "cis'", "d'", "d'", "d'", "d'", "d'", "d'", "d'"], "arco")
sus("vc", ["a", "a", "a", "a", "b", "b", "a", "a", "a", "a"], "arco")
put("orgR", 26, [c + "1." for c in ["<fis' a' d''>", "<fis' a' d''>", "<e' a' cis''>", "<fis' a' d''>", "<fis' b' d''>", "<g' b' d''>",
                                    "<fis' a' d''>", "<g' a' d''>", "<fis' a' d''>", "<fis' a' d''>"]])
add("orgR", 26, "\\pp" + it("flutes 8′ only"))
put("chW", 32, ["<fis' a'>1.\\p(", "<g' a'>1.", "<fis' a'>1.", "<fis' a'>1.)"])
put("chM", 32, ["<d a>1.\\p(", "<e a>1.", "<fis a>1.", "<d a>1.)"])

# ═════════ D. AGAIN (bars 36-43) ═════════
put("vA", 36, ["a'''1.\\ppp\\flageolet~", "a'''1."])
AG = {38: 0, 39: 0, 40: 0, 41: 1, 42: 2, 43: 2}
ENTRY = {"vc": 38, "va": 39, "vB": 40, "vA": 41}
EDYN = {"vc": "\\p\\<", "va": "\\p\\<", "vB": "\\mp\\<", "vA": "\\mf\\<"}
for part, (up, _) in LAYER.items():
    for b, n in AG.items():
        if b >= ENTRY[part]:
            put(part, b, [ost(n + up)])
    add(part, ENTRY[part], EDYN[part] + it("spicc.")); add(part, 43, "\\fff")
put("hnA", 38, M6[:5] + ["f'2. f'2."]); add("hnA", 38, "\\mf\\<"); add("hnA", 43, "\\fff")
put("hnB", 41, ["f'1.\\f\\<~", "f'2. f'2.~", "f'2.\\fff f'2."])
put("tbn", 41, ["f1.\\f\\<~", "f2. f2.~", "f2.\\fff f2."])
cantus("btbn", bars={41, 42, 43}, dyn=False); add("btbn", 41, "\\f\\<"); add("btbn", 43, "\\fff")
cantus("tuba", -1, bars={41, 42, 43}, dyn=False); add("tuba", 41, "\\f\\<"); add("tuba", 43, "\\fff")
put("drums", 38, [first(D1, "\\p"), D1, first(D2, "\\mf\\<"), D2, D2, first(D2T, "\\fff")])
put("timp", 41, ["e1.:32\\mf\\<", "f1.:32", "f1.:32\\fff"])
put("orgR", 40, ["<d' f' a'>1.\\mf\\<", "<e' g' bes'>1.", "<f' a' c''>1.", "<f' a' c''>1.\\fff"])
put("orgL", 40, ["<d f a>1.", "<e g bes>1.", "<f a c'>1.", "<f a c'>1."])
put("chW", 41, ["<g' bes'>1.\\mf\\<(", "<a' c''>1.", "<a' c''>1.\\fff)"])
put("chM", 41, ["<e bes>1.\\mf\\<(", "<f c'>1.", "<f c'>1.\\fff)"])

# ───────── assemble ─────────
ORDER = ["hnA", "hnB", "tbn", "btbn", "tuba", "timp", "tick", "drums", "orgR", "orgL", "orgP", "pnoR", "pnoL", "synth",
         "chW", "chM", "solo", "vA", "vB", "va", "vc", "db"]
DRUM = {"tick", "drums"}
defs = []
for part in ORDER:
    body = "\n".join("  %s | %% %d" % (P.get(part, {}).get(b, "R1." + ("\\fermata" if b == 44 else "")), b) for b in range(1, NB + 1))
    defs.append("%sMusic = %s{\n%s\n}\n" % (part, "\\drummode " if part in DRUM else "", body))
src = open(HERE / "waterspout_template.ly", encoding="utf-8").read().replace("%%PARTS%%", "\n".join(defs))
open(HERE / "waterspout.ly", "w", encoding="utf-8").write(src)
print("ok")
