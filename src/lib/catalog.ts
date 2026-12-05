export type ChapterSeed = { title: string; summary: string; topics: string[] };
export type SubjectSeed = {
  slug: string;
  name: string;
  category: "Preclinical" | "Clinical" | "Exam & Skills";
  icon: string;
  color: string;
  description: string;
  chapters: ChapterSeed[];
};

import { EXTRA_SUBJECTS, SUBJECT_ADDITIONS } from "@/lib/catalog-extra";

/** Compact curriculum notation: "Chapter title::Topic one|Topic two|..." */
type RawSubject = Omit<SubjectSeed, "chapters"> & { chapters: string[] };

const RAW: RawSubject[] = [
  {
    slug: "anatomy", name: "Anatomy", category: "Preclinical", icon: "🧍", color: "#f59e0b",
    description: "Gross anatomy, regional anatomy, neuroanatomy and embryology with clinical correlations.",
    chapters: [
      "Cardiovascular Diseases::Atrial Fibrillation|Cardiomyopathy|Hypertension|Congenital heart disease overview|Coronary circulation|Aortic stenosis anatomy|Mitral valve prolapse anatomy|Pericardium and pericarditis anatomy|Endocarditis and valve pathology|Coronary artery anatomy and territories",
      "Introduction to Regional Anatomy::Anatomical terminology and body planes|Bone classification and ossification|Fascial planes and compartments|Dermatomes and cutaneous innervation|Lymphatic system overview|Types of synovial joints|Vascular patterns and anastomoses|Referred pain and visceral innervation|Muscle anatomy and innervation|Nerve roots and dermatomes|Vascular supply of body regions",
      "Upper Limb::Brachial plexus|Axilla|Rotator cuff muscles|Carpal tunnel|Median nerve|Radial nerve|Ulnar nerve|Shoulder|Elbow joint|Surface anatomy of the upper limb|Summary of upper limb nerve injuries|Axillary artery and branches|Subclavian artery anatomy|Cubital fossa contents|Brachial artery and branches|Ulnar artery and palmar arches",
      "Lower Limb::Femoral triangle|Adductor canal|Sciatic nerve|Common fibular nerve|Knee joint|Hip joint|Foot arches and their support|Ankle and foot joints|Deep veins and perforators of the lower limb|Summary of lower limb nerve injuries|Popliteal fossa contents|Patellar tendon and patella anatomy|Plantar arches and plantar muscles|Dorsum of the foot|Lateral compartment of the leg",
      "Thorax::Cardiac chambers and valves|Coronary arteries and cardiac veins|Diaphragm|Lungs|Pleura|Mediastinum and great vessels|Trachea and main bronchi|Thoracic duct and lymphatics|Intercostal muscles and intercostal space|Pleural cavity and pleural spaces|Mediastinal compartments|Diaphragm innervation and hiatuses|Intercostal neurovasculature",
      "Abdomen::Abdominal cavity|Anterior abdominal wall|Inguinal canal|Celiac trunk and branches|Superior mesenteric artery and branches|Portal venous system|Liver and biliary tract|Pancreas|Spleen|Kidneys, ureters, and suprarenal glands|Peritoneum|Anatomical basis of abdominal hernias|Inguinal canal and inguinal hernias|Mesenteries and omentum|Retroperitoneal organs|Hepatic portal system anatomy",
      "Head, Neck, and Spine::Blood supply of the brain|Circle of Willis|Cranial cavity and meninges|Cranial nerve nuclei in the brainstem|External carotid artery and branches|Internal carotid artery|Orbit and eye|Parotid region|Thyroid gland|Triangles of the neck|Vertebral column|Venous sinuses of the dura mater|Cranial nerve V: trigeminal nerve|Cranial nerve VII: facial nerve|Cranial nerve VIII: vestibulocochlear nerve|Cranial nerve IX: glossopharyngeal nerve|Cranial nerve X: vagus nerve|Cranial nerve XI: accessory nerve|Cranial nerve XII: hypoglossal nerve|Carotid triangle and its contents|Parotid gland and parotid duct",
      "Central Nervous System::Ascending sensory tracts|Descending motor tracts|Basal ganglia and striatum|Cerebellum|Cerebral cortex and lobes|Cerebral ventricles and CSF circulation|Internal capsule and corona radiata|Brainstem|Spinal cord|Thalamus and hypothalamus|Summary of cranial nerve lesions|Limbic system|Basal ganglia circuits and function|Circle of Willis and cerebral blood supply|Spinal cord white matter tracts|Brainstem nuclei and cranial nerve nuclei|Cerebellar anatomy and cerebellar circuits",
      "Osteology of the Skull::Calvaria and cranial sutures|Ethmoid bone and cribriform plate|Foramina of the skull base|Mandible|Occipital bone and foramen magnum|Sphenoid bone|Temporal bone|Hyoid bone|Skull sutures and fontanelles|Foramina of the skull base and their contents|Facial bones and paranasal sinuses",
    ],
  },
  {
    slug: "physiology", name: "Physiology", category: "Preclinical", icon: "🫀", color: "#10b981",
    description: "Cell, cardiovascular, respiratory, renal, GI and neurophysiology from bench to bedside.",
    chapters: [
      "Cell & Membrane Physiology::Resting membrane potential|Action potential generation|Ion channels and gating|Membrane transport mechanisms|Cell signaling and second messengers|Body fluid compartments|Osmosis and tonicity|Cell cycle and cell cycle checkpoints|Apoptosis: intrinsic and extrinsic pathways|Membrane receptor types and signal transduction",
      "Cardiovascular Physiology::Cardiac cycle|Cardiac output and its regulation|Frank-Starling law|Electrocardiogram basics|Conduction system of the heart|Arterial blood pressure regulation|Baroreceptor reflex|Microcirculation and capillary exchange|Cardiac action potential and ion channels|Myocardial oxygen supply and demand|Cardiac output determinants: HR, SV, preload, afterload|Vascular resistance and vascular compliance|Edema formation and Starling forces",
      "Respiratory Physiology::Mechanics of breathing|Lung volumes and capacities|Ventilation-perfusion matching|Oxygen and carbon dioxide transport|Oxyhemoglobin dissociation curve|Regulation of respiration|Surfactant and alveolar stability|Acid-base balance|Respiratory compliance and elastance|Anatomic and alveolar dead space|Hypoxia, hypoxemia and oxygen delivery|Pulmonary surfactant physiology|Central regulation of respiratory rate",
      "Renal Physiology::Glomerular filtration and GFR|Renal plasma flow and clearance|Tubular reabsorption and secretion|Countercurrent multiplication|Regulation of sodium and water|Renin-angiotensin-aldosterone system|Potassium handling|Renal regulation of acid-base|Urine concentration and dilution mechanism|GFR measurement and inulin clearance|Tubular secretion: organic ions and drugs|Renin-angiotensin-aldosterone system in detail",
      "Gastrointestinal Physiology::Gastrointestinal motility|Gastric acid secretion|Pancreatic exocrine secretion|Bile and enterohepatic circulation|Intestinal absorption of nutrients|Enteric nervous system|Hepatic metabolism|Salivary secretion and control|Intestinal absorption: sugars, amino acids, fats|Hepatic portal circulation and first-pass effect|GI motility: peristalsis and segmentation",
      "Endocrine Physiology::Hypothalamic-pituitary axis|Thyroid hormone physiology|Adrenal cortex and cortisol|Insulin and glucagon|Calcium homeostasis and PTH|Growth hormone|Reproductive endocrinology|Adrenal medulla and catecholamine secretion|Calcium and phosphate homeostasis|Gonadal axis and reproductive hormones|Placental hormones and pregnancy",
      "Neurophysiology::Synaptic transmission|Neuromuscular junction|Skeletal muscle contraction|Autonomic nervous system|Somatosensory pathways|Pain physiology|Motor control and reflexes|Sleep and circadian rhythms|Autonomic nervous system: sympathetic vs parasympathetic|Somatic motor pathways and lower motor neurons|Dorsal column and spinothalamic tracts|Cerebral blood flow and autoregulation|Cerebrospinal fluid production, circulation and absorption",
    ],
  },
  {
    slug: "biochemistry", name: "Biochemistry", category: "Preclinical", icon: "🧬", color: "#0ea5e9",
    description: "Metabolic pathways, molecular biology, vitamins and inborn errors of metabolism.",
    chapters: [
      "Amino Acid Metabolism Disorders::Alkaptonuria|Homocystinuria: cystathionine beta-synthase deficiency|Phenylketonuria: biochemical basis|Tyrosinemia and alkaptonuria pathway|Urea cycle disorders overview",
      "Carbohydrate Metabolism Disorders::Diabetes Mellitus|Galactosemia: enzyme deficiency and clinical features|Glycogen storage disease type I (von Gierke)|Hereditary fructose intolerance|Lactose intolerance and lactase deficiency|Pyruvate kinase deficiency and hemolytic anemia",
      "Amino Acids, Proteins & Enzymes::Amino acid structure and classification|Peptide bonds and protein primary structure|Protein secondary structure: alpha helix and beta sheet|Protein tertiary and quaternary structure|Collagen structure, synthesis, and degradation|Enzyme kinetics: Michaelis-Menten equation|Enzyme inhibition: competitive and non-competitive|Allosteric regulation and cooperativity|Coenzymes, cofactors, and prosthetic groups|Protein denaturation and renaturation|Sickle cell anemia: molecular basis|pH and temperature effects on enzyme activity|Protein structure: primary, secondary, tertiary, quaternary|Collagen: structure, synthesis and collagen diseases|Enzyme cofactors, coenzymes and prosthetic groups|Protein folding and molecular chaperones|Post-translational modifications: phosphorylation, glycosylation",
      "Carbohydrate Metabolism::Glycolysis: steps, enzymes, and energetics|Glycolysis regulation: key enzymes and checkpoints|Citric acid cycle (TCA cycle)|Gluconeogenesis: pathway and regulation|Glycogen synthesis (glycogenesis)|Glycogenolysis and glycogen storage diseases|Hexokinase vs glucokinase: kinetics and tissue distribution|Pentose phosphate pathway (HMP shunt)|Pyruvate dehydrogenase complex|Cori cycle and glucose-alanine cycle|Regulation of blood glucose|Sorbitol pathway and diabetic complications|Essential fructosuria vs hereditary fructose intolerance|Citric acid cycle: complete pathway and regulation|Electron transport chain overview|Gluconeogenesis regulation and key enzymes|Glycogen synthesis and glycogenolysis|Cori cycle and the lactate shuttle",
      "Lipid Metabolism::Beta-oxidation of fatty acids|Fatty acid synthesis: de novo lipogenesis|Cholesterol synthesis: mevalonate pathway|Bile acid synthesis from cholesterol|Ketone body synthesis and utilization|Ketogenesis|Lipoproteins: structure and classification|LDL, HDL, and reverse cholesterol transport|Familial hypercholesterolemia and lipid disorders|Eicosanoids: prostaglandins, leukotrienes, thromboxanes|Sphingolipids and glyco-lipids|VLDL to LDL: metabolism pathway|Cholesterol synthesis: HMG-CoA reductase pathway|Fatty acid beta-oxidation: stepwise pathway|Ketone body synthesis and utilization|Lipoprotein metabolism: VLDL, LDL, HDL pathway|Bile acid synthesis and enterohepatic circulation",
      "Vitamins & Cofactors::Vitamin A: retinol, retinoic acid, and vision|Vitamin B1 (Thiamine) and Wernicke encephalopathy|Vitamin B2 (Riboflavin) and FAD/FMN|Vitamin B3 (Niacin) and NAD+/NADH|Vitamin B5 (Pantothenic acid) and CoA|Vitamin B6 (Pyridoxine) and transamination|Vitamin B7 (Biotin) and carboxylation reactions|Vitamin B9 (Folate) and neural tube defects|Vitamin B12 (Cobalamin) and pernicious anemia|Vitamin C (ascorbic acid) and scurvy|Vitamin D: synthesis, activation, and rickets|Vitamin E: antioxidant function|Vitamin K: clotting factors and warfarin|Fat-soluble vitamins overview: absorption and toxicity|Zinc deficiency: wound healing and immune function|Vitamin A: retinol, retinal and vision|Vitamin B1: thiamine, Wernicke-Korsakoff syndrome|Vitamin B12: cobalamin, intrinsic factor and pernicious anemia|Vitamin D: calcitriol synthesis and calcium homeostasis|Vitamin K: gamma-carboxylation of clotting factors",
      "Nucleotide Metabolism & Molecular Biology::DNA structure: double helix and base pairing|DNA replication: enzymes and mechanism|DNA repair mechanisms|Transcription: RNA polymerases and mRNA processing|Splicing mechanisms: spliceosome and self-splicing introns|Translation: ribosomes, codons, and anticodons|Genetic code: codons and reading frame|Post-translational modifications|Purine synthesis: de novo and salvage pathways|Pyrimidine synthesis|Purine degradation and gout|Lesch-Nyhan syndrome: HGPRT deficiency|PCR, gel electrophoresis, and blotting techniques|CRISPR-Cas9: mechanism and applications|Mutation types: missense, nonsense, frameshift|DNA replication: leading and lagging strands|Transcription: RNA polymerase II and mRNA capping|Translation: initiation, elongation and termination|Gene regulation: transcription factors and enhancers|CRISPR-Cas9: mechanism of gene editing",
      "Energy Metabolism & Integration::Electron transport chain: complexes I-IV|Oxidative phosphorylation and ATP synthase|Proton gradient: chemiosmosis and ATP synthase mechanism|Bioenergetics: Gibbs free energy and ATP yield|NADH and FADH2: electron carrier roles|P/O ratio and ATP yield from NADH vs FADH2|Uncoupling proteins and thermogenesis|Metabolic integration: fasting state|Metabolic integration: fed state|Metabolic changes in diabetes mellitus|Reactive oxygen species and antioxidants|ATP structure, hydrolysis and energy currency|Oxidative phosphorylation: P/O ratios and ATP yield|Uncoupling proteins and thermogenesis|Fed state vs fasting state metabolic integration|Reactive oxygen species and antioxidant defenses",
      "Nitrogen Metabolism & Urea Cycle::Amino acid catabolism: transamination and deamination|Urea cycle: steps, enzymes, and regulation|Hyperammonemia and urea cycle disorders|Glutamine synthesis and ammonia detoxification|Urea cycle defects: specific enzyme deficiencies|Bilirubin metabolism and jaundice|Heme degradation: bilirubin conjugation and excretion|Porphyrin synthesis and porphyrias|One-carbon metabolism and SAM|Urea cycle: five-step pathway and enzymes|Ammonia detoxification and glutamine synthesis|Bilirubin metabolism: unconjugated to conjugated|Porphyrin synthesis and the porphyrias|One-carbon metabolism: folate and S-adenosylmethionine",
      "Specialized Biochemistry & Clinical Disorders::Diabetes mellitus: biochemical basis|Diabetic ketoacidosis: biochemistry|HbA1c: glycated hemoglobin and diabetes monitoring|Lysosomal storage diseases|Maple syrup urine disease: BCKA dehydrogenase deficiency|Tay-Sachs disease: GM2 gangliosidosis|Biochemistry of cancer: Warburg effect|Tumor markers: biochemical basis|Laboratory techniques: chromatography",
    ],
  },
  {
    slug: "pharmacology", name: "Pharmacology", category: "Preclinical", icon: "💊", color: "#ec4899",
    description: "Drug mechanisms, pharmacokinetics, adverse effects and prescribing safety.",
    chapters: [
      "General Pharmacology::Pharmacokinetics: absorption and bioavailability|Drug distribution and protein binding|Drug metabolism: phase I and phase II|Renal excretion and clearance|Half-life, steady state and loading dose|First-order vs zero-order kinetics|Pharmacodynamics: agonists and antagonists|Therapeutic index and drug safety|Adverse drug reactions and drug interactions|Therapeutic index and therapeutic window|Pharmacogenomics: genetic variability in drug response|Receptor types: agonist, antagonist, partial agonist|Tolerance, tachyphylaxis and drug dependence",
      "Autonomic & Cardiovascular Drugs::Sympathomimetics and adrenergic receptors|Alpha and beta blockers|Beta-lactam antibiotics|ACE inhibitors and ARBs|Calcium channel blockers|Diuretics: loop, thiazide and potassium-sparing|Antiarrhythmic drugs: Vaughan-Williams classes|Digoxin and cardiac glycosides|Nitrates and angina therapy|Statins and lipid-lowering therapy|Anticoagulants: heparin and warfarin|Antiplatelet agents|Beta-blockers: cardioselective vs non-selective|ACE inhibitors: mechanism and the ACE-inhibitor cough|ARBs: mechanism and when to use instead of ACEi|Calcium channel blockers: dihydropyridine vs non-DHP|Digoxin: mechanism, therapeutic window and toxicity",
      "Antimicrobials::Penicillins and cephalosporins|Macrolides and tetracyclines|Aminoglycosides and fluoroquinolones|Antitubercular drugs|Antifungal agents|Antiviral drugs and antiretrovirals|Antimalarial drugs|Mechanisms of antimicrobial resistance|Antimicrobial stewardship|Beta-lactam antibiotics: PBPs and resistance mechanisms|Macrolides: mechanism, macrolide adverse effects|Fluoroquinolones: mechanism and tendon black-box warning|First-line antitubercular regimen: HRZE|Antifungals: azoles, echinocandins and polyenes",
      "CNS & Endocrine Pharmacology::Benzodiazepines and sedative-hypnotics|Antidepressants: SSRIs, SNRIs and TCAs|Antipsychotics: typical and atypical|Antiepileptic drugs|Opioid analgesics and antagonists|Local and general anesthetics|Insulin preparations and oral hypoglycemics|Corticosteroids|Thyroid and antithyroid drugs|SSRIs: mechanism, side-effect profile and serotonin syndrome|Atypical antipsychotics: risperidone, olanzapine, quetiapine|Lithium: therapeutic monitoring, therapeutic window and toxicity|Insulin types: rapid, short, intermediate and long-acting|Statins: HMG-CoA reductase mechanism and myopathy risk",
      "Anticancer Drugs::Antimetabolites|Alkylating agents|Antitumor antibiotics and taxanes|Monoclonal antibodies and targeted therapy|Chemotherapy toxicity and management",
    ],
  },
  {
    slug: "pathology", name: "Pathology", category: "Preclinical", icon: "🔬", color: "#f43f5e",
    description: "General and systemic pathology with mechanisms, morphology and clinical correlations.",
    chapters: [
      "General Pathology::Cell injury and adaptation|Reversible and irreversible injury|Apoptosis vs necrosis|Inflammation: acute and chronic|Wound healing and repair|Hemodynamic disorders, edema and shock|Neoplasia: terminology and classification|Carcinogenesis and tumor suppressor genes|Metastasis and tumor staging|Amyloidosis and intracellular accumulations|Reversible vs irreversible cell injury|Apoptosis vs necrosis: molecular mechanisms|Acute inflammation: cardinal signs and key mediators|Chronic inflammation and granuloma formation|Wound healing: primary vs secondary intention",
      "Hematopathology::Anemias: classification and morphology|Iron deficiency anemia|Sickle cell disease|Thalassemias|Hemolytic anemias|Leukemias: acute and chronic|Lymphomas: Hodgkin and non-Hodgkin|Coagulation disorders and DIC|Iron deficiency anemia: pathophysiology and stages|Megaloblastic anemias: B12 and folate deficiency|Hemolytic anemias: extravascular vs intravascular|Acute leukemias: ALL vs AML|Coagulation cascade: intrinsic and extrinsic pathways",
      "Systemic Pathology::Atherosclerosis and ischemic heart disease|Myocardial infarction|Heart failure and cardiomyopathies|Pneumonia and lung inflammation|Chronic obstructive pulmonary disease|Lung cancer|Liver cirrhosis and portal hypertension|Viral hepatitis|Acute and chronic kidney injury|Glomerular diseases|Inflammatory bowel disease|Breast pathology|Thyroid disorders|Diabetes mellitus: pathologic complications|Neurodegenerative disease pathology|Atherosclerosis: plaque stages and plaque rupture|Myocardial infarction: gross and microscopic findings|Lobar vs bronchopneumonia: gross and microscopic|Liver cirrhosis: gross pathology and regenerative nodules|Breast carcinoma: DCIS vs invasive ductal carcinoma",
    ],
  },
  {
    slug: "microbiology", name: "Microbiology", category: "Preclinical", icon: "🦠", color: "#8b5cf6",
    description: "Bacteriology, virology, mycology and clinical infectious disease fundamentals.",
    chapters: [
      "Bacteriology::Gram-positive cocci: Staphylococci and Streptococci|Gram-negative cocci: Neisseria|Enteric bacteria: E. coli and Salmonella|Clostridia and anaerobic infections|Mycobacterium tuberculosis|Spirochetes and syphilis|Atypical bacteria: Mycoplasma and Rickettsia|Bacterial genetics and plasmids|Antimicrobial resistance mechanisms|Staphylococcus aureus: virulence factors and MRSA|Streptococcus pneumoniae: virulence and serotypes|E. coli pathotypes and virulence factors|Clostridioides difficile: C. diff colitis mechanism|Mycobacterium tuberculosis: pathogenesis and granuloma",
      "Virology::DNA viruses: Herpesviruses|RNA viruses: Influenza and paramyxoviruses|Retroviruses and HIV|Hepatitis viruses|Enteroviruses and poliovirus|Coronaviruses|Viral replication strategies|Viral vaccines|Influenza: antigenic drift vs antigenic shift|HIV: replication cycle, pathogenesis and staging|Hepatitis B: HBsAg, anti-HBs, HBeAg interpretation|HSV-1 and HSV-2: pathogenesis and reactivation|SARS-CoV-2: virology, receptor and pathogenesis",
      "Mycology & Parasitology::Candida and candidiasis|Aspergillus and aspergillosis|Cryptococcus and endemic mycoses|Plasmodium and malaria|Intestinal protozoa|Helminth infections|Candida albicans: candidiasis and antifungal resistance|Aspergillus: aspergillosis in immunocompromised|Plasmodium falciparum: malaria life cycle|Giardia lamblia: giardiasis and transmission|Schistosoma: schistosomiasis and liver fibrosis",
      "Clinical & Laboratory Microbiology::Specimen collection and culture|Staining techniques: Gram, Ziehl-Neelsen|Serology and molecular diagnostics|Sterilization and disinfection|Normal flora and host barriers|Hospital-acquired infections|Blood culture collection and interpretation|UTI: diagnosis, lower vs upper UTI and treatment|Gram stain: reading Gram-positive vs Gram-negative|PCR and molecular diagnostics: PCR, sequencing",
    ],
  },
  {
    slug: "immunology", name: "Immunology", category: "Preclinical", icon: "🛡️", color: "#6366f1",
    description: "Innate and adaptive immunity, hypersensitivity, autoimmunity and immunodeficiencies.",
    chapters: [
      "Fundamentals of Immunity::Innate immunity and barrier defenses|Antigen presentation and MHC|Complement system pathways|T and B lymphocyte development|Antibody structure and classes|Cytokines and cell signaling|Immunological memory|Innate immunity: PRRs, TLRs and pattern recognition|Adaptive immunity: T cell and B cell activation|Immunoglobulin classes: IgG, IgA, IgM, IgE, IgD|Complement: classical, lectin and alternative pathways|MHC class I and class II antigen presentation",
      "Clinical Immunology::Type I hypersensitivity and anaphylaxis|Type II and III hypersensitivity|Type IV delayed-type hypersensitivity|Autoimmune diseases: mechanisms|Primary immunodeficiencies|Transplantation immunology|Vaccines and herd immunity|Tumor immunology and checkpoint inhibitors|Type I hypersensitivity: IgE-mediated anaphylaxis|Type II hypersensitivity: antibody-mediated cytotoxicity|Type III hypersensitivity: immune complex disease|Type IV hypersensitivity: delayed T-cell mediated|SLE: autoantibodies, ANA and anti-dsDNA|Primary immunodeficiencies: XLA, SCID, CGD",
    ],
  },
  {
    slug: "genetics", name: "Genetics", category: "Preclinical", icon: "🧫", color: "#a855f7",
    description: "Mendelian and molecular genetics, cytogenetics, and clinical genomics.",
    chapters: [
      "Basic & Molecular Genetics::Mendelian inheritance patterns|Pedigree analysis|Autosomal dominant disorders|Autosomal recessive disorders|X-linked disorders|Mitochondrial inheritance|Multifactorial inheritance|Population genetics and Hardy-Weinberg|Autosomal dominant and recessive inheritance|X-linked inheritance: X-linked recessive and dominant|Mitochondrial inheritance and heteroplasmy|Pedigree analysis: reading and interpreting family trees|Genetic counseling: principles and communication",
      "Cytogenetics & Clinical Genetics::Chromosomal abnormalities and aneuploidy|Down syndrome|Turner and Klinefelter syndromes|Genomic imprinting: Prader-Willi and Angelman|Trinucleotide repeat disorders|Genetic testing and counseling|Prenatal diagnosis and screening|Pharmacogenomics|Gene therapy basics|Down syndrome: trisomy 21 and karyotype|Turner syndrome: 45,X and clinical features|Klinefelter syndrome: 47,XXY and clinical features|Prader-Willi and Angelman syndromes: imprinting|Trinucleotide repeat disorders: Huntington, fragile X, myotonic dystrophy",
    ],
  },
  {
    slug: "histology", name: "Histology", category: "Preclinical", icon: "🔍", color: "#14b8a6",
    description: "Tissue architecture and microscopic anatomy of organ systems.",
    chapters: [
      "Basic Tissues::Epithelial tissue: types and junctions|Connective tissue and extracellular matrix|Cartilage and bone|Muscle tissue: skeletal, cardiac, smooth|Nervous tissue and glial cells|Blood and hematopoiesis|Epithelial tissue: simple, stratified, pseudostratified|Connective tissue: loose and dense regular/irregular|Cartilage: hyaline, elastic and fibrocartilage|Bone: compact (cortical) vs spongy (trabecular)|Smooth muscle: structure, function and innervation",
      "Organ Histology::Cardiovascular histology|Respiratory histology and alveoli|Renal histology and nephron|Gastrointestinal tract histology|Liver and pancreas histology|Endocrine gland histology|Reproductive histology|Skin and appendages|Heart histology: cardiac muscle and conduction system|Lung histology: alveoli, alveolar ducts and bronchioles|Kidney histology: nephron, glomerulus and tubules|Liver histology: hepatic lobule and sinusoids|Pancreas histology: acinar and islet cells",
    ],
  },
  {
    slug: "parasitology", name: "Parasitology", category: "Preclinical", icon: "🪱", color: "#22c55e",
    description: "Medically important protozoa and helminths, life cycles and clinical disease.",
    chapters: [
      "Protozoal Infections::Plasmodium species and malaria|Giardia lamblia|Entamoeba histolytica|Trypanosoma and leishmaniasis|Toxoplasma gondii|Cryptosporidium and opportunistic protozoa|Plasmodium vivax: relapsing malaria and hypnozoites|Entamoeba histolytica: amoebic dysentery and liver abscess|Toxoplasma gondii: toxoplasmosis and congenital toxo|Trypanosoma: African trypanosomiasis and Chagas disease|Cryptosporidium: cryptosporidiosis in immunocompromised",
      "Helminthic Infections::Nematodes: Ascaris and hookworm|Cestodes: Taenia and Echinococcus|Trematodes: Schistosoma|Filarial infections|Life cycles and diagnostic stages|Antiparasitic therapy|Ascaris lumbricoides: ascariasis and Loffler syndrome|Hookworm: Ancylostoma and Necator americanus|Taenia solium: taeniasis and neurocysticercosis|Schistosoma mansoni: intestinal and hepatic schistosomiasis|Wuchereria bancrofti: lymphatic filariasis",
    ],
  },
  {
    slug: "embryology", name: "Embryology", category: "Preclinical", icon: "🌱", color: "#84cc16",
    description: "Human development, organogenesis and congenital anomalies.",
    chapters: [
      "Early Development::Gametogenesis and fertilization|Implantation and placentation|Gastrulation and germ layers|Neurulation and neural tube defects|Somites and mesoderm derivatives|Fetal circulation and changes at birth|Teratology and critical periods|Fertilization and zygote development|Implantation and placenta formation|Gastrulation and the three germ layers|Neurulation and neural tube defects|Somite differentiation and somitogenesis",
      "Organogenesis::Development of the heart|Development of the gut and derivatives|Branchial arches and head/neck development|Urogenital development|Cleft lip and palate|Congenital anomalies by system|Heart development: looping, septation and valves|Lung development and branching morphogenesis|GI tract: foregut, midgut and hindgut derivatives|Urogenital development: mesonephros to metanephros|Limb development: AER, ZPA and limb bud",
    ],
  },
  {
    slug: "forensic-medicine", name: "Forensic Medicine & Toxicology", category: "Preclinical", icon: "⚖️", color: "#475569",
    description: "Medicolegal autopsy, wounds and injuries, toxicology and medicolegal documentation.",
    chapters: [
      "General Forensic Medicine::Medicolegal autopsy|Postmortem changes|Time of death estimation|Medicolegal death certificates|Fingerprint and DNA identification|Death categories: homicide, suicide, accident",
      "Medicolegal Wounds & Injuries::Abusive head trauma|Forensic assessment of burns|Fractures and medicolegal findings|Sexual assault: medicolegal examination|Defensive wounds|Wound age and scarring",
      "Forensic Toxicology::Alcohol toxicity and BAC interpretation|Opioid toxicity|Organophosphate poisoning|Carbon monoxide poisoning|Drug of abuse screening|Therapeutic drug monitoring",
    ],
  },
  {
    slug: "nutrition-dietetics", name: "Nutrition & Dietetics", category: "Preclinical", icon: "🥗", color: "#65a30d",
    description: "Macronutrients, micronutrients, clinical nutrition and special populations.",
    chapters: [
      "Macronutrients & Energy::Protein and amino acid requirements|Carbohydrates and dietary fiber|Dietary fats and lipid intake|Energy balance and basal metabolic rate",
      "Micronutrients::Iron and anemia prevention|Vitamin D and bone health|Vitamin A and vision|Zinc and immune function|Calcium and phosphorus in diet|Folate, B12 and one-carbon nutrition",
      "Clinical Nutrition::Malnutrition screening and scoring|Tube feeding and enteral nutrition|Parenteral nutrition|Clinical nutrition in critical illness|Obesity and dietary weight management",
      "Special Populations::Nutrition in pregnancy and lactation|Pediatric nutrition",
    ],
  },
  {
    slug: "behavioral-science", name: "Behavioral Science", category: "Exam & Skills", icon: "🧠", color: "#8b5cf6",
    description: "Psychology, doctor-patient communication, ethics and USMLE/PLAB behavioral science.",
    chapters: [
      "Psychology & Human Behaviour::Learning and conditioning theories|Defense mechanisms|Stages of grief and adjustment|Personality disorders overview|Sleep and stress physiology|Cognitive biases in clinical reasoning",
      "Communication & Ethics::Informed consent and capacity|Confidentiality and its exceptions|Breaking bad news: SPIKES framework|Shared decision-making|Medical errors and disclosure|End-of-life care and advance directives|Professional boundaries|Research ethics and human subjects",
    ],
  },
  {
    slug: "epidemiology-biostatistics", name: "Epidemiology & Biostatistics", category: "Exam & Skills", icon: "📊", color: "#0ea5e9",
    description: "Study design, diagnostic testing, biostatistics and evidence-based medicine.",
    chapters: [
      "Epidemiology::Measures of disease frequency|Incidence vs prevalence|Study designs: cohort, case-control, RCT|Bias and confounding|Relative risk and odds ratio|Attributable risk and NNT|Screening programs and lead-time bias|Outbreak investigation",
      "Biostatistics::Sensitivity, specificity, PPV and NPV|Likelihood ratios and Bayes theorem|Confidence intervals and p-values|Type I and Type II errors|Statistical tests: choosing the right test|Survival analysis and Kaplan-Meier|Evidence-based medicine hierarchies",
    ],
  },
  {
    slug: "cardiology", name: "Cardiology", category: "Clinical", icon: "❤️", color: "#ef4444",
    description: "Heart failure, coronary disease, arrhythmias, valvular disease and emergencies.",
    chapters: [
      "Ischemic Heart Disease::Acute coronary syndrome overview|Myocardial infarction|Stable angina pectoris|Unstable angina and NSTEMI|STEMI: reperfusion strategies|Complications of myocardial infarction|Cardiac biomarkers",
      "Arrhythmias & Heart Failure::Atrial fibrillation|Supraventricular tachycardia|Ventricular tachycardia and fibrillation|Bradyarrhythmias and heart block|Heart failure with reduced ejection fraction|Heart failure with preserved ejection fraction|Acute pulmonary edema|Cardiomyopathies",
      "Valvular & Vascular Disease::Aortic stenosis|Aortic regurgitation|Mitral regurgitation|Mitral stenosis|Infective endocarditis|Hypertension: diagnosis and management|Pericarditis and pericardial effusion|Aortic dissection|Peripheral arterial disease|Venous thromboembolism",
      "Diagnostics & Prevention::ECG interpretation: basics|Echocardiography fundamentals|Cardiac stress testing|Lipid management and statins|Primary prevention of cardiovascular disease|Cardiac risk scores",
    ],
  },
  {
    slug: "neurology", name: "Neurology", category: "Clinical", icon: "🧠", color: "#6366f1",
    description: "Stroke, seizures, neuromuscular disease, headache and neuro-localization.",
    chapters: [
      "Cerebrovascular Disease::Acute ischemic stroke|Hemorrhagic stroke|Transient ischemic attack|Subarachnoid hemorrhage|Stroke localization syndromes|Secondary stroke prevention",
      "Seizures & Headache::Epilepsy and seizure classification|Status epilepticus|Migraine|Cluster headache|Tension-type headache|Raised intracranial pressure",
      "Neuromuscular & Movement::Parkinson disease|Multiple sclerosis|Guillain-Barré syndrome|Myasthenia gravis|Amyotrophic lateral sclerosis|Peripheral neuropathy|Dementia and Alzheimer disease|Cerebellar disorders",
      "Neurodiagnostics::Neurological examination and localization|CT and MRI in neurology|Lumbar puncture and CSF interpretation|EEG basics",
      "Brain Tumors & Raised Intracranial Pressure::Raised intracranial pressure and herniation|Metastatic brain tumors|Gliomas and primary brain tumors|Meningioma|Hydrocephalus",
    ],
  },
  {
    slug: "pulmonology", name: "Pulmonology", category: "Clinical", icon: "🫁", color: "#06b6d4",
    description: "Obstructive and interstitial lung disease, respiratory failure and pleural disease.",
    chapters: [
      "Obstructive Lung Disease::Asthma|Acute asthma exacerbation|Chronic obstructive pulmonary disease|Bronchiectasis|Cystic fibrosis",
      "Parenchymal & Vascular::Community-acquired pneumonia|Hospital-acquired pneumonia|Tuberculosis|Interstitial lung disease|Pulmonary embolism|Pulmonary hypertension|Lung cancer|Obstructive sleep apnea",
      "Respiratory Failure & Procedures::Acute respiratory distress syndrome|Type 1 and type 2 respiratory failure|Pleural effusion|Pneumothorax|Arterial blood gas interpretation|Spirometry and pulmonary function tests|Chest imaging interpretation|Oxygen therapy and mechanical ventilation",
    ],
  },
  {
    slug: "gastroenterology", name: "Gastroenterology", category: "Clinical", icon: "🩺", color: "#f97316",
    description: "Luminal GI, hepatobiliary and pancreatic disease from presentation to management.",
    chapters: [
      "Upper GI::Gastroesophageal reflux disease|Peptic ulcer disease|Helicobacter pylori infection|Upper gastrointestinal bleeding|Esophageal disorders and achalasia|Gastritis",
      "Lower GI::Acute appendicitis|Inflammatory bowel disease: Crohn disease|Inflammatory bowel disease: ulcerative colitis|Irritable bowel syndrome|Diverticular disease|Colorectal cancer|Lower gastrointestinal bleeding|Acute abdomen",
      "Hepatobiliary & Pancreas::Viral hepatitis: diagnosis and management|Cirrhosis and portal hypertension|Acute liver failure|Gallstone disease and cholecystitis|Acute pancreatitis|Chronic pancreatitis|Liver function tests interpretation|Jaundice: diagnostic approach|Non-alcoholic fatty liver disease|Esophageal varices and portal hypertension bleeding|Functional dyspepsia",
    ],
  },
  {
    slug: "endocrinology", name: "Endocrinology", category: "Clinical", icon: "⚗️", color: "#f59e0b",
    description: "Diabetes, thyroid, adrenal, pituitary and metabolic bone disorders.",
    chapters: [
      "Diabetes & Metabolism::Type 1 diabetes mellitus|Type 2 diabetes mellitus|Diabetic ketoacidosis|Hyperosmolar hyperglycemic state|Hypoglycemia|Chronic complications of diabetes|Dyslipidemia|Metabolic syndrome|Obesity management",
      "Thyroid & Adrenal::Hypothyroidism|Hyperthyroidism and Graves disease|Thyroid nodules and cancer|Thyroid storm|Adrenal insufficiency|Addison disease|Cushing syndrome|Primary hyperaldosteronism|Pheochromocytoma|Congenital adrenal hyperplasia",
      "Pituitary & Bone::Pituitary adenomas|Acromegaly|Diabetes insipidus|SIADH|Hypercalcemia and hyperparathyroidism|Osteoporosis|Vitamin D deficiency|Paget disease of bone",
    ],
  },
  {
    slug: "nephrology", name: "Nephrology", category: "Clinical", icon: "💧", color: "#3b82f6",
    description: "Glomerular disease, AKI, CKD, electrolytes, dialysis and transplantation.",
    chapters: [
      "Renal Function & Glomerular Disease::Acute kidney injury: approach|Chronic kidney disease: staging|Nephrotic syndrome|Nephritic syndrome|Glomerulonephritis|IgA nephropathy|Diabetic nephropathy|Proteinuria evaluation",
      "Fluids, Electrolytes & Acid-Base::Hyponatremia|Hypernatremia|Hypokalemia|Hyperkalemia|Metabolic acidosis|Metabolic alkalosis|Hypomagnesemia and calcium disorders|Intravenous fluid therapy",
      "Renal Replacement & Urology overlap::Dialysis indications and modalities|Kidney transplantation|Urinalysis interpretation|Renal imaging|Hypertensive nephrosclerosis|Renal tubular acidosis|Nephrolithiasis|Contrast-induced nephropathy",
    ],
  },
  {
    slug: "hematology", name: "Hematology", category: "Clinical", icon: "🩸", color: "#ef4444",
    description: "Anemias, coagulation, leukemia, lymphoma and transfusion medicine.",
    chapters: [
      "Anemia::Iron deficiency anemia|Vitamin B12 deficiency and pernicious anemia|Folate deficiency anemia|Sickle cell disease|Thalassemia|Hemolytic anemia: approach|Aplastic anemia|Anemia of chronic disease|Splenomegaly: clinical approach",
      "Hemostasis & Malignancy::Approach to bleeding disorders|Hemophilia A and B|von Willebrand disease|Disseminated intravascular coagulation|Deep vein thrombosis and anticoagulation|Acute leukemia|Chronic myeloid leukemia|Hodgkin lymphoma|Non-Hodgkin lymphoma|Multiple myeloma|Blood transfusion reactions",
    ],
  },
  {
    slug: "infectious-diseases", name: "Infectious Diseases", category: "Clinical", icon: "🦠", color: "#22c55e",
    description: "Sepsis, systemic infections, antimicrobial therapy and travel medicine.",
    chapters: [
      "Sepsis & Systemic Infection::Sepsis and septic shock|Bacteremia and endocarditis|Meningitis|Encephalitis|Fever of unknown origin|Neutropenic fever",
      "Organ-Specific & Global Infections::Tuberculosis|Pneumonia|Urinary tract infection|Skin and soft tissue infections|Intra-abdominal infections|HIV and AIDS|Malaria|COVID-19|Dengue|Viral hepatitis|Sexually transmitted infections|Travel medicine and vaccination|Antimicrobial stewardship",
    ],
  },
  {
    slug: "obstetrics-gynecology", name: "Obstetrics and Gynecology", category: "Clinical", icon: "🤰", color: "#ec4899",
    description: "Antenatal care, labour, obstetric emergencies and gynecologic disorders.",
    chapters: [
      "Obstetrics::Preconception and antenatal care|Prenatal screening and diagnosis|Normal labour and delivery|Preeclampsia and eclampsia|Gestational diabetes|Preterm labour|Postpartum hemorrhage|Ectopic pregnancy|Placenta previa and abruption|Multiple gestation|Shoulder dystocia|Intrapartum fetal monitoring|Molar pregnancy and trophoblastic disease",
      "Gynecology::Menstrual cycle disorders|Polycystic ovary syndrome|Endometriosis|Uterine fibroids|Cervical cancer screening|Ovarian cancer|Breast disease|Infertility|Contraception|Pelvic inflammatory disease|Menopause",
    ],
  },
  {
    slug: "pediatrics", name: "Pediatrics", category: "Clinical", icon: "🧒", color: "#f43f5e",
    description: "Neonatology, growth and development, childhood illness and congenital disease.",
    chapters: [
      "Neonatology::Neonatal resuscitation|Prematurity and its complications|Neonatal jaundice|Respiratory distress syndrome|Neonatal sepsis|Birth injuries|Congenital anomalies screening",
      "Child Health::Growth and developmental milestones|Immunization schedule|Failure to thrive|Childhood asthma|Bronchiolitis|Croup|Febrile seizures|Dehydration and rehydration|Kawasaki disease|Pediatric diarrhea|Celiac disease|Congenital heart disease in children|Child protection and safeguarding",
    ],
  },
  {
    slug: "psychiatry", name: "Psychiatry", category: "Clinical", icon: "🧘", color: "#8b5cf6",
    description: "Mood, anxiety, psychotic, substance use and emergency psychiatry.",
    chapters: [
      "Mood & Anxiety::Major depressive disorder|Bipolar disorder|Generalized anxiety disorder|Panic disorder|PTSD and trauma-related disorders|Suicide risk assessment|Postpartum depression",
      "Psychosis, Substances & Emergencies::Schizophrenia|Acute psychosis management|Alcohol use disorder and withdrawal|Opioid use disorder|Substance intoxication and withdrawal|Delirium|Eating disorders|Personality disorders|Psychiatric emergencies and capacity",
    ],
  },
  {
    slug: "emergency-medicine", name: "Emergency Medicine", category: "Clinical", icon: "🚑", color: "#f97316",
    description: "Resuscitation, trauma, toxicology and acute undifferentiated presentations.",
    chapters: [
      "Resuscitation & Trauma::ABCDE approach|Cardiac arrest and ACLS|Basic and advanced life support|Major trauma: primary survey|Head injury|Shock: classification and management|Anaphylaxis|Airway management|Burns",
      "Acute Presentations::Chest pain: emergency approach|Acute abdominal pain|Shortness of breath: emergency approach|Altered mental status|Seizure in the emergency department|Acute poisoning and toxicology|Overdose: paracetamol and opioids|Sepsis in the emergency department|Stroke code and thrombolysis|Electrolyte emergencies|Heat illness and hypothermia|Drowning|Electrical injury",
    ],
  },
  {
    slug: "surgery", name: "Surgery", category: "Clinical", icon: "🔪", color: "#64748b",
    description: "General, abdominal, vascular and perioperative surgical principles.",
    chapters: [
      "Perioperative Care::Preoperative assessment|ASA classification and risk scoring|Anesthesia basics|Fluid and electrolyte management in surgery|Postoperative complications|Surgical wound infections|Perioperative anticoagulation|Enhanced recovery after surgery",
      "Abdominal & General Surgery::Acute appendicitis|Acute cholecystitis|Bowel obstruction|Hernias: inguinal and ventral|Peritonitis|Diverticulitis|Colorectal cancer surgery|Breast surgery basics|Thyroid and parathyroid surgery|Trauma laparotomy|Upper GI bleeding surgery",
    ],
  },

  {
    slug: "oncology", name: "Oncology", category: "Clinical", icon: "🎗️", color: "#7c3aed",
    description: "Cancer biology, staging, therapy modalities and common solid tumors.",
    chapters: [
      "Principles of Oncology::Cancer staging: TNM system|Chemotherapy principles and toxicity|Radiotherapy principles|Immunotherapy and targeted therapy|Tumor markers|Paraneoplastic syndromes|Cancer screening principles|Palliative care in oncology",
      "Common Malignancies::Breast cancer|Lung cancer|Colorectal cancer|Prostate cancer|Ovarian cancer|Hepatocellular carcinoma|Pancreatic cancer|Head and neck cancers|Testicular cancer|Febrile neutropenia and oncologic emergencies",
    ],
  },
  {
    slug: "rheumatology", name: "Rheumatology", category: "Clinical", icon: "🦴", color: "#f97316",
    description: "Autoimmune rheumatic disease, vasculitis, crystal arthropathy and joint examination.",
    chapters: [
      "Arthropathies::Osteoarthritis|Rheumatoid arthritis|Gout and pseudogout|Ankylosing spondylitis|Psoriatic arthritis|Septic arthritis|Juvenile idiopathic arthritis",
      "Connective Tissue & Vasculitis::Systemic lupus erythematosus|Sjögren syndrome|Systemic sclerosis|Polymyalgia rheumatica|Giant cell arteritis|Vasculitis: ANCA-associated|Polymyositis and dermatomyositis|Autoantibodies and their interpretation",
    ],
  },
  {
    slug: "ophthalmology", name: "Ophthalmology", category: "Clinical", icon: "👁️", color: "#06b6d4",
    description: "Red eye, visual loss, retinal disease and ophthalmic emergencies.",
    chapters: [
      "Anterior Segment & Red Eye::Approach to the red eye|Conjunctivitis|Keratitis and corneal ulcer|Acute angle-closure glaucoma|Uveitis|Cataract|Refractive errors",
      "Retina & Neuro-ophthalmology::Diabetic retinopathy|Age-related macular degeneration|Retinal detachment|Retinal vein occlusion|Sudden painless visual loss|Optic neuritis|Cranial nerve palsies and diplopia|Papilledema",
    ],
  },
  {
    slug: "otolaryngology", name: "Otolaryngology", category: "Clinical", icon: "👂", color: "#14b8a6",
    description: "Ear, nose, throat, head and neck conditions commonly tested in exams.",
    chapters: [
      "Ear & Hearing::Otitis externa|Acute otitis media|Hearing loss: conductive vs sensorineural|Vertigo and vestibular disorders|Ménière disease|Tinnitus|Benign paroxysmal positional vertigo",
      "Nose, Throat & Head-Neck::Epistaxis|Sinusitis|Allergic rhinitis|Tonsillitis and peritonsillar abscess|Hoarseness and laryngeal lesions|Obstructive sleep apnea|Head and neck masses|Sudden sensorineural hearing loss",
    ],
  },
  {
    slug: "urology", name: "Urology", category: "Clinical", icon: "🫘", color: "#f59e0b",
    description: "Stone disease, prostatic disease, urologic malignancy and emergencies.",
    chapters: [
      "Stone & Lower Urinary Tract::Nephrolithiasis|Renal colic|Urinary tract infection|Hematuria evaluation|Urinary incontinence|Benign prostatic hyperplasia|Acute urinary retention",
      "Malignancy & Emergencies::Prostate cancer|Bladder cancer|Renal cell carcinoma|Testicular cancer|Testicular torsion|Erectile dysfunction|Male infertility|Urethral injury|Fournier gangrene",
    ],
  },
  {
    slug: "orthopedics", name: "Orthopedics", category: "Clinical", icon: "🦵", color: "#64748b",
    description: "Fractures, joint disease, spine conditions and musculoskeletal emergencies.",
    chapters: [
      "Fractures & Trauma::Fracture healing and classification|Distal radius fracture|Hip fracture|Ankle fractures|Shoulder dislocation|Open fractures|Compartment syndrome|Osteomyelitis|Septic arthritis|Spinal cord injury",
      "Elective & Degenerative::Low back pain|Lumbar disc herniation|Osteoarthritis of knee and hip|Rotator cuff tears|Meniscal injuries|Carpal tunnel syndrome|Scoliosis|Osteoporosis and fragility fractures|Duchenne muscular dystrophy",
    ],
  },
  {
    slug: "anesthesiology-critical-care", name: "Anesthesiology & Critical Care", category: "Clinical", icon: "💉", color: "#0ea5e9",
    description: "Airway, anesthesia, analgesia, mechanical ventilation and ICU management.",
    chapters: [
      "Anesthesia & Analgesia::Preoperative airway assessment|General anesthesia: stages and agents|Local anesthetics and regional blocks|Spinal and epidural anesthesia|Malignant hyperthermia|Postoperative nausea and vomiting|Acute pain management|Sedation and monitoring|Obstetric anaesthesia",
      "Critical Care::Mechanical ventilation: modes and settings|ARDS and lung-protective ventilation|Vasopressors and inotropes|Shock states in the ICU|Sepsis bundles|Sedation, delirium and ICU weakness|Nutritional support in critical illness|Blood gas and lactate interpretation|Brain death and organ donation",
    ],
  },
  {
    slug: "radiology", name: "Radiology", category: "Clinical", icon: "🩻", color: "#38bdf8",
    description: "Imaging modalities, interpretation patterns and radiation safety.",
    chapters: [
      "Imaging Fundamentals::X-ray and chest radiograph interpretation|CT: principles and indications|MRI: principles and safety|Ultrasound basics|Nuclear medicine and PET|Contrast media and reactions|Radiation protection",
      "System Imaging::Chest imaging patterns|Abdominal imaging in the acute abdomen|Neuroimaging in stroke|Musculoskeletal fracture imaging|Obstetric ultrasound|Cardiac imaging|Interventional radiology basics",
    ],
  },
  {
    slug: "public-health", name: "Public Health & Preventive Medicine", category: "Exam & Skills", icon: "🌍", color: "#10b981",
    description: "Global health, health systems, screening, vaccination and disease prevention.",
    chapters: [
      "Population Health::Determinants of health|Health systems and universal health coverage|Screening programs and Wilson criteria|Vaccination programs and herd immunity|Disease surveillance and outbreak response|Health promotion and behavior change|Social determinants and health equity",
      "Global & Environmental Health::Global burden of disease|Maternal and child health indicators|Communicable disease control|Noncommunicable disease prevention|Occupational and environmental health|Disaster and humanitarian medicine|One Health and antimicrobial resistance|WHO essential medicines|Injury and road traffic accident control",
    ],
  },
  {
    slug: "geriatrics", name: "Geriatrics", category: "Clinical", icon: "👵", color: "#a855f7",
    description: "Frailty, polypharmacy, cognitive decline and comprehensive geriatric assessment.",
    chapters: [
      "Geriatric Syndromes::Frailty and sarcopenia|Falls and gait disorders|Delirium in older adults|Dementia and cognitive assessment|Urinary incontinence in older adults|Pressure injuries|Malnutrition in older adults",
      "Geriatric Care::Polypharmacy and deprescribing|Comprehensive geriatric assessment|Advance care planning|Palliative and end-of-life care|Perioperative care of the older patient|Elder abuse and safeguarding",
    ],
  },
  {
    slug: "palliative-care", name: "Palliative & Supportive Care", category: "Clinical", icon: "🕊️", color: "#0891b2",
    description: "Pain and symptom control, end-of-life communication and supportive care principles.",
    chapters: [
      "Core Palliative Care::Palliative care principles|Pain assessment and management|Opioid prescribing in palliative care|Breathlessness in palliative care",
      "Symptom Management::Nausea and vomiting in palliative care|Constipation in palliative care|Delirium at end of life|Fatigue and anorexia in palliative care",
      "Communication & Ethics::End-of-life communication|Advance directives and goals of care|Death and bereavement support",
    ],
  },
  {
    slug: "clinical-skills", name: "Clinical Skills & OSCE", category: "Exam & Skills", icon: "🩺", color: "#0d9488",
    description: "History taking, examination routines, procedures and OSCE station frameworks.",
    chapters: [
      "Core Clinical Skills::History taking: structured approach|Cardiovascular examination|Respiratory examination|Abdominal examination|Neurological examination|Musculoskeletal examination|Vital signs and general survey|Clinical documentation and handover",
      "Procedures & OSCE::Venepuncture and cannulation|Arterial blood gas sampling|Lumbar puncture|Urinary catheterization|Nasogastric tube insertion|Suturing and wound care|OSCE station strategy|Breaking bad news OSCE|Consent and communication stations",
    ],
  },
  {
    slug: "medical-ethics", name: "Medical Ethics & Law", category: "Exam & Skills", icon: "⚖️", color: "#6366f1",
    description: "Ethical principles, consent, capacity, confidentiality and clinical negligence.",
    chapters: [
      "Ethical Principles::Autonomy, beneficence, non-maleficence and justice|Informed consent|Capacity assessment|Confidentiality and data protection|Truth-telling and disclosure|Resource allocation and equity|Conflicts of interest",
      "Law & Professional Practice::End-of-life decision making|Advance directives and proxy decisions|Medical negligence and duty of care|Research ethics and informed consent|Mandatory reporting and safeguarding|Reproductive ethics|Organ donation and transplantation ethics",
    ],
  },
  {
    slug: "obstetric-anesthesiology", name: "Obstetric Anesthesiology", category: "Clinical", icon: "🏥", color: "#0ea5e9",
    description: "Anesthesia and analgesia for obstetric procedures, from labor to cesarean delivery.",
    chapters: [
      "Obstetric Anesthesia::Cesarean section anesthesia|Epidural labor analgesia|Neuraxial anesthesia in labor|Anesthesia for operative delivery|Obstetric anesthesia emergencies|Maternal-fetal considerations in anesthesia",
      "Peripartum Pharmacology::Opioids in labor|Nitrous oxide in labor|Tocolytics and uterine relaxation|Magnesium sulfate for eclampsia|Vasopressors in obstetric hemorrhage",
    ],
  },
];

