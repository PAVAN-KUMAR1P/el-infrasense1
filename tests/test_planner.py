"""District budget planner: spends within budget, only on real shortages, and no single item dominates."""
import json, random, re, shutil, subprocess
import pytest
from conftest import ROOT
D = json.loads((ROOT / "dashboard" / "data.json").read_text(encoding="utf8"))
JS = (ROOT / "dashboard" / "app.js").read_text(encoding="utf8")

def test_weights_reach_the_dashboard():
    P = D["planner"]; ids = {f["id"] for f in D["features"]}
    assert set(re.findall(r'\{f:"(\w+)",en:', JS)) == set(P) <= ids
    assert not P["police_stations_per_lakh"]["on"] and all(v["w"] > 0 for v in P.values())
    assert "Kodagu" in P["irrigated_share_pct"]["skip"]

@pytest.mark.skipif(not shutil.which("node"), reason="node not installed")
def test_share_out_rules(tmp_path):
    fn = re.search(r"function shareOut\(.*?return\{units,spent\}\}", JS, re.S).group(0); rnd = random.Random(1)
    cases = [[[dict(w=rnd.choice([0, .5, 1, 1.7]), gap=rnd.choice([0, .1, .4, .9]), cost=rnd.choice([.3, 2, 15, 60, 400]), need=rnd.choice([0, .5, 7, 300, 90000])) for _ in range(8)], rnd.choice([0, 50, 500, 10000, 900000])] for _ in range(300)]
    (tmp_path / "t.js").write_text(fn + ";console.log(JSON.stringify(" + json.dumps(cases) + ".map(([i,b])=>shareOut(i,b))))", encoding="utf8")
    out = json.loads(subprocess.run(["node", str(tmp_path / "t.js")], capture_output=True, text=True, check=True).stdout)
    for (items, B), r in zip(cases, out):
        assert r["spent"] <= B + 1e-6 and abs(sum(u * i["cost"] for u, i in zip(r["units"], items)) - r["spent"]) < 1e-6
        for u, i in zip(r["units"], items):
            assert u <= i["need"] + 1e-9
            if i["w"] == 0 or i["gap"] == 0: assert u == 0
