"""Mix and master Doom choir twice: guitars through the amp simulation, and MuseScore's distortion guitar."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import sys
from mix import amp, warp, load, lufs, lufs_arr, room, conv, master, peq
import doom

OUT = 'C:/Users/andib/dev/rockorch/doom-out'
S = lambda bar, beat=1: doom.seconds(doom.T(bar, beat))


def vocal_track(N, sr, bed):
    """CHiAKi's hymn: high-pass, a little presence, a hall; each verse set just under the band and orchestra around it"""
    v, vsr = load(f'{OUT}/vocal/Export/doom-vocal_CHiAKi.wav'); assert vsr == sr
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    v = sosfilt(butter(2, 110, 'highpass', fs=sr, output='sos'), v)
    v = peq(v, sr, 300, -2, 1.0); v = peq(v, sr, 3200, 2.5, 1.2); v = peq(v, sr, 9000, -2, .8)
    dry = np.stack([v, v], 1); hall = conv(dry, room(sr, 3.2, 2.4, 9))
    out = dry + .32 * hall / (np.abs(hall).max() + 1e-9) * np.abs(dry).max()
    t = np.arange(N) / sr; g = np.zeros(N)
    for a, z, rel in ((15, 23, -1.5), (27, 35, -0.5)):
        i0, i1 = int(S(a) * sr), int(S(z) * sr)
        gain = 10 ** ((lufs_arr(bed[i0:i1], sr) + rel - lufs_arr(out[i0:i1], sr)) / 20)
        g[max(0, i0 - int(2 * sr)):min(N, i1 + int(6 * sr))] = gain      # keep the hall tail at the verse's level
    return out * g[:, None]


def main(with_vocal=False):
    orch, sr = sf.read(f'{OUT}/orch-raw.wav', dtype='float64'); N = len(orch)
    fit = lambda y: np.pad(y, (0, max(0, N - len(y))))[:N]
    g, _ = load(f'{OUT}/gtr-raw.wav'); gd, _ = load(f'{OUT}/gtrd-raw.wav'); gc, _ = load(f'{OUT}/gtrc-raw.wav'); b, _ = load(f'{OUT}/bass-raw.wav')
    g, gd, gc, b = fit(g), fit(gd), fit(gc), fit(b)
    t = np.arange(N) / sr
    fade = np.clip((S(51) - t) / (S(51) - S(50)), 0, 1)[:, None] ** 1.5      # band fades over bar 50
    # the band steps back under the choir in the hymn (bars 15-22) and climbs back in bars 23-26:
    # the guitar's amp ignores the score's dynamics, so the mix does it
    pts = [(0, 0), (S(15) - .08, 0), (S(15) + .04, -11), (S(19) - .3, -11), (S(19) + .2, -8), (S(23) - .08, -8), (S(23) + .04, -7), (S(27) - .05, 0), (1e4, 0)]
    ride = 10 ** (np.interp(t, *zip(*pts)) / 20)[:, None]
    win = lambda y, a, z: y[int(S(a) * sr):int(S(z) * sr)]
    # distorted guitars
    L = amp(warp(g, sr, 1, 0, 2), sr, 1.0, 1); R = amp(warp(g, sr, 2, 11, 4), sr, 1.08, 2, bright=.8)
    amp_g = np.stack([L * .95 + R * .18, R * .95 + L * .18], 1); amp_g += .12 * conv(amp_g, room(sr))
    w = warp(gd, sr, 3, 12, 3); ms_g = np.stack([gd * .95 + w * .25, w * .95 + gd * .25], 1); ms_g += .12 * conv(ms_g, room(sr))
    # clean guitar: a little width and a longer room
    cg = np.stack([gc, warp(gc, sr, 5, 8, 2)], 1); cg = cg + .3 * conv(cg, room(sr, 2.6, 1.9, 6))
    cg *= 10 ** ((lufs_arr(win(orch, 35, 39), sr) - 2.0 - lufs_arr(win(cg, 35, 39), sr)) / 20)
    # bass
    bb = sosfilt(butter(2, 35, 'highpass', fs=sr, output='sos'), b); bb = np.tanh(2.2 * bb / (np.abs(bb).max() + 1e-9)); bb = np.stack([bb, bb], 1)
    lo = lufs(f'{OUT}/orch-raw.wav')
    for tag, gt in (('amp', amp_g), ('ms', ms_g)):
        gg = gt * 10 ** ((lo - 1.5 - lufs_arr(gt, sr)) / 20)
        bs = bb * 10 ** ((lo - 6.0 - lufs_arr(bb, sr)) / 20)
        m = orch + (gg + bs) * fade * ride + cg
        name = 'doom-choir-sung' if with_vocal else 'doom-choir'
        if with_vocal: m = m + vocal_track(N, sr, m)
        raw = f'{OUT}/mix-{tag}{"-sung" if with_vocal else ""}.wav'; sf.write(raw, m.astype(np.float32), sr, subtype='FLOAT')
        print(tag, master(raw, f'{OUT}/{name}-{tag}.mp3', target=-15.0, maxlen=600), flush=True)


if __name__ == '__main__':
    main('--vocal' in sys.argv)
