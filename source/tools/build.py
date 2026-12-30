#!/usr/bin/env python3
"""Build one HTML file (dist/) and an installable phone app (app/).   Settings: app.json
   npm install ; python3 -I tools/build.py
   Put your own square picture at data/icon.png to replace the drawn icon."""
import base64, hashlib, io, json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
NM = os.environ.get('NODE_MODULES', os.path.join(ROOT, 'node_modules'))
ENV = {**os.environ, 'NODE_PATH': NM, 'NODE_MODULES': NM}
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
APP = json.loads(rd('app.json'))

out = os.path.join(tempfile.mkdtemp(), 'b.js')
subprocess.run([os.path.join(NM, '.bin', 'esbuild'), './src/main.js', '--bundle', '--format=iife', '--minify', '--charset=utf8',
                f'--outfile={out}', '--log-level=warning'], check=True, env=ENV)
people = json.loads(rd('data/people/people.json'))
people['bin'] = base64.b64encode(open('data/people/people.bin', 'rb').read()).decode()
data = 'window.APP_ID=%s;window.CREDITS=%s;window.PEOPLE=%s;' % (json.dumps(APP['id']), json.dumps(rd('LICENSES.txt')), json.dumps(people, separators=(',', ':')))
html = rd('src/index.html').replace('<!--TITLE-->', APP['name'])
for key, val in {'/*CSS*/': rd('src/style.css'), '/*DATA*/': data.replace('</', '<\\/'), '/*APP*/': rd(out).replace('</script', '<\\/script')}.items():
    assert html.count(key) == 1, key
    html = html.replace(key, val)
os.makedirs('dist', exist_ok=True); os.makedirs('app', exist_ok=True)
wr(f'dist/{APP["file"]}.html', html)

def drawn():
    im = Image.new('RGB', (512, 512), APP['theme']); d = ImageDraw.Draw(im)
    d.ellipse((330, 90, 420, 180), fill='#ffd257'); d.polygon([(110, 220), (256, 130), (402, 220)], fill='#fbf8f2')
    for x in (130, 205, 280, 355): d.rectangle((x, 235, x + 30, 380), fill='#fbf8f2')
    d.rectangle((100, 385, 412, 415), fill='#fbf8f2'); return im
raw = Image.open('data/icon.png').convert('RGB').resize((512, 512)) if os.path.exists('data/icon.png') else drawn()
def icon(size, scale=1):
    im = raw
    if scale < 1:
        bg = Image.new('RGB', (512, 512), APP['theme']); s = int(512 * scale)
        bg.paste(raw.resize((s, s)), ((512 - s) // 2,) * 2); im = bg
    return im.resize((size, size), Image.LANCZOS)
for name, im in {'icon-192.png': icon(192), 'icon-512.png': icon(512), 'icon-mask-512.png': icon(512, .8), 'apple-touch-icon.png': icon(180)}.items():
    im.save('app/' + name, optimize=True)

head = f'''<meta name="theme-color" content="{APP['theme']}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{APP['short']}">
'''
reg = '''<script>
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/i.test(location.hostname)) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
</script>
'''
page = html.replace('</title>\n', '</title>\n' + head, 1); i = page.rfind('</body>'); page = page[:i] + reg + page[i:]
wr('app/index.html', page)
json.dump({'name': APP['name'], 'short_name': APP['short'], 'lang': APP['lang'], 'start_url': './', 'scope': './', 'display': 'standalone',
           'background_color': '#ffffff', 'theme_color': APP['theme'],
           'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                     {'src': 'icon-mask-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
          open('app/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
stamp = APP['id'] + '-' + hashlib.md5(page.encode()).hexdigest()[:8]
core = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
wr('app/sw.js', f'''// offline cache: answer from the cache first, refresh it from the network behind
const C = {json.dumps(stamp)};
const CORE = {json.dumps(core)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, {{cache: 'reload'}})))).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith({json.dumps(APP['id'] + '-')}) && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, {{ignoreSearch: true}}).then(hit => {{
    const net = fetch(e.request).then(r => {{ if (r && r.ok) c.put(e.request, r.clone()); return r; }}).catch(() => hit);
    return hit || net;
  }})));
}});
''')
print(f'dist/{APP["file"]}.html', round(len(html.encode()) / 1e6, 2), 'MB ; app/ ready')
