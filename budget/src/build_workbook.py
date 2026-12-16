"""Write budget_dataset.xlsx.  python budget/src/build_workbook.py"""
from pathlib import Path
import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
B=Path(__file__).resolve().parents[1]; Y=["2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25"]
wb=Workbook(); F="Arial"; HD=PatternFill("solid",fgColor="1F4E78"); YL=PatternFill("solid",fgColor="FFF2CC"); GR=PatternFill("solid",fgColor="E7E6E6")
def put(ws,r,c,v,fmt=None,bold=False,color="000000",fill=None,wrap=False,it=False):
    x=ws.cell(r,c,v if not(isinstance(v,float) and v!=v) else None); x.font=Font(name=F,size=10,bold=bold,color=color,italic=it)
    if fmt:x.number_format=fmt
    if fill:x.fill=fill
    x.alignment=Alignment(wrap_text=wrap,vertical="top"); return x
def head(ws,r,vals,c0=1):
    for i,v in enumerate(vals):
        x=put(ws,r,c0+i,v,bold=True,color="FFFFFF",fill=HD); x.alignment=Alignment(wrap_text=True,vertical="center",horizontal="center" if i else "left")
def title(ws,t,s):
    put(ws,1,1,t,bold=True).font=Font(name=F,size=14,bold=True,color="1F4E78"); put(ws,2,1,s,it=True,color="595959")
def wid(ws,w):
    for i,x in enumerate(w): ws.column_dimensions[L(i+1)].width=x
BL="0000FF"
# ---------- Guide ----------
ws=wb.active; ws.title="Guide"; title(ws,"InfraSense budget dataset","Karnataka budget, inflation and district growth, 2018-19 to 2024-25")
head(ws,4,["Sheet","What it holds"])
for i,(a,b) in enumerate([("Inflation","Official yearly inflation rates, price indexes, and which rate each parameter uses. Change the yellow cells to test another rate."),("State budget","State spending on the nine parameters, then the same after inflation."),("Panchayat sectors","District-sector budget by account head, all years. Matches printed totals."),("District totals","District-sector budget of all 31 districts, all years. Matches printed totals."),("District sectors","Education and health money per district and per person. Marked actual or estimated."),("Growth dataset","The table the models learn from: one row per district per period."),("Model tests","How each model did on data it had not seen, next to simple baselines."),("Prediction","Development score expected next, with a range."),("Gap filling","Test of three ways to fill missing district figures, and growth figures repaired.")]):
    put(ws,5+i,1,a,bold=True); put(ws,5+i,2,b,wrap=True)
r=16; put(ws,r,1,"Reading the cells",bold=True)
for i,(a,b) in enumerate([("Blue text","Figure typed in from an official source"),("Black text","Formula or model result"),("Yellow cell","Assumption you can change"),("Blank cell","No comparable figure found (not zero)")]): put(ws,r+1+i,1,a,color=BL if i==0 else "000000",fill=YL if i==2 else None); put(ws,r+1+i,2,b)
put(ws,22,1,"Important limits",bold=True)
for i,t in enumerate(["District figures are allocations through zilla, taluk and grama panchayats only. State-run spending (highways, large irrigation, power subsidy, police) has no district split.","District figures are planned allocations. State budget figures are actual spending, except 2020-21, which is the revised estimate.","From 2022-23 grama panchayat money is no longer split by district in the source, and 'Lumpsum' is never split.","Ballari and Vijayanagara are joined in the growth and sector sheets because the district split in 2021."]): put(ws,23+i,2,t,wrap=True)
wid(ws,[22,110])
# ---------- Inflation ----------
I=wb.create_sheet("Inflation"); title(I,"Inflation rates and price indexes","Yearly change in %. Price index: 2018-19 = 1.000")
inf=pd.read_csv(B/"raw/inflation_rates.csv"); head(I,4,["Yearly inflation (%)"]+Y+["Source"])
for i,row in enumerate(inf.itertuples(index=False)):
    put(I,5+i,1,row[0])
    for j in range(7): put(I,5+i,2+j,row[1+j],"0.0",color=BL)
    put(I,5+i,9,row[8],color="595959")
