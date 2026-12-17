# Rock band + symphony orchestra

Original pieces for rock band, orchestra and choir. Each is written as a Python score, rendered with MuseScore 4 and
Muse Sounds, checked note by note, then mixed and mastered here in Python.

| Piece | Score | Render | Mix | Page | Published (private artifact) |
| --- | --- | --- | --- | --- | --- |
| Ten sketches, 30 s each | `sketches.py` | `build.py` | `mix.py` | `page.html` + `env.json` | https://claude.ai/artifact/AgeEaYddFYLnvWaJ3ee37j |
| Doom choir, 3:49 | `doom.py` | `doom_build.py` | `doom_mix.py` (`--vocal` adds the sung version) | `doom-page.html` | https://claude.ai/artifact/HSeMVR1sqJqSBw4f88Laic |
| Ballad swell, 3:26, instrumental | `ballad.py` | `ballad_build.py` | `ballad_inst_mix.py` | `ballad_inst_page.py` | https://claude.ai/artifact/CfuTHFU99wrWkmG6bSoikt |

The listening pages and their MP3s are also in `C:\Users\andib\dev\DrAndiB.github.io\scores\rockorch\`. That folder
is untracked on purpose; don't commit it to the website without the owner's go-ahead.

Old experiments kept for reference: `ballad_sung.py`, `ballad_vocal.py`, `ballad_mix.py`, `ballad_page.py` and
`doom_vocal.py` (the solo voice CHiAKi sung in OpenUtau, rejected as sounding unnatural), `probe.py` (sound tests).

## Rebuilding a piece

```powershell
python ballad.py             # checks the score: overlaps, length, notes per part
python ballad_build.py       # renders the stems with MuseScore (a few minutes), then checks every note
python ballad_inst_mix.py    # mixes and masters: ballad-inst-out/ballad-swell-amp.mp3 and -ms.mp3
python ballad_inst_page.py   # writes the listening page into the website's scores/rockorch/ballad/
```

Doom choir works the same way with `doom.py`, `doom_build.py` and `doom_mix.py`; the sketches with
`python build.py 1 2 3` and `python mix.py 1 2 3` (no numbers: all ten).

### What you need

- MuseScore 4 (4.7.8 used) at `C:\Program Files\MuseScore 4\bin\MuseScore4.exe`, or set `MUSESCORE`
- the free Muse Sounds instruments from MuseHub (strings, brass, woodwinds, percussion, choir, piano, drum kit)
- ffmpeg on the PATH (or installed with winget)
- Python 3 with `numpy`, `scipy`, `soundfile` and `mido`

## The shared files

- `rx.py` writes MusicXML. Music is a list of events on a timeline in quarter notes:
  `Part('vn1').add(start, dur, [midi pitches], dyn='mf', art=['accent'], wedge='<', wedge_end=True, trem=3, fermata=True, tech='pizz.')`.
  `KIND` lists the instruments it knows. `Score(title, bars, tempi, parts, flats)` takes the time signature of every
  bar and a tempo map `[(quarter, bpm), ...]`. `render(score, out_dir, stem, profile)` writes `.musicxml`, `.mscz`,
  `.mid` and `-raw.wav`, and fixes the `.mscz` on the way. It turns staff texts such as *pizz.* or *distortion*
  into playing techniques, removes the extra time MuseScore gives fermatas, and swaps the baroque flute and
  contralto that the import picks for instruments that have Muse Sounds.
- `sketches.py` has the helpers: `n('F#4')` → MIDI, `N(...)`, `pw(root)` power chord, `seq`, `drums`, `fill`, `parts`.
- `doom.py` has `Kit`, which collects drum hits on any grid and writes one drum part.
- `build.py` has `played(mid)`, which reads (seconds, pitch) out of a MuseScore MIDI export. The `*_build.py`
  scripts compare it with the score; "notes missing from the render: 0" is the pass.
- `mix.py` has the audio tools: `amp` (amp and cabinet model for the clean MuseScore guitar), `warp`
  (double-tracking), `peq`, `room` and `conv` (reverb), `lufs` and `lufs_arr`, and `master(raw, mp3, target, ceil, maxlen)`.
  `master` compresses gently, normalizes the loudness and limits to −2 dB so the MP3 does not overshoot.

## How a piece is put together

1. **Score** (`<piece>.py`): a docstring with the form (bars, sections, what happens), material as note lists,
   and `build()` section by section. `validate()` must report no overlaps: one part cannot hold two events at
   once, so split chords and lines into separate parts.
2. **Stems** (`<piece>_build.py`): `orch` rendered with the "Muse Sounds" profile; the electric guitar (`gtr`
   clean for the amp model, `gtrd` with MuseScore's distortion) and the bass with "MuseScore Basic", because Muse
   Sounds has no electric guitar or bass. A lead melody can be split into its own `mel` stem, so the mix can set its level.
3. **Mix** (`<piece>_mix.py`): the guitar goes through `amp` twice and is double-tracked; the bass gets a little
   saturation. The amp model ignores the score's dynamics, so the mix rides the guitar down where the music is
   quiet or a melody has to come through. Two versions are written: amp model and MuseScore distortion.
4. **Balance checks:** loudness per section (`lufs_arr`). The melody's share of the mix at 0.5–4 kHz should be
   about −2 to −3 dB when it is nearly alone and −4.5 to −5 dB under the full band. Keep the range between the
   quietest verse and the loudest climax to about 10 dB, by lifting the quiet sections, so the piece works on a phone.
5. **Master:** −15 LUFS for full pieces (−14 for the short sketches), peaks about −1.5 to −2 dBFS.
6. **Page:** built from the Doom choir page. It shows a loudness outline with section marks, a list of sections,
   and a guitar switch that keeps your place. It fetches each MP3 into a blob URL, because a plain local server
   cannot seek, and Samsung Internet only plays audio without a tap through Web Audio.

## Backup

The scripts (not the audio) are backed up on branch `scoring-sources` of DrAndiB/DrAndiB.github.io, in
`_dev/rockorch-sources/`. Copy changed files there and commit to update it.
