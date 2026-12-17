---
name: orchestral-scoring
description: Compose original music as a written score and render it to audio with MuseScore 4 and Muse Sounds on this PC. Covers orchestra, choir, rock band with orchestra, film or game cues, and soundtracks for the website's demos. Includes the note-by-note render check, mixing, mastering and a listening page. Use whenever the user asks to compose, score, arrange, orchestrate or render music, make a soundtrack or demo piece, or continue the rock+orchestra, Alien Worlds or Overscored music.
---

# Orchestral scoring with MuseScore 4

Claude writes the score as code, MuseScore renders it, Python mixes and masters it. Claude can't listen, so every
result is checked by measurement, and the final message says plainly what could not be judged by ear (timbre,
feel, whether a line "sings").

## The owner's preferences (keep these)

- **Original music only.** A style or genre is fine ("like Metallica's S&M" means rock + orchestra in general).
  Never recreate an existing piece, riff or melody, even renamed.
- **Real samples over synthesis.** MuseScore's sounds (Muse Sounds, or MuseScore Basic where Muse Sounds has
  nothing) were preferred over instruments Claude synthesized (organ, synth, mandolin were tried and rejected).
- **No synthesized solo singing.** A DiffSinger voice (CHiAKi in OpenUtau) was tried on two pieces and judged
  "a bit weird". Use the Muse Sounds choir (vowels only) for long notes and harmony, and give melodies to
  instruments. Mention a real singer only if the user asks about lyrics.
- The owner often follows over Remote Control and listens on a Samsung Galaxy Tab in Samsung Internet. Closing
  messages must state any question with its choices in plain text.
- Publish listening pages as **private artifacts** (claude-artifacts `publish_files`). Put nothing on the website
  (repo DrAndiB/DrAndiB.github.io, https://andreasbraun.lu) without an explicit go-ahead. The website's `scores/`
  folder stays uncommitted.

## Three existing toolchains: reuse, don't start over

| Route | Where | Best for |
| --- | --- | --- |
| **rx.py**: Python events → MusicXML | `C:\Users\andib\dev\rockorch\` (README.md explains every script) | **Default for new work.** Band + orchestra, full pieces, melody stems, note check, amp-simulated guitar, listening page |
| **orch.py**: text notation → MusicXML via music21 | `C:\Users\andib\dev\DrAndiB.github.io\scores\` (untracked): `render.py`, `master.py`, `batch.py`, `levels.py`, `review.py`, one module per world | Pure orchestra cues of fixed length; the ten Alien Worlds scores in `demos/alien-worlds/music/`, mastered to −18 LUFS |
| **LilyPond → MuseScore** | branch `overscored-sources`, folder `_dev/overscored-sources/` (its README explains it) | When an engraved PDF score is part of the result (the Overscored demo) |

Read the README of the chosen route before writing anything. For a new rock + orchestra piece, copy the pattern
of `ballad.py`, `ballad_build.py`, `ballad_inst_mix.py` and `ballad_inst_page.py`.

## Workflow (rx.py route)

1. **Plan the form first.** Write it in the score's docstring: key, tempo, bars per section and what happens
   in each. Build up and pull back; contrast quiet and loud sections.
2. **Write the score** with `rx.Part.add(start, dur, pitches, **attrs)`, section by section. Each part holds one
   line at a time: `validate()` must find no overlapping events. Put tempo changes in the tempo map.
3. **Render stems** in the background, since each takes minutes. Use `orch` with the "Muse Sounds" profile, and
   electric guitar and bass with "MuseScore Basic" (Muse Sounds has neither, nor organ, synth or mandolin). Put a
   lead melody in its own `mel` stem.
4. **Check every note:** the `*_build.py` check compares MuseScore's MIDI export with the score. Pass means
   "notes missing from the render: 0".
5. **Mix:**
   - The amp model (`mix.amp`) ignores dynamics, so ride the guitar's level by hand.
   - Set the melody's share of the mix at 0.5–4 kHz: about −2 to −3 dB when it is nearly alone, −4.5 to −5 dB
     under the full band.
   - Lift quiet sections so the quietest verse and the loudest climax are about 10 dB apart.
   - Write both guitar versions: amp model and MuseScore distortion.
6. **Master** with `mix.master`: −15 LUFS for full pieces, −14 for short sketches, limiter ceiling −2 dB (MP3s
   overshoot otherwise). Report peak and loudness per section.
7. **Page:** build it from the Doom choir or Ballad page generator. Fetch MP3s into blob URLs so seeking works on
   any server. Test it in the built-in browser: section jumps, switches keep the position, no console errors,
   no sideways scroll at 375 px. Then publish privately and give the link.

## Pitfalls already paid for

- MuseScore's MusicXML import picks a baroque flute and a contralto (no Muse Sounds) and gives fermatas extra
  time. `rx.fix_mscz` repairs both and turns staff texts (*pizz.*, *arco*, *con sord.*, *distortion*, *clean*)
  into playing techniques. Keep using `rx.render`.
- rx.py cannot write two overlapping notes in one part, so always run `validate()` and split lines into parts.
- A melody that was written for words has many repeated short notes. On instruments, tie the repeats into one note.
- A melody inside the orchestra stem gets buried under a distorted guitar (measured −10 to −16 dB). Render it as a
  stem and set its level.
- Python's `http.server` has no Range requests, so `<audio src>` can't seek there; use blob URLs. On Samsung
  Internet, audio started without a tap is silent; Web Audio works.
- Long MuseScore renders and mixes must run in the background (`run_in_background`) to avoid the 2-minute timeout.

## Backup

The scripts are backed up on branch `scoring-sources` of DrAndiB/DrAndiB.github.io: `_dev/rockorch-sources/`,
`_dev/alien-worlds-sources/`, and this skill in `_dev/skills/`. After changing scripts or this skill, offer to update that branch.
