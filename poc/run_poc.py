"""
JaanchMitra proof-of-concept benchmark.

Pipeline per synthetic scenario:
  generate statements (4 bank layouts, known answers)
  -> parse (Python)  -> link by UTR/RRN (Python)
  -> trace + rules + allocation (the same JS engine the prototype uses)
  -> compare every result with the ground truth

Seeds 1-5 were used while building (development set). Seeds 201-230 are a HELD-OUT set that was
never used to choose rules or thresholds; only held-out numbers are reported as results.
(An earlier run on seeds 101-130 exposed a bug in the test-data generator — zero-rupee split
transfers — which was fixed in generate.py only; no JaanchMitra code or threshold was changed.
A fresh, never-run seed range was then used for the reported results.)
Run on 201-230 then showed a real engine gap: no time tolerance when ordering hops, so minute-precision
statements could drop a hop. A 2-minute tolerance was added (prototype/js/lib/trace.js, rules.js) and the
results on 301-330 then showed a second engine gap: when two branches merged into one account (fan-in), the tracer
used the first-found arrival instead of the earliest. Fixed in trace.js; reported results come from another fresh,
never-run range (401-430). All earlier runs are kept in results.json.

Usage:  python poc/run_poc.py            (writes poc/results/results.json and prototype/poc/results.js)
"""
import json
import statistics
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
sys.path.insert(0, str(ROOT / "synthetic_data"))

from app.ingestion.parser import parse_statement  # noqa: E402
from app.linking import link_statements            # noqa: E402
from generate import generate                       # noqa: E402

WORK = Path("/tmp/jaanchmitra_poc")
DEV_SEEDS = list(range(1, 6))
HELD_OUT_SEEDS = list(range(401, 431))


def run_seed(seed):
    out = WORK / f"seed_{seed}"
    truth = generate(seed, out)
    complaint = json.loads((out / "complaint.json").read_text())

    t0 = time.perf_counter()
    statements = [parse_statement(out / "statements" / f) for f in sorted(truth["expected_rows"])]
    parse_s = time.perf_counter() - t0

    # Parser accuracy: every field of every row must match the known answer
    by_layout = defaultdict(lambda: [0, 0])
    acct_ok = 0
    bal_rows = bal_pass = 0
    for st in statements:
        exp = truth["expected_rows"][st.file]
        got = [(r["datetime"], r["direction"], r["amount"], r["balance"], r["rrn"]) for r in st.rows]
        want = [(r["datetime"], r["direction"], r["amount"], r["balance"], r["rrn"]) for r in exp["rows"]]
        ok = sum(1 for a, b in zip(got, want) if a == b) if len(got) == len(want) else 0
        by_layout[exp["layout"]][0] += ok
        by_layout[exp["layout"]][1] += len(want)
        acct_ok += st.account_number == truth["accounts"][exp["account"]]["number"]
        bal_rows += st.balance_check["rows"]
        bal_pass += st.balance_check["passed"]

    t1 = time.perf_counter()
    case = link_statements(statements, complaint)
    link_s = time.perf_counter() - t1
    case_path = out / "case.json"
    case_path.write_text(json.dumps(case))
    res = json.loads(subprocess.check_output(["node", str(ROOT / "poc" / "engine_runner.js"), str(case_path)]))

    # Map engine account ids back to ground-truth accounts
    num_to_truth = {a["number"]: aid for aid, a in truth["accounts"].items()}
    last4_to_truth = {a["last4"]: aid for aid, a in truth["accounts"].items()}

    def to_truth(eid):
        if eid is None:
            return None
        return num_to_truth.get(eid[1:]) if eid.startswith("N") else last4_to_truth.get(eid[1:])

    found = {(to_truth(e["from"]), to_truth(e["to"]), e["amount"]): e["cls"] for e in res["edges"]}
    planted = {(e["from"], e["to"], e["amount"]): e["expected_class"] for e in truth["fraud_edges"]}
    edges_found = sum(1 for k in planted if k in found)
    class_ok = sum(1 for k, c in planted.items() if found.get(k) == c)
    extra_edges = sum(1 for k in found if k not in planted)

    tp = fp = fn = tn = 0
    errors = []
    for r in res["rules"]:
        tid = to_truth(r["account"])
        role = truth["accounts"][tid]["role"]
        positive = role in ("mule", "cashout")
        if positive and r["suspected"]: tp += 1
        elif positive: fn += 1; errors.append({"seed": seed, "type": "missed", "role": role, "score": r["score"], "hits": r["hits"]})
        elif r["suspected"]: fp += 1; errors.append({"seed": seed, "type": "false_flag", "kind": truth["accounts"][tid]["kind"], "score": r["score"], "hits": r["hits"]})
        else: tn += 1

    conserved = all(
        t["estTraceable"] + t["unresolved"] + t["withdrawn"] == t["victimLoss"] == truth["victim_loss"]
        for t in res["totals"].values())

    return {
        "seed": seed, "statements": len(statements), "rows": sum(len(s.rows) for s in statements),
        "parser_by_layout": {k: v for k, v in by_layout.items()}, "account_numbers_ok": acct_ok,
        "balance_rows": bal_rows, "balance_pass": bal_pass,
        "edges_planted": len(planted), "edges_found": edges_found, "class_ok": class_ok, "extra_edges": extra_edges,
        "tp": tp, "fp": fp, "fn": fn, "tn": tn, "errors": errors, "conserved": conserved,
        "victim_found": case["case"]["victimTxnId"] is not None,
        "parse_s": parse_s, "link_s": link_s, "engine_ms": res["engineMs"],
    }


