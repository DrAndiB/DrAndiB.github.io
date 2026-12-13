#!/usr/bin/env python3
"""Build the Overscored page assets from the LilyPond sources: the PDF, one SVG per page, and data/<piece>.json with every
bar's start time and its box on the page. usage: python build_site_assets.py [piece ...]   (all five by default)
Writes into demos/overscored/ (or the folder named in OVERSCORED_OUT). The recordings are made separately with render_audio.py.
Needs: lilypond and pdftocairo (poppler) on the PATH or the lilypond pip package; Python packages mido and pypdf.

How the bar boxes are found: LilyPond PDFs carry a link from every note back to its line in the source. The generated sources
put one bar per line (ending in "% <bar number>"), so each link gives a bar number and a rectangle on the page."""
import json, os, re, shutil, subprocess, sys, tempfile
from collections import defaultdict
from pathlib import Path
import mido
from pypdf import PdfReader

SRC = Path(__file__).resolve().parents[1]                       # _dev/overscored-sources
OUT = Path(os.environ.get("OVERSCORED_OUT", SRC.parents[1] / "demos" / "overscored"))
PIECES = [("waterspout", 44), ("omnibus", 54), ("lunaison", 48), ("ring", 136), ("nachtmusik", 34)]   # key, number of bars


def lilypond_exe():
    exe = shutil.which("lilypond")
    if exe: return exe
    import lilypond                                             # pip install lilypond
    return str(lilypond.executable())


def bar_times(midi_path, nbars):
    m = mido.MidiFile(midi_path)
    ev = []
    for tr in m.tracks:
        tick = 0
        for msg in tr:
            tick += msg.time
            if msg.type in ("set_tempo", "time_signature"):
                ev.append((tick, msg))
    ev.sort(key=lambda e: e[0])
    tempos = [(t, e.tempo) for t, e in ev if e.type == "set_tempo"] or [(0, 500000)]
    sigs = [(t, e.numerator, e.denominator) for t, e in ev if e.type == "time_signature"] or [(0, 4, 4)]

    def seconds(tick):
        s, last_t, last_tempo = 0.0, 0, 500000
        for t, tempo in tempos:
            if t >= tick: break
            s += (t - last_t) * last_tempo / 1e6 / m.ticks_per_beat
            last_t, last_tempo = t, tempo
        return s + (tick - last_t) * last_tempo / 1e6 / m.ticks_per_beat

    out, tick, si = [], 0, 0
    for _ in range(nbars + 1):
        while si + 1 < len(sigs) and sigs[si + 1][0] <= tick: si += 1
        out.append(round(seconds(tick), 3))
        tick += int(m.ticks_per_beat * 4 * sigs[si][1] / sigs[si][2])
    return out            # nbars + 1 entries (last = end of piece)


def line_to_bar(ly_path, key):
    """Returns f(line, char) -> bar number or None."""
    lines = ly_path.read_text(encoding="utf-8").split("\n")
    if key != "lunaison":      # Lunaison has four bars per source line and no bar lines; count the | signs instead
        table = {}
        for i, l in enumerate(lines, 1):
            m = re.search(r"\|\s*%\s*(\d+)\s*$", l)
            if m: table[i] = int(m.group(1))
        return lambda line, ch: table.get(line)
    table = {}
    for var in ("rightPrint", "left"):
        start = next(i for i, l in enumerate(lines) if l.startswith(var + " = {"))
        k = 0
        for i in range(start + 1, len(lines)):
            if lines[i].startswith("}"): break
            if lines[i].lstrip().startswith("\\clef"): continue
            table[i + 1] = (k, lines[i]); k += 1
        assert k == 12, (var, k)

    def f(line, ch):
        if line not in table: return None
        k, text = table[line]
        seg, inq, n = text[:ch], False, 0
        for c in seg:
            if c == '"': inq = not inq
            elif c == "|" and not inq: n += 1
        return 4 * k + 1 + min(n, 3)
    return f


