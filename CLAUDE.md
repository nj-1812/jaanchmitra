# Instructions for AI coding assistants working on JaanchMitra

Before changing anything, read `docs/JaanchMitra_Guardrails.md` and `docs/JaanchMitra_Project_Context.md`. Their rules are fixed; ask the team before changing any design decision.

Key rules:
- No AI/ML decisions inside the app. All flags, scores, traces, links and money figures come from deterministic functions in `prototype/js/lib/` (later `backend/app/`), each with a written reason and evidence pointer.
- Never hard-code a computed figure in the UI; compute it from the case data with the lib functions, and cover it with a test in `prototype/tests/`.
- Passive intelligence only; never add code that scans, probes, crawls or connects to suspect infrastructure.
- Fictional data only (203.0.113.0/24, 198.51.100.0/24, `.example` domains, +91 90000 0000x phones, "Bank A"…). No government/police logos, emblems or official names.
- UI: no-scroll pages that fit 1366×768, graph-first, three languages (English, Hindi default, Hinglish) — add every new string to all three in js/i18n.js, plain language, never colour alone.
- Do not claim a feature works unless it has been run and tested.
