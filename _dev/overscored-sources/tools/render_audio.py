"""Render a LilyPond MIDI file to MP3 with FluidSynth, a General MIDI soundfont and hall reverb.
usage: python render_audio.py in.midi out.mp3 /path/to/FluidR3_GM.sf2 [duck]
The optional fourth argument replaces the placeholder duck (MIDI program 123, used at the end of the Ring prelude)
with the oboe quack from duck.py. Set HQ_GAIN (default 0.45) lower if the loudest passage clips; 0.22 was used for Waterspout.
Needs: fluidsynth and ffmpeg on the PATH; Python packages mido and numpy (plus tinysoundfont and pretty_midi for the duck)."""
import os, sys, subprocess, tempfile, mido, numpy as np, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
TMP = tempfile.gettempdir()
src, out, sf = sys.argv[1:4]
want_duck = len(sys.argv) > 4
m = mido.MidiFile(src)
duck_ch = {msg.channel for tr in m.tracks for msg in tr if msg.type == 'program_change' and msg.program == 123} if want_duck else set()
quacks, t, on = [], 0.0, {}
for msg in m:
    t += msg.time
    if getattr(msg, 'channel', None) in duck_ch and msg.type in ('note_on', 'note_off'):
        if msg.type == 'note_on' and msg.velocity > 0: on[msg.note] = (t, msg.velocity)
        elif msg.note in on:
            t0, v = on.pop(msg.note); d = t - t0
            quacks.append((t0, 'soft' if v < 60 else ('long' if (d >= 0.95 and v >= 90) else 'short'), d * 0.72))
for tr in m.tracks:                                   # silence the placeholder duck, leave room for the reverb tail
    for msg in tr:
        if getattr(msg, 'channel', None) in duck_ch and msg.type == 'note_on': msg.velocity = 0
m.tracks[0].insert(len(m.tracks[0]) - 1, mido.MetaMessage('text', text='tail', time=int(m.ticks_per_beat * 8)))
m.save(os.path.join(TMP, 'hq.mid'))
subprocess.run(['fluidsynth', '-ni', '-q', '-F', os.path.join(TMP, 'hq.wav'), '-r', '44100', '-g', __import__('os').environ.get('HQ_GAIN', '0.45'),
                '-o', 'synth.polyphony=1024', '-o', 'synth.reverb.active=1', '-o', 'synth.reverb.room-size=0.82',
                '-o', 'synth.reverb.damp=0.25', '-o', 'synth.reverb.width=1.0', '-o', 'synth.reverb.level=0.85',
                '-o', 'synth.chorus.active=0', sf, os.path.join(TMP, 'hq.mid')], check=True)
w = wave.open(os.path.join(TMP, 'hq.wav')); SR = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, 2).astype(np.float64) / 32768; w.close()
if quacks:
    from duck import duck_stem
    need = int((quacks[-1][0] + 3) * SR)
    if len(a) < need: a = np.vstack([a, np.zeros((need - len(a), 2))])
    stem = duck_stem('B', quacks, len(a) / SR, slow=1.45)
    stem = stem / np.abs(stem).max() * np.abs(a).max() * 0.3
    a[:len(stem)] += stem[:len(a), None]
peak = np.abs(a).max()
a = np.tanh(a / peak * 1.25) / np.tanh(1.25) * 0.95      # gentle limiting only
w = wave.open(os.path.join(TMP, 'hq_out.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(TMP, 'hq_out.wav'), '-b:a', '192k', out], check=True)
print(out, "| seconds %.1f | raw peak %.2f | clipped samples %d" % (len(a) / SR, peak, int((np.abs(a) > 0.999).sum())))
if len(sys.argv) > 5:
    bar = float(sys.argv[5]); marks = [float(x) for x in sys.argv[6:]]
    for s, e in zip(marks, marks[1:]):
        seg = a[int((s - 1) * bar * SR):int((e - 1) * bar * SR)]; print("  bars %3d-%3d rms %.3f" % (s, e - 1, np.sqrt((seg ** 2).mean())))
