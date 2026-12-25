"""Makes the preview pictures in demos/img/: half Model, half Blueprint, without text and buttons.

  python preview.py chip-factory .48                    writes demos/img/chip-factory.jpg from scroll position .48
  python preview.py quantum-computer .38 --left 225     --left moves the picture to the left, so that the line cuts through the machine
  python preview.py chip-factory .42 .45 --out X/@.jpg  writes trial pictures instead, @ is the position
"""
import argparse, functools, http.server, io, pathlib, threading, time
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]; W, H, S = 960, 540, 3
TOP, BOTTOM = 598, 370                                              # where the dividing line meets the upper and the lower edge


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


Quiet.extensions_map = {**Quiet.extensions_map, '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.webp': 'image/webp'}
class Server(http.server.ThreadingHTTPServer): request_queue_size = 128


ap = argparse.ArgumentParser(); ap.add_argument('page'); ap.add_argument('at', nargs='+'); ap.add_argument('--out'); ap.add_argument('--left', type=int, default=0); o = ap.parse_args()
sv = Server(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=sv.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True, args=['--force_high_performance_gpu', '--use-angle=d3d11']); pg = b.new_context(viewport=dict(width=W + o.left, height=H), device_scale_factor=2, reduced_motion='reduce').new_page()
    for at in o.at:
        half = []
        for look in ('model', 'blueprint'):
            pg.goto(f'http://127.0.0.1:{sv.server_address[1]}/demos/{o.page}/?p={at}&look={look}'); t = time.time()
            while not pg.evaluate('!!window.__ready') and time.time() - t < 60: time.sleep(.05)
            pg.add_style_tag(content='body *{visibility:hidden!important}#gl{visibility:visible!important}'); time.sleep(1.5); half.append(Image.open(io.BytesIO(pg.screenshot(clip=dict(x=o.left, y=0, width=W, height=H)))).convert('RGB'))
        big = (int(W * S), int(H * S)); half = [i.resize(big, Image.LANCZOS) for i in half]
        m = Image.new('L', big, 0); ImageDraw.Draw(m).polygon([(TOP * S, 0), (big[0], 0), big, (BOTTOM * S, big[1])], fill=255); p = Image.composite(half[1], half[0], m)
        ImageDraw.Draw(p).line([(TOP * S, 0), (BOTTOM * S, big[1])], fill='white', width=2 * S); p = p.resize((W, H), Image.LANCZOS)
        out = pathlib.Path(o.out.replace('@', at)) if o.out else ROOT / 'demos' / 'img' / (o.page + '.jpg'); p.save(out, quality=88, optimize=True, progressive=True); print(out.name, out.stat().st_size // 1024, 'KB')
