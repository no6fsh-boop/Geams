#!/usr/bin/env python3
"""ينزّل صور ألعاب الصور من ويكيبيديا ويحفظها داخل التطبيق (يشتغل في GitHub Actions)."""
import json, os, re, subprocess, sys, time, urllib.parse, urllib.request
from io import BytesIO
from PIL import Image

WWW = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'www')
IMG = os.path.join(WWW, 'img')
UA = 'JamaatnaFamilyGame/1.0 (https://github.com/no6fsh-boop/Geams; family party game)'
os.makedirs(IMG, exist_ok=True)

js = ("global.window={};require(%r);const D=window.DATA;const t=new Set();"
      "D.zoom.forEach(x=>t.add(x[0]));D.places.forEach(x=>t.add(x[0]));"
      "D.rebus.forEach(r=>r[0].forEach(p=>{if(p[0]==='@')t.add(p.slice(1).split('=')[0])}));"
      "console.log(JSON.stringify([...t]))") % os.path.abspath(os.path.join(WWW, 'data.js'))
titles = json.loads(subprocess.check_output(['node', '-e', js]))
print(len(titles), 'titles')

def slug(t): return re.sub(r'[^a-z0-9]+', '_', t.lower()).strip('_')

def get(url, tries=5):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:
            wait = 5 * (i + 1)
            print('  retry', i + 1, e, 'wait', wait); time.sleep(wait)
    raise RuntimeError('failed ' + url)

credits_path = os.path.join(WWW, 'images.json')
credits = json.load(open(credits_path)) if os.path.exists(credits_path) else {}

need = [t for t in titles if not (t in credits and os.path.exists(os.path.join(IMG, credits[t]['src'].split('/')[-1])))]
print(len(need), 'to download')
for i in range(0, len(need), 40):
    chunk = need[i:i + 40]
    q = ('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1'
         '&prop=pageimages&piprop=thumbnail%7Cname&pithumbsize=960&titles=' + urllib.parse.quote('|'.join(chunk)))
    j = json.loads(get(q))['query']
    m = {t: t for t in chunk}
    for key in ('normalized', 'redirects'):
        for n in j.get(key, []):
            for k in m:
                if m[k] == n['from']: m[k] = n['to']
    pages = {p['title']: p for p in j.get('pages', [])}
    for t in chunk:
        p = pages.get(m[t])
        if not p or 'thumbnail' not in p or p.get('pageimage', '').lower().endswith('.svg'):
            print('NO IMAGE:', t); continue
        name = slug(t) + '.jpg'
        try:
            im = Image.open(BytesIO(get(p['thumbnail']['source']))).convert('RGB')
            im.thumbnail((720, 720))
            im.save(os.path.join(IMG, name), 'JPEG', quality=78)
            credits[t] = {'src': 'img/' + name, 'file': p['pageimage']}
            print('ok', t)
        except Exception as e:
            print('FAILED:', t, e)
        time.sleep(1.5)

json.dump(credits, open(credits_path, 'w'), ensure_ascii=False, indent=1)
with open(os.path.join(WWW, 'images.js'), 'w') as f:
    f.write('window.IMAGES = ' + json.dumps(credits, ensure_ascii=False) + ';\n')
print('done', len(credits), 'images')
