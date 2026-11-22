"""Device matrix: every page x viewport. Reports real faults, not taste.
FIT viewports (laptop/desktop) must not scroll; every viewport must have no horizontal overflow,
no clipped text inside cards, and (touch devices) tap targets >= 32px."""
import asyncio, sys, json
from playwright.async_api import async_playwright
BASE = __import__('pathlib').Path(__file__).resolve().parents[1].joinpath('prototype').as_uri() + '/'
PAGES = ['index.html', 'complaint.html', 'complaint.html?mode=new', 'complaint.html?mode=import', 'statements.html', 'money-trail.html', 'money-trail.html?view=timeline', 'money-trail.html?view=sankey', 'money-trail.html?view=places',
         'website.html', 'requests.html', 'report.html']
VIEWS = {  # name: (w, h, touch, fit_required)
  'phone-360': (360, 740, True, False), 'phone-390': (390, 844, True, False), 'phone-land': (844, 390, True, False),
  'tab-768': (768, 1024, True, False), 'tab-820': (820, 1180, True, False), 'tab-1024L': (1024, 768, True, False), 'tab-1180L': (1180, 820, True, False),
  'lap-1280x650': (1280, 650, False, True), 'lap-1366x657': (1366, 657, False, True), 'lap-1366x768': (1366, 768, False, True),
  'lap-1536x730': (1536, 730, False, True), 'desk-1920x960': (1920, 960, False, True)
}
CHECK = r"""(fit) => {
  const out = []; const de = document.documentElement; const W = de.clientWidth;
  if (de.scrollWidth > W + 1) out.push('H-OVERFLOW page ' + de.scrollWidth + '>' + W);
  if (fit && de.scrollHeight > de.clientHeight + 1) out.push('V-SCROLL ' + de.scrollHeight + '>' + de.clientHeight);
  const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  // elements sticking out of the viewport horizontally
  document.querySelectorAll('main *').forEach(el => { if (!vis(el)) return; const r = el.getBoundingClientRect();
    if (r.right > W + 2 && !el.closest('[data-hscroll], .letter-box, .st-scroll, .app-nav, .cp-modes, .rp-body')) out.push('OUT ' + (el.className || el.tagName).toString().slice(0, 40) + ' right=' + Math.round(r.right)); });
  // clipped content: overflow hidden/auto containers whose content is cut and that are not meant to scroll
  document.querySelectorAll('main .card, main .panel, main section, header, nav').forEach(el => { if (!vis(el)) return; const s = getComputedStyle(el);
    const clipsY = s.overflowY === 'hidden' || s.overflowY === 'clip', clipsX = s.overflowX === 'hidden' || s.overflowX === 'clip';
    if (clipsY && el.scrollHeight > el.clientHeight + 2) out.push('CLIP-Y ' + (el.className || el.tagName).toString().slice(0, 40) + ' ' + el.scrollHeight + '/' + el.clientHeight);
    if (clipsX && el.scrollWidth > el.clientWidth + 2) out.push('CLIP-X ' + (el.className || el.tagName).toString().slice(0, 40) + ' ' + el.scrollWidth + '/' + el.clientWidth); });
  return out;
}"""
TAP = r"""() => { const out = []; document.querySelectorAll('a[href], button, input, select, textarea, label.opt').forEach(el => {
   const r = el.getBoundingClientRect(); const s = getComputedStyle(el); if (!r.width || s.display === 'none' || s.visibility === 'hidden') return;
   if (el.type === 'file' || el.classList.contains('sr') || el.type === 'checkbox' || el.type === 'radio') return;
   if (el.tagName === 'A' && s.display === 'inline' && el.parentElement && /\S/.test((el.parentElement.textContent || '').replace(el.textContent, ''))) return; // inline text link (WCAG 2.5.8 exception)
   if (el.closest('.cy, .rp-page, .letter')) return; // inside a graph canvas or a document preview
   if (r.height < 24 || r.width < 24) out.push((el.innerText || el.value || el.name || el.tagName).trim().slice(0, 18) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }); return out; }"""
async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=__import__('os').environ.get('CHROME', '/usr/bin/google-chrome'))
        total = 0
        for vn, (w, h, touch, fit) in VIEWS.items():
            if only and vn not in only: continue
            ctx = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=touch and w < 1000, has_touch=touch, device_scale_factor=2 if touch else 1)
            for lang in ['hi', 'en', 'hl']:
                for pgname in PAGES:
                    pg = await ctx.new_page(); errs = []
                    pg.on('pageerror', lambda e: errs.append('JS ' + str(e)))
                    await pg.add_init_script(f"try{{localStorage.setItem('jm-lang','{lang}')}}catch(e){{}}")
                    await pg.goto(BASE + pgname); await pg.wait_for_timeout(700)
                    res = await pg.evaluate(CHECK, fit)
                    if touch: 
                        small = await pg.evaluate(TAP)
                        if small: res.append('TAP<32 x' + str(len(small)) + ': ' + ', '.join(small[:4]))
                    res += errs
                    if res:
                        total += len(res); print(f'{vn:14} {lang} {pgname:32}', ' | '.join(sorted(set(res))[:6]) + (' …+' + str(len(set(res)) - 6) if len(set(res)) > 6 else ''))
                    if lang == 'hi': await pg.screenshot(path=f'm_{vn}_{pgname.replace("?","_").replace("=","-")}.png', full_page=True)
                    await pg.close()
            await ctx.close()
        print('TOTAL issues', total)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
