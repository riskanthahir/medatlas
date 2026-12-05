#!/usr/bin/env python3
"""Add explicitly mapped, attributed component references for compound topics.

A topic may combine multiple established concepts; each component remains
identified by its original source title. All content is preliminary.
"""
import concurrent.futures
import json
import re
from pathlib import Path
from build_medical_corpus import catalog_titles, candidates, medline, medquad, norm, wiki_exact, wiki_full

MAP = r'''
Anatomical terminology and body planes::Anatomical terms of location|Anatomical plane
Bone classification and ossification::Bone|Ossification
Fascial planes and compartments::Fascia|Fascial compartment
Types of synovial joints::Synovial joint
Vascular patterns and anastomoses::Anastomosis
Referred pain and visceral innervation::Referred pain|Visceral pain
Surface anatomy of the upper limb::Upper limb|Surface anatomy
Summary of upper limb nerve injuries::Brachial plexus injury
Foot arches and their support::Arches of the foot
Ankle and foot joints::Ankle|Foot
Deep veins and perforators of the lower limb::Deep veins of the lower limb|Perforator vein
Summary of lower limb nerve injuries::Peripheral neuropathy|Lower limb
Cardiac chambers and valves::Heart|Heart valve
Coronary arteries and cardiac veins::Coronary circulation
Diaphragm::Thoracic diaphragm
Mediastinum and great vessels::Mediastinum|Great vessels
Trachea and main bronchi::Trachea|Bronchus
Celiac trunk and branches::Celiac artery
Kidneys, ureters, and suprarenal glands::Kidney|Ureter|Adrenal gland
Anatomical basis of abdominal hernias::Abdominal hernia
Blood supply of the brain::Cerebral circulation
Cranial nerve nuclei in the brainstem::Cranial nerve nuclei
Orbit and eye::Orbit (anatomy)|Human eye
Venous sinuses of the dura mater::Dural venous sinuses
Ascending sensory tracts::Dorsal column–medial lemniscus pathway|Spinothalamic tract
Descending motor tracts::Pyramidal tracts
Cerebral ventricles and CSF circulation::Ventricular system|Cerebrospinal fluid
Internal capsule and corona radiata::Internal capsule|Corona radiata (neuroanatomy)
Thalamus and hypothalamus::Thalamus|Hypothalamus
Summary of cranial nerve lesions::Cranial nerves
Calvaria and cranial sutures::Calvaria (skull)|Cranial sutures
Ethmoid bone and cribriform plate::Ethmoid bone|Cribriform plate
Occipital bone and foramen magnum::Occipital bone|Foramen magnum
Ion channels and gating::Ion channel|Gating (electrophysiology)
Cell signaling and second messengers::Cell signaling|Second messenger system
Cardiac output and its regulation::Cardiac output
Arterial blood pressure regulation::Blood pressure regulation
Microcirculation and capillary exchange::Microcirculation|Capillary
Mechanics of breathing::Mechanics of breathing
Ventilation-perfusion matching::Ventilation/perfusion ratio
Oxygen and carbon dioxide transport::Oxygen transport|Carbon dioxide transport
Regulation of respiration::Respiratory center
Surfactant and alveolar stability::Pulmonary surfactant
Glomerular filtration and GFR::Glomerular filtration rate
Renal plasma flow and clearance::Renal plasma flow|Renal clearance
Tubular reabsorption and secretion::Tubular reabsorption|Renal tubular secretion
Regulation of sodium and water::Fluid balance|Sodium in biology
Potassium handling::Potassium in biology|Kidney physiology
Renal regulation of acid-base::Renal acid excretion|Acid–base homeostasis
Pancreatic exocrine secretion::Exocrine pancreas
Intestinal absorption of nutrients::Absorption (digestion)
Insulin and glucagon::Insulin|Glucagon
Calcium homeostasis and PTH::Calcium metabolism|Parathyroid hormone
Reproductive endocrinology::Reproductive endocrinology and infertility
Somatosensory pathways::Somatosensory system
Sleep and circadian rhythms::Sleep|Circadian rhythm
Tyrosinemia and alkaptonuria pathway::Tyrosinemia|Alkaptonuria
Lactose intolerance and lactase deficiency::Lactose intolerance|Lactase
Pyruvate kinase deficiency and hemolytic anemia::Pyruvate kinase deficiency|Hemolytic anemia
Amino acid structure and classification::Amino acid
Peptide bonds and protein primary structure::Peptide bond|Protein primary structure
Collagen structure, synthesis, and degradation::Collagen
Coenzymes, cofactors, and prosthetic groups::Cofactor (biochemistry)|Coenzyme
Protein denaturation and renaturation::Denaturation (biochemistry)
pH and temperature effects on enzyme activity::Enzyme
Glycolysis regulation: key enzymes and checkpoints::Glycolysis
Glycogenolysis and glycogen storage diseases::Glycogenolysis|Glycogen storage disease
Hexokinase vs glucokinase: kinetics and tissue distribution::Hexokinase|Glucokinase
Cori cycle and glucose-alanine cycle::Cori cycle|Glucose-alanine cycle
Regulation of blood glucose::Blood sugar regulation
Sorbitol pathway and diabetic complications::Polyol pathway|Complications of diabetes
Essential fructosuria vs hereditary fructose intolerance::Fructosuria|Hereditary fructose intolerance
Beta-oxidation of fatty acids::Beta oxidation
Bile acid synthesis from cholesterol::Bile acid|Cholesterol metabolism
Ketone body synthesis and utilization::Ketone bodies|Ketogenesis
LDL, HDL, and reverse cholesterol transport::Low-density lipoprotein|High-density lipoprotein
Familial hypercholesterolemia and lipid disorders::Familial hypercholesterolemia|Dyslipidemia
Sphingolipids and glyco-lipids::Sphingolipid|Glycolipid
VLDL to LDL: metabolism pathway::Very-low-density lipoprotein|Low-density lipoprotein
Vitamin B2 (Riboflavin) and FAD/FMN::Riboflavin|Flavin adenine dinucleotide
Vitamin B3 (Niacin) and NAD+/NADH::Niacin|Nicotinamide adenine dinucleotide
Vitamin B5 (Pantothenic acid) and CoA::Pantothenic acid|Coenzyme A
Vitamin B6 (Pyridoxine) and transamination::Vitamin B6|Transamination
Vitamin B7 (Biotin) and carboxylation reactions::Biotin|Carboxylation
Vitamin B9 (Folate) and neural tube defects::Folate|Neural tube defect
Vitamin B12 (Cobalamin) and pernicious anemia::Vitamin B12|Pernicious anemia
Vitamin C (ascorbic acid) and scurvy::Vitamin C|Scurvy
Fat-soluble vitamins overview: absorption and toxicity::Vitamin|Hypervitaminosis
Splicing mechanisms: spliceosome and self-splicing introns::RNA splicing|Spliceosome
Purine synthesis: de novo and salvage pathways::Purine metabolism|Salvage pathway
Purine degradation and gout::Purine metabolism|Gout
PCR, gel electrophoresis, and blotting techniques::Polymerase chain reaction|Gel electrophoresis
Oxidative phosphorylation and ATP synthase::Oxidative phosphorylation|ATP synthase
NADH and FADH2: electron carrier roles::Nicotinamide adenine dinucleotide|Flavin adenine dinucleotide
P/O ratio and ATP yield from NADH vs FADH2::Oxidative phosphorylation
Uncoupling proteins and thermogenesis::Uncoupling protein|Thermogenesis
Metabolic integration: fasting state::Fasting|Metabolism
Metabolic integration: fed state::Metabolism
Metabolic changes in diabetes mellitus::Diabetes|Diabetes mellitus
Hyperammonemia and urea cycle disorders::Hyperammonemia|Urea cycle disorder
Glutamine synthesis and ammonia detoxification::Glutamine synthetase|Ammonia
Bilirubin metabolism and jaundice::Bilirubin|Jaundice
Heme degradation: bilirubin conjugation and excretion::Heme oxygenase|Bilirubin
Porphyrin synthesis and porphyrias::Porphyrin|Porphyria
One-carbon metabolism and SAM::One-carbon metabolism|S-adenosyl methionine
Biochemistry of cancer: Warburg effect::Warburg effect (oncology)
Drug distribution and protein binding::Volume of distribution|Plasma protein binding
Renal excretion and clearance::Renal clearance|Drug excretion
Half-life, steady state and loading dose::Biological half-life|Loading dose
First-order vs zero-order kinetics::Pharmacokinetics|Reaction rate
Therapeutic index and drug safety::Therapeutic index|Drug safety
Adverse drug reactions and drug interactions::Adverse drug reaction|Drug interaction
Sympathomimetics and adrenergic receptors::Sympathomimetic drug|Adrenergic receptor
Alpha and beta blockers::Alpha blocker|Beta blocker
ACE inhibitors and ARBs::ACE inhibitor|Angiotensin receptor blocker
Digoxin and cardiac glycosides::Digoxin|Cardiac glycoside
Nitrates and angina therapy::Nitroglycerin (medication)|Angina
Statins and lipid-lowering therapy::Statin|Lipid-lowering agent
Antiplatelet agents::Antiplatelet drug
Penicillins and cephalosporins::Penicillin|Cephalosporin
Macrolides and tetracyclines::Macrolide|Tetracycline antibiotics
Aminoglycosides and fluoroquinolones::Aminoglycoside|Quinolone antibiotic
Antitubercular drugs::Tuberculosis treatment
Antiviral drugs and antiretrovirals::Antiviral drug|Antiretroviral therapy
Benzodiazepines and sedative-hypnotics::Benzodiazepine|Sedative
Opioid analgesics and antagonists::Opioid|Opioid antagonist
Local and general anesthetics::Local anesthetic|General anaesthetic
Insulin preparations and oral hypoglycemics::Insulin (medication)|Antidiabetic medication
Thyroid and antithyroid drugs::Thyroid hormone|Antithyroid agent
Cell injury and adaptation::Cellular adaptation|Cell injury
Reversible and irreversible injury::Cell injury
Apoptosis vs necrosis::Apoptosis|Necrosis
Hemodynamic disorders, edema and shock::Hemodynamics|Edema|Shock (circulatory)
Carcinogenesis and tumor suppressor genes::Carcinogenesis|Tumor suppressor gene
Metastasis and tumor staging::Metastasis|Cancer staging
Amyloidosis and intracellular accumulations::Amyloidosis
Coagulation disorders and DIC::Coagulopathy|Disseminated intravascular coagulation
Atherosclerosis and ischemic heart disease::Atherosclerosis|Coronary artery disease
Pneumonia and lung inflammation::Pneumonia|Pneumonitis
Liver cirrhosis and portal hypertension::Cirrhosis|Portal hypertension
Breast pathology::Breast disease
Gram-negative cocci: Neisseria::Neisseria
Clostridia and anaerobic infections::Clostridium|Anaerobic infection
Spirochetes and syphilis::Spirochaetota|Syphilis
Retroviruses and HIV::Retrovirus|HIV
Enteroviruses and poliovirus::Enterovirus|Poliovirus
Viral vaccines::Viral vaccine
Candida and candidiasis::Candida (fungus)|Candidiasis
Aspergillus and aspergillosis::Aspergillus|Aspergillosis
Cryptococcus and endemic mycoses::Cryptococcus|Mycosis
Plasmodium and malaria::Plasmodium|Malaria
Intestinal protozoa::Intestinal parasite
Specimen collection and culture::Microbiological culture
Staining techniques: Gram, Ziehl-Neelsen::Gram stain|Ziehl–Neelsen stain
Serology and molecular diagnostics::Serology|Molecular diagnostics
Sterilization and disinfection::Sterilization (microbiology)|Disinfectant
Normal flora and host barriers::Human microbiome
Innate immunity and barrier defenses::Innate immune system
T and B lymphocyte development::T cell|B cell
Antibody structure and classes::Antibody
Cytokines and cell signaling::Cytokine|Cell signaling
Type I hypersensitivity and anaphylaxis::Type I hypersensitivity|Anaphylaxis
Type IV delayed-type hypersensitivity::Type IV hypersensitivity
Tumor immunology and checkpoint inhibitors::Cancer immunology|Immune checkpoint inhibitor
X-linked disorders::X-linked inheritance
Population genetics and Hardy-Weinberg::Hardy–Weinberg principle|Population genetics
Chromosomal abnormalities and aneuploidy::Chromosome abnormality|Aneuploidy
Turner and Klinefelter syndromes::Turner syndrome|Klinefelter syndrome
Connective tissue and extracellular matrix::Connective tissue|Extracellular matrix
Cartilage and bone::Cartilage|Bone
Nervous tissue and glial cells::Nervous tissue|Glia
Blood and hematopoiesis::Blood|Hematopoiesis
Cardiovascular histology::Blood vessel|Heart
Respiratory histology and alveoli::Pulmonary alveolus|Respiratory tract
Renal histology and nephron::Nephron|Kidney
Liver and pancreas histology::Liver|Pancreas
Reproductive histology::Reproductive system
Skin and appendages::Skin|Integumentary system
Trypanosoma and leishmaniasis::Trypanosoma|Leishmaniasis
Cryptosporidium and opportunistic protozoa::Cryptosporidiosis|Opportunistic infection
Filarial infections::Filariasis
Life cycles and diagnostic stages::Parasitology|Parasite
Antiparasitic therapy::Antiparasitic agent
Gametogenesis and fertilization::Gametogenesis|Fertilisation
Implantation and placentation::Implantation (embryology)|Placenta
Gastrulation and germ layers::Gastrulation|Germ layer
Neurulation and neural tube defects::Neurulation|Neural tube defect
Somites and mesoderm derivatives::Somite|Mesoderm
Fetal circulation and changes at birth::Fetal circulation
Teratology and critical periods::Teratology|Prenatal development
Development of the gut and derivatives::Development of the digestive system
Branchial arches and head/neck development::Pharyngeal arch
Urogenital development::Development of the urinary and reproductive organs
Congenital anomalies by system::Birth defect
Learning and conditioning theories::Classical conditioning|Operant conditioning
Stages of grief and adjustment::Kübler-Ross model|Grief
Cognitive biases in clinical reasoning::Cognitive bias|Clinical reasoning
Confidentiality and its exceptions::Medical confidentiality
Medical errors and disclosure::Medical error|Disclosure of medical errors
End-of-life care and advance directives::End-of-life care|Advance healthcare directive
Research ethics and human subjects::Research ethics|Human subject research
Measures of disease frequency::Incidence (epidemiology)|Prevalence
Incidence vs prevalence::Incidence (epidemiology)|Prevalence
Study designs: cohort, case-control, RCT::Cohort study|Case–control study|Randomized controlled trial
Bias and confounding::Bias (epidemiology)|Confounding
Relative risk and odds ratio::Relative risk|Odds ratio
Attributable risk and NNT::Attributable risk|Number needed to treat
Screening programs and lead-time bias::Screening (medicine)|Lead time bias
Outbreak investigation::Outbreak investigation
Sensitivity, specificity, PPV and NPV::Sensitivity and specificity|Positive and negative predictive values
Likelihood ratios and Bayes theorem::Likelihood ratios in diagnostic testing|Bayes' theorem
Confidence intervals and p-values::Confidence interval|P-value
Survival analysis and Kaplan-Meier::Survival analysis|Kaplan–Meier estimator
Stable angina pectoris::Angina
Cardiac biomarkers::Cardiac markers
Bradyarrhythmias and heart block::Bradycardia|Heart block
Lipid management and statins::Statin|Dyslipidemia
Primary prevention of cardiovascular disease::Cardiovascular disease|Primary prevention
Cardiac risk scores::Cardiovascular risk score
Stroke localization syndromes::Stroke syndrome
Secondary stroke prevention::Stroke prevention
Epilepsy and seizure classification::Epileptic seizure|Epilepsy
CT and MRI in neurology::Neuroimaging|Magnetic resonance imaging
Lumbar puncture and CSF interpretation::Lumbar puncture|Cerebrospinal fluid
EEG basics::Electroencephalography
Acute asthma exacerbation::Asthma attack
Arterial blood gas interpretation::Arterial blood gas
Spirometry and pulmonary function tests::Spirometry|Pulmonary function testing
Chest imaging interpretation::Chest radiograph
Oxygen therapy and mechanical ventilation::Oxygen therapy|Mechanical ventilation
Gallstone disease and cholecystitis::Gallstone|Cholecystitis
Liver function tests interpretation::Liver function tests
Hypercalcemia and hyperparathyroidism::Hypercalcaemia|Hyperparathyroidism
Proteinuria evaluation::Proteinuria
Hypomagnesemia and calcium disorders::Hypomagnesemia|Calcium metabolism
Dialysis indications and modalities::Dialysis
Urinalysis interpretation::Urinalysis
Renal imaging::Renal ultrasonography
Vitamin B12 deficiency and pernicious anemia::Vitamin B12 deficiency|Pernicious anemia
Approach to bleeding disorders::Bleeding disorder
Bacteremia and endocarditis::Bacteremia|Infective endocarditis
Skin and soft tissue infections::Skin infection
Preconception and antenatal care::Pre-conception counseling|Prenatal care
Normal labour and delivery::Childbirth
Preeclampsia and eclampsia::Pre-eclampsia|Eclampsia
Placenta previa and abruption::Placenta praevia|Placental abruption
Intrapartum fetal monitoring::Fetal monitoring
Prematurity and its complications::Preterm birth
Congenital anomalies screening::Prenatal diagnosis
Growth and developmental milestones::Developmental milestone
Dehydration and rehydration::Dehydration|Oral rehydration therapy
Pediatric diarrhea::Diarrhea in children
PTSD and trauma-related disorders::Post-traumatic stress disorder
Acute psychosis management::Psychosis
Alcohol use disorder and withdrawal::Alcohol use disorder|Alcohol withdrawal syndrome
Substance intoxication and withdrawal::Drug intoxication|Withdrawal
Psychiatric emergencies and capacity::Psychiatric emergency|Mental capacity
ABCDE approach::ABCDE approach
Seizure in the emergency department::Seizure
Acute poisoning and toxicology::Poisoning|Toxicology
Sepsis in the emergency department::Sepsis
Stroke code and thrombolysis::Stroke|Thrombolysis
Electrolyte emergencies::Electrolyte imbalance
Heat illness and hypothermia::Heat illness|Hypothermia
Urticaria and angioedema::Hives|Angioedema
Eczema and lichenification::Eczema|Lichenification
Cellulitis and erysipelas::Cellulitis|Erysipelas
Preoperative assessment::Preoperative assessment
ASA classification and risk scoring::ASA physical status classification system
Fluid and electrolyte management in surgery::Intravenous therapy|Electrolyte imbalance
Postoperative complications::Postoperative complications
Surgical wound infections::Surgical site infection
Perioperative anticoagulation::Anticoagulant|Perioperative management
Enhanced recovery after surgery::Enhanced recovery after surgery
Thyroid and parathyroid surgery::Thyroidectomy|Parathyroidectomy
Trauma laparotomy::Laparotomy
Upper GI bleeding surgery::Upper gastrointestinal bleeding
Chemotherapy principles and toxicity::Chemotherapy
Febrile neutropenia and oncologic emergencies::Febrile neutropenia|Oncologic emergency
Gout and pseudogout::Gout|Calcium pyrophosphate crystal deposition disease
Polymyositis and dermatomyositis::Polymyositis|Dermatomyositis
Autoantibodies and their interpretation::Autoantibody
Approach to the red eye::Red eye (medicine)
Sudden painless visual loss::Vision loss
Cranial nerve palsies and diplopia::Diplopia|Cranial nerve palsy
Vertigo and vestibular disorders::Vertigo|Vestibular system
Hoarseness and laryngeal lesions::Hoarse voice|Larynx
Head and neck masses::Head and neck cancer
Hematuria evaluation::Hematuria
Urethral injury::Urethral injury
Fracture healing and classification::Bone healing|Bone fracture
Osteoarthritis of knee and hip::Osteoarthritis
Osteoporosis and fragility fractures::Osteoporosis|Fragility fracture
Preoperative airway assessment::Airway assessment
Local anesthetics and regional blocks::Local anesthetic|Regional anaesthesia
Spinal and epidural anesthesia::Spinal anaesthesia|Epidural administration
Acute pain management::Pain management
Sedation and monitoring::Sedation|Patient monitoring
ARDS and lung-protective ventilation::Acute respiratory distress syndrome|Mechanical ventilation
Vasopressors and inotropes::Vasopressor|Inotrope
Shock states in the ICU::Shock (circulatory)
Sepsis bundles::Sepsis
Sedation, delirium and ICU weakness::Sedation|Delirium|Intensive care unit
Nutritional support in critical illness::Enteral nutrition|Parenteral nutrition
Blood gas and lactate interpretation::Arterial blood gas|Lactic acid
Brain death and organ donation::Brain death|Organ donation
X-ray and chest radiograph interpretation::Chest radiograph|X-ray
CT: principles and indications::Computed tomography
MRI: principles and safety::Magnetic resonance imaging
Contrast media and reactions::Contrast agent
Chest imaging patterns::Chest radiograph
Abdominal imaging in the acute abdomen::Abdominal ultrasonography|Abdominal CT scan
Neuroimaging in stroke::Neuroimaging|Stroke
Musculoskeletal fracture imaging::Bone fracture|Radiography
Health systems and universal health coverage::Health system|Universal health care
Screening programs and Wilson criteria::Screening (medicine)|Wilson's disease
Vaccination programs and herd immunity::Vaccination|Herd immunity
Disease surveillance and outbreak response::Disease surveillance|Outbreak investigation
Health promotion and behavior change::Health promotion|Health behavior
Maternal and child health indicators::Maternal health|Child health
Noncommunicable disease prevention::Non-communicable disease
Occupational and environmental health::Occupational safety and health|Environmental health
Disaster and humanitarian medicine::Disaster medicine|Humanitarian aid
One Health and antimicrobial resistance::One Health|Antimicrobial resistance
Frailty and sarcopenia::Frailty syndrome|Sarcopenia
Falls and gait disorders::Falls in older adults|Gait abnormality
Dementia and cognitive assessment::Dementia|Cognitive test
Pressure injuries::Pressure ulcer
Polypharmacy and deprescribing::Polypharmacy|Deprescribing
Perioperative care of the older patient::Geriatrics|Perioperative management
Elder abuse and safeguarding::Elder abuse
History taking: structured approach::Medical history
Musculoskeletal examination::Musculoskeletal examination
Vital signs and general survey::Vital signs|Physical examination
Clinical documentation and handover::Medical record|Clinical handover
Venepuncture and cannulation::Venipuncture|Intravenous therapy
Nasogastric tube insertion::Nasogastric intubation
Suturing and wound care::Surgical suture|Wound care
OSCE station strategy::Objective structured clinical examination
Breaking bad news OSCE::Breaking bad news
Consent and communication stations::Informed consent|Medical communication
Autonomy, beneficence, non-maleficence and justice::Medical ethics
Capacity assessment::Mental capacity
Confidentiality and data protection::Medical confidentiality|Health information privacy
Truth-telling and disclosure::Disclosure of medical errors|Medical ethics
Resource allocation and equity::Health equity|Rationing of health care
End-of-life decision making::End-of-life care
Advance directives and proxy decisions::Advance healthcare directive
Medical negligence and duty of care::Medical malpractice|Duty of care
Research ethics and informed consent::Research ethics|Informed consent
Mandatory reporting and safeguarding::Mandatory reporting|Safeguarding
Reproductive ethics::Reproductive ethics
'''

