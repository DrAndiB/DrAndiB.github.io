"""Load time, frame rate, sharpness after 14 s and triangles, for each world.  python perf.py nvidia|intel [--phone] [--root DIR] [world...]"""
import sys, time, argparse
sys.dont_write_bytecode = True
from shots import *
IDS = 'ringrise thalassa ochre terminus cinder tholin rimefall aeolus erebus gemina'.split()
ap = argparse.ArgumentParser(); ap.add_argument('gpu'); ap.add_argument('worlds', nargs='*'); ap.add_argument('--phone', action='store_true'); ap.add_argument('--root', default=str(REPO)); a = ap.parse_args(); srv, base = serve(a.root); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--force_high_performance_gpu' if a.gpu == 'nvidia' else '--force_low_power_gpu'])
    pg = b.new_context(**(dict(viewport=dict(width=412, height=892), device_scale_factor=3, is_mobile=True, has_touch=True) if a.phone else dict(viewport=dict(width=1600, height=900)))).new_page(); hook(pg, {base.rstrip('/'): a.root})
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
    for w in a.worlds or IDS:
        pg.goto('about:blank'); t0 = time.time(); pg.goto(f'{base}demos/alien-worlds/#{w}', wait_until='commit')
        while not pg.evaluate("!!document.getElementById('veil') && document.getElementById('veil').classList.contains('clear')"): time.sleep(.05)
        t = time.time()-t0; full = pg.evaluate("document.getElementById('gl').width"); time.sleep(12)
        r = pg.evaluate("() => new Promise(done => { let n = 0, t0; const f = t => { if (t0 === undefined) t0 = t; else n++; if (t-t0 > 3000) done(n/(t-t0)*1000); else requestAnimationFrame(f); }; requestAnimationFrame(f); })"); sharp = pg.evaluate("document.getElementById('gl').width")/full*100
        tri = pg.evaluate("() => new Promise(done => { const R = __aw.renderer; R.info.autoReset = false; requestAnimationFrame(() => { R.info.reset(); requestAnimationFrame(() => done(R.info.render.triangles/1e6)); }); })")
        print(f'{w:9s} load {t:4.1f} s  {r:5.1f} fps  sharpness {sharp:3.0f}%  {tri:5.2f} M triangles', flush=True)
    b.close()
print('errors:', sorted(set(errs)) or 'none'); srv.shutdown()
