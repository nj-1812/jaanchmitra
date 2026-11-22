import json
import sys
from decimal import Decimal
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / "backend"), str(ROOT / "synthetic_data")]

from app.ingestion.parser import parse_amount, parse_datetime, parse_statement  # noqa: E402
from app.linking import link_statements, rail_of, counterparty_tag             # noqa: E402
from generate import generate                                                  # noqa: E402


@pytest.fixture(scope="module")
def scenario(tmp_path_factory):
    out = tmp_path_factory.mktemp("seed7")
    truth = generate(7, out)
    stmts = [parse_statement(out / "statements" / f) for f in sorted(truth["expected_rows"])]
    return out, truth, stmts


def test_indian_amounts_and_suffixes():
    assert parse_amount("1,00,000.00") == Decimal("100000.00")
    assert parse_amount("₹4,50,000") == Decimal("450000.00")
    assert parse_amount("76,000.00 Cr") == Decimal("76000.00")
    assert parse_amount("1,250.00 Dr") == Decimal("-1250.00")
    assert parse_amount("") is None and parse_amount("-") is None


def test_date_formats_are_read_as_ist():
    for text, iso in [("21/11/2026 10:24:31", "2026-11-21T10:24:31+05:30"), ("21-Nov-2026 10:24:31", "2026-11-21T10:24:31+05:30"),
                      ("21/11/26 10:24", "2026-11-21T10:24:00+05:30")]:
        dt, date_only = parse_datetime(text)
        assert dt.isoformat() == iso and not date_only
    dt, date_only = parse_datetime("2026-11-21", "10:24:31")
    assert dt.isoformat() == "2026-11-21T10:24:31+05:30"
    assert parse_datetime("21/11/2026")[1] is True  # date-only rows are marked, never given an invented time


def test_every_layout_parses_exactly(scenario):
    out, truth, stmts = scenario
    layouts = set()
    for st in stmts:
        exp = truth["expected_rows"][st.file]
        layouts.add(exp["layout"])
        got = [(r["datetime"], r["direction"], r["amount"], r["balance"], r["rrn"]) for r in st.rows]
        want = [(r["datetime"], r["direction"], r["amount"], r["balance"], r["rrn"]) for r in exp["rows"]]
        assert got == want, st.file
        assert st.account_number == truth["accounts"][exp["account"]]["number"]
        assert st.balance_check["passed"] == st.balance_check["rows"]
        assert len(st.sha256) == 64
    assert layouts == {"XLSX_A", "XLSX_B", "PDF_C", "PDF_D"}


def test_balance_check_catches_a_tampered_row(scenario):
    out, truth, stmts = scenario
    st = max(stmts, key=lambda s: len(s.rows))
    st.rows[3]["balance"] = f"{Decimal(st.rows[3]['balance']) + 1:.2f}"
    from app.ingestion.parser import check_balance
    check_balance(st)
    assert st.balance_check["passed"] < st.balance_check["rows"]


def test_linker_classes_match_ground_truth(scenario):
    out, truth, stmts = scenario
    case = link_statements(stmts, json.loads((out / "complaint.json").read_text()))
    assert case["case"]["victimTxnId"] is not None
    num = {a["number"]: aid for aid, a in truth["accounts"].items()}
    last4 = {a["last4"]: aid for aid, a in truth["accounts"].items()}
    tid = lambda e: None if e is None else (num.get(e[1:]) if e.startswith("N") else last4.get(e[1:]))
    by_key = {}
    for t in case["transactions"]:
        if t["from"] and t["to"]:
            cls = "unresolved" if t["receiverRow"] is None else ("confirmed" if t["receiverRow"]["rrn"] else "probable")
            by_key[(tid(t["from"]), tid(t["to"]), t["amount"])] = cls
    for e in truth["fraud_edges"]:
        assert by_key.get((e["from"], e["to"], e["amount"])) == e["expected_class"], e


def test_rail_and_counterparty_helpers():
    assert rail_of("ATM WDL/ATM DEMO01") == "CASH"
    assert rail_of("IMPS/P2A/626325240911/XXXXXX3321") == "IMPS"
    assert counterparty_tag("IMPS/P2A/626325240911/XXXXXX3321") == ("acct", "3321")
    assert counterparty_tag("UPI/626325240911/user2290@banka/Sent") == ("vpa", "user2290@banka")
    assert counterparty_tag("NEFT/626305240971/EMPLOYER") is None
