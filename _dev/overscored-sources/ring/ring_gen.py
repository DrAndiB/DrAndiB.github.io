#!/usr/bin/env python3
"""DER RING DES ENTCHENS - Vorabend: Das Seegold - Vorspiel.
136 bars of 2/4 over a single low E-flat (after the plan of the Rheingold prelude; no themes quoted).
'Alle meine Entchen' is a five-part round at two bars' distance that alternates two chords; so is its mirror image.
Under water (bars 17-76) the mirror image sounds; from bar 77 each voice rights itself; at 87 eight horns in canon."""
from pathlib import Path
HERE = Path(__file__).resolve().parent
import re

NB = 136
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
    if j < 0: j = len(music)
    if music[:j].endswith("~"):
        return music[:j - 1] + extra + "~" + music[j:]
    return music[:j] + extra + music[j:]


P = {}


def put(part, start, lst):
    for i, m in enumerate(lst):
        P.setdefault(part, {})[start + i] = m


def add(part, bar, extra):
    P[part][bar] = first(P[part][bar], extra)


# the tune and its mirror image (c <-> g, d <-> f, a <-> b), in E-flat, ten bars of 2/4
T = ["ees'8 f' g' aes'", "bes'4 bes'", "c''8 c'' c'' c''", "bes'2", "c''8 c'' c'' c''", "bes'2", "aes'8 aes' aes' aes'", "g'4 g'", "f'8 f' f' f'", "ees'2"]
M = ["bes'8 aes' g' f'", "ees'4 ees'", "d'8 d' d' d'", "ees'2", "d'8 d' d' d'", "ees'2", "f'8 f' f' f'", "g'4 g'", "aes'8 aes' aes' aes'", "bes'2"]
SURFACE = 77          # a voice starting a new line at or after this bar sings it the right way up
LAST = 126


def canon(part, entry, shift):
    for b in range(entry, LAST + 1):
        k = (b - entry) % 10
        mat = M if (b - k) < SURFACE else T
        put(part, b, [tr(mat[k], shift)])


# ───────── the lake: one bass note for 135 bars ─────────
put("kb", 1, ["ees,2~"] * 8 + ["<ees, bes,>2~"] * 126 + ["<ees, bes,>2"])
put("tba", 37, ["ees,,2~"] * 98 + ["ees,,2"])
put("timp", 57, ["ees,2:32~"] * 78 + ["ees,2:32"])
for b, d in {1: "\\ppp", 17: "\\pp", 37: "\\p", 57: "\\mp", 87: "\\mf", 107: "\\f", 127: "\\ff", 133: "\\fff\\>", 135: "\\pp"}.items():
    add("kb", b, d)
    if b >= 37: add("tba", b, d)
for b, d in {57: "\\pp", 87: "\\mp", 107: "\\mf", 127: "\\f", 133: "\\ff\\>", 135: "\\pp"}.items():
    add("timp", b, d)
add("kb", 1, it("See-Motiv. Die Hälfte der Bässe stimmt die E-Saite nach Es herab."))
add("kb", 9, it("geteilt"))

# ───────── under water: the mirror image, in canon, rising ─────────
for part, entry, shift in (("bkl", 17, -2), ("fg", 19, -1), ("vc", 21, -1), ("va", 23, 0), ("cl", 25, 0), ("eh", 49, 0), ("ob", 65, 1)):
    canon(part, entry, shift)
add("bkl", 17, "\\pp" + it("Köpfchen-Motiv: das Lied, von unten gesehen"))
add("fg", 19, "\\pp" + it("zu 3")); add("vc", 21, "\\pp"); add("va", 23, "\\pp"); add("cl", 25, "\\pp" + it("zu 3"))
add("eh", 49, "\\p"); add("ob", 65, "\\p" + it("zu 3"))
for part in ("bkl", "fg", "vc", "va", "cl"):
    add(part, 47, "\\p"); add(part, 67, "\\mp")
add("eh", 67, "\\mp")
for part, bar in (("bkl", 77), ("fg", 79), ("vc", 81), ("va", 83), ("cl", 85), ("eh", 79), ("ob", 85)):
    add(part, bar, "\\mf" + it("richtet sich auf"))

# waves: the first five notes of the tune
WD = ["bes'8 aes' g' f'", "ees'8 f' g' aes'"]          # under water: down, then up
WU = ["ees'8 f' g' aes'", "bes'8 aes' g' f'"]          # at the surface: up, then down
W16 = "ees'16 f' g' aes' bes' aes' g' f'"
for part, start, shift in (("vB", 37, 0), ("vA", 57, 1)):
    for b in range(start, 87):
        put(part, b, [tr(WD[(b - 37) % 2], shift)])
    for b in range(87, 101):
        put(part, b, [tr(WU[(b - 87) % 2], shift)])
    for b in range(101, 127):
        put(part, b, [tr(W16, shift)])
add("vB", 37, "\\pp" + it("Wellen-Motiv")); add("vA", 57, "\\pp"); add("vB", 57, "\\p")
for part in ("vA", "vB"):
    add(part, 67, "\\mp"); add(part, 87, "\\mf"); add(part, 101, "\\f"); add(part, 107, "\\ff")

# six harps
for b in range(67, 127):
    put("harpL", b, ["ees,8 bes, ees bes"]); put("harpR", b, ["ees'8 bes' ees'' bes''"])
