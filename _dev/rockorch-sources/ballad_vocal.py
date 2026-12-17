"""Write an OpenUtau project (.ustx) in which CHiAKi sings Ballad swell. Same tempo map as the score, so the export lines up."""
import ballad
TPQ = 480


def ustx():
    tempos = ''.join(f'- position: {int(q * TPQ)}\n  bpm: {bpm}\n' for q, bpm in ballad.TEMPI)
    ns = []
    for t, d, tone, w in ballad.vocal():
        vib = 'length: 65, period: 185, depth: 22, in: 25, out: 15' if d >= 1.5 else 'length: 0, period: 175, depth: 25, in: 10, out: 10'
        ns.append(f"""  - position: {int(t * TPQ)}
    duration: {int(d * TPQ)}
    tone: {tone}
    lyric: '{w.replace(chr(39), chr(39) * 2)}'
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
    end = ballad.BARS * 4 * TPQ
    return f"""name: Ballad swell vocal
comment: ''
output_dir: Vocal
cache_dir: UCache
ustx_version: 0.10
key: 9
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
- name: Song
  comment: ''
  track_no: 0
  position: 0
  duration: {end}
  notes:
{''.join(ns)}  curves: []
wave_parts: []
"""


if __name__ == '__main__':
    p = 'C:/Users/andib/dev/rockorch/ballad-out/vocal/ballad-vocal.ustx'
    import os; os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(ustx()); print(p, len(ballad.vocal()), 'notes')
