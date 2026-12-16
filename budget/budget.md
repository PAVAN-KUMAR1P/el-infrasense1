# InfraSense budget module

**Goal:** from the state budget, estimate how development will move in each district and in the whole state, then suggest how to split the budget across the nine parameters.

**Status on 16 December 2026:** dataset, inflation, prediction models and the first budget splitter are done. District sector extraction is waiting for the PDFs. See "Plan".

## 1. What we found

| Question | Answer |
|---|---|
| Is there district-wise budget data? | Yes, for all 31 districts and all 7 years (2018-19 to 2024-25). It covers panchayat money only. |
| Can missing sector figures be filled well? | Yes for education (1.8% average error) and medical health (about 6%). |
| Can we predict the development score? | Yes, modestly. Error is 1.90 points, against 2.07 for assuming the average change and 2.08 for assuming no change. |
| Can we predict district GDP growth from the budget? | No. No model beat the simple guess "the district grows like the state". |
| Does more budget clearly raise development? | Not shown. 10% more district budget goes with +0.1 score points in the main model and +1.2 in a same-district comparison, but that range runs from -0.5 to +2.8, so it could be zero. |

**What this means:** the system can give a development score with a range. It cannot honestly claim that a given rupee causes a given growth rate.

## 2. Parameters needed

| Needed | Used for | Have it? | Source |
|---|---|---|---|
| District budget, total | Main input | Yes, 7 years, actual figures | Finance Department, District Sector volumes |
| District budget, education and medical health | Sector input | 2018-19 and 2024-25 actual, 5 years estimated | Same, pages "2202" and "2210" |
| District budget, other sectors | Sector input | No. In the PDFs, not extracted | Same |
| State spending, nine parameters | State view | Five parameters complete, four with gaps | PRS, CAG |
| Inflation, Karnataka | Remove price rise | Yes | RBI Table 108 |
| Inflation by type | Price rise per parameter | Yes | RBI Table 234, RBI Annual Report, Economic Survey |
| District GDP, current and constant prices | Growth, district inflation | Yes | Karnataka at a Glance |
| Nine development scores | Starting position, target | Yes, rescored on one fixed scale | InfraSense data |
| Population | Per-person figures | Yes (2020-21 interpolated) | InfraSense data |
| Rainfall, Covid, elections | Outside shocks | Not used yet | - |
| Actual district spending (not plan) | Better input | No. Try Khajane-2 or zilla panchayat accounts | - |

## 3. How it was done

1. **District budgets.** Typed in from the official PDFs and checked: every district row, division total and state total matches the printed figure (0 mismatches in 220 rows).
2. **Sector totals.** 31 account heads for 7 years. Every year's sum equals the printed grand total.
3. **Inflation.** Budgets are turned into 2018-19 rupees per person. The workbook uses a separate price series for each parameter, and you can change the choice in yellow cells. The models use Karnataka CPI.
4. **Growth.** Yearly real growth of district GDP, then minus the whole state's growth. Subtracting the state removes statewide shocks and revisions that affect all districts.
5. **One fixed development scale.** The existing index rescales every year, so the state can never show progress. This module scores all years on one scale.
6. **Ballari and Vijayanagara** are joined, because the district split in 2021.

### Matching years
The GDP table in each report describes an earlier year, so budgets are matched to the growth they could have influenced.

| Budget years | Growth period | Report editions |
|---|---|---|
| 2018-19, 2019-20 | 2017-18 to 2019-20 | 2019-20, 2021-22 |
| 2020-21, 2021-22 | 2019-20 to 2021-22 | 2021-22, 2022-23 |
| 2022-23 | 2021-22 to 2022-23 | 2022-23, 2023-24 |
| 2023-24 | 2022-23 to 2023-24 | 2023-24, 2024-25 |
| 2024-25 | 2023-24 to 2024-25 | to be predicted |

**Check this:** the GDP years were worked out by comparing district totals with state GDP. Confirm them in the heading of the "District Income" table in each report. The 2019-20 edition (2017-18) is the least certain. The development indicators in an edition may describe a slightly different year from its GDP table.

## 4. Filling missing district figures

Each method was tested by hiding a known year and estimating it.

| Method | Education error | Medical health error |
|---|---|---|
| Divide by population | 26-30% | 38-46% |
| Same % for every district | 4-5% | 19-20% |
| **The district's own sector share, scaled to the state total** | **1.8%** | **6%** |

- **Used here:** the district's own share, moved in a straight line between the two known years, times that year's real district total. The straight-line step itself could not be tested.
- **Best of all:** read the real figures from the PDFs. Each sector ends with a "Grand Total" row for every district.
- **Do not** split state-run spending (power, highways, police, IT) by population. It would invent district differences that do not exist.
- **Four GDP figures were repaired**, where the constant-price value did not fit the current-price value: Gadag, Kalaburagi and Kodagu (2022-23 edition) and Chitradurga (2024-25 edition). Check them against the reports.

## 5. Models

Data: 120 rows (30 district units x 4 periods). Tests: predict a period never seen, and predict districts never seen.

**Development score, next period (main model)**

| Method | New period | New districts |
|---|---|---|
| Assume no change | 2.08 | 2.08 |
| Assume average change | 2.07 | 1.96 |
| **Ridge: own score + budget + income** | **1.90** | **1.80** |
| Ridge without budget | 1.93 | 1.83 |

- Budget improves the error only slightly (1.93 to 1.90).
- For education alone, districts whose education budget rose more saw their education score fall. This is most likely due to jumps in the enrolment and school data, not a real effect, and needs checking before use.
- In the latest period the model did worse than "no change" (1.88 against 1.31).
- **State score:** 43.1 now, about 43.9 next period. The state estimate was wrong by up to 1.4 points in past periods, so this gain is not certain.

