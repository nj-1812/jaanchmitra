"""
JaanchMitra synthetic statement generator (POC).

Creates a fictional fraud scenario with KNOWN answers:
  - one victim payment that is laundered through layers of mule accounts,
    split across accounts, partly cashed out, and partly sent to an account
    whose statement is NOT provided (an unresolved hop)
  - innocent accounts that look busy (shops, salaried people, a trader with
    large round amounts) which the rules must NOT flag
  - bank statements in four different layouts (two Excel, two PDF)

Everything is fictional: banks are "Bank A".."Bank E", account numbers are random,
no real person or institution is represented.

Usage:  python generate.py --seed 101 --out out/seed_101
Outputs: statements/*.xlsx|*.pdf, complaint.json, ground_truth.json
"""
import argparse
import json
import random
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path

from openpyxl import Workbook
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

IST = timezone(timedelta(hours=5, minutes=30))
BANKS = {
    "A": {"name": "Bank A", "layout": "XLSX_A", "ifsc": "BANKA0001"},
    "B": {"name": "Bank B", "layout": "XLSX_B", "ifsc": "BANKB0002"},
    "C": {"name": "Bank C", "layout": "PDF_C", "ifsc": "BANKC0003"},
    "D": {"name": "Bank D", "layout": "PDF_D", "ifsc": "BANKD0004"},
    "E": {"name": "Bank E", "layout": "PDF_C", "ifsc": "BANKE0005"},
}
PERIOD_START = datetime(2026, 11, 1, 0, 0, 0, tzinfo=IST)
FRAUD_DAY = datetime(2026, 11, 21, 10, 0, 0, tzinfo=IST)


@dataclass
class Account:
    id: str
    number: str
    bank: str
    role: str                 # victim | mule | cashout | missing | innocent
    opening: int = 0
    vpa: str | None = None
    has_statement: bool = True
    kind: str = ""            # for innocent accounts: shop | salary | trader
    txns: list = field(default_factory=list)

    @property
    def last4(self):
        return self.number[-4:]

    @property
    def ifsc(self):
        return BANKS[self.bank]["ifsc"] + self.number[-2:]


