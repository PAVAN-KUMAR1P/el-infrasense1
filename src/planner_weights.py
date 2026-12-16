"""Learn how much each budget-planner item should count, from all districts over all years.

    python src/planner_weights.py      -> outputs/planner_weights.csv, outputs/planner_weights_test.csv

For each item: do districts with more of it have higher income, compared with districts of the same size,
population density and 2011 literacy, in the same year? Positive links raise the weight; none or negative do not.
The final weight is half learned and half equal, because these are links, not proof that building more causes development.
"""
from pathlib import Path
import numpy as np, pandas as pd
from features import load, build_features, impute
ROOT = Path(__file__).resolve().parents[1]
ITEMS = ["schools_per_lakh", "anganwadis_per_lakh", "rural_road_km_per_100km2", "highway_km_per_100km2",
         "piped_water_schemes_per_lakh", "police_stations_per_lakh", "irrigated_share_pct", "electricity_consumers_per_1000"]
OPTIONAL = ["police_stations_per_lakh"]      # a judgement, not a data result: public safety, sanctioned on crime and population norms

def table():
    df = load(ROOT / "data" / "all_parameters_combined.csv"); keys, Xr, _ = build_features(df); X = impute(keys, Xr)
    t = X[ITEMS + ["literacy_rate_2011"]].astype(float).copy()
    for c in ITEMS:
        if c != "irrigated_share_pct": t[c] = np.log(t[c].clip(lower=1e-6))
    t["pop"] = np.log(df.projected_population.astype(float)); t["density"] = t["pop"] - np.log(df.geographical_area_ha.astype(float))
    t["income"] = np.log(df.per_capita_income_current_rs.astype(float)); t["year"] = keys.year; t["district"] = keys.district
    return t[(t.district != "Bengaluru Urban")].dropna().reset_index(drop=True)      # the capital is too unlike the rest

def residuals(t, cols):
    d = t[cols + ["pop", "density", "literacy_rate_2011"]]; d = d - d.groupby(t.year).transform("mean")
    C = d[["pop", "density", "literacy_rate_2011"]].to_numpy()
    return {c: d[c].to_numpy() - C @ np.linalg.lstsq(C, d[c].to_numpy(), rcond=None)[0] for c in cols}

def links(t):
    r = residuals(t, ITEMS + ["income"]); return np.array([np.corrcoef(r[c], r["income"])[0, 1] for c in ITEMS])

def weights(r):
    on = np.array([i not in OPTIONAL for i in ITEMS]); p = np.clip(r, 0, None); return .5 + .5 * p / p[on].mean()

if __name__ == "__main__":
    t = table(); r = links(t); ds = t.district.unique(); rng = np.random.default_rng(42); g = {d: x for d, x in t.groupby("district")}
    b = np.array([links(pd.concat([g[d] for d in rng.choice(ds, len(ds))])) for _ in range(500)])
    ys = sorted(t.year.unique())
    out = pd.DataFrame({"item": ITEMS, "link_with_income": r, "low_80": np.quantile(b, .1, 0), "high_80": np.quantile(b, .9, 0), "share_positive": (b > 0).mean(0),
                        "first_3_editions": links(t[t.year.isin(ys[:3])]), "last_3_editions": links(t[t.year.isin(ys[3:])]), "weight": weights(r), "on_by_default": [i not in OPTIONAL for i in ITEMS]})
    out.round(3).to_csv(ROOT / "outputs" / "planner_weights.csv", index=False)
    # do the weights hold up? learn on 4/5 of districts, then see which weighting tracks income best in the rest
    S = []; on = [i for i, c in enumerate(ITEMS) if c not in OPTIONAL]
    for rep in range(40):
        for te in np.array_split(rng.permutation(ds), 5):
            a, z = t[~t.district.isin(te)], t[t.district.isin(te)]; w = weights(links(a)); m, s = a[ITEMS].mean(), a[ITEMS].std(); q = ((z[ITEMS] - m) / s).to_numpy()[:, on]
            y = z.income - z.groupby("year").income.transform("mean")
            S.append([np.corrcoef(q @ v, y)[0, 1] for v in (np.ones(len(on)), w[on], (w[on] - .5))])
    T = pd.DataFrame(S, columns=["equal", "half_learned_used", "fully_learned"]).mean().rename("correlation_with_income_in_unseen_districts").round(3)
    T.to_csv(ROOT / "outputs" / "planner_weights_test.csv"); print(out.round(2).to_string()); print(T)