const RAW_ALL = [...RAW, ...EXTRA_SUBJECTS];

export const SUBJECT_SEEDS: SubjectSeed[] = RAW_ALL.map((raw) => {
  const seen = new Set<string>();
  const chapters = [...raw.chapters, ...(SUBJECT_ADDITIONS[raw.slug] ?? [])]
    .map((line, chapterIndex) => {
      const [title, topicString] = line.split("::");
      const allTopics = (topicString || "").split("|").map((t) => t.trim()).filter(Boolean);
      const topics = allTopics.filter((t) => {
        const key = t.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return {
        title: title.trim(),
        summary: `Chapter ${chapterIndex + 1} of ${raw.name}: ${topics.slice(0, 3).join(", ")}${topics.length > 3 ? " and more" : ""}.`,
        topics,
      };
    })
    .filter((c) => c.topics.length > 0);
  return { ...raw, chapters };
});

export const EXAM_TRACKS = [
  { id: "usmle", label: "USMLE", full: "United States Medical Licensing Examination", color: "#2563eb", region: "USA & international", subjects: ["pathology", "pharmacology", "physiology", "biochemistry", "cardiology", "neurology", "behavioral-science"] },
  { id: "plab", label: "PLAB / MLA", full: "UK Professional and Linguistic Assessments Board", color: "#8b5cf6", region: "United Kingdom", subjects: ["emergency-medicine", "clinical-skills", "medical-ethics", "cardiology", "pediatrics", "obstetrics-gynecology"] },
  { id: "amc", label: "AMC", full: "Australian Medical Council Examination", color: "#06b6d4", region: "Australia", subjects: ["public-health", "general-practice", "emergency-medicine", "psychiatry", "pediatrics"] },
  { id: "neet-pg", label: "NEET PG", full: "National Eligibility cum Entrance Test (Postgraduate)", color: "#f43f5e", region: "India", subjects: ["anatomy", "physiology", "biochemistry", "pharmacology", "microbiology", "pathology", "surgery"] },
  { id: "mrcp", label: "MRCP", full: "Membership of the Royal Colleges of Physicians", color: "#f59e0b", region: "UK / GCC / Asia", subjects: ["cardiology", "nephrology", "gastroenterology", "endocrinology", "hematology", "neurology"] },
  { id: "mbbs", label: "MBBS / Med School", full: "Undergraduate medical curriculum", color: "#10b981", region: "Worldwide", subjects: ["anatomy", "histology", "embryology", "physiology", "biochemistry"] },
] as const;

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
