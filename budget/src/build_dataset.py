"""Build the district x period and state x year budget datasets.  python budget/src/build_dataset.py"""
import sys
from pathlib import Path
import numpy as np, pandas as pd, warnings; warnings.filterwarnings("ignore")
B=Path(__file__).resolve().parents[1]; ROOT=B.parent; OUT=B/"outputs"; OUT.mkdir(exist_ok=True)
sys.path.insert(0,str(ROOT/"src"))
from features import load,build_features,impute
Y=["2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25"]
# Year each edition's GDDP table describes. 2021-22 on is matched to published GSDP; the first two are inferred.
GFY={"2018-19":"2016-17","2019-20":"2017-18","2021-22":"2019-20","2022-23":"2021-22","2023-24":"2022-23","2024-25":"2023-24"}
infl=pd.read_csv(B/"raw/inflation_rates.csv").set_index("series")
def index_of(s):                       # price index, 2018-19 = 1
    v=[1.0]
    for y in Y[1:]: v.append(v[-1]*(1+infl.loc[s,y]/100))
    return dict(zip(Y,v))
P_KA=index_of("CPI Karnataka (general)")
M=lambda d:"Ballari+Vijayanagara" if d in("Ballari","Vijayanagara") else d   # district split in 2021: use one constant unit

# ---- GDDP with a price-ratio check ----
raw=load(ROOT/"data/all_parameters_combined.csv"); keys,Xr,meta=build_features(raw); X=impute(keys,Xr)
g=raw[["year","district","gddp_current_rs_lakh","gddp_constant_2011_12_rs_lakh","projected_population"]].copy()
g.columns=["edition","district","cur","con","pop"]
g[["cur","con","pop"]]=g[["cur","con","pop"]].astype(float); g["defl"]=g.cur/g.con; st=g.groupby("edition")[["cur","con"]].sum(); sd=st.cur/st.con
g["rel"]=g.defl/g.edition.map(sd); med=g.groupby("district").rel.transform("median")
g["flag"]=(g.rel/med-1).abs()>.10
q=g[g.flag].copy(); q["con_repaired"]=q.cur/(med[q.index]*q.edition.map(sd))
g.loc[q.index,"con"]=q.con_repaired
q.assign(con_original=q.cur/q.defl)[["edition","district","cur","con_original","con_repaired","rel"]].round(3).to_csv(OUT/"gddp_repairs.csv",index=False)

# ---- nine parameter scores on ONE fixed scale ----
lo,hi=X.quantile(.05),X.quantile(.95); S=(X.clip(lo,hi,axis=1)-lo)/(hi-lo)*100
for f,h in zip(meta.feature,meta.higher_is_better):
    if not h: S[f]=100-S[f]
PR=list(dict.fromkeys(meta.parameter)); sc=pd.DataFrame({"score_"+p:S[meta[meta.parameter==p].feature].mean(axis=1) for p in PR})
sc["score_overall"]=sc.mean(axis=1); sc=pd.concat([keys[["year","district"]].rename(columns={"year":"edition"}),sc],axis=1)
g=g.merge(sc,on=["edition","district"]); SC=[c for c in g if c.startswith("score_")]
g["unit"]=g.district.map(M); w=g["pop"]
for c in SC: g[c]=g[c]*w
u=g.groupby(["edition","unit"])[["cur","con","pop"]+SC].sum().reset_index()
for c in SC: u[c]/=u["pop"]
u["gddp_fy"]=u.edition.map(GFY)

# ---- budgets ----
b=pd.read_csv(B/"raw/district_sector_totals.csv"); eh=pd.read_csv(B/"raw/district_education_health_actual.csv")
lump=b[b.district=="Lumpsum"].set_index("budget_year").total_lakh
b=b[b.district!="Lumpsum"]; b["unit"]=b.district.map(M); b=b.groupby(["budget_year","unit"]).total_lakh.sum().reset_index()
eh=eh[eh.district!="Lumpsum"]; eh["unit"]=eh.district.map(M)
e=eh.groupby(["budget_year","sector","unit"]).allocation_lakh.sum().unstack("sector").reset_index(); b=b.merge(e,how="left",on=["budget_year","unit"])
# gap filling: each district's own sector share, linearly interpolated between the two real years
t=b.budget_year.map(Y.index)
for s in("education","medical_health"):
    sh=(b[s]/b.total_lakh); a=sh[b.budget_year=="2018-19"].set_axis(b.unit[b.budget_year=="2018-19"]); z=sh[b.budget_year=="2024-25"].set_axis(b.unit[b.budget_year=="2024-25"])
    est=b.total_lakh*(b.unit.map(a)+(b.unit.map(z)-b.unit.map(a))*t/6); b[s+"_status"]=np.where(b[s].notna(),"actual","estimated"); b[s]=b[s].fillna(est)
