import sys
from rx import *
bars = [(4, 4)] * 4
g = Part('egtr')
for b in range(4):
    for q in range(4):
        a = {'tech': 'distortion'} if (b == 2 and q == 0) else ({'dyn': 'f'} if b == 0 and q == 0 else {})
        g.add(b * 4 + q, 1, [40, 47, 52], **a)
bs = Part('ebass')
for i in range(32): bs.add(i * .5, .5, [28], **({'dyn': 'f'} if i == 0 else {}))
k = Part('kit')
for i in range(32):
    t = i * .5; beat = i % 8
    hits = ['hat'] + (['kick'] if beat in (0, 3, 4) else []) + (['snare'] if beat in (2, 6) else [])
    if i == 0: hits = ['crash', 'kick']
    k.add(t, .5, hits)
for p in (g, bs, k):
    for prof, tag in (('Muse Sounds', 'muse'), ('MuseScore Basic', 'basic')):
        sc = Score('probe', bars, [(0, 120)], [p])
        n = render(sc, 'probe', f'{p.kind}-{tag}', profile=prof)
        print(p.kind, tag, 'techniques', n, flush=True)