def main():
    data_path = Path(__file__).resolve().parents[1] / 'src/data/open-medical-corpus.json'
    corpus = json.loads(data_path.read_text())
    records = corpus['records']
    mapping = {}
    for line in MAP.strip().splitlines():
        if '::' in line:
            topic, names = line.split('::', 1)
            mapping[topic] = [n.strip() for n in names.split('|') if n.strip()]
    # Incorrectly matched, completely unrelated articles are intentionally excluded.
    mapping['Screening programs and Wilson criteria'] = ['Screening (medicine)']
    mapping.update({
        'Mechanics of breathing': ['Pulmonary ventilation'],
        'Intestinal absorption of nutrients': ['Digestion'],
        'Viral vaccines': ['Vaccine'],
        'Plasmodium species and malaria': ['Plasmodium', 'Malaria'],
        'Outbreak investigation': ['Outbreak', 'Epidemic'],
        'Cardiac risk scores': ['Framingham Risk Score'],
        'Stroke localization syndromes': ['Stroke'],
        'Secondary stroke prevention': ['Stroke'],
        'Intrapartum fetal monitoring': ['Cardiotocography'],
        'Pediatric diarrhea': ['Diarrhea', 'Oral rehydration therapy'],
        'ABCDE approach': ['Advanced trauma life support'],
        'Preoperative assessment': ['Preoperative care'],
        'Postoperative complications': ['Surgery'],
        'Enhanced recovery after surgery': ['Surgery'],
        'Urethral injury': ['Urethra', 'Urethral stricture'],
        'Preoperative airway assessment': ['Airway management'],
        'Musculoskeletal examination': ['Human musculoskeletal system', 'Physical examination'],
        'Breaking bad news OSCE': ['Medical ethics', 'Informed consent'],
        'Reproductive ethics': ['Reproductive rights', 'Medical ethics'],
    })
    missing = [x for x in catalog_titles() if x not in records and x in mapping]
    print('Mapped uncovered titles:', len(missing), flush=True)
    all_names = list(dict.fromkeys(name for title in missing for name in mapping[title]))
    cached = {}
    for rec in records.values():
        for src in rec['sources']:
            if src['kind'] == 'wikipedia': cached[norm(src['title'])] = src
    ml, mq = medline(), medquad()
    direct = wiki_exact(all_names)
    needed = [v for v in dict.fromkeys(direct.values()) if norm(v) not in cached]
    print('Unique additional articles:', len(needed), flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for i, (name, rec) in enumerate(zip(needed, pool.map(wiki_full, needed)), 1):
            if rec: cached[norm(name)] = rec
            if i % 100 == 0: print('Fetched', i, '/', len(needed), flush=True)
    for title in missing:
        sources = []
        for name in mapping[title]:
            key = norm(name)
            if key in ml: sources.append(ml[key][0])
            if key in mq: sources.append(max(mq[key], key=lambda r: len(r['sections'])))
            if key in direct:
                w = cached.get(norm(direct[key]))
                if w: sources.append(w)
        unique = []
        urls = set()
        for item in sources:
            if item['url'] not in urls:
                unique.append(item); urls.add(item['url'])
        if unique: records[title] = {'sources': unique[:4], 'matchType':'component'}
    data_path.write_text(json.dumps(corpus, ensure_ascii=False, separators=(',', ':')))
    print('Final coverage:', len(records), '/', len(catalog_titles()), 'bytes', data_path.stat().st_size, flush=True)
    print('Still unmatched:', ' | '.join(t for t in catalog_titles() if t not in records), flush=True)

if __name__ == '__main__': main()
