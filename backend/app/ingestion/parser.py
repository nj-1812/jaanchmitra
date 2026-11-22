"""
Bank statement parser (POC).

Turns PDF and Excel statements in different layouts into ONE common schema:
  datetime (ISO, IST), direction (DR/CR), amount, balance, UTR/RRN, narration
plus provenance (file, SHA-256, page, row) and a balance-continuity check.

Method (deterministic, no ML):
  1. Read every table row (openpyxl for .xlsx, pdfplumber tables for .pdf).
  2. Find the header row: the first row where >= 3 cells match known column names.
     Header rows repeated on later PDF pages are skipped.
  3. Map columns by synonyms (e.g. "Withdrawal Amt." / "Debit" / "Withdrawals" -> debit).
  4. Normalise values: Indian amounts (1,00,000.00), "Cr"/"Dr" balance suffixes,
     several date formats, separate date + time columns.
  5. Check balance continuity: previous balance + credit - debit must equal the printed balance.
Money uses Decimal, never float.
"""
from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass, field, asdict
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path

IST = timezone(timedelta(hours=5, minutes=30))

SYNONYMS = {
    "date": ["txn date", "date", "tran date", "transaction date", "posting date"],
    "time": ["tran time", "time", "txn time"],
    "narration": ["narration", "description", "particulars", "remarks", "details"],
    "ref": ["chq./ref.no.", "ref no", "cheque/ref no.", "ref", "reference", "utr", "ref no."],
    "debit": ["withdrawal amt.", "debit", "withdrawals", "withdrawal", "dr amount"],
    "credit": ["deposit amt.", "credit", "deposits", "deposit", "cr amount"],
    "amount": ["amount", "txn amount"],
    "drcr": ["dr/cr", "type", "cr/dr"],
    "balance": ["closing balance", "balance", "running balance"],
    "value_date": ["value dt", "value date"],
}
DATE_FORMATS = ["%d/%m/%Y %H:%M:%S", "%d-%b-%Y %H:%M:%S", "%d/%m/%y %H:%M", "%d/%m/%Y %H:%M", "%Y-%m-%d %H:%M:%S",
                "%d-%m-%Y %H:%M:%S", "%d/%m/%Y", "%d-%b-%Y", "%d/%m/%y", "%Y-%m-%d"]
RRN_RE = re.compile(r"(?<!\d)(\d{12})(?!\d)")
ACCT_RE = re.compile(r"(?:account\s*(?:no\.?|number)|a/c\s*no\.?)\s*[:\-]?\s*(\d{9,18})", re.I)
IFSC_RE = re.compile(r"IFSC\s*[:\-]?\s*([A-Z]{4}0[A-Z0-9]{6})")
BANK_RE = re.compile(r"\b(Bank [A-Z])\b")


@dataclass
class Row:
    page: int
    row: int
    datetime: str
    date_only: bool
    direction: str
    amount: str
    balance: str | None
    rrn: str | None
    narration: str


@dataclass
class Statement:
    file: str
    sha256: str
    layout: str
    bank: str | None
    account_number: str | None
    ifsc: str | None
    opening_balance: str | None
    rows: list = field(default_factory=list)
    balance_check: dict = field(default_factory=dict)
    warnings: list = field(default_factory=list)

    def to_dict(self):
        d = asdict(self)
        return d


