# Cross-browser and device checks

| Script | Engine | What it checks |
|---|---|---|
| `matrix.py` | Chromium (Playwright) — Chrome, Edge, Android | Every page × 12 screen sizes (phones, tablets, laptops, desktop) × 3 languages: no sideways overflow, no cut-off text in cards, no page scroll on laptop/desktop, tap targets ≥ 24 px on touch screens, no script errors |
| `wkmatrix.py` | WebKit (WebKitGTK via Selenium) — Safari's engine | Same layout checks at laptop, tablet and phone sizes |
| `wkflow.py` | WebKit | Working flows: language switch, complaint import → confirm → save, validation, timeline replay, request checklist, report pages + graph image, statement paging, helpline links |

Run: `python3 qa/matrix.py` (needs `pip install playwright` and Chrome), `xvfb-run python3 qa/wkmatrix.py` and `xvfb-run python3 qa/wkflow.py` (need `webkit2gtk-driver` and `pip install selenium`).
Set `CHROME=/path/to/chrome` if Chrome is elsewhere.
