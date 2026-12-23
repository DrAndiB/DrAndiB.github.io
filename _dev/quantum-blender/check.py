"""Walks through the page like a visitor and reports what goes wrong.   python check.py [--page quantum-computer-blender] [--gpu nvidia|intel]

Scrolls from top to bottom and back, uses the qubit buttons, flips qubits on the chip, switches the looks,
turns the phone view, and lets the model file fail to load once.
"""
import argparse, functools, http.server, pathlib, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


Quiet.extensions_map = {**Quiet.extensions_map, '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp'}
class Server(http.server.ThreadingHTTPServer): request_queue_size = 128


ap = argparse.ArgumentParser(); ap.add_argument('--page', default='quantum-computer-blender'); ap.add_argument('--gpu', default='nvidia'); o = ap.parse_args()
sv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=sv.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{sv.server_address[1]}/demos/{o.page}/'; bad = []


def say(ok, text): print('ok  ' if ok else 'BAD ', text); bad.append(text) if not ok else None


def ready(pg):
    t = time.time()
    while not pg.evaluate('!!window.__ready') and time.time() - t < 60: time.sleep(.05)
    return time.time() - t


with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True, args=['--force_high_performance_gpu' if o.gpu == 'nvidia' else '--force_low_power_gpu', '--use-angle=d3d11'])
    for name, view in (('desktop', dict(viewport=dict(width=1440, height=900))), ('phone', dict(viewport=dict(width=412, height=892), device_scale_factor=2.625, is_mobile=True, has_touch=True))):
        c = b.new_context(**view); pg = c.new_page(); msg = []; pg.on('console', lambda m: msg.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: msg.append(str(e))); pg.on('response', lambda r: msg.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(url + '?debug'); print(f'--- {name}: started after {ready(pg):.1f} s')
        for way in ('down', 'up'):
            r = pg.evaluate("""async up=>{const H=document.documentElement.scrollHeight-innerHeight,T=24000,t0=performance.now();let l=t0,w=[];await new Promise(r=>{const f=x=>{w.push(x-l);l=x;const k=Math.min(1,(x-t0)/T);scrollTo(0,H*(up?1-k:k));k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
              w=w.slice(5).sort((a,b)=>a-b);return [w.length/T*1000,w[Math.floor(w.length*.99)],w[w.length-1],w.filter(x=>x>50).length]}""", way == 'up')
            print(f'     scrolling {way}: {r[0]:.0f} pictures a second, slowest hundredth {r[1]:.0f} ms, longest {r[2]:.0f} ms, {r[3]} over 50 ms')
        go = lambda p: (pg.evaluate(f'scrollTo(0,{p}/1.44*(document.documentElement.scrollHeight-innerHeight))'), time.sleep(2.5))
        go(.955); pg.click('[data-gate=h]'); time.sleep(.9); v = pg.evaluate('__demo.bloch.v.toArray()'); say(abs(v[1]) < .01, f'H puts the arrow on the equator ({v[1]:.2f})'); pg.click('[data-gate=m]'); time.sleep(.7); v = pg.evaluate('__demo.bloch.v.toArray()'); say(abs(abs(v[1]) - 1) < .01, 'Measure puts it on a pole')
        go(1.16); pg.click('[data-dist="5"]'); time.sleep(.3); x, y = pg.evaluate('__demo.screen(16)')
        if name == 'desktop': pg.mouse.click(x, y)
        else: pg.touchscreen.tap(x, y)
        time.sleep(.15); say(pg.evaluate('__demo.qec.flips.has(16)||__demo.qec.caught>0'), 'a click on a qubit flips it')
        for look, night in (('model', False), ('blueprint', True), ('auto', True)): pg.click(f'[data-look={look}]'); time.sleep(1.6); say(pg.evaluate("document.body.classList.contains('night')") == night, f'look {look}')
        if name == 'phone': pg.set_viewport_size(dict(width=892, height=412)); time.sleep(.6); pg.set_viewport_size(dict(width=412, height=892)); time.sleep(.6)
        say(not msg, f'no messages {sorted(set(msg)) or ""}'); c.close()
    c = b.new_context(); pg = c.new_page(); pg.route('**/kit.glb', lambda r: r.abort()); pg.goto(url); time.sleep(3); say('could not be loaded' in pg.inner_text('#veil').lower(), 'says so when the model does not load')
print('all fine' if not bad else f'{len(bad)} problems')
