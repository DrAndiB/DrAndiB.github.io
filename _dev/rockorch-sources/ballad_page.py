"""Build the Ballad swell listening page from the Doom choir page."""
import json, subprocess, numpy as np, soundfile as sf
import ballad as B
S = lambda bar, beat=1: B.seconds(B.T(bar, beat))
DST = 'C:/Users/andib/dev/DrAndiB.github.io/scores/rockorch/ballad/index.html'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'ballad-out/ballad-swell-amp.mp3', 'ballad-out/check.wav'], check=True)
y, sr = sf.read('ballad-out/check.wav'); y = y.mean(1); L = len(y) / sr
k = 160; ch = np.array_split(y, k); db = np.array([10 * np.log10(np.mean(c ** 2) + 1e-12) for c in ch]); db -= db.max()
env = [round(float(v), 2) for v in np.clip((db + 40) / 40, .04, 1) * .82]
secs = [0.0] + [round(S(b), 2) for b in (5, 13, 21, 25, 33, 41, 49, 57)]
secs[1] = round(S(4, 4.5), 2)
D = {'env': env, 'len': round(L, 1), 'secs': secs}
fmt = lambda s: f'{int(s // 60)}:{int(s % 60):02d}'
SEC = [['Intro', 'Piano arpeggios in A minor; the cellos play the tune.'],
       ['Verse 1', 'Voice and piano alone. Cellos and violas come in halfway.'],
       ['Chorus', 'The strings join softly, with a horn underneath. Toms lead into the swell.'],
       ['The swell', 'The moment from the sketch: drums, guitars and choir lift the same chords, and the violins play the tune high.'],
       ['Verse 2', 'Back down: voice, piano, bass guitar and a quiet side-stick beat.'],
       ['Chorus 2', 'The whole band, strings, horns and a humming choir under the voice.'],
       ['Bridge', 'Half-time, on new chords from D minor. The choir comes in and a drum roll builds.'],
       ['Last chorus', 'Up a tone to B minor, with everything. The last line comes home to the tonic.'],
       ['Coda', 'Piano and cellos alone, slowing down. The voice sings \u201ccome home\u201d once more.']]