n=len(inf); r0=5+n+2; put(I,r0-1,1,"Price index (2018-19 = 1)",bold=True); head(I,r0,["Series"]+Y+["Total price rise since 2018-19"])
for i in range(n):
    r=r0+1+i; put(I,r,1,f"=A{5+i}"); put(I,r,2,1.0,"0.000")
    for j in range(1,7): put(I,r,2+j,f"={L(1+j)}{r}*(1+{L(2+j)}{5+i}/100)","0.000")
    put(I,r,9,f"=H{r}/B{r}-1","0.0%")
IX=(r0+1,r0+n); m0=r0+n+3; put(I,m0-1,1,"Which inflation rate each parameter uses",bold=True); head(I,m0,["Parameter","Inflation series (change here)","","","","","","","Why"])
MAP=[("Agriculture","WPI primary articles","Seeds, produce and farm inputs"),("Education","CPI India miscellaneous services","Mostly salaries and services"),("Healthcare","CPI India miscellaneous services","Mostly salaries, medicines and services"),("Industry","CPI Karnataka (general)","No closer official series"),("Roads","WPI manufactured products","Closest to cement, steel and machinery"),("Digital","CPI Karnataka (general)","No closer official series"),("Human capital","CPI India miscellaneous services","Training and salaries"),("Energy","WPI fuel and power","Power and fuel cost; moves sharply"),("Public amenities","WPI manufactured products","Pipes, pumps and buildings")]
I.merge_cells(start_row=m0,start_column=2,end_row=m0,end_column=5)
for i,(a,b,c) in enumerate(MAP): put(I,m0+1+i,1,a); put(I,m0+1+i,2,b,fill=YL,color=BL); put(I,m0+1+i,9,c,color="595959"); I.merge_cells(start_row=m0+1+i,start_column=2,end_row=m0+1+i,end_column=5)
dv=DataValidation(type="list",formula1=f"=$A$5:$A${4+n}",allow_blank=False); I.add_data_validation(dv); dv.add(f"B{m0+1}:B{m0+9}"); MR=(m0+1,m0+9)
x=m0+11
for i,t in enumerate(["The choice of series per parameter is an assumption; there is no official price index for government spending by sector.","CPI miscellaneous services has no 2018-19 rate here. It is not needed, because 2018-19 is the base year.","State CPI for 2020-21 averages 10 months and 2021-22 uses June to March (RBI note).","Each district's own inflation (from its GDP in current and constant prices) is in the Growth dataset sheet."]): put(I,x+i,1,t,it=True,color="595959")
wid(I,[36]+[10]*7+[78]); I.freeze_panes="B5"
# ---------- State budget ----------
S=wb.create_sheet("State budget"); title(S,"State spending by parameter (Rs crore)","Actual spending; 2020-21 is the revised estimate")
st=pd.read_csv(B/"raw/state_sector_actuals.csv"); head(S,4,["Parameter","Budget head"]+Y)
for i,row in enumerate(st.itertuples(index=False)):
    put(S,5+i,1,row[0]); put(S,5+i,2,row[1])
    for j in range(7): put(S,5+i,3+j,row[2+j],"#,##0",color=BL)
e=4+len(st); put(S,e+1,1,"Total state spending (without debt repayment)",bold=True)
for j,v in enumerate([203446,213856,None,261512,276183,299207,343524]): put(S,e+1,3+j,v,"#,##0",color=BL,bold=True)
T0=e+1; a0=e+4; PRM=[m[0] for m in MAP]
def block(r,t,fn,fmt,extra=None):
    put(S,r-1,1,t,bold=True); head(S,r,["Parameter",""]+Y+([extra[0]] if extra else []))
    for i,p in enumerate(PRM):
        put(S,r+1+i,1,p)
        for j in range(7): put(S,r+1+i,3+j,fn(i,j,r+1+i),fmt)
        if extra: put(S,r+1+i,10,extra[1](i,r+1+i),"0.0%")
