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

# 4. render the recording from the MIDI file
python tools/render_audio.py out.midi waterspout.mp3 C:/path/to/FluidR3_GM.sf2
```

Step 3 writes into `demos/overscored/` (set the environment variable `OVERSCORED_OUT` to write somewhere else).
Without a piece name it rebuilds all five.

### What you need

- [LilyPond](https://lilypond.org/) 2.24 or newer, or `pip install lilypond`
- Python 3 with `mido` and `pypdf` (step 3), and `numpy` (step 4)
- `pdftocairo` from Poppler (step 3)
- FluidSynth, ffmpeg and the FluidR3 GM soundfont (step 4)

### How each recording was made

All five use the FluidR3 GM soundfont with the reverb settings in `render_audio.py`.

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
by Claude, Anthropic’s AI model, at Andreas Braun’s prompting, engraved with LilyPond and rendered with FluidSynth.
