"""Write an OpenUtau project (.ustx) in which CHiAKi sings the hymn of Doom choir: verse 1 in the hymn (bars 15-22),
verse 2 in the hymn at full force (bars 27-34). Same tempo map as the score, so the exported WAV lines up with the mix."""
import doom
from sketches import n

# original lyrics; '+' carries the word on to the next syllable's note
VERSE1 = ['Dark', 'tide', 'rising', '+', 'slow', 'over', '+', 'the', 'stone',
          'Bells', 'call', 'out', 'for', 'the', 'ones', 'that', 'are', 'below', '+']
VERSE2 = ['Wake', 'now', 'out', 'of', 'the', 'black', 'of', 'the', 'deep',
          'Sing', 'now', 'for', 'the', 'drowned', 'all', 'who', 'are', 'asleep', '+']
TEXT = ['Dark tide, rising slow over the stone,', 'bells call out for the ones that are below.',
        'Wake now out of the black of the deep,', 'sing now for the drowned, all who are asleep.']
TPQ = 480


def notes():
    mel = [nt for b in doom.HYMN for nt in b]
    assert len(mel) == len(VERSE1) == len(VERSE2) == 19
    out = []
    for bar, words in ((15, VERSE1), (27, VERSE2)):
        t = doom.T(bar)
        for i, ((d, x), w) in enumerate(zip(mel, words)):
            dd = d - .5 if i in (8, 18) else d           # breathe at the end of each phrase
            out.append((t, dd, n(x), w)); t += d
    return out


def ustx():
    tempos = ''.join(f'- position: {int(q * TPQ)}\n  bpm: {bpm}\n' for q, bpm in doom.TEMPI)
    ns = []
    for t, d, tone, w in notes():
        vib = 'length: 65, period: 185, depth: 22, in: 25, out: 15' if d >= 2 else 'length: 0, period: 175, depth: 25, in: 10, out: 10'
        ns.append(f"""  - position: {int(t * TPQ)}
    duration: {int(d * TPQ)}
    tone: {tone}
    lyric: '{w}'
    pitch:
      data:
      - {{x: -40, y: 0, shape: io}}
      - {{x: 0, y: 0, shape: io}}
      snap_first: true
    vibrato: {{{vib}, shift: 0, drift: 0, vol_link: 0}}
    tuning: 0
    phoneme_expressions: []
    phoneme_overrides: []
""")
    end = doom.BARS * 4 * TPQ
    return f"""name: Doom choir vocal
comment: ''
output_dir: Vocal
cache_dir: UCache
ustx_version: 0.10
key: 2
time_signatures:
- bar_position: 0
  beat_per_bar: 4
  beat_unit: 4
tempos:
{tempos}tracks:
- singer: Chiaki
  phonemizer: OpenUtau.Core.DiffSinger.DiffSingerEnglishPhonemizer
  renderer_settings:
    renderer: DIFFSINGER
  track_name: CHiAKi
  track_color: Blue
  mute: false
  solo: false
  volume: 0
  pan: 0
voice_parts:
- name: Hymn
  comment: ''
  track_no: 0
  position: 0
  duration: {end}
  notes:
{''.join(ns)}  curves: []
wave_parts: []
"""


if __name__ == '__main__':
    p = 'C:/Users/andib/dev/rockorch/doom-out/vocal/doom-vocal.ustx'
    import os; os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(ustx()); print(p, len(notes()), 'notes')