sm=lambda i,j,r:f'=IF(SUMIFS({L(3+j)}$5:{L(3+j)}${e},$A$5:$A${e},$A{r})=0,"",SUMIFS({L(3+j)}$5:{L(3+j)}${e},$A$5:$A${e},$A{r}))'
block(a0,"Total per parameter (Rs crore)",sm,"#,##0"); b0=a0+12
IDX=lambda i,j:f"INDEX(Inflation!{L(2+j)}${IX[0]}:{L(2+j)}${IX[1]},MATCH(INDEX(Inflation!$B${MR[0]}:$B${MR[1]},MATCH($A{{r}},Inflation!$A${MR[0]}:$A${MR[1]},0)),Inflation!$A${IX[0]}:$A${IX[1]},0))"
chg=lambda i,r:f'=IF(OR(F{r}="",I{r}=""),"",I{r}/F{r}-1)'
block(b0,"After inflation (Rs crore at 2018-19 prices)",lambda i,j,r:f'=IF({L(3+j)}{a0+1+i}="","",{L(3+j)}{a0+1+i}/{IDX(i,j).format(r=r)})',"#,##0",("Real change 2021-22 to 2024-25",chg)); c0=b0+12
block(c0,"Share of total state spending",lambda i,j,r:f'=IF(OR({L(3+j)}{a0+1+i}="",{L(3+j)}${T0}=""),"",{L(3+j)}{a0+1+i}/{L(3+j)}${T0})',"0.0%")
for i,t in enumerate(["Public amenities covers police only before 2023-24, so its trend across 2022-23 and 2023-24 is not comparable.","Digital is the Information Technology department's total for 2024-25, the only year found.","Industry 2020-21 and 2021-22 were read from a search extract of the CAG report. Check them before citing.","Sources: PRS Legislative Research budget analyses 2020-21 to 2026-27; CAG Finance Accounts 2019-20; CAG State Finances reports 2020-21, 2021-22 and 2024-25."]): put(S,c0+11+i,1,t,it=True,color="595959")
put(S,b0+9,10,"not comparable",color="595959"); wid(S,[30,34]+[12]*7+[17]); S.freeze_panes="C5"
# ---------- Panchayat sectors ----------
P=wb.create_sheet("Panchayat sectors"); title(P,"District-sector budget by account head (Rs lakh)","Zilla, taluk and grama panchayat schemes, whole state. Planned allocation")
d=pd.read_csv(B/"raw/panchayat_sector_totals.csv"); head(P,4,["Code","Account head","Parameter"]+Y)
for i,row in enumerate(d.itertuples(index=False)):
    for j,v in enumerate(row): put(P,5+i,1+j,v,"#,##0" if j>2 else None,color=BL if j>2 else "000000")
e=4+len(d); G=[3767597.00,3913519.90,4163781.27,4131045.00,4297208.75,4856494.46,5041506.49]
for k,t in enumerate(["Total","Printed total in the budget","Difference"]):
    put(P,e+1+k,2,t,bold=True)
    for j in range(7): c=L(4+j); put(P,e+1+k,4+j,[f"=SUM({c}5:{c}{e})",G[j],f"=ROUND({c}{e+1}-{c}{e+2},1)"][k],"#,##0;-#,##0;0",bold=True,color=BL if k==1 else "000000")
