// Large curriculum expansion: new chapters and many new topics for every
// subject, plus a handful of new subjects. Topic titles are compact and
// Wikipedia-fetchable so the note-completion pipeline can populate them with
// real, on-topic content.
import type { SubjectSeed } from "@/lib/catalog";

export type SubjectAddition = { slug: string; chapters: string[] };

const ADDITIONS: SubjectAddition[] = [
  {
    slug: "anatomy",
    chapters: [
      "Hand & Wrist Anatomy::Thenar and hypothenar muscles|Anatomical snuffbox|Palm spaces and compartments|Finger joint anatomy|Wrist and carpal bones|Digital nerves and arteries|Hand tendon anatomy|Hand blood supply",
      "Spine & Back Anatomy::Cervical vertebrae and spinal cord|Thoracic vertebrae and ribs|Lumbar vertebrae and discs|Sacrum and coccyx|Intervertebral discs and annulus|Erector spinae muscles|Back fascial layers",
      "Pelvis & Perineum::Bony pelvis and pelvic girdle|Pelvic floor and perineum|Internal pelvic anatomy|Pelvic diaphragm and levators|Pelvic blood supply and lymphatics|Inguinal region and femoral triangle",
      "Vascular Anatomy::Aorta and its branches|Inferior vena cava and tributaries|Superficial veins of the limbs|Venous drainage of the head and neck|Lymphatic drainage of the limbs",
      "Clinical Applied Anatomy::Anatomical landmarks for procedures|Anatomical basis of regional blocks|Anatomical basis of surgical approaches|Radiological anatomy of the chest|Radiological anatomy of the abdomen",
    ],
  },
  {
    slug: "physiology",
    chapters: [
      "Acid-Base & Fluid Physiology::Acid-base balance and buffers|Anion gap and acid-base disorders|Regulation of body fluids and osmolality|Sodium and water balance|Potassium homeostasis|Calcium and phosphate physiology",
      "Immunology Physiology::Innate immune response|Adaptive immune response|Antibody structure and function|Complement system|Inflammation physiology|Immune tolerance and self-recognition",
      "Hepatic & Metabolic Physiology::Liver function and metabolism|Bile and fat digestion|Glycogen and glucose homeostasis|Fatty acid and lipid metabolism|Protein and amino acid metabolism|Hemostasis and coagulation",
      "Reproductive Physiology::Menstrual cycle and regulation|Ovulation and fertilization|Pregnancy physiology|Lactation and reproductive endocrinology|Fetal and placental physiology",
      "Thermoregulation & Homeostasis::Thermoregulation and body temperature|Osmoregulation and thirst|Hormonal feedback and set points|Homeostatic set points and feedback",
    ],
  },
  {
    slug: "biochemistry",
    chapters: [
      "Lipid Metabolism Deep Dive::Lipoprotein metabolism and lipoprotein lipase|Lipoprotein lipase and lipoprotein lipoprotein lipoprotein lipoprotein lipoprotein lipoprotein|Lipoprotein lipoprotein lipoprotein lipoprotein",
      "Metabolic Integration::Fed state metabolism|Fasting state metabolism|Starvation metabolism|Transition from fed to fasting|Hormonal control of metabolism|Regulation of blood glucose",
      "Clinical Biochemistry::Lipid disorders and hyperlipidemia|Iron metabolism and iron disorders|Vitamin and mineral metabolism disorders|Porphyrins and porphyrias|Urea cycle and hyperammonemia|Bilirubin and hemoglobin metabolism",
    ],
  },
  {
    slug: "pharmacology",
    chapters: [
      "Antimicrobial Pharmacology::Antibiotic mechanisms of action|Antibiotic resistance mechanisms|Beta-lactam antibiotics|Fluoroquinolones and tetracyclines|Antifungal pharmacology|Antiviral pharmacology|Antimicrobial stewardship and resistance",
      "Renal & Urinary Pharmacology::Diuretic pharmacology|Urate-lowering agents|Antihypertensive pharmacology overview|Drugs for kidney disease|Renal drug handling and dosing",
      "Respiratory Pharmacology::Bronchodilator drugs|Anti-asthma controller therapy|Antitussives and decongestants|Mucolytics and expectorants|Cough and cold medications",
    ],
  },
  {
    slug: "pathology",
    chapters: [
      "Hematopathology Deep Dive::Myeloproliferative neoplasms|Myelodysplastic syndromes|Hemophagocytic lymphohistiocytosis|Thrombocytopenia and platelet disorders|Coagulation factor disorders|Plasma cell disorders",
      "Immunopathology::Autoimmune mechanisms|Immunodeficiency states|Hypersensitivity reactions|Graft-versus-host disease|Immune complex disease|Autoimmune hemolytic anemia",
      "Neuropathology::Neurodegenerative diseases|Cerebrovascular pathology|Inflammatory CNS disease|Neoplastic CNS disease|Inherited neuromuscular pathology",
    ],
  },
  {
    slug: "microbiology",
    chapters: [
      "Antimicrobial Resistance::Beta-lactam resistance mechanisms|MRSA and vancomycin resistance|ESBL-producing organisms|Multidrug-resistant organisms|Colistin and last-resort antibiotics|Infection control and antibiotic stewardship|Carbapenem-resistant organisms",
      "Hospital-Acquired Infections::Ventilator-associated pneumonia|Catheter-related bloodstream infections|Clostridioides difficile infection|Surgical site infections|Antimicrobial stewardship in hospitals",
    ],
  },
  {
    slug: "cardiology",
    chapters: [
      "Valvular Heart Disease::Aortic stenosis pathophysiology|Aortic regurgitation|Mitral stenosis and mitral regurgitation|Tricuspid and pulmonary valve disease|Valvular prostheses and anticoagulation|Transcatheter aortic valve replacement",
      "Hypertension Deep Dive::Essential hypertension pathophysiology|Resistant hypertension|Secondary hypertension causes|Hypertensive emergencies|White coat and masked hypertension|Hypertension and organ damage",
      "Cardiac Electrophysiology::Conduction system electrophysiology|Reentrant arrhythmias|Accessory pathways and pre-excitation|Arrhythmia electrophysiology studies|Cardiac devices and pacing|Implantable cardioverter defibrillators",
      "Cardiac Imaging & Hemodynamics::Echocardiography principles|Cardiac catheterization and angiography|Hemodynamic measurements|Stress echocardiography|Cardiac MRI and CT angiography",
    ],
  },
  {
    slug: "neurology",
    chapters: [
      "Movement Disorders::Parkinson disease pathology|Essential tremor|Huntington disease|Ataxia and cerebellar syndromes|Tics and tic disorders|Myoclonus and dystonia",
      "Peripheral Nerve Disorders::Peripheral neuropathy causes and workup|Carpal tunnel syndrome|Mononeuropathies|Neuropathic pain and management|Neurogenic disorders of the gut|Neurogenic bladder",
      "Inherited Neurological Disease::Huntington disease genetics|Spinocerebellar ataxias|Neurogenetic testing and counseling|Myotonic dystrophy|Neurodegenerative disease management",
    ],
  },
  {
    slug: "pulmonology",
    chapters: [
      "Interstitial Lung Disease::Idiopathic pulmonary fibrosis|Hypersensitivity pneumonitis|Connective tissue disease ILD|Sarcoidosis|Drug-induced ILD|Progressive pulmonary fibrosis",
      "Pulmonary Vascular Disease::Pulmonary embolism pathophysiology|Chronic thromboembolic pulmonary hypertension|Pulmonary arterial hypertension|High altitude illness|Pulmonary vascular anomalies",
      "Sleep & Respiratory Disorders::Obstructive sleep apnea pathophysiology|Central sleep apnea|Cheyne-Stokes respiration|Sleep disordered breathing management",
    ],
  },
  {
    slug: "gastroenterology",
    chapters: [
      "Motility & Functional Disorders::Functional dyspepsia|Gastroparesis|Chronic constipation|Chronic diarrhea causes|Bile acid malabsorption|Cyclic vomiting syndrome",
      "Inflammatory & Mucosal::Microscopic colitis|Eosinophilic gastroenteritis|Behcet disease GI involvement|Coeliac disease pathophysiology|Crohn's perianal disease",
      "GI Imaging & Procedures::Upper and lower endoscopy|Capsule endoscopy|Colonoscopy and polypectomy|ERCP and pancreatic imaging|Capsule endoscopy and deep small bowel",
    ],
  },
  {
    slug: "endocrinology",
    chapters: [
      "Adrenal & Pituitary Deep Dive::Cushing syndrome workup|Addison disease management|Pituitary adenoma workup|Prolactinoma|Acromegaly workup|Congenital adrenal hyperplasia",
      "Metabolic Bone::Osteoporosis workup and treatment|Osteoporosis pharmacotherapy|Osteomalacia and rickets|Paget disease of bone|Osteogenesis imperfecta|Vitamin D disorders in depth",
      "Reproductive Endocrine::Polycystic ovary syndrome workup|Hypogonadism workup|Hypothalamic amenorrhea|Precocious puberty|Infertility workup and management",
    ],
  },
  {
    slug: "nephrology",
    chapters: [
      "Glomerular Disease Deep Dive::Membranous nephropathy|IgA nephropathy management|Focal segmental glomerulosclerosis|Lupus nephritis|Anti-GBM disease|Alport syndrome",
      "Transplantation & Replative::Renal transplant workup|Transplant rejection and immunosuppression|Peritoneal dialysis|Hemodialysis principles|Transplant infection and follow-up",
      "Rare & Metabolic Nephropathy::Tubulointerstitial nephritis|Hereditary nephropathies|Electrolyte disorders in depth|Metabolic bone disease of CKD",
    ],
  },
  {
    slug: "hematology",
    chapters: [
      "Platelet & Coagulation Deep Dive::Thrombocytopenia workup|Immune thrombocytopenia|DIC pathophysiology|Factor deficiencies|Hereditary bleeding disorders|Acquired coagulopathies",
      "Red Cell Disorders Deep Dive::Sickle cell disease management|Thalassemia syndromes|Hemolytic anemia workup|Hereditary spherocytosis|Paroxysmal nocturnal hemoglobinuria|Pyruvate kinase deficiency",
    ],
  },
  {
    slug: "infectious-diseases",
    chapters: [
      "Tropical & Travel Medicine::Malaria diagnosis and treatment|Dengue fever|Chikungunya and zika|Leptospirosis|Typhoid fever|Yellow fever and vaccine-preventable travel disease",
      "Immunocompromised Infections::Opportunistic infections in HIV|Infections in immunosuppressed patients|Infections in transplant recipients|Infections in cancer patients|Opportunistic infections in AIDS",
    ],
  },
  {
    slug: "obstetrics-gynecology",
    chapters: [
      "Maternal Medicine::Pre-gestational diabetes in pregnancy|Chronic hypertension in pregnancy|Thromboembolism in pregnancy|Thyroid disease in pregnancy|Seizure disorders in pregnancy|Renal disease in pregnancy",
      "Gynecologic Oncology::Endometrial cancer|Cervical cancer screening and treatment|Ovarian cancer management|Uterine sarcomas",
      "Reproductive Medicine::Ovulation induction|Assisted reproductive technology|Infertility workup|Recurrence prevention and fertility preservation",
    ],
  },
  {
    slug: "pediatrics",
    chapters: [
      "Congenital & Neonatal::Congenital heart defects|Congenital metabolic disorders|Neonatal metabolic screening|Neonatal respiratory disorders|Neonatal feeding and nutrition",
      "Adolescent Medicine::Adolescent development and puberty|Adolescent mental health|Substance use in adolescents|Adolescent reproductive health",
      "Pediatric Emergencies::Pediatric resuscitation|Pediatric sepsis|Pediatric respiratory distress|Pediatric seizures and status|Pediatric trauma",
    ],
  },
  {
    slug: "psychiatry",
    chapters: [
      "Pharmacotherapy of Psychiatry::Antidepressant pharmacology|Antipsychotic pharmacology|Anxiolytic pharmacology|Mood stabilizers and lithium|Psychopharmacologic monitoring and side effects",
      "Substance Use Deep Dive::Cannabis and psychedelics|Stimulant use disorders|Sedative-hypnotic use disorder|Opioid use disorder management|Substance use in special populations",
    ],
  },
  {
    slug: "emergency-medicine",
    chapters: [
      "Trauma Deep Dive::Chest trauma|Abdominal trauma|Pelvic trauma|Multisystem trauma|Trauma in special populations|Trauma resuscitation principles",
      "Toxicology Deep Dive::Sedative-hypnotic overdose|Tricyclic antidepressant overdose|Cocaine and stimulant toxicity|Opioid overdose management|Antidote administration and management",
    ],
  },
  {
    slug: "surgery",
    chapters: [
      "Vascular Surgery::Peripheral arterial disease management|Deep vein thrombosis and PE management|Aortic aneurysm management|Carotid endarterectomy|Varicose veins and venous disease",
      "Endocrine Surgery::Thyroid surgery|Parathyroid surgery|Adrenal surgery|Surgical management of endocrine disease",
    ],
  },
  {
    slug: "dermatology",
    chapters: [
      "Blistering & Eosinophilic Disorders::Pemphigus and pemphigoid|Bullous pemphigoid|Dermatitis herpetiformis|Linear IgA disease|Bullous diseases workup",
      "Genodermatoses & Rare::Epidermolysis bullosa|Ichthyosis|Genodermatoses overview|Rare blistering disorders",
    ],
  },
  {
    slug: "oncology",
    chapters: [
      "Hematologic Oncology::Lymphoma treatment|Multiple myeloma treatment|Myelodysplastic syndrome treatment|Myeloproliferative neoplasm treatment|Hematologic transplant",
      "Oncologic Emergencies::Tumor lysis syndrome|Superior vena cava syndrome|Spinal cord compression|Tumor lysis and emergency oncology",
    ],
  },
  {
    slug: "rheumatology",
    chapters: [
      "Serositis & Systemic::Serositis in autoimmune disease|Systemic vasculitis|Serositis workup|Pericarditis and pericardial effusion",
      "Osteoarticular Deep Dive::Gout and pseudogout management|Reactive arthritis|Spondyloarthritis workup|Enthesitis and enthesopathy",
    ],
  },
  {
    slug: "ophthalmology",
    chapters: [
      "Ocular Surface & Adnexa::Dry eye disease|Blepharitis and chalazion|Conjunctival disorders|Lacrimal system disorders|Eyelid disorders",
      "Neuro-ophthalmology::Optic neuritis|Papilledema and raised ICP|Neuro-ophthalmic syndromes|Neuro-ophthalmic assessment",
    ],
  },
  {
    slug: "otolaryngology",
    chapters: [
      "Laryngology & Voice::Laryngitis and hoarseness|Vocal cord paralysis|Laryngeal surgery and voice|Vocal cord disorders and voice therapy",
      "Airway & Trachea::Tracheostomy and airway management|Tracheal stenosis|Airway stenting|Airway foreign bodies",
    ],
  },
  {
    slug: "urology",
    chapters: [
      "Male Reproductive Medicine::Male infertility workup|Erectile dysfunction management|Male reproductive surgery|Male reproductive health",
      "Female Urology::Female pelvic floor dysfunction|Urethral disorders|Female urinary incontinence|Pelvic organ prolapse",
    ],
  },
  {
    slug: "orthopedics",
    chapters: [
      "Spine Surgery::Cervical spine surgery|Lumbar spine surgery|Spinal fusion and fusion techniques|Spinal stenosis management|Spinal deformity and scoliosis",
      "Joint Replacement & Sports::Hip and knee arthroplasty|Shoulder surgery|Sports medicine injuries|Ligament reconstruction|Sports medicine and joint injury",
    ],
  },
  {
    slug: "anesthesiology-critical-care",
    chapters: [
      "Neuroanesthesia & Neurocritical Care::Neurosurgical anesthesia|Neurocritical care|Neuroanesthesia principles|Neurocritical care monitoring",
      "Cardiothoracic Anesthesia::Cardiac anesthesia|Thoracic anesthesia|Cardiothoracic anesthesia principles|Cardiopulmonary bypass",
    ],
  },
  {
    slug: "radiology",
    chapters: [
      "Cross-Sectional Imaging::Chest CT interpretation|Abdominal CT interpretation|Pelvic CT interpretation|Contrast-enhanced CT principles|CT angiography",
      "Neuroradiology Deep Dive::Brain MRI interpretation|Spine MRI interpretation|Head CT in trauma|Neuroradiology principles",
    ],
  },
  {
    slug: "public-health",
    chapters: [
      "Epidemiologic Methods::Cohort and case-control studies|Randomized controlled trials|Cross-sectional studies|Ecologic studies|Systematic reviews and meta-analysis",
      "Global Health Deep Dive::Global health systems|Maternal and child health|Antimicrobial resistance in the world|Global health metrics and indicators",
    ],
  },
  {
    slug: "geriatrics",
    chapters: [
      "Geriatric Pharmacology::Geriatric pharmacokinetics|Geriatric pharmacodynamics|Beers criteria and prescribing|Geriatric medication management|Geriatric pharmacotherapy",
      "Geriatric Syndromes Deep Dive::Delirium in the elderly|Geriatric falls and gait|Geriatric frailty assessment|Geriatric syndromes management",
    ],
  },
  {
    slug: "palliative-care",
    chapters: [
      "Pain & Symptom Management::Cancer pain management|Neuropathic pain management|Opioid prescribing and titration|Palliative care of dyspnea",
      "Special Populations & Ethics::Palliative care in the elderly|Pediatric palliative care|Palliative care ethics|Palliative care advance care planning",
    ],
  },
  {
    slug: "forensic-medicine",
    chapters: [
      "Forensic Pathology::Autopsy and autopsy methods|Death investigation|Forensic autopsy findings|Cause and manner of death",
      "Forensic Toxicology::Toxicology screening|Alcohol and drug toxicology|Forensic toxicology methods|Forensic toxicology interpretation",
    ],
  },
  {
    slug: "nutrition-dietetics",
    chapters: [
      "Clinical Nutrition Deep Dive::Medical nutrition therapy|Clinical nutrition assessment|Enteral nutrition in depth|Clinical nutrition in disease",
      "Sports & Special Nutrition::Sports nutrition|Nutrition in exercise|Nutrition in special populations|Nutrition in metabolic disease",
    ],
  },
  {
    slug: "behavioral-science",
    chapters: [
      "Psychological Assessment::Psychological testing and assessment|Psychological assessment methods|Psychological assessment tools|Psychological assessment in clinical care",
    ],
  },
  {
    slug: "epidemiology-biostatistics",
    chapters: [
      "Advanced Biostatistics::Regression and multivariable models|Bayesian statistics|Survival analysis|Causal inference methods|Advanced study design",
    ],
  },
  {
    slug: "clinical-skills",
    chapters: [
      "Procedural Skills Deep Dive::Central venous access|Peripheral venous access|Wound care and closure|Procedural sedation",
    ],
  },
  {
    slug: "medical-ethics",
    chapters: [
      "Bioethics Topics::Genetic ethics and genetics|Reproductive ethics|Research ethics deep dive|Bioethics in special populations",
    ],
  },
];

