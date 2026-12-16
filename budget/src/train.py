"""Train and test the district growth model and the state total built from it.  python budget/src/train.py"""
import json, warnings; warnings.filterwarnings("ignore")
from pathlib import Path
import joblib, numpy as np, pandas as pd
from sklearn.base import clone
from sklearn.ensemble import ExtraTreesRegressor, GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import GroupKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
import statsmodels.formula.api as smf
B=Path(__file__).resolve().parents[1]; OUT=B/"outputs"; (B/"models").mkdir(exist_ok=True)
D=pd.read_csv(OUT/"district_growth_dataset.csv"); g=D.groupby("period")
for c,n in {"total_pc_real":"b_total","education_pc_real":"b_edu","medical_health_pc_real":"b_health","other_pc_real":"b_other","income_pc_start_real":"income"}.items():
    l=np.log(D[c]); D[n]=l-l.groupby(D.period).transform("mean")          # relative to the average district in that period
D["log_pop"]=np.log(D.population); SC=[c for c in D if c.startswith("score_") and c!="score_overall"]
for c in SC: D["r_"+c]=D[c]-g[c].transform("mean")
BUD=["b_total","b_edu","b_health","b_other"]; CTX=["income","log_pop"]+["r_"+c for c in SC]; ALL=BUD+CTX
T=D[D.growth_real_pct.notna()].reset_index(drop=True); F=D[D.growth_real_pct.isna()].reset_index(drop=True)
MODELS={"ridge":make_pipeline(StandardScaler(),RidgeCV(np.logspace(0,4,30))),
 "random_forest":RandomForestRegressor(400,min_samples_leaf=5,max_features=.5,random_state=42,n_jobs=2),
 "extra_trees":ExtraTreesRegressor(400,min_samples_leaf=5,max_features=.5,random_state=42,n_jobs=2),
 "gradient_boosting":GradientBoostingRegressor(n_estimators=150,learning_rate=.03,max_depth=2,subsample=.7,min_samples_leaf=8,random_state=42)}
y=T.growth_vs_state_pts; res=[]; P={}
def splits(kind):
    if kind=="new period": return [(np.where(T.period!=p)[0],np.where(T.period==p)[0]) for p in T.period.unique()]
    return list(GroupKFold(5).split(T,y,T.district))
for kind in("new period","new districts"):
    rows={"baseline: grows like the state":np.zeros(len(T))}
    for fs,cols in {"budget + district profile":ALL,"district profile only":CTX,"budget only":BUD}.items():
        for n,m in MODELS.items():
            p=np.zeros(len(T))
            for a,b in splits(kind): p[b]=clone(m).fit(T.loc[a,cols],y[a]).predict(T.loc[b,cols])
            rows[f"{n} | {fs}"]=p
    for n,p in rows.items():
        res.append((kind,n,np.abs(p-y).mean(),np.median(np.abs(p-y)),1-((y-p)**2).sum()/(y**2).sum(),pd.Series(p).corr(y,method="spearman") if p.std() else np.nan)); P[kind,n]=p
R=pd.DataFrame(res,columns=["test","model","mae_points","median_error_points","skill_vs_baseline","rank_correlation"]).round(3); R.to_csv(OUT/"district_model_scores.csv",index=False)
# state: total of all districts. Each period predicted from the others.
w=T.gddp_start_real_lakh; s=[]
for p in T.period.unique():
    i=T.period==p; tr=T[~i]; act=T[i].state_growth_real_pct.iloc[0]; base=tr.drop_duplicates("period").state_growth_real_pct.mean()
    pr={n:np.average(clone(m).fit(tr[ALL],tr.growth_real_pct).predict(T.loc[i,ALL]),weights=w[i]) for n,m in MODELS.items()}
    s.append({"period":p,"actual_state_growth":act,"baseline_average_of_other_periods":base,**pr})
