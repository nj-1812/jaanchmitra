# JaanchMitra — Full Project Context (handoff document)

> **Instructions for the AI reading this:** This document is the complete context of a hackathon project my team is building. Read all of it before answering. Treat every item under "Decisions already made" and "Hard rules" as fixed. Do not suggest features that break the out-of-scope rules, and do not propose letting AI make decisions in the app. If something here seems wrong or missing, ask me before changing direction. Use Indian context (INR, IST, Indian banking rails, Indian law) by default.

---

## 1. Project at a glance

| Item | Value |
|---|---|
| Official name | **JaanchMitra (जांच-मित्र)**, meaning "the investigator's companion" (*jaanch* = investigation, *mitra* = friend). Earlier working name RakamRadar is retired. |
| Problem statement | **PS05**: Financial Crime Infrastructure & Money-Trail Analysis System |
| Domain | Financial Crime Analytics / Digital Infrastructure Intelligence |
| Users | Police cyber-crime investigators in India |
| Event format | Hackathon (organiser: R4C). Action-plan submission first, then a 24-hour final. We have prep time before the final; we still need to confirm whether code built before the final is allowed. |
| Data | R4C provides synthetic sample data. Only synthetic or self-made data; never real personal data. |
| Target | Judging scores of 9.5+/10 on every criterion |

### One-line pitch
> Every team will trace money. JaanchMitra tells police which accounts to request holds on first, how much is likely still there, who to send the request to, and why every link holds up as evidence.

### Tagline options
- हर लेन-देन की जांच, हर कड़ी का सबूत (every transaction investigated, every link proven)
- The investigator's companion: from victim UTR to mule chain in seconds
- जांच तेज़, सबूत पक्के (faster investigations, solid evidence)

---

## 2. Immediate deadline: action-plan submission

- **Deadline:** 24 Nov 2026, 11:59 PM IST
- Upload **at least one** of three files (we plan to submit all three, and we are building them ourselves):
  1. **Action-plan presentation:** PPTX (or PPT / PDF), up to 25 MB, no macro-enabled files
  2. **Wireframe:** PNG, JPG or PDF, up to 25 MB; several screens in one PDF or image
  3. **HTML prototype:** one .html file or a .zip with HTML, CSS, JS and images, up to 25 MB
- **Uploading any file locks the problem statement (PS05).** Files can be replaced or added until we press submit.

### Suggested content for each file
- **Deck (10–12 slides):**
  - Name and tagline
  - Police problems
  - Solution, with the two-trails diagram
  - Five-stage architecture
  - Must-haves mapped to the problem statement
  - Novelty features
  - "What we deliberately don't do"
  - Tech stack
  - Timeline
  - Team
- **Wireframe PDF:**
  - Case intake and statement upload
  - Flagged-accounts table with reasons
  - Money-trail graph from the UTR
  - Domain and IP intelligence page
  - Case report and request draft
- **HTML prototype:** one clickable flow on fake data: enter the victim UTR → mule chain lights up → click a domain → see the phone number linking the money trail to the website.

### Proof of concept (must be submitted with the prototype)
The portal has no separate POC slot, so the POC goes inside the existing files:
- **Deck:** 2–3 POC slides (objective, scope, success criteria, measured results, limitations).
- **HTML prototype .zip:** a `poc/` folder with `poc.html` (POC report), screenshots and the synthetic test data, linked from the prototype's main page.
- Confirm with R4C whether a separate POC upload or code link is expected.

**POC content:**
1. **Objective:** prove JaanchMitra turns messy statements and fraud indicators into an evidence-backed money trail linked to the fraud infrastructure, using only deterministic rules and passive data.
2. **Scope:** statement parser (≥3 layouts + balance check); mule rule engine (planted mules flagged, innocent accounts not); UTR tracer (full chain, confirmed vs probable); FIFO/LIFO allocation (matches hand calculation); passive lookups (RDAP, DNS, CT, ASN; offline cache); cross-trail match (website UPI ID/phone ↔ statement VPA). Not yet covered: OCR, Sankey, roles, benchmark suite.
3. **Data:** synthetic only (e.g. 5 bank layouts, ~40 accounts, one planted 4-layer chain, ~6 innocent high-volume accounts, one missing statement, a fake phishing domain with website evidence).
4. **Method:** one line per component.
5. **Success criteria, set before running:** parser ≥3 layouts and 100% balance pass; all planted mules flagged and innocent accounts not; every planted hop found with correct labels; allocation matches hand calculation; lookups work with Wi-Fi off; cross-trail link shows both sources.
6. **Results:** only real measured numbers (rows parsed, balance pass rate, mules detected vs planted, false flags, correct hops, processing time). Never fabricated.
7. **Screenshots / short recording** of each component.
8. **Guardrails demonstrated:** deterministic, passive, evidence-traceable, synthetic data.
9. **Limitations found**, specific and honest.
10. **Next steps:** POC → full V1 → V2 → OCR and benchmarks.

