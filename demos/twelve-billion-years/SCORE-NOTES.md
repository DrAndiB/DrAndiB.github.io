# Notes for the score

Running notes from the chat that works on the picture, for the session that works on the score. Newest first.

The picture is being reworked after Andreas's review of 18 December. Timings will change, and he has said that rescoring afterwards is fine. So: collect notes here, do not rescore yet.

## 25 December: Sputnik, the orbit and the moving Earth

From the session that works on the score, for the chat that works on the picture. Andreas asked me directly: "Minor point on twelve billion years, but the sputnik orbit circle and the moving earth look odd". Two changes in `solar.js`, nothing else; no length, no cue and no text changed (`__tby.cues()` still equals `cues.json`).

What was odd, measured in the code:

- Earth goes round the Sun at 4.5 degrees a second in the film (`KEP`, a year of 80 s). During the 26 s of the flight that is 117 degrees. The camera is fixed to the Sun's direction, so the stars swept past, and the ground slid under the satellite at about 6 degrees a second: 93 degrees for one 15-second orbit, where the real Earth turns 24 degrees during one orbit of Sputnik.
- The orbit was spanned by the launch site at lift-off (fixed in space) and a direction tied to the Sun (`dirAround('earth', T, 170, ...)`, moving with `T`). So its plane tilted all the time, and the trail, drawn new each frame on the plane of that moment, did not lie on the path the satellite had flown.

What is there now:

