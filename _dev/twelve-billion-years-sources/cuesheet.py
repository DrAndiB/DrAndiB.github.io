"""Write CUES.md from cues.json, in the film's own layout.

  python cuesheet.py                  rewrites demos/twelve-billion-years/CUES.md
  python cuesheet.py --check          only compares

cues.json is JSON.stringify of {total, dur, cum, cues: __tby.cues(), events} taken from the running film.
"""
import json, sys
from pathlib import Path

FILM = Path(__file__).resolve().parents[2] / 'demos' / 'twelve-billion-years'
PARTS = ['Birth', 'Diverging worlds', 'The blink', 'Future']


def mmss(t):
    c = round(t * 100); return f'{c // 6000}:{c // 100 % 60:02d}.{c % 100:02d}'


def num(t):
    return f'{round(t, 2):g}' if t < 1000 else str(round(t, 2))


def sheet(d, last_fades=True):
    ev, cues, cum, dur, total = d['events'], d['cues'], d['cum'], d['dur'], d['total']
    fade = 'and the picture fades to black over the last 0.7 s.' if last_fades else \
        'and the picture fades to black over the last 0.7 s. The last event is the exception: it stays on screen under the end card.'
    o = ['# Cue sheet', '',
         f'Twelve billion years, {mmss(total)} ({num(total)} s), {len(ev)} events. Times are seconds from the first frame of event 1 (the intro screen is not counted).',
         'Generated from the film itself with `__tby.cues()`; `cues.json` holds the same list for scripts. Regenerate both after any change to texts or durations.', '',
         'A phrase like "complete by 0.97" means 97% of the way through that event.', '',
         'Every event runs the same way: picture fades in from black over 0.9 s, the title card stands from 0.45 s to 4.3 s, the first sentence appears at 4.9 s, '
         'the last sentence leaves 1.6 s before the end, ' + fade, '',
         '## Overview', '', '| # | Start | Start (s) | Length | Part | Event | Date |', '|---|---|---|---|---|---|---|']
    for i, e in enumerate(ev):
        o.append(f'| {i + 1} | {mmss(cum[i])} | {num(cum[i])} | {num(dur[i])} s | {PARTS[e["group"]]} | {e["title"]} | {e["date"]} |')
    o += ['', f'End: {mmss(total)}.', '', '## Strong moments', '',
          'These carry a flash, a camera shake or a hard cut and are the ones a score should hit or deliberately leave bare.', '',
          '| Time | (s) | Event | What happens |', '|---|---|---|---|']
    o += [f'| {mmss(c["t"])} | {num(c["t"])} | {c["event"]} {ev[c["event"] - 1]["title"]} | {c["label"]} |' for c in cues if c['kind'] == 'hit']
    o += ['', '## Event by event', '']
    frame = {'title-in': 'title card in', 'title-out': 'title card out', 'text-out': 'last sentence out', 'fade-out': 'fade to black'}
    for i, e in enumerate(ev):
        o += [f'### {i + 1}. {e["title"]} · {mmss(cum[i])} to {mmss(cum[i + 1])} ({num(dur[i])} s)', '', e['date'], '',
              '| Time | (s) | In event | Kind | |', '|---|---|---|---|---|']
        small = []
        for c in cues:
            if c['event'] != i + 1 or c['kind'] in ('event', 'end'): continue
            if c['kind'] == 'small-hit': small.append(c); continue
            k = c['kind']
            if k == 'fade-out' and i == len(ev) - 1 and not last_fades: continue
            o.append(f'| {mmss(c["t"])} | {num(c["t"])} | +{c["t"] - cum[i]:.2f} | {"frame" if k in frame else k} | {frame.get(k, c["label"])} |')
        o.append('')
        if small:
            o += [f'Small impacts ({small[0]["label"].replace("small impact on ", "")}), each a brief flash: ' + ', '.join(num(c['t']) for c in small) + '.', '']
    return '\n'.join(o).rstrip('\n') + '\n'


if __name__ == '__main__':
    d = json.loads((FILM / 'cues.json').read_text(encoding='utf-8'))
    old = (FILM / 'CUES.md').read_bytes().decode('utf-8').replace('\r\n', '\n')
    new = sheet(d, last_fades='--last-holds' not in sys.argv)
    if '--check' in sys.argv:
        import difflib
        df = [l for l in difflib.unified_diff(old.splitlines(), new.splitlines(), lineterm='', n=0)]
        print('identical' if old == new else f'{len(df)} differing lines'); print('\n'.join(df[:40]))
    else:
        (FILM / 'CUES.md').write_text(new, encoding='utf-8', newline='\r\n'); print('written', FILM / 'CUES.md')
