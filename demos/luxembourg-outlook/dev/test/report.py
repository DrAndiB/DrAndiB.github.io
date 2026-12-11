"""Makes sample PDF reports in a headless browser through the real button, and checks for errors.
Run from dev/ after npm run build:  python test/report.py [out-dir]"""
import os, sys, json, threading, functools, http.server
from playwright.sync_api import sync_playwright

DIST = os.path.abspath('dist'); OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'test/reports'); os.makedirs(OUT, exist_ok=True)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=DIST))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'
CASES = [
    ('baseline', []),
    ('saturation', [['saturation', {}]]),
    ('crisis-sandbox', [['crisis', {'k': 1.5, 'year': 2030}]]),
    ('combined', [['aiboom', {}], ['housing', {'dir': -1}], ['immigration', {'k': 0.5, 'year': 2027, 'dir': -1}], ['pension', {}]]),
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, scen in CASES:
        pg = b.new_page(viewport={'width': 1440, 'height': 900}, accept_downloads=True); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL); pg.wait_for_timeout(600)
        pg.evaluate(f"() => {{ for (const [id, a] of {json.dumps(scen)}) window.__lux.setScenario(id, true, a); }}")
        with pg.expect_download(timeout=30000) as dl:
            pg.click('#btnReport')
        d = dl.value; path = os.path.join(OUT, name + '.pdf'); d.save_as(path)
        print(name, '|', d.suggested_filename, '|', os.path.getsize(path) // 1024, 'KB | button:', pg.inner_text('#btnReport'), '| errors:', errs[:4])
        pg.close()
    b.close()
srv.shutdown()
