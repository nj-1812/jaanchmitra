# Backend (planned)

Python + FastAPI + Pydantic, `Decimal` for all money, SQLite for the offline demo.

Planned modules under `app/`: `ingestion/` (PDF/Excel parsers, common schema, balance check, SHA-256), `rules/` (mule rule engine), `trail/` (UTR/RRN tracer, FIFO/LIFO/proportional/LIBR), `intel/` (passive RDAP, DNS, CT, ASN with offline cache), `graph/` (entity graph, correlation, Why-Linked), `vault/` (hash-chained audit log). Tests in `tests/` with pytest.

The deterministic logic already prototyped in `prototype/js/lib/` is the reference behaviour to port.
