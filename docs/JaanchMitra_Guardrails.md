# JaanchMitra — Scope and AI Guardrails (non-negotiable)

These rules override every feature idea, prompt or code suggestion. If a proposal conflicts with any line below, the proposal is dropped, not the rule.

## A. Problem-statement scope (PS05 "out of scope")
1. No access to real bank systems. No freezing, holding or blocking of accounts by the app.
2. No subscriber, login, KYC or other non-public records without legal process. The app only drafts requests; an authorised officer issues them manually.
3. No active scanning or probing of third-party servers. Allowed sources only:
   - RDAP / WHOIS lookups
   - DNS resolution through public resolvers
   - Certificate Transparency logs (crt.sh)
   - passive-DNS databases
   - public lists (Tor exit list, IFSC dataset)
   - the sample data provided

   **Specifically forbidden:**
   - port scans
   - connecting to the suspect server to read its TLS certificate (use CT logs instead)
   - JARM/JA3 or any server fingerprinting
   - crawling or loading the suspect website to extract analytics IDs (use sample data or existing third-party archives only)
   - repeatedly querying the suspect's own name servers to watch for changes (use passive-DNS history)
   - any login attempt, form submission or brute force against suspect infrastructure

## B. AI boundary inside the app
1. **AI never makes an investigative decision.** Every flag, risk score, trace hop, relationship, confidence class, ranking and anomaly comes from deterministic, documented rules in code.
2. **No trained ML model** decides or scores mule accounts. Anomaly statistics, if used, are labelled as secondary signals and never the sole reason for a flag.
3. **The LLM is optional and limited to one job:** turning already-computed facts into readable summary text.
   - It receives only structured facts from the case graph, never raw evidence to "interpret".
   - Its output is labelled "AI-written summary — verify before use" and is editable.
   - It cannot create entities, links, scores or conclusions, and its text never feeds back into the case graph.
   - The app works fully with the LLM switched off. This is the default for the demo.
4. **Nothing is sent automatically.** Requests, reports and advisories are drafts until a human officer approves and issues them outside the app.
5. **A human approves every action.** The tool suggests, ranks and drafts; the investigator and supervisor decide.
6. **No identity claims.** The app never names or implies a person from an IP, domain, geolocation or shared infrastructure. Geolocation is always labelled "indicative network location" with its source.
7. **No recovery guarantees.** Money figures are analytical estimates under stated allocation assumptions (FIFO / LIFO / proportional / LIBR), never a promise that money can be recovered.
8. **No invented data.** Missing timestamps, statements or links stay marked as unknown or unresolved; nothing is guessed or filled in silently.
9. **Synthetic or self-generated data only.** No real personal data.

## C. AI boundary in how the team builds
1. **AI tools may help write code, but the team owns every design decision.** Rules, thresholds, confidence classes and allocation methods are chosen and documented by the team.
2. **Every module must be understood by at least one team member** who can explain it to judges without notes, with no "the AI wrote it" answers.
3. **Nothing is claimed as working unless the team has tested it.** Every feature is labelled fully implemented, partial, demo-level, planned or not implemented.
4. **No fabricated numbers.** Accuracy, speed and coverage figures come only from actual test runs on the held-out synthetic dataset.
5. **Nothing gets built until the team asks.** AI assistants review, plan and draft documents unless explicitly told to build.

## D. Quick check before adding any feature
Ask these five questions. A "yes" to any of them means the feature is redesigned or dropped:
1. Does it touch a real bank system or freeze anything?
2. Does it obtain non-public data without legal process?
3. Does it connect to, scan or crawl the suspect's servers?
4. Does an AI or ML model decide, score or link anything?
5. Does it send anything, or state a person's identity or a guaranteed recovery?

**Defining principle:** every finding must have a reason; every relationship must have evidence; every decision must remain human.
