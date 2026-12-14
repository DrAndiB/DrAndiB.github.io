# Overscored: sources

The LilyPond sources of the five scores in the [Overscored demo](../../demos/overscored/), with the scripts that
generate them and the scripts that turn them into the files the page uses.

| Folder | Piece | Tune |
| --- | --- | --- |
| `waterspout/` | Waterspout | Itsy Bitsy Spider |
| `omnibus/` | Omnibus | The Wheels on the Bus |
| `lunaison/` | Lunaison | Au clair de la lune |
| `ring/` | Der Ring des Entchens, Vorspiel | Alle meine Entchen |
| `nachtmusik/` | Dritte Nachtmusik | Schlaf, Kindlein, schlaf |

Each folder holds three files:

- `<piece>.ly` is the complete LilyPond source. It is what was engraved; nothing else is needed to produce the score.
- `<piece>_gen.py` is the Python script the music was actually written in. It builds every part bar by bar and
  fills the template. This is the file to edit when the music should change.
- `<piece>_template.ly` is the LilyPond frame around the music: paper, title page, staves, tempo marks.

The `.ly` file is generated, so edit the generator or the template and run the generator again. Each generator
reproduces the committed `.ly` byte for byte.

## Rebuilding

Run these from this folder. The commands work in PowerShell.

```powershell
# 1. regenerate the LilyPond source of one piece
python waterspout/waterspout_gen.py

# 2. engrave it: writes out.pdf and out.midi
lilypond -o out waterspout/waterspout.ly

# 3. rebuild what the web page uses: PDF, one SVG per page and the bar data
python tools/build_site_assets.py waterspout

# 4. render and master the recording (see "The recordings" below)
python tools/ly2ms.py waterspout
python tools/check.py waterspout
python tools/master_ms.py waterspout
```

Step 3 writes into `demos/overscored/` (set the environment variable `OVERSCORED_OUT` to write somewhere else).
Without a piece name it rebuilds all five.

### What you need

- [LilyPond](https://lilypond.org/) 2.24 or newer, or `pip install lilypond`
- Python 3 with `mido` and `pypdf` (step 3), and `numpy` (step 4)
- `pdftocairo` from Poppler (step 3)
- [MuseScore 4](https://musescore.org/) with the free Muse Sounds instruments from MuseHub, ffmpeg, and Python
  with `music21`, `mido`, `numpy`, plus `tinysoundfont` and `pretty_midi` for Ring's duck (step 4)

## The recordings

The recordings on the page are rendered with MuseScore 4 and Muse Sounds. MuseScore cannot read LilyPond, so
`ly2ms.py` converts each piece itself:

1. `lyparse.py` reads the subset of LilyPond the generators write: notes, chords, drums, ties, tuplets, tremolos,
   voices, articulations, dynamics, hairpins and staff texts. Anything that only changes the look of the page is skipped.
2. `ly2ms.py` builds a MusicXML score with music21, with the instruments and staves listed in its `PIECES` table, and
   imports it into MuseScore. It then fixes the `.mscz` where the import goes wrong: flutes and altos get the
   instruments that have Muse Sounds (MuseScore would pick a baroque flute and a contralto), drum notes get the right
   keys, staff texts such as *pizz.* and *con sord.* become playing techniques, and fermatas get no extra time.
   Finally it exports a MIDI file and renders `<piece>-raw.wav` with the Muse Sounds profile. It also engraves the
   `.ly` once more to keep LilyPond's own MIDI file as `<piece>-ly.mid`.
3. `check.py` compares the MuseScore MIDI file with the page's bar data and with LilyPond's MIDI file: every bar
   should start within a millisecond of its time in `data/<piece>.json`, and every pitched note should be there.
   Two mismatches are expected: Nachtmusik's arpeggiated harp chord, which MuseScore spreads, and Ring's duck.
4. `master_ms.py` mixes in Ring's duck (made by `duck.py` and timed from LilyPond's MIDI file, as before), trims or
   pads to the length in `data/<piece>.json`, fades the end, compresses gently and brings the piece to -16 LUFS with
   peaks below -1 dBTP. It writes `<piece>.wav` and `<piece>.mp3`; copy the MP3 into `demos/overscored/audio/`.

Everything goes into `ms-out/` in this folder (set `OVERSCORED_WORK` to use another folder, and `MUSESCORE` if
MuseScore4.exe is not in its usual place). Rendering one piece takes a few minutes; `--no-audio` skips the
recording.

The free Muse Sounds packs have no organ, synthesizer or mandolin, so Waterspout's organ and synthesizer and
Nachtmusik's mandolin play MuseScore's basic sounds.

### The first recordings

The first recordings were rendered from LilyPond's MIDI file with FluidSynth and `render_audio.py`:

```powershell
python tools/render_audio.py out.midi waterspout.mp3 C:/path/to/FluidR3_GM.sf2
```

All five used the FluidR3 GM soundfont with the reverb settings in `render_audio.py`.

| Piece | Notes |
| --- | --- |
| Waterspout | `$env:HQ_GAIN = "0.22"` before rendering, because the climax clips at the default level |
| Omnibus | default settings |
| Lunaison | default settings |
| Ring | add `duck` as a fourth argument: the last bar is an oboe quack made by `tools/duck.py` (needs `tinysoundfont` and `pretty_midi`) |
| Nachtmusik | default settings, then cut to 218 seconds with a six-second fade, since the final tempo leaves a long silent tail |

## How the score follows the music

LilyPond PDFs carry a link from every note back to its line in the source. The generators write one bar per line,
each ending in a comment with the bar number, so `build_site_assets.py` can read off where every bar sits on the
page. The bar start times come from the tempo marks in the MIDI file. Both go into `demos/overscored/data/<piece>.json`.
Lunaison is the exception: it has four bars per source line and no bar lines, so its bars are counted differently.

## Credits

The tunes are traditional; “Schlaf, Kindlein, schlaf” is by J. F. Reichardt (1781). The arrangements were written
by Claude, Anthropic’s AI model, at Andreas Braun’s prompting, engraved with LilyPond and rendered first with FluidSynth,
then with MuseScore 4 and Muse Sounds.
