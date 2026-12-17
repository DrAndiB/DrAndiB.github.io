"""Mix and master the instrumental Ballad swell (the tune on cello, violins, oboe, horns and violas), twice: guitars through the amp simulation, and MuseScore's distortion guitar."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from mix import amp, warp, load, lufs, lufs_arr, room, conv, master, peq
import ballad as B

OUT = 'C:/Users/andib/dev/rockorch/ballad-inst-out'
S = lambda bar, beat=1: B.seconds(B.T(bar, beat))
# sung sections: (first bar, bar after the last, voice level against the bed in LUFS)
SECTIONS = [(5, 13, 1.0), (13, 21, -0.5), (25, 33, 1.0), (33, 41, -0.5), (41, 49, -0.5), (49, 57, 0.0), (57, 61, -3.0)]


def env(t, pts): return np.interp(t, *zip(*pts))


def vocal_track(N, sr, bed):
    v, vsr = load(f'{OUT}/vocal/Export/ballad-vocal_CHiAKi.wav'); assert vsr == sr
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    v = sosfilt(butter(2, 110, 'highpass', fs=sr, output='sos'), v)
    v = peq(v, sr, 300, -2, 1.0); v = peq(v, sr, 3200, 2.5, 1.2); v = peq(v, sr, 9000, -2, .8)
    dry = np.stack([v, v], 1); hall = conv(dry, room(sr, 3.2, 2.4, 9))
    out = dry + .3 * hall / (np.abs(hall).max() + 1e-9) * np.abs(dry).max()
    t = np.arange(N) / sr; pts = []
    for a, z, rel in SECTIONS:
        i0, i1 = int(S(a) * sr), int(min(S(z), N / sr) * sr)
        g = lufs_arr(bed[i0:i1], sr) + rel - lufs_arr(out[i0:i1], sr)
        pts += [(S(a) - .8, g), (S(z) - .9, g)]          # change level in the rest before each section's pickup
    pts = [(0, pts[0][1])] + pts + [(1e4, pts[-1][1])]
    return out * (10 ** (env(t, pts) / 20))[:, None]


def band_level(y, sr, a, z, lo=1000, hi=4000):
    x = y[int(S(a) * sr):int(S(z) * sr)].mean(1); x = sosfilt(butter(4, [lo, hi], 'bandpass', fs=sr, output='sos'), x)
    return 10 * np.log10(np.mean(x ** 2) + 1e-20)


# where the tune is, and how much of the mix it should be at 0.5-4 kHz (dB): close to the front when it is nearly alone,
# a few dB under the full band so it leads without sounding pasted on
TUNE = [(B.T(4, 4.5), B.T(13), -2.0), (B.T(13), B.T(21), -3.0), (B.T(24, 4.5), B.T(33), -3.0), (B.T(33), B.T(41), -4.5),
        (B.T(41), B.T(49), -5.0), (B.T(49), B.T(57), -4.5), (B.T(59, 4), B.T(61), -2.0)]


def band(y, sr): return sosfilt(butter(4, [500, 4000], 'bandpass', fs=sr, output='sos'), y.mean(1))


def melody(mel, bed, sr, t):
    """scale the tune section by section to its target share, changing level in the gaps between phrases"""
    pts = []
    for a, z, share in TUNE:
        i0, i1 = int(B.seconds(a) * sr), int(min(B.seconds(z), len(t) / sr) * sr)
        pm, pb = np.mean(band(mel[i0:i1], sr) ** 2), np.mean(band(bed[i0:i1], sr) ** 2)
        r = 10 ** (share / 10); g = np.clip(np.sqrt(r * pb / ((1 - r) * pm)), .3, 5)
        pts += [(B.seconds(a) - .4, g), (B.seconds(z) - .5, g)]
        print(f'  beats {a:g}-{z:g}: tune {20 * np.log10(g):+.1f} dB, now {share:+.1f} dB of the mix')
    pts = [(0, pts[0][1])] + pts + [(1e4, pts[-1][1])]
    return mel * env(t, pts)[:, None]


def main():
    orch, sr = sf.read(f'{OUT}/orch-raw.wav', dtype='float64'); N = len(orch)
    fit = lambda y: np.pad(y, (0, max(0, N - len(y))))[:N]
    g, _ = load(f'{OUT}/gtr-raw.wav'); gd, _ = load(f'{OUT}/gtrd-raw.wav'); b, _ = load(f'{OUT}/bass-raw.wav')
    g, gd, b = fit(g), fit(gd), fit(b)
    mel, _ = sf.read(f'{OUT}/mel-raw.wav', dtype='float64'); mel = np.pad(mel, ((0, max(0, N - len(mel))), (0, 0)))[:N]
    t = np.arange(N) / sr
    # the amp ignores the score's dynamics, so the mix rides the guitar: under the voice in chorus 2,
    # lower still in the bridge and climbing back, nearly full in the last chorus, fading over its last bar
    gpts = [(0, 0), (S(33) - .05, 0), (S(33) + .02, -3), (S(41) - .05, -3), (S(41) + .02, -6), (S(45), -6), (S(49) - .05, -2),
            (S(49) + .02, -1), (S(56), -1), (S(57), -40), (1e4, -40)]
    gride = (10 ** (env(t, gpts) / 20))[:, None]
    bpts = [(0, -6), (S(33) - .05, -6), (S(33) + .02, 0), (S(56), 0), (S(57), -40), (1e4, -40)]
    bride = (10 ** (env(t, bpts) / 20))[:, None]
    L = amp(warp(g, sr, 1, 0, 2), sr, 1.0, 1); R = amp(warp(g, sr, 2, 11, 4), sr, 1.08, 2, bright=.8)
    amp_g = np.stack([L * .95 + R * .18, R * .95 + L * .18], 1); amp_g += .12 * conv(amp_g, room(sr))
    w = warp(gd, sr, 3, 12, 3); ms_g = np.stack([gd * .95 + w * .25, w * .95 + gd * .25], 1); ms_g += .12 * conv(ms_g, room(sr))
    bb = sosfilt(butter(2, 35, 'highpass', fs=sr, output='sos'), b); bb = np.tanh(2.2 * bb / (np.abs(bb).max() + 1e-9)); bb = np.stack([bb, bb], 1)
    lo = lufs(f'{OUT}/orch-raw.wav')
    # narrow the song's loudness range for listening on a phone: lift the quiet sections
    lift = [(1, 4), (5, 4), (13, 2.5), (21, 0), (25, 2.5), (33, 0), (57, 4)]
    mp = [(0, lift[0][1])]
    for (bar, db), (_, prev) in zip(lift[1:], lift):
        mp += [(S(bar) - .9, prev), (S(bar) - .5, db)]
    ride = (10 ** (env(t, mp + [(1e4, lift[-1][1])]) / 20))[:, None]
    for tag, gt in (('amp', amp_g), ('ms', ms_g)):
        gg = gt * 10 ** ((lo - 2.0 - lufs_arr(gt, sr)) / 20)
        bs = bb * 10 ** ((lo - 6.0 - lufs_arr(bb, sr)) / 20)
        bed = (orch + gg * gride + bs * bride) * ride
        bed = bed + melody(mel * ride, bed, sr, t)
        if tag == 'amp':
            for a, z in ((1, 5), (5, 13), (13, 21), (21, 25), (25, 33), (33, 41), (41, 49), (49, 57), (57, 61)):
                i0, i1 = int(S(a) * sr), int(min(S(z), N / sr) * sr)
                print(f'  bars {a}-{z - 1}: mix {lufs_arr(bed[i0:i1], sr):.1f} LUFS')
        raw = f'{OUT}/mix-{tag}.wav'; sf.write(raw, bed.astype(np.float32), sr, subtype='FLOAT')
        print(tag, master(raw, f'{OUT}/ballad-swell-{tag}.mp3', target=-15.0, maxlen=600), flush=True)

if __name__ == '__main__':
    main()