wid(P,[8,36,24]+[13]*7); P.freeze_panes="D5"
# ---------- District totals ----------
T=wb.create_sheet("District totals"); title(T,"District-sector budget by district (Rs lakh)","Planned allocation through zilla, taluk and grama panchayats")
t=pd.read_csv(B/"raw/district_sector_totals.csv"); pv=t.pivot(index="district",columns="budget_year",values="total_lakh"); ds=sorted(x for x in pv.index if x!="Lumpsum")+["Lumpsum"]
head(T,4,["District"]+Y+["Yearly growth","Yearly growth after inflation"])
for i,n_ in enumerate(ds):
    r=5+i; put(T,r,1,n_ if n_!="Lumpsum" else "Not assigned to a district (Lumpsum)")
    for j,y in enumerate(Y): put(T,r,2+j,float(pv.loc[n_,y]) if pv.loc[n_,y]==pv.loc[n_,y] else None,"#,##0",color=BL)
    if n_ not in("Ballari","Vijayanagara"):
        put(T,r,9,f"=(H{r}/B{r})^(1/6)-1","0.0%"); put(T,r,10,f"=(H{r}/Inflation!H{IX[0]}/B{r})^(1/6)-1","0.0%")
e=4+len(ds)
for k,tt in enumerate(["Total","Printed total in the budget","Difference"]):
    put(T,e+1+k,1,tt,bold=True)
    for j in range(7): c=L(2+j); put(T,e+1+k,2+j,[f"=SUM({c}5:{c}{e})",G[j],f"=ROUND({c}{e+1}-{c}{e+2},1)"][k],"#,##0;-#,##0;0",bold=True,color=BL if k==1 else "000000")
put(T,e+5,1,"Vijayanagara was carved out of Ballari in 2021, so neither has a six-year growth rate. Growth after inflation uses Karnataka CPI.",it=True,color="595959")
put(T,e+6,1,"Source: Finance Department, Budget Volumes, District Sector Volume 4, Annexure 2 (each year).",it=True,color="595959"); wid(T,[38]+[12]*7+[12,14]); T.freeze_panes="B5"
# ---------- District sectors ----------
D=wb.create_sheet("District sectors"); title(D,"Education and health budget per district","Rs lakh, and Rs per person at 2018-19 prices (Karnataka CPI). Grey rows are estimates")
q=pd.read_csv(B/"outputs/district_year_budget.csv"); head(D,4,["Budget year","District","Population","Total","Education","Health (medical)","Everything else","Education and health figures","Price index","Total per person","Education per person","Health per person","Education share"])
for i,x in enumerate(q.itertuples(index=False)):
    r=5+i; est=x.education_status!="actual"; fl=GR if est else None
    for j,(v,f) in enumerate([(x.budget_year,None),(x.district,None),(x.population,"#,##0"),(x.total_lakh,"#,##0"),(x.education,"#,##0"),(x.medical_health,"#,##0"),(f"=D{r}-E{r}-F{r}","#,##0"),("estimated" if est else "actual",None),(f"=INDEX(Inflation!$B${IX[0]}:$H${IX[0]},MATCH(A{r},Inflation!$B$4:$H$4,0))","0.000"),(f"=D{r}*100000/C{r}/I{r}","#,##0"),(f"=E{r}*100000/C{r}/I{r}","#,##0"),(f"=F{r}*100000/C{r}/I{r}","#,##0"),(f"=E{r}/D{r}","0.0%")]):
        put(D,r,1+j,v,f,fill=fl,color=BL if j==3 or(j in(4,5) and not est) else "000000")
wid(D,[12,23,13,12,12,12,13,15,10,12,13,12,11]); D.freeze_panes="C5"; D.auto_filter.ref=f"A4:M{4+len(q)}"
# ---------- generic tables ----------
def table(ws,r,df,fmts=None,names=None):
    head(ws,r,names or [c.replace("_"," ") for c in df.columns])
    for i,row in enumerate(df.itertuples(index=False)):
        for j,v in enumerate(row):
            if hasattr(v,"item"): v=v.item()
            put(ws,r+1+i,1+j,v,(fmts or {}).get(df.columns[j],"0.00" if isinstance(v,float) else None))
    return r+len(df)+2
