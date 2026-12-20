# Twelve billion years: brief for the score

> Status, 20 December 2026: after Andreas heard it, the music now rings on and sinks after each big impact (parts I, II, IV and V are new), and the dip in brightness before event 2 is gone. See the top section of `SCORE-NOTES.md`.
>
> Status, 19 December 2026, later: the new cut is scored. The score is now one piece in seven parts, one file each (cold open, five chapters, coda), at changing tempi; `SCORE_OK` is on. The table of files, the wiring and what was checked are in the top section of `SCORE-NOTES.md`; the scores are `m0_signal.py` to `m6_dust.py` in `scores/tby/`, `sheet.py` there engraves them. What follows below still describes the scored film of 18 December.
>
> Status, 19 December 2026: this folder now holds a new cut of the film with a new structure, a cold open and a coda, and with the score switched off. Read the top section of `SCORE-NOTES.md` first; `CUES.md` describes the new cut. Everything below describes the scored film of 18 December (commit `b412829`).
>
> Status, 18 December 2026: the film has its score (five files in `music/`) and has since been through three rounds of picture changes. This brief is the original handoff of 17 December and is kept for reference: its line numbers, timings and the remark that the film is silent are out of date. Current state and open points are in `SCORE-NOTES.md`; current times are in `CUES.md`.

Written on 17 December 2026 as a handoff from the chat in which the film was built to a Claude Code session on Andreas's computer (Windows, MuseScore 4 installed).

## What this is

A film of the solar system from its birth to the white dwarf, in 21 events, 11 minutes. It is a web page drawn live with three.js, a sibling of Ten alien worlds (`demos/alien-worlds/` in `DrAndiB.github.io`): same fonts, same amber accent, same way of showing text, same tour controls.

The picture is finished for now. The score is complete in five files; see "State of the score" below.