def sha256_of(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def clean(v) -> str:
    if v is None:
        return ""
    return re.sub(r"\s+", " ", str(v).replace("\n", " ")).strip()


def match_header(cells):
    """Return {field: column index} if this row looks like a header row."""
    mapping = {}
    for i, c in enumerate(cells):
        key = clean(c).lower()
        for fld, names in SYNONYMS.items():
            if key in names and fld not in mapping:
                mapping[fld] = i
                break
    return mapping if len(mapping) >= 3 and "balance" in mapping else None


def parse_amount(v) -> Decimal | None:
    s = clean(v)
    if s in ("", "-", "—"):
        return None
    sign = 1
    m = re.search(r"\b(Cr|Dr)\.?$", s, re.I)
    if m:
        sign = -1 if m.group(1).lower() == "dr" else 1
        s = s[: m.start()].strip()
    s = s.replace("₹", "").replace(",", "").replace("INR", "").strip()
    try:
        return Decimal(s).quantize(Decimal("0.01")) * sign
    except InvalidOperation:
        return None


def parse_datetime(date_v, time_v=None):
    """Returns (aware datetime in IST, date_only flag). Times without a zone are taken as IST."""
    if isinstance(date_v, datetime):
        dt = date_v
        text = None
    else:
        text = clean(date_v)
        if time_v not in (None, ""):
            text = text + " " + clean(time_v)
        dt = None
        for fmt in DATE_FORMATS:
            try:
                dt = datetime.strptime(text, fmt)
                break
            except ValueError:
                continue
        if dt is None:
            return None, False
    date_only = text is not None and not re.search(r"\d{1,2}:\d{2}", text)
    return dt.replace(tzinfo=IST), date_only


def read_tables(path: Path):
    """Yield (page, row_number, cells, all_text) for every table row in the file."""
    if path.suffix.lower() in (".xlsx", ".xlsm"):
        from openpyxl import load_workbook
        wb = load_workbook(path, read_only=True, data_only=True)
        ws = wb.worksheets[0]
        rows = list(ws.iter_rows(values_only=True))
        text = "\n".join(" ".join(clean(c) for c in r if c is not None) for r in rows[:10])
        for i, r in enumerate(rows, start=1):
            yield 1, i, list(r), text
    elif path.suffix.lower() == ".pdf":
        import pdfplumber
        with pdfplumber.open(path) as pdf:
            text = pdf.pages[0].extract_text() or ""
            for p_i, page in enumerate(pdf.pages, start=1):
                for table in page.extract_tables():
                    for r_i, r in enumerate(table, start=1):
                        yield p_i, r_i, r, text
    else:
        raise ValueError(f"Unsupported file type: {path.suffix}")


def parse_statement(path, column_map: dict | None = None) -> Statement:
    """Parse one statement. column_map lets an officer map columns by hand when detection fails."""
    path = Path(path)
    st = Statement(file=path.name, sha256=sha256_of(path), layout="unknown", bank=None, account_number=None, ifsc=None, opening_balance=None)
    header = column_map
    header_sig = None
    for page, rno, cells, text in read_tables(path):
        if st.account_number is None:
            m = ACCT_RE.search(text); st.account_number = m.group(1) if m else None
            m = IFSC_RE.search(text); st.ifsc = m.group(1) if m else None
            m = BANK_RE.search(text); st.bank = m.group(1) if m else None
        h = match_header(cells)
        if h:
            if header is None:
                header = h
                header_sig = "|".join(clean(c).lower() for c in cells if c)
                st.layout = header_sig
            continue  # header rows (including repeats on later pages) are not data
        if header is None:
            continue
        get = lambda f: cells[header[f]] if f in header and header[f] < len(cells) else None
        dt, date_only = parse_datetime(get("date"), get("time") if "time" in header else None)
        if dt is None:
            continue  # not a transaction row (totals, blank lines)
        debit, credit = parse_amount(get("debit")), parse_amount(get("credit"))
        if "amount" in header and "drcr" in header:
            amt = parse_amount(get("amount"))
            if clean(get("drcr")).upper().startswith("D"):
                debit, credit = amt, None
            else:
                debit, credit = None, amt
        if not debit and not credit:
            st.warnings.append(f"page {page} row {rno}: no amount")
            continue
        direction = "DR" if debit else "CR"
        amount = debit if debit else credit
        narration = clean(get("narration"))
        ref = clean(get("ref"))
        rrn = ref if RRN_RE.fullmatch(ref or "") else None
        if rrn is None:
            m = RRN_RE.search(narration)
            rrn = m.group(1) if m else None
        bal = parse_amount(get("balance"))
        st.rows.append(Row(page=page, row=rno, datetime=dt.isoformat(), date_only=date_only, direction=direction,
                           amount=f"{amount:.2f}", balance=f"{bal:.2f}" if bal is not None else None, rrn=rrn, narration=narration))
    st.rows = [asdict(r) for r in st.rows]
    check_balance(st)
    return st


def check_balance(st: Statement):
    rows = st.rows
    if not rows or rows[0]["balance"] is None:
        st.balance_check = {"rows": len(rows), "passed": 0, "failed_rows": [], "applicable": False}
        return
    first = rows[0]
    amt = Decimal(first["amount"])
    opening = Decimal(first["balance"]) - (amt if first["direction"] == "CR" else -amt)
    st.opening_balance = f"{opening:.2f}"
    prev = opening
    passed, failed = 0, []
    for r in rows:
        amt = Decimal(r["amount"])
        expected = prev + (amt if r["direction"] == "CR" else -amt)
        if r["balance"] is not None and Decimal(r["balance"]) == expected:
            passed += 1
        else:
            failed.append({"page": r["page"], "row": r["row"]})
        prev = Decimal(r["balance"]) if r["balance"] is not None else expected
    st.balance_check = {"rows": len(rows), "passed": passed, "failed_rows": failed, "applicable": True}
