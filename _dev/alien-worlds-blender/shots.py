"""Pictures of the Alien Worlds demo for checking.
   python shots.py OUT.jpg [--root DIR] [--gpu intel] [--cols 2] [--w 960] [--phone] [--wait 2.2] SHOT...
   SHOT = world[/key=value...]   age=0..2  poi=1..  sun=0..1000  life=0  cam=x,y,z  at=x,y,z  fov=50   (y counts from the ground)  t=seconds
   --pair DIR puts the same picture from another copy of the site to the left of each one."""
import argparse, functools, http.server, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
REPO = pathlib.Path(__file__).resolve().parents[2]
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.json': 'application/json'}
    def log_message(s, *a): pass
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
class S(http.server.ThreadingHTTPServer):
    daemon_threads = True; request_queue_size = 128
    def handle_error(s, *a): pass
def serve(root=REPO): s = S(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s, f'http://127.0.0.1:{s.server_address[1]}/'
HANDLE = "\nwindow.__aw={get cur(){return cur},renderer,THREE,camera,controls,get dyn(){return dyn},get time(){return time}};"
def hook(pg, root_of):      # gives the tests access to the running world, without a trace of it in the published file
    def f(route):
        base = route.request.url.split('/demos/')[0]; route.fulfill(body=(pathlib.Path(root_of[base])/'demos/alien-worlds/worlds.js').read_text(encoding='utf-8')+HANDLE, content_type='text/javascript')
    pg.route('**/demos/alien-worlds/worlds.js*', f)
def wait_clear(pg, limit=120):
    t0 = time.time()
    while not pg.evaluate("document.getElementById('veil') && document.getElementById('veil').classList.contains('clear')"):
        if time.time()-t0 > limit: print('TIMEOUT'); break
        time.sleep(.1)
    return time.time()-t0
def take(pg, base, spec, tmp, wait):
    w, *kv = spec.split('/'); o = dict(x.split('=') for x in kv); q = '&'.join(f'{k}={o[k]}' for k in ('age', 'poi', 'sun', 'life') if k in o)
    pg.goto('about:blank'); pg.goto(f'{base}demos/alien-worlds/?{q}#{w}', wait_until='commit'); wait_clear(pg); pg.evaluate("document.body.classList.add('bare')")
    if 'cam' in o:
        c = [float(v) for v in o['cam'].split(',')]; a = [float(v) for v in o.get('at', '0,1,0').split(',')]
        pg.evaluate("""([c,a,f]) => { const A=__aw,w=A.cur.w,g=w.ground; A.controls.enabled=false; A.controls.autoRotate=false; A.camera.position.set(c[0],g(c[0],c[2])+c[1],c[2]); A.camera.lookAt(a[0],g(a[0],a[2])+a[1],a[2]); if(f){A.camera.fov=f;A.camera.updateProjectionMatrix();} }""", [c, a, float(o.get('fov', 0))])
    time.sleep(float(o.get('t', wait))); pg.screenshot(path=str(tmp)); return Image.open(tmp).convert('RGB').copy()
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('shots', nargs='+'); ap.add_argument('--root', default=str(REPO)); ap.add_argument('--pair'); ap.add_argument('--gpu', default='nvidia'); ap.add_argument('--cols', type=int, default=2); ap.add_argument('--w', type=int, default=960); ap.add_argument('--phone', action='store_true'); ap.add_argument('--wait', type=float, default=2.2); ap.add_argument('--full', action='store_true'); a = ap.parse_args()
    roots = ([a.pair] if a.pair else [])+[a.root]; sv = [serve(r) for r in roots]; root_of = {b.rstrip('/'): r for (_, b), r in zip(sv, roots)}; logs, ims = [], []; out = pathlib.Path(a.out)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--force_high_performance_gpu' if a.gpu == 'nvidia' else '--force_low_power_gpu'])
        pg = b.new_context(**(dict(viewport=dict(width=412, height=892), device_scale_factor=2, is_mobile=True, has_touch=True) if a.phone else dict(viewport=dict(width=1600, height=900)))).new_page(); hook(pg, root_of)
        pg.on('console', lambda m: logs.append(m.text[:1200]) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: logs.append('ERR '+str(e)[:1200]))
        for s in a.shots:
            for r, (_, base) in zip(roots, sv):
                im = take(pg, base, s, out.with_name('_'+out.stem+'.png'), a.wait); ims.append((('old ' if a.pair and r == a.pair else '')+s, im))
                if a.full and r == a.root: im.save(out.with_name(out.stem+'-'+s.replace('/', '_').replace('=', '')[:60]+'.png'))
        b.close()
    for s, _ in sv: s.shutdown()
    w = a.w; h = round(w*ims[0][1].height/ims[0][1].width); rows = -(-len(ims)//a.cols); sh = Image.new('RGB', (w*a.cols, h*rows)); d = ImageDraw.Draw(sh)
    for i, (n, im) in enumerate(ims): x, y = i % a.cols*w, i//a.cols*h; sh.paste(im.resize((w, h), Image.LANCZOS), (x, y)); d.rectangle((x+4, y+4, x+14+6*len(n), y+20), fill=(0, 0, 0)); d.text((x+8, y+6), n, fill=(255, 220, 90))
    sh.save(out, quality=90); print(out, len(ims)); print('\n'.join(dict.fromkeys(logs)))