add("harpR", 67, "\\p" + it("alle sechs")); add("harpR", 87, "\\mf"); add("harpR", 107, "\\f")

# ───────── at the surface: eight horns, two bars apart, like ducklings in a row ─────────
for i, h in enumerate(range(8, 0, -1)):
    part = "hn" + "ABCDEFGH"[h - 1]
    canon(part, 87 + 2 * i, -1 if h % 2 == 0 else 0)
    add(part, 87 + 2 * i, "\\mf" + (it("Entchen-Motiv") if h == 8 else ""))
    add(part, 107, "\\f")
canon("fl", 97, 1); add("fl", 97, "\\mf" + it("zu 3")); add("fl", 107, "\\f")
for part in ("bkl", "fg", "vc", "va", "cl", "eh", "ob"):
    add(part, 107, "\\f")

# the tune at half speed
AUG = ["ees'4 f'", "g'4 aes'", "bes'2~", "bes'2", "c''4 c''", "c''4 c''", "bes'2~", "bes'2", "c''4 c''", "c''4 c''", "bes'2~", "bes'2",
       "aes'4 aes'", "aes'4 aes'", "g'2~", "g'2", "f'4 f'", "f'4 f'", "ees'2~", "ees'2"]
put("tpt", 107, AUG); add("tpt", 107, "\\ff" + it("zu 3. Entchen-Motiv in der Vergrößerung; sehr breit"))
put("pos", 107, [tr(x, -1) for x in AUG]); add("pos", 107, "\\ff" + it("zu 4"))
put("perc", 87, ["cymc2\\mf" + it("Becken")]); put("perc", 107, ["cymc2\\f"])

# ───────── coda: tails up ─────────
C1 = ["f'8-> f' f' f'", "ees'2"]
C2 = ["d'8-> d' d' d'", "ees'2"]
SHIFT = {"fl": 1, "ob": 1, "eh": 0, "cl": 0, "bkl": -2, "fg": -1, "tpt": 0, "pos": -1, "vA": 1, "vB": 0, "va": 0, "vc": -1,
         "hnA": 0, "hnB": -1, "hnC": 0, "hnD": -1, "hnE": 0, "hnF": -1, "hnG": 0, "hnH": -1}
HOLD = {"fl": "<g'' bes''>", "ob": "<bes' ees''>", "eh": "g'", "cl": "<g' bes'>", "bkl": "ees,", "fg": "<ees bes>", "tpt": "<ees' g' bes'>",
        "pos": "<ees bes g'>", "vA": "ees'''", "vB": "g''", "va": "<bes g'>", "vc": "ees",
        "hnA": "bes'", "hnB": "g", "hnC": "ees'", "hnD": "ees", "hnE": "g'", "hnF": "bes,", "hnG": "bes", "hnH": "ees"}
for part, s in SHIFT.items():
    put(part, 127, [tr(x, s) for x in C1 + C1 + C2])
    add(part, 127, "\\ff"); add(part, 131, "\\fff")
    c = HOLD[part]
    put(part, 133, [c + "2\\fff\\>~", c + "2~", c + "2\\pp"])
add("tpt", 131, it("Schwänzchen-Motiv")); add("fl", 127, it("alles"))
for b in (127, 129, 131):
    put("harpR", b, ["ees'4\\glissando \\ottava #1 ees''''4 \\ottava #0", "R2"])
add("harpR", 127, "\\ff")
put("harpR", 133, ["<ees' g' bes' ees''>2\\arpeggio~", "<ees' g' bes' ees''>2~", "<ees' g' bes' ees''>2"])
put("harpL", 133, ["<ees, bes, ees>2~", "<ees, bes, ees>2~", "<ees, bes, ees>2"])
put("perc", 127, ["cymc2\\ff"]); put("perc", 133, ["cymc2\\fff"])
put("duck", 136, ["r8 c4.\\mf\\fermata" + it("Auf dem See: eine Ente.")])

# ───────── assemble ─────────
ORDER = ["fl", "ob", "eh", "cl", "bkl", "fg", "hnA", "hnB", "hnC", "hnD", "hnE", "hnF", "hnG", "hnH", "tpt", "pos", "tba",
         "timp", "perc", "harpR", "harpL", "duck", "vA", "vB", "va", "vc", "kb"]
defs = []
for part in ORDER:
    body = "\n".join("  %s | %% %d" % (P.get(part, {}).get(b, "R2"), b) for b in range(1, NB + 1))
    defs.append("%sMusic = %s{\n%s\n}\n" % (part, "\\drummode " if part == "perc" else "", body))
src = open(HERE / "ring_template.ly", encoding="utf-8").read().replace("%%PARTS%%", "\n".join(defs))
open(HERE / "ring.ly", "w", encoding="utf-8").write(src)

# sanity: which chord tones sound on odd and even bars of the full round?
deg = {"ees": 1, "f": 2, "g": 3, "aes": 4, "bes": 5, "c": 6, "d": 7}
for name, mat in (("tune", T), ("mirror", M)):
    odd = sorted({deg[re.match(r"[a-g](?:es)?", t).group(0)] for i in range(0, 10, 2) for t in mat[i].split()})
    even = sorted({deg[re.match(r"[a-g](?:es)?", t).group(0)] for i in range(1, 10, 2) for t in mat[i].split()})
    print(name, "round: odd bars use degrees", odd, "| even bars", even)
print("ok")
