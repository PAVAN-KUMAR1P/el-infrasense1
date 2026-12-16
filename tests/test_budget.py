"""Budget module: typed-in figures add up, and the splitter obeys its own rules."""
import json, re, shutil, subprocess, sys
import pandas as pd, pytest
from conftest import ROOT
B = ROOT / "budget"; sys.path.insert(0, str(B / "src"))
import split_budget as sb
C = json.loads(re.search(r"const C=(\{.*?\});\n", (ROOT / "dashboard" / "budget.html").read_text(encoding="utf8")).group(1))
CASES = [dict(total=t, protect=p, need=n, cap=c) for t in (0, 250000, 412688, 700000) for p in (50, 95, 100) for n in (0, 1, 4) for c in (5, 40)]

def test_district_budgets_match_printed_totals():
    t = pd.read_csv(B / "raw" / "district_sector_totals.csv").groupby("budget_year").total_lakh.sum()
    s = pd.read_csv(B / "raw" / "panchayat_sector_totals.csv")
    for y in t.index: assert abs(t[y] - s[y].sum()) < 1

@pytest.mark.parametrize("k", CASES)
def test_rules(k):
    r = sb.split(C, **k)
    assert abs(sum(r["alloc"]) + r["unallocated"] - r["pool"]) < 1
    for a, b in zip(r["alloc"], r["keep"]):
        assert a <= max(b * (1 + k["cap"] / 100), b * k["protect"] / 100) + 1
        if r["status"] != "short": assert a >= b * k["protect"] / 100 - 1
    assert r["low"] <= r["score"] <= r["high"]

def test_weaker_areas_rise_faster():
    r = sb.split(C, 412688, cap=100); rise = {p["name"]: (a / b, p["score"]) for p, a, b in zip(C["params"], r["alloc"], r["keep"])}
    o = sorted(rise.values(), key=lambda v: v[1]); assert all(x[0] >= y[0] - 1e-9 for x, y in zip(o, o[1:]))

@pytest.mark.skipif(not shutil.which("node"), reason="node not installed")
def test_page_and_python_agree(tmp_path):
    js = re.search(r"function split\(c,o\).*?high:[^\n]*\}\}", (ROOT / "dashboard" / "app.js").read_text(encoding="utf8"), re.S).group(0)
    (tmp_path / "p.js").write_text("const C=" + json.dumps(C) + ";\n" + js + "\nmodule.exports={split,C}", encoding="utf8")
    full = [{**sb.DEFAULTS, **k} for k in CASES]
    (tmp_path / "r.js").write_text("const {split,C}=require('./p.js');console.log(JSON.stringify(" + json.dumps(full) + ".map(o=>split(C,o))))", encoding="utf8")
    out = json.loads(subprocess.run(["node", str(tmp_path / "r.js")], capture_output=True, text=True, check=True).stdout)
    for k, j in zip(full, out):
        r = sb.split(C, **k); assert r["status"] == j["status"] and abs(r["score"] - j["score"]) < 1e-6
        assert all(abs(x - y) < 0.01 for x, y in zip(r["alloc"], j["alloc"]))