**District GDP growth compared with the state**

| Method | New period (points a year) |
|---|---|
| **Assume the district grows like the state** | **2.95** |
| Best model with budget (ridge) | 3.18 |

The saved growth model is kept for comparison only. Do not use it for decisions.

**Why it is hard**
- There are only four periods, and one includes Covid.
- Panchayat budgets are mostly salaries. They follow the number of schools and staff, not new investment.
- Large spending (power, irrigation, highways) has no district split.
- District GDP figures are revised often.

## 6. Plan

| Step | What | Status |
|---|---|---|
| 1 | Fixed-scale development score | Done |
| 2 | Inflation-adjusted state and district budgets | Done |
| 3 | District growth dataset | Done |
| 4 | Prediction models with honest tests | Done |
| 5 | Budget splitter: protected services first, then need, with a cap | Done (version 1) |
| 6 | Page: enter a budget, see the split, the score and the range | Done: Budget page of the website (`dashboard/index.html#state-budget`) |
| 7 | Extract all sectors by district from the 28 PDFs, split into salary and non-salary | **Next.** Needs the PDFs in this folder |
| 8 | Retrain with non-salary money only | After 7 |
| 9 | Split each parameter's money between districts | After 7 |

Because the data does not show a clear effect of budget, the splitter is **rule-based and transparent**. Do not present it as learned by AI.

### Splitter rules
1. Raise 2024-25 spending by each parameter's own inflation. This is the cost of keeping the same services.
2. Always pay a protected part of that cost (95% by default).
3. Share what is left by size and by how far the score is from 100.
4. Cap the rise of any one parameter (40% after inflation by default).

With the 2026-27 budget (Rs 4,12,688 crore without debt repayment) and 46.4% going to the nine parameters:

| Parameter | Score | Suggested (Rs crore) | Change after inflation | Government's 2026-27 budget |
|---|---|---|---|---|
| Agriculture | 37 | 54,488 | +11.1% | 46,400 |
| Education | 52 | 40,423 | +7.2% | 44,054 |
| Healthcare | 48 | 17,316 | +8.2% | 17,731 |
| Industry | 44 | 2,535 | +9.4% | not found |
| Roads | 52 | 19,210 | +7.2% | 18,123 |
| Digital | 26 | 938 | +14.0% | not found |
| Human capital | 48 | 1,288 | +8.4% | not found |
| Energy | 42 | 33,894 | +9.7% | 29,902 |
| Public amenities | 40 | 21,395 | +10.4% | 25,473 |

**Assumptions to justify in the report:** the 95%, 40% and 46.4% settings, and using the development score as the measure of need.

**Limit:** changing the split does not change the predicted score, because the data does not show which parameter gives the most development per rupee. The effect of the total was measured on panchayat budgets, so using it for the whole state budget is an assumption.

## 7. Files

| File | What it is |
|---|---|
| `budget_dataset.xlsx` | Everything in one workbook, including the Inflation sheet |
| `raw/` | Figures from official documents, with the scripts that check them |
| `outputs/district_growth_dataset.csv` | Training table |
| `outputs/*_scores.csv`, `budget_effect.csv` | Test results |
| `models/district_development_model.joblib` | Main model |
| `models/district_growth_model.joblib` | Growth model, for comparison only |
| `src/` | Code |

Run from the main `infrasense` folder:

```bash
python budget/raw/make_raw.py
python budget/raw/make_sector.py
python budget/src/build_dataset.py
python budget/src/train.py
python budget/src/build_workbook.py      # needs: pip install openpyxl
python budget/src/split_budget.py 412688 # split any total, in Rs crore
python budget/src/split_budget.py --page # update the figures the website reads from dashboard/budget.html
python -m pytest -q tests                # includes the splitter tests
```

## 8. Sources

- Finance Department, Government of Karnataka, Budget Volumes, District Sector Volumes 1-4: [2018-19](https://finance.karnataka.gov.in/48/budget-volumes/en), [2019-20](https://finance.karnataka.gov.in/44/budget-volumes/en), [2020-21](https://finance.karnataka.gov.in/116/budget-volumes/en), [2021-22](https://finance.karnataka.gov.in/120/budget-volumes/en), [2022-23](https://finance.karnataka.gov.in/124/budget-volumes/en), [2023-24](https://finance.karnataka.gov.in/131/budget-volumes-2023-24-july/en), [2024-25](https://finance.karnataka.gov.in/137/budget-volumes-2024-25/en)
- RBI, [state-wise CPI inflation, Table 108](https://rbidocs.rbi.org.in/rdocs/Publications/PDFs/108T_HSI301120267537E9F1D0C14064B2774C59200E449E.PDF)
- RBI, [wholesale price inflation, Table 234](https://website.rbi.org.in/documents/d/rbi/234t_hbs-2024-25_29082025)
- RBI, [Annual Report 2024-25, price table](https://www.rbi.org.in/Scripts/AnnualReportPublications.aspx?Id=1449)
- [Economic Survey 2022-23, chapter 5](https://www.indiabudget.gov.in/budget2024-25(I)/economicsurvey/doc/eschapter/echap05.pdf)
- PRS Legislative Research, [Karnataka budget analyses](https://prsindia.org/budgets/states/karnataka-budget-analysis-2026-27)
- CAG, Karnataka Finance Accounts 2019-20 and State Finances Audit Reports (2020-21, 2021-22, 2024-25)