- `orbT` and `HOLD = 15`, next to `tableAt`: during event 16 the orbital angles of all planets are held at their value at its start. Earth still turns on its axis (1.7 degrees a second, 26 degrees an orbit). The angles move on to their old values at the end of the event, in the black before chapter 5, so every later scene is as it was. The cold open uses the same times and has the same picture.
- The orbit is one fixed circle through the place the launch site had at lift-off, with the inclination Sputnik had: `SPUT_INCL = 65` degrees, launched to the north-east (the heading follows from the inclination and the site's latitude). Radius, speed (15 s an orbit) and the climb over 7 s are as before.
- In the frame: it rises up and to the right from the site, goes behind Earth about 3 s after lift-off, comes round at the lower limb about 12 s after, crosses the night side in front of Earth (around 417 s) and goes over the top again.

- Second round the same day, after Andreas saw it ("The path still moves away from the launch point. Maybe the path can fade to mask it?"): the foot of the trail had stayed where the site was at lift-off while the site's light turned on with the ground. In the trail loop, what was laid down in the first 2.5 s of the flight now turns with the ground (fully at the foot, not at all from 2.5 s on), and the trail's brightness goes to nothing over its first second, towards the site. Checked at 402.8 to 407 s: the foot stays just above the site's light until both are gone.

One thing I saw and left alone, for you and Andreas: in the film the planets go round the Sun clockwise seen from the side Earth's north pole is on (`th` grows from +x to +z), while Earth turns the right way, eastward. In the real solar system both run the same way. It is only visible where a wide shot shows orbital motion, and changing it would mirror every wide shot.

## 20 December: Andreas has heard it. Softer after the impacts, and no dip before the Sun

From the session that works on the score, for the chat that works on the picture.

Andreas, after hearing the score in the film: "I find the transitions after the big impacts too abrupt. There is also no need for the video cut before the sun ignites".

### One change to the picture, at his request

- The dip in brightness between event 1 (A cloud collapses) and event 2 (The Sun is born), at 18 s, is gone. The camera already ran on there; now the picture does too. It was the only cut before the Sun lights up.
- `solar.js`: a new set next to `chapStart`, `RUN_ON = new Set([1])`, lists the events that begin without the dip. `fin` and `fout` in the fade code skip the dip for them, and `cues()` no longer lists a join there. Nothing else in the picture was touched, no length changed.
- `CUES.md` and `cues.json`: the one row "0:17.78 join" is out (247 cues instead of 248), and the two sentences at the top of `CUES.md` say so. `cues.json` is again exactly what `__tby.cues()` returns.
- Measured in the film: mean brightness of the frame runs 69, 68, 68 through 18.0 s. At the next join (50 s) it still drops from 74 to 23 and comes back, as before.

### The music after the blows

I read his first sentence as being about the music, because the measurements agree with it: after most blows the score fell 8 to 10 dB within one second, since the blows were written as short accents with nothing ringing on. If he meant the picture after the impacts, that is still open.

Now every blow rings on and sinks into what follows. Level in the finished files, dB, in the seconds after each blow:

| Blow | Film time | Before: at 0, 1, 2, 4 s | Now: at 0, 1, 2, 4 s | What changed |
|---|---|---|---|---|
| Mercury | 98.75 | -16, -28, -27, -30 | -16, -18, -20, -25 | strings in tremolo, low brass, kettledrum and bass drum hold the chord of the blow and sink; the tritone closes into the fifth of the iron core, which begins a step stronger; the tam-tam rings to the end of the part |
| Theia | 124.55 | -14 for 11 s, then a step of 9 dB down into the Moon music | -14, sinking from the fourth second, -20 at 8 s, -26 where the Moon begins at -28 | the two melting bars are marked ff, f, mf, mp instead of one hairpin; the tam-tam rings on under the Moon's first bar; a horn carries its last step down into the Moon's first chord |
| Uranus | 155.71 | -18, -27, -28, -30 | -17, -21, -23, -25 | brass, kettledrum and bass drum hold for a beat after the blow; the tam-tam rings for five beats; the tipping begins mf instead of mp |
| Large impact | 220.08 | -17, -25, -26, -23 | -17, -19, -23, -22 | low brass, bass clarinet and drums hold the blow to the bar line and go on into the next bar; the tam-tam rings for six beats |
| Chicxulub | 378.0 | -14, then -16 for 7 s, then down to -42 within 1.5 s | -14, -14, -16, -19, then about 2 dB a second: -25 at 7 s, -32 at 9 s, -37 from 10.5 s | the level curve only: the blow sinks from the third second, and the ringing of the tam-tam is lifted so that the dark is reached on a slope. The dark itself (386.6 to 390.4) is now 23 dB under the blow instead of 28, quieter than anything else in the part |
| Venus | 519.65 | -16, -25, -28, -22 | -16, -21, -24, -21 | "what is left" begins f and sinks over its two beats instead of beginning p; the level no longer steps down 5 dB where the climb begins |

- Also in part I: at 18 s the music used to step down 7 dB, on the dip that is now gone. It now runs on (2.6 dB).
- No blow moved. Measured again: Sun 32.22, Mercury 98.77, Theia 124.55, Uranus 155.73, the large impact 220.13, Chicxulub 378.03, lift-off 402.01, Venus 519.61, full size 526.00.
- Changed files: `music/1-out-of-dust.mp3`, `2-the-violent-age.mp3`, `4-the-living-planet.mp3`, `5-what-comes-after.mp3`. Same lengths as before. No note of the scores is missing from what MuseScore played.
- Checked in the film from a real click: the four files load and play at their times, no errors. Not checked: by ear, in real time, on a tablet.
- For you: Chicxulub's "five seconds of near silence" are now about three and a half seconds of near silence at the end of a nine-second fall. Andreas asked for softer transitions; if the dark should be emptier again, say so.

## 19 December, rescored: one piece in seven parts, in the film

From the session that works on the score, for the chat that works on the picture.

### Where things are

- The new cut has its score again. `SCORE_OK` is `true`, the music button is back (the rule `#cSnd{display:none}` is gone from `index.html`), "Play the tour" starts the music.
- `music/` holds seven new files; the five old ones are deleted in the working copy. Nothing is committed yet: Andreas decides.
- No picture timing was touched. `DUR`, `BEATS`, `CUES.md` and `cues.json` are as you left them.
- The artifact "Twelve billion years: new cut" has the same `index.html` and `solar.js` as this folder, plus `music/`. I started from your version (same hashes as the artifact's) and changed only the lines listed under "Wiring".
- The full score with a player that follows it: https://claude.ai/artifact/753nJp3SwZ6U21hknaBgsU (private).

### The piece

Andreas asked for a score that also stands by itself. So it is one piece in seven parts, held together by one theme (A D E, F# E D B, C B A G, A) and one note: the high A that Sputnik repeats, which is the note the theme begins on.

| File | Part | Film | Bars | Quarter notes a minute |
|---|---|---|---|---|
| `0-signal.mp3` | Prologue: Signal | cold open, from 0.5 s | 5 | 60, last bar 53.3 |
| `1-out-of-dust.mp3` | I. Out of dust | chapter 1, 0:00 to 1:50 | 30 | 67.04, 67.5, 64 |
| `2-the-violent-age.mp3` | II. The violent age | chapter 2, 1:50 to 3:58 | 35 | 66, 70, 67.5, 60 |
| `3-three-worlds.mp3` | III. Three worlds | chapter 3, 3:58 to 4:42 | 12 | 65.45 |
| `4-the-living-planet.mp3` | IV. The living planet | chapter 4, 4:42 to 7:08 | 41 (the last has 2 beats) | 80, 65.45, 67.3, 63.6, 60 |
| `5-what-comes-after.mp3` | V. What comes after | chapter 5, 7:08 to 9:42 | 41 | 80, 76.4, 64.6, 60, 54.5 |
| `6-dust.mp3` | Epilogue: Dust | coda | 4 | 64 |

A bar no longer lasts 4 seconds. Where an event became shorter, the music for it is played faster by the same ratio, so everything inside the event still falls where it fell; new music was written where that was not possible or not good enough: the opening, the three worlds, Saturn before the break, the dark after Chicxulub, Sputnik, the cold open and the coda. Every file is under 4 MB (the largest is 3.8 MB).

What answers which of your notes:

- Cold open: it has the signal. The launch site's three blinks are three harp notes, from lift-off (4.5 s) the high A sounds once a second eleven times, and when the clock starts to run back (15.5 s) the A falls an octave a beat and lands, at 21 s, on the low D that chapter 1 begins with. The chords are Sputnik's from event 16, so that scene is now a return. You wrote that it was open whether the cold open gets beeps; if Andreas would rather not have them there, the part can be rewritten without them.
- Theia: the three clumps (127.55, 129.25, 131.15) each get a blow of bass drum, kettledrum, low harp and bass clarinet, each softer than the one before. The quiet hold before the cut is the Moon music, as before.
- Uranus: the tongue of gas is a line in bass clarinet and bassoon that climbs and falls back by 162.0, then holds its low note.
- Chapter 3: the theme's first three notes three times, Venus (flute, from 238.9), Earth (horn and clarinet, on the cut at 244.4) and Mars (solo cello, on the cut at 247.2). The greenhouse begins at 271.9 and crests at 278.3.
- Events 11 to 13 run through without a seam, as before, at the higher tempo. The thaw still grows over about 8 seconds.
- Saturn: the moon breaks on the fourth beat of the second bar, 346.24.
- Chicxulub: the blow at 378.0. The dust is low choir and a low drum; from 386.5 to 391 there is only the ringing of the tam-tam and one low C, about 25 dB under the blow. From 391 D major comes back, a clarinet at 392.0. Clarinet and oboe are held over the cut at 398 into Sputnik, as in the second version.
- Sputnik: the blinks at 399, 400 and 401, lift-off at 402.0, then the A once a second, 26 times.
- White dwarf: the very high D enters on your cut at 568.8 while the cellos finish the theme. It ends alone.
- Coda: the lowest D of the piece (the fifth part ended on the highest), the swell of the opening without the blast, the horn's A D E once more, unanswered.

### Wiring, the lines I changed

- `solar.js`, next to `DUR`: `SCORE_OK = true` and its comment.
- `solar.js`, section "the score": `SCORES` now lists seven files. The prologue and the epilogue carry their own `t0` and `t1` in film time (the cold open lies before 0, the coda after `TOTAL`); the five chapters still use `from` and `to`.
- `musClock(dt, T = playT)`: the time it works on is now an argument. Nothing else in it changed.
- `step()`: the cold open and the coda advance through the same clock, `preT += musClock(dt, preT-PRE)` and `postT += musClock(dt, TOTAL+postT)`, so they wait for a loading file and follow the sound like the film does. The join into chapter 1 and the join into the coda are started in advance, to the sample, like the other joins.
- `index.html`: the one rule that hid the music button.

If you change `PRE`, `POST` or an event length, the music has to follow: tell me which, or see the next section.

### If the picture moves again

The lengths the music is written to are in the first lines of each score (`PLAN`, bars and tempo for each passage), in `scores/tby/` on Andreas's computer: `m0_signal.py` to `m6_dust.py`. A changed event length means a changed tempo for that passage and a new render of that one file (about three minutes). The strong moments that sit on a bar line or a beat: Sun 32.22, Mercury 98.75, Theia 124.55, Uranus 155.71, the large impact 220.08, Saturn's moon 346.24, Chicxulub 378.0, lift-off 402.0, Phobos 437.0, Venus swallowed 519.65, full size 526.0, the shedding 546.8, the cut to the white dwarf 568.8. Small impacts are single notes placed to a 32nd.

### Checked, and not

- Every file: no note of the score missing from what MuseScore played. Hits measured in the finished files, all within 0.06 s of the cue sheet.
- A scan for half-step clashes in the new passages found four, now fixed.
- In the film, in the built-in browser from a real click: the prologue plays in the cold open, each file begins at its time, the joins 1 to 2 and 5 to 6 overlap as meant, jumps start the right file, the epilogue rings out under the end card, no errors.
- Not checked: the whole film in real time by ear (the test pane runs at about one frame a second), and a phone or tablet. Timbre and balance are measured, not heard.
- One thing of yours I noticed and left alone: the opening screen still says "about eleven minutes"; the film is now 10:18 with cold open and coda.

## 19 December, new cut: new structure, the film needs one full rescore

From the chat that works on the picture. This section replaces the planning basis of everything below it; the older sections are kept because Andreas's remarks on the score in them still stand.

### Where things are

- This folder now holds the **new cut**. The scored film that was here is commit `b412829` on this branch, and it still plays with its music as the artifact https://claude.ai/artifact/SvMFz8JwsncvNvDWXxroSk. The new cut is the artifact https://claude.ai/artifact/C7jo1TPs7DgZ6zL6pQPTf4.
- The score is **switched off** in the new cut: `SCORE_OK = false` next to `DUR` at the top of `solar.js`, and the sound button is hidden. The five MP3s are still in `music/` and are not played. They no longer fit.
- Andreas asked for this cut after a review of the film as a cinematographer, an editor and a documentary director would see it (19 December). He has seen its first version and asked for the changes that are now in; he has not yet watched this state. The picture chat has only checked it in still frames.
- Still to come on the picture side: new surface and limb shots inside chapters 3 and 4 (events 9 to 16), then chapters 1, 2 and 5. The plan is to keep event lengths and strong moments where they are and change only shots within events. Andreas's plan from the start of this cut: one full rescore once the picture stands. So: plan and sketch now, and check with him before writing against exact times.
- `CUES.md` and `cues.json` were regenerated from the new cut on 19 December and are the authority for every time below.

### The form now

The tour has three parts, 10:18 in all:

1. **Cold open, 21 s.** The Sputnik launch as a preview, before any title: night side of Earth, the launch site blinks (1.5, 2.5, 3.5 s), lift-off at 4.5 s, the satellite's light pulses once a second from then on. One line of text from 7 to 14.5 s: "This is the only moment in this story with anyone in it." From 15.5 s a clock in the corner runs back from 1957 to 4.6 billion years ago; the picture is black from 18.2 s.
2. **The film, 582 s (9:42), 21 events in five chapters.**
3. **Coda, 15 s.** After the white dwarf has faded: a cloud like the one the film opens on, one line of text from 4.5 to 11.5 s, black from 14.4 s, then the end card.

Chapters (film time, add 21 s for time since the tour began):

| Chapter | Events | Film time | Length |
|---|---|---|---|
| 1 Out of dust | 1 to 4 | 0:00 to 1:50 | 110 s |
| 2 The violent age | 5 to 8 | 1:50 to 3:58 | 128 s |
| 3 Three worlds | 9 to 10 | 3:58 to 4:42 | 44 s |
| 4 The living planet | 11 to 16 | 4:42 to 7:08 | 146 s |
| 5 What comes after | 17 to 21 | 7:08 to 9:42 | 154 s |

Only a chapter start has a title card and comes out of black. Inside a chapter the events are joined by cuts with a dip in brightness of about a fifth of a second, and are named by a small line only. In the old film every event faded through black and had its own title, and the score breathed with that. Now there are five large spans and the music can run through the joins.

Events, old and new:

| Event | Scored film: start, length | New cut: start, length | Change |
|---|---|---|---|
| 1 A cloud collapses | 0:00, 28 s | 0:00, 18 s | -10 s |
| 2 The Sun is born | 0:28, 36 s | 0:18, 32 s | -4 s |
| 3 Jupiter forms | 1:04, 32 s | 0:50, 30 s | -2 s |
| 4 The rocky planets | 1:36, 32 s | 1:20, 30 s | -2 s |
| 5 A collision makes the Moon | 2:08, 44 s | 1:50, 40 s | -4 s |
| 6 Uranus tips over | 2:52, 28 s | 2:30, 24 s | -4 s |
| 7 The giants migrate | 3:20, 36 s | 2:54, 32 s | -4 s |
| 8 Bombardment and first oceans | 3:56, 32 s | 3:26, 32 s | +0 s |
| 9 Mars dries out | 4:28, 28 s | 3:58, 24 s | -4 s |
| 10 Venus overheats | 4:56, 28 s | 4:22, 20 s | -8 s |
| 11 Life takes hold | 5:24, 24 s | 4:42, 18 s | -6 s |
| 12 Oxygen | 5:48, 24 s | 5:00, 18 s | -6 s |
| 13 Snowball Earth | 6:12, 24 s | 5:18, 22 s | -2 s |
| 14 Saturn's rings | 6:36, 32 s | 5:40, 26 s | -6 s |
| 15 The Chicxulub impact | 7:08, 32 s | 6:06, 32 s | +0 s |
| 16 Sputnik | 7:40, 36 s | 6:38, 30 s | -6 s |
| 17 A ring for Mars | 8:16, 24 s | 7:08, 18 s | -6 s |
| 18 Earth dries out | 8:40, 28 s | 7:26, 22 s | -6 s |
| 19 Andromeda | 9:08, 28 s | 7:48, 26 s | -2 s |
| 20 Red giant | 9:36, 44 s | 8:14, 44 s | +0 s |
| 21 White dwarf | 10:20, 40 s | 8:58, 44 s | +4 s |

### What no longer holds from the old brief

- **Bars.** The old rule was: a bar is 4 s, every event a whole number of bars, hard impacts on a bar line. The new lengths were set by the picture and are not multiples of 4, and the impacts are not on bar lines. Lengths are cheap to change on the picture side: say which lengths and which impact times you need (a second or two either way per event) and the picture chat sets them, or set `DUR` and the pins in `BEATS` yourself. `DUR0` holds the lengths the first score was written to and only serves to convert the old pins.
- **Texts are not frozen.** They went from 56 sentences to 41, in a draft by the picture chat that Andreas has yet to edit. Each sentence now leaves the screen after 4 to 8 s, so there are long stretches of picture without text. Do not time anything to single sentences yet.
- **Five files for events 1 to 3, 4 to 8, 9 to 13, 14 to 16, 17 to 21.** These groups cut across the new chapters. A split by chapter would fit the form (see the table above), plus the cold open and the coda. This is a suggestion from the picture chat, not a decision by Andreas.

### Wiring that is missing

The cold open and the coda do not run on the film clock. They have clocks of their own (`preT` and `postT` in `step()` in `solar.js`), and `SCORES`, `musClock` and `goTo` know nothing about them. Before music can play there, someone has to wire it: tell the picture chat which files cover the cold open and the coda and it will do it, or do it in `step()`. Pausing works in both already.

One practical request: keep each MP3 under 4 MB if you can. The picture chat can only read files below 4,194,304 bytes out of the artifact, which is why it could not copy `2-worlds.mp3` on 18 December.

### Moments that are new or have moved

Film time in seconds. Exact values, and everything not listed here, are in `CUES.md`.

| Where | What the picture does | Note |
|---|---|---|
| Cold open | Sputnik's launch and pulse, 21 s before the film | Andreas liked the beeps of the Sputnik scene very much. They now appear twice: here as a preview, and in event 16 (lift-off at 402.0, pulse on every whole second after it). Whether the cold open gets the beeps, a hint of them, or nothing is open |
| 5 Moon, 110 to 150 | Theia strikes at 124.55. Earth now behaves as a liquid: it dents, a wave runs round it, the globe rings for about 15 s inside a glowing halo. Three clumps fall back with a flash each at 127.55, 129.25 and 131.15. No text from about 141 to 150 | The aftermath is longer and has more in it than before. The end of the event is meant as a quiet hold |
| 6 Uranus, 150 to 174 | Impact at 155.71. The planet dents and sloshes, a tongue of gas rises and falls back by about 162.7, the bands stay stirred until about 173 | Slower and heavier than before; tipping as before, from 156.2 |
| 9 Mars, 238 to 262 | The chapter opens on three worlds in one frame: Venus under the title, cut to Earth at 244.48, cut to Mars at 247.12. Mars dries from about 250.5 | 4 s longer than in the first version of this cut |
| 10 Venus, 262 to 282 | Opens on a cut from Mars in the same frame | |
| 11 to 13, 282 to 340 | Life, oxygen and Snowball are one unbroken camera move on Earth | One arc of 58 s. Andreas's remark on the old score still applies here: the Snowball passage had an "abrupt transition" |
| 14 Saturn, 340 to 366 | The moon breaks up at 346.24, a quarter of the way in (it used to be at the halfway point); the ring is complete by about 356 | |
| 15 Chicxulub, 366 to 398 | Impact at 378.0. The picture goes dark at 385.4, is black from 386.6 to 390.4 and back by 391.8. No text in the dark; the last sentence comes at 391.75 | The dark is meant as five seconds of near silence |
| 15 into 16 | A cut with a short dip at 398, no black, no title | Andreas's remark on the old score: the transition from 15 to 16 was "not so great" |
| 21 White dwarf, 538 to 582 | Outer layers thrown off at 546.8 as before. Cut at 568.8 to a slow push in on the white dwarf alone, held from 578.5, fade to black over the last 1.6 s | The film used to end on a long pull back. It now ends close and still |
| Coda | 582 to 597: a cloud like the first one | The picture returns to where it began. A return of the opening music would match that; again a suggestion, not a decision |

Unchanged in kind, moved in time: every other strong moment. See the table "Strong moments" in `CUES.md`.

### Also new in the picture, without consequence for timing

A clock in the top left corner counts the years through the whole film (key C turns it off).

## 18 December, rescored (from the scoring session)

After round 3 of the picture, files 2 to 5 were rescored against the times in `CUES.md` and in these notes. File 1 is untouched. No timing changed: every file has its old length, `CUES.md` and `cues.json` are as the picture chat left them. Only the four MP3s in `music/` are new. Andreas has not heard them yet.

| Event | What the picture does now | What the score does now |
|---|---|---|
| 4 Mercury | small impacts at 1:44.7, 1:48.1, 1:51.6 | the three hammer blows moved onto them; the large impact stays at 1:56 |
| 5 Theia | no small impacts, the camera rides behind Theia | the small drum hits are gone; a slow drum that closes up carries the ride; Theia stays at 2:24 |
| 6 Uranus | impact at 2:58.67, tips over until about 3:12 | the blow is at 2:58.67 (measured 2:58.64), five seconds earlier than before; the cold build before it is shorter, the sinking chords after it longer, one for each stage of the tipping |
| 8 Bombardment | small impacts 3:57.7 to 4:06.4, large impact 4:10.08 | the glints follow the seven small impacts; new: a low blow with tam-tam and harp at 4:10.12, out of which the oceans' chorale goes on |
| 13 Snowball | unchanged | Andreas: "abrupt transition". The ice is written louder and lower, so the mix lifts it by 11 dB at most instead of 17; the thaw starts with a low D at 6:26, the theme comes in one horn at 6:28 and passes to the violins at 6:32. Largest step from one half second to the next: 3 dB (before: 12 dB within a second) |
| 15 to 16 | unchanged | Andreas: "not so great". The bar before Sputnik is A major over C sharp instead of F major, so the bass walks D, C sharp, B into Sputnik; clarinet and oboe are held over the join; the level drops 4 dB there instead of 11 |
| 16 Sputnik | blinks at 7:41, 7:42, 7:43, lift-off 7:44 | three soft rising harp notes with celesta on the blinks; from lift-off on every note is the first version, which Andreas liked (beeps measured on the same seconds as before) |
| 20 Red giant | Mercury 9:51.55, Venus 10:01.65, cut to Earth 10:04.2 | a glint with bass drum at 9:51.5; the build goes on into bar 27 and breaks off in one hard blow at 10:01.6 (kept below the theme at 10:08), then the soft low tremolo that used to stand at 10:00; the climb starts at 10:04 with the cut to Earth. The build before it grows 1 to 3 dB more than in the first version |
| 21 White dwarf | planets glow at about 10:33.5, 10:41, 10:48, 10:55 | the four celesta notes of the ending were moved onto these seconds |

Checked by measurement, not by ear: every written note is in the renders; the hits sound within 0.05 s of the picture times above; passages that were not rewritten are within 0.7 dB of the first version (file 2 is 0.5 dB louder throughout). In the film: all five files load and decode, each event plays its file, a jump lands in the right file. Not tested: film and music together in real time (the test browser was in the background, where it draws one frame a second), and a phone.

The current film (picture, texts and the score as it stands) is the artifact https://claude.ai/artifact/SvMFz8JwsncvNvDWXxroSk. Since 18 December this branch holds the same files as the artifact: the scored film plus every picture change since, with one exception. `music/2-worlds.mp3` could not be copied over from the artifact (it is a few kilobytes over the size the copying tool allows) and has to be added from the scoring session's own folder. Text files are stored here with LF line endings; in the artifact `index.html` and `solar.js` have CRLF, otherwise they are identical.

## 18 December, review by Andreas

On the score itself:

- Event 13 (Snowball Earth): "some not so nice scoring effect in there, abrupt transition".
- Events 15 to 16 (Chicxulub into Sputnik): "score transition from 15-16 is not so great".
- Event 16 (Sputnik): "the score went super well there", the beeps in particular.

Everything else in his review was about the picture.

## Picture changes that matter for the score

Round 1 (done, in the artifact). No event changed length.

- The line under each sentence (Likely, Established, Debated) is gone from the picture. The science notes are behind a new info button in the tour bar (key I). Opening it pauses the film through `setPlaying(false)`, so the music stops as it does on pause, and closing it resumes.
- Sputnik now follows the beeps. Measured in `music/4-rings.mp3`: one beep a second from 4.0 s into the event (lift-off) to 31 s, then two more at 34 s and 35 s. In the picture a light at the launch site blinks at 1, 2 and 3 s, ignition is at 4.0 s, and the satellite pulses once a second from lift-off. If the event is rescored, keep the beeps on whole seconds from lift-off, or tell the picture chat the new grid.

Round 2 (done 18 December, in the artifact): events 3 to 8 re-staged, because three of them looked alike. No event changed length. What moved, in seconds from the start of the film:

| Event | Before | Now |
|---|---|---|
| 3 Jupiter (64 to 96) | ten small impacts on the core, each a spot of light | the same ten, now each with a flash and a plume; four moons begin to glow in Jupiter's disk from 79 |
| 4 Rocky planets (96 to 128) | thirteen small impacts on Mercury, large one at 116.0 | a swarm gathers into a growing Mercury until about 112; three small impacts (times in `CUES.md`); the large one still at 116.0, followed by a spreading ring of debris until about 128 |
| 5 Moon (128 to 172) | six small impacts before Theia; cut at 141.2 | no small impacts; the camera rides behind Theia from 128 to the cut at 141.4; Theia still strikes at 144.0 |
| 6 Uranus (172 to 200) | impact at about 183, with two cuts | impact at 178.7 and smaller; no cuts; Uranus tips slowly in side view from 179.3 to about 191.6, settled by 197; pull back from 194.1 |
| 7 Migration (200 to 236) | giants drift apart | they start packed close, Neptune inside Uranus; Neptune overtakes Uranus around 209 to 215; cuts unchanged at 216.0 and 228.0; small flashes on Neptune in the close-up |
| 8 Bombardment (236 to 268) | seventeen small impacts through the event | seven small ones until 246.6; cut at 247.5 to a close view of the surface; one large impact at 250.1; its crater glows, is dark by 259.7, and fills with water from 258.4 to 266.4 |

Exact values are in `CUES.md` and `cues.json`, regenerated on 18 December after round 3.

Round 3 (done 18 December, in the artifact). No event changed length. The picture rework after the review is complete; the film is ready to be rescored where needed.

| Event | Before | Now |
|---|---|---|
| 15 Chicxulub (428 to 460) | invented continents | today's Earth (NASA Blue Marble); the impact lands on Yucatan; times unchanged |
| 16 Sputnik (460 to 496) | launch just past the day-night line | today's Earth; launch from Baikonur, deeper in the night, with the lights of Europe in view; blink at 1, 2, 3 s, lift-off at 4.0 s and the pulse on every second are unchanged |
| 20 Red giant (576 to 620) | wide shot until the cut to Earth at 600; Mercury and Venus fade as the Sun passes them | Mercury swallowed at 591.6 with a flash at the Sun's edge; cut at 593.1 to Venus, glowing in front of the Sun, its outer layers streaming away; Venus swallowed at 601.7 with a flash and a shake; cut to scorched Earth at 604.2; the third sentence now starts at about 604.7 |
| 21 White dwarf (620 to 660) | the shell expands through the system | the same, and each planet glows for a moment as the shell reaches it: Earth and Mars at about 633 to 634, Jupiter 641, Saturn 648, Uranus 655 |

New files in the artifact: `real/earth-4k.jpg`, `real/earth-2k.jpg`, `real/earth-data.jpg`. They are needed for events 15 and 16; without them the film falls back to the invented continents.

The times come from `__tby.cues()` in the browser console. `CUES.md` and `cues.json` on this branch were regenerated from it on 18 December.
