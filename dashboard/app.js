/* InfraSense website. Reads data.json (written by export_dashboard.py) and the state budget figures in budget.html. No build step. */
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RAMP=["#f2e6cc","#e9c98a","#c9a85a","#7fa58c","#3f7f6e","#123f3b"],TC=["#123f3b","#3f7f6e","#c9a85a","#b5522f"];
const PN={en:{agriculture:"Agriculture",education:"Education",healthcare:"Healthcare",industry_economy:"Industry & economy",road_transport:"Roads & transport",digital_connectivity:"Digital connectivity",human_capital:"Human capital",energy_environment:"Energy & environment",public_amenities:"Public amenities"},
 kn:{agriculture:"ಕೃಷಿ",education:"ಶಿಕ್ಷಣ",healthcare:"ಆರೋಗ್ಯ",industry_economy:"ಕೈಗಾರಿಕೆ ಮತ್ತು ಆರ್ಥಿಕತೆ",road_transport:"ರಸ್ತೆ ಮತ್ತು ಸಾರಿಗೆ",digital_connectivity:"ಡಿಜಿಟಲ್ ಸಂಪರ್ಕ",human_capital:"ಮಾನವ ಸಂಪನ್ಮೂಲ",energy_environment:"ಇಂಧನ ಮತ್ತು ಪರಿಸರ",public_amenities:"ಸಾರ್ವಜನಿಕ ಸೌಲಭ್ಯಗಳು"}};
