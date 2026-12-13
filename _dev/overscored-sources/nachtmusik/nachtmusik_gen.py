#!/usr/bin/env python3
"""DRITTE NACHTMUSIK - 'Schlaf, Kindlein, schlaf' (tune: Reichardt 1781; words: Des Knaben Wunderhorn) for large orchestra.
Everything falls. Five verses with 5, 4, 3, 2, 1 lines at tempi in the ratio 5:4:3:2:1, so each lasts about 33 seconds.
Each verse is a third lower (D, b, G, e, C), one dynamic softer and sung by a lower instrument.
The last line is one note short; the missing note is the next step of the chain of thirds and the tune's own last note."""
from pathlib import Path
HERE = Path(__file__).resolve().parent

NB = 34
P = {}


def it(text):
    return '^\\markup{\\italic "%s"}' % text


def first(music, extra):
    start = music.index(">") if music.startswith("<") else 0
    j = music.find(" ", start)
    if j < 0: j = len(music)
    if music[:j].endswith("~"): return music[:j - 1] + extra + "~" + music[j:]
    return music[:j] + extra + music[j:]


def put(part, start, lst):
    for i, m in enumerate(lst):
        P.setdefault(part, {})[start + i] = m


def add(part, bar, extra):
    P[part][bar] = first(P[part][bar], extra)


# herd bells: irregular, never in time (printed as rhythm only)
H1 = "e'''8 r4 g'''16 e''' r4 r8 g'''"
H2 = "r4 g'''8 r r e'''16 g''' r4"
H3 = "r8 e''' r4 r2"
H4 = "g'''16 e''' r8 r4 r8 e''' r4"

# ───────── introduction (bars 1-2) and verse 1 (bars 3-12): D major, five lines ─────────
HARP = {"D": "d8 a d' a", "A7": "a,8 g cis' g", "G": "g,8 d b d", "D6": "fis8 a d' a", "D64": "a,8 fis d' fis"}
PLAN1 = ["D D", "D D", "D D", "D D", "D A7", "D D", "D G", "D6 A7", "D G", "D64 A7", "D A7", "D D"]      # bars 1-12
HALO = {"D": "<fis'' a''>2", "A7": "<e'' g''>2", "G": "<g'' b''>2", "D6": "<fis'' a''>2", "D64": "<fis'' a''>2"}
VA = {"D": "<a d'>2", "A7": "<g cis'>2", "G": "<b d'>2", "D6": "<a d'>2", "D64": "<a d'>2"}
VC = {"D": "d2", "A7": "e2", "G": "g,2", "D6": "fis2", "D64": "a,2"}
KB = {"D": "d4 r", "A7": "a,4 r", "G": "g,4 r", "D6": "fis4 r", "D64": "a,4 r"}
for i, bar in enumerate(PLAN1):
    a, b = bar.split()
    put("harpL", i + 1, [HARP[a] + " " + HARP[b]])
    put("va", i + 1, [VA[a] + " " + VA[b]]); put("vc", i + 1, [VC[a] + " " + VC[b]]); put("kb", i + 1, [KB[a] + " " + KB[b]])
    if i >= 2: put("vB", i + 1, [HALO[a] + " " + HALO[b]])
add("harpL", 1, "\\p" + it("wiegend")); add("va", 1, "\\pp"); add("vc", 1, "\\pp"); add("kb", 1, '\\pp^"pizz."'); add("vB", 3, "\\ppp" + it("wie ein Hauch"))
put("vA", 3, ["fis'2( e'4) e'", "d'2. d'4", "fis'4 fis' e' e'", "d'2. e'4", "a'4 a' g' g'", "fis'4 fis' e' e'", "a'4 a' g' g'", "fis'4 fis' e'2",
              "fis'2( e'4) e'", "d'1"])
