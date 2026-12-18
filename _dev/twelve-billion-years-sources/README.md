# Twelve billion years: score sources

The scripts behind the five orchestral scores of the film Twelve billion years (`demos/twelve-billion-years/music/*.mp3`
on the branch `twelve-billion-years`). On the owner's PC they live in the website's untracked `scores/tby/` folder.
This copy is a backup.

Every bar lasts 4 seconds in all five files, so bar numbers and film seconds convert directly. Each file rings on for
4 seconds under the next one.

| File | What it is |
| --- | --- |
| `t1_sun.py` | Events 1 to 3, film 0:00 to 1:36, 24 bars. First version, 17 December 2026 |
| `t2_worlds.py` | Events 4 to 8, 1:36 to 4:28, 43 bars. Second version, 18 December 2026 |
| `t3_diverge.py` | Events 9 to 13, 4:28 to 6:36, 32 bars. Second version |
| `t4_rings.py` | Events 14 to 16, 6:36 to 8:16, 25 bars. Second version |
| `t5_future.py` | Events 17 to 21, 8:16 to 11:00, 41 bars. Second version |
| `first-versions/` | Files 2 to 5 as they were before the picture was reworked and the review of 18 December |
| `tbykit.py` | The shared part: `Piece` with `put`, `swell`, `line`, `run`, `loop`, `cells`; closes open hairpins; writes notes that begin or end on a third of a beat |
| `make.py` | `python make.py t1_sun` writes the score, renders it with MuseScore 4 and Muse Sounds, compares MuseScore's MIDI export with the score note by note, masters it and prints the level of every bar. `--master` only masters, `--levels` only prints |
| `cuesheet.py` | Writes the film's `CUES.md` from `cues.json` |
| `peaks.py` | The strongest pitches of a raw render at given seconds, for finding out what sounds |

The docstring of each score gives its plan bar by bar with film times. `RIDE` in each score is the level curve of the mix,
`[(second, dB), ...]`, set by hand from the measured levels; `LOUD`, where a score sets it, is the loudness target of that file (otherwise −18 LUFS).

## What it needs

- `rx.py` from `../rockorch-sources/` (the scores are written through it). `tbykit.py` looks for it in a folder
  `rockorch` three levels above its own; change `ROCK` there if yours is elsewhere.
- `master.py` from `../alien-worlds-sources/`, one folder above these scripts (for the ffmpeg paths and the loudness
  measurement).
- MuseScore 4 with the free Muse Sounds instruments, ffmpeg, and Python with `mido`, `numpy` and `soundfile`.

What changed in the second version, and why, is in `demos/twelve-billion-years/SCORE-NOTES.md` on the film's branch,
under "18 December, rescored".
