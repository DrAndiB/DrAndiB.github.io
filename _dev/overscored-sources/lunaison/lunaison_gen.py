#!/usr/bin/env python3
"""LUNAISON (en forme de porte fermée) - after 'Au clair de la lune' (18th-century tune and words).
One lunar month in nine phases. Every phase is the first line of the song over the same four chords;
only the amount of it that is lit changes. The moon waxes from the right, so the tune appears from its
last note backwards, and wanes from the right, so the famous first three notes are the last to go dark."""
from pathlib import Path
HERE = Path(__file__).resolve().parent
import math

A = [("c''", 4), ("c''", 4), ("c''", 4), ("d''", 4), ("e''", 2), ("d''", 2), ("c''", 4), ("e''", 4), ("d''", 4), ("d''", 4), ("c''", 1)]
B = [("d''", 4), ("d''", 4), ("d''", 4), ("d''", 4), ("a'", 2), ("a'", 2), ("d''", 4), ("c''", 4), ("b'", 4), ("a'", 4), ("g'", 1)]
BAR_END = {3, 5, 9, 10}                      # note indices that end a bar

L1 = [("Au", 0), ("clair", 0), ("de", 0), ("la", 0), ("lu", 1), ("ne,", 0), ("mon", 0), ("a", 1), ("mi", 0), ("Pier", 1), ("rot,", 0)]
L2 = [("Prê", 1), ("te", 1), ("moi", 0), ("ta", 0), ("plu", 1), ("me", 0), ("pour", 0), ("é", 1), ("crire", 0), ("un", 0), ("mot.", 0)]
LB = [("Ma", 0), ("chan", 1), ("delle", 0), ("est", 0), ("mor", 1), ("te,", 0), ("je", 0), ("n’ai", 0), ("plus", 0), ("de", 0), ("feu.", 0)]
L4 = [("Ou", 1), ("vre", 1), ("moi", 0), ("ta", 0), ("por", 1), ("te", 0), ("pour", 0), ("l’a", 1), ("mour", 0), ("de", 0), ("Dieu.", 0)]
LZ = [("Mais", 0), ("je", 0), ("sais", 0), ("qu’la", 0), ("por", 1), ("te", 0), ("sur", 0), ("eux", 0), ("se", 0), ("fer", 1), ("ma.", 0)]

BASS_A = ["f,", "e,", "d,", "c,"]
CH_A = {1: ["e'", "d'", "c'", "d'"], 2: ["<c' e'>", "<b d'>", "<a c'>", "<a d'>"], 3: ["<a c' e'>", "<g b d'>", "<f a c'>", "<e a d'>"],
        4: ["<f a c' e'>", "<e g b d'>", "<f a c' e'>", "<e g a d'>"]}
BASS_B = ["bes,,", "f,", "e,", "g,,"]
CH_B = ["<f a d'>", "<e a c'>", "<d g b>", "<f a c'>"]


def rh(notes, mask, midi):
    out, dark = [], False
    for i, (p, d) in enumerate(notes):
        if mask[i]:
            if dark and not midi: out.append("\\lit")
            dark = False
            out.append("%s%d" % (p, d))
        else:
            if not dark and not midi: out.append("\\dark")
            dark = True
            out.append(("r%d" % d) if midi else ("%s%d" % (p, d)))
        if i in BAR_END: out.append("|")
    if dark and not midi: out.append("\\lit")
    return " ".join(out)


def words(line, mask):
    out = []
    for i, (s, hy) in enumerate(line):
        if not mask[i]:
            out.append("_"); continue
        txt = s
        if i > 0 and line[i - 1][1] and not mask[i - 1]: txt = "-" + txt          # fragment starts mid-word
        nxt = i + 1 < len(line) and mask[i + 1]
        if hy and not nxt: txt += "-"                                               # fragment ends mid-word
        elif not nxt and i + 1 < len(line): txt += "…"                              # fragment ends mid-line
        out.append('"%s"' % txt)
        if hy and nxt: out.append("--")
    return " ".join(out)


def lh(level, bass, chords, dyn, last_fermata=False):
    out = []
    for k in range(4):
        d = dyn if k == 0 else ""
        if level == 0:
            out.append("%s1%s%s" % (bass[k], d, "\\fermata" if (last_fermata and k == 3) else ""))
        else:
            out.append("<< { \\voiceOne r4 %s2. } \\new Voice { \\voiceTwo %s1%s } >> \\oneVoice" % (chords[k], bass[k], d))
    return " | ".join(out) + " |"


