"""Builds AuraHealth.html: the whole app in one file, so it works by double-clicking."""
import glob, json, pathlib, re

def read(p): return pathlib.Path(p).read_text(encoding='utf-8')

shim = """<script>window.AURA_PAGE='%s';
addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href');
  if (h.startsWith('#')) { e.preventDefault(); if (h.length > 1) document.getElementById(h.slice(1))?.scrollIntoView(); }
  else if (/\\.html/.test(h)) { e.preventDefault(); parent.auraGo(h); }
});</script>"""

pages = {}
for f in ['login.html', 'index.html'] + glob.glob('pages/*.html'):
    f = f.replace('\\', '/')
    base = pathlib.Path(f).parent
    html = read(f)
    html = re.sub(r'<link[^>]*href="((?!http)[^"]+\.css)"[^>]*>', lambda m: '<style>' + read(base / m[1]) + '</style>', html)
    def js(m):
        code = read(base / m[1]).replace('</script', '<\\/script')
        code = code.replace('location.pathname', '(window.AURA_PAGE || location.pathname)')
        code = re.sub(r'location\.replace\(', 'parent.auraGo(', code)
        code = code.replace("window.location.href = 'pages/habits.html'", "parent.auraGo('habits.html')")
        return '<script>' + code + '</script>'
    html = re.sub(r'<script[^>]*src="((?!http)[^"]+)"[^>]*></script>', js, html)
    html = html.replace("location.href = 'login.html'", "parent.auraGo('login.html')")
    html = html.replace('<head>', '<head>' + shim % ('/' + f), 1)
    pages[pathlib.Path(f).name] = html

data = json.dumps(pages).replace('</', '<\\/')
pathlib.Path('AuraHealth.html').write_text("""<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AuraHealth</title><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style></head>
<body><iframe id="view" title="AuraHealth"></iframe><script>
const PAGES = """ + data + """;
window.auraGo = url => {
  const name = url.split(/[?#]/)[0].split('/').pop();
  setTimeout(() => { document.getElementById('view').srcdoc = PAGES[name] || PAGES['login.html']; });
};
auraGo('login.html');
</script></body></html>""", encoding='utf-8')