**Order before the deadline:** HTML prototype → POC tests (parser → tracer → FIFO/LIFO → lookups → cross-trail) → POC report page + deck slides with measured results.

---

## 3. The official problem statement (PS05, summarised faithfully)

**Description:** An investigation platform that analyses bank statements to trace suspected mule-account transactions, and examines the domains, IP addresses and hosting infrastructure used in cyber-enabled financial fraud. It correlates financial transactions with domain, DNS, hosting and IP intelligence to help investigators identify connected accounts, digital infrastructure and links between cases.

**Background:** Cyber-enabled fraud moves money rapidly through many mule accounts (transferred, layered, withdrawn). Fraudsters use disposable or privacy-protected domains, phishing sites, cloud servers, VPS, VPNs and proxies. Investigators receive bank statements, IPs and domain information from different sources in different formats. Analysing them separately makes it hard to see the full financial and digital trail, find related entities and send timely requests to banks, registrars and service providers.

**Problem:** Build an integrated tool that:
- normalises bank statements
- flags suspicious mule-account patterns
- visualises fund movement
- analyses linked domains and IPs (registrar, DNS, hosting, cloud provider, network intelligence)
- correlates domains, IPs, accounts and transactions
- produces explainable, evidence-backed reports

Subscriber, login and other non-public records must only be obtained through lawful process and must never be presented as publicly discoverable.

**Expected features (from the problem statement):**
1. **Bank-statement ingestion:** PDF and Excel from multiple accounts → common schema: date/time, debit/credit, amount, balance, counterparty, account reference, UTR, narration.
2. **Mule-account analysis:** flag rapid in-out transfers, many small credits from unrelated senders, round-figure layering, dormant accounts becoming active, repeated counterparties, with explainable account-level risk indicators.
3. **Money-trail visualisation:** start from a victim transaction or UTR; interactive hop-by-hop graph with linked accounts, amounts, timestamps and counterparties.
4. **Domain intelligence:**
    - WHOIS/RDAP (registration and expiry dates, registrar/reseller)
    - DNS records (A, AAAA, MX, NS, TXT, CNAME)
    - historical DNS/IP where available
    - SSL certificate and Certificate Transparency data
    - subdomain and related-domain discovery
5. **IP and hosting intelligence:**
    - IP ownership, ASN, ISP or cloud provider, server region
    - reverse DNS
    - IPv4/IPv6 analysis
    - historical allocation where available
    - VPN, proxy and Tor indicators from reputable sources

    Geolocation and hosting attribution are indicative only, never proof of a person's identity or location.
6. **Timestamp correlation:** normalise timestamps and time zones; compare event times with IP allocation and provider records and with transactions; account for dynamic and shared IPs.
7. **Relationship discovery:** correlate domains, subdomains, IPs, name servers, registrars, hosting providers, phone numbers, UPI IDs, bank accounts and UTRs to find shared infrastructure and links across cases.
8. **Investigation workspace:** searchable case workspace, timeline, interactive relationship graph, evidence references, downloadable PDF and Excel reports.
9. **Lawful information requests:** draft requests to banks, registrars and cloud/hosting providers with the IP, exact timestamp, time zone and other identifiers. Subscriber, login and access records are requested only through the proper legal channel.

**Sample data R4C will provide:**
- Synthetic bank statements (PDF and Excel) from several accounts, with a planted mule-account chain
- A victim complaint with transaction and UTR details
- A list of domains and IPs linked to the sample fraud case

**Scope for the 24-hour final:**
- **Must have:**
    - parse statements into one schema and flag suspicious accounts
    - money-trail graph from a victim UTR
    - domain and IP lookup for the sample indicators, with a combined case report
- **Good to have:**
    - cross-case linking
    - auto-drafted information requests
    - historical DNS/IP and Certificate Transparency analysis
- **Out of scope:**
    - accessing real bank systems or freezing accounts
    - obtaining subscriber or login data without legal process
    - active scanning or probing of third-party servers

---

## 4. Hard rules (decided; do not break)

1. **Stay inside the problem statement's scope.** We state the out-of-scope items openly in the pitch, as a strength.
2. **AI never decides.**
    - All flags, risk scores, traces and links come from deterministic rules or code, each with a written reason and a pointer to the evidence (file, page, row, lookup).
    - No trained ML mule detector: there is no labelled data, and a black box can't be defended in court.
    - An LLM is optional and only allowed to turn already-computed facts into readable summary text. That text is marked as AI-written and editable by the officer.