lyr_at = {'Verse 1': S(4, 4.5), 'Chorus': S(13), 'Verse 2': S(24, 4.5), 'Bridge': S(41), 'Last chorus': S(49), 'Coda': S(59, 4)}
lyr = ''.join(f'<p><span class="t">{fmt(lyr_at[h])}</span> <b>{h}</b><br>' + '<br>'.join(ls) + '</p>\n' for h, ls in B.LYRICS)
lyr = lyr.replace("you're", 'you\u2019re').replace("I'm", 'I\u2019m')
s = open('C:/Users/andib/dev/DrAndiB.github.io/scores/rockorch/doom/index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:60]; s = s.replace(a, b)
rep('<title>Doom choir</title>', '<title>Ballad swell</title>')
i = s.index('<meta name="claude:search"'); j = s.index('>', i) + 1
s = s[:i] + '<meta name="claude:search" content="A listening page for an original song of about three and a half minutes for solo voice, piano, rock band, symphony orchestra and choir: a ballad in A minor that grows from piano and voice to full band and orchestra. A large player shows the loudness of the whole song with its nine sections marked; tapping a section jumps there. Switches choose between the sung and instrumental versions and between two guitar sounds; the lyrics are shown with their times. Power ballad, rock with orchestra.">' + s[j:]
rep('--bg:light-dark(#f6f1ec,#170a0c);--card:light-dark(#fff,#24110f);--ink:light-dark(#1c0f10,#f3e9e4);--mute:light-dark(#6d5a58,#bfa9a4);--red:light-dark(#9b1622,#e0414f);--steel:light-dark(#2b5f86,#86b8dd);--line:light-dark(#e4d8d2,#3a2220)',
    '--bg:light-dark(#f3f1ec,#0b1220);--card:light-dark(#fff,#141d30);--ink:light-dark(#141a26,#ece8df);--mute:light-dark(#5d6474,#a9b0bf);--red:light-dark(#8a5a00,#e8b04b);--steel:light-dark(#2b5f86,#86b8dd);--line:light-dark(#ddd8cc,#26324a)')
rep('header{background:#120607;color:#f3e9e4;', 'header{background:#0b1220;color:#ece8df;')
rep('.sub{color:#dcc9c3;', '.sub{color:#c9cfdb;')
rep('background:#e0414f;color:#fff;cursor:pointer', 'background:#e8b04b;color:#141a26;cursor:pointer')
rep('.bars i{flex:1;background:#4a2a2a;border-radius:1px}.bars i.p{background:#e0414f}', '.bars i{flex:1;background:#2a3550;border-radius:1px}.bars i.p{background:#e8b04b}')
rep('.time{grid-column:2;display:flex;justify-content:space-between;font-size:14px;color:#dcc9c3}', '.time{grid-column:2;display:flex;justify-content:space-between;font-size:14px;color:#c9cfdb}')
rep('.seg button[aria-pressed=true]{background:var(--red);color:#fff}', '.seg button[aria-pressed=true]{background:var(--red);color:light-dark(#fff,#141a26)}')
rep('<h1>Doom choir</h1>', '<h1>Ballad swell</h1>')
i = s.index('<p class="sub">'); j = s.index('</p>', i) + 4
s = s[:i] + '<p class="sub">Sketch 3 grown into a full song: a ballad that starts with voice and piano and swells to rock band, symphony orchestra and choir. A minor, rising to B minor for the last chorus, about 3:25. Tap anywhere on the outline to jump; the marks are the sections listed below.</p>' + s[j:]
rep('<button id="inst" aria-pressed="false">Choir only</button>', '<button id="inst" aria-pressed="false">Instrumental</button>')
rep('>Amp simulation</button>', '>Amp model</button>'); rep('>MuseScore distortion</button>', '>MuseScore</button>')
i = s.index('<div class="lyr">'); j = s.index('</div>', i)
s = s[:i] + '<div class="lyr">' + lyr + s[j:]
rep('<h2>The piece, section by section</h2>', '<h2>The song, section by section</h2>')
i = s.index('<footer'); j = s.index('</footer>') + 9
s = s[:i] + f'''<footer class="wrap"><p><b>What grew from the sketch.</b> The sketch's piano arpeggios, its cello tune, its four chords (A minor, F, D minor, E) and its big lift all stay; the lift is now the instrumental swell after the first chorus. New are the verse and chorus tunes and their words, the bridge on D minor, and the last chorus a tone higher.</p>
<p><b>The voice.</b> Vocal: CHiAKi (DiffSinger), a free singing-synthesis voice, rendered in OpenUtau from the score's vocal line with original English words. The words were set so that stressed syllables fall on strong beats and long notes, and no word ending in a vowel runs straight into one starting with a vowel. Use the Voice switch to hear the song without it.</p>
<p><b>How it was made.</b> Written as a score and rendered with MuseScore 4. The piano, orchestra, choir and drums use Muse Sounds; the electric guitar and bass use MuseScore's basic samples, because Muse Sounds has none. The choir hums vowels, not words. In the amp-simulation version the distorted guitar is MuseScore's clean guitar through a modelled amp and cabinet, double-tracked; in the other it is MuseScore's own distorted guitar. The guitar is ridden down under the voice in the mix, and the quiet sections are lifted a little so the song plays well on a phone. Mastered to −15 LUFS.</p></footer>''' + s[j:]
i = s.index('const D='); j = s.index(';', i)
s = s[:i] + 'const D=' + json.dumps(D) + s[j:]
i = s.index('const SEC='); j = s.index("]];", i) + 3
s = s[:i] + 'const SEC=' + json.dumps(SEC) + ';' + s[j:]
rep("const fname=()=>'doom-choir-'+(sung?'sung-':'')+mode+'.mp3'", "const fname=()=>'ballad-swell-'+(sung?'':'inst-')+mode+'.mp3'")
open(DST, 'w', encoding='utf-8').write(s); print(DST, D['len'], [fmt(x) for x in secs])
