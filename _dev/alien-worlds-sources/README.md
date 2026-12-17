# Alien Worlds: score sources

The scripts behind the ten orchestral scores in the [Alien Worlds demo](../../demos/alien-worlds/) (`demos/alien-worlds/music/*.mp3`).
On the owner's PC they live in the website's untracked `scores/` folder. This copy is a backup.

| File | What it is |
| --- | --- |
| `ringrise.py`, `thalassa.py`, `ochre.py`, `terminus.py`, `cinder.py`, `tholin.py`, `rimefall.py`, `aeolus.py`, `erebus.py`, `gemina.py` | One score per world, in tour order. The docstring gives the key, tempo and the sections with their times. |
| `orch.py` | A small text notation for orchestral parts (`D4:2`, chords `D4.A4.E5:4`, `r:4`, ties, dynamics), written out as MusicXML through music21 |
| `kit.py` | Helpers that write parts from a bar-by-bar harmony plan |
| `render.py` | `python render.py ringrise` builds the score and renders it with MuseScore 4 and Muse Sounds into `out/` |
| `master.py` | Loudness to −18 LUFS, a gentle limiter at −1.5 dB, the reverb tail kept and faded; WAV master and 192 kbps MP3 |
| `batch.py` | Renders and masters several worlds and writes `out/cues.json` with each world's section times |
| `levels.py` | Short-term loudness per world, with a warning for long quiet stretches |
| `review.py` | Builds a listening page for all worlds |
| `syzygy.py`, `syzygy.mss` | A separate study, a pendulum wave for orchestra, with its MuseScore style |

You need MuseScore 4 with the free Muse Sounds instruments, ffmpeg, and Python with `music21`, `mido` and `numpy`.