ST=pd.DataFrame(s); e={c:(ST[c]-ST.actual_state_growth).abs().mean() for c in ST.columns[2:]}; ST=pd.concat([ST,pd.DataFrame([{"period":"MEAN ERROR (points)",**e}])]); ST.round(2).to_csv(OUT/"state_model_scores.csv",index=False)
# does more budget go with faster growth? (district and period effects, errors grouped by district)
E=[]
for lab,f in {"between districts, controlling for income and size":"growth_vs_state_pts ~ b_total + income + log_pop + C(period)","within the same district over time":"growth_vs_state_pts ~ b_total + income + C(period) + C(district)"}.items():
    for nm,dd in {"all districts":T,"without Bengaluru Urban":T[T.district!="Bengaluru Urban"]}.items():
        m=smf.ols(f,dd).fit(cov_type="cluster",cov_kwds={"groups":dd.district.astype("category").cat.codes}); k=np.log(1.1)
        lo,hi=m.conf_int().loc["b_total"]; E.append((lab,nm,m.params.b_total*k,lo*k,hi*k,m.pvalues.b_total,int(m.nobs)))
E=pd.DataFrame(E,columns=["comparison","sample","growth_change_pts_for_10pct_more_budget","ci95_low","ci95_high","p_value","rows"]).round(3); E.to_csv(OUT/"budget_effect.csv",index=False)
# final models + 2024-25 estimate with a range from errors on held-out periods
best=R[(R.test=="new period")&~R.model.str.startswith("baseline")&R.model.str.endswith("budget + district profile")].sort_values("mae_points").iloc[0].model
mn=best.split(" | ")[0]; fin=clone(MODELS[mn]).fit(T[ALL],y); rec=T.drop_duplicates("period").state_growth_real_pct
err=y-P["new period",best]; q10,q90=np.quantile(err,[.1,.9]); state=float(rec.mean())
bl=R[(R.test=="new period")&R.model.str.startswith("baseline")].mae_points.iloc[0]; beats=bool(R[(R.test=="new period")&(R.model==best)].mae_points.iloc[0]<bl)
F["predicted_vs_state_pts"]=fin.predict(F[ALL]); F["low"],F["high"]=F.predicted_vs_state_pts+q10,F.predicted_vs_state_pts+q90
F["predicted_growth_pct"]=state+F.predicted_vs_state_pts
F[["district","total_pc_real","budget_vs_state_avg","score_overall","predicted_vs_state_pts","low","high","predicted_growth_pct"]].round(2).sort_values("predicted_vs_state_pts",ascending=False).to_csv(OUT/"prediction_2024_25.csv",index=False)
joblib.dump({"model":fin,"features":ALL,"target":"district real growth minus state growth (points a year)","state_trend_pct":state,"error_range_80pct":[float(q10),float(q90)],"beats_baseline_on_new_period":beats},B/"models/district_growth_model.joblib")
json.dump({"best_model":mn,"rows":len(T),"districts":int(T.district.nunique()),"periods":int(T.period.nunique()),"state_trend_pct":round(state,2),"beats_baseline_on_new_period":beats},open(OUT/"summary.json","w"),indent=1)
# second target: the development score itself at the end of the period (baseline: score stays the same)
V=[]; DEV={}
for tgt,extra in {"score_overall":"b_total","score_education":"b_edu","score_healthcare":"b_health"}.items():
    T["cur"]=T[tgt]; y2=T["next_"+tgt]-T[tgt]; cs={"own score + budget":["cur",extra,"income"],"own score only":["cur","income"],"everything":["cur"]+ALL}
    for kind in("new period","new districts"):
        V.append((tgt,kind,"baseline: score stays the same",y2.abs().mean()))
        V.append((tgt,kind,"baseline: average change of other periods",np.abs(np.concatenate([(y2.iloc[b]-y2.iloc[a].mean()).values for a,b in splits(kind)])).mean()))
        for cn,cols in cs.items():
            for n in("ridge","extra_trees"):
                p=np.zeros(len(T))
                for a,b in splits(kind): p[b]=clone(MODELS[n]).fit(T.loc[a,cols],y2[a]).predict(T.loc[b,cols])
                V.append((tgt,kind,f"{n} | {cn}",np.abs(p-y2).mean())); DEV[tgt,kind,n,cn]=p-y2
    m=smf.ols(f"y2 ~ cur + {extra} + C(period) + C(district)",T.assign(y2=y2)).fit(cov_type="cluster",cov_kwds={"groups":T.district.astype("category").cat.codes}); k=np.log(1.1); lo,hi=m.conf_int().loc[extra]
    E.loc[len(E)]=(f"{tgt.replace('score_','')} score, same district over time (change in score points)","all districts",m.params[extra]*k,lo*k,hi*k,m.pvalues[extra],int(m.nobs))
