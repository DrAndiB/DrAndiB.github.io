# Notes for the score

Running notes from the chat that works on the picture, for the session that works on the score. Newest first.

The picture is being reworked after Andreas's review of 18 December. Timings will change, and he has said that rescoring afterwards is fine. So: collect notes here, do not rescore yet.

The current film (picture, texts and the score as it stands) is the artifact https://claude.ai/artifact/SvMFz8JwsncvNvDWXxroSk. Its `index.html`, `solar.js` and `glsl.js` are the scored files plus every picture change since. The copy of those three files on this branch is older and silent; take them from the artifact, not from here.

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

Round 2 (next, not started): events 3 to 8 are being re-staged because three of them looked alike. Expect new cuts and new hit times in all six, and probably new lengths.

- 3 Jupiter: more to see on the planet itself.
- 4 Rocky planets: more weight on dust clumping into worlds; the Mercury impact stays near the end, with the stripping of its mantle shown properly.
- 5 Moon: only the one big impact, no small ones; the camera follows Theia in.
- 6 Uranus: less collision, more of the tipping.
- 7 Migration: the giants start packed close, Uranus and Neptune swap places, then spread.
- 8 Bombardment: a close view of one impact on land that cools from lava to a crater lake.

Round 3 (after that): real continents in events 15 and 16, a more dramatic swallowing of Mercury and Venus in event 20, and in event 21 the shell washing over the planets.

When a round is done, the new times come from `__tby.cues()` in the browser console; `CUES.md` on this branch is from before the score and is out of date.