3. **A human makes every decision.** The tool suggests, ranks and drafts. The officer reviews and acts. Nothing is auto-sent.
4. **Passive data collection only.** RDAP, DNS resolution, Certificate Transparency logs, passive-DNS databases and public lists are allowed. Port scanning, probing, crawling login pages and fingerprinting the target servers are not.
5. **Indicators are not identity.** An IP, domain or geolocation points to infrastructure, not a person. Locations are always labelled "indicative network location", with the database named.
6. **No real personal data.** Use synthetic or sample data only.
7. **Everything is evidence-backed.** Every claim in the UI and reports traces back to its source.
8. **Passive means passive.** Certificates come from CT logs only, never by connecting to the suspect server. Analytics or tracking IDs come from sample data or existing third-party archives, never by crawling the suspect website. DNS change history comes from passive-DNS data, never by repeatedly querying the suspect's own name servers. No fingerprinting (JARM/JA3), login attempts or form submissions against suspect infrastructure.
9. **The LLM is boxed in.** It only receives structured facts already computed by the case graph. Its text is labelled "AI-written summary — verify before use" and is editable. It never creates entities, links, scores or conclusions, and its text never feeds back into the case graph. The app must work fully with the LLM switched off (the default for the demo).
10. **No invented data and no guarantees.** Missing timestamps, statements or links stay marked unknown or unresolved. Money figures are estimates under stated allocation assumptions, never recovery promises. Never state or imply a person's identity from an IP, domain or location.
11. **The team owns the build.** AI assistants may help write code, but the team chooses and documents every rule, threshold and method. Each module must be explainable by a team member without notes. Nothing is claimed as working unless tested, and no accuracy number is reported unless measured.
12. **Do not build anything until I explicitly ask.** Until then, only review, plan and draft documents.

**Five-question check before adding any feature.** A "yes" to any of these means redesign or drop the feature:
1. Does it touch a real bank system or freeze anything?
2. Does it obtain non-public data without legal process?
3. Does it connect to, scan or crawl the suspect's servers?
4. Does an AI or ML model decide, score or link anything?
5. Does it send anything, or state a person's identity or a guaranteed recovery?

---

## 5. The 13 police problems and our solutions

Feasibility key: ✅ build · 🟡 partial or demo-level · ❌ not possible or out of scope (we say so openly)

| # | Police problem | JaanchMitra solution | Feasibility |
|---|---|---|---|
| 1 | Statements arrive in every format (text PDF, scanned PDF, different Excel layouts); officers retype by hand | Per-bank parsers, manual column-mapping screen as fallback, one common schema, balance check on every row (opening + credits − debits = closing) | ✅ text PDF and Excel · 🟡 scanned PDF via OCR with a confidence score · ✅ password PDFs if the officer enters the password |
| 2 | Spotting mule accounts by eye among thousands of rows | Fixed rule engine: rapid in-out, fan-in of small credits, round amounts, dormant-then-active, repeated counterparties → risk score + plain-language reason + exact statement rows; thresholds editable | ✅ rules · ❌ trained ML detector |
| 3 | Tracing money hop by hop from the victim's UTR is slow; the golden hour is lost | UTR-stitched, time-ordered breadth-first trace; each hop labelled confirmed (UTR + amount matched in both statements) or probable (amount + time window); interactive graph | ✅ within the statements provided · ❌ live tracing across banks (needs bank access) |
| 4 | Victim money mixes with other funds in an account | FIFO / LIFO switch; report states the method used | ✅ FIFO, LIFO · 🟡 proportional and LIBR (lowest intermediate balance rule) |
| 5 | Trail breaks where we don't have the next account's statement | Shown as "unresolved hop" and added to the statement-request list for that bank | ✅ |
| 6 | Domain and IP info is scattered across many websites | One-click passive lookups: RDAP, DNS records, CT logs (crt.sh), ASN/provider, reverse DNS, Tor exit list; source, time and raw response stored; results cached so the demo works offline | ✅ current data · 🟡 historical DNS via free tiers or a labelled cache · ❌ scanning/probing |
| 7 | Hidden owners: WHOIS redacted, site behind Cloudflare | Pivot on certificate SAN lists, name servers, IPs, tracking/verification codes; name who holds the real data (registrar/provider abuse or law-enforcement contact) and draft the request | ✅ · ❌ revealing the owner ourselves |
| 8 | An IP gets treated as a person or a location | Classify each IP: cloud, VPN/proxy, Tor, mobile CGNAT (shared by many users), private, home broadband; location labelled "indicative network location" with the database name | ✅ · ❌ identifying the user (only the ISP can, via legal process) |
| 9 | Time zone mistakes (IST vs UTC, date-only rows); requests missing port/zone name the wrong subscriber | Store UTC + original + "assumed zone" flag; tolerance-window matching; unified timeline; every request includes IP, source port, exact time and zone | ✅ · ❌ checking ISP IP-assignment records |
| 10 | No link between cases, or between the money and digital trails | One entity graph: accounts, UPI IDs, phone numbers, UTRs, domains, IPs, name servers; identifiers shared across cases highlighted | ✅ for cases stored in our app · ❌ NCRP-wide linking |
| 11 | Information requests are slow and incomplete | Auto-filled request templates marked "DRAFT — to be issued by an authorised officer" | ✅ drafting · ❌ auto-sending or portal integration |
| 12 | Reports lack an evidence trail | PDF and Excel case report: every flag → source file/page/row; SHA-256 hashes of uploaded files; lookup timestamps; audit log | ✅ · ❌ the court's electronic-evidence certificate itself (the officer issues it under BSA s.63) |
| 13 | Freezing accounts / getting subscriber data | Ranked list of accounts to request holds on, plus request drafts | ❌ freezing or fetching data ourselves (out of scope) |

