import type { Dossier } from "@/lib/dossiers";

export const MORE_DOSSIERS: Dossier[] = [
  {
    match: ["myocardial infarction", "acute coronary syndrome", "stemi", "angina"],
    summary: "Acute plaque rupture with thrombotic occlusion causes myocardial necrosis; the ECG — not the troponin — decides who needs immediate reperfusion.",
    short: [
      { heading: "Classify within 10 minutes", bullets: ["**STEMI**: ST elevation in ≥2 contiguous leads (or new LBBB) → activate reperfusion.", "**NSTEMI**: troponin rise without persistent ST elevation.", "**Unstable angina**: ischaemic symptoms with negative troponin.", "Inferior leads II, III, aVF → usually **RCA**; check V4R for right ventricular involvement."] },
      { heading: "Immediate therapy", bullets: ["Aspirin 300 mg chewed + P2Y12 inhibitor + anticoagulation.", "**Primary PCI within 90 minutes** of first medical contact; fibrinolysis if PCI is unreachable within 120 minutes.", "Oxygen only if hypoxic (saturation <90%).", "Avoid nitrates in right ventricular infarction, hypotension or recent PDE-5 inhibitor use."], pearl: "Troponin rises at 3–4 hours, peaks at 24 hours and stays elevated 10–14 days." },
    ],
    detail: [
      ["blue", "Pathophysiology of plaque rupture", "", [
        ["From stable plaque to occlusion", "", ["Thin-cap fibroatheroma ruptures, exposing tissue factor and collagen → platelet adhesion, activation and thrombin generation.", "Complete occlusion produces transmural ischaemia with ST elevation; subtotal or fluctuating thrombosis produces NSTEMI.", "Necrosis moves from **subendocardium to epicardium** over ~6 hours — the basis of the reperfusion window."]],
        ["Reperfusion injury", "", ["Restored flow triggers oxidative burst, calcium overload and complement activation, contributing to arrhythmia and microvascular 'no-reflow'."]],
      ]],
      ["green", "Diagnosis and territory mapping", "", [
        ["ECG localisation", "", ["V1–V4 anteroseptal (LAD); II, III, aVF inferior (RCA); I, aVL, V5–V6 lateral (LCx); V1–V3 ST depression with tall R suggests posterior infarction (obtain V7–V9)."]],
        ["Biomarkers and imaging", "", ["High-sensitivity troponin at 0 and 1–3 hours using a validated algorithm; do not use CK-MB for diagnosis.", "Echocardiography shows regional wall-motion abnormality and mechanical complications; angiography defines anatomy."]],
      ]],
      ["rose", "Reperfusion and secondary prevention", "", [
        ["Reperfusion strategy", "", ["PCI preferred when achievable within 90 minutes; fibrinolysis within 30 minutes of diagnosis when PCI cannot be delivered in 120 minutes."]],
        ["Long-term therapy", "", ["Dual antiplatelet therapy (usually 12 months), high-intensity statin, beta blocker and ACE inhibitor/ARB.", "Cardiac rehabilitation, smoking cessation, BP and glycaemic control reduce recurrent events."]],
      ]],
      ["amber", "Complications by timing", "", [
        ["Early", "", ["Ventricular fibrillation, cardiogenic shock, papillary muscle rupture, ventricular septal rupture, free-wall rupture and pericarditis."]],
        ["Late", "", ["Dressler syndrome, ventricular aneurysm, chronic heart failure and mural thrombus with embolism."]],
      ]],
    ],
    key: ["ECG within 10 minutes", "Primary PCI <90 minutes", "Troponin separates NSTEMI from unstable angina", "Avoid nitrates in RV infarction", "Dual antiplatelet + statin + beta blocker + ACE inhibitor"],
  },
  {
    match: ["acute kidney injury", "chronic kidney disease", "nephrotic", "nephritic", "glomerular"],
    summary: "Kidney disease is interpreted through GFR, urine sediment and volume status; urine microscopy and FENa separate prerenal, intrinsic and postrenal injury.",
    short: [
      { heading: "Nephritic vs nephrotic", bullets: ["**Nephritic**: dysmorphic red cells and red-cell casts, hypertension, mild proteinuria.", "**Nephrotic**: proteinuria >3.5 g/day with hypoalbuminaemia, oedema and hyperlipidaemia.", "Adults with nephrotic syndrome usually need a biopsy; children with minimal change respond to steroids."], pearl: "Red-cell casts localise bleeding to the glomerulus." },
      { heading: "AKI approach", bullets: ["Prerenal: FENa <1%, bland sediment, responds to fluids.", "ATN: FENa >2%, muddy brown granular casts.", "Exclude obstruction with ultrasound.", "Dialysis indications: **AEIOU** — acidosis, electrolytes, intoxication, overload, uraemia."] },
    ],
    detail: [
      ["violet", "Physiology that explains the disease", "", [
        ["GFR determinants", "", ["Filtration depends on glomerular capillary pressure minus oncotic and capsular pressure.", "Angiotensin II preferentially constricts the **efferent** arteriole, preserving GFR during hypoperfusion — the reason ACE inhibitors cause a small creatinine rise."]],
        ["Tubular handling", "", ["The proximal tubule reabsorbs ~65% of filtered sodium; the loop of Henle builds the medullary gradient via NKCC2; the distal nephron fine-tunes sodium and potassium under aldosterone."]],
      ]],
      ["green", "Diagnostic interpretation", "", [
        ["Urine sediment", "", ["Dysmorphic RBCs and RBC casts → glomerulonephritis; muddy brown casts → ATN; WBC casts → interstitial nephritis; lipiduria → nephrotic syndrome."]],
        ["Serology and biopsy", "", ["ANA/anti-dsDNA, ANCA, anti-GBM, complement (low C3 in post-streptococcal GN and lupus nephritis), hepatitis and HIV screening.", "Biopsy for unexplained AKI, suspected glomerulonephritis and adult nephrotic syndrome."]],
      ]],
      ["rose", "Management principles", "", [
        ["Acute kidney injury", "", ["Restore perfusion with balanced crystalloid, stop nephrotoxins, relieve obstruction, adjust drug doses and treat sepsis.", "Start dialysis early for refractory hyperkalaemia, acidosis or pulmonary oedema."]],
        ["Chronic kidney disease", "", ["ACE inhibitor/ARB for albuminuria, SGLT2 inhibitor to slow progression, BP control, anaemia and CKD-MBD treatment.", "Plan renal replacement therapy when eGFR falls below ~15–20 with symptoms."]],
      ]],
      ["amber", "Electrolyte consequences", "", [["Hyperkalaemia and acidosis", "", ["Reduced excretion causes hyperkalaemia and non-anion-gap metabolic acidosis, worsened by RAAS blockade.", "Treat with dietary restriction, binders, bicarbonate and dialysis when severe."]]]],
    ],
    key: ["FENa separates prerenal from ATN", "Red-cell casts = glomerulonephritis", "ACEi/ARB reduce proteinuria", "AEIOU dialysis indications", "Biopsy adult nephrotic syndrome"],
  },
  {
    match: ["asthma", "copd", "respiratory failure"],
    summary: "Asthma is reversible variable airflow obstruction from Type-2 inflammation; COPD is progressive fixed obstruction from smoke or biomass exposure.",
    short: [
      { heading: "Recognise severity", bullets: ["Asthma: PEF 33–50% with inability to complete sentences = **acute severe**.", "Silent chest, cyanosis, exhaustion or PEF <33% = **life-threatening**.", "COPD requires post-bronchodilator FEV₁/FVC <0.70 for diagnosis."] },
      { heading: "Treat", bullets: ["Asthma: oxygen, back-to-back SABA, ipratropium, **early steroids**, IV magnesium for poor response.", "COPD: controlled oxygen **88–92%**, nebulised bronchodilators, steroids, antibiotics, NIV for hypercapnic acidosis.", "A rising PaCO₂ in asthma signals pending respiratory failure."], pearl: "A normal PaCO₂ in a tachypnoeic asthmatic is ominous — they are tiring." },
    ],
    detail: [
      ["blue", "Airflow obstruction physiology", "", [
        ["Asthma", "", ["Type 2 inflammation (IL-4, IL-5, IL-13) drives mast-cell activation, smooth-muscle contraction, mucus plugging and oedema; obstruction is **reversible** and diurnal."]],
        ["COPD", "", ["Small-airway fibrosis plus emphysema reduce elastic recoil → dynamic airway collapse and **air trapping**, causing hypoxaemia and later hypercapnia."]],
      ]],
      ["amber", "Stepwise pharmacology", "", [
        ["Asthma maintenance", "", ["ICS-containing therapy is essential; as-needed ICS-formoterol is an option in mild disease.", "Avoid SABA-only treatment; escalate to LABA, leukotriene antagonist or biologic as needed."]],
        ["COPD maintenance", "", ["LABA + LAMA backbone; ICS for frequent exacerbations with raised eosinophils; roflumilast in chronic bronchitis.", "Long-term oxygen improves survival in severe resting hypoxaemia."]],
      ]],
      ["rose", "Acute deterioration", "", [["Escalation", "", ["Reassess at 15–30 minutes using PEF, oxygen requirement and work of breathing.", "Persistent hypercapnia, exhaustion or reduced consciousness → NIV or intubation."]]]],
    ],
    key: ["Reversibility = asthma", "Silent chest is life-threatening", "Early systemic steroids", "Target 88–92% oxygen in COPD", "NIV for hypercapnic acidosis"],
  },
  {
    match: ["pancreatitis", "appendicitis", "bowel obstruction", "cholecystitis", "acute abdomen"],
    summary: "The acute abdomen is assessed with structured history, focused examination and targeted imaging; resuscitation precedes theatre in an unstable patient.",
    short: [
      { heading: "Diagnose quickly", bullets: ["Appendicitis: pain migrates to the RIF with anorexia and low-grade fever (Alvarado).", "Pancreatitis: lipase **>3× upper limit** with epigastric pain radiating to the back.", "Cholecystitis: RUQ pain, fever, **Murphy sign**, gallstones with wall thickening.", "Obstruction: colicky pain, distension, vomiting, absolute constipation and air–fluid levels."] },
      { heading: "Resuscitate and refer", bullets: ["IV access, fluids, analgesia, antiemetics, nil by mouth.", "Antibiotics for sepsis, cholangitis or perforation; urgent ERCP for cholangitis.", "**Early analgesia is safe** and does not mask peritonitis."], pearl: "Peritonitis, ischaemia and perforation are surgical emergencies." },
    ],
    detail: [
      ["violet", "Mechanisms by organ", "", [
        ["Appendicitis", "", ["Luminal obstruction → raised pressure → venous congestion → mucosal ischaemia → bacterial translocation and perforation.", "Visceral periumbilical pain migrates as the parietal peritoneum becomes inflamed."]],
        ["Pancreatitis", "", ["Premature intracellular trypsinogen activation causes autodigestion, capillary leak and fat necrosis with third-space losses and systemic inflammation."]],
      ]],
      ["green", "Investigations that change management", "", [
        ["Laboratory", "", ["FBC, CRP, lipase, LFTs, U&E, lactate, glucose, calcium, triglycerides and **β-hCG** where relevant."]],
        ["Imaging", "", ["Ultrasound first for biliary disease and pregnancy; CT for perforation, obstruction, pancreatitis complications or diagnostic uncertainty.", "MRCP for suspected duct stones."]],
      ]],
      ["rose", "Definitive management", "", [["Operative and endoscopic", "", ["Appendicectomy is standard; selected uncomplicated cases may receive antibiotics alone.", "Cholecystectomy for gallstone pancreatitis during the same admission where feasible.", "Bowel obstruction: decompression and surgical review; consider adhesiolysis."]]]],
    ],
    key: ["Lipase >3× ULN diagnoses pancreatitis", "Exclude ectopic pregnancy", "Early analgesia is safe", "Cholecystectomy prevents recurrence", "Peritonitis needs urgent surgery"],
  },
  {
    match: ["rheumatoid", "lupus", "gout", "osteoarthritis", "crystal"],
    summary: "Musculoskeletal disease is approached by joint pattern, systemic features and synovial fluid analysis; always exclude septic arthritis in an acute hot joint.",
    short: [
      { heading: "Pattern recognition", bullets: ["RA: symmetrical small-joint polyarthritis, >1 hour morning stiffness, **anti-CCP**, erosions.", "OA: mechanical pain, bony swelling, brief stiffness.", "Gout: acute monoarthritis with **negatively birefringent needle** crystals.", "SLE: multisystem with ANA/anti-dsDNA and urinalysis for nephritis."] },
      { heading: "Treat early", bullets: ["Methotrexate + folic acid first-line for RA with a short steroid bridge.", "Colchicine/NSAID/steroid for acute gout, then **urate-lowering therapy** to target.", "Hydroxychloroquine is the anchor in SLE — monitor vision.", "**Aspirate before antibiotics** when infection is possible."], pearl: "Rheumatoid factor is neither sensitive nor specific; anti-CCP performs better." },
    ],
    detail: [
      ["violet", "Examination and synovial analysis", "", [
        ["What to record", "", ["Joint count and symmetry, axial and entheseal involvement, duration of morning stiffness, systemic features and function.", "Synovial fluid: cell count, Gram stain, culture and **polarised microscopy**; >50,000 cells/mm³ suggests sepsis."]],
        ["Serology", "", ["Anti-CCP for RA; ANA with reflex sub-serology for connective tissue disease; complement and ANCA where relevant."]],
      ]],
      ["green", "Treatment ladder", "", [
        ["Inflammatory arthritis", "", ["Methotrexate first-line; add biologics (anti-TNF, anti-IL-6) if target not met at 3–6 months.", "Screen for latent TB and hepatitis before biologics; protect bone when using steroids."]],
        ["Crystal disease", "", ["Acute: NSAID, colchicine or corticosteroid; then allopurinol titrated to urate target with flare prophylaxis.", "Address thiazides, alcohol excess, CKD and metabolic syndrome."]],
      ]],
      ["amber", "Beyond the joint", "", [["Complications", "", ["RA: interstitial lung disease, vasculitis, nodulosis, atlantoaxial instability.", "SLE: lupus nephritis, antiphospholipid thrombosis, cytopenias.", "Gout: tophi, urate stones, renal impairment."]]]],
    ],
    key: ["Anti-CCP for RA", "Aspirate the acute hot joint", "Urate-lowering after the flare", "Screen for lupus nephritis", "TB/hepatitis screening before biologics"],
  },
  {
    match: ["depress", "schizophrenia", "bipolar", "anxiety", "psychosis"],
    summary: "Psychiatric diagnosis depends on pattern, duration and functional impact after excluding medical and substance causes; risk assessment comes first.",
    short: [
      { heading: "Diagnose", bullets: ["Depression: ≥2 weeks of low mood or anhedonia plus ≥4 associated symptoms.", "Mania: elevated mood with increased energy, reduced sleep and risky behaviour for ≥1 week.", "Schizophrenia: ≥6 months of positive and negative symptoms with functional decline."] },
      { heading: "Treat", bullets: ["SSRI plus psychological therapy for moderate-severe depression.", "Bipolar: mood stabiliser first — **antidepressant monotherapy risks switch**.", "Antipsychotics for psychosis; **clozapine** if resistant with FBC monitoring.", "Ask directly about suicide and document a safety plan."], pearl: "Delirium, hypoglycaemia, hypoxia and substances mimic any psychiatric presentation." },
    ],
    detail: [
      ["violet", "Formulation and mental state", "", [
        ["Structured assessment", "", ["Biopsychosocial history: predisposing, precipitating, perpetuating and protective factors, with substance and medication review.", "MSE: appearance, behaviour, speech, mood, thought form/content, perception, cognition, insight and risk."]],
      ]],
      ["green", "Evidence-based treatment", "", [
        ["Pharmacology", "", ["SSRIs are first-line for depression and anxiety; allow 4–6 weeks before declaring failure and check adherence.", "Antipsychotic choice depends on side-effect profile; monitor weight, glucose, lipids, prolactin and QTc."]],
        ["Psychological and social", "", ["CBT, interpersonal therapy, behavioural activation and family intervention, plus social and occupational support."]],
      ]],
      ["rose", "Emergencies", "", [["Do not miss", "", ["Serotonin syndrome: clonus, hyperreflexia and agitation after serotonergic drugs.", "NMS: rigidity, fever, autonomic instability and raised CK after dopamine antagonists.", "Delirium: treat the cause, reorient and avoid unnecessary restraint."]]]],
    ],
    key: ["Exclude medical causes", "Assess suicide risk explicitly", "No antidepressant monotherapy in bipolar", "Clozapine needs FBC monitoring", "NMS and serotonin syndrome are emergencies"],
  },
  {
    match: ["down syndrome", "turner", "klinefelter", "genetic", "inheritance"],
    summary: "Clinical genetics links genotype to phenotype: inheritance pattern plus dysmorphology narrows the diagnosis, and testing confirms recurrence risk.",
    short: [
      { heading: "Inheritance patterns", bullets: ["**Autosomal dominant**: vertical transmission, 50% offspring risk, variable penetrance.", "**Autosomal recessive**: horizontal pattern, consanguinity, 25% recurrence.", "**X-linked recessive**: males affected, no male-to-male transmission.", "**Mitochondrial**: maternal transmission with heteroplasmy."] },
      { heading: "Testing", bullets: ["Karyotype for aneuploidy and large rearrangements.", "Microarray for copy-number variants; sequencing for single-gene disease.", "Counselling covers recurrence risk, prenatal options and family implications."], pearl: "Draw the pedigree first — it constrains the differential immediately." },
    ],
    detail: [
      ["blue", "Chromosomal and genomic mechanisms", "", [
        ["Aneuploidy and imprinting", "", ["Meiotic non-disjunction produces trisomy 21, 18 and 13; risk rises with maternal age.", "Imprinting explains Prader–Willi (paternal 15q11-13 loss) versus Angelman (maternal loss)."]],
        ["Repeat expansion", "", ["Trinucleotide repeats (Huntington, fragile X, myotonic dystrophy) show anticipation — earlier and more severe disease in later generations."]],
      ]],
      ["green", "Clinical recognition", "", [
        ["Down syndrome", "", ["Hypotonia, upslanting palpebral fissures, single palmar crease and sandal gap; screen for congenital heart disease, hypothyroidism, coeliac disease and atlantoaxial instability."]],
        ["Turner and Klinefelter", "", ["Turner (45,X): short stature, webbed neck, coarctation, primary amenorrhoea and streak ovaries — growth hormone plus oestrogen.", "Klinefelter (47,XXY): tall stature, gynaecomastia, small testes and infertility — testosterone replacement."]],
      ]],
      ["amber", "Counselling", "", [["Communicate uncertainty", "", ["Quote recurrence risk in absolute terms and present prenatal and preimplantation options.", "A normal karyotype does not exclude a single-gene disorder."]]]],
    ],
    key: ["Pedigree first", "Trisomy risk rises with maternal age", "Imprinting: Prader-Willi vs Angelman", "Anticipation in repeat disorders", "Counselling includes recurrence risk"],
  },
];