const KD={"Belagavi":"ಬೆಳಗಾವಿ","Bagalkote":"ಬಾಗಲಕೋಟೆ","Vijayapura":"ವಿಜಯಪುರ","Kalaburagi":"ಕಲಬುರಗಿ","Bidar":"ಬೀದರ್","Raichur":"ರಾಯಚೂರು","Koppal":"ಕೊಪ್ಪಳ","Gadag":"ಗದಗ","Dharwad":"ಧಾರವಾಡ","Uttara Kannada":"ಉತ್ತರ ಕನ್ನಡ","Haveri":"ಹಾವೇರಿ","Ballari":"ಬಳ್ಳಾರಿ","Chitradurga":"ಚಿತ್ರದುರ್ಗ","Davanagere":"ದಾವಣಗೆರೆ","Shivamogga":"ಶಿವಮೊಗ್ಗ","Udupi":"ಉಡುಪಿ","Chikkamagaluru":"ಚಿಕ್ಕಮಗಳೂರು","Tumakuru":"ತುಮಕೂರು","Kolar":"ಕೋಲಾರ","Bengaluru Urban":"ಬೆಂಗಳೂರು ನಗರ","Bengaluru Rural":"ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ","Mandya":"ಮಂಡ್ಯ","Hassan":"ಹಾಸನ","Dakshina Kannada":"ದಕ್ಷಿಣ ಕನ್ನಡ","Kodagu":"ಕೊಡಗು","Mysuru":"ಮೈಸೂರು","Chamarajanagar":"ಚಾಮರಾಜನಗರ","Chikkaballapura":"ಚಿಕ್ಕಬಳ್ಳಾಪುರ","Ramanagara":"ರಾಮನಗರ","Yadgir":"ಯಾದಗಿರಿ","Vijayanagara":"ವಿಜಯನಗರ"};
const FK={irrigated_share_pct:"ನಿವ್ವಳ ನೀರಾವರಿ ಪ್ರದೇಶ",cropping_intensity_pct:"ಬೆಳೆ ತೀವ್ರತೆ",foodgrain_yield_t_per_ha:"ಆಹಾರಧಾನ್ಯ ಉತ್ಪಾದನೆ",milk_per_1000_pop:"ಹಾಲು ಉತ್ಪಾದನೆ",school_enrolment_per_1000:"ಶಾಲಾ ದಾಖಲಾತಿ",schools_per_lakh:"ಶಾಲೆಗಳು",primary_pupil_teacher_ratio:"ಪ್ರಾಥಮಿಕ ವಿದ್ಯಾರ್ಥಿ-ಶಿಕ್ಷಕ ಅನುಪಾತ",literacy_rate_2011:"ಸಾಕ್ಷರತಾ ದರ (2011)",engineering_students_per_lakh:"ಎಂಜಿನಿಯರಿಂಗ್ ವಿದ್ಯಾರ್ಥಿಗಳು",immunisation_per_1000:"ಲಸಿಕೆ ಪಡೆದ ಮಕ್ಕಳು",measles_coverage_ratio:"ದಡಾರ ಲಸಿಕೆ ವ್ಯಾಪ್ತಿ",factories_per_lakh:"ಕಾರ್ಖಾನೆಗಳು",factory_workers_per_1000:"ಕಾರ್ಖಾನೆ ಕಾರ್ಮಿಕರು",ssi_units_per_lakh:"ಸಣ್ಣ ಕೈಗಾರಿಕೆಗಳು",bank_branches_per_lakh:"ಬ್ಯಾಂಕ್ ಶಾಖೆಗಳು",bank_deposits_per_capita_rs:"ಬ್ಯಾಂಕ್ ಠೇವಣಿ",credit_deposit_ratio_pct:"ಸಾಲ-ಠೇವಣಿ ಅನುಪಾತ",highway_km_per_100km2:"ಹೆದ್ದಾರಿ ಮತ್ತು ಜಿಲ್ಲಾ ರಸ್ತೆಗಳು",rural_road_km_per_100km2:"ಗ್ರಾಮೀಣ ರಸ್ತೆಗಳು",pct_habitations_all_weather_road:"ಸರ್ವಋತು ರಸ್ತೆ ಸಂಪರ್ಕ",railway_km_per_100km2:"ರೈಲು ಮಾರ್ಗ",mobiles_per_1000:"ಮೊಬೈಲ್ ಸಂಪರ್ಕಗಳು",internet_per_1000:"ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕಗಳು",landlines_per_1000:"ಸ್ಥಿರ ದೂರವಾಣಿ",post_offices_per_lakh:"ಅಂಚೆ ಕಚೇರಿಗಳು",non_agri_worker_share:"ಕೃಷಿಯೇತರ ಕಾರ್ಮಿಕರ ಪಾಲು (2011)",main_worker_share:"ಪ್ರಧಾನ ಕಾರ್ಮಿಕರ ಪಾಲು (2011)",female_literacy_2011:"ಮಹಿಳಾ ಸಾಕ್ಷರತೆ (2011)",electricity_kwh_per_capita:"ವಿದ್ಯುತ್ ಬಳಕೆ",electricity_consumers_per_1000:"ವಿದ್ಯುತ್ ಸಂಪರ್ಕಗಳು",forest_cover_pct:"ಅರಣ್ಯ ವ್ಯಾಪ್ತಿ",anganwadis_per_lakh:"ಅಂಗನವಾಡಿ ಕೇಂದ್ರಗಳು",pct_habitations_50lpcd_water:"50 ಲೀ./ದಿನಕ್ಕಿಂತ ಹೆಚ್ಚು ನೀರು",police_stations_per_lakh:"ಪೊಲೀಸ್ ಠಾಣೆಗಳು",ration_shops_per_lakh:"ಪಡಿತರ ಅಂಗಡಿಗಳು",piped_water_schemes_per_lakh:"ಕೊಳವೆ ನೀರು ಯೋಜನೆಗಳು"};
const TX={en:{},kn:{year:"ವರ್ಷ",play:"▶ ಕಾಲರೇಖೆ ಪ್ಲೇ",pause:"❚❚ ನಿಲ್ಲಿಸು",colourBy:"ನಕ್ಷೆ ಬಣ್ಣ",navMap:"ನಕ್ಷೆ",navDistricts:"ಜಿಲ್ಲೆಗಳು",navBudget:"ಬಜೆಟ್",navAbout:"ಕುರಿತು",jCompare:"ಹೋಲಿಕೆ",jSuggest:"ಸಲಹೆಗಳು",jFind:"ಫಲಿತಾಂಶಗಳು",jDist:"ಜಿಲ್ಲಾ ಯೋಜಕ",jState:"ರಾಜ್ಯ ಬಜೆಟ್ ಹಂಚಿಕೆ",
 mapNote:"ನಕ್ಷೆಯಲ್ಲಿ ಅಥವಾ ಪಟ್ಟಿಯಲ್ಲಿ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಗಡಿಗಳು 2011ರವು: ವಿಜಯನಗರ (2021ರಲ್ಲಿ ರಚನೆ) ಬಳ್ಳಾರಿಯ ಆಕಾರದೊಳಗಿದೆ.",rankNote:"ಬಲಭಾಗದ ಸಂಖ್ಯೆ ಅಂಕ; ಬೂದು ಪಠ್ಯ ಇತರ ತೂಕಗಳಲ್ಲಿ ಶ್ರೇಣಿ ವ್ಯಾಪ್ತಿ.",weightsTitle:"ಪ್ರತಿ ಅಂಶಕ್ಕೆ ಎಷ್ಟು ತೂಕ?",equal:"ಸಮಾನ",pca:"ದತ್ತಾಂಶ ಆಧಾರಿತ (PCA)",weightsNote:"ಸ್ಲೈಡರ್ ಸರಿಸಿ ತೂಕ ಬದಲಿಸಿ; ನಕ್ಷೆ, ಶ್ರೇಣಿ, ಹಂತ ಮತ್ತು ಸಿಮ್ಯುಲೇಟರ್ ತಕ್ಷಣ ಬದಲಾಗುತ್ತವೆ.",compareWith:"ಇದರೊಂದಿಗೆ ಹೋಲಿಸಿ",sugNote:"ಪ್ರತಿ ಸಲಹೆ ಒಂದು ಸೂಚಕವನ್ನು ರಾಜ್ಯದ ಮೇಲಿನ ಕಾಲುಭಾಗದ ಮಟ್ಟಕ್ಕೆ ಏರಿಸುತ್ತದೆ ಮತ್ತು ಅದರಿಂದ ಸೇರುವ ಅಂಕಗಳನ್ನು ತೋರಿಸುತ್ತದೆ.",tryAll:"ಇವೆಲ್ಲವನ್ನೂ ಸಿಮ್ಯುಲೇಟರ್‌ನಲ್ಲಿ ಪ್ರಯತ್ನಿಸಿ",simTitle:"ಏನಾದರೆ ಸಿಮ್ಯುಲೇಟರ್",simIntro:"ಆಯ್ದ ಜಿಲ್ಲೆಯ ಯಾವುದೇ ಸೂಚಕ ಬದಲಿಸಿ ಹೊಸ ಅಂಕ, ಶ್ರೇಣಿ, ಹಂತ ಮತ್ತು ಅಂದಾಜು ತಲಾ ಆದಾಯ ನೋಡಿ. \"est.\" ಗುರುತಿನ ಮೌಲ್ಯಗಳು ಸ್ವಚ್ಛಗೊಳಿಸುವಾಗ ತುಂಬಿದ ಅಥವಾ ತಿದ್ದಿದವು.",score:"ಅಭಿವೃದ್ಧಿ ಸೂಚ್ಯಂಕ",rank:"ಶ್ರೇಣಿ",tier:"ಹಂತ",pciEst:"ತಲಾ ಆದಾಯ (ಅಂದಾಜು)",reset:"ಎಲ್ಲ ಬದಲಾವಣೆ ರದ್ದು",simCaveat:"ಆದಾಯ ಬದಲಾವಣೆ ಜಿಲ್ಲೆಗಳಾದ್ಯಂತ ತರಬೇತಿ ಪಡೆದ ಮಾದರಿಯಿಂದ ಬರುತ್ತದೆ; ಇದು ಸಂಬಂಧ, ಖಾತರಿ ಅಲ್ಲ.",budNote:"ಜಿಲ್ಲೆಯು ರಾಜ್ಯದ ಮೇಲಿನ ಕಾಲುಭಾಗದ ಮಟ್ಟಕ್ಕಿಂತ ಕೆಳಗಿರುವ ವಸ್ತುಗಳಿಗೆ ಮಾತ್ರ ಹಣ ಹೋಗುತ್ತದೆ. ಘಟಕ ವೆಚ್ಚಗಳು ಅಂದಾಜು; ನಿಮ್ಮದನ್ನು ನಮೂದಿಸಿ.",budHow:"ಜಿಲ್ಲೆಯು ರಾಜ್ಯದ ಮೇಲಿನ ಕಾಲುಭಾಗದ ಮಟ್ಟಕ್ಕಿಂತ ಕೆಳಗಿರುವ ವಸ್ತುಗಳಿಗೆ ಮಾತ್ರ ಹಣ ಹೋಗುತ್ತದೆ. ಕೊರತೆ ಮತ್ತು ತೂಕದ ಪ್ರಕಾರ ಹಂಚಲಾಗುತ್ತದೆ. ತೂಕದ ಅರ್ಧ ಭಾಗವನ್ನು ಎಲ್ಲ ಜಿಲ್ಲೆಗಳ ಆರು ಆವೃತ್ತಿಗಳ ದತ್ತಾಂಶದಿಂದ ಕಲಿಯಲಾಗಿದೆ; ಇದು ಸಂಬಂಧ ಮಾತ್ರ, ಕಾರಣದ ಪುರಾವೆ ಅಲ್ಲ. ಪೊಲೀಸ್ ಠಾಣೆ ಆರಂಭದಲ್ಲಿ ಆಯ್ಕೆಯಲ್ಲಿಲ್ಲ. ವೆಚ್ಚಗಳು ಅಂದಾಜು; ಬದಲಾಯಿಸಬಹುದು.",budget:"ಬಜೆಟ್ (₹ ಕೋಟಿ)",findTitle:"ವಿಶ್ಲೇಷಣೆಯ ಫಲಿತಾಂಶಗಳು",dlTitle:"ಡೌನ್‌ಲೋಡ್‌ಗಳು",dlNote:"CSV ಆಯ್ದ ವರ್ಷದ ಎಲ್ಲ ಜಿಲ್ಲೆಗಳ ಅಂಕಗಳು; PDF ಆಯ್ದ ಜಿಲ್ಲೆಯ ವರದಿ.",dlCsv:"ವರ್ಷದ ದತ್ತಾಂಶ (CSV)",dlPdf:"ಜಿಲ್ಲಾ ವರದಿ (PDF)",foot:"ಒಂಬತ್ತು ಅಂಶಗಳಲ್ಲಿ 36 ಸೂಚಕಗಳು, ಪ್ರತಿ ವರ್ಷ 0–100ಕ್ಕೆ ಮಾಪನ, ಆಯ್ದ ತೂಕಗಳೊಂದಿಗೆ ಸರಾಸರಿ.",
 dLede:"ಜಿಲ್ಲೆಯ ಅಂಕಕ್ಕೆ ಕಾರಣ, ಇತರರೊಂದಿಗೆ ಹೋಲಿಕೆ ಮತ್ತು ಅಂಕ ಹೆಚ್ಚಿಸುವ ಮಾರ್ಗಗಳು.",
 goPlan:"ಈ ಜಿಲ್ಲೆಗೆ ಬಜೆಟ್ ಯೋಜಿಸಿ",
 homeBud:"ಬಜೆಟ್‌ನಿಂದ ಯೋಜನೆಗೆ",
 hbNote:"ಜಿಲ್ಲೆಯ ಕೊರತೆಗಳಿಗೆ ಈ ಹಣದಿಂದ ಏನು ಸಾಧ್ಯ ಮತ್ತು ಅಂಕ ಹೇಗೆ ಬದಲಾಗುತ್ತದೆ ನೋಡಿ.",
 hbGo:"ಈ ಬಜೆಟ್ ಯೋಜಿಸಿ",
 hsTitle:"ಇಡೀ ರಾಜ್ಯಕ್ಕೆ",
 hsGo:"ರಾಜ್ಯ ಬಜೆಟ್ ಹಂಚಿ",
 bTitle:"ಹಣ ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?",
 bLede:"ಎರಡು ಸಾಧನಗಳು. ಜಿಲ್ಲಾ ಯೋಜಕವು ಮೊತ್ತವನ್ನು ಒಂದು ಜಿಲ್ಲೆಯ ರಸ್ತೆ, ಶಾಲೆ ಮತ್ತು ಸಂಪರ್ಕಗಳಾಗಿ ಪರಿವರ್ತಿಸುತ್ತದೆ. ರಾಜ್ಯ ಹಂಚಿಕೆಯು ಇಡೀ ರಾಜ್ಯ ಬಜೆಟ್ ಅನ್ನು ಒಂಬತ್ತು ಅಂಶಗಳಿಗೆ ಹಂಚುತ್ತದೆ.",
 budSet:"ವಸ್ತುಗಳು, ತೂಕ ಮತ್ತು ವೆಚ್ಚ",
 budHowT:"ಯೋಜಕ ಹೇಗೆ ನಿರ್ಧರಿಸುತ್ತದೆ",
 sTitle:"ರಾಜ್ಯ ಬಜೆಟ್ ಹಂಚಿಕೆ",
 sLede:"ರಾಜ್ಯ ಬಜೆಟ್ ನಮೂದಿಸಿ, ಒಂಬತ್ತು ಅಂಶಗಳಿಗೆ ಹಂಚುವ ಒಂದು ಸಮಂಜಸ ವಿಧಾನ ನೋಡಿ. ನಿಯಮಗಳನ್ನು ನೀವು ಬದಲಿಸಬಹುದು.",
 sTotal:"ಒಟ್ಟು ರಾಜ್ಯ ಬಜೆಟ್ (₹ ಕೋಟಿ)",
 sTotalH:"ಸಾಲ ಮರುಪಾವತಿ ಹೊರತುಪಡಿಸಿ. 2026-27ರ ಬಜೆಟ್‌ನಿಂದ ಆರಂಭ.",
 sShare:"ಒಂಬತ್ತು ಅಂಶಗಳ ಪಾಲು",
 sShareH:"2024-25ರಲ್ಲಿ 46.4%. ಉಳಿದದ್ದು ಬಡ್ಡಿ, ಪಿಂಚಣಿ, ಕಲ್ಯಾಣ ಮತ್ತು ಆಡಳಿತಕ್ಕೆ.",
 sProtect:"ಈಗಿನ ಸೇವೆಗಳ ರಕ್ಷಣೆ",
 sProtectH:"ಸಂಬಳ ಮತ್ತು ನಡೆಯುತ್ತಿರುವ ಯೋಜನೆಗಳಿಗೆ ಮೊದಲ ಪಾವತಿ.",
 sNeed:"ದುರ್ಬಲ ಕ್ಷೇತ್ರಗಳಿಗೆ ಆದ್ಯತೆ",
 sNeedH:"0 ಎಂದರೆ ಎಲ್ಲರಿಗೂ ಸಮಾನ ಏರಿಕೆ. ಹೆಚ್ಚಿನ ಮೌಲ್ಯ ಕಡಿಮೆ ಅಂಕಗಳಿಗೆ ಹೆಚ್ಚು ನೀಡುತ್ತದೆ.",
 sCap:"ಅನುಮತಿಸಿದ ಗರಿಷ್ಠ ಏರಿಕೆ",
 sCapH:"ಹಣದುಬ್ಬರದ ನಂತರ, ಯಾವುದೇ ಒಂದು ಅಂಶಕ್ಕೆ.",
 sYears:"2024-25ರ ನಂತರದ ವರ್ಷಗಳು",
 sResetB:"ಮರುಹೊಂದಿಸಿ",
 sCsvB:"CSV ಡೌನ್‌ಲೋಡ್",
 sK1:"ಒಂಬತ್ತು ಅಂಶಗಳಿಗೆ",
 sK2:"ಹಣದುಬ್ಬರದ ನಂತರ ಬದಲಾವಣೆ",
 sK3:"ನಿರೀಕ್ಷಿತ ಅಭಿವೃದ್ಧಿ ಅಂಕ",
 sKey:"ಪಟ್ಟಿ: ಸೂಚಿಸಿದ ಮೊತ್ತ. ಲಂಬ ಗೆರೆ: 2024-25ರ ಸೇವೆಗಳನ್ನು ಮುಂದುವರಿಸುವ ವೆಚ್ಚ.",
 sThP:"ಅಂಶ",
 sThS:"ಈಗಿನ ಅಂಕ",
 sThC:"ಕೋಟಿ",
 sThB:"2026-27 ಬಜೆಟ್",
 sThI:"ಹಣದುಬ್ಬರ, ವರ್ಷಕ್ಕೆ %",
 sLimT:"ಇದು ಏನನ್ನು ಹೇಳಬಲ್ಲದು, ಏನನ್ನು ಹೇಳಲಾರದು",
 sL1b:"ಹಂಚಿಕೆಯು ನಿರೀಕ್ಷಿತ ಅಂಕವನ್ನು ಬದಲಿಸುವುದಿಲ್ಲ.",
 sL1:"ಯಾವ ಅಂಶ ಪ್ರತಿ ರೂಪಾಯಿಗೆ ಹೆಚ್ಚು ಅಭಿವೃದ್ಧಿ ತರುತ್ತದೆ ಎಂದು ಹಿಂದಿನ ದತ್ತಾಂಶ ತೋರಿಸುವುದಿಲ್ಲ; ಆದ್ದರಿಂದ ಅಂಕವು ಒಟ್ಟು ಮೊತ್ತವನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತದೆ.",
 sL2b:"ಅಂಕದ ವ್ಯಾಪ್ತಿ ಉದ್ದೇಶಪೂರ್ವಕವಾಗಿ ವಿಶಾಲವಾಗಿದೆ.",
 sL2:"ಇದು ಮಾದರಿಯ ಹಿಂದಿನ ದೋಷ ಮತ್ತು ಖರ್ಚಿನ ಅನಿಶ್ಚಿತ ಪರಿಣಾಮವನ್ನು ಸೇರಿಸುತ್ತದೆ. ಆ ಪರಿಣಾಮವನ್ನು ಜಿಲ್ಲಾ ಪಂಚಾಯತ್ ಬಜೆಟ್‌ಗಳಿಂದ ಅಳೆಯಲಾಗಿದೆ; ಇಡೀ ರಾಜ್ಯಕ್ಕೆ ಭಿನ್ನವಾಗಿರಬಹುದು.",
 sL3b:"ಅಗತ್ಯವನ್ನು ಅಭಿವೃದ್ಧಿ ಅಂಕದಿಂದ ಅಳೆಯಲಾಗುತ್ತದೆ.",
 sL3:"ಆರೋಗ್ಯ ಅಂಕವು ಲಸಿಕೆಯನ್ನು ಮಾತ್ರ ಒಳಗೊಂಡಿದೆ; ನಿಜವಾದ ಅಗತ್ಯ ಹೆಚ್ಚಿರಬಹುದು.",
 sL4b:"ಹಣದುಬ್ಬರವು 2022-23 ರಿಂದ 2024-25ರ ಸರಾಸರಿಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.",
 sL4:"ವಿದ್ಯುತ್ ಮತ್ತು ಇಂಧನ ಬೆಲೆಗಳು ತೀವ್ರವಾಗಿ ಬದಲಾಗುತ್ತವೆ; ಉತ್ತಮ ಅಂಕಿ ಇದ್ದರೆ ಬದಲಿಸಿ.",
 sL5b:"2026-27 ಕಾಲಂ ಸರ್ಕಾರದ ಸ್ವಂತ ಬಜೆಟ್.",
 sL5:"ಕೈಗಾರಿಕೆ, ಡಿಜಿಟಲ್ ಮತ್ತು ಮಾನವ ಸಂಪನ್ಮೂಲಕ್ಕೆ ಹೋಲಿಸಬಹುದಾದ ಅಂಕಿ ಸಿಗಲಿಲ್ಲ. ಸಾರ್ವಜನಿಕ ಸೌಲಭ್ಯ ಎಂದರೆ ನೀರು ಸರಬರಾಜು ಮತ್ತು ಪೊಲೀಸ್.",
 sSrc:"ಮೂಲಗಳು",
 aTitle:"ಏನು ಕಂಡುಬಂದಿದೆ, ಎಷ್ಟು ನಂಬಬಹುದು",
 aLede:"ಮುಖ್ಯ ಫಲಿತಾಂಶಗಳು, ಅಂಕ ರಚನೆ, ಮಾದರಿಗಳ ನಿಖರತೆ ಮತ್ತು ದತ್ತಾಂಶ.",
 accT:"ಮಾದರಿ ನಿಖರತೆ",
 accNote:"ತಲಾ ಆದಾಯ ಮುನ್ಸೂಚನೆಯ ಸರಾಸರಿ ದೋಷ. ಕಡಿಮೆ ಇದ್ದರೆ ಉತ್ತಮ.",
 acc1:"ಬಜೆಟ್ ಬಳಸುವ ಅಭಿವೃದ್ಧಿ ಅಂಕದ ಮುನ್ಸೂಚನೆಯ ಸರಾಸರಿ ದೋಷ 1.9 ಅಂಕ; ಬದಲಾವಣೆ ಇಲ್ಲ ಎಂದು ಊಹಿಸಿದರೆ 2.1. ಇತ್ತೀಚಿನ ಅವಧಿಯಲ್ಲಿ ಮಾದರಿ ಹಿಂದೆ ಬಿತ್ತು (1.9 ವಿರುದ್ಧ 1.3).",
 acc2:"ಜಿಲ್ಲಾ ಆರ್ಥಿಕ ಬೆಳವಣಿಗೆಯ ಮಾದರಿ ರಾಜ್ಯದ ಸರಾಸರಿ ಊಹೆಗಿಂತ ಉತ್ತಮವಾಗಿರಲಿಲ್ಲ; ಆದ್ದರಿಂದ ಅದನ್ನು ಬಳಸಿಲ್ಲ.",
 acc3:"ಇವು ಅಂಕಿಗಳ ನಡುವಿನ ಸಂಬಂಧ ಮಾತ್ರ, ಕಾರಣದ ಪುರಾವೆ ಅಲ್ಲ.",
 metT:"ಸೂಚ್ಯಂಕ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
 src:"ದತ್ತಾಂಶ: ಕರ್ನಾಟಕ ಒಂದು ನೋಟ 2018-19 ರಿಂದ 2024-25. ಕನ್ನಡ ಪಠ್ಯ ಯಂತ್ರ-ಸಹಾಯಿತ ಅನುವಾದ."}};
