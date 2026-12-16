# InfraSense: full project summary

InfraSense scores how developed each of Karnataka's 31 districts is, explains why, predicts what comes next, and suggests how to spend a budget.

The charts are in `docs/images/` (1600 px wide, ready to drop into slides).

**Contents:** 1 Dataset · 2 System design · 3 How the score works · 4 ML training · 5 ML results · 6 Budget models · 7 APIs and database · 8 Website · 9 What it tells us · 10 Limits · 11 Slides for the PPT · 12 Viva questions · 13 Tools

---

## 1. Dataset

### Main dataset: district development

| Item | Detail |
|---|---|
| Source | *Karnataka at a Glance*, Directorate of Economics and Statistics, Government of Karnataka |
| Editions | 2018-19, 2019-20, 2021-22, 2022-23, 2023-24, 2024-25 (2020-21 was not available) |
| Size | 184 rows, one per district per edition (30 districts in the first two, 31 after Vijayanagara was formed) |
| Used for the score | 36 indicators in 9 parameters |
| Missing values | 57 of 6,624 cells, filled with the district's own middle value, then the year's middle value |
| Checks | District sums compared with printed state totals; most columns are within 1%. In a random check of 30 cells, 25 could be located and all 25 matched |

| Parameter | Indicators |
|---|---|
| Agriculture (4) | Net irrigated area, cropping intensity, food-grain output, milk production |
| Education (5) | School enrolment, schools, primary pupil-teacher ratio, literacy rate, engineering students |
| Healthcare (2) | Children immunised, measles vaccine coverage |
| Industry and economy (6) | Factories, factory workers, small-scale units, bank branches, bank deposits, credit-deposit ratio |
| Roads and transport (4) | Highways and district roads, rural roads, habitations with all-weather road, railway line |
| Digital connectivity (4) | Mobile, internet, landlines, post offices |
| Human capital (3) | Non-farm workers, full-year workers, female literacy (all Census 2011) |
| Energy and environment (3) | Electricity use, electricity connections, forest cover |
| Public amenities (5) | Anganwadis, drinking water, police stations, ration shops, piped water schemes |

### Budget dataset

| Data | Source |
|---|---|
| District budgets, 2018-19 to 2024-25 | Karnataka Finance Department, District Sector volumes (panchayat money only). 220 rows, 0 mismatches with printed totals |
| State spending by sector | PRS Legislative Research, CAG |
| Inflation | RBI, Economic Survey |
| District GDP | Karnataka at a Glance |

District education and medical health budgets are actual for 2018-19 and 2024-25, and estimated for the five years between. When a known year was hidden, the method was off by 1.8% (education) and about 6% (medical health).

---

## 2. System design

![System design](images/8_system_design.png)

```mermaid
flowchart LR
  A[PDF reports] --> B[Extraction<br/>pdftotext, Tesseract OCR]
  B --> C[Clean data<br/>CSV, 184 rows]
  C --> D[ML pipeline<br/>scores, tiers, models]
  C --> E[(Database<br/>PostgreSQL or SQLite)]
  D --> F[Results files<br/>data.json, budget.html]
  D --> G[REST API<br/>FastAPI]
  F --> H[Website<br/>4 pages]
```

| Layer | What it does | Files |
|---|---|---|
| 1. Extraction | Reads text PDFs and scanned PDFs | `pipeline/` |
| 2. Data | Cleaned tables, one per parameter | `data/`, `budget/raw/` |
| 3. Features and score | Turns counts into rates, then 0-100 scores | `src/features.py`, `src/index.py` |
| 4. Models | Trains, tests and saves the models | `main.py`, `src/models.py`, `src/analysis.py`, `budget/src/train.py` |
| 5. Export | Writes the results for the website | `export_dashboard.py`, `budget/src/split_budget.py` |
| 6. Website | Shows results; does what-if and budget sums in the browser | `dashboard/` |
| 7. API and database | Optional, for other programs | `api/main.py`, `db/` |

**Why this design**
- **The website needs no server program.** It reads ready-made files, so it is fast, free to host and cannot fail because a model server is down.
- **Heavy work happens once.** Training runs on a computer; the browser only does light sums.
- **The API is separate.** Another app can use the models without touching the website.

---

## 3. How the score works
1. Turn each count into a fair rate: per person, per 100 sq km, or a share.
2. Within each year, scale each indicator 0-100 between the 5th and 95th percentile of districts. This stops Bengaluru Urban from squeezing everyone else.
3. Reverse it where lower is better (pupil-teacher ratio).
4. Average the indicators into nine scores, and the nine scores into one index. Weights are equal unless the user changes them.
5. Group districts into four tiers with k-means.

The index is worked out by formula, not learned by a model.

---

## 4. ML training

![ML training](images/9_ml_training.png)

### The task

