"""
Statement linker (POC): turns parsed statements into a case the JaanchMitra engine can trace.

For every debit row in one statement it looks for the matching credit row in another statement:
  1. same UTR/RRN and same amount in both statements          -> link class "confirmed"
  2. otherwise same amount, receiver row has no RRN, and the
     two times are within 5 minutes (closest one wins)          -> "probable"
  3. otherwise, if the narration names a counterparty account
     (XXXXXX1234 or a UPI ID) we have no statement for          -> receiver added as "statement missing"
  4. otherwise the money went to an outside party (shop, supplier, cash)
Credit rows that nobody's debit explains came from outside parties.
"""
from __future__ import annotations

import re
from datetime import datetime
from decimal import Decimal

PROBABLE_MAX_SECONDS = 300
CASH_RE = re.compile(r"\b(ATM WDL|CASH WDL|CHQ SELF)", re.I)
ACCT_TAG_RE = re.compile(r"XXXXXX(\d{4})")
VPA_RE = re.compile(r"\b([a-z0-9.\-_]+)@([a-z0-9]+)\b", re.I)


def rail_of(narration: str) -> str:
    if CASH_RE.search(narration):
        return "CASH"
    head = narration.split("/")[0].upper()
    for r in ("UPI", "IMPS", "NEFT", "RTGS"):
        if head.startswith(r):
            return r
    return "OTHER"


def counterparty_tag(narration: str):
    """A counterparty account named in the narration: ('acct', last4) or ('vpa', id) or None."""
    m = ACCT_TAG_RE.search(narration)
    if m:
        return ("acct", m.group(1))
    m = VPA_RE.search(narration)
    if m:
        return ("vpa", m.group(0).lower())
    return None


def link_statements(statements: list, complaint: dict) -> dict:
    accounts, by_number = [], {}
    for s in statements:
        aid = "N" + (s.account_number or s.file)
        by_number[s.account_number] = aid
        accounts.append({"id": aid, "masked": "****" + (s.account_number or "????")[-4:], "bank": s.bank or "Unknown",
                         "ifsc": s.ifsc, "vpa": None, "role": "account", "holder": {"en": "Unknown", "hi": "अज्ञात", "hl": "Unknown"},
                         "openingBalance": int(Decimal(s.opening_balance or "0")),
                         "statement": {"available": True, "file": s.file, "sha256": s.sha256, "period": None}})

    def ref(s, r):
        return {"file": s.file, "page": r["page"], "row": r["row"], "rrn": r["rrn"], "time": r["datetime"]}

    credits = [(s, r) for s in statements for r in s.rows if r["direction"] == "CR"]
    used = set()
    txns, missing = [], {}

    for s in statements:
        sender_id = by_number[s.account_number]
        for r in s.rows:
            if r["direction"] != "DR":
                continue
            amount = Decimal(r["amount"])
            rail = rail_of(r["narration"])
            tx = {"id": f"T{len(txns) + 1}", "from": sender_id, "to": None, "amount": int(amount), "rail": rail,
                  "time": r["datetime"], "senderRow": ref(s, r), "receiverRow": None, "narration": r["narration"]}
            if rail != "CASH":
                match = None
                if r["rrn"]:
                    for (s2, r2) in credits:
                        if s2 is not s and id(r2) not in used and r2["rrn"] == r["rrn"] and Decimal(r2["amount"]) == amount:
                            match = (s2, r2); break
                if match is None:
                    best = None
                    t0 = datetime.fromisoformat(r["datetime"])
                    for (s2, r2) in credits:
                        if s2 is s or id(r2) in used or r2["rrn"] or Decimal(r2["amount"]) != amount:
                            continue
                        gap = (datetime.fromisoformat(r2["datetime"]) - t0).total_seconds()
                        if -60 <= gap <= PROBABLE_MAX_SECONDS and (best is None or abs(gap) < best[0]):
                            best = (abs(gap), s2, r2)
                    if best:
                        match = (best[1], best[2])
                if match:
                    used.add(id(match[1]))
                    tx["to"] = by_number[match[0].account_number]
                    tx["receiverRow"] = ref(match[0], match[1])
                else:
                    tag = counterparty_tag(r["narration"])
                    if tag:
                        last4 = tag[1] if tag[0] == "acct" else (re.search(r"(\d{4})@", tag[1]).group(1) if re.search(r"(\d{4})@", tag[1]) else tag[1])
                        mid = "U" + last4
                        if mid not in missing:
                            missing[mid] = {"id": mid, "masked": "****" + last4[-4:], "bank": "Unknown", "ifsc": None,
                                            "vpa": tag[1] if tag[0] == "vpa" else None, "role": "account",
                                            "holder": {"en": "Unknown", "hi": "अज्ञात", "hl": "Unknown"}, "openingBalance": None,
                                            "statement": {"available": False, "file": None, "period": None}}
                        tx["to"] = mid
            txns.append(tx)

    for s, r in credits:
        if id(r) in used:
            continue
        txns.append({"id": f"T{len(txns) + 1}", "from": None, "to": by_number[s.account_number], "amount": int(Decimal(r["amount"])),
                     "rail": rail_of(r["narration"]), "time": r["datetime"], "senderRow": None, "receiverRow": ref(s, r),
                     "narration": r["narration"]})

    victim = next((t for t in txns if t["senderRow"] and t["senderRow"]["rrn"] == complaint["victim_rrn"]), None)
    return {
        "case": {"id": "POC", "victimTxnId": victim["id"] if victim else None,
                 "title": {"en": "POC synthetic case", "hi": "POC कृत्रिम केस", "hl": "POC synthetic case"}},
        "accounts": accounts + list(missing.values()),
        "transactions": txns,
    }
