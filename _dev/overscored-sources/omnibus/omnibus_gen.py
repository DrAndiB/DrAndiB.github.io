#!/usr/bin/env python3
"""OMNIBUS - a cumulative overture after the nursery rhyme of the bus (traditional tune, no words).
The tune is cut into passengers; each plays only its own bars, only when they come round.
The route is the tune's own 8 bars of harmony, driven five times; one more passenger boards per run."""
from pathlib import Path
HERE = Path(__file__).resolve().parent
import re

NB = 54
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


LAP = {1: 6, 2: 14, 3: 22, 4: 30}     # runs 1-4 start here; run 4 has only slots 1-6 before the hill
HILL, TERM, CODA, LAST = 36, 41, 49, 54
LDYN = {1: "\\p", 2: "\\mp", 3: "\\mf", 4: "\\f"}


def slots(lap, which):                  # bar numbers of tune-bars `which` (1-based) in a run
    start = TERM if lap == 5 else LAP[lap]
    return [start + w - 1 for w in which if lap != 4 or w <= 6]


def harm(b):
    if HILL <= b < TERM:
        return "O"
    if b >= TERM:
        k = b - TERM
        return "V" if k == 2 else ("O" if k == 6 else "I")
    k = (b - 6) % 8
    return "V" if k in (2, 6) else "I"


# ───────── the passengers ─────────
W = "ees'4-- ees'8-. ees'-. ees'4-- g'--"            # bars 1 and 5 of the tune: the wheels
H = "bes'4-> g' ees'2"                                # bars 2, 4, 6: the horn
D = "f4-> d bes,2"                                    # bar 3: the doors
RHn = lambda n: "%s4-> r \\tuplet 3/2 { %s8-. %s-. %s-. } %s4->" % (n, n, n, n, n)
RHc = lambda c: "%s4-> r \\tuplet 3/2 { %s8-. q-. q-. } q4->" % (c, c)

# ───────── depot: the engine turns over (the wheel cell, accelerating) ─────────
DEPOT = ["ees2 ees2", "ees2 ees2", "g2 ees4 ees4", "ees4 ees4 g4 ees8 ees", "ees8 ees g ees ees ees ees g"]
RETURN = ["ees8 ees ees ees g ees ees ees", "ees8 g ees4 ees4 ees4", "ees4 g4 ees2", "ees2 ees2", "ees2 g2"]
put("kb", 1, DEPOT); add("kb", 1, "\\pp\\<" + it("the engine turns over"))
put("vc", 1, [tr(x, -1) for x in DEPOT]); add("vc", 1, "\\pp\\<" + it("the engine turns over"))
put("fg", 1, [tr(x, -1) for x in DEPOT]); add("fg", 1, "\\pp\\<")
for p, n in (("cfg", "ees,"), ("tba", "ees,")):
    put(p, 1, [n + "1\\pp~"] + [n + "1~"] * 3 + [n + "1"])
put("timp", 1, ["ees1:32\\pp\\<~"] + ["ees1:32~"] * 3 + ["ees1:32"])
put("perc", 1, ["bd1:32\\pp\\<" + it("bass drum") + "~"] + ["bd1:32~"] * 3 + ["bd1:32\\p"])

# ───────── the wheel underneath: five notes against sixteen ─────────
PAIR = {"I": ("ees'", "g'"), "V": ("d'", "f'"), "O": ("f'", "aes'")}


def wheel(b):
    lo, hi = PAIR[harm(b)]
    out = []
    for k in range(16):
        p = ((b - 6) * 16 + k) % 5
        out.append((hi if p == 4 else lo) + ("16" if k == 0 else "") + ("->" if p == 0 else ""))
    return " ".join(out)


for b in range(6, 49):
    put("va", b, [wheel(b)])
    if b >= LAP[3]:
        put("vB", b, [tr(wheel(b), 1)])
add("va", 6, "\\p" + it("the accent is the valve coming round")); add("va", 14, "\\mp"); add("va", 22, "\\mf"); add("va", 30, "\\f"); add("va", 36, "\\<"); add("va", 41, "\\fff")
add("vB", 22, "\\mf"); add("vB", 30, "\\f"); add("vB", 36, "\\<"); add("vB", 41, "\\fff")

# ───────── runs 1-4: bass, and the passengers in their own bars ─────────
BASS = {"I": "ees4 r bes, r", "V": "bes,4 r f r"}
for lap in (1, 2, 3, 4):
    for b in range(LAP[lap], LAP[lap] + (6 if lap == 4 else 8)):
        for p in ("vc", "kb") + (("harpL",) if lap >= 2 else ()):
            put(p, b, [BASS[harm(b)]])
        if harm(b) == "V" or (b - LAP[lap]) in (0, 4):
            put("timp", b, [("bes,4" if harm(b) == "V" else "ees4") + " r r2"])
    for p in ("vc", "kb"):
        add(p, LAP[lap], LDYN[lap] + ('^"pizz."' if lap == 1 else ""))
    add("timp", LAP[lap], LDYN[lap])
add("harpL", LAP[2], "\\mp")

