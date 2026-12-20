# Twelve billion years: score sources

The scripts behind the orchestral score of the film Twelve billion years (`demos/twelve-billion-years/music/*.mp3`
on the branch `twelve-billion-years`). On the owner's PC they live in the website's untracked `scores/tby/` folder,
and `deploy.py` and `make.py` expect to be there. This copy is a backup.

## The score of the new cut, 19 December 2026

One piece in seven parts, one file each. A bar no longer lasts 4 seconds: each score begins with `PLAN`, the bars and
the tempo of each passage, set so that the strong moments fall on the film's times.

| File | Part | Film | Length |
| --- | --- | --- | --- |
| `m0_signal.py` | Prologue: Signal | the cold open | 5 bars, 20 s |
| `m1_dust.py` | I. Out of dust | chapter 1 | 30 bars, 1:50 |
| `m2_violent.py` | II. The violent age | chapter 2 | 35 bars, 2:08 |
| `m3_worlds.py` | III. Three worlds | chapter 3 | 12 bars, 0:44 |
| `m4_living.py` | IV. The living planet | chapter 4 | 41 bars, 2:26 |
| `m5_after.py` | V. What comes after | chapter 5 | 41 bars, 2:34 |
| `m6_dust.py` | Epilogue: Dust | the coda | 4 bars, 15 s |

Parts I, II, IV and V take passages from the five scores of 18 December (`t1_sun.py` to `t5_future.py`, below) and
play them at the new tempo; `View` in `tbykit.py` lets such a passage keep its old bar numbers. Those five files are
therefore still needed. What is new music is written in the `m` file itself.

| File | What it is |
| --- | --- |
| `tbykit.py` | The shared part: `Piece` with `put`, `swell`, `line`, `run`, `loop`, `cells`, a tempo plan (`plan`, `sec`, `sec_at`, `seconds`), `cut` and `ride`; `View`; `GAINS`, what mastering added to each of the five old files |
| `make.py` | `python make.py m1_dust` writes the score, renders it with MuseScore 4 and Muse Sounds, compares MuseScore's MIDI export with the score note by note, masters it and prints the level of every quarter of a bar. `--master` only masters, `--levels` only prints. A score that sets `GAIN` is mastered with that fixed gain instead of a loudness target, so the seven parts keep their levels against each other |
| `hits.py` | `python hits.py m2_violent 14.55 45.71` prints the largest rise in level near each time, to check that a blow sits where the film has it |
| `env.py` | `python env.py m2_violent 14.55` prints the level in half seconds from one second before to fifteen after a time: how a blow dies away. `--old` reads the earlier version in `out/v1`, `--raw` the render before the level curve |
| `deploy.py` | Copies the seven mastered MP3s into the film's `music/` folder under their film names |
| `sheet.py` | Engraves the seven parts (A3, harp on two staves, resting staves hidden), lets MuseScore write the pages as SVG, a PDF of each part and the place of every bar, and builds `sheet/score.json` |
| `sheet/index.html` | The page that shows the engraved score and follows the music bar by bar. It needs what `sheet.py` writes next to it: `score.json`, `pages/`, `audio/` |
| `cuesheet.py` | Writes the film's `CUES.md` from `cues.json` |
| `peaks.py` | The strongest pitches of a raw render at given seconds, for finding out what sounds |

`ride(S)` or `RIDE` in each score is the level curve of the mix, `[(second, dB), ...]`, set by hand from the measured
levels.

Since 20 December 2026 every big blow rings on and sinks into what follows (the functions `ring` and `melt` in parts I, II
and V, the curve `DUST` in part IV); `mark`, `lift` and `reride` in `tbykit.py` were added for that.

## The five scores of 18 December

Every bar lasts 4 seconds in these, so bar numbers and seconds convert directly.

| File | What it is |
| --- | --- |
| `t1_sun.py` | Events 1 to 3 of the earlier cut, 24 bars. First version, 17 December 2026 |
| `t2_worlds.py` | Events 4 to 8, 43 bars. Second version, 18 December 2026 |
| `t3_diverge.py` | Events 9 to 13, 32 bars. Second version |
| `t4_rings.py` | Events 14 to 16, 25 bars. Second version |
| `t5_future.py` | Events 17 to 21, 41 bars. Second version |
| `first-versions/` | Files 2 to 5 as they were before the picture was reworked and the review of 18 December |

The docstring of each score gives its plan bar by bar. `LOUD`, where one of these sets it, is the loudness target of
that file (otherwise −18 LUFS).

## What it needs

- `rx.py` from `../rockorch-sources/` (the scores are written through it). `tbykit.py` looks for it in a folder
  `rockorch` three levels above its own; change `ROCK` there if yours is elsewhere.
- `master.py` from `../alien-worlds-sources/`, one folder above these scripts (for the ffmpeg paths and the loudness
  measurement).
- MuseScore 4 with the free Muse Sounds instruments, ffmpeg, and Python with `mido`, `numpy` and `soundfile`.

What each version changed, and why, is in `demos/twelve-billion-years/SCORE-NOTES.md` on the film's branch: the
sections "19 December, rescored" and "18 December, rescored".