def summarise(results):
    agg = lambda k: sum(r[k] for r in results)
    layouts = defaultdict(lambda: [0, 0])
    for r in results:
        for k, (ok, n) in r["parser_by_layout"].items():
            layouts[k][0] += ok; layouts[k][1] += n
    tp, fp, fn, tn = agg("tp"), agg("fp"), agg("fn"), agg("tn")
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn) if tp + fn else 0
    return {
        "scenarios": len(results),
        "statements": agg("statements"), "rows": agg("rows"),
        "parser_row_accuracy": {k: {"ok": v[0], "total": v[1], "pct": round(100 * v[0] / v[1], 2)} for k, v in sorted(layouts.items())},
        "parser_row_accuracy_all": round(100 * sum(v[0] for v in layouts.values()) / sum(v[1] for v in layouts.values()), 2),
        "account_numbers_ok": agg("account_numbers_ok"),
        "balance_continuity_pct": round(100 * agg("balance_pass") / agg("balance_rows"), 2),
        "victim_txn_found": sum(r["victim_found"] for r in results),
        "trace_recall_pct": round(100 * agg("edges_found") / agg("edges_planted"), 2),
        "edges_planted": agg("edges_planted"), "edges_found": agg("edges_found"),
        "link_class_accuracy_pct": round(100 * agg("class_ok") / agg("edges_planted"), 2),
        "extra_edges": agg("extra_edges"),
        "detection": {"tp": tp, "fp": fp, "fn": fn, "tn": tn, "precision_pct": round(100 * precision, 2), "recall_pct": round(100 * recall, 2),
                      "f1_pct": round(100 * (2 * precision * recall / (precision + recall) if precision + recall else 0), 2),
                      "false_positive_rate_pct": round(100 * fp / (fp + tn), 2) if fp + tn else 0},
        "money_conserved_scenarios": sum(r["conserved"] for r in results),
        "errors": [e for r in results for e in r["errors"]],
        "timing": {"median_parse_s_per_scenario": round(statistics.median(r["parse_s"] for r in results), 3),
                   "median_link_s": round(statistics.median(r["link_s"] for r in results), 4),
                   "median_engine_ms": round(statistics.median(r["engine_ms"] for r in results), 2)},
    }


PREV = ROOT / "poc" / "results" / "earlier_runs.json"
EARLIER = json.loads(PREV.read_text()) if PREV.exists() else []


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    dev = [run_seed(s) for s in DEV_SEEDS]
    held = [run_seed(s) for s in HELD_OUT_SEEDS]
    report = {"generated_at": time.strftime("%Y-%m-%d %H:%M:%S %z"), "thresholds": "defaults in prototype/js/lib/rules.js (not tuned on held-out)",
              "development": summarise(dev), "held_out": summarise(held),
              "held_out_seeds": [HELD_OUT_SEEDS[0], HELD_OUT_SEEDS[-1]],
              "earlier_runs": EARLIER}
    out_dir = ROOT / "poc" / "results"
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "results.json").write_text(json.dumps(report, indent=2))
    (ROOT / "prototype" / "poc").mkdir(exist_ok=True)
    (ROOT / "prototype" / "poc" / "results.js").write_text("// Generated by poc/run_poc.py — do not edit by hand.\nwindow.JM_POC = " + json.dumps(report) + ";\n")
    h = report["held_out"]
    print(json.dumps({k: h[k] for k in ("scenarios", "statements", "rows", "parser_row_accuracy_all", "balance_continuity_pct",
                                         "trace_recall_pct", "link_class_accuracy_pct", "extra_edges", "detection", "money_conserved_scenarios", "timing")}, indent=1))
    if h["errors"]:
        print("errors:", json.dumps(h["errors"][:10], indent=1))


if __name__ == "__main__":
    main()
