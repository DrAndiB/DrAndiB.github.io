"""Turns a copy of a listed explainer into its test page by replacing exact pieces of text. Stops when a piece is not found."""
import pathlib, re

DEMOS = pathlib.Path(__file__).resolve().parents[2] / 'demos'


class Page:
    def __init__(s, folder, script, shared):
        s.src, s.dst, s.script, s.shared = DEMOS / folder, DEMOS / (folder + '-blender'), script, shared; s.q = (s.src / script).read_text(encoding='utf8')

    def cut(s, a, b, new):
        """Replaces everything from a up to b, which stays."""
        assert s.q.count(a) == 1, (s.q.count(a), a); i = s.q.index(a); j = s.q.index(b, i + len(a)); s.q = s.q[:i] + new + s.q[j:]

    def sub(s, a, b, n=1): assert s.q.count(a) == n, (s.q.count(a), a); s.q = s.q.replace(a, b)

    def write(s, title, credit_old, credit_new, preload):
        s.dst.mkdir(exist_ok=True); (s.dst / s.script).write_text(s.q, encoding='utf8', newline='\n'); h = (s.src / 'index.html').read_text(encoding='utf8')

        def hs(a, b): nonlocal h; assert h.count(a) >= 1, a; h = h.replace(a, b)
        hs("script-src 'self' 'unsafe-inline';", "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval';"); view = re.search(r'<meta name="viewport"[^>]*>', h)[0]
        hs(view, view + '\n<meta name="robots" content="noindex">'); hs(f'<title>{title}: Andreas Braun</title>', f'<title>{title} (test page): Andreas Braun</title>'); hs(credit_old, credit_new)
        h = re.sub(r'(href|src)="fonts/', rf'\1="../{s.shared}/fonts/', h); h = h.replace('"./vendor/', f'"../{s.shared}/vendor/').replace('"vendor/', f'"../{s.shared}/vendor/')
        font = re.search(r'<link rel="stylesheet" href="[^"]*fonts\.css">', h)[0]; hs(font, font + ''.join(f'\n<link rel="preload" href="../explainer-kit/{f}" as="fetch" crossorigin>' for f in preload)); h = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', h, flags=re.S)
        (s.dst / 'index.html').write_text(h, encoding='utf8', newline='\n'); c = (s.src / 'copy.json').read_text(encoding='utf8'); assert c.count(credit_old) == 1; (s.dst / 'copy.json').write_text(c.replace(credit_old, credit_new), encoding='utf8', newline='\n'); (s.dst / 'copy-edit.js').write_bytes((s.src / 'copy-edit.js').read_bytes())
        print('wrote', s.dst.name, s.q.count('\n'), 'lines')
