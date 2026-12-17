"""Master a rendered score for the web: gain to -18 LUFS, a gentle limiter at -1.5 dB,
the reverb tail kept and faded, then a 48 kHz WAV master and a 192 kbps MP3.

  python master.py ringrise   (reads out/ringrise-raw.wav)
"""
import json, re, subprocess, sys
from pathlib import Path

OUT = Path(__file__).parent / 'out'
import shutil, glob, os
_bin = shutil.which('ffmpeg') or next(iter(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe'))), None)
FF, FP = _bin, str(Path(_bin).with_name('ffprobe.exe'))
TARGET_I, CEIL = -18.0, -1.5   # LUFS, dBTP
# Slow, gentle compression: brings quiet passages up for listening under captions without pumping.
COMP = 'acompressor=threshold=0.05:ratio=2.5:attack=60:release=700:knee=8'


def run(args):
    r = subprocess.run([FF, '-hide_banner', '-y', *args], capture_output=True, text=True)
    if r.returncode:
        print(r.stderr[-3000:]); raise SystemExit('ffmpeg failed')
    return r.stderr


def dur(f):
    r = subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True)
    return float(r.stdout.strip())


def measure(f, af=''):
    out = run(['-i', str(f), '-af', (af + ',' if af else '') + 'ebur128=peak=true', '-f', 'null', '-'])
    tail = out[out.rfind('Summary'):]
    get = lambda k: float(re.search(k + r':\s+(-?[0-9.]+)', tail).group(1))
    return get('I'), get('LRA'), get('Peak')


def main(name, length=None):
    raw = OUT / f'{name}-raw.wav'
    d = dur(raw)
    end = min(length + 4.0 if length else d, d)          # keep 4 s of hall after the last bar, then fade
    trim = f'atrim=0:{end:.3f},afade=t=out:st={end - 3.0:.3f}:d=3'
    pre = f'{trim},{COMP}'
    i0, lra, pk = measure(raw, pre)
    gain = TARGET_I - i0
    chain = f'{pre},volume={gain:.2f}dB,alimiter=limit={10 ** (CEIL / 20):.4f}:attack=5:release=120:level=false'
    wav = OUT / f'{name}.wav'; mp3 = OUT / f'{name}.mp3'
    run(['-i', str(raw), '-af', chain, '-ar', '48000', '-c:a', 'pcm_s24le', str(wav)])
    run(['-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '192k', str(mp3)])
    i1, lra1, pk1 = measure(wav)
    print(f'{name}: raw {i0:.1f} LUFS, peak {pk:.1f} dB, LRA {lra:.1f} -> gain {gain:+.1f} dB -> {i1:.1f} LUFS, peak {pk1:.1f} dB, '
          f'LRA {lra1:.1f}; {wav.name}, {mp3.name} ({dur(mp3):.1f} s)')


if __name__ == '__main__':
    main(sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else None)
