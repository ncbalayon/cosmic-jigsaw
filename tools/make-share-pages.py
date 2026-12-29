"""Builds c/<slug>.html (one share page per case) and sitemap.xml.
Input: the meta.json written by tools/share-images/make.py (which runs this script for you).
Run: python3 tools/make-share-pages.py meta.json"""
import json,html,sys,os
B='https://ncbalayon.github.io/cosmic-jigsaw/'
M=json.load(open(sys.argv[1],encoding='utf-8'))
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
assert len({m['s'] for m in M})==len(M),'two cases share a slug'
e=html.escape
for m in M:
    t=e(m['n']);d=m['claim'];d=d if len(d)<=200 else d[:197].rsplit(' ',1)[0]+'...'
    d=e(d+' Rated: '+m['v']+'.');u=B+'c/'+m['s']+'.html';img=B+'c/img/'+m['s']+'.jpg';go='../#view/'+m['s']
    ev=''.join('<li>'+e(x)+'</li>' for x in m.get('ev',[]))
    src=''.join('<li><a href="%s" rel="noopener">%s</a></li>'%(e(x['u']),e(x['t'])) for x in m.get('src',[]))
    page=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>{t} · The Cosmic Jigsaw</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{d}">
<link rel="canonical" href="{u}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="The Cosmic Jigsaw">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{t}: illustration from The Cosmic Jigsaw">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{t}">
<meta name="twitter:description" content="{d}">
<meta name="twitter:image" content="{img}">
<script>location.replace("{go}")</script>
<style>body{{background:#07070d;color:#eceaf5;font:16px/1.6 system-ui,sans-serif;margin:0}}main{{max-width:720px;margin:0 auto;padding:32px 20px 60px}}a{{color:#2fd6c3}}img{{width:100%;height:auto;border-radius:12px}}.k{{color:#a3a1b8;font-size:13px;text-transform:uppercase;letter-spacing:.08em}}.btn{{display:inline-block;margin:8px 0 20px;padding:10px 18px;border:1px solid #2fd6c3;border-radius:999px;text-decoration:none}}</style>
</head><body><main>
<p class="k">The Cosmic Jigsaw · {e(m['c'])} · Rated: {e(m['v'])}</p>
<h1>{t}</h1>
<a class="btn" href="{go}">Open this case on the 3D map</a>
<img src="img/{m['s']}.jpg" alt="Illustration for {t}" width="1200" height="630">
<h2>The claim</h2><p>{e(m['claim'])}</p>
<h2>What the evidence shows</h2><ul>{ev}</ul>
<h2>Sources</h2><ol>{src}</ol>
</main></body></html>
'''
    open(os.path.join(root,'c',m['s']+'.html'),'w',encoding='utf-8').write(page)
urls=[B]+[B+'c/'+m['s']+'.html' for m in M]+[B+'book.html',B+'privacy.html']
open(os.path.join(root,'sitemap.xml'),'w',encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>%s</loc></url>\n'%e(x) for x in urls)+'</urlset>\n')
print(len(M),'pages')
