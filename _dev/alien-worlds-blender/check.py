"""Checks of the Alien Worlds demo that a single picture does not cover.   python check.py switch|sliders|missing|phone|tour  OUTDIR [world...]
   switch   every world twice, back and forth: errors, memory held on the graphics card
   sliders  the day moved in small steps, as a hand would, with pictures on the way
   ages     from today to the first age, to the last and back to today, with pictures halfway and at rest
   missing  one file of a world cannot be loaded: message, then the next world, then back again
   phone    the page as a phone shows it, buttons and all
   tour     the cinematic tour at five times its speed, a picture every few seconds"""
import pathlib, sys, time
sys.dont_write_bytecode = True
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
from shots import serve, wait_clear
ALL = ['ringrise', 'thalassa', 'ochre', 'terminus', 'cinder', 'tholin', 'rimefall', 'aeolus', 'erebus', 'gemina']
what, out = sys.argv[1], pathlib.Path(sys.argv[2]); worlds = sys.argv[3:] or ALL; out.mkdir(exist_ok=True); sv, base = serve(); logs, ims = [], []
U = base+'demos/alien-worlds/'
def grab(pg, name): f = out/'_c.png'; pg.screenshot(path=str(f)); ims.append((name, Image.open(f).convert('RGB').copy()))
def sheet(name, w, cols):
    if not ims: return
    h = round(w*ims[0][1].height/ims[0][1].width); s = Image.new('RGB', (w*cols, h*-(-len(ims)//cols))); d = ImageDraw.Draw(s)
    for i, (n, im) in enumerate(ims): x, y = i % cols*w, i//cols*h; s.paste(im.resize((w, h), Image.LANCZOS), (x, y)); d.rectangle((x+4, y+4, x+14+6*len(n), y+20), fill=(0, 0, 0)); d.text((x+8, y+6), n, fill=(255, 220, 90))
    s.save(out/name, quality=88); print(out/name, len(ims)); ims.clear()
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--force_high_performance_gpu', '--autoplay-policy=no-user-gesture-required', '--mute-audio'])
    pg = b.new_context(**(dict(viewport=dict(width=412, height=892), device_scale_factor=2, is_mobile=True, has_touch=True) if what == 'phone' else dict(viewport=dict(width=1600, height=900)))).new_page()
    pg.on('console', lambda m: logs.append(m.text[:600]) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: logs.append('ERR '+str(e)[:600]))
    go = lambda w: (pg.evaluate('i => { __aw.go(i) }', ALL.index(w)), time.sleep(.7), wait_clear(pg))
    if what == 'switch':
        pg.goto(U+'#'+worlds[0], wait_until='commit'); wait_clear(pg); seen = {}
        for k, w in enumerate(worlds+worlds[::-1]+worlds[:1]):
            if k: go(w)
            time.sleep(1.2); m = pg.evaluate("({...__aw.renderer.info.memory, prog: __aw.renderer.info.programs.length, heap: Math.round((performance.memory||{}).usedJSHeapSize/1e6)})"); print(w, m, '' if w not in seen else ('same' if {**m, 'heap': 0} == {**seen[w], 'heap': 0} else 'before: %s' % seen[w]), flush=True); seen.setdefault(w, m)
    if what == 'sliders':
        for w in worlds:
            pg.goto('about:blank'); pg.goto(U+'#'+w, wait_until='commit'); wait_clear(pg); time.sleep(1); inp = pg.evaluate("[document.getElementById('sun')].map(e => [e.id, +e.min, +e.max, +e.value, e.disabled || e.offsetParent === null])")
            for id_, lo, hi, v0, off in inp:
                if off: continue
                for k in range(41):
                    v = lo+(hi-lo)*k/40; pg.evaluate("([i,v]) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event('input')); }", [id_, v]); time.sleep(.06)
                    if k in (6, 14, 26, 34): grab(pg, f'{w} {id_} {k/40:.2f} moving')
                pg.evaluate("([i,v]) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }", [id_, v0]); time.sleep(2.5)
        sheet('sliders.jpg', 480, 4)
    if what == 'ages':
        for w in worlds:
            pg.goto('about:blank'); pg.goto(U+'#'+w, wait_until='commit'); wait_clear(pg); time.sleep(1); now = pg.evaluate("__aw.WORLDS[__aw.WORLDS.findIndex(x => x.id === location.hash.slice(1))].ages.now")
            for a in [k for k in (0, 2, 1, now) if k != now]+[now]:
                pg.evaluate("a => { __aw.age(a) }", a); time.sleep(1.1); grab(pg, f'{w} on the way to {a}'); time.sleep(5); grab(pg, f'{w} age {a}')
        sheet('ages.jpg', 480, 6)
    if what == 'missing':
        bad = {'on': True}; pg.route('**/art/*', lambda r: r.abort() if bad['on'] and 'g-' in r.request.url else r.continue_())
        pg.goto(U+'#'+worlds[0], wait_until='commit'); wait_clear(pg); time.sleep(1); grab(pg, 'file missing'); bad['on'] = False; go(worlds[1]); time.sleep(1); grab(pg, 'next world'); go(worlds[0]); time.sleep(1); grab(pg, 'back again'); sheet('missing.jpg', 640, 3)
    if what == 'phone':
        for w in worlds:
            pg.goto('about:blank'); pg.goto(U+'#'+w, wait_until='commit'); wait_clear(pg); time.sleep(2); grab(pg, w)
            pg.goto('about:blank'); pg.goto(U+'?poi=1#'+w, wait_until='commit'); wait_clear(pg); time.sleep(2); grab(pg, w+' place 1')
        pg.evaluate("document.getElementById('info') && 0"); sheet('phone.jpg', 300, 10)
    if what == 'tour':
        for w in worlds:
            pg.goto('about:blank'); pg.goto(U+'?tour=1#'+w, wait_until='commit'); pg.evaluate("window.__cr = 5"); wait_clear(pg); t0 = time.time(); last = -99
            while time.time()-t0 < 75:
                s = pg.evaluate("({t: __aw.cine.t, est: __aw.cine.est, on: __aw.cine.on, h: location.hash})")
                if s['h'] != '#'+w and time.time()-t0 > 3: break
                if s['t']-last > 17: last = s['t']; grab(pg, f"{w} {s['t']:.0f} s")
                time.sleep(.25)
            print(w, 'ended after', round(time.time()-t0), 's', s, flush=True)
        sheet('tour.jpg', 400, 6)
    b.close()
sv.shutdown(); print('MESSAGES:', *dict.fromkeys(logs), sep='\n')
