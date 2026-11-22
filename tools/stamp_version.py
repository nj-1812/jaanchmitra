"""Add/refresh ?v=<version> on every local script and stylesheet in prototype/*.html so browsers fetch the new files after an update.
Usage: python3 tools/stamp_version.py [version]   (default: today's date + short git hash)"""
import re, sys, subprocess, pathlib, datetime
root = pathlib.Path(__file__).resolve().parents[1] / 'prototype'
v = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().strftime('%Y%m%d') + '-' + subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True, cwd=root).stdout.strip()
pat = re.compile(r'((?:src|href)="(?:js|css|vendor)/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"')
for f in sorted(root.glob('*.html')):
    s = f.read_text(); n = pat.sub(lambda m: m.group(1) + '?v=' + v + '"', s)
    if n != s: f.write_text(n); print('stamped', f.name, v)
# fonts.css is pulled in by style.css via @import — stamp that too
css = root / 'css' / 'style.css'; s = css.read_text()
css.write_text(re.sub(r"@import url\('fonts\.css(?:\?v=[^']*)?'\);", "@import url('fonts.css?v=" + v + "');", s))