def bar_boxes(pdf_path, mapper, nbars):
    r = PdfReader(str(pdf_path))
    rects = defaultdict(list)                 # bar -> [(page, x0, y0, x1, y1)] in points, y from top
    size = None
    for pi, pg in enumerate(r.pages):
        W, H = float(pg.mediabox.width), float(pg.mediabox.height)
        size = size or (W, H)
        for a in pg.get("/Annots") or []:
            a = a.get_object()
            uri = a.get("/A", {}).get("/URI")
            if not uri or not str(uri).startswith("textedit://"): continue
            mm = re.search(r":(\d+):(\d+):(\d+)$", str(uri))
            bar = mapper(int(mm.group(1)), int(mm.group(2)))
            if bar is None: continue
            x0, y0, x1, y1 = [float(v) for v in a["/Rect"]]
            rects[bar].append((pi, min(x0, x1), H - max(y0, y1), max(x0, x1), H - min(y0, y1)))
    boxes = {}
    by_page = defaultdict(list)
    for bar, rs in rects.items():
        page = min(x[0] for x in rs)
        rs = [x for x in rs if x[0] == page]
        # drop spanners and the stray halves of ties and hairpins that continue on the next system
        xc = sorted((x[1] + x[3]) / 2 for x in rs if x[3] - x[1] < 40)
        if xc:
            med = xc[len(xc) // 2]
            keep = [x for x in rs if x[3] - x[1] < 40 and abs((x[1] + x[3]) / 2 - med) < 130]
            rs = keep or rs
        by_page[page].append((bar, min(x[1] for x in rs), min(x[2] for x in rs), max(x[3] for x in rs), max(x[4] for x in rs)))
    W, H = size
    for page, bars in by_page.items():
        bars.sort(key=lambda b: b[2])
        systems = []
        for b in bars:                                         # cluster bars into systems by vertical overlap
            for s in systems:
                if b[2] < s["y1"] and b[4] > s["y0"]:
                    s["bars"].append(b); s["y0"] = min(s["y0"], b[2]); s["y1"] = max(s["y1"], b[4]); break
            else:
                systems.append({"y0": b[2], "y1": b[4], "bars": [b]})
        merged = True
        while merged:                                          # merge systems that grew into each other
            merged = False
            for i in range(len(systems)):
                for j in range(i + 1, len(systems)):
                    a, c = systems[i], systems[j]
                    if a["y0"] < c["y1"] and c["y0"] < a["y1"]:
                        a["bars"] += c["bars"]; a["y0"] = min(a["y0"], c["y0"]); a["y1"] = max(a["y1"], c["y1"])
                        systems.pop(j); merged = True; break
                if merged: break
        for s in systems:
            s["bars"].sort(key=lambda b: b[0])
            right = max(b[3] for b in s["bars"]) + 4
            for i, b in enumerate(s["bars"]):
                x0 = b[1] - 5
                x1 = (s["bars"][i + 1][1] - 5) if i + 1 < len(s["bars"]) else right
                boxes[b[0]] = (page, x0 / W, (s["y0"] - 6) / H, x1 / W, (s["y1"] + 6) / H)
    missing = [b for b in range(1, nbars + 1) if b not in boxes]
    return boxes, missing, len(r.pages), size


def main():
    lp = lilypond_exe()
    for key, nbars in PIECES:
        if len(sys.argv) > 1 and key not in sys.argv[1:]: continue
        ly = SRC / key / (key + ".ly")
        d = OUT / "scores" / key
        d.mkdir(parents=True, exist_ok=True); (OUT / "data").mkdir(exist_ok=True)
        tmp = Path(tempfile.gettempdir()) / ("overscored_" + key); tmp.mkdir(exist_ok=True)
        subprocess.run([lp, "-o", str(tmp / "linked"), str(ly)], check=True, capture_output=True)                      # with note links, and the MIDI
        subprocess.run([lp, "-dno-point-and-click", "-o", str(tmp / key), str(ly)], check=True, capture_output=True)   # the PDF to publish
        shutil.copy(tmp / (key + ".pdf"), d / (key + ".pdf"))
        boxes, missing, npages, (W, H) = bar_boxes(tmp / "linked.pdf", line_to_bar(ly, key), nbars)
        for old in d.glob("page-*.svg"): old.unlink()
        for p in range(1, npages + 1):
            subprocess.run(["pdftocairo", "-svg", "-f", str(p), "-l", str(p), str(d / (key + ".pdf")), str(d / ("page-%02d.svg" % p))], check=True)
        times = bar_times(tmp / "linked.midi", nbars)
        mp3 = OUT / "audio" / (key + ".mp3")
        dur = times[-1]
        if mp3.exists():
            dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)], capture_output=True, text=True).stdout.strip())
        bars = []
        for b in range(1, nbars + 1):
            box = boxes.get(b)
            bars.append([times[b - 1]] + ([box[0] + 1] + [round(v, 4) for v in box[1:]] if box else [0, 0, 0, 0, 0]))
        data = {"pages": npages, "ratio": round(H / W, 4), "end": times[-1], "duration": round(dur, 2), "bars": bars}
        (OUT / "data" / (key + ".json")).write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
        print("%-10s pages %2d | bars %3d (missing %s) | music ends %.1fs | recording %.1fs" % (key, npages, nbars, missing or "none", times[-1], dur))


if __name__ == "__main__":
    main()