const TN={en:["Tier 1 · Most developed","Tier 2 · Developing","Tier 3 · Lagging","Tier 4 · Least developed"],kn:["ಹಂತ 1 · ಹೆಚ್ಚು ಅಭಿವೃದ್ಧಿ","ಹಂತ 2 · ಅಭಿವೃದ್ಧಿಶೀಲ","ಹಂತ 3 · ಹಿಂದುಳಿದ","ಹಂತ 4 · ಅತಿ ಹಿಂದುಳಿದ"]};
let D,year,layer="ddi",sel=null,cmp="__state",changes={},lang="en",W=null,timer=null;
let S=null;
const L=(en,kn)=>lang==="kn"?kn:en, dn=d=>lang==="kn"&&KD[d]?KD[d]:d, pn=p=>PN[lang][p], fl=i=>lang==="kn"&&FK[D.features[i].id]?FK[D.features[i].id]:D.features[i].label;
const fmt=v=>v==null||isNaN(v)?"–":(Math.abs(v)>=1000?Math.round(v).toLocaleString("en-IN"):Math.abs(v)>=10?v.toFixed(1):v.toFixed(2));
const rs=v=>"₹"+Math.round(v).toLocaleString("en-IN");
function col(t){t=Math.max(0,Math.min(1,t||0));const i=Math.min(RAMP.length-2,Math.floor(t*(RAMP.length-1))),f=t*(RAMP.length-1)-i,h=(s,k)=>parseInt(s.substr(1+2*k,2),16),a=RAMP[i],b=RAMP[i+1];return `rgb(${[0,1,2].map(k=>Math.round(h(a,k)+(h(b,k)-h(a,k))*f)).join(",")})`}
const rowsY=()=>D.rows.filter(r=>r.y===year),row=d=>D.rows.find(r=>r.y===year&&r.d===d);
const wsum=()=>W.reduce((a,b)=>a+b,0)||1, idx=sub=>sub.reduce((a,v,i)=>a+v*W[i],0)/wsum();
function scaled(i,v){const [lo,hi]=D.bounds[year][D.features[i].id];const s=hi>lo?(Math.min(hi,Math.max(lo,v))-lo)/(hi-lo)*100:50;return D.features[i].hib?s:100-s}
const PI=()=>D.params.map(p=>D.features.map((f,i)=>f.p===p?i:-1).filter(i=>i>=0));
function score(x){const sub=PI().map(ii=>ii.reduce((a,i)=>a+scaled(i,x[i]),0)/ii.length);return{sub,ddi:idx(sub)}}
const tierOf=v=>v>=D.tierCuts[0]?0:v>=D.tierCuts[1]?1:v>=D.tierCuts[2]?2:3;
const ridge=x=>{const r=D.ridge;return r.b+x.reduce((a,v,i)=>a+r.coef[i]*(v-r.mean[i])/r.std[i],0)};
const val=r=>layer==="ddi"?idx(r.sub):r.sub[D.params.indexOf(layer)];
const sorted=()=>rowsY().slice().sort((a,b)=>val(b)-val(a)), rankOf=d=>rowsY().slice().sort((a,b)=>idx(b.sub)-idx(a.sub)).findIndex(x=>x.d===d)+1;
const med=a=>{a=[...a].sort((p,q)=>p-q);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const quant=(a,q)=>{a=[...a].sort((p,q2)=>p-q2);const k=(a.length-1)*q,f=Math.floor(k);return a[f]+(a[Math.min(f+1,a.length-1)]-a[f])*(k-f)};
const T=k=>TX[lang][k];
const chip=t=>`<span class="chip" style="background:${TC[t]};color:${t===2?"#101716":"#fff"}">${TN[lang][t]}</span>`;
function i18n(){document.documentElement.lang=lang;document.querySelectorAll("[data-t]").forEach(e=>{if(!e.dataset.en)e.dataset.en=e.textContent;e.textContent=T(e.dataset.t)||e.dataset.en});
  $("play").textContent=timer?L("❚❚ Pause","❚❚ ನಿಲ್ಲಿಸು"):L("▶ Play timeline",T("play"));
  $("layer").innerHTML=`<option value="ddi">${L("Overall development index","ಒಟ್ಟು ಅಭಿವೃದ್ಧಿ ಸೂಚ್ಯಂಕ")}</option>`+D.params.map(p=>`<option value="${p}">${pn(p)}</option>`).join("");$("layer").value=layer}

function drawMap(){const m=D.map,s=$("mapsvg"),rs_=rowsY(),vs=rs_.map(val),lo=Math.min(...vs),hi=Math.max(...vs);
  s.setAttribute("viewBox",`0 0 ${m.w} ${m.h}`);
  if(!s.childElementCount)s.innerHTML=Object.entries(m.paths).map(([d,p])=>`<path d="${p}" data-d="${esc(d)}"></path>`).join("");
  s.querySelectorAll("path").forEach(p=>{const d=p.dataset.d,r=row(d);p.setAttribute("fill",r?col((val(r)-lo)/(hi-lo||1)):"#ccc");p.classList.toggle("sel",d===sel||(sel==="Vijayanagara"&&d==="Ballari"));
    p.onmousemove=e=>{const b=$("mapbox").getBoundingClientRect(),tip=$("tip");tip.textContent=`${dn(d)}${d==="Ballari"&&year>="2021"?L(" (shape incl. Vijayanagara)"," (ವಿಜಯನಗರ ಸೇರಿ)"):""} · ${val(r).toFixed(1)} · #${sorted().findIndex(x=>x.d===d)+1}`;tip.style.display="block";tip.style.left=Math.min(e.clientX-b.left+12,b.width-230)+"px";tip.style.top=(e.clientY-b.top+12)+"px"};
    p.onmouseleave=()=>$("tip").style.display="none";p.onclick=()=>select(d)});
  $("lgLo").textContent=lo.toFixed(0);$("lgHi").textContent=hi.toFixed(0);$("lgBar").style.background=`linear-gradient(90deg,${RAMP.join(",")})`}
function drawRank(){const rs_=sorted(),hi=Math.max(...rs_.map(val));
  $("rankTitle").textContent=`${layer==="ddi"?L("Development index","ಅಭಿವೃದ್ಧಿ ಸೂಚ್ಯಂಕ"):pn(layer)}, ${year}`;
  $("rank").innerHTML=rs_.map((r,i)=>`<button class="row ${r.d===sel?"sel":""}" data-d="${esc(r.d)}"><span class="num small mute">${i+1}</span><span><b>${esc(dn(r.d))}</b> ${layer==="ddi"&&r.rr?`<span class="small mute">(${r.rr[0]}–${r.rr[1]})</span>`:""}<div class="bar" style="width:${val(r)/hi*100}%;background:${TC[tierOf(idx(r.sub))]}"></div></span><span class="num" style="text-align:right">${val(r).toFixed(1)}</span></button>`).join("");
  $("rank").querySelectorAll(".row").forEach(b=>b.onclick=()=>select(b.dataset.d))}
function drawWeights(){$("wgrid").innerHTML=D.params.map((p,i)=>`<label>${pn(p)}<span class="num" id="wv${i}">${W[i].toFixed(1)}</span><input type="range" min="0" max="3" step="0.1" value="${W[i]}" id="w${i}" aria-label="${pn(p)}"></label>`).join("");
  D.params.forEach((p,i)=>$("w"+i).oninput=e=>{W[i]=+e.target.value;$("wv"+i).textContent=W[i].toFixed(1);preset(null);refresh(false)})}
function preset(k){$("wpreset").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p===k));
  if(k){W=k==="eq"?D.params.map(()=>1):D.pcaWeights.map(w=>+(w*9).toFixed(2));drawWeights();refresh(false)}}

