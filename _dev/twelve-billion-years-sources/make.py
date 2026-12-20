"""Render one score of Twelve billion years, check every note against MuseScore's MIDI export, and master it for the page.

  python make.py t1_sun              score -> out/t1_sun.musicxml, .mscz, .mid, -raw.wav -> out/t1_sun.mp3
  python make.py t1_sun --master     only the mastering
  python make.py t1_sun --levels     only the loudness, bar by bar
"""
import importlib, re, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import tbykit
from tbykit import rx
import mido, numpy as np, soundfile as sf
import master as M                                             # scores/master.py: ffmpeg paths, run(), measure()

OUT = HERE / 'out'
TAIL = 4.0                                                     # seconds of hall kept after the last bar; they ring on under the next file
TARGET, CEIL = -18.0, -1.5                                     # as Ten alien worlds
# Ten alien worlds' compressor took away the step up into the Sun, so here the levels are ridden by hand (RIDE in each score: [(second, dB), ...])
# and the compressor only rounds off. A little more floor and air than the raw Muse Sounds mix.
TONE = 'bass=g=2.5:f=95:w=0.6,treble=g=2:f=5000:w=0.6'
COMP = 'acompressor=threshold=0.16:ratio=1.6:attack=60:release=600:knee=6'


def played(mid):
    t, out = 0.0, []
    for msg in mido.MidiFile(str(mid)):
        t += msg.time
        if msg.type == 'note_on' and msg.velocity > 0: out.append((t, msg.note))
    return out


def missing(piece, mid):
    """Notes of the score with no note of that pitch within 30 ms in MuseScore's MIDI export."""
    got, miss = {}, []
    for t, x in played(mid): got.setdefault(x, []).append(t)
    for k, p in piece.P.items():
        for e in p.events:
            if e.attrs.get('trem'): continue
            for x in e.pitches:
                x = rx.PERC.get(k, x); t = piece.sec_at(e.start)
                near = min(got.get(x, []), key=lambda u: abs(u - t), default=None)
                if near is not None and abs(near - t) <= .03: got[x].remove(near)
                else: miss.append((k, round(t, 2), x))
    return miss


def mastering(name, secs, ride, target=TARGET, gain=None):
    """gain: a fixed level change in dB instead of a loudness target, so that passages keep the level they had in the first score."""
    raw, mp3, wav, mix = OUT / f'{name}-raw.wav', OUT / f'{name}.mp3', OUT / f'{name}.wav', OUT / f'{name}-mix.wav'
    y, sr = sf.read(raw); t = np.arange(len(y)) / sr
    y = y * (10 ** (np.interp(t, *zip(*ride)) / 20))[:, None]; sf.write(mix, y.astype(np.float32), sr, subtype='FLOAT')
    d = len(y) / sr; end = min(secs + TAIL, d)
    pre = f'atrim=0:{end:.3f},afade=t=out:st={end - 2:.3f}:d=2,{TONE},{COMP}'
    i0, lra, pk = M.measure(mix, pre)
    chain = f'{pre},volume={(target - i0) if gain is None else gain:.2f}dB,alimiter=limit={10 ** (CEIL / 20):.4f}:attack=5:release=120:level=false'
    M.run(['-i', str(mix), '-af', chain, '-ar', '48000', '-c:a', 'pcm_s24le', str(wav)])
    M.run(['-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '192k', str(mp3)])
    i1, lra1, pk1 = M.measure(mp3)
    print(f'{name}: raw {i0:.1f} LUFS, {d:.1f} s -> {i1:.1f} LUFS, peak {pk1:.1f} dB, range {lra1:.1f}; {M.dur(mp3):.2f} s')


def levels(name, piece):
    y, sr = sf.read(OUT / f'{name}.wav'); y = y.mean(1) if y.ndim > 1 else y
    for b in range(piece.bars + 1):
        t0 = piece.sec_at(b * piece.beats); bar = piece.beats * 60 / piece.bpms[min(b, piece.bars - 1)]
        row = []
        for q in range(4):
            s = y[int((t0 + q / 4 * bar) * sr):int((t0 + (q + 1) / 4 * bar) * sr)]
            row.append(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9) if len(s) else -120)
        print(f'bar {b + 1:>2}  {t0:6.1f} s  ' + ' '.join(f'{v:6.1f}' for v in row))


if __name__ == '__main__':
    name = sys.argv[1]; mod = importlib.import_module(name); S = mod.build(); secs = S.seconds()
    bad = S.problems(); assert not bad, bad
    if '--levels' in sys.argv: levels(name, S); raise SystemExit
    if '--master' not in sys.argv:
        print('playing techniques:', rx.render(S.score(), str(OUT), name))
        m = missing(S, OUT / f'{name}.mid'); print('notes missing from the render:', len(m), m[:12])
    ride = mod.ride(S) if hasattr(mod, 'ride') else getattr(mod, 'RIDE', [(0, 0)])
    mastering(name, secs, ride, getattr(mod, 'LOUD', TARGET), getattr(mod, 'GAIN', None)); levels(name, S)