W=wb.create_sheet("Growth dataset"); title(W,"Dataset used to train the models","One row per district per period. Growth is yearly, after inflation, from district GDP at constant prices")
g=pd.read_csv(B/"outputs/district_growth_dataset.csv"); ren={"growth_real_pct":"growth after inflation (% a year)","state_growth_real_pct":"whole state growth (% a year)","growth_vs_state_pts":"district minus state (points)","growth_nominal_pct":"growth before inflation (% a year)","district_inflation_pct":"district's own inflation (% a year)","total_pc_real":"budget per person (Rs, 2018-19 prices)","education_pc_real":"education per person (Rs)","medical_health_pc_real":"health per person (Rs)","other_pc_real":"other per person (Rs)","income_pc_start_real":"district GDP per person at start (Rs, 2011-12 prices)"}
big={c:"#,##0" for c in("gddp_start_real_lakh","income_pc_start_real","population","total_pc_real","education_pc_real","medical_health_pc_real","other_pc_real")}
table(W,4,g,big,[ren.get(c,c.replace("_"," ")) for c in g.columns]); W.row_dimensions[4].height=58; wid(W,[22,20,18,7]+[13]*(len(g.columns)-4)); W.freeze_panes="C5"; W.auto_filter.ref=f"A4:{L(len(g.columns))}{4+len(g)}"
W.cell(3,1); put(W,3,1,"Last 30 rows (2023-24 to 2024-25) have no growth yet: they are what the model predicts.",it=True,color="595959")
R=wb.create_sheet("Model tests"); title(R,"How the models did on data they had not seen","Lower error is better. A model is only useful if it beats the baselines")
r=4
for t,f in [("A. Development score, next period (main model: ridge, own score + budget)","development_score_model_scores.csv"),("B. Development score by period: district error and state total","development_model_by_period.csv"),("C. District GDP growth compared with the state","district_model_scores.csv"),("D. Whole-state GDP growth, each period predicted from the others","state_model_scores.csv"),("E. Effect of 10% more budget (effect is unclear when the low and high limits have opposite signs)","budget_effect.csv")]:
    put(R,r,1,t,bold=True); r=table(R,r+1,pd.read_csv(B/"outputs"/f))+1
wid(R,[46,24,46,17,17,17,17]); 
Q=wb.create_sheet("Prediction"); title(Q,"Expected development score, next period","Scale 0 to 100, the same in all years. The range should hold about 8 times in 10")
table(Q,4,pd.read_csv(B/"outputs/development_prediction_next.csv"),{"total_pc_real":"#,##0"},["District","Score now","Predicted next","Low","High","Budget per person (Rs, 2018-19 prices)","Budget per person compared with state average (1 = average)"]); Q.row_dimensions[4].height=45; wid(Q,[24,12,12,10,10,18,22]); Q.freeze_panes="B5"
C=wb.create_sheet("Gap filling"); title(C,"Filling missing district figures","Each method was tested by hiding a year that is known and estimating it")
r=table(C,4,pd.read_csv(B/"outputs/gap_filling_test.csv"),{"mean_error_pct":"0.0","worst_error_pct":"0.0"},["Sector","Year hidden","Method","Average error (%)","Worst district error (%)"]); put(C,r+1,1,"District GDP figures repaired (constant-price value did not fit its current-price value)",bold=True); table(C,r+2,pd.read_csv(B/"outputs/gddp_repairs.csv"),{"cur":"#,##0","con_original":"#,##0","con_repaired":"#,##0"},["Report edition","District","GDP, current prices (Rs lakh)","GDP, constant prices, as read","GDP, constant prices, repaired","Price ratio compared with state"]); wid(C,[18,16,52,20,22,18])
for s in wb: s.sheet_view.showGridLines=False; s.page_setup.orientation="landscape"; s.page_setup.fitToWidth=1; s.page_setup.fitToHeight=0; s.sheet_properties.pageSetUpPr.fitToPage=True
wb.save(B/"budget_dataset.xlsx")
