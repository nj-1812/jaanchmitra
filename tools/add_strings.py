"""Add interface strings (en / hi / hl) to prototype/js/i18n.js from a JSON file: {"key": {"en": "...", "hi": "...", "hl": "..."}}.
Existing keys are replaced. Usage: python3 tools/add_strings.py strings.json"""
import json, sys, pathlib
p = pathlib.Path(__file__).resolve().parents[1] / 'prototype' / 'js' / 'i18n.js'
new = json.load(open(sys.argv[1], encoding='utf-8'))
for k, v in new.items():
    assert set(v) == {'en', 'hi', 'hl'}, k + ' needs en, hi and hl'
s = p.read_text(encoding='utf-8')
anchor = "  const LANGS = ['en', 'hi', 'hl'];"
block = '  Object.assign(STR, ' + json.dumps(new, ensure_ascii=False, indent=4).replace('\n', '\n  ') + ');\n\n'
p.write_text(s.replace(anchor, block + anchor, 1), encoding='utf-8')
print('added', len(new), 'strings')
