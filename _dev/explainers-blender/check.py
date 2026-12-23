"""Walks through a page like a visitor and reports what goes wrong.   python check.py giga|chips [--page FOLDER] [--gpu nvidia|intel]

Scrolls from top to bottom and back, uses every figure's buttons, switches the looks, turns the phone, and lets the
model file fail to load once. The page is served from this folder on a local address.
"""
import argparse, functools, http.server, pathlib, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


Quiet.extensions_map = {**Quiet.extensions_map, '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp'}
class Server(http.server.ThreadingHTTPServer): request_queue_size = 128


ap = argparse.ArgumentParser(); ap.add_argument('which', choices=['giga', 'chips']); ap.add_argument('--page'); ap.add_argument('--gpu', default='nvidia'); o = ap.parse_args()
page = o.page or dict(giga='ai-gigafactory-blender', chips='chip-factory-blender')[o.which]
sv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=sv.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{sv.server_address[1]}/demos/{page}/'; bad = []


def say(ok, text): print('ok  ' if ok else 'BAD ', text); bad.append(text) if not ok else None


def ready(pg):
    t = time.time()
    while not pg.evaluate('!!window.__ready') and time.time() - t < 60: time.sleep(.05)
    return time.time() - t


def giga(pg, go, press):
    go(.36); a = pg.inner_text('#coolStats'); press('[data-cool=air]'); b = pg.inner_text('#coolStats'); say(a != b, 'Air changes the numbers'); time.sleep(1.2); press('[data-cool=liquid]'); say(pg.inner_text('#coolStats') == a, 'Liquid brings them back')
    state = lambda: pg.get_attribute('#trainStatus', 'class')                                  # the text counts on all the time, the class only changes with the state
    go(1.08); before = state(); w, h = pg.evaluate('[innerWidth,innerHeight]'); hit = None
    for fy in (.67, .72, .62, .57, .52, .47, .42, .77):                                                   # look for a rack that is not behind a card
        for fx in (.6, .7, .5, .8, .4):
            if pg.evaluate(f'document.elementFromPoint({w * fx},{h * fy}).id') != 'gl': continue
            press((w * fx, h * fy)); time.sleep(.25)
            if state() != before: hit = (fx, fy); break
        if hit: break
    say(hit is not None, f'a click on a rack makes it fail ({before!r} -> {state()!r}, sign {pg.text_content("#failTag")!r})')
    t = time.time()
    while state() != before and time.time() - t < 30: time.sleep(.2)
    say(state() == before, f'training goes on after {time.time() - t:.0f} s')


def chips(pg, go, press):
    go(.49); press('#fireBtn'); time.sleep(.1); say(pg.evaluate('__demo.fire.on'), 'Fire one droplet starts'); time.sleep(.5)
    t = time.time()
    while pg.evaluate('__demo.fire.on') and time.time() - t < 20: time.sleep(.2)
    say(not pg.evaluate('__demo.fire.on'), 'and ends')
    go(.745); press('#layerReset'); time.sleep(.3); say(pg.evaluate('__demo.layer.s') == 0, 'Reset starts the layer again'); time.sleep(1)          # the page ignores a click right after a step
    press('#layerNext'); time.sleep(.3); say(pg.evaluate('__demo.layer.s') == 1, 'Next step moves the layer on')
    go(.835); press('[data-tx=fin]'); time.sleep(1); say(pg.get_attribute('[data-tx=fin]', 'aria-pressed') == 'true', 'FinFET'); press('[data-tx=gaa]')
    go(1.105); a = pg.inner_text('#supName'); n = pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.parentElement&&b.parentElement.id==='suppliers'||b.className.includes('sup')).length")
    pg.evaluate("__demo.selectSup('zeiss')"); time.sleep(.3); say(pg.inner_text('#supName') != a, f'choosing a supplier ({a} -> {pg.inner_text("#supName")}, {n} on the map)'); press('#supGo'); time.sleep(3); say(pg.evaluate('scrollY') > 0, 'and its button goes to the chapter')


with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True, args=['--force_high_performance_gpu' if o.gpu == 'nvidia' else '--force_low_power_gpu', '--use-angle=d3d11'])
    for name, view in (('desktop', dict(viewport=dict(width=1440, height=900))), ('phone', dict(viewport=dict(width=412, height=892), device_scale_factor=2.625, is_mobile=True, has_touch=True))):
        c = b.new_context(**view); pg = c.new_page(); msg = []; pg.on('console', lambda m: msg.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: msg.append(str(e))); pg.on('response', lambda r: msg.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto(url + '?debug'); print(f'--- {name}: started after {ready(pg):.1f} s')
        for way in ('down', 'up'):
            r = pg.evaluate("""async up=>{const H=document.documentElement.scrollHeight-innerHeight,T=24000,t0=performance.now();let l=t0,w=[];await new Promise(r=>{const f=x=>{w.push(x-l);l=x;const k=Math.min(1,(x-t0)/T);scrollTo(0,H*(up?1-k:k));k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
              w=w.slice(5).sort((a,b)=>a-b);return [w.length/T*1000,w[Math.floor(w.length*.99)],w[w.length-1],w.filter(x=>x>50).length]}""", way == 'up')
            print(f'     scrolling {way}: {r[0]:.0f} pictures a second, slowest hundredth {r[1]:.0f} ms, longest {r[2]:.0f} ms, {r[3]} over 50 ms')
        U = float(pg.evaluate("(async()=>(await (await fetch(document.querySelector('script[type=module][src]').src)).text()).match(/const U=([\\d.]+)/)[1])()"))
        def go(p): pg.evaluate(f'scrollTo(0,{p}/{U}*(document.documentElement.scrollHeight-innerHeight))'); time.sleep(2.5)
        def press(what):
            if isinstance(what, str): (pg.click if name == 'desktop' else pg.tap)(what)
            elif name == 'desktop': pg.mouse.click(*what)
            else: pg.touchscreen.tap(*what)
        dict(giga=giga, chips=chips)[o.which](pg, go, press)
        for look, night in (('model', False), ('blueprint', True), ('auto', None)):
            press(f'[data-look={look}]'); time.sleep(1.6); dark = pg.evaluate("document.body.classList.contains('night')"); say(night is None or dark == night, f'look {look} ({"dark" if dark else "light"})')
        if name == 'phone': pg.set_viewport_size(dict(width=892, height=412)); time.sleep(.6); pg.set_viewport_size(dict(width=412, height=892)); time.sleep(.6)
        say(not msg, f'no messages {sorted(set(msg)) or ""}'); c.close()
    c = b.new_context(); pg = c.new_page(); pg.route('**/*.glb', lambda r: r.abort()); pg.goto(url); time.sleep(3); say('could not be loaded' in pg.inner_text('#veil').lower(), 'says so when the model does not load')
print('all fine' if not bad else f'{len(bad)} problems')