| Item | Detail |
|---|---|
| Type | Supervised learning, regression |
| Input | 36 indicators of a district in a year |
| Output | Log of per-capita income, minus that year's average |
| Why subtract the average | Income rises every year with prices. Subtracting the average removes that, so the model learns which districts are richer or poorer |
| Not an input | Per-capita income, and the development index |

### Models tried

| Model | Settings | Why we tried it |
|---|---|---|
| Ridge regression | Standardised inputs; penalty chosen by cross-validation from 30 values (chosen: 18.9) | Simple and explainable; handles indicators that move together |
| Random forest | 500 trees, at least 2 rows per leaf | Finds curves and combinations |
| **Gradient boosting** | 400 trees, learning rate 0.03, depth 3, 80% row sampling | Each tree corrects the last one's errors |

Random seed 42 everywhere, so the results can be repeated.

### Two tests

| Test | Train | Test | Question it answers |
|---|---|---|---|
| New years | 122 rows, 2018-19 to 2022-23 | 62 rows, 2023-24 and 2024-25 | Does it still work in later years? |
| New districts | 5 folds; each hides whole districts | All 184 rows, each tested once | Does it work for a district it has never seen? |

We did not split rows at random. The same district in two years looks almost the same, so a random split would leak the answer and give a falsely good score.

**Choosing the final model:** the one best on new districts, which is gradient boosting. It was then trained again on all 184 rows and saved.

---

## 5. ML results

### 5.1 All models

| Model | New years: error | R² | New districts: error | R² |
|---|---|---|---|---|
| Ridge regression | 12.2% | 0.86 | 22.2% | 0.41 |
| Random forest | 9.0% | **0.92** | 21.5% | 0.40 |
| **Gradient boosting** | **8.4%** (Rs 19,624) | 0.91 | **19.4%** (Rs 44,215) | **0.48** |

Error is the average percentage error in rupees (MAPE). R² is for income relative to the state average; 1 is perfect and 0 is no better than the average.

### 5.2 Compared with simple guesses

![Model compared with guesses](images/1_model_vs_guesses.png)

- Guessing the state average is off by 29.7%. Our model cuts that to 8.4%.
- **Be open about this:** reusing a district's last known income, relative to the state, is off by only 5.1%. Relative income hardly moves in two years.
- So the model is **not** the best tool for forecasting a district whose past income is known. Its use is to **explain** income from development indicators, and to **estimate** it in what-if questions, which a past-income guess cannot do.

### 5.3 Does it overfit?

![Three tests](images/2_three_tests.png)

Yes, partly. Gradient boosting is off by 0.6% on data it has seen, 8.4% on new years and 19.4% on new districts. With 184 rows this is expected. That is why we report the test errors, never the training error.

### 5.4 Real against predicted

![Actual against predicted](images/3_actual_vs_predicted.png)

- 71% of predictions for the two new years are within 10%, and half are within 5.1%.
- The largest miss is Vijayanagara 2024-25 (58% too high). It was formed in 2021, so there was little data to learn from.

### 5.5 Hardest new districts
The five folds gave errors of 17.4, 14.4, 37.0, 13.1 and 15.4%. The hardest districts when unseen were Kodagu (62%), Bengaluru Urban (57%) and Dharwad (51%), because few others resemble them.

### 5.6 What matters most

![Important indicators](images/4_important_indicators.png)

Bank branches, female literacy and literacy rate come first. These are links, not causes: opening more bank branches would not by itself make a district rich.

### 5.7 Other methods

| Method | Used for | Result |
|---|---|---|
| K-means, 4 groups | Tiers | 2, 11, 10 and 8 districts in tiers 1 to 4 (2024-25) |
| PCA | Data-driven weights | First component explains 41% of the variation |
| Forecast | Index to 2026-27 | Keeping the last value was best: 2.26 points, against 2.58 for a straight-line trend |
| SHAP | Explaining each district's income estimate | Shown on the Districts page |
| Moran's I | Do neighbours look alike? | Yes: 0.628, p = 0.001 |
| Fixed effects | Does a score change go with an income change in the same district? | No clear link found |
| Random weights, 3,000 sets | Is the ranking stable? | A rank range is shown for each district |

---

## 6. Budget models

![Budget model by period](images/5_budget_model_by_period.png)

| Model | Type | Result |
|---|---|---|
| Next development score | Ridge, 120 rows (30 district units, 4 periods) | Off by 1.90 points, against 2.08 for assuming no change. Worse in the latest period (1.88 against 1.31) |
| District GDP growth | Ridge, random forest, extra trees, gradient boosting | Failed: best 3.18 points a year, against 2.95 for assuming the state's growth. Not used |
| Planner weights | Half equal, half learned from six editions | Correlation with income in unseen districts 0.60, against 0.58 for equal weights |
| State budget splitter | **Fixed rules, not ML** | Protects 95% of current services, gives more to weak areas, caps any rise at 40% |

**Effect of money:** 10% more district budget goes with +0.1 score points in the main model and +1.2 in a same-district comparison. The second figure's range is -0.5 to +2.8, so the true effect could be zero.