function drawProfile(){const r=row(sel),rs_=rowsY(),rk=rankOf(sel),t=tierOf(idx(r.sub)),mi=D.params.map((p,i)=>med(rs_.map(x=>x.sub[i])));
  const hist=D.years.map(y=>D.rows.find(x=>x.y===y&&x.d===sel)).filter(Boolean),fc=(D.forecast[sel]||[]);
  const pts=hist.map(h=>[+h.y.slice(0,4),idx(h.sub)]),eqShift=idx(r.sub)-r.ddi,fpts=fc.map(f=>[+f[0].slice(0,4),f[1]+eqShift,f[2]+eqShift,f[3]+eqShift]);
  const all=[...pts.map(p=>p[1]),...fpts.flatMap(f=>[f[2],f[3]])],mn=Math.min(...all)-2,mx=Math.max(...all)+2,x0=2018,x1=2026,Wd=300,H=96,X=v=>8+(v-x0)/(x1-x0)*(Wd-16),Y=v=>H-8-(v-mn)/(mx-mn)*(H-20);
  const band=fpts.length?`<path d="M${X(pts.at(-1)[0])},${Y(pts.at(-1)[1])} ${fpts.map(f=>`L${X(f[0])},${Y(f[3])}`).join(" ")} ${fpts.slice().reverse().map(f=>`L${X(f[0])},${Y(f[2])}`).join(" ")} Z" fill="currentColor" opacity=".12"/>`:"";
  const sh=r.shap?r.shap.map((v,i)=>[i,v]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,6):[];
  $("profile").innerHTML=`<div><p class="mute small" style="margin:0 0 12px">${year}${sel==="Ballari"&&year>="2021"?L(" · excludes Vijayanagara from 2021-22"," · 2021-22ರಿಂದ ವಿಜಯನಗರ ಹೊರತು"):""}</p>
    <div class="big num">${idx(r.sub).toFixed(1)}</div><div class="small mute">${L("development index (0–100) · rank","ಅಭಿವೃದ್ಧಿ ಸೂಚ್ಯಂಕ · ಶ್ರೇಣಿ")} ${rk} / ${rs_.length}${r.rr?` · ${L("range under other weights","ಇತರ ತೂಕಗಳಲ್ಲಿ")} ${r.rr[0]}–${r.rr[1]}`:""}</div>
    <p style="margin:12px 0">${chip(t)}</p>
    <p class="small" style="margin:0 0 4px"><b>${L("Per-capita income","ತಲಾ ಆದಾಯ")}</b> <span class="num">${r.pci?rs(r.pci):"–"}</span> · <b>${L("Population","ಜನಸಂಖ್ಯೆ")}</b> <span class="num">${r.pop?(r.pop/1e5).toFixed(1)+L(" lakh"," ಲಕ್ಷ"):"–"}</span></p>
    <svg class="spark" viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none" aria-label="Index trend and forecast">${band}<polyline fill="none" stroke="currentColor" stroke-width="2" points="${pts.map(p=>X(p[0])+","+Y(p[1])).join(" ")}"/>${fpts.length?`<polyline fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" points="${X(pts.at(-1)[0])},${Y(pts.at(-1)[1])} ${fpts.map(f=>X(f[0])+","+Y(f[1])).join(" ")}"/>`:""}${pts.map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" ${p[0]===+year.slice(0,4)?'style="fill:var(--acc)"':'fill="currentColor"'}/>`).join("")}</svg>
    <div class="small mute" style="display:flex;justify-content:space-between"><span class="num">2018-19</span><span style="text-align:right">${L("dashed = forecast to 2026-27 (80% band)","ಡ್ಯಾಶ್ = 2026-27ರವರೆಗೆ ಮುನ್ಸೂಚನೆ")}</span></div></div>
    <div><h3 style="margin-bottom:10px">${L("Nine parameters","ಒಂಬತ್ತು ಅಂಶಗಳು")} <span class="small mute">(${L("upright mark = state median","ಲಂಬ ಗುರುತು = ರಾಜ್ಯ ಮಧ್ಯಮ")})</span></h3><div class="subs">${D.params.map((p,i)=>`<div class="sub"><span>${pn(p)}</span><div class="track"><div class="f" style="width:${r.sub[i]}%;background:${col(r.sub[i]/100)}"></div><div class="m" style="left:${mi[i]}%"></div></div><span class="num" style="text-align:right">${r.sub[i].toFixed(0)}</span></div>`).join("")}</div>
    ${sh.length?`<h3 style="margin:18px 0 8px">${L("What drives its income estimate","ಆದಾಯ ಅಂದಾಜನ್ನು ಪ್ರಭಾವಿಸುವವು")} <span class="small mute">(SHAP)</span></h3><div class="drv">${sh.map(([i,v])=>`<span>${esc(fl(i))}${r.est.includes(i)?'<span class="est">est.</span>':""}</span><span class="num ${v>0?"up":"down"}" style="text-align:right">${v>0?"+":""}${(100*(Math.exp(v)-1)).toFixed(1)}%</span>`).join("")}</div><p class="small mute" style="margin:6px 0 0">${L("How much each indicator pushes this district's estimated income above or below the state average.","ಪ್ರತಿ ಸೂಚಕ ಈ ಜಿಲ್ಲೆಯ ಅಂದಾಜು ಆದಾಯವನ್ನು ರಾಜ್ಯ ಸರಾಸರಿಗಿಂತ ಎಷ್ಟು ಏರಿಸುತ್ತದೆ/ಇಳಿಸುತ್ತದೆ.")}</p>`:""}</div>`}

function drawCompare(){const rs_=rowsY(),r=row(sel);let o,name;
  if(cmp==="__state"){name=L("State median","ರಾಜ್ಯ ಮಧ್ಯಮ");o={sub:D.params.map((p,i)=>med(rs_.map(x=>x.sub[i]))),x:D.features.map((f,i)=>med(rs_.map(x=>x.x[i]))),pci:med(rs_.filter(x=>x.pci).map(x=>x.pci))}}
  else if(cmp==="__t1"){const t1=rs_.filter(x=>tierOf(idx(x.sub))===0);name=L("Tier 1 average","ಹಂತ 1 ಸರಾಸರಿ");const av=a=>a.reduce((p,q)=>p+q,0)/a.length;o={sub:D.params.map((p,i)=>av(t1.map(x=>x.sub[i]))),x:D.features.map((f,i)=>av(t1.map(x=>x.x[i]))),pci:av(t1.filter(x=>x.pci).map(x=>x.pci))}}
  else{o=row(cmp);name=dn(cmp);if(!o){cmp="__state";return drawCompare()}}
  $("cmpTitle").textContent=`${dn(sel)} ${L("vs","ವಿರುದ್ಧ")} ${name}`;
  const opts=[["__state",L("State median","ರಾಜ್ಯ ಮಧ್ಯಮ")],["__t1",L("Tier 1 average","ಹಂತ 1 ಸರಾಸರಿ")],...rs_.map(x=>x.d).filter(d=>d!==sel).sort().map(d=>[d,dn(d)])];
  $("cmpSel").innerHTML=opts.map(([v,t])=>`<option value="${esc(v)}" ${v===cmp?"selected":""}>${esc(t)}</option>`).join("");
  const line=(lab,a,b,unit,hib=true)=>{const better=a==null||b==null?"":(hib?a>b:a<b)?"up":a===b?"":"down";return `<tr><td>${esc(lab)}${unit?` <span class="small mute">${esc(unit)}</span>`:""}</td><td class="num ${better}">${fmt(a)}</td><td class="num">${fmt(b)}</td></tr>`};
  $("cmpTab").innerHTML=`<thead><tr><th></th><th>${esc(dn(sel))}</th><th>${esc(name)}</th></tr></thead><tbody>${line(L("Development index","ಅಭಿವೃದ್ಧಿ ಸೂಚ್ಯಂಕ"),idx(r.sub),idx(o.sub))}${line(L("Per-capita income","ತಲಾ ಆದಾಯ"),r.pci,o.pci,"₹")}
    ${D.params.map((p,i)=>line(pn(p),r.sub[i],o.sub[i])).join("")}${D.features.map((f,i)=>f.fixed?"":line(fl(i),r.x[i],o.x[i],f.unit,f.hib)).join("")}</tbody>`}

