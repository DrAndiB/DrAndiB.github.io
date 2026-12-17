"""Render the melody alone and measure it against the rest of the mix, section by section."""
import copy, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from rx import Part, Score, render
from mix import lufs_arr
import ballad as B
OUT = 'C:/Users/andib/dev/rockorch/ballad-inst-out'
S = lambda bar, beat=1: B.seconds(B.T(bar, beat))
if __name__ == '__main__':
    import sys
    sc = B.build()
    if '--render' in sys.argv:
        parts = {}
        for k, e in B.MEL: parts.setdefault(k, Part(k)).events.append(copy.deepcopy(e))
        render(Score('melody', sc.bars, sc.tempi, [parts[k] for k in B.KINDS if k in parts]), OUT, 'mel', profile='Muse Sounds')
    mel, sr = sf.read(f'{OUT}/mel-raw.wav'); mix, _ = sf.read(f'{OUT}/mix-amp.wav')
    n = min(len(mel), len(mix)); mel, mix = mel[:n], mix[:n]
    # the mix carries the overall ride; scale the melody render the same way by matching it inside verse 1, where it is alone with piano
    band = lambda y: sosfilt(butter(4, [500, 4000], 'bandpass', fs=sr, output='sos'), y.mean(1))
    for a, z in ((5, 13), (13, 21), (25, 33), (33, 41), (41, 49), (49, 57)):
        i0, i1 = int(S(a) * sr), int(S(z) * sr)
        m = band(mel[i0:i1]); x = band(mix[i0:i1])
        print(f'bars {a}-{z - 1}: melody share of the mix at 0.5-4 kHz {10 * np.log10(np.mean(m ** 2) / np.mean(x ** 2)):+.1f} dB')
