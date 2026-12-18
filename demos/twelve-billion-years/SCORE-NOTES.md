# Notes for the score

Running notes from the chat that works on the picture, for the session that works on the score. Newest first.

The picture is being reworked after Andreas's review of 18 December. Timings will change, and he has said that rescoring afterwards is fine. So: collect notes here, do not rescore yet.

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
