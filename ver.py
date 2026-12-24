#!/usr/bin/env python3
"""Un solo fichero para ver el Wrapped sin subirlo: python3 ver.py datos.json salida.html [--foto]. Sin analítica y sin enviar nada."""
import base64, json, mimetypes, os, re, sys
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wrapped')
def uri(p):
    m = {'.webp': 'image/webp', '.otf': 'font/otf', '.woff2': 'font/woff2'}.get(os.path.splitext(p)[1]) or mimetypes.guess_type(p)[0]
    return f"data:{m};base64," + base64.b64encode(open(os.path.join(A, p), 'rb').read()).decode()
h = open(os.path.join(A, 'index.html')).read(); d = json.load(open(sys.argv[1]))
s = re.findall(r'<script>.*?</script>', h, re.S)
for x in s:
    if 'viaja en el #fragmento' in x or 'mpToken' in x or 'crypto.subtle' in x: h = h.replace(x, '')
h = re.sub(r'<aside id="ck".*?</aside>', '', h, flags=re.S); h = re.sub(r'<link rel="preload".*?>\n?', '', h)
if '--foto' in sys.argv: h = h.replace('window.WR_FOTO=false', 'window.WR_FOTO=true')
js = lambda f: open(os.path.join(A, f)).read().replace('</script', '<\\/script')
h = h.replace('<script src="letras.js"></script>', '<script>' + js('letras.js') + '</script>')
h = h.replace('</body>', '<script>window.WR_DATOS=' + json.dumps(d, ensure_ascii=False) + '</script>\n<script>' + js('ano.js') + '</script>\n</body>')
h = re.sub(r'assets/(?:img|fonts)/[\w.-]+', lambda m: uri(m[0]), h)
assert 'mixpanel' not in h.lower() and 'klaviyo' not in h.lower()
open(sys.argv[2], 'w').write(h); print(sys.argv[2], len(h) // 1024, 'KB')