function suggestions(){const r=row(sel),rs_=rowsY(),base=score(r.x).ddi,out=[];
  D.features.forEach((f,i)=>{if(f.fixed||((D.planner||{})[f.id]||{}).on===false)return;const tgt=quant(rs_.map(x=>x.x[i]),f.hib?.75:.25);if(f.hib?r.x[i]>=tgt:r.x[i]<=tgt)return;const x=r.x.slice();x[i]=tgt;const g=score(x).ddi-base;if(g>0.05)out.push({i,tgt,g})});
  return out.sort((a,b)=>b.g-a.g).slice(0,6)}
function drawSug(){const s=suggestions(),r=row(sel);$("sugTitle").textContent=L(`Where ${dn(sel)} can gain most`,`${dn(sel)} ಹೆಚ್ಚು ಲಾಭ ಪಡೆಯಬಹುದಾದ ಕ್ಷೇತ್ರಗಳು`);
  $("sug").innerHTML=s.length?s.map(o=>{const f=D.features[o.i];return `<div class="sg"><div><b>${f.hib?L("Raise","ಹೆಚ್ಚಿಸಿ:"):L("Bring down","ಕಡಿಮೆ ಮಾಡಿ:")} ${esc(lang==="kn"?fl(o.i):f.label.charAt(0).toLowerCase()+f.label.slice(1))}</b>${r.est.includes(o.i)?'<span class="est">est.</span>':""}<div class="small mute">${L("from","")} <span class="num">${fmt(r.x[o.i])}</span> → <span class="num">${fmt(o.tgt)}</span> ${esc(f.unit)} · ${pn(f.p)}</div></div><div class="gain num">+${o.g.toFixed(1)}</div></div>`}).join(""):`<p class="mute">${L("Already at or above the top-quarter level on every adjustable indicator this year.","ಈ ವರ್ಷ ಎಲ್ಲ ಸೂಚಕಗಳಲ್ಲೂ ಈಗಾಗಲೇ ಮೇಲಿನ ಮಟ್ಟದಲ್ಲಿದೆ.")}</p>`;
  $("applyAll").onclick=()=>{changes={};s.forEach(o=>changes[o.i]=o.tgt);drawSim();go("simulator")}}

const smax=i=>{const b=D.bounds[year][D.features[i].id][1],v=row(sel).x[i];return +(Math.max(2*v,1.25*b,1e-6)).toPrecision(3)};
function drawSim(){const r=row(sel);$("simName").textContent=`${dn(sel)}, ${year}`;
  $("sliders").innerHTML=D.params.map(p=>`<details ${Object.keys(changes).some(i=>D.features[i].p===p)?"open":""}><summary>${pn(p)}</summary>${D.features.map((f,i)=>f.p!==p?"":`<div class="sl"><label for="s${i}">${esc(fl(i))}${r.est.includes(i)?'<span class="est">est.</span>':""}${f.fixed?` <span class="mute small">(${L("fixed","ಸ್ಥಿರ")})</span>`:""}</label><input type="range" id="s${i}" min="0" max="${smax(i)}" step="${smax(i)/400}" value="${i in changes?changes[i]:r.x[i]}" ${f.fixed?"disabled":""}><span class="v" id="v${i}"></span></div>`).join("")}</details>`).join("");
  D.features.forEach((f,i)=>$("s"+i).oninput=e=>{changes[i]=+e.target.value;update()});update()}
function evalX(x){const r=row(sel),s=score(x),b=score(r.x),others=rowsY().filter(o=>o.d!==sel).map(o=>idx(o.sub));
  return{s,b,rk:others.filter(v=>v>s.ddi).length+1,rk0:others.filter(v=>v>b.ddi).length+1,n:others.length+1,pci:r.pci?r.pci*Math.exp(ridge(x)-ridge(r.x)):null}}
function update(){const r=row(sel),x=r.x.map((v,i)=>i in changes?changes[i]:v);
  D.features.forEach((f,i)=>{const c=r.x[i]?Math.round((x[i]/r.x[i]-1)*100):0;$("v"+i).textContent=`${fmt(x[i])} ${f.unit}${i in changes&&x[i]!==r.x[i]?(r.x[i]?` (${c>0?"+":""}${c}%)`:` (${L("now 0","ಈಗ 0")})`):""}`});
  const e=evalX(x),t=tierOf(e.s.ddi),dd=e.s.ddi-e.b.ddi,dp=e.pci&&r.pci?(e.pci/r.pci-1)*100:0;
  $("kDdi").textContent=e.s.ddi.toFixed(1);$("dDdi").textContent=Math.abs(dd)>.004?`${dd>0?"+":""}${dd.toFixed(1)} ${L("pts","ಅಂಕ")}`:"";$("dDdi").className="delta "+(dd>0?"up":"down");
  $("kRank").textContent=`${e.rk} / ${e.n}`;$("dRank").textContent=e.rk!==e.rk0?`${e.rk<e.rk0?"▲":"▼"} ${Math.abs(e.rk-e.rk0)}`:"";$("dRank").className="delta "+(e.rk<e.rk0?"up":"down");
  $("kTier").innerHTML=chip(t);$("kPci").textContent=e.pci?rs(e.pci):"–";$("dPci").textContent=Math.abs(dp)>=.05?`${dp>0?"+":""}${dp.toFixed(1)}%`:"";$("dPci").className="delta "+(dp>0?"up":"down");
  $("simSubs").innerHTML=D.params.map((p,i)=>`<div class="sub" style="grid-template-columns:minmax(0,118px) minmax(0,1fr) 40px"><span class="small">${pn(p)}</span><div class="track"><div class="f" style="width:${e.s.sub[i]}%;background:${col(e.s.sub[i]/100)}"></div><div class="m" style="left:${e.b.sub[i]}%"></div></div><span class="num small" style="text-align:right">${e.s.sub[i].toFixed(0)}</span></div>`).join("")}

/* ---- budget planner: unit costs are illustrative assumptions (₹ lakh per unit); weights come from src/planner_weights.py ---- */
const LEVERS=[
 {f:"schools_per_lakh",en:"New school",kn:"ಹೊಸ ಶಾಲೆ",cost:60,per:r=>1e5/r.pop},
 {f:"anganwadis_per_lakh",en:"Anganwadi centre",kn:"ಅಂಗನವಾಡಿ ಕೇಂದ್ರ",cost:15,per:r=>1e5/r.pop},
 {f:"rural_road_km_per_100km2",en:"Rural road (per km)",kn:"ಗ್ರಾಮೀಣ ರಸ್ತೆ (ಕಿ.ಮೀ.)",cost:45,per:r=>100/r.area},
 {f:"highway_km_per_100km2",en:"District/state road (per km)",kn:"ಜಿಲ್ಲಾ/ರಾಜ್ಯ ರಸ್ತೆ (ಕಿ.ಮೀ.)",cost:250,per:r=>100/r.area},
 {f:"piped_water_schemes_per_lakh",en:"Piped water scheme",kn:"ಕೊಳವೆ ನೀರು ಯೋಜನೆ",cost:120,per:r=>1e5/r.pop},
 {f:"police_stations_per_lakh",en:"Police station",kn:"ಪೊಲೀಸ್ ಠಾಣೆ",cost:400,per:r=>1e5/r.pop},
 {f:"irrigated_share_pct",en:"Irrigation (per hectare)",kn:"ನೀರಾವರಿ (ಹೆಕ್ಟೇರ್)",cost:2,per:r=>100/r.sown},
 {f:"electricity_consumers_per_1000",en:"Electricity connection",kn:"ವಿದ್ಯುತ್ ಸಂಪರ್ಕ",cost:0.3,per:r=>1000/r.pop}];
/* Shares a budget B between items {w weight, gap shortage 0-1, cost per unit, need units}. Nothing goes to an item without a shortage. */
function shareOut(items,B,maxShare=.4){const n=items.length,money=Array(n).fill(0),units=Array(n).fill(0),act=items.map((t,i)=>i).filter(i=>items[i].w>0&&items[i].gap>0&&items[i].cost>0&&items[i].need>=1);
  let left=B;const full=i=>Math.floor(items[i].need)*items[i].cost,cap1=Math.max(maxShare,act.length?1/act.length:1)*B;
  for(const cap of [i=>Math.min(full(i),cap1),full])for(let t=0;t<50&&left>1e-6;t++){const o=act.filter(i=>money[i]<cap(i)-1e-9);if(!o.length)break;const sw=o.reduce((a,i)=>a+items[i].w*items[i].gap,0);let used=0;for(const i of o){const d=Math.min(left*items[i].w*items[i].gap/sw,cap(i)-money[i]);money[i]+=d;used+=d}left-=used}
  let spent=0;for(const i of act){units[i]=Math.floor(money[i]/items[i].cost+1e-9);spent+=units[i]*items[i].cost}
  for(let t=0;t<5000;t++){let best=-1,bv=0;for(const i of act){if(units[i]+1>items[i].need||spent+items[i].cost>B+1e-9)continue;const v=items[i].w*items[i].gap*(money[i]-units[i]*items[i].cost+items[i].cost)/items[i].cost;if(v>bv){bv=v;best=i}}if(best<0)break;units[best]++;spent+=items[best].cost}
  return{units,spent}}