---

## 6. Novelty features (approved direction)

### Top five (build first)
1. **Recoverable-money priority list:** for each mule account, estimate how much victim money is probably still there (using the tracing method and current balance). Rank accounts so officers know which holds to request first.
2. **"Watch the money move" replay:** a time slider on the graph that animates money hop by hop with timestamps, victim → cash-out. The main demo moment.
3. **Automatic request routing:**
    - UPI handle → payment app and partner bank (e.g. `@ybl` → PhonePe; `@okaxis` → Google Pay / Axis Bank; verify the mapping against current NPCI data)
    - IFSC → bank and branch (public IFSC dataset)
    - domain → registrar abuse contact
    - IP → provider abuse contact

    Request drafts are addressed to the right recipient automatically.
4. **"Why are these linked?" explainer:** click any two entities (e.g. a mule account and a domain) to see the shortest chain of links between them, each with its evidence and link strength.
5. **Tamper-evident case log:** each audit entry stores the hash of the previous entry, so any later edit is detectable (integrity like a blockchain, without one).

### Extras
6. Matching cases by gang behaviour (dwell time, amount patterns, hop counts) and shared infrastructure, using a transparent similarity score.
7. Passive early warning for lookalike domains: generate lookalike spellings of a fraud domain and watch CT logs for new certificates matching them.
8. Campaign timeline: domain registered → first certificate → site live → first victim payment → mule hops → cash-out.
9. Request tracker: status and deadlines; import the bank's or provider's reply so a new statement extends the trace.
10. Threshold tuning with live preview of how many accounts get flagged.
11. Our own synthetic test-data generator: plants fan-in, fan-out, chains, round-tripping and dormant accounts across several bank layouts; we publish our accuracy (planted mules caught vs innocent accounts flagged).
12. Privacy by design: PII masking in exports, officer/supervisor roles, fully offline mode for isolated police networks.
13. Victim advisory and reports in Hindi and regional languages, from fixed templates (not AI translation).

---

## 7. Helplines and portals shown inside the app

Show each one only where it leads to an action. Store each with a source URL and a "last verified" date, and warn when it hasn't been checked in 90 days. The app never calls or files anything itself.

