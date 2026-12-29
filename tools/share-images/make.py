"""Makes the share preview image (c/img/<slug>.jpg, 1200x630) for each case,
then rebuilds the share pages (c/<slug>.html) and sitemap.xml.

Needs: Python 3 and Playwright  (pip install playwright, then: playwright install chromium)
Run from the repo folder:
    python tools/share-images/make.py            # only cases that have no image yet
    python tools/share-images/make.py --all      # redraw every image
    python tools/share-images/make.py <slug> ... # redraw just these cases
"""
import asyncio,json,os,subprocess,sys
from pathlib import Path
from playwright.async_api import async_playwright
HERE=Path(__file__).resolve().parent; ROOT=HERE.parent.parent
args=sys.argv[1:]; ALL='--all' in args; ONLY=[a for a in args if a!='--all']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1200,'height':630})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto((HERE/'card.html').as_uri())
        meta=await pg.evaluate('meta()')
        (HERE/'meta.json').write_text(json.dumps(meta,ensure_ascii=False),encoding='utf-8')
        (ROOT/'c'/'img').mkdir(parents=True,exist_ok=True); n=0
        for i,m in enumerate(meta):
            out=ROOT/'c'/'img'/(m['s']+'.jpg')
            if ONLY and m['s'] not in ONLY: continue
            if not ONLY and not ALL and out.exists(): continue
            await pg.evaluate(f'show({i})')
            await pg.locator('#c').screenshot(path=str(out),type='jpeg',quality=78); n+=1
        await b.close()
        print('images drawn:',n,'| cases:',len(meta),'| page errors:',errs[:3])
asyncio.run(main())
subprocess.run([sys.executable,str(ROOT/'tools'/'make-share-pages.py'),str(HERE/'meta.json')],check=True)