class Scenario:
    def __init__(self, seed):
        self.r = random.Random(seed)
        self.seed = seed
        self.accounts: dict[str, Account] = {}
        self.txns = []           # every money movement, with ground truth
        self.rrn_counter = self.r.randint(100000, 900000)
        self.acct_counter = 0

    # ---------- helpers ----------
    def new_account(self, role, bank=None, opening=0, has_statement=True, kind=""):
        self.acct_counter += 1   # unique even after unused accounts are dropped
        acct = Account(id=f"ACC{self.acct_counter:02d}", number=str(self.r.randint(10**11, 10**12 - 1)),
                       bank=bank or self.r.choice(list(BANKS)), role=role, opening=opening,
                       has_statement=has_statement, kind=kind)
        acct.vpa = f"user{acct.last4}@bank{acct.bank.lower()}"
        self.accounts[acct.id] = acct
        return acct

    def rrn(self, t):
        self.rrn_counter += 1
        return f"6{t.strftime('%y%j')}{self.rrn_counter:06d}"[:12]

    def move(self, t, src, dst, amount, rail, receiver_prints_rrn=True, external_name=None):
        """Record a transfer. src/dst may be None (outside party / cash)."""
        tx = {"id": f"X{len(self.txns) + 1:03d}", "time": t, "from": src.id if src else None,
              "to": dst.id if dst else None, "amount": int(amount), "rail": rail,
              "rrn": self.rrn(t) if rail != "CASH" else None,
              "receiver_prints_rrn": receiver_prints_rrn,
              "receiver_delay_s": self.r.randint(1, 90) if dst else 0,
              "external_name": external_name, "fraud": False}
        self.txns.append(tx)
        return tx

    def round_down(self, x, unit=1000):
        return int(x // unit * unit)

    # ---------- the fraud ----------
    def build_fraud(self):
        r = self.r
        victim = self.new_account("victim", opening=r.randint(3, 8) * 100000)
        l1 = self.new_account("mule", opening=r.choice([0, 0, r.randint(500, 4000)]))
        n2 = r.randint(2, 3)
        l2 = [self.new_account("mule", opening=r.choice([0, r.randint(300, 3000)])) for _ in range(n2)]
        l3 = [self.new_account("mule") for _ in range(r.randint(2, 3))]
        cash = [self.new_account("cashout") for _ in range(r.randint(1, 2))]
        missing = self.new_account("missing", has_statement=False)

        loss = r.choice([150000, 200000, 250000, 300000, 350000, 450000])
        t = FRAUD_DAY + timedelta(minutes=r.randint(5, 50), seconds=r.randint(0, 59))
        root = self.move(t, victim, l1, loss, "UPI")
        root["fraud"] = True
        self.victim_txn = root

        def split(total, k):
            cuts = sorted(r.sample(range(1, 10), k - 1))
            parts, prev = [], 0
            for c in cuts + [10]:
                parts.append(self.round_down(total * (c - prev) / 10))
                prev = c
            return parts

        def forward(src, amount_in, t_in, targets, keep_share):
            out_total = self.round_down(amount_in * (1 - keep_share))
            parts = split(out_total, len(targets))
            tt = t_in
            sent = []
            # Never create zero-rupee transfers when a small amount is split (unrealistic test data)
            pairs = [(dst, amt) for dst, amt in zip(targets, parts) if amt > 0]
            for dst, amt in pairs:
                tt = tt + timedelta(minutes=r.randint(1, 9), seconds=r.randint(0, 59))
                tx = self.move(tt, src, dst, amt, r.choice(["IMPS", "UPI", "IMPS"]),
                               receiver_prints_rrn=r.random() > 0.3)
                tx["fraud"] = True
                sent.append((dst, amt, tt))
            return sent

        # L1 -> L2
        recv = {}
        for dst, amt, tt in forward(l1, loss, t, l2, keep_share=0):
            recv.setdefault(dst.id, []).append((amt, tt))
        # L2 -> L3 (each L2 sends to 1-2 L3 accounts)
        recv3 = {}
        for a in l2:
            for amt, tt in recv[a.id]:
                targets = r.sample(l3, r.randint(1, min(2, len(l3))))
                for dst, a2, t2 in forward(a, amt, tt, targets, keep_share=r.choice([0, 0.02, 0.05])):
                    recv3.setdefault(dst.id, []).append((a2, t2))
        # L3 -> cash-out accounts, one L3 also sends part to the missing account
        sent_missing = False
        for a in l3:
            for amt, tt in recv3.get(a.id, []):
                targets = [r.choice(cash)]
                if not sent_missing:
                    targets.append(missing)
                    sent_missing = True
                forward(a, amt, tt, targets, keep_share=r.choice([0, 0.05, 0.1]))
        # Cash-out accounts withdraw most of what arrived
        for c in cash:
            arrived = [(tx["amount"], tx["time"]) for tx in self.txns if tx["to"] == c.id]
            total = sum(a for a, _ in arrived)
            last = max(tt for _, tt in arrived) if arrived else t
            left = self.round_down(total * r.choice([0.9, 0.95, 1.0]))
            while left > 0:
                chunk = min(left, r.choice([20000, 40000, 50000, 100000]))
                last = last + timedelta(minutes=r.randint(6, 25), seconds=r.randint(0, 59))
                self.move(last, c, None, chunk, "CASH")["fraud"] = True
                left -= chunk
        # A little unrelated noise in mule accounts (e.g. a mobile recharge) -> must not break tracing
        for m in [l1] + l2:
            if m.opening > 200:   # never spend more than the account holds (no impossible overdrafts)
                self.move(FRAUD_DAY - timedelta(days=r.randint(2, 9), hours=r.randint(1, 8)), m, None,
                          r.randint(99, min(499, m.opening - 50)), "UPI", external_name="RECHARGE")
        # Accounts created for a layer but never used by the money flow are not mules: drop them,
        # so the ground truth only labels accounts that really took part.
        used = {t["from"] for t in self.txns} | {t["to"] for t in self.txns}
        for aid in [a for a in self.accounts if a not in used]:
            del self.accounts[aid]

    # ---------- innocent look-alikes ----------
    def build_innocent(self):
        r = self.r
        for _ in range(r.randint(2, 3)):            # shops: many small credits, slow spending
            a = self.new_account("innocent", opening=r.randint(20, 60) * 1000, kind="shop")
            for _ in range(r.randint(25, 40)):
                t = PERIOD_START + timedelta(days=r.randint(0, 20), hours=r.randint(8, 21), minutes=r.randint(0, 59), seconds=r.randint(0, 59))
                self.move(t, None, a, r.randint(60, 2800), "UPI", external_name="CUSTOMER")
            for _ in range(r.randint(2, 4)):
                t = PERIOD_START + timedelta(days=r.randint(2, 20), hours=r.randint(10, 17), minutes=r.randint(0, 59))
                self.move(t, a, None, r.randint(4, 15) * 1000 + r.randint(0, 999), "NEFT", external_name="SUPPLIER")
        for _ in range(2):                           # salaried: one big credit, spread spending
            a = self.new_account("innocent", opening=r.randint(5, 30) * 1000, kind="salary")
            self.move(PERIOD_START + timedelta(hours=9, minutes=r.randint(0, 59)), None, a, r.randint(35, 70) * 1000, "NEFT", external_name="EMPLOYER")
            for _ in range(r.randint(8, 14)):
                t = PERIOD_START + timedelta(days=r.randint(1, 20), hours=r.randint(8, 22), minutes=r.randint(0, 59))
                self.move(t, a, None, r.randint(150, 4500), "UPI", external_name="SHOPPING")
        # trader: large round amounts in and out, but money stays for days (hard negative)
        a = self.new_account("innocent", opening=r.randint(1, 3) * 100000, kind="trader")
        for d in sorted(r.sample(range(1, 18), 3)):
            t = PERIOD_START + timedelta(days=d, hours=11, minutes=r.randint(0, 59))
            amt = r.choice([50000, 75000, 100000])
            self.move(t, None, a, amt, "RTGS" if amt >= 200000 else "NEFT", external_name="BUYER")
            self.move(t + timedelta(days=r.randint(2, 4), hours=r.randint(1, 5)), a, None, amt - r.choice([0, 5000, 10000]), "NEFT", external_name="WHOLESALER")

    # ---------- statements ----------
    def statement_rows(self, acct):
        """What the account's own statement shows, in time order, with running balance."""
        rows = []
        for tx in self.txns:
            if tx["from"] == acct.id:
                rows.append((tx["time"], "DR", tx, True))
            if tx["to"] == acct.id:
                rows.append((tx["time"] + timedelta(seconds=tx["receiver_delay_s"]), "CR", tx, False))
        rows.sort(key=lambda x: x[0])
        bal = acct.opening
        out = []
        for i, (t, d, tx, is_sender) in enumerate(rows):
            bal += tx["amount"] if d == "CR" else -tx["amount"]
            shows_rrn = tx["rrn"] if (is_sender or tx["receiver_prints_rrn"]) else None
            out.append({"time": t, "dir": d, "amount": tx["amount"], "balance": bal, "rrn": shows_rrn,
                        "narration": self.narration(tx, acct, d, shows_rrn), "txn": tx["id"]})
        return out

    def narration(self, tx, acct, d, rrn):
        other_id = tx["to"] if d == "DR" else tx["from"]
        other = self.accounts.get(other_id) if other_id else None
        if tx["rail"] == "CASH":
            return self.r.choice(["ATM WDL/ATM DEMO{:02d}".format(self.r.randint(1, 40)), "CASH WDL/BRANCH", "CHQ SELF WDL/{:06d}".format(self.r.randint(1, 999999))])
        tag = other.vpa if (other and tx["rail"] == "UPI") else ("XXXXXX" + other.last4 if other else tx["external_name"] or "OTHER")
        if tx["rail"] == "UPI":
            return f"UPI/{rrn or ''}/{tag}/{'Sent' if d == 'DR' else 'Received'}".replace("//", "/")
        if tx["rail"] == "IMPS":
            return f"IMPS/P2A/{rrn}/{tag}" if rrn else f"IMPS CREDIT/{tag}"
        return f"{tx['rail']}/{rrn or ''}/{tag}".replace("//", "/")


# ---------- writers for four layouts ----------
def inr(x):
    s = f"{Decimal(x):.2f}"
    whole, frac = s.split(".")
    neg = whole.startswith("-")
    whole = whole.lstrip("-")
    if len(whole) > 3:
        head, tail = whole[:-3], whole[-3:]
        groups = []
        while len(head) > 2:
            groups.insert(0, head[-2:])
            head = head[:-2]
        if head:
            groups.insert(0, head)
        whole = ",".join(groups) + "," + tail
    return ("-" if neg else "") + whole + "." + frac


def write_xlsx_a(acct, rows, path):
    wb = Workbook(); ws = wb.active; ws.title = "Statement"
    ws.append([f"{BANKS[acct.bank]['name']} — Account Statement (SYNTHETIC DEMO)"])
    ws.append([f"Account No: {acct.number}", f"IFSC: {acct.ifsc}"])
    ws.append(["Period: 01/11/2026 to 21/11/2026"])
    ws.append([])
    ws.append(["Txn Date", "Narration", "Chq./Ref.No.", "Value Dt", "Withdrawal Amt.", "Deposit Amt.", "Closing Balance"])
    for r in rows:
        ws.append([r["time"].strftime("%d/%m/%Y %H:%M:%S"), r["narration"], r["rrn"] or "",
                   r["time"].strftime("%d/%m/%y"), inr(r["amount"]) if r["dir"] == "DR" else "",
                   inr(r["amount"]) if r["dir"] == "CR" else "", inr(r["balance"])])
    wb.save(path)


def write_xlsx_b(acct, rows, path):
    wb = Workbook(); ws = wb.active; ws.title = "Txns"
    ws.append(["SYNTHETIC DEMO STATEMENT", BANKS[acct.bank]["name"]])
    ws.append(["A/C NO", acct.number])
    ws.append(["Opening Balance", float(acct.opening)])
    ws.append(["Tran Date", "Tran Time", "Particulars", "Ref No", "Amount", "Dr/Cr", "Balance"])
    for r in rows:
        ws.append([r["time"].strftime("%Y-%m-%d"), r["time"].strftime("%H:%M:%S"), r["narration"], r["rrn"] or "-",
                   float(r["amount"]), r["dir"], float(r["balance"])])
    wb.save(path)


def write_pdf(acct, rows, path, layout):
    styles = getSampleStyleSheet()
    small = styles["BodyText"].clone("small", fontSize=7.5, leading=9)
    doc = SimpleDocTemplate(str(path), pagesize=landscape(A4), leftMargin=24, rightMargin=24, topMargin=24, bottomMargin=24)
    title = Paragraph(f"<b>{BANKS[acct.bank]['name']}</b> — Statement of Account (SYNTHETIC DEMO)<br/>Account Number: {acct.number} &nbsp; IFSC: {acct.ifsc}", styles["BodyText"])
    if layout == "PDF_C":
        head = ["Date", "Description", "Ref No", "Debit", "Credit", "Balance"]
        body = [[r["time"].strftime("%d-%b-%Y %H:%M:%S"), Paragraph(r["narration"], small), r["rrn"] or "",
                 inr(r["amount"]) if r["dir"] == "DR" else "", inr(r["amount"]) if r["dir"] == "CR" else "", inr(r["balance"])] for r in rows]
        widths = [110, 300, 85, 80, 80, 90]
    else:  # PDF_D: minute precision, separate value date, balance with Cr/Dr suffix
        head = ["Txn Date", "Value Date", "Description", "Cheque/Ref No.", "Withdrawals", "Deposits", "Balance"]
        body = [[r["time"].strftime("%d/%m/%y %H:%M"), r["time"].strftime("%d/%m/%y"), Paragraph(r["narration"], small), r["rrn"] or "",
                 inr(r["amount"]) if r["dir"] == "DR" else "", inr(r["amount"]) if r["dir"] == "CR" else "",
                 inr(abs(r["balance"])) + (" Cr" if r["balance"] >= 0 else " Dr")] for r in rows]
        widths = [80, 60, 290, 85, 75, 75, 95]
    table = Table([head] + body, colWidths=widths, repeatRows=1)
    table.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.4, colors.grey), ("FONTSIZE", (0, 0), (-1, -1), 7.5),
                               ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    doc.build([title, Spacer(1, 8), table])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    generate(a.seed, Path(a.out))


