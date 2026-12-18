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

Round 2 (done 18 December, in the artifact): events 3 to 8 re-staged, because three of them looked alike. No event changed length. What moved, in seconds from the start of the film:

| Event | Before | Now |
|---|---|---|
| 3 Jupiter (64 to 96) | ten small impacts on the core, each a spot of light | the same ten, now each with a flash and a plume; four moons begin to glow in Jupiter's disk from 79 |
| 4 Rocky planets (96 to 128) | thirteen small impacts on Mercury, large one at 117.3 | a swarm gathers into a growing Mercury until about 112; three small impacts (104.6, 108.0, 111.4, each within 0.4 s); the large one still at 117.3, followed by a spreading ring of debris until about 128 |
| 5 Moon (128 to 172) | six small impacts before Theia; cut at 141.2 | no small impacts; the camera rides behind Theia from 128 to the cut at 141.6; Theia still strikes at 144.3 |
| 6 Uranus (172 to 200) | impact at 183.2, cuts at 181.2 and 187.7 | impact at 178.2 and smaller; no cuts; Uranus tips slowly in side view from 178.7 to about 191.6, settled by 197; pull back from 193.8 |
| 7 Migration (200 to 236) | giants drift apart | they start packed close, Neptune inside Uranus; Neptune overtakes Uranus around 209 to 215; cuts unchanged at 216.6 and 227.4; small flashes on Neptune in the close-up |
| 8 Bombardment (236 to 268) | seventeen small impacts through the event | seven small ones until 246.6; cut at 247.5 to a close view of the surface; one large impact at 250.1; its crater glows, is dark by 259.7, and fills with water from 258.4 to 266.4 |

Exact values come from `__tby.cues()`.

Round 3 (after that): real continents in events 15 and 16, a more dramatic swallowing of Mercury and Venus in event 20, and in event 21 the shell washing over the planets.

When a round is done, the new times come from `__tby.cues()` in the browser console; `CUES.md` on this branch is from before the score and is out of date.
