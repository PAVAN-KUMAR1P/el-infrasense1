import pandas as pd
from pathlib import Path
Y=["2018-19","2019-20","2020-21","2021-22","2022-23","2023-24","2024-25"]
R="""2059|Public Works|Not mapped|19141 19230 20613.25 19924.18 21457.85 21611.59 21419.99
2202|General Education|Education|1737673 1836801.91 2026681.07 2057849.01 2194643.17 2475854.95 2658852.07
2204|Sports and Youth Services|Education|5714 5735.70 4855.34 3371.59 3380.99 3072.35 3414.54
2205|Art and Culture|Education|374 430.50 5093.44 5108.44 8492 8045.28 8488.80
2210|Medical and Public Health|Healthcare|146938 145898.62 162158.73 162591.65 191005.96 216570.48 253126.04
2211|Family Welfare|Healthcare|56256 56939.41 63540.20 64746.68 64523.77 69918.61 72806.48
2215|Water Supply and Sanitation|Public amenities|185009 78702 43830.21 43819.98 42353.05 45124.27 37148.71
2216|Housing|Not mapped|100000 50000 50000 50000 10000 41000 26600
2225|Welfare of SC, ST, OBC, Minorities|Not mapped|293750 315005.70 300391.04 305570.43 315493.18 352367.45 388958.06
2230|Labour, Employment and Skills|Human capital|1578 1579 1625.38 1640.34 1698.68 1469.78 1665.18
2235|Social Security and Welfare|Not mapped|102644 162711 164135.98 167012.19 180031.34 178377.37 170707.35
2236|Nutrition|Public amenities|215042 215042 197174.53 197319.20 195649.08 283298.01 183000
2401|Crop Husbandry|Agriculture|38346 36762.17 38221.16 36687.37 38516.27 43483.27 45320.27
2402|Soil and Water Conservation|Agriculture|3932 3480 3788.75 3631.56 4086.66 4503.01 4684.09
2403|Animal Husbandry|Agriculture|61392 65804.38 74382.91 74725.05 80076.01 85273.61 87960.20
2405|Fisheries|Agriculture|3384 3784.06 4206.65 3857.96 4790.35 5341.85 5518.87
2406|Forestry and Wild Life|Energy and environment|17391 20130.71 18501.37 18477.12 22998.95 24993.47 25764.93
2425|Co-operation|Agriculture|584 597.08 430.33 417.33 439.42 497.30 505.23
2501|Special Rural Programmes|Not mapped|10303 15111 14500 22000 25000 20000 20000
2505|Rural Employment|Not mapped|174000 181600 181600 181600 128000 160000 239000
2515|Other Rural Development|Not mapped|525657 626302 724747.25 648846.21 696284.58 743555.35 731323.70
2551|Hill Areas|Not mapped|300 0 0 0 0 0 0
2702|Minor Irrigation|Agriculture|2750 3053.38 3113.02 3113.02 4020.50 4241.19 2157.76
2810|New and Renewable Energy|Energy and environment|821 515 0 0 0 0 0
2851|Village and Small Industries|Industry|13725 14266.89 14556.38 13954.05 14861.87 15815.59 15763.99
2852|Industries|Industry|426 326 106.06 16 31.17 33 34.32
3054|Roads and Bridges|Roads|46844 50531.24 42873 41873 46117.45 48414.23 33414.23
3425|Other Scientific Research|Not mapped|233 218.50 232 198.70 208.10 233 242.32
3451|Secretariat Economic Services|Not mapped|2728 2179.65 2223.17 2493.89 2636.23 2964.95 3194.86
3456|Civil Supplies|Public amenities|11 11 0 0 0 0 0
3475|Other General Economic Services|Not mapped|651 771 200.05 200.05 412.12 434.50 434.50"""
P=[3767597.00,3913519.90,4163781.27,4131045.00,4297208.75,4856494.46,5041506.49]
rows=[(a,b,c,*map(float,d.split())) for a,b,c,d in(l.split("|") for l in R.split("\n"))]
d=pd.DataFrame(rows,columns=["code","head","parameter"]+Y)
for y,p in zip(Y,P): print(y,round(d[y].sum()-p,2))
d.to_csv(Path(__file__).parent/"panchayat_sector_totals.csv",index=False)