for lap in (1, 2, 3, 4, 5):
    dyn = LDYN.get(lap, "\\ff")
    for b in slots(lap, (1, 5)):                                  # the wheels
        put("fg", b, [tr(W, -1)]); put("cl", b, [W])
        if lap == 2: put("vB", b, [W])
        if lap in (3, 4): put("ob", b, [tr(W, 1)]); put("tpt", b, [tr(W, 1)])
    b0 = slots(lap, (1,))[0]
    for p in ("fg", "cl") + (("vB",) if lap == 2 else ()) + (("ob", "tpt") if lap in (3, 4) else ()):
        add(p, b0, dyn)
add("fg", 6, it("a 2: bar 1 of the song"))
add("vB", 14, it("arco"))
add("tpt", 22, it("1. solo, con sord.")); add("tpt", 30, it("a 2, senza sord."))

put("hnA", 15, [H]); add("hnA", 15, "\\mp" + it("1. solo, from the next street: bar 2 of the song"))
put("hnA", 17, [H]); add("hnA", 17, "\\mf" + it("a 3, nearer"))
put("hnA", 19, [H]); add("hnA", 19, "\\f" + it("on board"))
put("hnB", 19, [H]); add("hnB", 19, "\\f" + it("a 3"))
for lap in (3, 4, 5):
    for b in slots(lap, (2, 4, 6)):
        put("hnA", b, [H]); put("hnB", b, [H])
for p in ("hnA", "hnB"):
    add(p, 23, "\\f"); add(p, 42, "\\fff" + it("bells up"))

for lap in (3, 4, 5):
    b = slots(lap, (3,))[0]
    put("tbn", b, [D]); put("tba", b, [tr(D, -1)])
    put("perc", b, ["cymc2:32\\p\\< bd2->\\mf"])
add("tbn", 24, "\\f" + it("a 3: bar 3 of the song (the doors close)")); add("tba", 24, "\\f"); add("tbn", 43, "\\ff"); add("tba", 43, "\\ff")
add("perc", 24, it("cymbal hiss, door thud"))

# wipers: the outline of bars 1-2, forwards and in the mirror
ARCH = {"I": ("ees''8 g'' bes'' g''", "bes''8 g'' ees'' g''"), "V": ("bes'8 d'' f'' d''", "f''8 d'' bes' d''"), "Df": ("des''8 f'' aes'' f''", "aes''8 f'' des'' f''")}
def wip(b, mirror):
    if b == TERM + 6:
        return ARCH["Df"][mirror] + " " + ARCH["V"][mirror]
    return ARCH[harm(b)][mirror] + " " + ARCH[harm(b)][mirror]
for b in range(22, 36):
    put("fl", b, [wip(b, 0)]); put("cel", b, [wip(b, 1)])
for b in range(TERM, TERM + 7):
    put("harpR", b, [wip(b, 0)]); put("cel", b, [wip(b, 1)])
add("fl", 22, "\\p" + it("wipers: the outline of bars 1 and 2")); add("cel", 22, "\\p" + it("the other wiper (mirror image)"))
add("fl", 30, "\\mf"); add("cel", 30, "\\mf"); add("harpR", 41, "\\f"); add("cel", 41, "\\f")

# ───────── up the hill: an omnibus progression; the held note is bar 7 of the song ─────────
SOP = ["bes'1", "b'1", "c''1", "des''1", "d''1"]
BAS = ["d1", "des1", "c1", "ces1", "bes,1"]
put("tpt", 36, SOP); add("tpt", 36, "\\mf\\<" + it("a 4: the top line climbs"))
put("ob", 36, SOP); add("ob", 36, "\\mf\\<")
put("fl", 36, [tr(x, 1) for x in SOP]); add("fl", 36, "\\mf\\<")
put("cl", 36, [tr(x, -1) for x in SOP]); add("cl", 36, "\\mf\\<")
for p in ("fg", "cfg", "vc", "kb"):
    put(p, 36, BAS); add(p, 36, "\\mf\\<")
add("vc", 36, '^"arco"'); add("kb", 36, '^"arco"' + it("the bass sinks"))
put("tba", 36, [tr(x, -1) for x in BAS]); add("tba", 36, "\\mf\\<")
for p, c in (("hnA", "<f' aes'>"), ("hnB", "<f' aes'>"), ("tbn", "<f aes>")):
    put(p, 36, [c + "1\\mf\\<~"] + [c + "1~"] * 3 + [c + "1"])
add("hnA", 36, it("the middle stays in its seat"))
put("vA", 36, ["f''1\\p\\<" + it("bar 7 of the song, at last; this passenger has waited since the depot") + "~", "f''1~", "f''1~", "f''1~", "f''2 bes'4-- bes'--"])
put("timp", 40, ["bes,1:32\\p\\<"])
put("perc", 39, ["cymc1:32\\pp\\<~", "cymc1:32"])
put("harpR", 40, ["bes2\\f\\glissando \\ottava #1 bes'''2 \\ottava #0"])

