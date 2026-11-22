import time, json, sys
sys.path.insert(0, '.')
from wk import driver
from matrix import CHECK, PAGES
BASE = __import__('pathlib').Path(__file__).resolve().parents[1].joinpath('prototype').as_uri() + '/'
SIZES = [('lap-1366x768', 1366, 768 + 38, True), ('lap-1280x650', 1280, 650 + 38, True), ('tab-820', 820, 1180, False), ('phone-390', 390, 844, False)]
total = 0
for name, w, h, fit in SIZES:
    d = driver(w, h)
    for lang in ['hi', 'en']:
        d.get(BASE + 'index.html'); d.execute_script(f"localStorage.setItem('jm-lang','{lang}')")
        for pg in PAGES:
            d.get(BASE + pg); time.sleep(1.0)
            iw, ih = d.execute_script('return [innerWidth, innerHeight]')
            res = d.execute_script('return (' + CHECK + ')(arguments[0])', fit and ih >= 620)
            alive = d.execute_script("return [document.querySelectorAll('#main *').length, document.querySelectorAll('canvas').length, document.documentElement.lang]")
            if alive[0] < 10: res.append('EMPTY MAIN')
            if 'sankey' in pg:
                if d.execute_script("return document.querySelectorAll('.sk-band').length") < 5: res.append('NO SANKEY')
            elif 'places' in pg:
                if d.execute_script("return document.querySelectorAll('.pl-city').length") < 5: res.append('NO PLACES MAP')
            elif pg.startswith(('index', 'money-trail')) and alive[1] == 0: res.append('NO GRAPH CANVAS')
            if res: total += len(res); print(f'{name:13} {iw}x{ih} {lang} {pg:30}', ' | '.join(sorted(set(res))[:5]))
            if lang == 'hi' and pg in ('index.html', 'money-trail.html', 'complaint.html?mode=new', 'report.html'): d.save_screenshot(f'wk_{name}_{pg.replace("?","_").replace("=","-")}.png')
    d.quit()
print('WEBKIT TOTAL issues', total)
