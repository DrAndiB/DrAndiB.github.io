"""Guitars through an amp and cabinet simulation, double-tracked; then the stems mixed and mastered.
python mix.py [1-10 ...]   writes out/NN-amp.mp3 (amp-simulated guitars) and out/NN-ms.mp3 (MuseScore's distortion guitar)"""
import sys, re, subprocess, glob, os, shutil
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, lfilter, resample_poly

OUT = 'C:/Users/andib/dev/rockorch/out'
FF = shutil.which('ffmpeg') or glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe'))[0]


def peq(x, sr, f0, gain_db, q):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / sr; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A])
    return lfilter(b / a[0], a / a[0], x)


def amp(x, sr, drive=1.0, seed=0, bright=0.0):
    """a high-gain amp: tight low end, mid push into two clipping stages, then a closed-back 4x12 cabinet"""
    x = sosfilt(butter(2, 110, 'highpass', fs=sr, output='sos'), x)
    x = peq(x, sr, 850, 9, .7)                                   # the overdrive pedal in front: mids up
    x = sosfilt(butter(1, 5500, fs=sr, output='sos'), x)
    x = x / (np.percentile(np.abs(x), 99.7) + 1e-9)
    up = resample_poly(x, 4, 1)                                  # clip at 4x the rate so it does not alias
    y = np.tanh(3.5 * drive * up + .15) - np.tanh(.15)           # first stage, a little asymmetric
    y = sosfilt(butter(1, 25, 'highpass', fs=4 * sr, output='sos'), y)
    y = sosfilt(butter(1, 9000, fs=4 * sr, output='sos'), y)
    y = np.tanh(3 * drive * y)                                   # second stage
    y = resample_poly(y, 1, 4)
    # tone stack and cabinet
    y = sosfilt(butter(2, 80, 'highpass', fs=sr, output='sos'), y)
    y = peq(y, sr, 110, 3.5, 1.1)                                # cabinet thump
    y = peq(y, sr, 420, -5, 1.0)                                 # a little scoop
    y = peq(y, sr, 2300, 3 + bright, 1.3)                        # presence
    y = peq(y, sr, 3900, -4, 2.5)                                # speaker cone break-up dip
    y = sosfilt(butter(4, 5600, fs=sr, output='sos'), y)         # the speaker's top end
    y = sosfilt(butter(2, 8000, fs=sr, output='sos'), y)
    return y


def warp(x, sr, seed, base_ms=9, depth_ms=4):
    """a second take: the same performance a few milliseconds early or late, drifting slowly"""
    rng = np.random.default_rng(seed); n = len(x)
    k = np.cumsum(rng.standard_normal(n // 512 + 2)); k = (k - k.mean()) / (np.abs(k - k.mean()).max() + 1e-9)
    d = (base_ms + depth_ms * np.interp(np.arange(n) / 512, np.arange(len(k)), k)) * sr / 1000
    return np.interp(np.arange(n) - d, np.arange(n), x, left=0)


def load(p):
    y, sr = sf.read(p, dtype='float64'); return (y.mean(1) if y.ndim > 1 else y), sr


def lufs(path):
    r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'I:\s+(-?[0-9.]+) LUFS', r[r.rfind('Summary'):]).group(1))


def lufs_arr(y, sr):
    tmp = f'{OUT}/_tmp.wav'; sf.write(tmp, y.astype(np.float32), sr, subtype='FLOAT'); return lufs(tmp)


def room(sr, seconds=1.6, rt=1.1, seed=4):
    rng = np.random.default_rng(seed); n = int(seconds * sr); t = np.arange(n) / sr
    ir = rng.standard_normal((n, 2)) * np.exp(-6.91 * t / rt)[:, None]; ir[:int(.012 * sr)] = 0
    ir = sosfilt(butter(2, [200, 6000], 'bandpass', fs=sr, output='sos'), ir, axis=0)
    return ir / np.sqrt((ir ** 2).sum(0)).max()


def conv(x, ir):
    from scipy.signal import fftconvolve
    return np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)


def mix(i):
    stem = lambda t: f'{OUT}/{i:02d}-{t}-raw.wav'
    orch, sr = sf.read(stem('orch'), dtype='float64')
    g, _ = load(stem('gtr')); gd, _ = load(stem('gtrd')); b, _ = load(stem('bass'))
    n = len(orch)
    fit = lambda y: np.pad(y, (0, max(0, n - len(y))))[:n]
    g, gd, b = fit(g), fit(gd), fit(b)
    # amp-simulated guitars: two takes panned left and right
    L = amp(warp(g, sr, 1, 0, 2), sr, 1.0, 1); R = amp(warp(g, sr, 2, 11, 4), sr, 1.08, 2, bright=.8)
    gtr_amp = np.stack([L * .95 + R * .18, R * .95 + L * .18], 1)
    gtr_amp += .12 * conv(gtr_amp, room(sr))
    # MuseScore's distortion guitar, given the same left-right width
    gtr_ms = np.stack([gd * .95 + warp(gd, sr, 3, 12, 3) * .25, warp(gd, sr, 3, 12, 3) * .95 + gd * .25], 1)
    gtr_ms += .12 * conv(gtr_ms, room(sr))
    # bass: a little grit, centred
    bb = sosfilt(butter(2, 35, 'highpass', fs=sr, output='sos'), b)
    bb = np.tanh(2.2 * bb / (np.abs(bb).max() + 1e-9)) ; bb = np.stack([bb, bb], 1)
    lo = lufs(stem('orch'))
    out = {}
    for tag, gt in (('amp', gtr_amp), ('ms', gtr_ms)):
        gg = gt * 10 ** ((lo - 1.0 - lufs_arr(gt, sr)) / 20)          # guitars about as loud as the orchestra and drums
        bs = bb * 10 ** ((lo - 6.0 - lufs_arr(bb, sr)) / 20)
        m = orch + gg + bs
        raw = f'{OUT}/{i:02d}-{tag}-mix.wav'; sf.write(raw, m.astype(np.float32), sr, subtype='FLOAT')
        out[tag] = master(raw, f'{OUT}/{i:02d}-{tag}.mp3')
    return out


def master(raw, mp3, target=-14.0, ceil=-2.0, maxlen=30.0):
    y, sr = sf.read(raw, dtype='float64'); a = np.abs(y).max(1)
    last = np.where(a > a.max() * 10 ** (-60 / 20))[0][-1] / sr          # cut the silence after the last ring
    end = min(len(y) / sr, last + .3, maxlen); fade = min(2.0, end * .1)
    comp = 'acompressor=threshold=0.1:ratio=2.5:attack=15:release=250:knee=6'
    pre = f'atrim=0:{end:.3f},afade=t=out:st={end - fade:.3f}:d={fade},{comp}'
    r = subprocess.run([FF, '-hide_banner', '-nostats', '-i', raw, '-af', pre + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    i0 = float(re.search(r'I:\s+(-?[0-9.]+) LUFS', r[r.rfind('Summary'):]).group(1))
    chain = f'{pre},volume={target - i0:.2f}dB,alimiter=limit={10 ** (ceil / 20):.4f}:attack=4:release=80:level=false'
    subprocess.run([FF, '-hide_banner', '-v', 'error', '-y', '-i', raw, '-af', chain, '-ar', '48000', '-b:a', '256k', mp3], check=True)
    return round(end, 1), round(lufs(mp3), 1)


if __name__ == '__main__':
    for i in [int(x) for x in sys.argv[1:]] or range(1, 11):
        print(i, mix(i), flush=True)