| Purpose | Number / portal | Where in the app |
|---|---|---|
| Report financial cyber fraud; get money held | **1930** and **cybercrime.gov.in** (NCRP) | Victim intake, case report; NCRP acknowledgement number is a case field |
| Report the fraud call/SMS/WhatsApp itself | **Chakshu**, sancharsaathi.gov.in/sfc | Next to every phone number found |
| Block a lost or stolen phone | **CEIR**, ceir.gov.in | Victim screen |
| Report phishing site / cyber incident | **CERT-In**: incident@cert-in.org.in, 1800-11-4949 | Domain intelligence page |
| Bank service complaint | **RBI Ombudsman**: 14448 (IVRS 24x7), cms.rbi.org.in; complaints can't be filed through the contact centre | Victim advisory |
| Immediate danger | **112** | Visible button on the victim screen |
| Victim's own bank fraud line | Looked up from the IFSC or UPI handle | Victim intake |
| Optional | 1098 (Childline), 181 (women's helpline) | Only for relevant case types |

Still to verify before the demo: 112, 1098, 181 and each bank's fraud line.

Extra UI ideas:
- a "time since payment" urgency counter
- a printable one-page victim advisory in English, Hindi or a regional language

---

## 8. Architecture (five stages)

```
INPUTS            INGEST              ANALYSE              CORRELATE           DELIVER
Statements  ─┐                    ┌─ Mule rules     ─┐                     ┌─ Workspace (graph, timeline)
Complaint   ─┼─► parse, OCR,     ─┼─ Trail tracer   ─┼─► Case graph        ─┼─ Reports (PDF, Excel)
Indicators  ─┘   one schema,      └─ Enrichment      ─┘   entities, links,   └─ Request drafts
                 hash, dedupe        (RDAP, DNS, CT)      evidence store,
                                                          audit log
```

Every output reads from the same case graph, so the workspace, report and request drafts always agree.

### Common transaction schema
| Field | Type | Rule |
|---|---|---|
| txn_datetime | timestamp | Parse many formats; assume IST if none given; store UTC + original + assumption flag |
| direction | DR / CR | From separate columns or a Dr/Cr flag |
| amount | decimal | Strip ₹ and Indian grouping commas (1,00,000.00); decimal, never float |
| balance | decimal | Used for the continuity check |
| counterparty | text | Extracted from the narration and cleaned |
| account_ref | text | Statement owner's account + counterparty account if visible (often masked, e.g. XXXX1234) |
| utr | text | UTR (NEFT 16 chars, RTGS 22 chars) or 12-digit RRN (UPI/IMPS), from the reference column or narration |
| narration | text | Raw text kept as evidence |
| provenance | — | source_file, page, row_no, file_sha256 |

### Example narrations to parse (regex)
```
UPI/412345678901/RAHUL K/rahulk@okaxis/Payment from Ph
NEFT-SBINN52024112100123456-ABC TRADERS-0001234567-HDFC0000123
IMPS/P2A/412398765432/XXXXXX5678/Sent
ATM WDL/SBI ATM S1ANAG01/21-11-24
```

### Mule rules (thresholds are starting points, editable in the UI)
| Rule | Feature | Example threshold |
|---|---|---|
| Rapid in-out | Dwell time: credit → next debit taking most of it | < 60 min |
| Pass-through | Total debits ÷ total credits in a window | 0.9–1.1 |
| Balance drained | Balance after debit ÷ balance after credit | < 5% |
| Fan-in | Distinct senders with small credits in 24 h | ≥ 5 |
| Round figures | Share of amounts where amount mod 1,000 = 0 | > 60% |
| Dormant → active | Gap before a burst, and volume after it | gap > 90 days, then > 10× previous average |
| Repeated counterparties | Same onward account paid repeatedly | ≥ 3 times |
| Victim link | On the trail from a reported UTR | any |

Score = min(100, Σ weight × rule hit), mapped to Low / Medium / High / Critical bands, plus a proximity boost (one hop from the victim is riskier than five).

### Extended mule criteria (add after the core eight; statement-only, deterministic)
Grouped into five families for explanation (Flow, Amount, Network, Timing, Cash-out) plus narration indicators. Thresholds are starting points to tune on synthetic data.

| Family | Criterion | What to compute | Starting threshold |
|---|---|---|---|
| Flow | Fan-out | Distinct onward recipients after a large credit | ≥ 5 within 24 h |
| Flow | Split-and-forward | One credit then several debits summing to about the same amount | Within ±2% in 6 h |
| Flow | Aggregate-and-forward | Several credits then one debit of about their total | Within ±2% in 6 h |
| Flow | Velocity spike | Transactions per day vs the account's own past average | > 5× baseline |
| Flow | Turnover vs balance | Monthly turnover ÷ average balance | > 50× |
| Flow | Near-zero holding | Share of days with balance under ₹1,000 despite high turnover | > 70% |
| Amount | Just below a limit | Amounts just under ₹50,000, ₹1 lakh, ₹2 lakh | ≥ 3 in a week |
| Amount | Repeated identical amounts | Same exact amount to or from different parties | ≥ 4 times |
| Amount | Commission skimming | Onward debit about 1–5% less than the matching credit | Consistent across ≥ 3 hops |
| Amount | Sudden high value | Single credit far above the usual range | > 10× median credit |
| Network | Many new counterparties | Share of counterparties first seen in this period | > 80% |
| Network | One-time senders | Senders who pay once and never again | ≥ 5 in a week |
| Network | Many banks involved | Distinct counterparty banks (IFSC or UPI handle) in a short window | ≥ 4 in 24 h |
| Network | Shared recipient | Several flagged accounts paying the same onward account | ≥ 2 flagged senders |
| Network | Circular flow | Money returning to an earlier account through a loop | Any cycle |
| Network | Mule-to-mule link | Sends to or receives from an already-flagged account | Any (proximity boost) |
| Timing | Odd hours | Share of transactions 00:00–05:00 IST | > 40% |
| Timing | Burst then silence | Short heavy activity followed by no activity | Burst ≤ 7 days, then ≥ 14 days silent |
| Timing | Fresh account | Heavy activity soon after the first transaction in the statement | High volume in first 30 days |
| Timing | Synchronised timing | Several accounts making similar transactions within minutes | ≥ 3 accounts within 10 min |
| Cash-out | Quick cash withdrawal | ATM, AePS or cheque withdrawal soon after a credit | < 2 h |
| Cash-out | Many ATM withdrawals | Several withdrawals, often at different ATMs | ≥ 3 in 24 h |
| Cash-out | Crypto or wallet exits | Narrations mentioning exchanges, wallet top-ups, gift cards | Any, as an indicator |
| Narration | Victim-like remarks | Words such as "refund", "KYC", "task", "investment", "loan fee" | Keyword list, as an indicator |
| Narration | Mismatched names | VPA name differs from the account holder name | Any, low weight |
| Narration | Many VPAs | Several different UPI IDs paying into one account | ≥ 3 VPAs |
| Narration | Shared phone in VPA | Same phone number in VPAs of different accounts | Any (strong link) |

**False-alarm controls** (reduce the score, reason shown): salary pattern (regular monthly credit from the same employer); merchant pattern (many small credits but spending spread over time, not forwarded at once); stable history before the period in question; known billers and utilities ignored for fan-out.

**Not detectable from statements:** device ID, login IP, SIM change, KYC details, account opening date (unless printed). These go into request drafts as records to request, never as detection rules.

**Benchmark goal:** show innocent merchant and salary accounts in the synthetic data are not flagged, alongside the mules that are.

Example of an explainable flag:
> Account XXXX5678 — Risk 86 (High). R1 rapid in-out: ₹4,80,000 credited 21-11 14:02, ₹4,75,000 debited 14:24 (22 min). R3 fan-in: 17 credits from 15 unrelated senders in 6 hours. Evidence: stmt_B.pdf p.3 rows 12–29.

### Tracing algorithm
1. Start at the victim's debit (UTR). The receiving account is L1.
2. From each account, take debits **after** the incoming credit, within a window (e.g. 0–72 h).
3. Keep debits with plausible amounts: equal to the credit, part of it, or a sum including it.
4. Repeat breadth-first up to a depth limit.
5. Stop at a cash-out (ATM, cheque, crypto), an account with no statement (marked "unresolved hop"), or the depth limit.
6. Edge confidence: exact (UTR matched in both statements) / strong (amount + time) / inferred (proportional only).
7. For mixed funds, apply FIFO, LIFO, proportional or LIBR, and state the method in the report.

### Event time vs observation time
Never treat when something was *seen* as when it *happened*. A DNS record observed today does not prove the domain first pointed to that IP today.

| Source | Event time | Observation time | Caution |
|---|---|---|---|
| RDAP | Created, last changed, expiry | Our lookup time; registry "last update of database" | "Last changed" may be any edit |
| Certificate Transparency | Validity start (notBefore), set by issuer | Log entry time; our lookup time | Shows a certificate existed, not when the site went live |
| Live DNS | None (current state only) | Our lookup time | Never shown as creation time |
| Passive DNS | None directly | First-seen / last-seen window | A window; the real start may be earlier |
| Bank statement | Transaction date/time; value date | Statement generation date | Date-only rows have no time |

- **Data:** each event stores `event_time` (or null), `event_time_type`, `observed_at` or `first_seen`/`last_seen`, `precision` (exact, minute, date-only, window), `zone_assumed`, `source`.
- **Display:** events as points, passive-DNS windows as bars, live DNS only as "observed on <date>"; labels say "observed" when that is all the source proves; sequence claims use true event times only; reports and requests state which kind of time each figure is.

### Design for general police officers: graph-first and easy to use
Users are general police officers, not analysts. Graphs are the centre of every screen; everything works without training. If a screen can't be understood in 10 seconds, redesign it.

- **Graph-first:** the money-trail graph fills most of the main case screen; tables and details open in a side panel on click. Each graph has a one-line plain caption (e.g. "₹1,00,000 left the victim and reached 6 accounts in 3 steps; ₹18,000 is still traceable in 2 accounts"). Default shows only the victim's trail; "Show more" expands step by step. Big nodes with icons and plain labels ("Victim", "Suspected mule", "Cash withdrawn", "Statement missing"); legend always visible. Clicking shows a plain explanation first, technical detail below.
- **Guided flow:** step bar 1 Complaint → 2 Upload statements → 3 See the money trail → 4 Website & numbers → 5 Report & requests, one clear action per step.
- **Plain language:** "Money moved out within 22 minutes", not "dwell time < 60 min"; jargon (UTR, VPA, ASN, RDAP) always explained on hover/tap.
- **Hindi/English toggle** (fixed translations, not AI); regional languages later.
- **Large buttons and text, high contrast**, works on basic monitors and projectors, mouse/touch/keyboard.
- **Few choices per screen:** thresholds, allocation methods and extra views under "Advanced".
- **Clear status and error messages** that say what to do next.
- **Safe by default:** nothing deleted or sent by mistake; drafts say DRAFT.
- **Built-in help:** "How to read this graph" card, printable one-page quick guide.
- **Offline and modest-PC friendly;** print-ready graph pages with caption, legend and case reference.
- **Accessibility:** never colour alone; readable fonts; visible focus; screen-reader labels; consistent layout.
- **No-scroll pages:** every screen fits one window (target 1366×768 minimum; also check 1920×1080 and a projector). One purpose per page (Dashboard, Case Intake, Money Trail, Digital Intelligence, Timeline, Evidence, Request Drafts, Case Report). Dashboard cards show top 3–5 items with "View all →" to a full page. Long lists paginated (e.g. 10 rows + search), never scrolled. Graphs pan/zoom inside their canvas. Account, transaction, domain and IP details open on their own page with "← Back" restoring view and filters. Forms split into steps. Report and request previews page by page. Breadcrumbs on every page. Fallback: at 150% browser zoom or small laptops content may scroll rather than be cut off.
- **Usability test before the demo:** a non-technical person must find where the money went and generate a draft without help; fix where they get stuck and mention it in the pitch.

### Money Trail Explorer: four synchronised views
One underlying investigation graph, four display modes sharing the same case data, evidence and filters. Switching views never changes or invents a relationship or amount.

| View | Purpose | Version | Notes |
|---|---|---|---|
| 1. Layered directed graph (**default**) | Trace money movement | V1 | Victim on the left, accounts by hop depth (L1, L2, L3…), arrows, amount and time on each edge |
| 2. Sankey flow | Splits and merges | V2 | Edge width = actual traced amount; loops (round-tripping) excluded with a note pointing to view 1 or 4 |
| 3. Chronological timeline | Time order and replay | V2 (with Fraud Replay) | Original time, UTC and zone; financial + digital events; observed vs assumed times marked |
| 4. Force-directed relationship graph | Links across accounts, UPI IDs, phones, domains, IPs, cases | V1 basic, V2 cross-case | Weak infrastructure links visibly separated from strong identifier matches |

- **Nodes:** distinct shape + icon + label for victim, mule account, normal account, cash-out, unresolved, UPI ID, phone, domain, IP. Never colour alone.
- **Edges:** solid = Confirmed/Strong; dashed = Probable/Possible; dotted to a "?" node = unresolved; thin grey labelled "weak" = weak infrastructure coincidence. Arrows and ₹ amount labels on money edges. Legend always visible and exported.
- **Interactions:** view switcher (layered graph default); filters (hop level, risk band, date range, link class) and selection preserved across views; click account → transactions; click edge → UTR/RRN, statement, page, row, evidence, link class; search and isolate; expand neighbourhood; progressive expansion and clustering for large cases; export current view (PNG/PDF) with legend, case reference, filters and generation time.
- **Stack:** Cytoscape.js (layered via dagre, force-directed), Apache ECharts (Sankey), React + TypeScript (timeline, replay, switcher), NetworkX (backend). All views render from the same case-graph API response.

### Link strength in the entity graph
- **Strong:** same UTR; same VPA or phone number; same unusual name-server pair; same certificate SAN list; same analytics or verification ID.
- **Weak:** same Cloudflare or shared-hosting IP; same big registrar. Never treated as proof.

---

## 9. Suggested tech stack

| Need | Tools |
|---|---|
| PDF and Excel parsing | pdfplumber, camelot, tabula-py, pandas, openpyxl; Tesseract or PaddleOCR for scans |
| Fuzzy name matching | rapidfuzz |
| Graph analysis | NetworkX (Neo4j optional for cross-case) |
| RDAP / WHOIS | whoisit, ipwhois, python-whois |
| DNS | dnspython |
| Certificate Transparency | crt.sh JSON API |
| ASN / IP data | Team Cymru, RIPEstat, IPinfo or MaxMind GeoLite2 |
| Tor / proxy flags | Tor Project exit list, AbuseIPDB |
| Registrable domain | tldextract (Public Suffix List) |
| Lookalike domains | dnstwist (generate + resolve only) |
| Backend / storage | FastAPI; SQLite or PostgreSQL |
| Graph UI | Cytoscape.js, vis-network or React Flow |
| Reports | WeasyPrint or ReportLab (PDF), openpyxl (Excel) |

---

## 10. Key domain knowledge (short reference)

- **Indian rails:**
    - UPI and IMPS: instant, 24x7, 12-digit RRN
    - NEFT: half-hourly batches, 16-character UTR
    - RTGS: real-time, minimum ₹2 lakh, 22-character UTR
    - IFSC: 11 characters (4-letter bank code + 0 + 6-character branch)
    - VPA: a UPI ID such as name@bank
    - Statements have a transaction date and a value date, which can differ
- **Laundering stages:** placement (victim pays) → layering (mule hops, splits, merges) → integration (cash-out via ATM, AePS, cheque, crypto P2P, gold, gift cards).
- **Mule types:** complicit or recruiter; rented or sold account; unwitting (fake job); fake-KYC or synthetic; business or current account. Layers: L1 receives from victims, L2/L3 receive from mules.
- **Internet basics:**
    - IPv4 is 32-bit, IPv6 128-bit; CIDR blocks
    - Private ranges (10/8, 172.16/12, 192.168/16) and CGNAT (100.64/10) have no public attribution
    - IANA → RIRs (APNIC for India; IRINN is India's national registry) → ISPs
    - ASN and BGP show which network announces an IP
    - Mobile CGNAT shares one IPv4 address among many subscribers, so identification needs **IP + port + exact timestamp + time zone**
- **Domains:**
    - registry (e.g. NIXI for .in) → registrar → reseller → registrant
    - RDAP (JSON) replaced WHOIS for gTLDs; most personal data is redacted since GDPR
    - Signals: newly registered domains, 1-year registrations, `clientHold` status, low TTL / fast flux
    - Lookalikes: typosquatting, combosquatting, homoglyphs / punycode (xn--)
- **Certificates:** almost all phishing sites use free DV certificates, so the padlock proves nothing. Certificate Transparency logs (RFC 6962) are public and append-only; crt.sh reveals subdomains, sibling domains and an issuance timeline. Wildcard certificates hide subdomain names.
- **Attribution ladder:** indicator → infrastructure owner (public) → customer account at the provider → subscriber / payer (legal process) → person (investigation and court). JaanchMitra works on the first two rungs and drafts requests for the next two.
- **Time:** IST = UTC+05:30 with no daylight saving; foreign logs may use DST. Use ISO 8601 (`2026-11-21T14:02:37+05:30`). Many statements are date-only. CERT-In requires clocks synced to NIC/NPL NTP servers.
- **Evidence handling:**
    - SHA-256 hash of every input
    - raw lookup responses saved with time and source
    - derived data kept separate from raw data
    - audit log (chain of custody)
    - reproducible reports (record tool version and thresholds)
    - confidence labels: confirmed / probable / possible
- **Indian legal framework** (orientation only, not legal advice; verify section numbers):
    - BNSS 2023 (replaced the CrPC on 1 July 2024): s.94 notices to produce records, s.106 seizure / freezing
    - BNS 2023: s.318 cheating, s.319 cheating by personation, s.111 organised crime
    - IT Act 2000: s.66C, s.66D, s.79
    - IT Intermediary Rules 2021
    - BSA 2023 s.63: electronic records certificate
    - PMLA 2002 and FIU-IND
    - DPDP Act 2023
    - CERT-In April 2022 directions: logs kept 180 days in India; VPN, cloud and data-centre providers keep subscriber records 5 years; incidents reported within 6 hours
    - Institutions: I4C, NCRP / 1930, CFCFRMS (holding defrauded money between banks)
    - Foreign providers may need MLAT or their law-enforcement portals
- **A lawful request contains:**
    1. case / FIR / NCRP reference and legal provision
    2. recipient: nodal officer, or the abuse / law-enforcement desk
    3. exact identifiers: account, IFSC, UTR/RRN, VPA, domain, IP + port, timestamp + zone
    4. the specific records wanted
    5. a preservation request and deadline
    6. the issuing officer's details

    The tool fills 1–5; the officer signs and sends.

---

## 11. Judging plan (target 9.5+ on every criterion)

| Criterion | How we reach 9.5+ |
|---|---|
| Fit with the problem statement | Show each problem-statement item next to the feature that covers it, live in the demo |
| Technical depth | Tamper-evident log, three tracing methods, scored link strength, own test-data generator with measured accuracy |
| How usable it is for police | Hold-priority list, automatic routing, request deadline tracking, offline mode, helplines at the right moment |
| Novelty | The features in section 6, especially the recoverable-money priority list and the money/domain link |
| Feasibility | Tested on 5+ bank layouts, offline cache, automated tests, a backup demo recording |
| Demo impact | "Watch the money move" replay + the phone number that links the mule chain to the phishing site |

**Five-minute demo story:** enter the victim UTR → mule chain traced, accounts ranked by recoverable money → replay the money moving → open the phishing domain (RDAP, DNS, CT, hosting) → the phone number or UPI ID on the site matches a mule's VPA → "Why linked?" path → one-click case report and request drafts, addressed automatically → 20 seconds on what we deliberately don't do (no freezing, no subscriber data, no scanning, AI never decides).

---

## 12. Prep-time priorities
1. Build all 13 solutions plus the novelty features, within scope.
2. Make the parser robust: create synthetic statements in 4–5 bank layouts and test on all of them (the final may bring unseen files).
3. Plant mule chains in our own data and measure detection accuracy; put the numbers on a slide.
4. Automated tests and the balance check so late changes don't silently break parsing.
5. Pre-cache all lookups; rehearse the demo; keep a backup recording.

## 13. Known risks
- PDF table extraction breaking on unusual layouts → per-bank parsers plus the manual column-mapping fallback.
- Live lookups rate-limited or blocked on venue Wi-Fi → offline cache.
- Graph becoming an unreadable hairball → victim subgraph by default, left-to-right by hop depth, expand on click; edge width = amount, node colour = risk band.

## 14. Open questions
- Does R4C allow code written before the final?
- Exact statement layouts and banks in the sample data
- Does the victim complaint include UPI IDs and phone numbers as well as the UTR?
- How many domains and IPs are in the sample, and are any already offline?

## 15. What I may ask you (the AI) next
- Detailed technical knowledge needed before building (libraries, data models, algorithms, API usage)
- Help structuring the action-plan deck, wireframes and HTML prototype
- Code for the parser, rule engine, tracer, enrichment layer, entity graph, reports and request templates
- Generating synthetic test statements with planted mule chains
- Pitch script and likely judge questions

Always keep to the hard rules in section 4.