def generate(seed, out: Path):
    sc = Scenario(seed)
    sc.build_fraud()
    sc.build_innocent()
    (out / "statements").mkdir(parents=True, exist_ok=True)
    expected = {}
    files = {}
    for acct in sc.accounts.values():
        if not acct.has_statement:
            continue
        rows = sc.statement_rows(acct)
        layout = BANKS[acct.bank]["layout"]
        ext = "xlsx" if layout.startswith("XLSX") else "pdf"
        fname = f"stmt_{acct.last4}_{BANKS[acct.bank]['name'].replace(' ', '')}.{ext}"
        path = out / "statements" / fname
        if layout == "XLSX_A":
            write_xlsx_a(acct, rows, path)
        elif layout == "XLSX_B":
            write_xlsx_b(acct, rows, path)
        else:
            write_pdf(acct, rows, path, layout)
        minute_only = layout == "PDF_D"
        expected[fname] = {"account": acct.id, "layout": layout, "rows": [{
            "datetime": (r["time"].replace(second=0) if minute_only else r["time"]).isoformat(),
            "direction": r["dir"], "amount": f"{r['amount']:.2f}", "balance": f"{r['balance']:.2f}", "rrn": r["rrn"]} for r in rows]}
        files[acct.id] = fname

    v = sc.victim_txn
    complaint = {"victim_rrn": v["rrn"], "amount": v["amount"], "time": v["time"].isoformat(),
                 "victim_account_last4": sc.accounts[v["from"]].last4}
    truth = {
        "seed": seed,
        "accounts": {a.id: {"number": a.number, "last4": a.last4, "bank": BANKS[a.bank]["name"], "role": a.role, "kind": a.kind,
                            "vpa": a.vpa, "ifsc": a.ifsc, "statement": files.get(a.id)} for a in sc.accounts.values()},
        "fraud_edges": [{"id": t["id"], "from": t["from"], "to": t["to"], "amount": t["amount"], "rrn": t["rrn"],
                         "expected_class": ("unresolved" if not sc.accounts[t["to"]].has_statement else "confirmed" if t["receiver_prints_rrn"] else "probable")}
                        for t in sc.txns if t["fraud"] and t["to"]],
        "victim_loss": v["amount"],
        "expected_rows": expected,
    }
    (out / "complaint.json").write_text(json.dumps(complaint, indent=2))
    (out / "ground_truth.json").write_text(json.dumps(truth, indent=2))
    return truth


if __name__ == "__main__":
    main()
