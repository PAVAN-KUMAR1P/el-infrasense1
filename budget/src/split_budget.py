"""Rule-based split of a state budget across the nine parameters.

    python budget/src/split_budget.py 412688          # total state budget in Rs crore, without debt repayment
    python budget/src/split_budget.py --page          # rebuild dashboard/budget.html

It is a transparent rule, not a trained model: the data shows no clear effect of spending on development.
1. Last known spending is raised by each parameter's own inflation = the cost of keeping today's services.
2. A protected part of that cost is always paid.
3. What is left goes to parameters in proportion to their size and how far their score is from 100.
4. No parameter may grow faster than a cap, because departments cannot spend sudden large increases well.
"""
import argparse, json, sys
from pathlib import Path
import numpy as np, pandas as pd
B=Path(__file__).resolve().parents[1]; ROOT=B.parent
NAMES=["Agriculture","Education","Healthcare","Industry","Roads","Digital","Human capital","Energy","Public amenities"]
SCORE=dict(zip(NAMES,["agriculture","education","healthcare","industry_economy","road_transport","digital_connectivity","human_capital","energy_environment","public_amenities"]))
SERIES={"Agriculture":"WPI primary articles","Education":"CPI India miscellaneous services","Healthcare":"CPI India miscellaneous services","Industry":"CPI Karnataka (general)","Roads":"WPI manufactured products","Digital":"CPI Karnataka (general)","Human capital":"CPI India miscellaneous services","Energy":"WPI fuel and power","Public amenities":"WPI manufactured products"}
PLAN_2026_27={"Agriculture":23970+22430,"Education":44054,"Healthcare":17731,"Roads":18123,"Energy":29902,"Public amenities":12926+12547}   # PRS, budget estimates
TOTAL_2024_25=343524; DEFAULTS=dict(total=412688,share=46.4,years=2,protect=95.0,need=1.0,cap=40.0)

def config():
    import build_dataset as b
    g=b.g[b.g.edition=="2024-25"]   # b.g holds score x population here
    inf=pd.read_csv(B/"raw/inflation_rates.csv").set_index("series")[["2022-23","2023-24","2024-25"]]
    st=pd.read_csv(B/"raw/state_sector_actuals.csv").groupby("parameter")["2024-25"].sum(); s=json.load(open(B/"outputs/summary.json"))
    e=pd.read_csv(B/"outputs/budget_effect.csv"); e=e[e.comparison.str.startswith("overall score")].iloc[0]
    P=[dict(name=n,spent=round(float(st[n]),1),score=round(float(g["score_"+SCORE[n]].sum()/g["pop"].sum()),1),
            inflation=round(float((np.prod(1+inf.loc[SERIES[n]]/100)**(1/3)-1)*100),1),plan=PLAN_2026_27.get(n)) for n in NAMES]
    return dict(params=P,defaults=DEFAULTS,now=s["state_score_now"],next=s["state_score_next"],err=s["state_worst_error"],
                effect=[float(e.ci95_low),s["score_points_for_10pct_more_budget"],float(e.ci95_high)])

def split(c,total,share=46.4,years=2,protect=95.0,need=1.0,cap=40.0,inflation=None):
    P=c["params"]; pool=total*share/100
    keep=[p["spent"]*(1+(inflation or {}).get(p["name"],p["inflation"])/100)**years for p in P]
    floor=[k*protect/100 for k in keep]; gap=[100-p["score"] for p in P]; mg=sum(gap)/len(gap)
    if pool<=sum(floor): a=[f*pool/sum(floor) for f in floor]; status="short"; left=0.0
    else:
        a=floor[:]; left=pool-sum(floor); top=[max(f,k*(1+cap/100)) for f,k in zip(floor,keep)]; w=[k*(x/mg)**need for k,x in zip(keep,gap)]
        for _ in range(60):
            o=[i for i in range(len(P)) if a[i]<top[i]-1e-9]
            if left<1e-6 or not o: break
            sw=sum(w[i] for i in o); used=0
            for i in o: d=min(left*w[i]/sw,top[i]-a[i]); a[i]+=d; used+=d
            left-=used
        status="ok" if left<1 else "capped"
    real=(sum(a)/sum(keep)-1)*100; r=np.log(max(sum(a)/sum(keep),1e-9))/np.log(1.1); x=[k*r for k in c["effect"]]
    return dict(pool=pool,keep=keep,alloc=a,status=status,unallocated=max(left,0.0),real_change_pct=real,score=c["next"]+x[1],low=c["next"]+min(x)-c["err"],high=c["next"]+max(x)+c["err"])

if __name__=="__main__":
    ap=argparse.ArgumentParser(); ap.add_argument("total",nargs="?",type=float,default=DEFAULTS["total"]); ap.add_argument("--page",action="store_true")
    for k,v in DEFAULTS.items():
        if k!="total": ap.add_argument("--"+k,type=float,default=v)
    z=vars(ap.parse_args()); page=z.pop("page"); c=config()
    if page:
        t=(B/"src/splitter_template.html").read_text(encoding="utf8"); (ROOT/"dashboard/budget.html").write_text(t.replace("__CONFIG__",json.dumps(c)),encoding="utf8"); print("wrote dashboard/budget.html")
    r=split(c,**z)
    d=pd.DataFrame([dict(parameter=p["name"],score=p["score"],spent_2024_25=p["spent"],cost_of_same_services=k,suggested=a,change_after_inflation_pct=(a/k-1)*100,share_pct=a/sum(r["alloc"])*100,planned_2026_27=p["plan"]) for p,k,a in zip(c["params"],r["keep"],r["alloc"])]).round(1)
    d.to_csv(B/"outputs/suggested_split.csv",index=False); print(d.to_string(index=False)); print({k:(round(v,1) if isinstance(v,float) else v) for k,v in r.items() if k not in("keep","alloc")})
