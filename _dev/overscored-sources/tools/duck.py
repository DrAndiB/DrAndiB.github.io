"""Oboe duck variants. duck_stem(variant, quacks, seconds) -> mono float array.
quacks: list of (t0, kind) with kind in 'short' | 'long' | 'soft'."""
import numpy as np, tinysoundfont
SR = 44100
import os, pretty_midi
SF = os.path.join(os.path.dirname(pretty_midi.__file__), 'TimGM6mb.sf2')   # small soundfont that ships with pretty_midi
OBOE, EH = 68, 69
RANGE = 6  # semitones of pitch-bend range

def _bend(cents): return int(np.clip(8192 + 8191 * cents / (RANGE * 100), 0, 16383))

def _events(variant, quacks, slow=1.0):
    ev = []; gates = []
    for q in quacks:
        t0, kind = q[0], q[1]; cap = q[2] if len(q) > 2 else 9
        long = kind == 'long'
        vel = 50 if kind == 'soft' else (127 if long else 114)
        if variant == 'A':      # one oboe, mid register, pitch falls all the way through: "kwaa"
            dur = 0.50 if long else 0.17
            curve = lambda x: 260 - 600 * x ** 0.8
            notes = [(0, 0.0, 67)]
        elif variant == 'B':    # low honk: oboe + english horn in unison with a snapped grace note
            dur = min((0.55 if long else 0.20) * slow, cap); grace = min(0.05 * slow, 0.09)
            curve = lambda x: -110 * max(0, (x - 0.55) / 0.45)
            notes = [(0, 0.0, 60), (1, 0.0, 60)]
            for ch in (0, 1):
                ev += [(t0 - grace, 1, ('on', ch, 63, vel)), (t0, 0, ('off', ch, 63, 0))]
        else:                   # 'C': flutter-tongued, raspy, slight fall
            dur = 0.60 if long else 0.25
            curve = lambda x: 150 - 320 * x
            notes = [(0, 0.0, 62)]
            n = int(dur * 30 * 2)
            for k in range(n + 1):
                ev.append((t0 + k / 60, -1, ('cc', 0, 11, 127 if k % 2 == 0 else 28)))
            ev.append((t0 + dur + 0.02, -1, ('cc', 0, 11, 127)))
        steps = max(8, int(dur / 0.005))
        for k in range(steps + 1):
            x = k / steps
            for ch in (0, 1):
                ev.append((t0 + x * dur, -1, ('bend', ch, _bend(curve(x)), 0)))
        for ch, off, note in notes:
            ev += [(t0 + off, 1, ('on', ch, note, vel)), (t0 + dur, 0, ('off', ch, note, 0))]
        gates.append((t0 - (0.09 if variant == 'B' else 0), t0 + dur))
    return sorted(ev, key=lambda e: (e[0], e[1])), gates

def duck_stem(variant, quacks, seconds, slow=1.0):
    s = tinysoundfont.Synth(samplerate=SR, gain=0); sf = s.sfload(SF)
    s.program_select(0, sf, 0, OBOE, False); s.program_select(1, sf, 0, EH, False)
    for ch in (0, 1): s.pitchbend_range(ch, RANGE)
    ev, gates = _events(variant, quacks, slow)
    out = []; now = 0.0
    def gen(sec):
        n = int(round(sec * SR))
        if n > 0: out.append(np.frombuffer(s.generate(n), dtype=np.float32).copy())
    for te, _, (kind, ch, a, b) in ev:
        te = max(te, 0.0); gen(te - now); now = max(now, te)
        if kind == 'on': s.noteon(ch, a, b)
        elif kind == 'off': s.noteoff(ch, a)
        elif kind == 'cc': s.control_change(ch, a, b)
        elif kind == 'bend': s.pitchbend(ch, a)
    gen(seconds - now)
    x = np.concatenate(out).reshape(-1, 2).mean(1).astype(np.float64)
    x = np.pad(x, (0, max(0, int(seconds * SR) - len(x))))[:int(seconds * SR)]
    # gate: cut the soundfont's long release so every quack ends abruptly
    g = np.zeros(len(x)); t = np.arange(len(x)) / SR
    for a, b in gates:
        g = np.maximum(g, np.clip((t - a + 0.004) / 0.004, 0, 1) * np.clip((b + 0.035 - t) / 0.035, 0, 1))
    x *= g
    # nasal emphasis around 1-3 kHz
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    boost = {'A': 5, 'B': 3, 'C': 8}[variant]
    X *= 10 ** (boost * np.exp(-((np.log2(np.maximum(f, 1) / 1800)) / 0.9) ** 2) / 20)
    return np.fft.irfft(X, len(x))
