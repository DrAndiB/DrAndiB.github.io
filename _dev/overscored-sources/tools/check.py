"""Does the MuseScore version keep the bar times and the notes?  python check.py ring [...]
Compares OUT/<piece>.mid (exported by MuseScore) with the page's data/<piece>.json and with LilyPond's own MIDI."""
import json, os, sys, collections
from pathlib import Path
import mido

SRC = Path(__file__).resolve().parents[1]                       # _dev/overscored-sources
OUT = Path(os.environ.get('OVERSCORED_WORK', SRC / 'ms-out'))    # MusicXML, .mscz, MIDI and WAV files
SITE = Path(os.environ.get('OVERSCORED_OUT', SRC.parents[1] / 'demos' / 'overscored'))
DATA = SITE / 'data'


def notes(path):
    """[(seconds, pitch, channel is drums)] and the tempo map as a seconds-at-tick function"""
    m = mido.MidiFile(path); tpb = m.ticks_per_beat
    tempo_ev = sorted((sum(x.time for x in tr[:i + 1]), msg.tempo) for tr in m.tracks for i, msg in enumerate(tr) if msg.type == 'set_tempo')
    def sec(tick):
        t, last_tick, cur = 0.0, 0, 500000
        for tk, tp in tempo_ev:
            if tk >= tick: break
            t += (tk - last_tick) * cur / 1e6 / tpb; last_tick, cur = tk, tp
        return t + (tick - last_tick) * cur / 1e6 / tpb
    out = []
    for tr in m.tracks:
        tick = 0
        for msg in tr:
            tick += msg.time
            if msg.type == 'note_on' and msg.velocity > 0:
                out.append((tick, msg.note, msg.channel == 9))
    return [(sec(t), p, d) for t, p, d in out], sec, tpb


def main(piece):
    d = json.load(open(DATA / f'{piece}.json'))
    ms, sec, tpb = notes(OUT / f'{piece}.mid')
    ly, _, _ = notes(OUT / f'{piece}-ly.mid')
    # bar starts from MuseScore's tempo map
    m = mido.MidiFile(OUT / f'{piece}.mid')
    ts = next((msg for tr in m.tracks for msg in tr if msg.type == 'time_signature'), None)
    bar_ticks = tpb * 4 * ts.numerator // ts.denominator
    errs = [abs(sec(i * bar_ticks) - b[0]) for i, b in enumerate(d['bars'])]
    worst = max(range(len(errs)), key=errs.__getitem__)
    print(f'{piece}: bar times vs page data: max error {errs[worst] * 1000:.1f} ms (bar {worst + 1}); '
          f'end {sec(len(d["bars"]) * bar_ticks):.3f} s vs {d["end"]}')
    # notes: every pitched LilyPond note-on should have a MuseScore note-on at the same time and pitch (+/- 30 ms)
    idx = collections.defaultdict(list)
    for t, p, dr in ms:
        if not dr: idx[p].append(t)
    pitched = [(t, p) for t, p, dr in ly if not dr]
    miss = [(t, p) for t, p in pitched if not any(abs(t - u) < 0.03 for u in idx.get(p, []))]
    print(f'  notes: LilyPond {len(pitched)} pitched, MuseScore {sum(1 for x in ms if not x[2])}; '
          f'unmatched {len(miss)}' + (f', first {[(round(t, 2), p) for t, p in miss[:8]]}' if miss else ''))


if __name__ == '__main__':
    for p in sys.argv[1:]: main(p)
