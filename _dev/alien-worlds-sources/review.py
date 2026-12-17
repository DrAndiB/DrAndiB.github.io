"""Build a listening page: out/review/index.html plus audio/*.mp3, one player per world with its tour cues."""
import json, re, shutil, importlib
from pathlib import Path
from batch import ORDER

OUT = Path(__file__).parent / 'out'
DST = OUT / 'review'
(DST / 'audio').mkdir(parents=True, exist_ok=True)
cues = json.loads((OUT / 'cues.json').read_text())

COL = {'ringrise': '#d9b26a', 'thalassa': '#3fa7c9', 'ochre': '#d0763a', 'terminus': '#9aa9d6', 'cinder': '#e0452b',
       'tholin': '#b0702f', 'rimefall': '#a8e0f0', 'aeolus': '#8fc7a0', 'erebus': '#7b5cc4', 'gemina': '#e6c44d'}
worlds = []
for name in ORDER:
    if name not in cues or not (OUT / f'{name}.mp3').exists():
        continue
    shutil.copy(OUT / f'{name}.mp3', DST / 'audio' / f'{name}.mp3')
    mod = importlib.import_module(name)
    doc = mod.__doc__.strip().splitlines()
    title = re.match(r'(\d+) · (\w+): (.*)', doc[0])
    worlds.append({'id': name, 'n': title[1], 'name': title[2], 'what': title[3], 'line': doc[2].strip(),
                   'tempo': mod.TEMPO_TEXT, 'col': COL[name], **cues[name]})

html = (Path(__file__).parent / 'review.html').read_text(encoding='utf-8')
html = html.replace('/*DATA*/[]', json.dumps(worlds, ensure_ascii=False))
(DST / 'index.html').write_text(html, encoding='utf-8')
print(len(worlds), 'worlds ->', DST / 'index.html')
