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
| `prototype/` | No-build HTML/CSS/JS clickable prototype on fictional data (for the action-plan submission). Built: Dashboard, Money Trail (layered + relationship), Request drafts. Next: Sankey/timeline views, intake, statements, website pages | In progress |
| `prototype/poc/` | Proof-of-concept report, screenshots, test data | Planned |
| `backend/` | Python + FastAPI engines (parser, rules, tracer, allocation, passive intel, graph, vault) | Planned |
| `frontend/` | React + TypeScript app (V1) | Planned |
| `synthetic_data/` | Synthetic statement generator + ground truth | Planned |

## Run the prototype

No installation needed: open `prototype/index.html` in Chrome or Edge (or use VS Code **Live Server**). All libraries are bundled in `prototype/vendor/`, so it works offline.

Run the logic tests (Node.js 18+):

```bash
cd prototype
npm test
```

## Hard rules (summary — full list in `docs/JaanchMitra_Guardrails.md`)

1. No AI or ML makes investigative decisions. Every flag, score, link and amount comes from deterministic, documented rules and shows its evidence.
2. Passive intelligence only. No scanning, probing, crawling or connecting to suspect servers.
3. No bank access, no freezing, no subscriber or login data. Requests are drafts for an authorised officer; nothing is sent.
4. An IP, domain or location is never treated as a person. Location is "indicative network location" with its source.
5. Money figures are analytical estimates, never recovery guarantees.
6. Synthetic data only: documentation IP ranges, `.example` domains, fake phone numbers, generic bank names. No official logos or emblems.