add("vA", 3, "\\mp" + it("auf der G-Saite. Die Altstimme ist eingeschlafen; die Geigen singen für sie."))
put("fl", 7, ["a''4 a'' g'' g''", "fis''4 fis'' e'' e''", "a''4 a'' g'' g''", "fis''4 fis'' e''2"]); add("fl", 7, "\\pp")
put("ob", 11, ["fis''2( e''4) e''", "d''1"]); add("ob", 11, "\\pp")
put("hnA", 7, ["<fis a>2 <g b>2", "<fis a>2 <e g>2", "<fis a>2 <g b>2", "<fis a>2 <e g>2"]); add("hnA", 7, "\\pp")
put("mand", 7, ["a'2:32 g'2:32", "fis'2:32 e'2:32"]); add("mand", 7, "\\p" + it("die Mutter schüttelt das Bäumelein"))
put("cel", 9, ["a'''8 fis''' d''' a'' b'' g'' d'' b'", "a''8 fis'' d'' a' g' e' cis'4"]); add("cel", 9, "\\p" + it("ein Träumelein fällt"))
put("herd", 2, [H2]); put("herd", 4, [H1]); put("herd", 6, [H3]); put("herd", 12, [H4])
add("herd", 2, "\\pp" + it("in der Ferne, unregelmäßig: der Vater hütet die Schafe"))

# ───────── verse 2 (bars 13-20): B minor, four lines, a canon nobody finishes ─────────
put("eh", 13, ["d'2 cis'4 cis'", "b2 r4 b4", "d'4 d' cis' cis'", "b2 r4 cis'4", "fis'4 fis' e' e'", "d'4 d' cis' cis'", "fis'4 fis' e' e'", "d'4 d' cis'2"])
add("eh", 13, "\\p" + it("1. Stimme"))
put("cl", 15, ["d'2 cis'4 cis'", "b2 r2", "d'4 d' cis' cis'", "b2 r4 cis'4", "fis'4 fis' e' e'", "d'4 d' cis'2"]); add("cl", 15, "\\p" + it("2. Stimme"))
put("fg", 17, ["d2 cis4 cis", "b,2 r2", "d4 d cis cis", "b,2 r2"]); add("fg", 17, "\\p" + it("3. Stimme; eine vierte tritt nicht mehr ein"))
put("timp", 13, ["b,4 fis, b, fis,"] * 8); add("timp", 13, "\\pp")
put("kb", 13, ["b,4 fis, b, fis,"] * 8); add("kb", 13, "\\pp")
for b in (13, 15, 17, 19):
    put("harpL", b, ["<b,, b,>2 r2"])
add("harpL", 13, "\\pp")
put("hnA", 20, ["r2 <ais cis'>2\\pp"])

# ───────── verse 3 (bars 21-26): G major, three lines, from far away ─────────
put("hnF", 21, ["b2 a4 a", "g2. g4", "b4 b a a", "g2. a4", "d'4 d' c' c'", "b4 b a2"])
add("hnF", 21, "\\pp" + it("in sehr weiter Entfernung aufgestellt"))
put("vA", 21, ["d'''1:32", "d'''1:32", "d'''1:32", "d'''1:32", "d'''2:32 e'''2:32", "d'''1:32"]); add("vA", 21, "\\ppp" + it("am Steg"))
put("vB", 21, ["b''1:32", "b''1:32", "b''2:32 c'''2:32", "b''1:32", "b''2:32 c'''2:32", "b''2:32 c'''2:32"]); add("vB", 21, "\\ppp")
put("va", 21, ["g'1:32", "g'1:32", "g'2:32 fis'2:32", "g'1:32", "g'1:32", "g'2:32 fis'2:32"]); add("va", 21, "\\ppp")
LOW3 = ["g,1~", "g,1", "g,2 d2", "g,1", "g,2 c2", "d1"]
put("vc", 21, LOW3); add("vc", 21, "\\ppp"); put("kb", 21, LOW3); add("kb", 21, '\\ppp^"arco"')
put("herd", 21, [H1, H2, H4, H3, H2, H1]); add("herd", 21, "\\pp")
put("mand", 25, ["d''2:32 c''2:32", "b'2:32 a'2:32"]); add("mand", 25, "\\pp")
put("cel", 26, ["d'''8 b'' g'' d'' c'' a' fis' d'"]); add("cel", 26, "\\pp")
put("harpR", 21, ["<g b d' g'>1\\pp\\arpeggio"])