b["other"]=b.total_lakh-b.education-b.medical_health
# population by year (interpolated between editions)
pp=raw.assign(unit=raw.district.map(M)).groupby(["unit","year"]).projected_population.sum().unstack().reindex(columns=Y).interpolate(axis=1)
b["population"]=[pp.loc[r.unit,r.budget_year] for r in b.itertuples()]
for s in("total_lakh","education","medical_health","other"):
    n=s.replace("_lakh",""); b[n+"_pc_real"]=b[s]*1e5/b.population/b.budget_year.map(P_KA)      # Rs per person, 2018-19 prices
b.rename(columns={"unit":"district"}).round(3).to_csv(OUT/"district_year_budget.csv",index=False)

# ---- periods: budget years -> growth they could have influenced ----
PER=[("2019-20","2021-22",["2018-19","2019-20"],2),("2021-22","2022-23",["2020-21","2021-22"],2),("2022-23","2023-24",["2022-23"],1),("2023-24","2024-25",["2023-24"],1),("2024-25",None,["2024-25"],1)]
rows=[];prev=None
for e0,e1,bys,n in PER:
    A=u[u.edition==e0].set_index("unit"); d=pd.DataFrame(index=A.index)
    d["period"]=f"{GFY[e0]} to "+(GFY[e1] if e1 else "2024-25"); d["budget_years"]=" + ".join(bys); d["years"]=n
    if e1:
        Z=u[u.edition==e1].set_index("unit")
        d["growth_real_pct"]=((Z.con/A.con)**(1/n)-1)*100; d["growth_nominal_pct"]=((Z.cur/A.cur)**(1/n)-1)*100
        d["state_growth_real_pct"]=((Z.con.sum()/A.con.sum())**(1/n)-1)*100
        d["growth_vs_state_pts"]=d.growth_real_pct-d.state_growth_real_pct
        for c in SC: d["next_"+c]=Z[c]
        d["district_inflation_pct"]=(((Z.cur/Z.con)/(A.cur/A.con))**(1/n)-1)*100
    d["gddp_start_real_lakh"]=A.con; d["income_pc_start_real"]=A.con*1e5/A["pop"]; d["population"]=A["pop"]
    q_=b[b.budget_year.isin(bys)].groupby("unit")[["total_pc_real","education_pc_real","medical_health_pc_real","other_pc_real"]].mean(); d=d.join(q_)
    d["budget_vs_state_avg"]=d.total_pc_real/((q_.total_pc_real*A["pop"]).sum()/A["pop"].sum())
    d["real_budget_pc_growth_pct"]=((d.total_pc_real/prev)-1)*100 if prev is not None else np.nan
    prev=d.total_pc_real.copy(); rows.append(d.join(A[SC]).reset_index(names="district"))
D=pd.concat(rows,ignore_index=True); D.round(4).to_csv(OUT/"district_growth_dataset.csv",index=False)
if __name__=="__main__":
    print("repairs\n",pd.read_csv(OUT/"gddp_repairs.csv").to_string()); print(D.shape,D.isna().sum()[lambda x:x>0].to_dict())
    print(D.groupby("period")[["growth_real_pct","state_growth_real_pct","growth_vs_state_pts","district_inflation_pct","total_pc_real"]].agg(["mean","std","min","max"]).round(1).T.to_string())
    # gap-filling test: hide one real year and predict it from the other
    r=pd.read_csv(B/"raw/district_education_health_actual.csv"); T=pd.read_csv(B/"raw/district_sector_totals.csv").merge(r,on=["budget_year","district"]); T=T[T.district!="Lumpsum"]
    T["unit"]=T.district.map(M); T=T.groupby(["sector","budget_year","unit"])[["total_lakh","allocation_lakh"]].sum().reset_index(); T["pop"]=[pp.loc[x.unit,x.budget_year] for x in T.itertuples()]
    o=[]
    for s,k in T.groupby("sector"):
        for h in("2018-19","2024-25"):
            a=k[k.budget_year==h].set_index("unit"); z=k[k.budget_year!=h].set_index("unit"); tot=a.allocation_lakh.sum(); sh=z.allocation_lakh/z.total_lakh
            c={"by population":a["pop"]/a["pop"].sum()*tot,"by district's total budget (same % everywhere)":a.total_lakh/a.total_lakh.sum()*tot,"district's own sector share, scaled to state total":sh*a.total_lakh/(sh*a.total_lakh).sum()*tot}
            for n,p in c.items(): o.append((s,h,n,((p-a.allocation_lakh).abs()/a.allocation_lakh).mean()*100,((p-a.allocation_lakh).abs()/a.allocation_lakh).max()*100))
    o=pd.DataFrame(o,columns=["sector","hidden_year","method","mean_error_pct","worst_error_pct"]).round(1); o.to_csv(OUT/"gap_filling_test.csv",index=False); print(o.to_string())