def moon(f, waxing, r=1.25):
    ring = "\\draw-circle #%.2f #0.13 ##f" % r
    if f <= 0: return "\\draw-circle #%.2f #0.13 ##t" % r
    if f >= 1: return ring
    c = 1 - 2 * f
    pts = [(r * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for a in range(90, 271, 10)]
    pts += [(c * r * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for a in range(-90, 91, 10)]
    if not waxing: pts = [(-x, y) for x, y in pts]
    path = "(moveto %.3f %.3f) " % pts[0] + " ".join("(lineto %.3f %.3f)" % p for p in pts[1:]) + " (closepath)"
    return "\\combine %s \\override #'(filled . #t) \\path #0.02 #'(%s)" % (ring, path)


def head(icon, name, direction):
    return ('\\tempo \\markup { \\raise #0.7 { %s } \\hspace #1.6 \\bold "%s" \\hspace #1 \\normal-text \\italic "%s" }' % (icon, name, direction))


last = lambda n: [i >= 11 - n for i in range(11)]
firstn = lambda n: [i < n for i in range(11)]
ALL, NONE = [True] * 11, [False] * 11

# (icon, name, direction, notes, mask, words, level, dynamic, harmony)
SYS = [
    (moon(0, 1), "Nouvelle lune.", "Sans chandelle. La mélodie n’est pas encore levée; ne la cherchez pas.", A, NONE, L1, 0, "\\ppp", "A"),
    (moon(.25, 1), "Premier croissant.", "Du bout de la plume (que vous n’avez pas).", A, last(3), L1, 1, "\\pp", "A"),
    (moon(.5, 1), "Premier quartier.", "Frappez poliment.", A, last(5), L1, 2, "\\p", "A"),
    (moon(.75, 1), "Gibbeuse croissante.", "Presque. Ne vous réjouissez pas trop tôt.", A, last(8), L1, 3, "\\mp", "A"),
    (moon(1, 1), "Pleine lune.", "Très éclairé; comme si l’on vous avait ouvert.", A, ALL, L1, 4, "\\mf", "A"),
    (None, None, None, A, ALL, L2, 4, "", "A"),
    (None, None, "Un peu sombre, par honnêteté.", B, ALL, LB, 4, "\\mp", "B"),
    (None, None, "De nouveau éclairé, mais vous n’y croyez plus.", A, ALL, L4, 4, "\\mf", "A"),
    (moon(.75, 0), "Gibbeuse décroissante.", "On vous a prêté quelque chose; rendez-le.", A, firstn(8), LZ, 3, "\\mp", "A"),
    (moon(.5, 0), "Dernier quartier.", "En chemise de nuit.", A, firstn(6), LZ, 2, "\\p", "A"),
    (moon(.25, 0), "Dernier croissant.", "Vous savez comment cela commence.", A, firstn(3), LZ, 1, "\\pp", "A"),
    (moon(0, 0), "Nouvelle lune.", "De mémoire.", A, NONE, LZ, 0, "\\ppp", "A"),
]

RH, RHM, LH, LY = [], [], [], []
for k, (icon, name, direction, notes, mask, line, level, dyn, harm) in enumerate(SYS):
    pre = ""
    if name: pre = head(icon, name, direction) + " "
    body = rh(notes, mask, False)
    if not name and direction:                         # direction inside the full moon
        j = body.index(" ")
        body = body[:j] + '^\\markup{\\italic "%s"}' % direction + body[j:]
    if k == 0:
        body = body.replace("\\dark c''4", '\\dark c\'\'4_\\markup{\\italic \\tiny "notes grises: dans l’ombre. Ne pas les jouer; les penser."}', 1)
    end = ' \\bar "|."' if k == len(SYS) - 1 else (' \\bar "||" \\break' if (k + 1 < len(SYS) and SYS[k + 1][1]) else " \\break")
    RH.append("  " + pre + body + end)
    RHM.append("  " + rh(notes, mask, True))
    LH.append("  " + lh(level, BASS_B if harm == "B" else BASS_A, CH_B if harm == "B" else CH_A.get(level), dyn, last_fermata=(k == len(SYS) - 1)))
    LY.append("  " + words(line, mask))

src = open(HERE / "lunaison_template.ly", encoding="utf-8").read()
src = src.replace("%%RH%%", "\n".join(RH)).replace("%%RHM%%", "\n".join(RHM)).replace("%%LH%%", "\n".join(LH)).replace("%%LY%%", "\n".join(LY))
src = src.replace("%%MOONS%%", " \\hspace #1.2 ".join("{ %s }" % moon(f, w) for f, w in [(0, 1), (.25, 1), (.5, 1), (.75, 1), (1, 1), (.75, 0), (.5, 0), (.25, 0), (0, 0)]))
open(HERE / "lunaison.ly", "w", encoding="utf-8").write(src)
print("ok")
