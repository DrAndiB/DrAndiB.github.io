"""Build a world's score and render it with MuseScore 4 + Muse Sounds.

  python render.py ringrise            -> out/ringrise.musicxml, .mscz, .pdf, -raw.wav
Then master.py does loudness and the web encodes.
"""
import importlib, re, subprocess, sys, zipfile, shutil, os
from pathlib import Path

MS = r'C:\Program Files\MuseScore 4\bin\MuseScore4.exe'
HERE = Path(__file__).parent
OUT = HERE / 'out'
TECH = {'pizz.': 'pizzicato', 'arco': 'natural', 'ord.': 'natural', 'con sord.': 'mute', 'senza sord.': 'open'}


def ms(*args):
    r = subprocess.run([MS, *map(str, args)], capture_output=True, text=True, timeout=1800)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:]); raise SystemExit(f'MuseScore failed: {args}')


def fix_techniques(mscz):
    """MusicXML text like 'pizz.' imports as plain staff text, which playback ignores: turn it into MuseScore's playing-technique marks."""
    tmp = mscz.with_suffix('.tmp')
    with zipfile.ZipFile(mscz) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for it in zi.infolist():
            data = zi.read(it.filename)
            if it.filename.endswith('.mscx'):
                s = data.decode('utf-8'); n = 0
                def rep(m):
                    nonlocal n
                    txt = re.sub(r'<[^>]+>', '', m.group(2)).strip()
                    if txt in TECH:
                        n += 1
                        return f'<PlayTechAnnotation>{m.group(1)}<playTechType>{TECH[txt]}</playTechType>\n<text>{m.group(2)}</text>\n</PlayTechAnnotation>'
                    return m.group(0)
                s = re.sub(r'<StaffText>(\s*<eid>[^<]*</eid>\s*)<text>(.*?)</text>\s*</StaffText>', rep, s, flags=re.S)
                print(f'  playing techniques fixed: {n}')
                data = s.encode('utf-8')
            zo.writestr(it, data)
    shutil.move(tmp, mscz)


def main(name):
    OUT.mkdir(exist_ok=True)
    sys.path.insert(0, str(HERE))
    mod = importlib.import_module(name)
    from orch import build_score, write_xml
    title = mod.__doc__.split('·')[1].split(':')[0].strip() if '·' in mod.__doc__ else name.title()
    s, beats = build_score(title, mod.PARTS, bpm=getattr(mod, 'BPM', 60), ts=getattr(mod, 'TS', '4/4'), tempo_text=getattr(mod, 'TEMPO_TEXT', None))
    xml = OUT / f'{name}.musicxml'; write_xml(s, xml)
    mscz = OUT / f'{name}.mscz'
    ms('-o', mscz, xml)
    fix_techniques(mscz)
    ms('-o', OUT / f'{name}.pdf', mscz)
    ms('-o', OUT / f'{name}-raw.wav', '--sound-profile', 'Muse Sounds', mscz)
    print('rendered', OUT / f'{name}-raw.wav')


if __name__ == '__main__':
    main(sys.argv[1])
