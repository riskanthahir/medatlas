import type { Flowchart, NoteSection, NoteTable, ReferenceLink, ShortNoteBlock } from "@/db/schema";
import { MORE_DOSSIERS } from "@/lib/dossiers-more";
import type { CaseSeed, QuestionSeed } from "@/lib/content";

/**
 * Curated, subject-specific reference notes.
 * Format: [tone, heading, intro, blocks[]]  ·  blocks: [title, intro?, bullets[]]
 * Use **bold** for emphasis and ==highlight== for the yellow marker style.
 */
type RawSection = [string, string, string, [string, string, string[]][]];
export type Dossier = {
  match: string[];
  summary: string;
  short: { heading: string; bullets: string[]; pearl?: string }[];
  detail: RawSection[];
  key: string[];
  tables?: NoteTable[];
  charts?: Flowchart[];
};

const TONE = ["blue", "teal", "green", "violet", "amber", "rose", "slate"] as const;
const tone = (value: string): NoteSection["tone"] => (TONE as readonly string[]).includes(value) ? (value as NoteSection["tone"]) : "blue";

const RAW: Dossier[] = [
  {
    match: ["sickle cell", "sickle-cell"],
    summary: "A single glutamic-acid-to-valine substitution in the β-globin chain creates a hydrophobic contact point that lets deoxygenated HbS polymerise — producing haemolysis, vaso-occlusion and lifelong multi-organ disease.",
    short: [
      { heading: "Overview", bullets: [
        "**Sickle cell anaemia (HbSS)** is an autosomal recessive haemoglobinopathy caused by pathogenic variants in the **HBB gene** that produce haemoglobin S (HbS).",
        "**Core mechanism:** deoxygenated HbS polymerises → red-cell sickling → chronic haemolysis and **vaso-occlusion**.",
        "Polymerisation depends on oxygen tension, intracellular HbS concentration and time spent in the microcirculation."
      ] },
      { heading: "Chemical structure / components", bullets: [
        "Normal adult haemoglobin A is an **α₂β₂ tetramer**; each globin subunit carries one iron-containing haem group.",
        "The classic HbS variant substitutes **valine for glutamate at β6** (GAG → GTG in the coding sequence).",
        "› The hydrophobic valine produces a **sticky patch** on deoxygenated HbS and permits abnormal interactions between tetramers.",
        "Repeated sickling damages the membrane, promotes dehydration and produces less deformable red cells."
      ] },
      { heading: "Molecular cascade", bullets: [
        "**Deoxygenation** favours the tense (T) conformation and reduces the solubility of HbS.",
        "**Nucleation → polymer elongation:** intracellular fibres distort the red cell; reoxygenation may reverse early sickling.",
        "**Haemolysis** contributes to increased unconjugated bilirubin, raised LDH and reduced haptoglobin.",
        "**Vaso-occlusion:** rigid cells, inflammation and endothelial adhesion impair microvascular flow."
      ] },
      { heading: "Enzymes & cofactors", bullets: [
        "The primary defect is **structural, not enzymatic**; mature red cells depend on glycolysis for ATP and the pentose phosphate pathway for NADPH.",
        "**G6PD** produces NADPH for glutathione regeneration; coexisting G6PD deficiency can worsen oxidative haemolysis.",
        "Hydroxyurea increases **fetal haemoglobin (HbF)** and reduces painful episodes in appropriately selected patients."
      ] },
      { heading: "Regulation & modifiers", bullets: [
        "Deoxygenation, dehydration, acidosis, infection and cold exposure can promote sickling or precipitate pain episodes.",
        "**HbF (α₂γ₂)** inhibits HbS polymerisation; higher HbF is generally associated with less severe disease.",
        "**Sickle trait (HbAS):** usually asymptomatic, with roughly 35–40% HbS; it protects against severe falciparum malaria but is not the same as HbSS."
      ] },
      { heading: "Clinical disorders & diagnosis", bullets: [
        "Complications include pain crises, dactylitis, acute chest syndrome, stroke, avascular necrosis and renal disease.",
        "Repeated splenic infarction can cause **functional asplenia**, increasing infection risk, especially from encapsulated bacteria.",
        "**Haemoglobin electrophoresis or HPLC** identifies haemoglobin fractions; genetic testing may clarify complex genotypes.",
        "Prevention includes recommended vaccinations, penicillin prophylaxis in young children, specialist follow-up and stroke screening when indicated."
      ], pearl: "A new pulmonary infiltrate with fever and/or respiratory symptoms can indicate acute chest syndrome and requires urgent assessment." },
    ],
    detail: [
      ["blue", "Overview & biochemical significance", "", [
        ["Sickle cell anaemia (SCA): origin of the disease", "", [
          "SCA is a **monogenic haemoglobinopathy** caused by a **structural mutation in the β-globin (HBB) gene**, producing **haemoglobin S**.",
          "The central biochemical event is ==deoxygenation-dependent polymerisation of HbS==.",
          "**RBC deformation** (sickling) → reduced deformability, microvascular obstruction, **vaso-occlusion**.",
          "**Membrane damage and haemolysis** → chronic haemolytic anaemia, nitric-oxide (NO) depletion, endothelial dysfunction.",
          "SCA therefore flows from ==one amino-acid substitution== via abnormal **protein surface chemistry**, altered **protein–protein interactions** and phase transitions (polymer formation).",
        ]],
      ]],
      ["green", "Chemical structure & properties", "", [
        ["Normal haemoglobin A (HbA)", "", [
          "Tetrameric protein: **α₂β₂**.",
          "Each globin binds a **haem prosthetic group (protoporphyrin IX + Fe²⁺)**.",
          "Cooperative O₂ binding driven by **T (tense, deoxy) ⇄ R (relaxed, oxy)** transitions.",
          "Key allosteric regulators: **2,3-BPG** (lowers affinity), CO₂, H⁺ (Bohr effect).",
        ]],
        ["Haemoglobin S (HbS): molecular lesion", "", [
          "**Substitution: Glu6 → Val** — missense mutation in **β-chain (HBB)** exon 1.",
          "**Genetic basis:** ==HBB missense mutation (codon 6)==.",
          "**Biochemical consequence:** **glutamate** (negatively charged) replaced by **valine** (hydrophobic) on the surface of the β-chain.",
          "Creates a =='sticky patch'== that fits into a complementary hydrophobic pocket on another HbS tetramer.",
          "**State dependence:** polymerisation occurs predominantly in the **deoxygenated (T-state)** form; oxygen shifts HbS to the R-state, reducing polymer formation.",
        ]],
        ["Polymerisation & fibre formation", "", [
          "Deoxy-HbS forms **long, rigid polymers** inside RBCs.",
          "Fibre assembly is **nucleation-dependent** (rate-limited by nucleus formation).",
          "**Delay time:** slow at first, then rapid — RBC transit through microcirculation may be shorter than nucleation time, explaining why cells survive one pass but sickle after repeated slow transit.",
          "Repeated sickling → **membrane damage**, oxidative stress and potassium/water loss → dehydration and **increased intracellular haemoglobin concentration** → further polymerisation and formation of irreversibly sickled cells.",
        ]],
      ]],
      ["violet", "Metabolic physiology / reaction pathways", "SCA is not an energetic-pathway disease; it is a **structural protein disorder**. Key 'reaction-level' events are the physical and biochemical consequences below.", [
        ["1 · Oxygen binding & allosteric regulation", "", [
          "Hb + O₂ ⇄ HbO₂: oxygen binds reversibly to **ferrous haem iron (Fe²⁺)**; oxidation to ferric iron (Fe³⁺) forms methaemoglobin, which does not bind oxygen normally.",
          "Each haem group binds oxygen; globin structure coordinates affinity between the four subunits. Deoxygenation promotes HbS polymerisation in the microcirculation.",
        ]],
        ["2 · Deoxygenation-dependent polymerisation (pathologic self-association)", "", [
          "Reaction: ==n (deoxyHbS) ⇄ (HbS polymer)n==.",
          "Driven by **hydrophobic interactions introduced by β6 Val**, plus **high [HbS], low O₂, low pH, high 2,3-BPG, dehydration**.",
        ]],
        ["3 · RBC dehydration and its biochemical amplification", "", [
          "HbS polymerisation → membrane damage → cation leak and channel activation (**K⁺ efflux / water loss**) → **↑Hb concentration** → further polymerisation.",
        ]],
      ]],
      ["amber", "Enzymes, cofactors & coenzymes", "Polymerisation itself is non-enzymatic, but red-cell enzyme systems and antioxidant pathways modulate severity by controlling redox state, membrane integrity and dehydration.", [
        ["Glycolysis (RBC-specific anaerobic glycolysis)", "", [
          "RBCs rely on anaerobic glycolysis for ATP. Reduced ATP impairs membrane pumps (**Na⁺/K⁺ ATPase**) → **Ca²⁺ accumulation**, membrane rigidity.",
        ]],
        ["Pentose phosphate pathway (PPP, HMP shunt)", "", [
          "Rate-limiting enzyme: **glucose-6-phosphate dehydrogenase (G6PD)** → produces **NADPH**.",
          "NADPH maintains **reduced glutathione (GSH)** via glutathione reductase.",
          "Oxidative stress **depletes GSH**; **G6PD deficiency** increases haemolysis risk.",
        ]],
        ["Rapoport–Luebering shunt (2,3-BPG)", "", [
          "Bisphosphoglycerate mutase converts 1,3-BPG → 2,3-BPG.",
          "↑2,3-BPG favours the **T-state** → promotes sickling and reduces O₂ affinity.",
        ]],
        ["Nitric-oxide (NO) bioavailability", "", [
          "Free haemoglobin scavenges NO → vasoconstriction and platelet activation; haemolysis releases arginase, **reducing substrate for NO synthesis**.",
        ]],
      ]],
      ["rose", "Regulation of sickling", "", [
        ["Determinants of HbS polymerisation", "", [
          "**Oxygen tension (pO₂)** — lower pO₂ → deoxy-HbS → more polymerisation; clinical correlates: hypoxaemia, high altitude, sleep apnoea, anaesthesia-induced hypoxaemia.",
          "**Intracellular Hb concentration (MCHC)** — higher MCHC → polymerisation increases exponentially; RBC dehydration is a major driver.",
          "**pH (Bohr effect)** — lower pH stabilises the T-state → fewer deoxy-HbS molecules needed for a critical polymer nucleus.",
          "**Temperature** — fever exacerbates microvascular stasis and dehydration.",
          "**Time to deoxygenation** — slower transit → more nucleation → vaso-occlusion.",
        ]],
        ["Haemoglobin F and other Hb modifiers", "", [
          "**HbF is the most important natural inhibitor** of HbS polymerisation: γ chains do not participate effectively in HbS polymer contacts.",
          "**Higher HbF = milder disease** (hereditary persistence of HbF markedly ameliorates the phenotype).",
          "**Coexisting α-thalassaemia** lowers MCHC → may reduce haemolysis but can increase viscosity.",
        ]],
      ]],
      ["blue", "Integration with other pathways", "", [
        ["Haemolysis and haem turnover", "", ["Chronic haemolysis increases **unconjugated bilirubin** → pigment gallstones; high red-cell turnover raises **urate** → risk of gout/uric acid stones."]],
        ["Iron metabolism", "", ["Typically **low/normal** iron with inflammation; transfusion therapy causes **iron overload** requiring chelation."]],
        ["Vascular biology and inflammation", "", ["Haemolysis-derived cell-free haemoglobin consumes NO → vasoconstriction; RBC and endothelium cross-talk amplifies oxidative and inflammatory signalling."]],
        ["Renal function", "", ["Repeated sickling causes **renal papillary necrosis**, hyposthenuria and progressive CKD; NSAID use and dehydration worsen injury."]],
      ]],
      ["green", "Clinical disorders & enzyme deficiencies", "", [
        ["Primary disorder: sickle cell anaemia (HbSS)", "", ["**Autosomal recessive**; HbAS heterozygotes commonly have approximately **35–40% HbS** and have partial protection against severe falciparum malaria."]],
        ["Key consequences", "", [
          "**Vaso-occlusive pain crisis**, dactylitis, acute chest syndrome, avascular necrosis, stroke.",
          "**Chronic haemolytic anaemia** — jaundice, gallstones, splenic sequestration → autosplenectomy → encapsulated organism sepsis.",
          "Lab: anaemia with **reticulocytosis**, ↑LDH, ↑indirect bilirubin, **target cells**, Howell–Jolly bodies.",
          "**Acute chest syndrome** is often triggered by infection, fat embolism, or hypoventilation → treat with oxygen, antibiotics, transfusion.",
        ]],
        ["Important comorbidity / enzyme deficiency", "", ["**G6PD deficiency** coexisting with SCA increases oxidative haemolysis and worsens anaemia."]],
      ]],
      ["teal", "Diagnosis & therapeutic targets", "", [
        ["Molecular diagnosis", "", ["Hb electrophoresis/HPLC (HbS vs HbA, HbF), sickle solubility test, DNA-based assays (**HBB mutation**) for prenatal or complex cases."]],
        ["Therapeutic strategies", "", [
          "**Hydroxycarbamide** — ↑HbF, reduces sickling and pain crises and improves survival.",
          "**Voxelotor (Oxbryta)** was voluntarily withdrawn worldwide in September 2024 because of safety concerns; it should not be presented as a current treatment option.",
          "**Crizanlizumab** targets P-selectin; regulatory availability and clinical recommendations differ by country.",
          "**Transfusion** can reduce stroke risk in selected patients; repeated transfusions can cause iron overload, which may require chelation.",
          "**Curative:** stem-cell transplant, gene addition/gene editing to raise HbF or introduce a non-sickling β-globin.",
        ]],
      ]],
    ],
    key: ["Glu6Val in β-globin (GAG→GTG)", "Polymerisation needs deoxygenation (T-state)", "HbF protects; hydroxycarbamide raises HbF", "Autosplenectomy → vaccinate + penicillin", "Acute chest syndrome kills — oxygen + antibiotics + transfusion"],
    tables: [
      { title: "HbS genotypes and phenotype", columns: ["Genotype", "Hb pattern", "Phenotype"], rows: [["HbSS", "HbS >80%, HbF raised", "Sickle cell anaemia — moderate/severe"], ["HbAS (trait)", "HbS ~35–40%, HbA ~55–60%", "Asymptomatic; malaria protection"], ["HbSC", "HbS + HbC", "Milder anaemia, more retinopathy"], ["HbS/β-thal", "HbS + ↑HbF/HbA2", "Variable, thalassaemic picture"]], note: "Always confirm with electrophoresis — the sickling test cannot distinguish trait from disease." },
      { title: "Crisis types and triggers", columns: ["Crisis", "Mechanism", "Core treatment"], rows: [["Vaso-occlusive", "Polymer-driven microvascular obstruction", "Hydration, analgesia, oxygen, trigger treatment"], ["Acute chest", "Infection, fat embolism, hypoventilation", "Oxygen, antibiotics, transfusion, incentive spirometry"], ["Splenic sequestration", "Pooling in spleen (young children)", "Transfusion, fluids, urgent surgical review"], ["Aplastic", "Parvovirus B19 marrow arrest", "Transfusion, supportive care"], ["Hyperhaemolytic", "Transfusion reaction / infection", "Stop transfusion, supportive care"]] },
    ],
    charts: [{ title: "Pathway from mutation to clinical disease", steps: ["GAG→GTG, Glu6Val in β-globin", "HbS tetramer with hydrophobic sticky patch", "Deoxygenation → polymer nucleation", "RBC sickling, dehydration, membrane damage", "Vaso-occlusion + chronic haemolysis", "Pain crisis, acute chest, stroke, organ damage"], tone: "rose" }],
  },
  {
    match: ["atrial fibrillation", "arrhythmia", "supraventricular tachycardia"],
    summary: "Chaotic atrial electrical activity with an irregularly irregular ventricular response; management balances rate/rhythm control against stroke risk and bleeding risk.",
    short: [
      { heading: "Diagnosis", bullets: ["**Irregularly irregular** pulse, absent P waves, fibrillatory baseline.", "12-lead ECG is diagnostic; ambulatory monitoring for paroxysmal disease.", "Look for triggers: sepsis, thyrotoxicosis, alcohol, electrolyte disturbance, mitral valve disease."], pearl: "Any patient over 65 with palpitations deserves an ECG and stroke-risk assessment." },
      { heading: "Management", bullets: ["**Unstable → synchronised DC cardioversion.**", "Rate control: beta blocker or rate-limiting calcium channel blocker; digoxin if hypotensive or in HF.", "Stroke prevention by **CHA₂DS₂-VASc**; DOAC preferred in non-valvular AF.", "Rhythm control/catheter ablation for symptomatic or recent-onset disease."] },
    ],
    detail: [
      ["blue", "Overview & clinical significance", "", [["AF as an arrhythmia and a stroke risk state", "", ["AF affects 2–4% of adults over 60 and is the commonest sustained arrhythmia; it is an independent risk factor for **stroke, heart failure and dementia**.", "Mechanism: multiple re-entrant wavelets plus rapidly firing **pulmonary vein foci** drive atrial activity at 350–600/min; the AV node conducts irregularly.", "Loss of atrial kick reduces cardiac output by ~20% and causes stasis in the **left atrial appendage** — the source of cardioembolic stroke."]]]],
      ["green", "Clinical types & assessment", "", [
        ["Subtypes", "", ["**Paroxysmal** (self-terminating <7 days), **persistent** (>7 days), **long-standing persistent**, **permanent** (rhythm control abandoned).", "Secondary AF from sepsis, surgery or thyrotoxicosis may resolve with trigger treatment."]],
        ["Work-up", "", ["FBC, U&E, magnesium, TFTs, glucose, lipids, liver function, echocardiography.", "Assess **CHA₂DS₂-VASc** and **HAS-BLED**; screen for sleep apnoea and alcohol excess."]],
      ]],
      ["rose", "Acute management", "", [
        ["Haemodynamic instability", "", ["Cardioversion immediately: **synchronised DC shock** with sedation.", "Treat the trigger and correct potassium/magnesium before and after."]],
        ["Stable but symptomatic", "", ["Rate control first; add anticoagulation unless contraindicated.", "Cardioversion requires **≥3 weeks anticoagulation** or TOE to exclude thrombus."]],
      ]],
      ["violet", "Long-term therapy", "", [
        ["Rate vs rhythm", "", ["Rate control suits older or minimally symptomatic patients; rhythm control suits younger, highly symptomatic or heart-failure patients.", "Catheter ablation is superior to drugs for maintaining sinus rhythm in paroxysmal AF."]],
        ["Anticoagulation detail", "", ["DOACs preferred except mechanical valves and moderate-severe mitral stenosis (warfarin).", "Warfarin target INR 2–3 (2.5–3.5 for some mechanical valves)."]],
      ]],
      ["amber", "Special situations & traps", "", [
        ["AF with pre-excitation", "", ["Avoid AV nodal blockers (risk of VF); use **procainamide** or cardioversion."]],
        ["AF in critical illness", "", ["Treat the precipitant; do not cardiovert unless unstable. Document a plan for re-assessment after recovery."]],
      ]],
    ],
    key: ["Irregularly irregular with absent P waves", "Anticoagulate by stroke risk", "Unstable = cardioversion", "DOAC first-line except mechanical valve/stenosis", "Treat the trigger"],
  },
  {
    match: ["diabetic ketoacidosis"], summary: "Insulin deficiency with unopposed glucagon drives lipolysis and ketogenesis, producing a high anion gap metabolic acidosis that must be corrected with fluids, potassium-aware insulin and treatment of the precipitant.",
    short: [
      { heading: "Diagnosis", bullets: ["Glucose >11 mmol/L (often 20–30), **ketonaemia ≥3 mmol/L**, **pH <7.3**, bicarbonate <15 mmol/L.", "High anion gap; K⁺ may be high despite total-body depletion.", "Precipitants: **infection, insulin omission, myocardial infarction, pancreatitis, SGLT2 inhibitors**."] },
      { heading: "Management sequence", bullets: ["**Fluids first**: 0.9% saline resuscitation.", "**Potassium**: if K⁺ <3.3 hold insulin and replace; add KCl if <5.2.", "**Fixed-rate insulin** 0.1 units/kg/h; add 10% dextrose when glucose <14 mmol/L.", "Continue insulin until ketones <0.6 mmol/L and pH normalises; treat the trigger."], pearl: "Overlap long-acting insulin before stopping the infusion to prevent rebound ketosis." },
    ],
    detail: [
      ["violet", "Biochemical mechanism", "", [
        ["Why ketones form", "", ["Insulin deficiency → ↑hormone-sensitive lipase → free fatty acids flood the liver → β-oxidation produces acetyl-CoA → **ketogenesis** to acetoacetate and β-hydroxybutyrate.", "Unopposed glucagon and catecholamines drive **gluconeogenesis and glycogenolysis**, worsening hyperglycaemia."]],
        ["Why acidosis develops", "", ["Ketoacids buffer bicarbonate, raising the **anion gap**; compensatory hyperventilation produces **Kussmaul breathing** and a low PaCO₂.", "Osmotic diuresis causes profound **total body water, sodium, potassium, phosphate and magnesium depletion**."]],
      ]],
      ["rose", "Complications of treatment", "", [
        ["Cerebral oedema", "", ["Most common in children; presents with headache, bradycardia, hypertension and falling consciousness after treatment starts. Slow fluid rates and treat with mannitol/hypertonic saline."]],
        ["Hypokalaemia and hypoglycaemia", "", ["Insulin drives K⁺ and glucose intracellularly; monitor hourly and replace proactively."]],
        ["Bicarbonate", "", ["Avoid unless pH <6.9 — increases risk of paradoxical CSF acidosis and hypokalaemia."]],
      ]],
    ],
    key: ["Fluids before insulin", "Check potassium before insulin", "Continue insulin until ketones clear", "Add dextrose to allow ongoing insulin", "Look for the precipitant"],
  },
  {
    match: ["community-acquired pneumonia", "pneumonia"], summary: "Pneumonia is acute alveolar infection; severity scoring drives site of care and empirical antibiotics should be started within an hour in sepsis.",
    short: [
      { heading: "Cause & presentation", bullets: ["**Streptococcus pneumoniae** commonest; atypicals in young adults (Mycoplasma, Legionella, Chlamydophila).", "Fever, productive cough, pleuritic pain, focal crackles and dullness.", "Older adults: confusion, falls, no fever."] },
      { heading: "Diagnosis & treatment", bullets: ["CXR + FBC, CRP, U&E, cultures, pneumococcal/legionella antigen.", "CURB-65 ≥2 → admit; ≥3 → critical care assessment.", "Amoxicillin (low severity) or **co-amoxiclav + macrolide**/respiratory quinolone (severe).", "Review at 48–72 h; failure → complication, resistance or wrong diagnosis."] },
    ],
    detail: [
      ["blue", "Why the alveolus fills", "", [["Pathophysiology", "", ["Pathogen reaches alveoli → neutrophil influx, capillary leak and exudate → **consolidation** with impaired ventilation–perfusion matching and intrapulmonary shunt.", "Consolidation produces dull percussion, bronchial breathing, increased vocal resonance and reduced air entry."]]]],
      ["green", "Empirical therapy by setting", "", [
        ["Community-acquired", "", ["Low severity: amoxicillin; penicillin allergy: doxycycline. Moderate-severe: co-amoxiclav + macrolide or a respiratory fluoroquinolone.", "Consider Legionella/Mycoplasma cover in younger adults with atypical features."]],
        ["Hospital-acquired", "", ["Cover gram-negatives and **Pseudomonas** if risk factors; MRSA cover in selected units.", "De-escalate using culture results at 48–72 hours."]],
      ]],
      ["amber", "Complications", "", [["Recognise early", "", ["Parapneumonic effusion → **empyema** (needs drainage), lung abscess, sepsis, ARDS, metastatic infection.", "Slow resolution (repeat imaging at 6 weeks) may reveal malignancy in smokers."]]]],
    ],
    key: ["CURB-65 determines setting", "Pneumococcus commonest", "Legionella: hyponatraemia + confusion", "Review at 48–72 hours", "Vaccinate at-risk groups"],
  },
  {
    match: ["cirrhosis", "portal hypertension", "variceal"],
    summary: "Cirrhosis is advanced fibrosis with portal hypertension; variceal bleeding, ascites, encephalopathy and hepatocellular carcinoma dominate care.",
    short: [
      { heading: "Recognise the syndrome", bullets: ["Stigmata: spider naevi, palmar erythema, gynaecomastia, ascites, asterixis, sarcopenia.", "**Portal hypertension**: varices, splenomegaly, ascites, caput medusae.", "Repeat decompensation events mark a change in prognosis — refer for transplant assessment."] },
      { heading: "Acute variceal bleed", bullets: ["Resuscitate with **restrictive transfusion** (target ~7 g/dL).", "**Terlipressin + prophylactic antibiotics** reduce mortality.", "Endoscopy within 24 h for **band ligation**; PPI infusion if ulcer suspected.", "Rescue: balloon tamponade, covered stent, TIPS or surgery."] },
    ],
    detail: [
      ["violet", "Portal hypertension physiology", "", [["Mechanism", "", ["Hepatic architectural distortion raises intrahepatic resistance; splanchnic vasodilation increases portal inflow.", "Portosystemic collaterals form at the oesophagogastric junction (varices), rectum and umbilical vein.", "Non-selective beta blockers reduce portal pressure and prevent first and recurrent variceal bleeds."]]]],
      ["rose", "Acute bleeding pathway", "", [["First 60 minutes", "", ["Airway and large-bore access; cross-match; avoid over-transfusion which raises portal pressure.", "Start vasoactive drug and antibiotics immediately — they reduce mortality, rebleeding and spontaneous bacterial peritonitis."]]]],
      ["amber", "Complications and surveillance", "", [
        ["Ascites and SBP", "", ["Salt restriction + spironolactone ± furosemide; diagnostic paracentesis in all admissions.", "Ascitic neutrophils >250/mm³ = **SBP** → IV cephalosporin + albumin, then prophylaxis."]],
        ["Encephalopathy and HCC", "", ["Lactulose aimed at 2–3 stools/day; add rifaximin for recurrent episodes; exclude GI bleed, sepsis, hyponatraemia and constipation.", "Six-monthly ultrasound ± AFP for HCC surveillance."]],
      ]],
    ],
    key: ["Terlipressin + antibiotics + banding", "Restrictive transfusion", "Ascitic PMN >250 = SBP", "Lactulose for encephalopathy", "6-monthly HCC surveillance"],
  },
  {
    match: ["diabetes mellitus"],
    summary: "Diabetes is chronic hyperglycaemia from insulin deficiency or resistance; microvascular and macrovascular complications are prevented by multifactorial risk control.",
    short: [
      { heading: "Diagnostic criteria", bullets: ["HbA1c ≥48 mmol/mol (6.5%)", "Fasting glucose ≥7.0 mmol/L (126 mg/dL)", "2-h OGTT ≥11.1 mmol/L (200 mg/dL)", "Random ≥11.1 mmol/L with symptoms"] },
      { heading: "Treatment principle", bullets: ["**Metformin** first-line unless contraindicated.", "Add SGLT2 inhibitor or GLP-1 agonist where cardiovascular or renal disease present.", "Aim HbA1c ~48–53 mmol/mol individualised; control BP, lipids and smoking.", "Annual retinopathy, ACR/eGFR and foot screening."], pearl: "A normal HbA1c does not exclude diabetes in anaemia, haemoglobinopathy or CKD." },
    ],
    detail: [
      ["violet", "Pathophysiology", "", [
        ["Type 1", "", ["Autoimmune β-cell destruction with absolute insulin deficiency; prone to **ketosis**, associated with HLA DR3/DR4."]],
        ["Type 2", "", ["Progressive insulin resistance with β-cell failure; strong association with visceral adiposity, ectopic fat and inflammation."]],
      ]],
      ["green", "Pharmacology at a glance", "", [
        ["First and second line", "", ["Metformin: reduces hepatic gluconeogenesis; GI upset, avoid in eGFR <30, hold in acute illness.", "SGLT2 inhibitors: glycosuria; benefit in HF and CKD; risk of genital infection and euglycaemic DKA."]],
        ["Other agents", "", ["GLP-1 agonists: weight loss, CV benefit; GI side effects.", "Sulfonylureas: hypoglycaemia, weight gain.", "DPP-4 inhibitors: DPP-4 inhibitors are weight neutral; caution with pancreatitis.", "Insulin: required for type 1, catabolic states, pregnancy and severe hyperglycaemia."]],
      ]],
      ["amber", "Complications", "", [["Microvascular", "", ["Retinopathy (screening + laser/anti-VEGF), nephropathy (RAAS blockade + SGLT2i), neuropathy (foot care, pain management)."]], ["Macrovascular", "", ["MI, stroke, PAD — address lipids, BP, smoking and use cardioprotective agents."]]]],
    ],
    key: ["HbA1c 6.5% diagnostic", "Metformin first-line", "SGLT2i for HF/CKD", "Screen eyes, kidneys, feet", "Multifactorial risk control"],
  },
  {
    match: ["stroke", "cerebrovascular"],
    summary: "Ischaemic stroke is focal brain infarction from vascular occlusion; CT excludes haemorrhage before time-critical reperfusion.",
    short: [
      { heading: "Immediate priorities", bullets: ["**Non-contrast CT** before any antithrombotic.", "IV thrombolysis within **4.5 hours** if eligible.", "**Thrombectomy** for large-vessel occlusion up to 6 h (24 h with perfusion selection).", "BP must be <185/110 mmHg before lysis."] },
      { heading: "After stabilisation", bullets: ["Stroke unit, swallow screen before oral intake.", "Antiplatelet after haemorrhage excluded; anticoagulate AF after an appropriate delay.", "Address carotid disease, statin, BP, diabetes and smoking."] },
    ],
    detail: [
      ["violet", "Core–penumbra principle", "", [["Why time matters", "", ["The irreversibly infarcted **core** is surrounded by a hypoperfused but viable **penumbra**; reperfusion salvages that tissue.", "Cytotoxic oedema, excitotoxicity and peri-infarct depolarisations complete infarction over hours."]]]],
      ["blue", "Localisation", "", [["Cortical syndromes", "", ["MCA: contralateral face/arm weakness, aphasia or neglect.", "ACA: leg-predominant weakness and abulia.", "PCA: homonymous hemianopia, visual agnosia.", "Basilar: quadriparesis, cranial nerve signs, reduced consciousness."]]]],
      ["rose", "Reperfusion decisions", "", [["Thrombolysis exclusions", "", ["Prior intracranial haemorrhage, active bleeding, recent major surgery, uncontrolled hypertension, anticoagulation with elevated INR.", "Discuss risk/benefit with stroke specialists and document the time last known well."]]]],
    ],
    key: ["CT before therapy", "Lysis <4.5 h", "Thrombectomy for LVO", "Swallow screen", "Delay anticoagulation by infarct size"],
  },
  {
    match: ["hypothyroidism", "thyroid"], summary: "Thyroid disease is interpreted by pairing TSH with free T4, then identifying the cause and treating to euthyroidism.",
    short: [
      { heading: "Interpretation", bullets: ["**High TSH + low FT4** = primary hypothyroidism.", "**Low TSH + high FT4** = primary thyrotoxicosis.", "Low TSH with low FT4 = central hypothyroidism — check other pituitary axes."] },
      { heading: "Treatment", bullets: ["Levothyroxine on an empty stomach, titrated to TSH.", "Recheck TSH 6–8 weeks after dose change.", "Graves: thionamide; PTU in first trimester and thyroid storm.", "Definitive therapy with radioiodine or surgery."], pearl: "Warn about agranulocytosis: febrile sore throat needs an urgent FBC." },
    ],
    detail: [
      ["green", "Hypothyroidism", "", [["Causes and features", "", ["Autoimmune (Hashimoto), post-ablation, drugs (amiodarone, lithium), iodine deficiency.", "Fatigue, weight gain, cold intolerance, bradycardia, delayed reflex relaxation, macrocytic anaemia and raised CK."]]]],
      ["rose", "Thyrotoxicosis", "", [["Diagnosis and therapy", "**Propylthiouracil** is preferred in the first trimester and in thyroid storm.", ["TSH-receptor antibodies confirm Graves; uptake scan distinguishes diffuse vs nodular disease.", "Beta blocker for symptoms, thionamide to block synthesis, definitive therapy once controlled."]]]],
      ["amber", "Thyroid storm", "", [["Sequence", "", ["Propranolol → thionamide → iodine (after ≥1 hour) → corticosteroids → supportive care.", "Treat the precipitant, usually infection, surgery or radioiodine."]]]],
    ],
    key: ["TSH first, pair with FT4", "Levothyroxine titrate to TSH", "PTU in pregnancy/storm", "Warn about agranulocytosis", "Iodine only after thionamide"],
  },
  {
    match: ["sepsis", "septic shock"], summary: "Sepsis is organ dysfunction from a dysregulated host response to infection; early antibiotics, fluids and source control reduce mortality.",
    short: [
      { heading: "Recognise", bullets: ["Infection + organ dysfunction; screen with NEWS/qSOFA.", "Lactate >2 mmol/L indicates hypoperfusion.", "Look for the source: chest, urine, abdomen, skin, lines."] },
      { heading: "Act", bullets: ["Hour-1 bundle: **lactate, cultures, antibiotics, fluids, vasopressors as needed**.", "30 mL/kg crystalloid for hypoperfusion.", "**Norepinephrine** first-line for MAP <65 mmHg.", "Source control: drain, debride, remove devices."] },
    ],
    detail: [
      ["violet", "Pathophysiology", "", [["Vasoplegia and microthrombosis", "", ["PAMPs activate Toll-like receptors → cytokine storm → endothelial injury, capillary leak and nitric-oxide-mediated vasodilation.", "Maldistributed flow and mitochondrial dysfunction produce hyperlactataemia and multi-organ failure."]]]],
      ["blue", "Haemodynamic management", "", [["Fluids then pressors", "", ["Reassess fluid responsiveness dynamically; avoid overload which worsens pulmonary oedema.", "Add vasopressin or consider hydrocortisone in refractory shock."]]]],
      ["green", "Antimicrobial strategy", "", [["Timing and de-escalation", "", ["Start broad-spectrum agents within 1 hour of recognition; obtain cultures first if it does not cause delay.", "De-escalate at 48–72 hours based on culture and sensitivity; define duration explicitly."]]]],
    ],
    key: ["Antibiotics within 1 hour", "30 mL/kg then reassess", "Norepinephrine first-line", "Serial lactate", "Source control"],
  },
  {
    match: ["hyperkalemia", "hyponatremia", "acidosis", "electrolyte"], summary: "Electrolyte emergencies are managed by stabilising membranes first, shifting then removing the ion, and correcting the underlying cause slowly.",
    short: [
      { heading: "Hyperkalaemia", bullets: ["Peaked T waves, wide QRS, sine wave → immediate **IV calcium gluconate**.", "Insulin–dextrose + nebulised salbutamol shift K⁺.", "Remove: dialysis, diuretics or binder.", "Monitor glucose and K⁺ hourly."] },
      { heading: "Hyponatraemia", bullets: ["Check osmolality, volume status and urine studies.", "Symptomatic/severe: hypertonic saline with controlled correction.", "Chronic: **≤8–10 mmol/L per 24 h** to avoid osmotic demyelination."] },
    ],
    detail: [
      ["rose", "Hyperkalaemia", "", [["Stepwise treatment", "", ["1 stabilise the myocardium (calcium); 2 shift potassium; 3 remove potassium; 4 treat the cause.", "Beware haemolysed samples and pseudo-hyperkalaemia; ECG changes can be absent despite dangerous levels."]]]],
      ["blue", "Hyponatraemia and SIADH", "", [["Diagnostic triad", "", ["Hypotonic hyponatraemia, euvolaemia, urine osmolality >100 mOsm/kg with urine Na⁺ >30 mmol/L.", "Exclude hypothyroidism and adrenal insufficiency; review drugs (SSRIs, thiazides, carbamazepine)."]]]],
    ],
    key: ["Calcium first with ECG changes", "Shift then remove K⁺", "Slow correction of chronic hyponatraemia", "Anion gap organises acidosis", "Treat the cause"],
  },
  {
    match: ["anemia", "iron deficiency", "b12", "thalassemia"], summary: "Anaemia is classified by MCV and reticulocyte response; identifying the cause matters more than transfusion.",
    short: [
      { heading: "Classify", bullets: ["Microcytic (<80 fL): iron deficiency, thalassaemia, chronic disease, lead.", "Normocytic: blood loss, CKD, haemolysis, chronic disease.", "Macrocytic (>100 fL): B12/folate, alcohol, liver, hypothyroid, MDS."] },
      { heading: "Key tests", bullets: ["Ferritin (low = iron deficiency), transferrin saturation, TIBC.", "B12 and folate; methylmalonic acid and homocysteine differentiate.", "Reticulocyte count separates production from destruction/loss."], pearl: "In adult men and postmenopausal women, iron deficiency means investigating the GI tract." },
    ],
    detail: [
      ["green", "Iron deficiency", "", [["Mechanism and treatment", "", ["Depleted stores → iron-restricted erythropoiesis → microcytic hypochromic anaemia.", "Oral ferrous sulfate with vitamin C; continue 3 months after haemoglobin normalises; check adherence and investigate malabsorption or bleeding."]]]],
      ["blue", "Megaloblastic anaemia", "", [["B12 versus folate", "", ["B12 deficiency causes neurological signs (subacute combined degeneration) and raised methylmalonic acid; folate deficiency raises homocysteine only.", "Never give folate alone in B12 deficiency — it can mask and worsen neurological damage."]]]],
      ["amber", "Thalassaemia and haemoglobinopathy", "", [["Patterns", "", ["Thalassaemia trait: low MCV with normal/high ferritin, target cells, normal or raised HbA2 in β-trait.", "Sickle cell: confirm with Hb electrophoresis; autosplenectomy needs vaccination and penicillin prophylaxis."]]]],
    ],
    key: ["MCV is the first branch point", "Ferritin is the best store marker", "B12 causes neurology, folate does not", "Investigate GI loss in adults", "Hb electrophoresis confirms haemoglobinopathy"],
  },
  {
    match: ["tuberculosis", "hiv", "malaria"], summary: "These global infections are diagnosed by exposure history plus targeted microbiological testing and treated with guideline-defined multidrug regimens.",
    short: [
      { heading: "Tuberculosis", bullets: ["Airborne droplet nuclei; latent vs active disease.", "Sputum Xpert MTB/RIF, AFB smear and culture; CXR upper-lobe cavitation.", "**2 months HRZE + 4 months HR**; pyridoxine with isoniazid.", "Ethambutol → optic neuritis; rifampicin → orange secretions + CYP induction."] },
      { heading: "HIV", bullets: ["4th-generation antigen/antibody test.", "Start ART for all, regardless of CD4.", "PCP prophylaxis when CD4 <200 (co-trimoxazole).", "PEP within 72 hours for 28 days."] },
      { heading: "Malaria", bullets: ["Fever + travel: thick/thin films and rapid test.", "Severe falciparum → **IV artesunate**.", "Vivax/ovale need primaquine after G6PD testing."] },
    ],
    detail: [
      ["green", "Tuberculosis", "", [["Diagnosis and treatment", "", ["Combine molecular testing, microscopy and culture; assess drug resistance and HIV status.", "Notify public health, isolate while infectious, support adherence and screen contacts."]]]],
      ["blue", "HIV care", "", [["Monitoring", "", ["Baseline CD4, viral load, resistance, hepatitis B/C, TB screening and renal function.", "Watch for immune reconstitution inflammatory syndrome after starting ART."]]]],
      ["amber", "Malaria", "", [["Severity assessment", "", ["Impaired consciousness, acidosis, hypoglycaemia, jaundice, severe anaemia and renal failure define severe disease requiring parenteral therapy."]]]],
    ],
    key: ["Collect cultures before antibiotics but never delay therapy", "HRZE then HR for TB", "HIV: ART for everyone", "PEP within 72 hours", "IV artesunate for severe malaria"],
  },
  {
    match: ["depress", "anxiety", "psychosis", "schizophrenia", "delirium", "alcohol withdrawal"],
    summary: "Psychiatric disorders are diagnosed by pattern, duration and functional impact after excluding medical and substance causes; risk assessment comes first.",
    short: [
      { heading: "Diagnose carefully", bullets: ["Depression: ≥2 weeks of low mood/anhedonia plus ≥4 symptoms.", "Exclude delirium, hypoglycaemia, hypoxia, thyroid disease and intoxication.", "Ask directly about suicidal thoughts, plans and access to means."] },
      { heading: "Treat", bullets: ["SSRI + psychological therapy for moderate-severe depression.", "Antipsychotics for psychosis; clozapine if treatment resistant (monitor FBC).", "Benzodiazepines for alcohol withdrawal with IV thiamine.", "Delirium: treat the cause, reorient, avoid restraints."] },
    ],
    detail: [
      ["violet", "Assessment framework", "", [["Biopsychosocial formulation", "", ["Predisposing, precipitating, perpetuating and protective factors.", "Mental state examination documents risk, insight, perception and cognition."]]]],
      ["rose", "Safety and emergencies", "", [["Serotonin syndrome vs NMS", "", ["Serotonin syndrome: clonus, hyperreflexia, agitation after serotonergic drugs.", "NMS: rigidity, fever, autonomic instability, raised CK after dopamine antagonists — stop drug, cool, hydrate, dantrolene/bromocriptine."]]]],
    ],
    key: ["Assess risk explicitly", "Exclude medical causes", "Depression ≥2 weeks", "Clozapine needs FBC monitoring", "Benzodiazepines for alcohol withdrawal"],
  },
  {
    match: ["preeclampsia", "eclampsia", "postpartum hemorrhage", "ectopic pregnancy"],
    summary: "Obstetric emergencies require simultaneous maternal stabilisation and fetal assessment; preeclampsia, haemorrhage and ectopic pregnancy dominate mortality.",
    short: [
      { heading: "Preeclampsia", bullets: ["New hypertension ≥140/90 after 20 weeks with proteinuria or organ dysfunction.", "Severe features: BP ≥160/110, platelets <100, transaminitis, pulmonary oedema, visual symptoms.", "**Magnesium sulfate** prevents seizures; antihypertensives control BP.", "Definitive treatment is delivery."] },
      { heading: "Haemorrhage", bullets: ["PPH >500 mL vaginal, >1000 mL caesarean; the **4 T's**: Tone, Trauma, Tissue, Thrombin.", "Uterine massage, oxytocin, tranexamic acid, then balloon/embolisation/surgery.", "Always consider ectopic pregnancy in early pregnancy pain with a positive test."] },
    ],
    detail: [
      ["rose", "Preeclampsia physiology", "", [["Placental origin", "", ["Incomplete spiral artery remodelling → placental ischaemia → anti-angiogenic factors → endothelial dysfunction, hypertension and multi-organ involvement."]]]],
      ["green", "Management and monitoring", "", [["Severe disease", "", ["Antihypertensives: labetalol, nifedipine, hydralazine.", "Magnesium sulfate with monitoring of reflexes, respiratory rate and urine output.", "Corticosteroids for fetal lung maturity before preterm delivery."]]]],
    ],
    key: ["≥20 weeks + hypertension = preeclampsia", "Magnesium prevents seizures", "Delivery is definitive", "4 T's for PPH", "Exclude ectopic pregnancy"],
  },
];

export type DossierContent = {
  summary: string;
  shortNotes: ShortNoteBlock[];
  detailedNotes: NoteSection[];
  keyPoints: string[];
  tables?: NoteTable[];
  flowcharts?: Flowchart[];
};

function findIn(list: Dossier[], title: string): DossierContent | undefined {
  const lower = title.toLowerCase();
  const hit = list.find((item) => item.match.some((key) => lower.includes(key)));
  if (!hit) return undefined;
  return {
    summary: hit.summary,
    shortNotes: hit.short,
    keyPoints: hit.key,
    tables: hit.tables,
    flowcharts: hit.charts,
    detailedNotes: hit.detail.map(([toneName, heading, intro, blocks]) => ({
      heading,
      tone: tone(toneName),
      paragraphs: intro ? [intro] : [],
      blocks: blocks.map(([blockTitle, blockIntro, bullets]) => ({
        title: blockTitle,
        intro: blockIntro || undefined,
        bullets,
      })),
    })),
  };
}

export const DOSSIER_REFERENCES: ReferenceLink[] = [];

export function findDossier(title: string): DossierContent | undefined {
  return findIn(MORE_DOSSIERS, title) ?? findIn(RAW, title);
}
