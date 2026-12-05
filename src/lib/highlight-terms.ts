/** High-yield terms rendered with a visual marker inside study notes. */
export const IMPORTANT_TERMS = Array.from(new Set([
  "myocardial infarction", "acute coronary syndrome", "STEMI", "NSTEMI", "unstable angina", "stable angina",
  "atrial fibrillation", "CHA₂DS₂-VASc", "HAS-BLED", "DOAC", "warfarin", "INR", "cardioversion", "catheter ablation",
  "left atrial appendage", "ECG", "P wave", "QRS complex", "ST elevation", "troponin", "PCI", "fibrinolysis",
  "dual antiplatelet therapy", "aspirin", "P2Y12 inhibitor", "heparin", "statin", "beta blocker", "ACE inhibitor",
  "heart failure", "HFrEF", "HFpEF", "ejection fraction", "BNP", "NT-proBNP", "ARNI", "MRA", "SGLT2 inhibitor",
  "Frank-Starling law", "NYHA class", "pulmonary edema", "cardiogenic shock", "ICD", "CRT",
  "sepsis", "septic shock", "SOFA", "qSOFA", "SIRS", "MAP", "norepinephrine", "vasopressor", "inotrope",
  "Hour-1 bundle", "lactate", "blood cultures", "broad-spectrum antibiotics", "source control", "30 mL/kg crystalloid",
  "stroke", "thrombolysis", "thrombectomy", "alteplase", "tenecteplase", "tPA", "non-contrast CT", "CTA", "MRA",
  "MRI", "DWI", "ASPECTS", "NIHSS", "FAST", "carotid endarterectomy", "atrial fibrillation", "transcranial Doppler",
  "diabetic ketoacidosis", "DKA", "hyperosmolar hyperglycemic state", "HHS", "insulin", "glucagon", "GLUT4",
  "ketogenesis", "gluconeogenesis", "glycolysis", "PFK-1", "TCA cycle", "electron transport chain",
  "oxidative phosphorylation", "ATP synthase", "NADH", "FADH2", "beta oxidation", "cholesterol", "LDL", "HDL",
  "VLDL", "HMG-CoA reductase", "mevalonate pathway", "HbA1c", "OGTT", "metformin", "GLP-1 agonist", "DPP-4 inhibitor",
  "anion gap", "metabolic acidosis", "Kussmaul breathing", "MUDPILES", "hyperkalaemia", "calcium gluconate",
  "insulin-dextrose", "salbutamol", "hyponatraemia", "SIADH", "osmotic demyelination", "hypertonic saline", "tolvaptan",
  "asthma", "COPD", "SABA", "LABA", "LAMA", "PEF", "FEV₁/FVC", "PaCO₂", "SpO₂", "NIV", "mechanical ventilation",
  "ARDS", "PEEP", "FiO₂", "ABG", "pneumonia", "CURB-65", "Legionella", "Wells score", "pulmonary embolism", "DVT", "VTE",
  "tuberculosis", "HRZE", "isoniazid", "rifampicin", "pyrazinamide", "ethambutol", "pyridoxine", "BCG", " IGRA",
  "malaria", "Plasmodium falciparum", "P. vivax", "artesunate", "primaquine", "tafenoquine", "G6PD", "G6PD deficiency",
  "HIV", "AIDS", "CD4", "ART", "PrEP", "PEP", "PCP", "co-trimoxazole", "opportunistic infection",
  "sickle cell disease", "sickle cell anemia", "HbS", "HbF", "HBB", "Glu6Val", "GAG→GTG", "β-globin", "α-globin",
  "β6 Val", "sticky patch", "deoxygenated", "polymerisation", "polymerization", "T-state", "R-state", "2,3-BPG",
  "Bohr effect", "nucleation", "delay time", "MCHC", "HbSS", "HbAS", "HbSC", "HbS/β-thal", "HbA", "HbA2",
  "hydroxyurea", "hydroxycarbamide", "crizanlizumab", "L-glutamine", "voxelotor", "gene therapy", "stem-cell transplant",
  "acute chest syndrome", "vaso-occlusive crisis", "pain crisis", "dactylitis", "aplastic crisis", "splenic sequestration",
  "autosplenectomy", "functional asplenia", "Parvovirus B19", "reticulocytopenia", "penicillin prophylaxis",
  "pneumococcal vaccine", "Hb electrophoresis", "HPLC", "peripheral film", "Howell-Jolly bodies", "target cells",
  "iron deficiency anemia", "ferritin", "transferrin saturation", "TIBC", "MCV", "reticulocyte count", "blood film",
  "vitamin B12", "folate", "methylmalonic acid", "homocysteine", "pernicious anemia", "thalassemia", "sickle cell trait",
  "glomerular filtration rate", "GFR", "AKI", "CKD", "FENa", "ATN", "prerenal azotaemia", "nephrotic syndrome",
  "nephritic syndrome", "proteinuria", "red-cell casts", "dysmorphic RBCs", "AEIOU", "dialysis", "renal replacement therapy",
  "cirrhosis", "portal hypertension", "varices", "terlipressin", "band ligation", "SBP", "ascitic neutrophils",
  "lactulose", "rifaximin", "hepatic encephalopathy", "HCC", "AFP", "Child-Pugh", "MELD",
  "pancreatitis", "lipase", "Glasgow score", "ERCP", "cholecystectomy", "N-acetylcysteine", "Paracetamol",
  "Rumack-Matthew nomogram", "King's College criteria", "Crohn disease", "ulcerative colitis", "inflammatory bowel disease",
  "rheumatoid arthritis", "anti-CCP", "rheumatoid factor", "osteoarthritis", "gout", "pseudogout", "SLE", "ANA",
  "anti-dsDNA", "ANCA", "autoantibody", "complement", "IgE", "IgG", "IgM", "IgA", "MHC", "HLA", "anaphylaxis",
  "Type I hypersensitivity", "Type IV hypersensitivity", "checkpoint inhibitor", "CAR-T", "graft-versus-host disease",
  "leukemia", "AML", "ALL", "CML", "CLL", "lymphoma", "Hodgkin lymphoma", "Reed-Sternberg cell", "multiple myeloma",
  "febrile neutropenia", "tumor lysis syndrome", "DIC", "HIT", "HUS", "TTP", "ITP", "LDH", "ESR", "CRP",
  "Down syndrome", "Turner syndrome", "Klinefelter syndrome", "trisomy 21", "aneuploidy", "Prader-Willi syndrome",
  "Angelman syndrome", "genomic imprinting", "trinucleotide repeat", "anticipation", "Hardy-Weinberg principle",
  "Mendelian inheritance", "autosomal dominant", "autosomal recessive", "X-linked", "mitochondrial inheritance",
  "karyotype", "microarray", "CRISPR-Cas9", "PCR", "gel electrophoresis", "Southern blot", "Western blot", "Northern blot",
  "DNA replication", "transcription", "translation", "RNA splicing", "spliceosome", "Warburg effect", "HbS",
  "preeclampsia", "eclampsia", "HELLP", "magnesium sulfate", "postpartum hemorrhage", "oxytocin", "tranexamic acid",
  "uterine atony", "placenta previa", "placental abruption", "ectopic pregnancy", "β-hCG", "cardiotocography", "CTG",
  "appendicitis", "Alvarado score", "laparoscopic appendicectomy", "ABCDE", "AVPU", "Glasgow Coma Scale", "SBAR",
  "SPIKES", "OSCE", "informed consent", "capacity", "confidentiality", "autonomy", "beneficence", "non-maleficence",
  "justice", "advance directive", "end-of-life care", "safeguarding", "medical negligence", "duty of care",
  "sensitivity", "specificity", "PPV", "NPV", "likelihood ratio", "Bayes theorem", "relative risk", "odds ratio",
  "NNT", "absolute risk reduction", "confidence interval", "p-value", "type I error", "type II error", "power",
  "Kaplan-Meier", "survival analysis", "lead-time bias", "length-time bias", "overdiagnosis", "herd immunity", "R₀",
  "Wilson criteria", "screening", "incidence", "prevalence", "case-control study", "cohort study", "randomized controlled trial",
  "RCT", "confounding", "bias", "outbreak investigation", "epidemic curve", "attack rate", "case definition", "line list",
  "surveillance", "contact tracing", "isolation", "quarantine", "vaccination", "chemoprophylaxis", "vector control",
  "one health", "antimicrobial resistance", "health equity", "DALY", "QALY",
])).sort((a, b) => b.length - a.length);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const alternation = IMPORTANT_TERMS.map((term) => escapeRegExp(term.trim())).filter(Boolean).join("|");
const TERM_PATTERN = new RegExp(`(^|[^\\p{L}\\p{N}])(${alternation})(?=$|[^\\p{L}\\p{N}])`, "giu");
const MAX_HIGHLIGHTS_PER_TEXT = 6;

/** Wraps important terms in ==markers== for the RichText renderer. */
export function highlightImportantTerms(text: string): string {
  let count = 0;
  return text.replace(TERM_PATTERN, (full, prefix: string, term: string) => {
    if (count >= MAX_HIGHLIGHTS_PER_TEXT) return full;
    count += 1;
    return `${prefix}==${term}==`;
  });
}