V=pd.DataFrame(V,columns=["target","test","model","mae_points"]).round(3); V.to_csv(OUT/"development_score_model_scores.csv",index=False); E.round(3).to_csv(OUT/"budget_effect.csv",index=False)
# main model: development score one period ahead, for each district and (population-weighted) for the state
DC=["cur","b_total","income"]; T["cur"]=T.score_overall; y2=T.next_score_overall-T.score_overall; p=np.zeros(len(T)); p0=np.zeros(len(T)); rows=[]
for a,b_ in splits("new period"): p[b_]=clone(MODELS["ridge"]).fit(T.loc[a,DC],y2[a]).predict(T.loc[b_,DC]); p0[b_]=y2.iloc[a].mean()
for per,i in T.groupby("period").groups.items():
    ww=T.population[i]; av=lambda v:np.average(v,weights=ww)
    rows.append({"period":per,"district_error_model":np.abs(p[i]-y2[i]).mean(),"district_error_same_score":y2[i].abs().mean(),"district_error_average_change":np.abs(p0[i]-y2[i]).mean(),"state_score_start":av(T.cur[i]),"state_score_actual_next":av(T.next_score_overall[i]),"state_score_predicted":av(T.cur[i]+p[i])})
DS=pd.DataFrame(rows).round(2); DS.to_csv(OUT/"development_model_by_period.csv",index=False)
dev=clone(MODELS["ridge"]).fit(T[DC],y2); er=y2-p; lo_,hi_=np.quantile(er,[.1,.9]); F["cur"]=F.score_overall; F["pred"]=F.cur+dev.predict(F[DC])
se=(DS.state_score_actual_next-DS.state_score_predicted).abs().max(); sn=float(np.average(F.cur,weights=F.population)); sp=float(np.average(F.pred,weights=F.population))
co=dict(zip(DC,(dev[-1].coef_/dev[0].scale_))); up=co["b_total"]*np.log(1.1)
F["score_low"],F["score_high"]=F.pred+lo_,F.pred+hi_
F[["district","score_overall","pred","score_low","score_high","total_pc_real","budget_vs_state_avg"]].rename(columns={"score_overall":"score_now","pred":"score_predicted_next"}).round(2).sort_values("score_predicted_next",ascending=False).to_csv(OUT/"development_prediction_next.csv",index=False)
joblib.dump({"model":dev,"features":DC,"target":"change in fixed-scale development score by the next period","error_range_80pct":[float(lo_),float(hi_)]},B/"models/district_development_model.joblib")
J=json.load(open(OUT/"summary.json")); J.update(dev_model="ridge",dev_mae=round(float(np.abs(p-y2).mean()),3),dev_baseline_same=round(float(y2.abs().mean()),3),dev_baseline_avg=round(float(np.abs(p0-y2).mean()),3),state_score_now=round(sn,1),state_score_next=round(sp,1),state_worst_error=round(float(se),1),score_points_for_10pct_more_budget=round(float(up),3)); json.dump(J,open(OUT/"summary.json","w"),indent=1)
if __name__=="__main__":
    print(DS.to_string()); print(J); print(pd.read_csv(OUT/"development_prediction_next.csv").to_string())
    print(V.pivot_table(index=["target","model"],columns="test",values="mae_points",sort=False).to_string()); print(E.tail(3).round(3).to_string())
    print(R.to_string());print(ST.round(2).to_string());print(E.to_string());print(mn,beats,state,q10,q90);print(F[["district","predicted_vs_state_pts","low","high"]].round(2).sort_values("predicted_vs_state_pts").to_string())
    print("state trend vs budget:",T.groupby("period")[["state_growth_real_pct"]].first().T.to_string()); x=T.groupby("district").growth_vs_state_pts; print("sd",y.std(),"share of var between districts",x.mean().var()/y.var())