function drawCosts(){$("budTitle").textContent=L(`Budget planner for ${dn(sel)}`,`${dn(sel)} ಬಜೆಟ್ ಯೋಜಕ`);
  $("costTab").innerHTML=`<thead><tr><th>${L("Item","ವಸ್ತು")}</th><th>${L("Weight","ತೂಕ")}</th><th>${L("Cost per unit (₹ lakh)","ಘಟಕ ವೆಚ್ಚ (₹ ಲಕ್ಷ)")}</th></tr></thead><tbody>${LEVERS.map((l,k)=>`<tr><td><label class="pick"><input type="checkbox" id="o${k}" ${l.on?"checked":""}>${esc(L(l.en,l.kn))}</label></td><td><input type="number" min="0" max="5" step="0.1" value="${l.w}" id="w${k}" aria-label="${esc(l.en)}: ${L("weight","ತೂಕ")}"></td><td><input type="number" min="0" step="any" value="${l.cost}" id="c${k}" aria-label="${esc(l.en)}: ${L("cost","ವೆಚ್ಚ")}"></td></tr>`).join("")}</tbody>`;
  LEVERS.forEach((l,k)=>{$("o"+k).onchange=e=>{l.on=e.target.checked;plan()};$("w"+k).onchange=e=>{l.w=Math.min(5,Math.max(0,+e.target.value||0));e.target.value=l.w;plan()};$("c"+k).onchange=e=>{l.cost=Math.max(0,+e.target.value||0);plan()}})}
/* Level now = middle value of the latest three editions, so one odd year does not create a shortage. Target = top-quarter level of the year. */
function needs(){const r=row(sel),ys=D.years.filter(y=>y<=year).slice(-3);return LEVERS.map(l=>{const i=D.features.findIndex(f=>f.id===l.f),h=ys.map(y=>D.rows.find(o=>o.y===y&&o.d===sel)).filter(Boolean).map(o=>o.x[i]),now=quant(h,.5),target=quant(rowsY().map(o=>o.x[i]),.75),per=l.per(r),ok=isFinite(per)&&per>0&&target>0,wet=(((D.planner||{})[l.f]||{}).skip||[]).includes(sel),gap=ok&&!wet?Math.max(0,(target-now)/target):0;return{l,i,now,target,per,gap,cost:l.cost,w:l.on?l.w:0,need:ok&&gap>0?(target-now)/per:0}})}
function plan(){const r=row(sel),B=Math.max(0,+$("budIn").value||0)*100,N=needs(),{units,spent}=shareOut(N,B),x=r.x.slice();N.forEach((n,k)=>{if(units[k])x[n.i]+=n.per*units[k]});
  const e=evalX(x),t=tierOf(e.s.ddi),names=a=>a.map(n=>esc(L(n.l.en,n.l.kn))).join(", "),off=N.filter(n=>!n.l.on||!(n.l.w>0)),fine=N.filter(n=>n.l.on&&n.l.w>0&&n.need<1),small=N.filter((n,k)=>B>0&&n.w>0&&n.need>=1&&!units[k]);
  $("budOut").innerHTML=`<div class="kpi"><div><span class="small mute">${L("Index","ಸೂಚ್ಯಂಕ")}</span><b class="num">${e.b.ddi.toFixed(1)} → ${e.s.ddi.toFixed(1)}</b></div><div><span class="small mute">${L("Rank","ಶ್ರೇಣಿ")}</span><b class="num">${e.rk0} → ${e.rk}</b></div><div><span class="small mute">${L("Tier","ಹಂತ")}</span><br>${chip(t)}</div><div><span class="small mute">${L("Spent","ಖರ್ಚು")}</span><b class="num">₹${(spent/100).toFixed(1)} ${L("cr","ಕೋ")}</b></div></div>
   <table class="ctab"><thead><tr><th>${L("Item","ವಸ್ತು")}</th><th>${L("Shortage","ಕೊರತೆ")}</th><th>${L("Units","ಘಟಕಗಳು")}</th><th>₹ ${L("crore","ಕೋಟಿ")}</th></tr></thead><tbody>${N.map((n,k)=>({n,u:units[k]})).filter(o=>o.u).sort((a,b)=>b.u*b.n.cost-a.u*a.n.cost).map(({n,u})=>`<tr><td>${esc(L(n.l.en,n.l.kn))}<div class="small mute">${fmt(n.now)} → ${L("target","ಗುರಿ")} ${fmt(n.target)} ${esc(D.features[n.i].unit)}</div></td><td class="num">${Math.round(n.gap*100)}%</td><td class="num">${u.toLocaleString("en-IN")}</td><td class="num">${(u*n.cost/100).toFixed(1)}</td></tr>`).join("")||`<tr><td colspan="4" class="mute">${L("No selected item has a shortage this budget can pay for.","ಈ ಬಜೆಟ್‌ನಲ್ಲಿ ತುಂಬಬಹುದಾದ ಕೊರತೆ ಇಲ್ಲ.")}</td></tr>`}</tbody></table>
   <p class="small mute" style="margin:10px 0 0">${[fine.length&&`${L("No shortage","ಕೊರತೆ ಇಲ್ಲ")}: ${names(fine)}.`,off.length&&`${L("Switched off","ಆಯ್ಕೆಯಲ್ಲಿಲ್ಲ")}: ${names(off)}.`,small.length&&`${L("Share too small for one unit","ಒಂದು ಘಟಕಕ್ಕೂ ಸಾಲದು")}: ${names(small)}.`,B-spent>=100&&`₹${((B-spent)/100).toFixed(1)} ${L("crore not spent","ಕೋಟಿ ಉಳಿದಿದೆ")}.`].filter(Boolean).join(" ")}</p>
   <p style="margin:12px 0 0"><button class="btn ghost" id="budSim">${L("Open this plan in the simulator","ಈ ಯೋಜನೆಯನ್ನು ಸಿಮ್ಯುಲೇಟರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ")}</button></p>`;
  $("budSim").onclick=()=>{changes={};x.forEach((v,i)=>{if(v!==r.x[i])changes[i]=v});drawSim();go("simulator")}}

function drawFind(){const I=D.insights,m=I.moran.at(-1),best=I.scores.filter(s=>s.test.startsWith("time")).sort((a,b)=>a.mape_pct-b.mape_pct)[0],un=I.scores.filter(s=>s.test.startsWith("unseen")).sort((a,b)=>a.mape_pct-b.mape_pct)[0];
  const sig=I.fe.filter(f=>f.p_value<0.05);
  const cards=[[L("Development clusters on the map","ಅಭಿವೃದ್ಧಿ ಭೌಗೋಳಿಕವಾಗಿ ಗುಂಪುಗೂಡುತ್ತದೆ"),L(`Neighbouring districts have similar scores (Moran's I ${m.morans_i}, p ${m.p_value}, ${m.year}). The coast and Malnad form a high cluster; Kalyana Karnataka in the north-east a low one, so regional programmes may work better than district-by-district ones.`,`ನೆರೆಯ ಜಿಲ್ಲೆಗಳ ಅಂಕಗಳು ಹೋಲುತ್ತವೆ (Moran's I ${m.morans_i}). ಕರಾವಳಿ ಮತ್ತು ಮಲೆನಾಡು ಉನ್ನತ ಗುಂಪು; ಕಲ್ಯಾಣ ಕರ್ನಾಟಕ ಕೆಳ ಗುಂಪು.`)],
   [L("Income model accuracy","ಆದಾಯ ಮಾದರಿಯ ನಿಖರತೆ"),L(`Predicting the two most recent years from earlier ones, the best model (${best.model.replace("_"," ")}) is off by ${best.mape_pct.toFixed(1)}% on average. For districts it has never seen it is off by ${un.mape_pct.toFixed(1)}%.`,`ಇತ್ತೀಚಿನ ಎರಡು ವರ್ಷಗಳಿಗೆ ಸರಾಸರಿ ದೋಷ ${best.mape_pct.toFixed(1)}%; ಕಾಣದ ಜಿಲ್ಲೆಗಳಿಗೆ ${un.mape_pct.toFixed(1)}%.`)],
   [L("Within districts, no clear income link yet","ಜಿಲ್ಲೆಯೊಳಗೆ ಸ್ಪಷ್ಟ ಸಂಬಂಧ ಇನ್ನೂ ಇಲ್ಲ"),L(`Comparing each district only with itself over time (district and year fixed effects), ${sig.length?sig.length+" parameter(s) showed":"no parameter showed"} a statistically clear link with income over these six years. Cross-district patterns describe how districts differ; they do not yet prove what change would raise income.`,`ಪ್ರತಿ ಜಿಲ್ಲೆಯನ್ನು ಅದರೊಂದಿಗೇ ಹೋಲಿಸಿದಾಗ, ಆರು ವರ್ಷಗಳಲ್ಲಿ ಯಾವುದೇ ಅಂಶ ಆದಾಯದೊಂದಿಗೆ ಸ್ಪಷ್ಟ ಸಂಬಂಧ ತೋರಿಸಿಲ್ಲ.`)],
   [L("Data-driven weights","ದತ್ತಾಂಶ ಆಧಾರಿತ ತೂಕ"),L(`The first principal component explains ${(I.pcaVar[0]*100).toFixed(0)}% of the variation in the nine scores. It leans on human capital, industry, digital connectivity, energy and education, and gives agriculture and healthcare no weight because they move against the others.`,`ಮೊದಲ ಪ್ರಧಾನ ಘಟಕ ${(I.pcaVar[0]*100).toFixed(0)}% ವ್ಯತ್ಯಾಸ ವಿವರಿಸುತ್ತದೆ.`)],
   [L("Forecasts","ಮುನ್ಸೂಚನೆಗಳು"),L(`Back-tested on 2023-24 and 2024-25, keeping each district's latest score beat straight-line trends (error ${I.fcMae} points), so the forecast is mostly flat with an 80% band. Scores are relative to other districts each year.`,`ಇತ್ತೀಚಿನ ಅಂಕವನ್ನೇ ಮುಂದುವರಿಸುವುದು ಉತ್ತಮ ಎಂದು ಪರೀಕ್ಷೆ ತೋರಿಸಿದೆ (ದೋಷ ${I.fcMae}).`)],
   [L("Rank stability","ಶ್ರೇಣಿ ಸ್ಥಿರತೆ"),L("Grey ranges in the ranking show each district's 5th–95th percentile rank across 3,000 random weightings. Narrow ranges are robust; wide ones depend on what you value.","ಶ್ರೇಣಿ ಪಟ್ಟಿಯ ಬೂದು ವ್ಯಾಪ್ತಿ 3,000 ಯಾದೃಚ್ಛಿಕ ತೂಕಗಳಲ್ಲಿ ಶ್ರೇಣಿಯನ್ನು ತೋರಿಸುತ್ತದೆ.")]];
  $("find").innerHTML=cards.map(([h,p])=>`<div class="card"><h3>${esc(h)}</h3><p class="small" style="margin:0">${esc(p)}</p></div>`).join("")}