![State budget](images/7_state_budget.png)

---

## 7. APIs and database
No outside API is used for data. The project has its own REST API (FastAPI):

| Method | Address | Gives |
|---|---|---|
| GET | `/years`, `/districts` | Lists |
| GET | `/index?year=2024-25` | Score, rank and tier of every district |
| GET | `/district/{name}` | One district in detail |
| POST | `/simulate` | New score, rank and income after changes |
| POST | `/predict-income` | Estimated per-capita income |

The website does not call this API; it reads `data.json`. The API and the SHAP chart use gradient boosting, while the website's simulator uses ridge because it is light enough for a browser.

```mermaid
erDiagram
  DISTRICT ||--o{ OBSERVATION : has
  INDICATOR ||--o{ OBSERVATION : measures
  DISTRICT ||--o{ DEVELOPMENT_SCORE : gets
  MODEL_RUN ||--o{ DEVELOPMENT_SCORE : produces
```

---

## 8. Website

| Page | Contents |
|---|---|
| Map | Heat map, ranking, timeline, weight sliders, selected district, budget shortcuts |
| Districts | Profile, forecast, income drivers, comparison, suggestions, what-if simulator |
| Budget | District planner (what to build) and state budget splitter (nine parameters) |
| About | Findings, model accuracy, method, CSV and PDF downloads |

English and Kannada; works on phones and in dark mode.

---

## 9. What it tells us (2024-25)

![District ranking](images/6_district_ranking.png)

- The coast and Malnad form a developed group; Kalyana Karnataka a lagging one.
- Bengaluru Urban is 6th, because most indicators are per person and it is very crowded. With data-driven weights it is 1st.
- State development score: 43.1 now, about 43.9 next period, with past errors of up to 1.4 points.
- With the 2026-27 budget, the nine parameters get about Rs 1,91,487 crore: 9.3% more than 2024-25 after inflation.

---

## 10. Limits to admit
- Only 184 rows of data.
- The results are links, not proof of cause.
- More budget has not been clearly shown to raise development.
- The income tests use each year's real state average, so they do not test forecasting that average.
- Healthcare covers immunisation only; literacy and worker data are from the 2011 Census.
- The score compares districts within a year; it does not measure absolute progress.
- Unit costs in the district planner are our assumptions.

---

## 11. Slides for the PPT

| # | Slide title | Picture | What to say |
|---|---|---|---|
| 1 | From printed reports to a website | `8_system_design.png` | "We read government PDFs, checked the numbers, trained models, and saved the results to files. The website reads those files, so it needs no server program." |
| 2 | How the income model was trained | `9_ml_training.png` | "We gave it 36 indicators per district. We tested it on later years, and on districts it had never seen. We avoided a random split because it would leak the answer." |
| 3 | Gradient boosting did best | `2_three_tests.png` | "It was off by 8.4% on new years and 19.4% on new districts. New districts are harder because some, like Kodagu, are unlike any other." |
| 4 | Is it better than a guess? | `1_model_vs_guesses.png` | "It is far better than the state average. Past income alone is closer for short forecasts. Our model's job is to explain income and answer what-if questions." |
| 5 | Most predictions are close | `3_actual_vs_predicted.png` | "71% are within 10%. The biggest miss is Vijayanagara, a new district with little history." |
| 6 | Banking and literacy matter most | `4_important_indicators.png` | "These are links, not causes." |
| 7 | Who leads and who lags | `6_district_ranking.png` | "Kodagu leads, Yadgir trails. Nearby districts look alike." |
| 8 | Can budget predict development? | `5_budget_model_by_period.png` | "A little: 1.90 points of error against 2.08. It was worse in the latest period, so we always show a range." |
| 9 | Where the state budget goes | `7_state_budget.png` | "Only 46.4% goes to our nine indicators. We split only that part, with fixed rules." |

---

## 12. Viva questions

| Question | Short answer |
|---|---|
| Why gradient boosting? | Lowest error in both tests, including districts it had never seen |
| Why not deep learning? | 184 rows are far too few; it would memorise them |
| Why does the website use ridge? | It is one sum, so it runs in the browser. Its error is 12.2% |
| Is the model overfitting? | Partly: 0.6% on seen data, 8.4% on new years. So we report only test errors |
| Why is R² only 0.48 on new districts? | There are only 31 districts, and a few are unlike the rest |
| Is the development index ML? | No, it is a formula. ML is used for tiers, income, forecasts and explanations |
| Is the budget split AI? | No. It follows fixed rules we can explain, because the data does not show which sector gives the most per rupee |
| Will more budget raise development? | Our data cannot prove it; the effect could be zero |

---

## 13. Tools
Python, pandas, scikit-learn, statsmodels, SHAP, FastAPI, PostgreSQL/SQLite, HTML, CSS, JavaScript, pytest (94 tests pass), Tesseract, OpenCV.
