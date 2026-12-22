"""The two giant planets in the sky, with cloud bands stirred by Gaseous Giganticus (GPL, a tool run here, nothing of it is shipped). All colours are invented.
   python giants.py strips DIR                 colour strips, pole to pole
   docker run --rm -v DIR:/g tby-tools:latest sh /g/run.sh       (run.sh is written by the first step)
   python giants.py finish DIR ARTDIR          → giant-ringrise.webp, giant-rimefall.webp"""
import sys, os, numpy as np
from PIL import Image, ImageFilter
H, W = 1200, 200; y = np.linspace(-1, 1, H)            # -1 north pole, 1 south pole, equal steps in latitude
def strip(out, name, stops, fine, seed, streak):
    from scipy import ndimage as ni
    rng = np.random.default_rng(seed); p = np.array([s[0] for s in stops]); c = np.array([s[1] for s in stops], 'f4')
    wob = ni.gaussian_filter(rng.normal(size=(H, W)), (30, 60), mode=('nearest', 'wrap')); wob /= wob.std()
    yy = np.clip(y[:, None]+wob*.006, -1, 1); a = np.stack([np.interp(yy, p, c[:, k]) for k in range(3)], -1)
    n = sum(ni.gaussian_filter1d(rng.normal(size=H), s)*s**.5*w for s, w in ((2, .35), (5, .6), (13, .9)))[:, None, None]; a = a*(1+n*fine)
    s = ni.gaussian_filter(rng.normal(size=(H, W)), (2.2, 9), mode=('nearest', 'wrap')); a = a*(1+(s/s.std())[..., None]*streak)
    a = ni.gaussian_filter(a, (1.6, 2.5, 0), mode=('nearest', 'wrap', 'nearest')); Image.fromarray(np.uint8(np.clip(a, 0, 255))).save(f'{out}/{name}.png')
# Ringrise: ochre and umber belts with cream zones, one rust belt, grey-green poles. Rimefall: pale turquoise with deeper blue belts and thin white cloud.
K, O, U, S, P = (238, 222, 192), (212, 168, 112), (150, 112, 82), (164, 104, 72), (112, 122, 124)
RING = [(-1, P), (-.80, (128, 128, 120)), (-.68, (190, 158, 118)), (-.58, U), (-.50, O), (-.42, K), (-.34, (222, 190, 144)), (-.27, (158, 118, 86)), (-.20, O), (-.12, K), (-.02, (246, 234, 210)), (.06, (226, 196, 150)), (.13, S), (.21, (138, 92, 66)), (.26, (206, 158, 106)), (.34, K), (.44, (196, 146, 98)), (.52, U), (.60, (204, 172, 130)), (.72, (150, 134, 116)), (.84, (120, 124, 122)), (1, (100, 112, 120))]
RIME = [(-1, (96, 158, 182)), (-.78, (112, 176, 196)), (-.62, (140, 198, 210)), (-.50, (106, 172, 200)), (-.36, (150, 208, 216)), (-.22, (178, 222, 224)), (-.12, (120, 184, 208)), (.02, (94, 160, 196)), (.12, (146, 206, 216)), (.24, (206, 236, 234)), (.30, (128, 190, 210)), (.46, (88, 150, 190)), (.60, (134, 196, 210)), (.76, (108, 168, 192)), (1, (90, 146, 178))]
RUN = '''cd /tmp
gg() { n=$1; shift; gaseous-giganticus -V -i /g/$n.png -o $n- -E 1024 -t 8 -F 1024 -p 6000000 -I 100 "$@" > /g/$n.log 2>&1; cp $n*eqr.png /g/$n-eqr.png; }
gg ringrise -c 300 -b 15 -B 2.1 -v 760 -z 2.6 -w 7.1 --vortices 34 --vortex-size 0.05 --vortex-size-variance 0.05 &
gg rimefall -c 260 -b 7 -B 1.5 -v 620 -z 2.0 -w 2.2 --vortices 10 --vortex-size 0.05 --vortex-size-variance 0.04 &
wait
'''
mode, d = sys.argv[1:3]
if mode == 'strips': os.makedirs(d, exist_ok=True); strip(d, 'ringrise', RING, .09, 21, .06); strip(d, 'rimefall', RIME, .035, 9, .05); open(d+'/run.sh', 'w', newline='\n').write(RUN)
else:
    for n in ('ringrise', 'rimefall'):
        im = Image.open(f'{d}/{n}-eqr.png').convert('RGB'); a = np.asarray(im, 'f4'); m = np.asarray(im.filter(ImageFilter.MedianFilter(5)), 'f4'); bad = np.abs(a-m).max(-1, keepdims=True) > 16; a = np.where(bad, m, a)   # the tool leaves single dark specks
        k = np.clip((np.abs(np.linspace(-1, 1, len(a)))-.93)/.07, 0, 1)[:, None, None]; a = a*(1-k)+a.mean(1, keepdims=True)*k                                                                                        # calm poles
        f = f'{sys.argv[3]}/giant-{n}.webp'; Image.fromarray(np.uint8(np.clip(a, 0, 255))).save(f, quality=88, method=6); print(n, a.shape, os.path.getsize(f)//1024, 'KB')