async function save(filename,data,mime,at="dlMsg"){const msg=$(at);msg.textContent="";
  try{const dl=window.claude?await claude.use("downloads"):null;if(dl){await dl.save({filename,data});msg.textContent=L("Saved.","ಉಳಿಸಲಾಗಿದೆ.");return}}catch(e){msg.textContent=L("Download was declined or unavailable.","ಡೌನ್‌ಲೋಡ್ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.");return}
  const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:mime}));const a=document.createElement("a");a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function csv(){const q=v=>{v=v==null?"":String(v);return /[",\n]/.test(v)?`"${v.replace(/"/g,'""')}"`:v};
  const head=["year","district","development_index","rank","tier",...D.params.map(p=>p+"_index"),"per_capita_income_rs",...D.features.map(f=>f.id)];
  const rs_=rowsY().slice().sort((a,b)=>idx(b.sub)-idx(a.sub));return [head.join(","),...rs_.map((r,k)=>[year,r.d,idx(r.sub).toFixed(2),k+1,TN.en[tierOf(idx(r.sub))],...r.sub.map(v=>v.toFixed(2)),r.pci??"",...r.x.map(v=>v==null?"":+v.toFixed(4))].map(q).join(","))].join("\n")}
async function pdf(){const msg=$("dlMsg");try{if(!window.jspdf){msg.textContent=L("Loading PDF tool…","PDF ಉಪಕರಣ ಲೋಡ್…");await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";s.onload=ok;s.onerror=no;document.head.append(s)})}
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:"pt",format:"a4"}),r=row(sel),s=suggestions();let y=56;const P=(t,sz=11,b=false)=>{doc.setFont("helvetica",b?"bold":"normal");doc.setFontSize(sz);doc.splitTextToSize(t,500).forEach(l=>{doc.text(l,48,y);y+=sz*1.35})};
  P(`${sel} - district development report, ${year}`,18,true);y+=6;P(`Development index ${idx(r.sub).toFixed(1)} / 100 · rank ${rankOf(sel)} of ${rowsY().length} · ${TN.en[tierOf(idx(r.sub))]}`,12);
  P(`Per-capita income: ${r.pci?"Rs "+Math.round(r.pci).toLocaleString("en-IN"):"n/a"} · Population: ${r.pop?(r.pop/1e5).toFixed(1)+" lakh":"n/a"}`);y+=8;P("Nine parameter scores (0-100)",13,true);
  D.params.map((p,i)=>`${PN.en[p]}: ${r.sub[i].toFixed(0)}`).forEach(t=>P(t));y+=8;P("Largest gains available",13,true);
  (s.length?s:[]).forEach(o=>{const f=D.features[o.i];P(`${f.hib?"Raise":"Lower"} ${f.label} from ${fmt(r.x[o.i])} to ${fmt(o.tgt)} ${f.unit}: +${o.g.toFixed(1)} points`)});
  y+=8;P("Weights used: "+D.params.map((p,i)=>`${PN.en[p]} ${W[i].toFixed(1)}`).join(", "),9);P("Source: Karnataka at a Glance 2018-19 to 2024-25; index and models from the Karnataka District Development project.",9);
  await save(`${sel.replace(/\s+/g,"_")}_${year}_report.pdf`,doc.output("blob"),"application/pdf")}catch(e){msg.textContent=L("Could not build the PDF here.","PDF ರಚಿಸಲಾಗಲಿಲ್ಲ.")}}

/* ---- shared district and year pickers: every [data-ctx] element shows the same choice ---- */
function drawCtx(){const ds=rowsY().map(r=>r.d).sort((a,b)=>dn(a).localeCompare(dn(b),lang)),own=W.some(w=>w!==W[0]);
  document.querySelectorAll("[data-ctx]").forEach(c=>{if(!c.childElementCount){c.innerHTML='<label><span></span><select class="cd"></select></label><label><span></span><select class="cy"></select></label><a class="small" href="#weights"></a>';
      c.querySelector(".cd").onchange=e=>select(e.target.value);c.querySelector(".cy").onchange=e=>{stop();setYear(e.target.value)}}
    const [a,b]=c.querySelectorAll("span"),cd=c.querySelector(".cd"),cy=c.querySelector(".cy"),w=c.querySelector("a");a.textContent=L("District","ಜಿಲ್ಲೆ");b.textContent=L("Year","ವರ್ಷ");
    cd.innerHTML=ds.map(d=>`<option value="${esc(d)}">${esc(dn(d))}</option>`).join("");cd.value=sel;cy.innerHTML=D.years.map(y=>`<option>${y}</option>`).join("");cy.value=year;
    w.hidden=!own;w.textContent=L("Using your own weights","ನಿಮ್ಮ ತೂಕಗಳನ್ನು ಬಳಸಲಾಗಿದೆ")})}
function drawPicked(){const r=row(sel),v=idx(r.sub);$("picked").innerHTML=`<div class="top"><h2>${esc(dn(sel))}</h2><b class="num">${v.toFixed(1)}</b></div><div class="ctl">${chip(tierOf(v))}<span class="small mute">${L("Rank","ಶ್ರೇಣಿ")} ${rankOf(sel)} / ${rowsY().length}, ${year}</span></div><div class="ctl"><a class="btn" href="#districts">${L("See why","ಕಾರಣ ನೋಡಿ")}</a><a class="btn ghost" href="#budget">${L("Plan a budget","ಬಜೆಟ್ ಯೋಜಿಸಿ")}</a></div>`}
function drawHome(){$("hbTitle").textContent=L(`For ${dn(sel)}`,`${dn(sel)} ಜಿಲ್ಲೆಗೆ`);
  $("hsNote").textContent=S?L(`The 2026-27 budget is ₹${inr(S.defaults.total)} crore. About ${S.defaults.share}% of it goes to the nine parameters if the 2024-25 pattern holds. See one way to share it.`,`2026-27ರ ಬಜೆಟ್ ₹${inr(S.defaults.total)} ಕೋಟಿ. 2024-25ರ ಮಾದರಿಯಂತೆ ಸುಮಾರು ${S.defaults.share}% ಒಂಬತ್ತು ಅಂಶಗಳಿಗೆ ಹೋಗುತ್ತದೆ.`):L("See one way to share the state budget across the nine parameters.","ರಾಜ್ಯ ಬಜೆಟ್ ಅನ್ನು ಒಂಬತ್ತು ಅಂಶಗಳಿಗೆ ಹಂಚುವ ಒಂದು ವಿಧಾನ ನೋಡಿ.")}
function drawAcc(){const s=D.insights.scores,N={ridge_regression:L("Ridge regression","ರಿಡ್ಜ್ ರಿಗ್ರೆಷನ್"),random_forest:L("Random forest","ರ‍್ಯಾಂಡಮ್ ಫಾರೆಸ್ಟ್"),gradient_boosting:L("Gradient boosting","ಗ್ರೇಡಿಯಂಟ್ ಬೂಸ್ಟಿಂಗ್")},g=(m,t)=>s.find(x=>x.model===m&&x.test.startsWith(t)).mape_pct.toFixed(1)+"%";
  $("accTab").innerHTML=`<thead><tr><th>${L("Model","ಮಾದರಿ")}</th><th>${L("Two latest years","ಇತ್ತೀಚಿನ ಎರಡು ವರ್ಷ")}</th><th>${L("Districts never seen","ಕಾಣದ ಜಿಲ್ಲೆಗಳು")}</th></tr></thead><tbody>${Object.keys(N).map(m=>`<tr><td>${N[m]}</td><td class="num">${g(m,"time")}</td><td class="num">${g(m,"unseen")}</td></tr>`).join("")}</tbody>`}

/* ---- state budget splitter. Its figures come from budget.html, which budget/src/split_budget.py --page writes ---- */
function split(c,o){const P=c.params,pool=o.total*o.share/100,n=P.length,sum=a=>a.reduce((x,y)=>x+y,0);
 const keep=P.map(p=>p.spent*Math.pow(1+((o.inflation||{})[p.name]??p.inflation)/100,o.years)),floor=keep.map(k=>k*o.protect/100),gap=P.map(p=>100-p.score),mg=sum(gap)/n;
 let a,status,left=0;
 if(pool<=sum(floor)){a=floor.map(f=>f*pool/sum(floor));status="short"}
 else{a=floor.slice();left=pool-sum(floor);const top=keep.map((k,i)=>Math.max(floor[i],k*(1+o.cap/100))),w=keep.map((k,i)=>k*Math.pow(gap[i]/mg,o.need));
  for(let t=0;t<60;t++){const op=a.map((_,i)=>i).filter(i=>a[i]<top[i]-1e-9);if(left<1e-6||!op.length)break;const sw=sum(op.map(i=>w[i]));let used=0;for(const i of op){const d=Math.min(left*w[i]/sw,top[i]-a[i]);a[i]+=d;used+=d}left-=used}
  status=left<1?"ok":"capped"}
 const ratio=sum(a)/sum(keep),r=Math.log(Math.max(ratio,1e-9))/Math.log(1.1),x=c.effect.map(k=>k*r);
 return{pool,keep,alloc:a,status,unallocated:Math.max(left,0),real_change_pct:(ratio-1)*100,score:c.next+x[1],low:c.next+Math.min(...x)-c.err,high:c.next+Math.max(...x)+c.err}}
const inr=v=>Math.round(v).toLocaleString("en-IN"),spc=v=>(v>=0.05?"+":v<=-0.05?"−":"")+Math.abs(v).toFixed(1)+"%",SK=["total","share","years","protect","need","cap"];let last=null;
function loadState(){fetch("budget.html").then(r=>r.text()).then(t=>{S=JSON.parse(t.match(/const C=(\{.*?\});\n/)[1]);$("sBox").hidden=false;sReset();drawState();drawHome()}).catch(e=>{console.error(e);$("sErr").textContent=L("The state budget figures could not be loaded. Reload the page to try again.","ರಾಜ್ಯ ಬಜೆಟ್ ಅಂಕಿಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ. ಪುಟವನ್ನು ಮತ್ತೆ ತೆರೆಯಿರಿ.")});
  $("sForm").onsubmit=e=>e.preventDefault();$("sForm").oninput=sDraw;$("sRows").oninput=sDraw;$("sReset").onclick=()=>{S.inf=null;sReset();drawState()};
  $("sCsv").onclick=()=>save("budget_split.csv","Parameter,Score now,Spent 2024-25 (Rs crore),Cost of same services,Suggested,Change after inflation %\n"+S.params.map((p,i)=>[p.name,p.score,p.spent,last.keep[i].toFixed(0),last.alloc[i].toFixed(0),((last.alloc[i]/last.keep[i]-1)*100).toFixed(1)].join(",")).join("\n"),"text/csv","sCsvMsg")}
function sReset(){SK.forEach(k=>$("s-"+k).value=S.defaults[k])}
function drawState(){if(!S)return;S.inf=S.inf||S.params.map(p=>p.inflation);
  $("sRows").innerHTML=S.params.map((p,i)=>`<tr><td>${pn(D.params[i])}</td><td class="num opt">${p.score.toFixed(0)}</td><td class="b"><span class="tr"><i id="sb${i}"></i><u id="sm${i}"></u></span></td><td class="num" id="sa${i}"></td><td id="sc${i}"></td><td class="num opt">${p.plan?inr(p.plan):`<span class="mute">${L("not found","ಸಿಗಲಿಲ್ಲ")}</span>`}</td><td class="opt"><input type="number" step=".1" min="-20" max="50" value="${S.inf[i]}" id="sf${i}" aria-label="${pn(D.params[i])}: ${L("inflation, % a year","ಹಣದುಬ್ಬರ, ವರ್ಷಕ್ಕೆ %")}"></td></tr>`).join("");sDraw()}
function sDraw(){const o={inflation:{}};for(const k of SK){const e=$("s-"+k);let v=parseFloat(e.value);if(!isFinite(v))v=S.defaults[k];if(e.min!=="")v=Math.max(+e.min,v);if(e.max!=="")v=Math.min(+e.max,v);o[k]=v}o.years=Math.round(o.years);
  S.params.forEach((p,i)=>{const v=parseFloat($("sf"+i).value);o.inflation[p.name]=S.inf[i]=isFinite(v)?Math.min(50,Math.max(-20,v)):p.inflation});
  const r=last=split(S,o),mx=Math.max(...r.alloc,...r.keep,1);
  $("so-share").textContent=o.share.toFixed(1)+"%";$("so-protect").textContent=o.protect+"%";$("so-need").textContent=o.need;$("so-cap").textContent=o.cap+"%";
  $("sk1").textContent="₹"+inr(r.pool)+L(" cr"," ಕೋ");$("sk2").textContent=spc(r.real_change_pct);$("sk3").textContent=o.total>0?r.score.toFixed(1):"–";$("sk3b").textContent=o.total>0?L(`${S.now} now, range ${r.low.toFixed(0)} to ${r.high.toFixed(0)}`,`ಈಗ ${S.now}, ವ್ಯಾಪ್ತಿ ${r.low.toFixed(0)}–${r.high.toFixed(0)}`):"";
  r.alloc.forEach((a,i)=>{const d=(a/r.keep[i]-1)*100;$("sb"+i).style.width=a/mx*100+"%";$("sm"+i).style.left=`calc(${r.keep[i]/mx*100}% - 1px)`;$("sa"+i).textContent=inr(a);$("sc"+i).textContent=spc(d);$("sc"+i).className="num "+(d>=0.05?"up":d<=-0.05?"down":"")});
  $("sMsg").textContent=r.status==="short"?L("This budget cannot pay for the protected services. Every parameter is cut by the same proportion.","ಈ ಬಜೆಟ್ ರಕ್ಷಿತ ಸೇವೆಗಳಿಗೆ ಸಾಲದು. ಎಲ್ಲ ಅಂಶಗಳನ್ನು ಸಮಾನ ಪ್ರಮಾಣದಲ್ಲಿ ಕಡಿತಗೊಳಿಸಲಾಗಿದೆ."):r.status==="capped"?L(`Every parameter has reached the largest rise allowed. ₹${inr(r.unallocated)} crore is left over.`,`ಎಲ್ಲ ಅಂಶಗಳು ಗರಿಷ್ಠ ಏರಿಕೆ ತಲುಪಿವೆ. ₹${inr(r.unallocated)} ಕೋಟಿ ಉಳಿದಿದೆ.`):""}

/* ---- pages: #map, #districts, #budget, #about; any section id opens its page and scrolls to it ---- */
const VIEWS=["map","districts","budget","about"],OLD={"map-sec":"map",downloads:"get-data"};let view="map";
function title(){const n={map:L("Map","ನಕ್ಷೆ"),districts:dn(sel),budget:L("Budget","ಬಜೆಟ್"),about:L("About","ಕುರಿತು")};document.title=`${n[view]} | InfraSense`}
function go(h){if(location.hash==="#"+h)route();else location.hash=h}
function route(first){let h=location.hash.slice(1);h=OLD[h]||h;const part=VIEWS.includes(h)?null:document.getElementById(h),box=part&&part.closest(".view"),was=view;
  view=VIEWS.includes(h)?h:box?box.id.slice(5):"map";if(view!=="map")stop();
  VIEWS.forEach(v=>$("view-"+v).hidden=v!==view);document.querySelectorAll(".menu a").forEach(a=>a.getAttribute("href")==="#"+view?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));title();
  if(box)part.scrollIntoView();else if(first!==true||h){scrollTo(0,0);if(was!==view)$("view-"+view).querySelector("h1").focus({preventScroll:true})}}
addEventListener("hashchange",()=>{if(D)route()});

function refresh(full=true){drawMap();drawRank();drawProfile();drawCompare();drawSug();if(full)drawSim();else update();drawCosts();plan();drawCtx();drawPicked();drawHome();$("dTitle").textContent=dn(sel);title();
  const rs_=rowsY().slice().sort((a,b)=>idx(b.sub)-idx(a.sub));
  $("headline").textContent=L(`${rs_[0].d} leads Karnataka's development index in ${year}; ${rs_.at(-1).d} trails`,`${year}ರಲ್ಲಿ ${dn(rs_[0].d)} ಮುಂದು; ${dn(rs_.at(-1).d)} ಹಿಂದೆ`);
  $("lede").textContent=L(`Top: ${rs_.slice(0,3).map(r=>r.d).join(", ")}. Bottom: ${rs_.slice(-3).map(r=>r.d).join(", ")}. Each district is scored 0–100 on ${D.features.length} indicators across nine parameters; pick one to see why, or plan a budget for it.`,`ಮೇಲೆ: ${rs_.slice(0,3).map(r=>dn(r.d)).join(", ")}. ಕೆಳಗೆ: ${rs_.slice(-3).map(r=>dn(r.d)).join(", ")}. ಪ್ರತಿ ಜಿಲ್ಲೆಗೆ ಒಂಬತ್ತು ಅಂಶಗಳ ${D.features.length} ಸೂಚಕಗಳ ಆಧಾರದಲ್ಲಿ 0–100 ಅಂಕ.`)}
function select(d){sel=d;changes={};try{localStorage.setItem("kdd-sel",d)}catch(e){}refresh()}
function setYear(y){year=y;if(!row(sel))sel=rowsY()[0].d;$("years").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.textContent===y));changes={};refresh()}

fetch("data.json").then(r=>r.json()).then(j=>{D=j;LEVERS.forEach(l=>{const p=(D.planner||{})[l.f];l.w=p?p.w:1;l.on=p?p.on:true});W=D.params.map(()=>1);
  $("years").innerHTML=D.years.map(y=>`<button aria-pressed="false">${y}</button>`).join("");$("years").querySelectorAll("button").forEach(b=>b.onclick=()=>{stop();setYear(b.textContent)});
  $("layer").onchange=e=>{layer=e.target.value;drawMap();drawRank()};$("reset").onclick=()=>{changes={};drawSim()};
  $("wpreset").querySelectorAll("button").forEach(b=>b.onclick=()=>preset(b.dataset.p));
  $("cmpSel").onchange=e=>{cmp=e.target.value;drawCompare()};$("budIn").oninput=plan;$("hbForm").onsubmit=e=>{e.preventDefault();$("budIn").value=$("hbIn").value;plan();go("budget")};
  $("lang").querySelectorAll("button").forEach(b=>b.onclick=()=>{lang=b.dataset.l;$("lang").querySelectorAll("button").forEach(c=>c.setAttribute("aria-pressed",c===b));try{localStorage.setItem("kdd-lang",lang)}catch(e){}i18n();drawWeights();drawFind();drawAcc();drawState();refresh()});
  $("play").onclick=()=>{if(timer){stop();return}let k=0;setYear(D.years[0]);timer=setInterval(()=>{k++;if(k>=D.years.length){stop();return}setYear(D.years[k])},1600);i18n()};
  $("dlCsv").onclick=()=>save(`karnataka_districts_${year}.csv`,csv(),"text/csv");$("dlPdf").onclick=pdf;
  let s0=null,l0=null;try{s0=localStorage.getItem("kdd-sel");l0=localStorage.getItem("kdd-lang")}catch(e){}
  if(l0==="kn"){lang="kn";$("lang").querySelectorAll("button").forEach(c=>c.setAttribute("aria-pressed",c.dataset.l==="kn"))}
  sel=s0&&D.rows.some(r=>r.d===s0)?s0:"Raichur";i18n();drawWeights();drawFind();drawAcc();setYear(D.years.at(-1));loadState();route(true)
}).catch(e=>{console.error(e);$("lede").textContent="Could not load data.json. Serve this folder with a web server (python -m http.server) and reload."});
function stop(){if(timer){clearInterval(timer);timer=null;i18n()}}
}
