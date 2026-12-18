# Twelve billion years: brief for the score

> Status, 18 December 2026: the film has its score (five files in `music/`) and has since been through three rounds of picture changes. This brief is the original handoff of 17 December and is kept for reference: its line numbers, timings and the remark that the film is silent are out of date. Current state and open points are in `SCORE-NOTES.md`; current times are in `CUES.md`.

Written on 17 December 2026 as a handoff from the chat in which the film was built to a Claude Code session on Andreas's computer (Windows, MuseScore 4 installed).

## What this is

A film of the solar system from its birth to the white dwarf, in 21 events, 10 minutes 34 seconds. It is a web page drawn live with three.js, a sibling of Ten alien worlds (`demos/alien-worlds/` in `DrAndiB.github.io`): same fonts, same amber accent, same way of showing text, same tour controls.

It is silent. The picture is finished for now; the job here is the score, and afterwards wiring the score into the page.

It lives on the branch `twelve-billion-years` of `DrAndiB.github.io`, in `demos/twelve-billion-years/`, and as a private artifact on claude.ai (https://claude.ai/artifact/SvMFz8JwsncvNvDWXxroSk). It is not on `main`, so it is not on andreasbraun.lu, and nothing links to it. Keep the work on this branch until Andreas says it can go live.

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
| Length of each event | `const DUR` (line 21) | Seconds. Everything inside an event is placed as a fraction of its length, so changing a length stretches that event and moves all later ones. |
| When each sentence appears | `const SYNC` (line 521) and `schedule()` (line 812) | Fractions of the event for the events listed in `SYNC`; for the others, each sentence gets a share of the event in proportion to 2 s plus 1 s per 16 characters. |
| Title card and first sentence | `T_TITLE`, `T_CAP` (line 810) | 4.3 s and 4.9 s into every event |
| Camera cuts | `const SHOTS` (line 497) | `p` is the fraction of the event at which a shot begins |
| The large impacts | `T_THEIA`, `T_UR`, `T_CHIX`, `T_MERC` (line 574) | Fractions of their events |
| Small impacts | `const HITS` (line 578) | Seeded, fixed |
| Everything else (ignition, rings, ice, oceans, the Sun's swelling) | keyframe tracks in `const K` (line 422) | Keyed on story position: event index plus fraction |
| The cue list itself | `cues()` (line 980) | Hand-kept: if a track in `K` is moved, the matching line in `cues()` must be moved too |

In `CUES.md`, a phrase like "complete by 0.97" means 97% of the way through that event.

After changing any of these, regenerate `CUES.md` and `cues.json` from `__tby.cues()` so the sheet and the film agree.

### Picture follows music, or music follows picture

Both work, and Ten alien worlds did the first: its scores were written to roughly the right lengths, and the tour's steps were then set to the bar times of the finished scores (the `MUSIC` table, `worlds.js` around line 2472; note that every cue time there is a whole number of bars).

The same is open here. The event lengths are not sacred: they were set by eye so that the sentences can be read comfortably and the action has room. An event may be lengthened freely. Shortening one by more than a second or two needs a check that its sentences still have time; the text rows in `CUES.md` show what each sentence gets.

## What the score has to fit

The film has four parts, named in the page's own timeline:

| Part | Events | From | To | Length |
|---|---|---|---|---|
| Birth | 1 to 8 | 0:00 | 4:18 | 258 s |
| Diverging worlds | 9 to 15 | 4:18 | 7:20 | 182 s |
| The blink | 16 (Sputnik) | 7:20 | 7:56 | 36 s |
| Future | 17 to 21 | 7:56 | 10:34 | 158 s |

Every event fades in from black (0.9 s) and out to black (0.7 s), so every event boundary is a possible seam.

Ten moments carry a flash, a shake or a break-up and are listed under "Strong moments" in `CUES.md`: the supernova (0:02.6), the Sun lighting up (0:42.6), the Mercury impact (1:52.0), Theia (2:18.3), Uranus (2:56.4), Saturn's moon breaking up (6:33.8), Chicxulub (7:00.8), Sputnik lifting off (7:24.2), Phobos breaking up (8:07.0) and the Sun shedding its outer layers (9:58.8). Theia is the loudest picture in the first half; the red giant and the shedding are the climax of the second.

Long quiet stretches, where the picture changes slowly and the text does the work: Mars drying, Venus overheating, life, oxygen, snowball Earth (4:18 to 6:20), Earth drying out and Andromeda (8:18 to 9:12), and the last pull back from the white dwarf (10:12 to the end).

What Andreas said about the picture, which the score inherits: the first version lacked "grandeur" and was not "epic"; he expects the sound to carry a good part of that.

## Decisions that are Andreas's, not yet taken

1. Style and forces. Ten alien worlds has an orchestral score per world. Nothing has been said yet about this film.
2. Whether the texts are final. Sentence lengths set the event lengths, so text edits after scoring can open gaps. Ask before writing to exact times.
3. One score or several. See the memory note below; the practical answer is several files with seams at event boundaries, but where the seams fall is a musical choice.
4. Whether the impacts get sound effects of their own (the page could synthesise them, as alien worlds does its ambience) or the score alone carries them.
5. When the film goes public: merging this branch into `main` and adding a card on the demos page. Not before he says so.

## Wiring the score in afterwards

Ten alien worlds is the reference: `worlds.js`, from the comment `/* music:` (around line 2469) to `musUnlock`.

- Scores are `music/<id>.mp3`, fetched and decoded in full with Web Audio, and started with `src.start(t, offset)` at the tour's own time. An `<audio>` element was dropped there because Samsung Internet and Safari only let it start from a tap, and a score that the tour started by itself stayed silent.
- A decoded three-minute score takes about 70 MB of memory. A single ten-minute file would take about 250 MB, too much for a phone. So this film needs its score in several files (for example one per part, or one per event group of two to three minutes), with the next one loaded ahead and old ones dropped, as `musLoad` does.
- This film can also be scrubbed on a timeline and stepped between events. `musSync` shows the pattern: if the audio's position and the clock differ by more than 0.3 s, stop and start again from the clock.
- The page has no sound switch yet. Alien worlds has one in its tools and its tour bar; this page's tools (`#tools`) and tour bar (`#cBar`) are built the same way.
- With sound off, the film must keep exactly the same timing.

## Moving it into the website repo

- three.js r160 with exactly the add-ons this film imports (EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, OutputPass) is already self-hosted in `demos/alien-worlds/vendor/three/`. Point the import map there (`../alien-worlds/vendor/three/…`) instead of jsDelivr.
- Fonts: Syncopate is in `demos/alien-worlds/fonts/`, IBM Plex Mono in `demos/ai-gigafactory/fonts/`. Replace the Google Fonts link with those two `fonts.css` files, as `demos/alien-worlds/index.html` does.
- The site's README describes every demo; this one needs a paragraph there, and a card on the demos page when it goes public.
- The other demos keep their texts in `copy.json` with `copy-edit.js`. This film keeps them inside `index.html` and has its own small edit mode (the edit button in the tools: edit in place, then "Copy all texts" in the info panel gives JSON to paste back into `<script id="texts">`). Moving it to `copy.json` is optional tidying, not needed for the score.

## What has been tested, and what has not

Tested, on a software renderer only: every event in tour and explore mode in landscape (1280×720) and portrait (390×844), a sweep through the whole timeline without errors, the controls, the edit mode, the end card.

Not tested: a real phone or laptop GPU, frame rate, memory with the full-size planet textures, and the page with the real CDN fonts and three.js. If something looks wrong on Andreas's machine, that is new information, not a regression.

Known simplifications are listed in the page's info panel under "What is simplified". Earth's continents are invented, not real maps.

## Please leave alone

The look, the texts and the science wording were settled with Andreas over three rounds of feedback, including a sentence-by-sentence check of text against picture. Change them only if he asks.
