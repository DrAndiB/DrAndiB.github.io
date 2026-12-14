"""Master a Muse Sounds render for the page:  python master_ms.py ring [...]

Same length as the recording it replaces (data/<piece>.json "duration"), so nothing else on the page changes;
the end is faded (6 s for Nachtmusik, as before, 3 s otherwise). Gentle compression, -16 LUFS, limiter at -1 dBTP.
Ring: the duck placeholder is replaced by the oboe quack from duck.py, timed from LilyPond's MIDI as render_audio.py did.
"""
import json, os, subprocess, sys, glob, shutil, re
from pathlib import Path
import numpy as np, mido

HERE = Path(__file__).parent
SRC = Path(__file__).resolve().parents[1]                       # _dev/overscored-sources
OUT = Path(os.environ.get('OVERSCORED_WORK', SRC / 'ms-out'))    # MusicXML, .mscz, MIDI and WAV files
SITE = Path(os.environ.get('OVERSCORED_OUT', SRC.parents[1] / 'demos' / 'overscored'))
DATA = SITE / 'data'
FF = shutil.which('ffmpeg') or glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe'))[0]
TARGET_I, CEIL = -16.0, -1.0
COMP = 'acompressor=threshold=0.008:ratio=2:attack=80:release=900:knee=8'
FADE = {'nachtmusik': 6.0}


def run(args):
    r = subprocess.run([FF, '-hide_banner', '-y', *args], capture_output=True, text=True)
    if r.returncode: print(r.stderr[-3000:]); raise SystemExit('ffmpeg failed')
    return r.stderr


def measure(f, af=''):
    out = run(['-i', str(f), '-af', (af + ',' if af else '') + 'ebur128=peak=true', '-f', 'null', '-'])
    tail = out[out.rfind('Summary'):]
    g = lambda k: float(re.search(k + r':\s+(-?[0-9.]+)', tail).group(1))
    return g('I'), g('LRA'), g('Peak')


def quacks_from_lilypond(path):
    """the exact quack list render_audio.py built (program 123 = the placeholder duck)"""
    m = mido.MidiFile(path)
    duck_ch = {msg.channel for tr in m.tracks for msg in tr if msg.type == 'program_change' and msg.program == 123}
    quacks, t, on = [], 0.0, {}
    for msg in m:
        t += msg.time
        if getattr(msg, 'channel', None) in duck_ch and msg.type in ('note_on', 'note_off'):
            if msg.type == 'note_on' and msg.velocity > 0: on[msg.note] = (t, msg.velocity)
            elif msg.note in on:
                t0, v = on.pop(msg.note); d = t - t0
                quacks.append((t0, 'soft' if v < 60 else ('long' if (d >= 0.95 and v >= 90) else 'short'), d * 0.72))
    return quacks


def add_duck(raw, out):
    sys.path.insert(0, str(HERE))
    from duck import duck_stem, SR
    quacks = quacks_from_lilypond(OUT / 'ring-ly.mid')
    print('  quacks', [(round(a, 3), b, round(c, 3)) for a, b, c in quacks])
    # decode the render to float at the duck's rate, add the stem as render_audio.py did (0.3 of the piece's peak)
    pcm = subprocess.run([FF, '-v', 'error', '-i', str(raw), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    a = np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    need = int((quacks[-1][0] + 3) * SR)
    if len(a) < need: a = np.vstack([a, np.zeros((need - len(a), 2))])
    stem = duck_stem('B', quacks, len(a) / SR, slow=1.45)
    stem = stem / np.abs(stem).max() * np.abs(a).max() * 0.3
    a[:len(stem)] += stem[:len(a), None]
    tmp = out.with_suffix('.f32')
    a.astype(np.float32).tofile(tmp)
    run(['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(tmp), '-c:a', 'pcm_f32le', str(out)]); tmp.unlink()


def main(piece):
    raw = OUT / f'{piece}-raw.wav'
    if piece == 'ring':
        mixed = OUT / 'ring-duck.wav'; add_duck(raw, mixed); raw = mixed
    length = json.load(open(DATA / f'{piece}.json'))['duration']
    fade = FADE.get(piece, 3.0)
    pre = f'apad,atrim=0:{length:.3f},afade=t=out:st={length - fade:.3f}:d={fade},{COMP}'
    i0, lra, pk = measure(raw, pre)
    gain = TARGET_I - i0
    chain = f'{pre},volume={gain:.2f}dB,alimiter=limit={10 ** (CEIL / 20):.4f}:attack=5:release=120:level=false'
    wav = OUT / f'{piece}.wav'; mp3 = OUT / f'{piece}.mp3'
    run(['-i', str(raw), '-af', chain, '-ar', '48000', '-c:a', 'pcm_s24le', str(wav)])
    run(['-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '192k', str(mp3)])
    i1, lra1, pk1 = measure(mp3)
    print(f'{piece}: raw {i0:.1f} LUFS LRA {lra:.1f} peak {pk:.1f} -> gain {gain:+.1f} dB -> mp3 {i1:.1f} LUFS, LRA {lra1:.1f}, peak {pk1:.1f} dBFS')


if __name__ == '__main__':
    for p in sys.argv[1:]: main(p)