# ───────── verse 4 (bars 27-30): E minor, two lines, barely awake ─────────
put("vc", 27, ["g2 fis4 fis", "e2. e4", "g4 g fis fis", "e1"]); add("vc", 27, "\\ppp" + it("ein Cello allein"))
put("pos", 27, ["<b, e g>1", "<c e a>2 <b, e g>2", "<b, e g>2 <b, dis fis>2", "<b, e g>1"]); add("pos", 27, "\\ppp")
put("kb", 27, ["e,1", "a,2 e,2", "e,2 b,2", "e,1"]); add("kb", 27, "\\ppp")
put("timp", 27, ["e,8 e, r4 r2"] * 4); add("timp", 27, "\\ppp" + it("wie ein Herzschlag"))
put("harpR", 27, ["e'1\\ppp\\flageolet"]); put("harpR", 30, ["e'1\\flageolet"])

# ───────── verse 5 (bars 31-32): C major, one line, one note short; then 33 seconds with no lines at all ─────────
put("sbass", 31, ["e'2 d'4 d'", "R1" + it("Der letzte Ton wird nicht gespielt.")])
add("sbass", 31, "\\pppp" + it("mit Dämpfer; ersterbend"))
for part, n in (("vA", "g''"), ("vB", "a'"), ("va", "e'"), ("vc", "g"), ("kb", "c")):
    put(part, 31, [n + "1\\pppp~", n + "1~", n + "1~", n + "1\\fermata"])
add("vA", 31, "\\flageolet" + it("mit Dämpfer")); add("kb", 31, it("die übrigen"))
put("harpR", 31, ["c'1\\pppp\\flageolet"])
put("cel", 33, ["a''4\\pppp g'' e''2"])
put("herd", 33, ["r2 r4 e'''8\\ppp r"])

# ───────── words: printed under whichever instrument has taken the line over ─────────
A = "Schlaf,2 Kind4 -- lein, schlaf!2"
WORDS = {
    "vA": "\\skip 1*2 %s. Der4 Va -- ter hüt’ die Schaf,2. die4 Mut -- ter schüt -- telt’s Bäu -- me -- lein, da fällt he -- rab ein Träu -- me -- lein.2 Schlaf,2 Kind4 -- lein, schlaf!1 \\skip 1*22" % A,
    "eh": "\\skip 1*12 %s \\skip 4 Der4 Va -- ter hüt’ die Schaf,2 \\skip 4 die4 Mut -- ter schüt -- telt’s Bäu -- me -- lein, da fällt he -- rab ein Träu -- me -- lein.2 \\skip 1*14" % A,
    "hnF": "\\skip 1*20 %s. Der4 Va -- ter hüt’ die Schaf,2. die4 Mut -- ter schüt -- telt’s Bäu -- me -- lein.2 \\skip 1*8" % A,
    "vc": "\\skip 1*26 %s. Der4 Va -- ter hüt’ die Schaf.1 \\skip 1*4" % A,
    "sbass": "\\skip 1*30 Schlaf,2 Kind4 -- lein, \\skip 1*3",
}

ORDER = ["fl", "ob", "eh", "cl", "fg", "hnA", "hnF", "pos", "timp", "herd", "cel", "harpR", "harpL", "mand", "sbass", "vA", "vB", "va", "vc", "kb"]
defs = []
for part in ORDER:
    body = "\n".join("  %s | %% %d" % (P.get(part, {}).get(b, "R1"), b) for b in range(1, NB + 1))
    defs.append("%sMusic = {\n%s\n}\n" % (part, body))
for part, w in WORDS.items():
    defs.append("%sWords = \\lyricmode { %s }\n" % (part, w))
src = open(HERE / "nachtmusik_template.ly", encoding="utf-8").read().replace("%%PARTS%%", "\n".join(defs))
open(HERE / "nachtmusik.ly", "w", encoding="utf-8").write(src)
print("ok; verse lengths in seconds:", [round(n * 8 * 60 / t, 1) for n, t in ((5, 72), (4, 58), (3, 43), (2, 29), (1, 14), (1, 14))])