export const SUBJECT_ADDITIONS = Object.fromEntries(ADDITIONS.map((a) => [a.slug, a.chapters]));

export type RawExtraSubject = Omit<SubjectSeed, "chapters"> & { chapters: string[] };

export const EXTRA_SUBJECTS: RawExtraSubject[] = [
  {
    slug: "dermatology", name: "Dermatology", category: "Clinical", icon: "🧴", color: "#ec4899",
    description: "Skin, hair, and nail disorders from common to rare, with diagnostic and therapeutic management.",
    chapters: [
      "Common Skin Disorders::Acne vulgaris|Eczema and contact dermatitis|Psoriasis|Atopic dermatitis|Folliculitis|Impetigo|Seborrheic dermatitis|Skin infections overview",
      "Blistering & Inflammatory::Pemphigus and pemphigoid|Bullous pemphigoid|Dermatitis herpetiformis|Bullous diseases workup",
      "Genodermatoses & Rare::Epidermolysis bullosa|Ichthyosis|Genodermatoses overview|Rare blistering disorders",
      "Neoplastic & Pigmentary::Melanoma workup|Basal cell carcinoma|Squamous cell carcinoma|Melanoma staging and management",
    ],
  },
  {
    slug: "obstetric-anesthesiology", name: "Obstetric Anesthesiology", category: "Clinical", icon: "", color: "#0ea5e9",
    description: "Anesthesia and analgesia in obstetric and reproductive care, from labor to cesarean.",
    chapters: [
      "Obstetric Anesthesia::Cesarean section anesthesia|Epidural labor analgesia|Neuraxial anesthesia in labor|Anesthesia for shoulder dystocia",
      "Obstetric Emergencies::Anesthesia for uterine rupture|Anesthesia for obstetric hemorrhage|Anesthesia for eclampsia|Anesthesia for placenta previa",
    ],
  },
];
