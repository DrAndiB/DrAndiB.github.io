"""Pictures and speed of the quantum computer page, in the installed Chrome.

  python shots.py shots --out <folder> [--page quantum-computer-blender] [--look model,blueprint,auto] [--only fridge,wiring] [--view desktop|phone] [--at .43]
  python shots.py perf  [--page ...] [--view ...] [--gpu nvidia|intel]

Pictures are taken with reduced motion, so two runs show the same moment. perf runs with vsync off and prints
the median and the slowest twentieth of the frame times, the drawing calls and the triangles per frame.
"""
import argparse, functools, http.server, json, pathlib, threading, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
AT = dict(hero=0, lab=.12, open=.225, fridge=.30, wiring=.445, lights=.54, stage=.585, package=.605, lift=.63, chip=.68, qubit=.78, junction=.87, state=.955, gates=1.045, errors=1.16, scale=1.32, end=1.42)
VIEW = dict(desktop=dict(viewport=dict(width=1440, height=900), device_scale_factor=1), phone=dict(viewport=dict(width=412, height=892), device_scale_factor=2.625, is_mobile=True, has_touch=True))
COUNT = """(()=>{const G=window.__n={c:0,t:0},P=WebGL2RenderingContext.prototype;const w=(n,f)=>{const o=P[n];P[n]=function(...a){f(a);return o.apply(this,a)}};
 const k=(m,n,i)=>{G.c++;if(m===4)G.t+=n/3*i};w('drawElements',a=>k(a[0],a[1],1));w('drawArrays',a=>k(a[0],a[2],1));w('drawElementsInstanced',a=>k(a[0],a[1],a[4]));w('drawArraysInstanced',a=>k(a[0],a[2],a[3]))})()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


Quiet.extensions_map = {**Quiet.extensions_map, '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp'}
class Server(http.server.ThreadingHTTPServer): request_queue_size = 128


ap = argparse.ArgumentParser(); ap.add_argument('what'); ap.add_argument('--out'); ap.add_argument('--page', default='quantum-computer-blender'); ap.add_argument('--look', default='model,blueprint'); ap.add_argument('--only'); ap.add_argument('--view', default='desktop'); ap.add_argument('--gpu', default='nvidia'); ap.add_argument('--scale', type=float); ap.add_argument('--at'); ap.add_argument('--extra', default='')
o = ap.parse_args(); sv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=sv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{sv.server_address[1]}/demos/{o.page}/'
names = o.only.split(',') if o.only else list(AT)
if o.at: names = []; [AT.__setitem__(f'at{p}', float(p)) or names.append(f'at{p}') for p in o.at.split(',')]
flags = ['--force_high_performance_gpu' if o.gpu == 'nvidia' else '--force_low_power_gpu', '--use-angle=d3d11'] + (['--disable-gpu-vsync', '--disable-frame-rate-limit'] if o.what == 'perf' else [])


def ready(pg):
    t = time.time()
    while not pg.evaluate('!!window.__ready'):
        if time.time() - t > 60: raise SystemExit('page did not start: ' + str(errs))
        time.sleep(.05)


with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True, args=flags); v = dict(VIEW[o.view]); errs = []
    if o.scale: v['device_scale_factor'] = o.scale
    c = b.new_context(**v, reduced_motion='reduce' if o.what == 'shots' else 'no-preference'); pg = c.new_page()
    pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    if o.what == 'perf': pg.add_init_script(COUNT)
    for look in o.look.split(','):
        for n in names:
            pg.goto(f'{base}?p={AT[n]}&look={look}{o.extra}'); ready(pg); time.sleep(1.2)
            if o.what == 'shots': pathlib.Path(o.out).mkdir(parents=True, exist_ok=True); pg.screenshot(path=f'{o.out}/{look}-{n}.png')
            else:
                r = pg.evaluate("""async()=>{const t=[];let l=0;window.__n.c=window.__n.t=0;await new Promise(r=>{const f=x=>{if(l)t.push(x-l);l=x;t.length<240?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
                  const k=t.length+1;t.sort((a,b)=>a-b);return [t[120],t[228],window.__n.c/k,window.__n.t/k]}"""); print(f'{look:10}{n:10} median {r[0]:6.2f} ms  slow {r[1]:6.2f} ms  {r[2]:5.0f} calls  {r[3]:8.0f} triangles', flush=True)
    if o.what == 'perf': print(pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()"))
    print('messages:', sorted(set(errs)) or 'none')