# ───────── terminus: every seat taken; the song is heard whole for the first time ─────────
TU = ["ees''4->\\fff ees''8 ees'' ees''4 g''", "bes''4-> g'' ees''2", "f''4-> d'' bes'2", "bes''4-> g'' ees''2",
      "ees''4-> ees''8 ees'' ees''4 g''", "bes''4-> g'' ees''2", "f''2-> bes'4-- bes'--", "ees''1->"]
for p in ("pic", "ob", "tpt", "glock"):
    put(p, TERM, TU)
put("fl", TERM, [tr(x, 1) for x in TU]); put("vA", TERM, [tr(x, 1) for x in TU])
add("tpt", TERM, it("a 4: the whole song, for the first time"))
TB = ["ees1->\\ff", "ees1", "bes,1", "ees1", "ees1", "ees1", "des2-> bes,2->", RHn("ees")]
put("cfg", TERM, TB); put("tba", TERM, [tr(x, -1) for x in TB]); P["tba"][43] = tr(D, -1) + "\\ff"
P["tba"][43] = first(tr(D, -1), "\\ff")
QB = {"I": "ees4-> bes, ees bes,", "V": "bes,4-> f bes, f"}
for p in ("vc", "kb"):
    put(p, TERM, [QB[harm(b)] for b in range(TERM, TERM + 6)] + ["des2-> bes,2->", RHn("ees")]); add(p, TERM, "\\ff")
for b, c in ((41, "<ees' g'>1"), (43, "<d' f'>1"), (45, "<ees' g'>1"), (47, "<f' aes'>1"), (48, RHc("<ees' g' bes'>"))):
    put("hnA", b, [c])
for b, c in ((41, "<bes ees'>1"), (43, "<bes d'>1"), (45, "<bes ees'>1"), (47, "<aes des'>2 <aes d'>2"), (48, RHc("<bes ees'>"))):
    put("hnB", b, [c])
add("hnA", 41, "\\ff"); add("hnB", 41, "\\ff")
for b, c in ((41, "<g bes ees'>1\\ff"), (42, "<g bes ees'>1"), (44, "<g bes ees'>1"), (45, "<g bes ees'>1"), (46, "<g bes ees'>1"),
             (47, "<f aes des'>2 <f aes d'>2"), (48, RHc("<g bes ees'>"))):
    put("tbn", b, [c])
put("timp", TERM, ["ees4->\\ff r r2", "R1", "bes,4-> r r2", "R1", "ees4-> r r2", "R1", "r2 bes,2:32\\<", "ees4->\\fff r \\tuplet 3/2 { ees8 ees ees } ees4->"])
P["perc"][41] = "<cymc bd>4->\\ff r r2"; P["perc"][45] = "<cymc bd>4-> r r2"; P["perc"][47] = "cymc1:32\\mf\\<"; P["perc"][48] = "<cymc bd>4->\\fff r r <cymc bd>4->"
P["harpR"][48] = "<ees' g' bes' ees''>1\\arpeggio"; P["cel"][48] = "<ees'' g'' bes''>1"
add("cl", 41, it("still only bar 1")); add("fg", 41, it("still only bar 1"))

# ───────── depot, after dark: everyone gets off; the wheel slows down ─────────
put("kb", CODA, RETURN); add("kb", CODA, "\\f\\>"); add("kb", 52, "\\pp")
put("vc", CODA, [tr(x, -1) for x in RETURN]); add("vc", CODA, "\\f\\>"); add("vc", 52, "\\pp")
put("fg", CODA, [tr(x, -1) for x in RETURN[:3]]); add("fg", CODA, "\\mf\\>"); P["fg"][51] = "ees,4 g, ees,2\\pp"
put("tbn", 50, ["f4--\\pp" + it("con sord.: the doors, once more") + " d-- bes,2"])
put("cel", 51, ["ees''4\\pp" + it("the wipers stop") + " g'' bes'' g''", "ees''2 g''2"])
put("vA", CODA, ["ees'''1\\pp" + it("a street lamp") + "~"] + ["ees'''1~"] * 4 + ["ees'''1\\fermata"])
put("hnA", LAST, ["bes'4--\\ppp" + it("1. solo, stopped. Then the lights go out.") + " g'-- ees'2\\fermata"])
put("kb", LAST, ['ees4\\pp^"pizz." r r2\\fermata'])
put("vc", LAST, ['ees,4\\pp^"pizz." r r2\\fermata'])

# ───────── assemble ─────────
ORDER = ["pic", "fl", "ob", "cl", "fg", "cfg", "hnA", "hnB", "tpt", "tbn", "tba", "timp", "perc", "glock", "cel",
         "harpR", "harpL", "vA", "vB", "va", "vc", "kb"]
defs = []
for part in ORDER:
    body = "\n".join("  %s | %% %d" % (P.get(part, {}).get(b, "R1" + ("\\fermata" if b == LAST else "")), b) for b in range(1, NB + 1))
    defs.append("%sMusic = %s{\n%s\n}\n" % (part, "\\drummode " if part == "perc" else "", body))
src = open(HERE / "omnibus_template.ly", encoding="utf-8").read().replace("%%PARTS%%", "\n".join(defs))
open(HERE / "omnibus.ly", "w", encoding="utf-8").write(src)
print("ok")