It lives on the branch `twelve-billion-years` of `DrAndiB.github.io`, in `demos/twelve-billion-years/`, and as a private artifact on claude.ai (https://claude.ai/artifact/SvMFz8JwsncvNvDWXxroSk). It is not on `main`, so it is not on andreasbraun.lu, and nothing links to it. Keep the work on this branch until Andreas says it can go live.

## State of the score

Decided by Andreas on 17 December 2026: full orchestra with wordless choir; texts frozen (later wording changes should keep the sentence lengths); five files; the score alone carries the impacts, no sound effects; going public is decided after he has heard the finished score in the film. The music is master: the film was retimed to it, from 10:34 to 11:00.

Every bar lasts 4 seconds in all five files, whatever the metre.

| File | Events | Film time | Bars | State |
|---|---|---|---|---|
| `music/1-sun.mp3` | 1 to 3 | 0:00 to 1:36 | 24 | in the film; Andreas approved the direction |
| `music/2-worlds.mp3` | 4 to 8 | 1:36 to 4:28 | 43 | second version, 18 December, waiting for Andreas's ear |
| `music/3-diverging.mp3` | 9 to 13 | 4:28 to 6:36 | 32 | second version, 18 December, waiting for Andreas's ear |
| `music/4-rings.mp3` | 14 to 16 | 6:36 to 8:16 | 25 | second version, 18 December, waiting for Andreas's ear |
| `music/5-future.mp3` | 17 to 21 | 8:16 to 11:00 | 41 | second version, 18 December, waiting for Andreas's ear |

Second version, 18 December 2026: after the picture rework and Andreas's review, files 2 to 5 were rescored in the places that had moved or that he had criticised; everything else in them is note for note the first version. What changed is listed in `SCORE-NOTES.md` under "18 December, rescored". The first versions are kept on Andreas's computer as `scores/tby/out/t2_worlds.v1.py` (and `.v1.mp3`) and likewise for files 3 to 5.

The files are listed in `const SCORES` in `solar.js` (`from` is the index of a file's first event, `to` the index after its last). An event without a score would play silent, on the same clock.

The scores are Python in `scores/tby/` on Andreas's computer (untracked): `t1_sun.py`, `t2_worlds.py`, `t3_diverge.py`, `t4_rings.py` and `t5_future.py`, each with its plan bar by bar at the top; `tbykit.py` is the shared part; `python make.py t1_sun` renders, checks every note, masters (file 3 at -21 LUFS because it is the quiet one, the others between -20 and -18) and prints the levels; the MP3 in `out/` is then copied to `music/`; `cuesheet.py` writes `CUES.md` from `cues.json`.

The Sun's theme, which holds the five files together: A D E | F# E D B | C B A G | A. Heard complete in D major when the Sun lights up, in minor and broken after Theia, with a raised fourth over the Moon, and at half speed as the chorale of the first oceans. In minor and unfinished on Mars; its first three notes are the small figure of life, which spreads, is cut off by Chicxulub, and loses its notes when Earth dries out; in E for Saturn's ring; in F as a canon between sopranos and tenors for the two galaxies; complete and largest for the red giant; and at the end handed from horn to oboe to cellos under a very high D that stays behind alone.

## Files

| File | What it holds |
|---|---|
| `index.html` | Markup, styles, and every text of the film as JSON in `<script id="texts">` |
| `solar.js` | Timeline, scene, camera, interface |
| `glsl.js` | Shaders |
| `detail.js` | Small noise texture, copied from the alien worlds engine |
| `CUES.md` | Cue sheet to read: every event, sentence, cut and impact with its time |
| `cues.json` | The same list for scripts |
| `SCORING.md` | This brief |

No build step. three.js r160 and the fonts (Syncopate, IBM Plex Mono) currently load from jsDelivr and Google Fonts, so the page needs internet.

## Running it

In PowerShell, from this folder:

```powershell
python -m http.server 8000
```

Then open http://localhost:8000/ and press the play button. It must be served; opening `index.html` from disk does not work, because the scripts are modules.

Keys in the film: Space pauses, left and right arrows step between events, Esc leaves the tour for the explore view with its timeline.

In the browser console:

```js
__tby.cues()        // the cue list, as in cues.json
__tby.seek(138)     // jump to a time in seconds
__tby.state()       // current time, event, playing or not
__tby.dur           // event lengths in seconds
__tby.cum           // event start times in seconds
```

## How time works in the film

Everything on screen is a function of one clock, `playT`, in seconds from the start of event 1. Nothing is simulated step by step, so the film can be jumped to any time and shows the same frame every time. A score that is locked to `playT` stays locked.

The numbers that set the timing, all in `solar.js`:

| What | Where | Note |
|---|---|---|
| Length of each event | `const DUR` (line 22) | Seconds, whole bars of 4. Everything inside an event is placed as a fraction of its length, so changing a length stretches that event and moves all later ones. |
| Where inside an event something falls | `const BEATS` (line 28) | Pins a fraction of the picture to a time of the score, for example the Sun's ignition (.46) to 16 s. Everything around it bends along: camera, keyframes, sentences. |
| When each sentence appears | `const SYNC` (line 530) and `schedule()` (line 821) | Fractions of the event for the events listed in `SYNC`; for the others, each sentence gets a share of the event in proportion to 2 s plus 1 s per 16 characters. |
| Title card and first sentence | `T_TITLE`, `T_CAP` (line 819) | 4.3 s and 4.9 s into every event |
| Camera cuts | `const SHOTS` (line 506) | `p` is the fraction of the event at which a shot begins |
| The large impacts | `T_SUN`, `T_THEIA`, `T_SHED` and the others (line 583) | Fractions of their events, through `timeOf` |
| Small impacts | `const HITS` (line 587) | Seeded, fixed |
| Everything else (ignition, rings, ice, oceans, the Sun's swelling) | keyframe tracks in `const K` (line 431) | Keyed on story position: event index plus fraction |
| The cue list itself | `cues()` (line 1038) | Hand-kept: if a track in `K` is moved, the matching line in `cues()` must be moved too |

In `CUES.md`, a phrase like "complete by 0.97" means 97% of the way through that event, before `BEATS` bends it.

After changing any of these, regenerate `CUES.md` and `cues.json` from `__tby.cues()` so the sheet and the film agree.

### Picture follows music

As in Ten alien worlds. The hard impacts fall on a bar line, softer moments on a beat. No sentence has less time than in the first version; check that again after any change.

## What the score has to fit

The film has four parts, named in the page's own timeline:

| Part | Events | From | To | Length |
|---|---|---|---|---|
| Birth | 1 to 8 | 0:00 | 4:28 | 268 s |
| Diverging worlds | 9 to 15 | 4:28 | 7:40 | 192 s |
| The blink | 16 (Sputnik) | 7:40 | 8:16 | 36 s |
| Future | 17 to 21 | 8:16 | 11:00 | 164 s |

Every event fades in from black (0.9 s) and out to black (0.7 s), so every event boundary is a possible seam. The last event does not fade out; it stays on screen under the end card.

Ten moments carry a flash, a shake or a break-up and are listed under "Strong moments" in `CUES.md`: the supernova (0:02.6), the Sun lighting up (0:44), the Mercury impact (1:56), Theia (2:24), Uranus (3:04), Saturn's moon breaking up (6:51), Chicxulub (7:20), Sputnik lifting off (7:44), Phobos breaking up (8:28) and the Sun shedding its outer layers (10:28). Theia is the loudest picture in the first half; the red giant and the shedding are the climax of the second. The supernova, Sputnik and Phobos are small on screen.

Long quiet stretches, where the picture changes slowly and the text does the work: Mars drying, Venus overheating, life, oxygen, snowball Earth (4:28 to 6:36), Earth drying out and Andromeda (8:40 to 9:36), and the last pull back from the white dwarf (10:38 to the end).

What Andreas said about the picture, which the score inherits: the first version lacked "grandeur" and was not "epic"; he expects the sound to carry a good part of that.

## How the score is wired in

In `solar.js`, the section "the score". It follows Ten alien worlds (Web Audio, decoded in full, because an `<audio>` element started without a tap stays silent in Samsung Internet and Safari), with these differences:

- Each file rings on for up to 4 seconds under the beginning of the next one, which is started in advance, to the sample.
- "Play the tour" turns the music on, since that tap is allowed to start sound. The tour bar has a switch, and the M key does the same.
- Every jump in time goes through `goTo`, which stops the music; it starts again from the new place on the next frame. Set `playT` nowhere else.
- The film's clock follows the sound that is heard, including the delay of the sound card. While a file loads, the film waits, up to 20 seconds. With sound off, the timing is exactly the same.
- `__tby.music()` shows what is playing and what is in memory.

## Moving it into the website repo

- three.js r160 with exactly the add-ons this film imports (EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, OutputPass) is already self-hosted in `demos/alien-worlds/vendor/three/`. Point the import map there (`../alien-worlds/vendor/three/…`) instead of jsDelivr.
- Fonts: Syncopate is in `demos/alien-worlds/fonts/`, IBM Plex Mono in `demos/ai-gigafactory/fonts/`. Replace the Google Fonts link with those two `fonts.css` files, as `demos/alien-worlds/index.html` does.
- The site's README describes every demo; this one needs a paragraph there, and a card on the demos page when it goes public.
- The other demos keep their texts in `copy.json` with `copy-edit.js`. This film keeps them inside `index.html` and has its own small edit mode (the edit button in the tools: edit in place, then "Copy all texts" in the info panel gives JSON to paste back into `<script id="texts">`). Moving it to `copy.json` is optional tidying, not needed for the score.

## What has been tested, and what has not

The first version was tested on a software renderer only: every event in tour and explore mode in landscape (1280×720) and portrait (390×844), a sweep through the whole timeline without errors, the controls, the edit mode, the end card.

On Andreas's PC (RTX 3060 Ti), 17 December 2026: the whole first version in real time at about 60 fps with one short stutter at Saturn; after the retiming, the ten impacts and a sweep through the film; the first score from a real click, with pause, jumps, mute and the end of the file.

With the complete score, the same day: all 11 minutes in real time from a click on Play, about 56 fps, no frame longer than 0.12 s, film and music never more than 0.06 s apart, all four joins and the end in order.

Not tested: a real phone, also with the music and its memory.

Known simplifications are listed in the page's info panel under "What is simplified". Earth's continents are invented, not real maps.

## Please leave alone

The look, the texts and the science wording were settled with Andreas over three rounds of feedback, including a sentence-by-sentence check of text against picture. Change them only if he asks.
