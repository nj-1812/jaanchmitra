"""Build the HTML prototype ZIP for the R4C PS05 submission (limit 25 MB).
   python3 tools/package_prototype.py  ->  dist/JaanchMitra_Prototype.zip
Steps: version-stamp assets, copy only what the browser needs, add a front index.html and README, zip, check size."""
import pathlib, shutil, subprocess, sys, zipfile, datetime
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'prototype'
DIST = ROOT / 'dist'; OUT = DIST / 'JaanchMitra_Prototype.zip'
KEEP_DIRS = ['css', 'js', 'vendor', 'fonts', 'assets', 'samples']
subprocess.run([sys.executable, str(ROOT / 'tools' / 'stamp_version.py')], check=True, cwd=ROOT, stdout=subprocess.DEVNULL)
version = (SRC / 'index.html').read_text().split('?v=')[1].split('"')[0]
FRONT = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>JaanchMitra · prototype</title><meta http-equiv="refresh" content="0; url=prototype/index.html">
<style>body{font-family:system-ui,sans-serif;margin:40px;color:#0f172a}a{color:#0f766e;font-weight:700}</style></head>
<body><h1>JaanchMitra (जांच-मित्र)</h1><p>Opening the prototype… If it does not open, <a href="prototype/index.html">click here</a>.</p>
<p>Fictional demo data only. Works offline. See README.txt.</p></body></html>
"""
README = f"""JaanchMitra (जांच-मित्र) — clickable prototype
R4C Hackathon · PS05 Financial Crime Infrastructure & Money-Trail Analysis System
Build {version} · packaged {datetime.date.today().isoformat()}

HOW TO OPEN
  1. Unzip.  2. Open index.html (or prototype/index.html) in Chrome, Edge, Safari or Firefox.
  No installation, no internet needed (fonts and libraries are included).
  Live copy: https://nj-1812.github.io/jaanchmitra/prototype/

WHAT TO TRY (about 5 minutes)
  Dashboard → 1 Complaint (try "Import file" → "Try the sample complaint", or "Type manually")
  → 2 Statements → 3 Money Trail (layered, relationship, Sankey, timeline replay; FIFO/LIFO)
  → 4 Website & Numbers → 5 Report & Requests (request drafts, Case report → Print / Save PDF).
  Languages: English / हिंदी / Hinglish (top right). Works on laptop, tablet and phone screens.

IMPORTANT
  • All case data is fictional (documentation IP ranges, .example domains, demo banks).
  • Helpline numbers and official links (1930, cybercrime.gov.in, Chakshu, CEIR, RBI CMS, 112, CERT-In) are real.
  • Nothing is sent anywhere: request letters and the case report are DRAFTs for an officer to check, sign and issue.
  • No AI makes decisions: every flag and figure comes from fixed, shown rules with the statement rows behind it.
  • Estimates (FIFO/LIFO) are analytical estimates, not recovery guarantees. An IP address or domain is not a person.
  • The proof of concept (parser accuracy, trail and mule-detection results on held-out synthetic cases) is a separate document.
"""
if DIST.exists(): shutil.rmtree(DIST)
stage = DIST / 'JaanchMitra_Prototype'; (stage / 'prototype').mkdir(parents=True)
for f in SRC.glob('*.html'): shutil.copy2(f, stage / 'prototype' / f.name)
for d in KEEP_DIRS:
    if (SRC / d).exists(): shutil.copytree(SRC / d, stage / 'prototype' / d)
(stage / 'index.html').write_text(FRONT, encoding='utf-8')
(stage / 'README.txt').write_text(README, encoding='utf-8')
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for p in sorted(stage.rglob('*')):
        if p.is_file(): z.write(p, p.relative_to(DIST))
mb = OUT.stat().st_size / 1024 / 1024
print(f'{OUT.relative_to(ROOT)}  {mb:.2f} MB  ({sum(1 for _ in zipfile.ZipFile(OUT).namelist())} files)  build {version}')
assert mb < 25, 'ZIP is over the 25 MB limit'
