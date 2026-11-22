# JaanchMitra (जांच-मित्र)

**The investigator's companion.** An evidence-first money-trail and digital-infrastructure investigation prototype for police cyber cells (designed with Rajasthan Police cyber cells in mind), built for **R4C Hackathon — PS05: Financial Crime Infrastructure & Money-Trail Analysis System**.

> Prototype · Synthetic data only · Not an official government or police product.

JaanchMitra follows a fraud victim's money hop by hop through suspected mule accounts, links it to the fraud website's domain and IP infrastructure, and prepares the next lawful step for a human officer.

**Pillars:** TRACE · CONNECT · PROVE · ACT
**Principle:** Every finding has a reason. Every relationship has evidence. Every decision stays human.

## Repository layout

| Folder | What it holds | Status |
|---|---|---|
| `docs/` | Guardrails and full project context. **Read these first.** | Done |
| `prototype/` | No-build HTML/CSS/JS clickable prototype on fictional data, in English, Hindi and Hinglish. Built: Dashboard, 1 Complaint (case view, import a complaint file — .csv/.json/.txt — or type it in; officer confirms before saving; cross-check of UTR/UPI ID/phone/domain against case evidence), 2 Statements, 3 Money Trail (layered, relationship, Sankey 'where the money went' with adds-up check, Places map + table, timeline replay; hover cards, path highlight, drag, money-moving animation, keyboard, PNG export), 4 Website & Numbers, 5 Request drafts and Case report (DRAFT, 10 sections, paged on screen, prints all pages to A4 / Save as PDF in the chosen language). Next: package the HTML prototype ZIP for submission | In progress |
| `backend/` | Python: statement parser (`app/ingestion/parser.py`) and UTR/RRN linker (`app/linking.py`) with pytest. FastAPI, passive intel and vault planned | POC done |
| `frontend/` | React + TypeScript app (V1) | Planned |
| `synthetic_data/` | Synthetic statement generator (4 bank layouts, planted mule chains, innocent look-alikes, ground truth) | Done |
| `poc/` | Benchmark: generate → parse → link → engine → compare with ground truth (`run_poc.py`), results in `poc/results/` | Done |

## Run the prototype

No installation needed: open `prototype/index.html` in Chrome or Edge (or use VS Code **Live Server**). All libraries are bundled in `prototype/vendor/`, so it works offline.

Run the logic tests (Node.js 18+):

```bash
cd prototype
npm test
```

## Proof of concept (separate from the prototype)

The POC is a supporting document and benchmark, not part of the prototype interface.

```bash
pip install -r backend/requirements.txt
python poc/run_poc.py          # ~15 s; writes poc/results/results.json
python -m pytest backend/tests # parser and linker tests
```

Measured on 30 fresh synthetic cases that were never used while building (cases 401–430: 399 statements, 4,359 rows):

| Measure | Result |
|---|---|
| Parser: rows read exactly right (4 layouts) | 100% |
| Balance continuity check passed | 100% |
| Planted money hops found / link type correct | 100% / 100% |
| Mule detection precision / recall | 100% / 99.03% (2 tiny mules missed) |
| Innocent accounts wrongly flagged | 0 of 163 |
| Every rupee accounted for (FIFO and LIFO) | 30 / 30 cases |

Earlier held-out runs exposed one test-data bug and two engine gaps (minute-precision ordering, fan-in arrival); each was fixed and then measured on a new, never-run set. All runs are kept in `poc/results/` for transparency. Synthetic data only — results on real bank data may differ.

## Hard rules (summary — full list in `docs/JaanchMitra_Guardrails.md`)

1. No AI or ML makes investigative decisions. Every flag, score, link and amount comes from deterministic, documented rules and shows its evidence.
2. Passive intelligence only. No scanning, probing, crawling or connecting to suspect servers.
3. No bank access, no freezing, no subscriber or login data. Requests are drafts for an authorised officer; nothing is sent.
4. An IP, domain or location is never treated as a person. Location is "indicative network location" with its source.
5. Money figures are analytical estimates, never recovery guarantees.
6. Synthetic data only: documentation IP ranges, `.example` domains, fake phone numbers, generic bank names. No official logos or emblems.

## Browsers and devices

The prototype adapts to the screen:
- **Laptop / desktop (1200 px wide and up):** no page scrolling; a compact density is used on real laptop browser heights (a 1366×768 screen leaves about 640–660 px for the page).
- **Tablet:** two columns, the page scrolls; the money trail graph comes first.
- **Phone:** one column, steps scroll sideways, short language labels, graphs drawn top-to-bottom when the phone is upright, details scroll into view after a tap, tap-to-read jargon, tap-to-call helplines.

Checked in Chromium (Chrome / Edge / Android) and WebKit (Safari's engine) — see `qa/`. Firefox was not available in the build environment; check it by hand before submission. When opening the files directly from disk, the chosen language is carried in links because some browsers keep storage separately for each local file.
