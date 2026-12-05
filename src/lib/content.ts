import type {
  Flowchart,
  MediaItem,
  NoteBlock,
  NoteSection,
  NoteTable,
  NoteTone,
  ReferenceLink,
  ShortNoteBlock,
} from "@/db/schema";
import { EXTRA_CONCEPTS } from "@/lib/concepts-extra";
import { findDossier } from "@/lib/dossiers";
import { makeSourceNotes } from "@/lib/source-notes";
import { sickleCases, sickleQuestions } from "@/lib/sickle-cell-practice";
import { getClinicalDraft } from "@/lib/clinical-drafts";
import { cleanTextDeep } from "@/lib/text-clean";
import { completeStudyNotes } from "@/lib/note-completion";
import { completePractice } from "@/lib/practice-completion";

export type QuestionSeed = {
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  whyWrong: string[];
  exam: string;
  difficulty: string;
  blooms: string;
};

export type CaseSeed = {
  title: string;
  vignette: string;
  findings: string[];
  question: string;
  answer: string;
  reasoning: string;
  learningPoints: string[];
};

export type GeneratedContent = {
  summary: string;
  shortNotes: ShortNoteBlock[];
  detailedNotes: NoteSection[];
  tables: NoteTable[];
  flowcharts: Flowchart[];
  keyPoints: string[];
  references: ReferenceLink[];
  media: MediaItem[];
  questions: QuestionSeed[];
  cases: CaseSeed[];
};

type Concept = {
  match: string[];
  summary: string;
  pearls: string[];
  sections: NoteSection[];
  tables: NoteTable[];
  flowcharts: Flowchart[];
  keyPoints: string[];
  questions: QuestionSeed[];
  cases: CaseSeed[];
};

const q = (
  stem: string,
  options: string[],
  correctIndex: number,
  explanation: string,
  whyWrong: string[],
  exam = "USMLE Step 2 / AMC / NEET PG",
  difficulty = "Intermediate",
  blooms = "Clinical reasoning",
): QuestionSeed => ({ stem, options, correctIndex, explanation, whyWrong, exam, difficulty, blooms });

const c = (
  title: string,
  vignette: string,
  findings: string[],
  question: string,
  answer: string,
  reasoning: string,
  learningPoints: string[],
): CaseSeed => ({ title, vignette, findings, question, answer, reasoning, learningPoints });

/** Verified, high-yield core concepts authored for exam preparation. */
const CONCEPTS: Concept[] = [
  {
    match: ["myocardial infarction", "acute coronary syndrome", "stemi", "angina", "acute coronary"],
    summary: "Acute coronary syndrome results from plaque rupture, thrombosis and myocardial ischaemia; rapid ECG classification into STEMI, NSTEMI or unstable angina determines reperfusion strategy.",
    pearls: [
      "Plaque rupture with acute platelet-rich thrombosis converts stable angina to acute coronary syndrome.",
      "STEMI = ST elevation in ≥2 contiguous leads or new left bundle branch block; time is muscle.",
      "Troponin I/T rises 3–4 h after injury, peaks at ~24 h and remains elevated up to 10–14 days.",
      "ST elevation in II, III, aVF = inferior MI (usually RCA); reciprocal depression in I and aVL.",
      "Primary PCI within 90 minutes of first medical contact is preferred for STEMI.",
      "Fibrinolysis is used when PCI cannot be delivered within 120 minutes and there are no contraindications.",
      "Give aspirin 300 mg chewed, a P2Y12 inhibitor, anticoagulation and consider oxygen only if hypoxic.",
      "Avoid nitrates in right ventricular infarction or after PDE-5 inhibitor use (hypotension).",
    ],
    sections: [
      { heading: "Pathophysiology", paragraphs: ["Atherosclerotic plaque rupture exposes subendothelial collagen and tissue factor, triggering platelet adhesion, activation and the coagulation cascade. The resulting thrombus partially or completely occludes the coronary lumen.", "Complete occlusion with transmural ischaemia produces ST elevation; partial or transient occlusion produces NSTEMI or unstable angina. Myocardial necrosis begins after ~20–30 minutes of severe ischaemia and progresses from subendocardium to epicardium."], bullets: ["Stable angina: demand ischaemia, relieved by rest, no biomarker rise", "NSTEMI: troponin positive without persistent ST elevation", "STEMI: complete occlusion with ST elevation"], callout: { label: "High yield", text: "The ECG — not the troponin — decides whether a patient needs immediate reperfusion.", tone: "exam" } },
      { heading: "Clinical presentation", paragraphs: ["Typical pain is retrosternal pressure lasting >20 minutes, radiating to the left arm, neck or jaw, with diaphoresis, nausea and breathlessness.", "Atypical presentations are common in older adults, women and people with diabetes: epigastric discomfort, syncope, isolated dyspnoea or silent infarction."], bullets: ["Sympathetic activation: pallor, sweating, tachycardia", "New S4, mitral regurgitation murmur or hypotension suggest complications"] },
      { heading: "Diagnosis and territory localisation", paragraphs: ["Obtain a 12-lead ECG within 10 minutes of arrival and repeat if symptoms persist. High-sensitivity troponin is measured at 0 and 1–3 hours using an validated algorithm.", "Echocardiography identifies regional wall-motion abnormalities and mechanical complications."], bullets: ["V1–V4: anteroseptal (LAD)", "II, III, aVF: inferior (RCA ~80%, LCx ~20%)", "I, aVL, V5–V6: lateral (LCx)", "V1–V3 with ST depression: posterior MI (get V7–V9)"] },
      { heading: "Management", paragraphs: ["STEMI: primary PCI is preferred; fibrinolysis if PCI is not achievable within 120 minutes. Dual antiplatelet therapy, anticoagulation, high-intensity statin and beta blocker (when no contraindication) follow.", "NSTEMI/unstable angina: risk-stratify with GRACE/TIMI score; invasive angiography within 24 hours for high-risk patients. Long-term secondary prevention includes ACE inhibitor, statin, cardiac rehabilitation and risk-factor control."], callout: { label: "Emergency", text: "Cardiogenic shock, ventricular fibrillation and mechanical complications require immediate team-based resuscitation.", tone: "warn" } },
      { heading: "Complications", paragraphs: ["Early: arrhythmias, cardiogenic shock, free-wall rupture, papillary muscle rupture, ventricular septal defect and pericarditis.", "Late: Dressler syndrome, ventricular aneurysm, chronic heart failure and thromboembolism."] },
    ],
    tables: [
      { title: "Acute coronary syndrome: comparing the three presentations", columns: ["Feature", "Unstable angina", "NSTEMI", "STEMI"], rows: [["ECG", "Normal / ST depression / T inversion", "No persistent ST elevation", "ST elevation in contiguous leads"], ["Troponin", "Negative", "Positive", "Positive"], ["Occlusion", "Partial / transient", "Partial or near-complete", "Complete, transmural"], ["Reperfusion", "Not indicated", "Early invasive strategy", "Immediate PCI or fibrinolysis"]], note: "NSTEMI and unstable angina are distinguished only by biomarkers." },
      { title: "STEMI territory and culprit artery", columns: ["Leads", "Territory", "Culprit"], rows: [["V1–V4", "Anteroseptal", "LAD"], ["II, III, aVF", "Inferior", "RCA (or LCx)"], ["I, aVL, V5–V6", "Lateral", "LCx / diagonal"], ["V1–V3 depression + tall R", "Posterior", "RCA / LCx"]] },
    ],
    flowcharts: [
      { title: "Suspected ACS: exam-ready decision pathway", steps: ["Chest pain >20 min", "12-lead ECG within 10 min", "ST elevation?", "Yes → STEMI: activate cath lab / fibrinolysis", "No → high-sensitivity troponin + risk score", "NSTEMI or unstable angina → antithrombotic therapy and early invasive strategy"], tone: "rose" },
      { title: "Secondary prevention after MI", steps: ["Dual antiplatelet therapy", "High-intensity statin", "Beta blocker + ACE inhibitor/ARB", "Cardiac rehabilitation", "BP, diabetes, smoking and weight targets"], tone: "teal" },
    ],
    keyPoints: ["ECG within 10 minutes", "Primary PCI <90 min of first medical contact", "Troponin distinguishes NSTEMI from unstable angina", "Avoid nitrates in RV infarction", "Dual antiplatelet + statin + beta blocker + ACE inhibitor"],
    questions: [
      q("A 58-year-old man has 45 minutes of crushing chest pain. ECG shows ST elevation in leads II, III and aVF with ST depression in I and aVL. Which artery is most likely occluded?", ["Left anterior descending artery", "Right coronary artery", "Left circumflex artery", "Left main coronary artery", "Posterior descending branch of LCx"], 1, "Inferior ST elevation (II, III, aVF) with reciprocal change in I/aVL localises to the right coronary artery in about 80% of people with right-dominant circulation.", ["LAD causes anterior V1–V4 changes.", "LCx inferior infarction is less common and usually lacks marked reciprocal depression.", "Left main causes widespread ST depression with aVR elevation.", "PDA is distal and usually produces smaller territory injury."], "USMLE Step 2 / PLAB / NEET PG", "Intermediate", "Localisation"),
      q("Which finding best distinguishes NSTEMI from unstable angina?", ["ST-segment depression", "Duration of chest pain", "Elevated cardiac troponin", "Response to nitroglycerin", "Presence of risk factors"], 2, "Both are non-ST-elevation ACS. Only NSTEMI has biochemical evidence of myocardial necrosis with a rise/fall of cardiac troponin.", ["ST depression may occur in either.", "Pain duration is not diagnostic.", "Nitroglycerin response does not reliably exclude infarction.", "Risk factors are shared."], "AMC / MRCP / USMLE", "Core", "Diagnosis"),
    ],
    cases: [
      c("Case: inferior STEMI with hypotension", "A 64-year-old man with hypertension and smoking presents 50 minutes after onset of severe chest pain with sweating and vomiting. BP 84/50 mmHg, HR 52/min, JVP elevated, lungs clear. ECG: ST elevation in II, III, aVF; ST depression in I, aVL.", ["Hypotension with clear lungs and raised JVP", "Bradycardia (RCA nodal branch ischaemia)", "ST elevation III > II suggests right ventricular involvement"], "What immediate step is most important before giving nitrates?", "Obtain right-sided leads (V4R) and give a cautious IV fluid bolus; avoid nitrates and start reperfusion.", "Inferior MI with hypotension, raised JVP and clear lungs suggests right ventricular infarction, a preload-dependent state. Nitrates and diuretics drop preload and can cause profound hypotension. Confirm with V4R ST elevation and proceed to primary PCI.", ["Right ventricular infarction: hypotension, raised JVP, clear lungs", "Give fluids, not nitrates", "Primary PCI remains definitive therapy", "Atropine or temporary pacing if symptomatic bradycardia"]),
    ],
  },
  {
    match: ["atrial fibrillation", "arrhythmia", "supraventricular tachycardia", "heart block"],
    summary: "Atrial fibrillation is chaotic atrial electrical activity with an irregularly irregular pulse; management centres on rate/rhythm control and stroke-risk-based anticoagulation.",
    pearls: ["Irregularly irregular rhythm with absent P waves on ECG.", "CHA₂DS₂-VASc score guides anticoagulation; ≥2 in men or ≥3 in women generally warrants anticoagulation.", "Direct oral anticoagulants are preferred over warfarin for non-valvular AF (except mechanical valves / mitral stenosis).", "Haemodynamically unstable AF → synchronised DC cardioversion.", "Rate control: beta blocker or rate-limiting calcium channel blocker; digoxin if hypotensive or in heart failure.", "Rhythm control with cardioversion requires ≥3 weeks anticoagulation or transoesophageal echo to exclude left atrial thrombus.", "Thyroid function, electrolytes and echocardiography are part of the initial work-up.", "Wolff–Parkinson–White with AF: avoid AV nodal blockers; use procainamide or cardioversion."],
    sections: [
      { heading: "Mechanism", paragraphs: ["Multiple re-entrant wavelets and ectopic foci (often in pulmonary vein ostia) produce atrial activity at 350–600/min. The AV node conducts irregularly, generating the classic irregularly irregular ventricular response.", "Atrial mechanical loss of contraction leads to stasis in the left atrial appendage and cardioembolic stroke risk."] },
      { heading: "Assessment", paragraphs: ["Confirm with 12-lead ECG. Assess haemodynamic stability, symptoms, duration of onset and reversible triggers (sepsis, thyrotoxicosis, hypoxia, alcohol, electrolyte disturbance, post-operative stress).", "Echocardiography evaluates left atrial size, LV function and valvular disease."], bullets: ["FBC, U&E, magnesium, TFTs", "CHA₂DS₂-VASc and HAS-BLED scores", "Consider ambulatory monitoring for paroxysmal AF"] },
      { heading: "Management", paragraphs: ["Unstable patients receive immediate synchronised cardioversion. Stable patients are managed with rate control plus anticoagulation according to stroke risk; rhythm control is considered for symptomatic, recent-onset or reversible-cause AF.", "Catheter ablation is an option for symptomatic paroxysmal AF refractory to drug therapy."], callout: { label: "Exam trap", text: "A normal CHA₂DS₂-VASc score does not mean 'no anticoagulation' in a patient undergoing cardioversion — peri-cardioversion anticoagulation is still required.", tone: "exam" } },
    ],
    tables: [
      { title: "CHA₂DS₂-VASc score", columns: ["Risk factor", "Points"], rows: [["Congestive heart failure", "1"], ["Hypertension", "1"], ["Age ≥75 years", "2"], ["Diabetes mellitus", "1"], ["Stroke / TIA / thromboembolism", "2"], ["Vascular disease", "1"], ["Age 65–74 years", "1"], ["Sex category: female", "1"]] },
      { title: "Rate vs rhythm control", columns: ["", "Rate control", "Rhythm control"], rows: [["Goal", "Control ventricular rate, accept AF", "Restore and maintain sinus rhythm"], ["First-line", "Beta blocker / diltiazem / verapamil", "Cardioversion, antiarrhythmics, ablation"], ["Preferred for", "Older, minimally symptomatic, permanent AF", "Recent onset, symptomatic, reversible cause"]] },
    ],
    flowcharts: [{ title: "New-onset atrial fibrillation pathway", steps: ["ECG confirms AF", "Haemodynamically unstable?", "Yes → synchronised DC cardioversion", "No → rate control + assess stroke risk", "CHA₂DS₂-VASc → anticoagulation", "Investigate reversible causes and echo", "Consider rhythm control / ablation"], tone: "blue" }],
    keyPoints: ["Irregularly irregular pulse", "Absent P waves", "Anticoagulate by stroke risk, not by rhythm", "DOAC first-line in non-valvular AF", "Unstable = synchronised cardioversion"],
    questions: [
      q("A 72-year-old woman with hypertension and type 2 diabetes has newly diagnosed asymptomatic AF. What is the most important long-term intervention to reduce her stroke risk?", ["Aspirin 75 mg daily", "Oral anticoagulation with a DOAC", "Amiodarone", "Digoxin", "Atenolol"], 1, "CHA₂DS₂-VASc = 4 (hypertension, diabetes, age 65–74, female), so oral anticoagulation is indicated. DOACs are preferred for non-valvular AF.", ["Aspirin is not adequate stroke prophylaxis in AF.", "Amiodarone maintains rhythm but does not reduce embolic risk.", "Digoxin and beta blockers control rate, not stroke risk."], "PLAB / USMLE / AMC", "Core", "Management"),
    ],
    cases: [
      c("Case: fast AF after surgery", "On post-op day 2 after a hip fracture repair, a 78-year-old man develops palpitations and light-headedness. HR 148 irregular, BP 96/60 mmHg, ECG shows no discernible P waves with a narrow QRS and varying R–R intervals.", ["Irregularly irregular tachycardia", "No P waves, narrow QRS", "Recent physiological stress"], "What are the first two management priorities?", "Assess stability and treat reversible triggers (hypoxia, pain, electrolytes, infection, sepsis) while starting rate control; calculate CHA₂DS₂-VASc for anticoagulation.", "Post-operative AF is often triggered by reversible stress. Rate control with a beta blocker or diltiazem and correction of triggers often restores stability; anticoagulation decisions follow stroke risk and bleeding risk.", ["Look for reversible causes", "Rate control in stable patients", "Anticoagulate according to CHA₂DS₂-VASc", "Unstable patients need synchronised cardioversion"]),
    ],
  },
  {
    match: ["diabetes", "diabetic ketoacidosis", "hypoglycemia", "hba1c", "insulin", "gluconeogenesis", "glycolysis"],
    summary: "Diabetes mellitus is chronic hyperglycaemia from impaired insulin secretion or action; acute emergencies (DKA, HHS, hypoglycaemia) and microvascular/macrovascular complications dominate exam questions.",
    pearls: ["Diagnosis: HbA1c ≥6.5%, fasting glucose ≥7.0 mmol/L (126 mg/dL), 2-h OGTT ≥11.1 mmol/L (200 mg/dL), or random glucose ≥11.1 mmol/L with symptoms.", "DKA: hyperglycaemia, ketonaemia and high anion gap metabolic acidosis with Kussmaul breathing.", "DKA treatment order: IV fluids → insulin → potassium replacement as needed → treat precipitant.", "Total body potassium is depleted in DKA even when serum potassium is normal or high.", "HHS has higher glucose and osmolality with minimal ketones.", "Hypoglycaemia <3.9 mmol/L (70 mg/dL): give 15–20 g fast carbohydrate and recheck in 15 minutes.", "HbA1c reflects ~8–12 weeks of glycaemia and is unreliable in anaemia or haemoglobin variants.", "SGLT2 inhibitors can cause euglycaemic DKA; GLP-1 agonists delay gastric emptying."],
    sections: [
      { heading: "Biochemical basis", paragraphs: ["Insulin promotes GLUT4-mediated glucose uptake in muscle and adipose tissue, glycogenesis and lipogenesis while suppressing gluconeogenesis, glycogenolysis, ketogenesis and lipolysis.", "Absolute deficiency (type 1) or insulin resistance with progressive beta-cell failure (type 2) produces hyperglycaemia. Unopposed glucagon drives free fatty acid oxidation and hepatic ketone production in DKA."], callout: { label: "Biochemistry link", text: "Gluconeogenesis uses pyruvate carboxylase, PEPCK, fructose-1,6-bisphosphatase and glucose-6-phosphatase to bypass irreversible glycolytic steps.", tone: "info" } },
      { heading: "Diagnosis and monitoring", paragraphs: ["Use standardised HbA1c, fasting plasma glucose or OGTT; repeat testing is required in asymptomatic people.", "Screen annually for retinopathy, nephropathy (urine albumin:creatinine ratio and eGFR), neuropathy and cardiovascular risk."] },
      { heading: "DKA management", paragraphs: ["Start isotonic saline (typically 1 L in the first hour in adults with shock), then a fixed-rate IV insulin infusion 0.1 units/kg/h once potassium is known and >3.3 mmol/L.", "Add potassium to fluids when K⁺ <5.2 mmol/L, monitor glucose, ketones, electrolytes and venous pH hourly; add 5–10% dextrose when glucose falls below ~14 mmol/L while continuing insulin to clear ketones. Treat the precipitating infection or non-adherence."], callout: { label: "Danger", text: "Never start insulin before excluding hypokalaemia — insulin drives potassium intracellularly and can precipitate fatal arrhythmia.", tone: "warn" } },
      { heading: "Chronic complications", paragraphs: ["Microvascular: retinopathy, nephropathy and neuropathy. Macrovascular: coronary artery disease, stroke and peripheral arterial disease. Advanced glycation end-products, polyol pathway flux and protein kinase C activation underpin tissue injury.", "Multifactorial risk reduction (BP, lipids, smoking, foot care and vaccination) reduces morbidity more than glycaemic control alone."] },
    ],
    tables: [
      { title: "DKA vs HHS", columns: ["Feature", "DKA", "Hyperosmolar hyperglycaemic state"], rows: [["Typical glucose", "11–33 mmol/L", "Often >33 mmol/L"], ["Ketones", "Markedly raised", "Minimal / absent"], ["pH", "<7.3", ">7.3"], ["Onset", "Hours to a day", "Days to weeks"], ["Primary deficit", "Insulin deficiency", "Profound dehydration + relative insulin deficiency"]] },
      { title: "Key regulatory enzymes of carbohydrate metabolism", columns: ["Pathway", "Rate-limiting enzyme", "Regulated by"], rows: [["Glycolysis", "Phosphofructokinase-1", "ATP/citrate (−), AMP/F-2,6-BP (+)"], ["Gluconeogenesis", "Fructose-1,6-bisphosphatase", "F-2,6-BP (−), cortisol/glucagon (+)"], ["Glycogenolysis", "Glycogen phosphorylase", "Glucagon, adrenaline, Ca²⁺"], ["Glycogenesis", "Glycogen synthase", "Insulin, GSK-3 inhibition"]] },
    ],
    flowcharts: [
      { title: "DKA: order of operations", steps: ["Confirm: glucose, ketones, pH, electrolytes", "IV 0.9% saline resuscitation", "Check potassium", "Start fixed-rate IV insulin", "Add KCl as indicated, monitor hourly", "Add dextrose when glucose <14 mmol/L", "Treat precipitant → transition to subcutaneous insulin"], tone: "violet" },
      { title: "Insulin: metabolic signal cascade", steps: ["Insulin binds receptor tyrosine kinase", "IRS-1 / PI3K / Akt signalling", "GLUT4 translocation to membrane", "Glucose uptake + glycogenesis", "Suppressed gluconeogenesis and ketogenesis"], tone: "teal" },
    ],
    keyPoints: ["Diagnose with HbA1c, fasting glucose or OGTT", "Fluids before insulin in DKA", "Replace potassium carefully", "DKA = ketones + acidosis; HHS = extreme hyperosmolality", "Screen for microvascular complications annually"],
    questions: [
      q("A 19-year-old with type 1 diabetes has glucose 28 mmol/L, pH 7.18, bicarbonate 8 mmol/L, ketones 5.2 mmol/L and K⁺ 5.6 mmol/L. What is the correct first treatment?", ["IV insulin bolus", "IV 0.9% saline", "IV sodium bicarbonate", "Oral hypoglycaemic agent", "IV potassium"], 1, "Fluid resuscitation comes first in DKA. Insulin is started after potassium is known; potassium is not given when K⁺ is already >5.2 mmol/L.", ["Insulin before fluids and potassium risks cardiovascular collapse and hypokalaemia.", "Bicarbonate is reserved for severe acidosis (pH <6.9).", "Oral agents do not treat DKA.", "Potassium is withheld initially because serum K⁺ is elevated."], "USMLE / NEET PG / PLAB", "Intermediate", "Emergency management"),
      q("Which enzyme catalyses the committed, rate-limiting step of glycolysis?", ["Hexokinase", "Phosphofructokinase-1", "Pyruvate kinase", "Glucose-6-phosphatase", "Fructose-1,6-bisphosphatase"], 1, "PFK-1 converts fructose-6-phosphate to fructose-1,6-bisphosphate and is the main control point, activated by AMP and fructose-2,6-bisphosphate.", ["Hexokinase catalyses the first step but is not the committed regulatory step.", "Pyruvate kinase is a later regulated step.", "Glucose-6-phosphatase is gluconeogenic.", "Fructose-1,6-bisphosphatase is the opposing gluconeogenic enzyme."], "USMLE Step 1 / NEET PG", "Core", "Biochemistry"),
    ],
    cases: [
      c("Case: vomiting, abdominal pain and deep breathing", "A 22-year-old woman with type 1 diabetes ran out of insulin three days ago. She presents with vomiting, diffuse abdominal pain, polyuria and drowsiness. She is dehydrated, breathing deeply and has a fruity odour on the breath. Glucose 31 mmol/L, pH 7.15, HCO₃⁻ 7 mmol/L, K⁺ 5.4 mmol/L, blood ketones 5.8 mmol/L.", ["High anion gap metabolic acidosis", "Ketonaemia and hyperglycaemia", "Kussmaul respiration and acetone breath"], "Outline the first hour of management.", "ABC assessment, IV 0.9% saline bolus, check U&E and venous blood gas, start fixed-rate IV insulin once K⁺ is known (>3.3 mmol/L); withhold potassium initially and search for the precipitant.", "This is severe DKA. Fluid resuscitation restores circulating volume and reduces glucose; insulin suppresses ketogenesis. Potassium is high-normal despite total-body depletion, so it is added later when K⁺ falls below 5.2 mmol/L.", ["DKA triad: hyperglycaemia, ketosis, acidosis", "Insulin omission and infection are common precipitants", "Monitor glucose, ketones, K⁺ and pH hourly", "Cerebral oedema is a rare but serious paediatric complication"]),
    ],
  },
  {
    match: ["asthma", "copd", "bronchiectasis", "respiratory failure", "pulmonary function"],
    summary: "Asthma is reversible variable airflow limitation from chronic airway inflammation; COPD is progressive, largely irreversible obstruction usually caused by smoking.",
    pearls: ["Asthma: episodic wheeze, cough and dyspnoea with diurnal variability; reversible with bronchodilator.", "Acute severe asthma: cannot complete sentences, RR ≥25, HR ≥110, PEF 33–50% best.", "Life-threatening asthma: silent chest, exhaustion, cyanosis, PEF <33%, PaO₂ low or normal PaCO₂ (ominous).", "First-line acute treatment: oxygen, high-dose inhaled SABA (via spacer/nebuliser), early systemic corticosteroids; add ipratropium and consider IV magnesium.", "A rising PaCO₂ in acute asthma signals impending respiratory failure.", "COPD diagnosis requires post-bronchodilator FEV₁/FVC <0.7.", "In COPD, target SpO₂ 88–92% with controlled oxygen to avoid hypercapnia.", "Inhaler technique and adherence must be checked before escalating therapy."],
    sections: [
      { heading: "Pathophysiology", paragraphs: ["Type 2 airway inflammation (IL-4, IL-5, IL-13, eosinophils) drives mast-cell degranulation, bronchial smooth-muscle contraction, mucus plugging and oedema. Chronic exposure leads to airway remodelling.", "COPD combines small-airway disease (obstructive bronchiolitis) and parenchymal destruction (emphysema) with loss of elastic recoil and air trapping."] },
      { heading: "Assessment of an acute attack", paragraphs: ["Record PEF or FEV₁, oxygen saturation, ability to speak, respiratory rate, heart rate and response to initial treatment. Arterial blood gases are needed in severe or deteriorating attacks.", "A normal or raised PaCO₂ in a tachypnoeic asthmatic is a warning sign of fatigue and near-fatal asthma."], bullets: ["Chest X-ray to exclude pneumothorax, infection or foreign body", "Consider alternative diagnoses: anaphylaxis, foreign body, heart failure, vocal cord dysfunction"] },
      { heading: "Management", paragraphs: ["Acute: oxygen to target 94–98%, inhaled salbutamol (back-to-back nebulised or MDI with spacer), ipratropium for severe attacks, oral/IV hydrocortisone or prednisolone, and IV magnesium sulphate for poor response. Escalate to critical care for worsening hypoxia, exhaustion or rising CO₂.", "Chronic: ICS-containing therapy is preferred; as-needed ICS-formoterol is an option for mild asthma. Avoid SABA-only treatment. Add LABA, LTRA or biologics in a stepwise approach with a written asthma action plan."] },
    ],
    tables: [
      { title: "Asthma vs COPD", columns: ["Feature", "Asthma", "COPD"], rows: [["Onset", "Often childhood, variable", "Usually >40 years, progressive"], ["Reversibility", "Significant / variable", "Limited (<12% or <200 mL)"], ["Inflammation", "Eosinophilic, Type 2", "Neutrophilic, macrophage-driven"], ["FEV₁/FVC", "Usually normal between attacks", "<0.7 post-bronchodilator"], ["Key exposure", "Allergens, exercise, viruses", "Tobacco smoke, biomass"]] },
      { title: "Severity grading in acute asthma", columns: ["Grade", "Findings"], rows: [["Moderate", "PEF >50–75%, able to talk"], ["Acute severe", "PEF 33–50%, cannot complete sentences, RR ≥25, HR ≥110"], ["Life-threatening", "PEF <33%, silent chest, cyanosis, exhaustion, altered consciousness"], ["Near-fatal", "Raised PaCO₂ and/or requiring mechanical ventilation"]] },
    ],
    flowcharts: [{ title: "Acute asthma escalation", steps: ["Assess ABC + PEF + SpO₂", "O₂ + inhaled SABA + early steroids", "Reassess after 15–30 min", "Poor response → add ipratropium + IV MgSO₄", "Check ABG and CXR", "Worsening → ICU / ventilation"], tone: "teal" }],
    keyPoints: ["Reversible obstruction = asthma", "Silent chest is life-threatening", "Normal PaCO₂ in severe asthma is dangerous", "Steroids early in every severe attack", "Target 88–92% SpO₂ in COPD"],
    questions: [
      q("A 24-year-old with acute asthma is tachypnoeic and exhausted. ABG shows PaO₂ 8.1 kPa and PaCO₂ 5.6 kPa (normal). What does the PaCO₂ suggest?", ["Reassuring gas exchange", "Impending respiratory failure", "Metabolic alkalosis", "Laboratory error only", "Chronic CO₂ retention from COPD"], 1, "A patient with severe asthma should hyperventilate and have a low PaCO₂. A normal PaCO₂ means fatigue and inadequate ventilation — a life-threatening sign.", ["It is not reassuring in this context.", "pH and bicarbonate would be needed to diagnose metabolic alkalosis.", "The result is clinically consistent.", "Asthma does not cause chronic CO₂ retention between attacks."], "PLAB / MRCP / AMC", "Intermediate", "Emergency reasoning"),
    ],
    cases: [
      c("Case: silent chest", "A 19-year-old with poorly controlled asthma presents after two days of worsening breathlessness despite using a salbutamol inhaler every 2 hours. She can only say single words, HR 132/min, RR 32/min, SpO₂ 89% on air, and auscultation reveals a nearly silent chest with minimal wheeze.", ["Life-threatening asthma", "Unable to complete sentences", "Silent chest = critical airflow limitation"], "Which treatments should be started immediately?", "High-flow oxygen, back-to-back nebulised salbutamol plus ipratropium, systemic corticosteroids, IV magnesium sulphate; call for senior/ICU review and prepare for escalation.", "Absent wheeze indicates insufficient airflow rather than improvement. Combined bronchodilators, early steroids and magnesium are indicated; fatigue and rising PaCO₂ may require ventilatory support.", ["Silent chest is an emergency", "Check ABG for rising CO₂", "Never delay systemic steroids", "Arrange ICU escalation early"]),
    ],
  },
  {
    match: ["sepsis", "septic shock", "shock", "meningitis", "bacteremia"],
    summary: "Sepsis is life-threatening organ dysfunction caused by a dysregulated host response to infection; early recognition, cultures, antibiotics, fluid resuscitation and source control save lives.",
    pearls: ["Sepsis = suspected infection + increase in SOFA score ≥2 (qSOFA is a screening prompt, not a diagnostic criterion).", "Septic shock: vasopressors needed to keep MAP ≥65 mmHg and lactate >2 mmol/L despite adequate fluid resuscitation.", "Obtain blood cultures before antibiotics, but never delay antibiotics >1 hour for logistics.", "Initiate broad-spectrum antibiotics within 1 hour of recognition.", "Give 30 mL/kg crystalloid for hypoperfusion, then reassess with dynamic measures.", "Norepinephrine is the first-line vasopressor; add vasopressin or hydrocortisone if refractory.", "Measure serial lactate as a marker of tissue hypoperfusion and response.", "Source control (drainage, debridement, device removal) is a definitive therapy."],
    sections: [
      { heading: "Pathophysiology", paragraphs: ["Pathogen-associated molecular patterns activate Toll-like receptors and cytokine cascades, causing endothelial injury, capillary leak, vasoplegia, microthrombi and mitochondrial dysfunction.", "The result is maldistributed blood flow, tissue hypoxia and multi-organ dysfunction (kidney, lung, brain, liver, coagulation)."] },
      { heading: "Recognition", paragraphs: ["Screen for altered mental state, tachypnoea, hypotension, oliguria, mottled skin, lactate elevation and fever or hypothermia. Identify a likely source with focused history, examination, chest imaging, urinalysis and cultures.", "Use the hour-1 bundle: measure lactate, obtain cultures, give antibiotics, begin fluid resuscitation and start vasopressors if shock persists."] },
      { heading: "Management", paragraphs: ["Balanced crystalloids are generally preferred; avoid excessive chloride-rich saline. Reassess fluid responsiveness and avoid fluid overload, which worsens pulmonary oedema and outcomes.", "Antibiotics are de-escalated once culture and sensitivity results are available. Stress-dose hydrocortisone may be considered for vasopressor-refractory shock."], callout: { label: "Exam trap", text: "qSOFA ≥2 identifies higher risk but should not be used alone to rule out sepsis.", tone: "exam" } },
    ],
    tables: [
      { title: "The hour-1 sepsis bundle", columns: ["Action", "Target"], rows: [["Measure lactate", "Repeat if >2 mmol/L"], ["Blood cultures", "Before antimicrobials, without delaying them"], ["Broad-spectrum antibiotics", "Within 1 hour"], ["Crystalloid 30 mL/kg", "For hypotension or lactate ≥4 mmol/L"], ["Vasopressors", "MAP ≥65 mmHg if fluids fail"], ["Source control", "As soon as anatomically feasible"]] },
      { title: "Shock states at a glance", columns: ["Type", "Cardiac output", "Systemic vascular resistance", "Example"], rows: [["Distributive", "High", "Low", "Sepsis, anaphylaxis"], ["Hypovolaemic", "Low", "High", "Haemorrhage"], ["Cardiogenic", "Low", "High", "Acute MI"], ["Obstructive", "Low", "High", "Pulmonary embolism, tamponade"]] },
    ],
    flowcharts: [{ title: "Sepsis resuscitation pathway", steps: ["Recognise possible infection + organ dysfunction", "Hour-1 bundle: lactate, cultures, antibiotics, fluids", "Reassess perfusion and lactate", "Persistent MAP <65 → norepinephrine", "Identify and control source", "De-escalate antimicrobials"], tone: "rose" }],
    keyPoints: ["Antibiotics within 1 hour", "30 mL/kg crystalloid, then reassess", "Norepinephrine first-line", "Serial lactate", "Source control is essential"],
    questions: [
      q("A 67-year-old with fever, BP 78/48 mmHg, lactate 4.6 mmol/L and suspected urosepsis remains hypotensive after 30 mL/kg crystalloid. What is the next vasoactive therapy?", ["Dopamine", "Norepinephrine", "Dobutamine", "Phenylephrine as first choice", "High-dose furosemide"], 1, "Norepinephrine is the first-line vasopressor in septic shock, targeting MAP ≥65 mmHg.", ["Dopamine has more arrhythmias and is not first-line.", "Dobutamine is an inotrope for low cardiac output.", "Phenylephrine is reserved for specific situations.", "Diuretics are contraindicated in under-resuscitated shock."], "USMLE / AMC / MRCP", "Core", "Management"),
    ],
    cases: [
      c("Case: fever and confusion", "A 72-year-old nursing-home resident is brought in with fever 39.1°C, confusion, RR 28/min, BP 84/52 mmHg and mottled knees. Urine dipstick is positive for nitrites and leucocytes. Lactate 4.1 mmol/L.", ["qSOFA = 3 (RR ≥22, altered mentation, SBP ≤100)", "Lactate >2 mmol/L", "Likely urinary source"], "What five actions must occur in the first hour?", "Measure/ repeat lactate, take blood and urine cultures, administer broad-spectrum IV antibiotics within 1 hour, start 30 mL/kg balanced crystalloid, and start norepinephrine if MAP remains <65 mmHg.", "This is septic shock from a likely urinary tract source. The hour-1 bundle reduces mortality; source evaluation and early vasopressor support are critical.", ["Do not wait for culture results to give antibiotics", "Reassess fluid responsiveness", "Consider atypical presentation in older adults", "Escalate to critical care early"]),
    ],
  },
  {
    match: ["stroke", "cerebrovascular", "subarachnoid", "transient ischemic"],
    summary: "Acute ischaemic stroke is a focal neurological deficit from vascular occlusion; immediate imaging distinguishes ischaemia from haemorrhage before reperfusion therapy.",
    pearls: ["Non-contrast CT head first to exclude intracranial haemorrhage.", "IV thrombolysis (alteplase/tenecteplase) is considered within 4.5 hours of symptom onset in eligible patients.", "Mechanical thrombectomy for large-vessel occlusion up to 6 hours, and up to 24 hours with perfusion imaging selection.", "Blood pressure must be <185/110 mmHg before thrombolysis.", "FAST: Face, Arm, Speech, Time to call emergency services.", "MCA territory infarction: contralateral face/arm weakness, aphasia if dominant hemisphere, gaze deviation.", "Sudden severe 'thunderclap' headache suggests subarachnoid haemorrhage — CT then CTA/lumbar puncture.", "Antiplatelet after haemorrhage excluded; anticoagulation for cardioembolic AF after timing based on infarct size."],
    sections: [
      { heading: "Pathophysiology", paragraphs: ["Occlusion reduces cerebral blood flow below the ischaemic threshold; the irreversibly injured core is surrounded by a salvageable penumbra. Reperfusion aims to rescue the penumbra before infarction completes.", "Cytotoxic oedema, excitotoxicity and peri-infarct depolarisations evolve over hours."] },
      { heading: "Localisation", paragraphs: ["Anterior circulation: MCA syndromes produce contralateral weakness (face/arm > leg), sensory loss, aphasia or neglect. Posterior circulation strokes cause vertigo, ataxia, diplopia, dysphagia and crossed signs.", "Lacunar syndromes involve pure motor, pure sensory, sensorimotor or ataxic hemiparesis without cortical signs."] },
      { heading: "Acute management", paragraphs: ["ABCDE, capillary glucose, onset time, NIHSS, urgent non-contrast CT ± CT angiography. Eligible patients receive IV thrombolysis; large-vessel occlusion is referred for thrombectomy.", "Admit to a stroke unit, swallow-screen before oral intake, and begin secondary prevention: antiplatelet, statin, BP and diabetes management, plus carotid imaging and rhythm monitoring."], callout: { label: "Contraindication check", text: "Prior intracranial haemorrhage, active bleeding, recent major surgery and anticoagulation with elevated INR exclude thrombolysis.", tone: "warn" } },
    ],
    tables: [
      { title: "Stroke territory and deficit", columns: ["Vessel", "Typical deficit"], rows: [["MCA superior division", "Contralateral face/arm weakness, expressive aphasia"], ["MCA inferior division", "Receptive aphasia, visual field deficit, neglect"], ["ACA", "Contralateral leg > arm weakness, abulia"], ["PCA", "Homonymous hemianopia, alexia, memory change"], ["Basilar", "Quadriparesis, locked-in syndrome, coma"]] },
      { title: "Reperfusion windows", columns: ["Therapy", "Time window", "Key condition"], rows: [["IV thrombolysis", "<4.5 hours", "Haemorrhage excluded, BP controlled"], ["Mechanical thrombectomy", "<6 hours", "Confirmed large-vessel occlusion"], ["Extended thrombectomy", "6–24 hours", "Perfusion imaging showing salvageable penumbra"]] },
    ],
    flowcharts: [{ title: "Acute stroke code", steps: ["Onset time + FAST/NIHSS", "Glucose and ABC stabilisation", "Non-contrast CT head", "Haemorrhage?", "No → thrombolysis eligibility ± thrombectomy", "Yes → neurosurgery / BP and coagulopathy management", "Stroke unit + swallow screen + secondary prevention"], tone: "violet" }],
    keyPoints: ["CT before any antithrombotic", "Thrombolysis <4.5 h", "Thrombectomy for large-vessel occlusion", "BP <185/110 for lysis", "Swallow screen before oral intake"],
    questions: [
      q("A 61-year-old develops sudden right arm weakness and aphasia 2 hours ago. Non-contrast CT is normal, BP 168/92 mmHg, no bleeding history. What is the most appropriate next treatment?", ["Aspirin 300 mg only", "IV thrombolysis", "Immediate heparin infusion", "Craniotomy", "Observation until 24 hours"], 1, "Within 4.5 hours with haemorrhage excluded and BP <185/110 mmHg, IV thrombolysis is indicated; also assess for large-vessel occlusion for thrombectomy.", ["Aspirin alone is not adequate while thrombolysis is available.", "Heparin is not acute reperfusion therapy.", "There is no surgical lesion.", "Delaying loses the therapeutic window."], "USMLE / PLAB / NEET PG", "Intermediate", "Emergency management"),
    ],
    cases: [
      c("Case: sudden right-sided weakness", "A 68-year-old man with hypertension and untreated atrial fibrillation develops sudden right facial droop, right arm weakness and difficulty speaking while watching television. Symptoms began 90 minutes ago. CT head shows no haemorrhage; BP 172/96 mmHg.", ["Sudden focal cortical deficit", "Normal non-contrast CT", "Known cardioembolic risk factor"], "What is the immediate management and what imaging should follow?", "IV thrombolysis if eligible and CT angiography to exclude large-vessel occlusion for thrombectomy; later, investigate cardioembolism with rhythm monitoring and echo.", "Time-critical reperfusion is the priority because a penumbra may still be salvageable. CT angiography determines thrombectomy eligibility; long-term anticoagulation depends on confirmed AF and infarct size.", ["Time is brain: quantify onset time", "CTA for large-vessel occlusion", "Swallow screen before oral medication", "Delay anticoagulation according to infarct size"]),
    ],
  },
  {
    match: ["anemia", "iron deficiency", "sickle", "thalassemia", "hemolytic", "b12", "folate", "vitamin b12"],
    summary: "Anaemia is a reduced red-cell mass or haemoglobin concentration; classify by mean cell volume and reticulocyte response before ordering targeted tests.",
    pearls: ["Microcytic (MCV <80 fL): iron deficiency, thalassaemia, sideroblastic anaemia, anaemia of chronic disease (often normocytic).", "Iron deficiency: low ferritin, low transferrin saturation, high TIBC, low serum iron; investigate occult blood loss in adults.", "Macrocytic (MCV >100 fL): B12/folate deficiency, liver disease, alcohol, hypothyroidism, drugs, myelodysplasia.", "B12 deficiency: megaloblastic anaemia, hypersegmented neutrophils, raised MMA and homocysteine, neurological signs.", "Folate deficiency raises homocysteine but methylmalonic acid is normal; no neurological disease.", "Pernicious anaemia: autoimmune intrinsic factor deficiency with atrophic gastritis.", "Sickle cell disease: HbS with Glu→Val substitution at β-globin position 6; autosomal recessive.", "Reticulocytosis indicates appropriate marrow response (haemolysis or blood loss)."],
    sections: [
      { heading: "Approach", paragraphs: ["Start with FBC, MCV, reticulocyte count, blood film and ferritin. Distinguish impaired production (low reticulocytes) from increased destruction or loss (high reticulocytes).", "Iron studies, B12, folate, renal function, inflammatory markers and haemolysis screen (bilirubin, LDH, haptoglobin, direct antiglobulin test) follow the morphological clue."] },
      { heading: "Iron deficiency", paragraphs: ["Iron is absorbed in the duodenum as Fe²⁺ and transported by transferrin to marrow erythroblasts. Deficiency progresses from depleted stores (low ferritin) to iron-restricted erythropoiesis and finally microcytic hypochromic anaemia.", "In men and post-menopausal women, assume gastrointestinal blood loss until proven otherwise: endoscopy and coeliac screening are commonly required. Treat with oral ferrous sulfate and continue for ~3 months after haemoglobin normalises."] },
      { heading: "Sickle cell disease", paragraphs: ["HbS polymerises when deoxygenated, producing rigid sickle cells, vaso-occlusion, haemolysis and functional asplenia.", "Management includes hydroxycarbamide (increases HbF), vaccination and penicillin prophylaxis in children, folate, transfusion for complications and pain control during crises. Acute chest syndrome is a leading cause of death."] },
    ],
    tables: [
      { title: "Anaemia by MCV", columns: ["Category", "MCV", "Common causes"], rows: [["Microcytic", "<80 fL", "Iron deficiency, thalassaemia, sideroblastic, lead poisoning"], ["Normocytic", "80–100 fL", "Acute blood loss, chronic disease, renal failure, haemolysis (with reticulocytosis)"], ["Macrocytic", ">100 fL", "B12/folate deficiency, alcohol, liver disease, hypothyroidism, MDS"]] },
      { title: "Iron studies", columns: ["Test", "Iron deficiency", "Anaemia of chronic disease"], rows: [["Serum iron", "Low", "Low"], ["Ferritin", "Low", "Normal / high"], ["TIBC", "High", "Low / normal"], ["Transferrin saturation", "Low", "Low / normal"]] },
    ],
    flowcharts: [{ title: "Anaemia diagnostic algorithm", steps: ["Low haemoglobin", "Check MCV + reticulocyte count", "Microcytic → ferritin / Hb electrophoresis", "Macrocytic → B12, folate, LFTs, TFTs", "Normocytic → renal, inflammation, haemolysis screen", "Treat cause and monitor response"], tone: "rose" }],
    keyPoints: ["MCV is the first branch point", "Ferritin is the best iron store marker", "B12 (not folate) deficiency causes neurological signs", "Find the source of blood loss", "HbS: β6 glutamate → valine"],
    questions: [
      q("A 45-year-old man has Hb 8.9 g/dL, MCV 72 fL, ferritin 6 µg/L and TIBC elevated. What is the most important next step?", ["Start lifelong B12 injections", "Investigate for gastrointestinal blood loss", "Begin folate supplementation", "Diagnose thalassaemia trait", "Perform bone marrow biopsy"], 1, "Iron deficiency in an adult man is assumed to be from occult GI bleeding (including malignancy) until investigated; oral iron alone is insufficient.", ["B12 causes macrocytosis.", "Folate deficiency is macrocytic.", "Thalassaemia trait usually has normal/high ferritin and a disproportionately low MCV.", "Biopsy is rarely needed with classic iron studies."], "USMLE / MRCP / AMC", "Core", "Clinical reasoning"),
    ],
    cases: [
      c("Case: fatigue and pica", "A 34-year-old woman with heavy menstrual bleeding reports fatigue and craving ice. She is pale with koilonychia. Hb 8.2 g/dL, MCV 70 fL, ferritin 5 µg/L, platelets 480 ×10⁹/L.", ["Microcytic hypochromic anaemia", "Very low ferritin", "Menorrhagia and pica"], "How should she be managed?", "Oral iron replacement with counselling on absorption and side effects, continued for ~3 months after normalisation, plus evaluation and treatment of menorrhagia; IV iron if intolerant or malabsorbing.", "Menstrual loss is a common cause in premenopausal women. Ferritin confirms depleted stores; pica and koilonychia are classic clinical features. Treat the cause as well as the deficiency.", ["Ferritin is an acute-phase reactant", "Haemoglobin should rise ~1–2 g/dL in 3–4 weeks", "Take iron with vitamin C; avoid tea and calcium at the same time", "Investigate refractory cases for coeliac disease or H. pylori"]),
    ],
  },
  {
    match: ["tuberculosis", "pneumonia", "influenza", "covid", "hiv", "malaria", "hepatitis"],
    summary: "Common infectious diseases are best learned by organism, transmission, incubation, diagnostic test and treatment regimen — the four columns examiners test repeatedly.",
    pearls: ["Mycobacterium tuberculosis: aerobic, acid-fast bacillus; latent infection vs active disease.", "Standard drug-susceptible pulmonary TB: 2 months HRZE (isoniazid, rifampicin, pyrazinamide, ethambutol) then 4 months HR.", "Isoniazid: inhibit mycolic acid synthesis; give pyridoxine to prevent peripheral neuropathy.", "Rifampicin: inhibits DNA-dependent RNA polymerase; orange secretions and potent CYP450 induction.", "Community-acquired pneumonia: Streptococcus pneumoniae is the most common bacterial cause.", "CURB-65 guides severity and site of care in community-acquired pneumonia.", "HIV: screen with antigen/antibody test; CD4 count and viral load guide therapy and prophylaxis.", "Malaria: fever with travel history demands thick and thin blood films and rapid diagnostic testing."],
    sections: [
      { heading: "Pathogen and transmission", paragraphs: ["Infectious disease questions start with the organism's structural class, reservoir, route of transmission and incubation period. These features predict the clinical syndrome and the public health response.", "Tuberculosis spreads by airborne droplet nuclei; infection may remain latent with a positive IGRA/TST and normal chest imaging, or reactivate with apical cavitary disease."] },
      { heading: "Diagnosis", paragraphs: ["Combine microscopy/culture, antigen or nucleic-acid amplification, serology and imaging. Sputum for acid-fast bacilli, GeneXpert MTB/RIF and chest X-ray are central to TB assessment.", "Always collect appropriate cultures before antimicrobials when feasible, but never delay therapy in a deteriorating patient."] },
      { heading: "Treatment and prevention", paragraphs: ["Use pathogen-directed therapy with attention to resistance patterns, duration, adherence and adverse effects. TB requires directly observed or supported therapy and public-health notification plus contact tracing.", "Prevention includes vaccination (BCG where indicated), chemoprophylaxis for latent infection, infection control and harm reduction."], callout: { label: "Global health", text: "Drug-resistant TB (MDR/RR-TB) requires second-line regimens guided by drug-susceptibility testing and specialist care.", tone: "info" } },
    ],
    tables: [
      { title: "First-line anti-tuberculous drugs", columns: ["Drug", "Mechanism", "Key adverse effect"], rows: [["Isoniazid", "Mycolic acid synthesis inhibition", "Hepatitis, peripheral neuropathy (give B6)"], ["Rifampicin", "RNA polymerase inhibition", "Hepatitis, orange secretions, CYP induction"], ["Pyrazinamide", "Disrupts mycobacterial membrane energetics", "Hepatitis, hyperuricaemia"], ["Ethambutol", "Arabinogalactan synthesis inhibition", "Optic neuritis / colour vision loss"]] },
      { title: "CURB-65 severity score", columns: ["Criterion", "Point"], rows: [["Confusion", "1"], ["Urea >7 mmol/L", "1"], ["Respiratory rate ≥30", "1"], ["BP: SBP <90 or DBP ≤60", "1"], ["Age ≥65", "1"]] },
    ],
    flowcharts: [{ title: "Suspected pulmonary TB", steps: ["Chronic cough, weight loss, night sweats", "Chest X-ray + sputum samples", "NAAT (GeneXpert) + AFB smear and culture", "Drug susceptibility testing", "Start HRZE induction phase", "Notify public health + trace contacts", "Continue HR consolidation phase"], tone: "teal" }],
    keyPoints: ["Airborne precautions for active TB", "2 HRZE + 4 HR for drug-susceptible TB", "Pyridoxine with isoniazid", "CURB-65 for pneumonia severity", "Always ask about travel and exposure"],
    questions: [
      q("A patient starting standard TB therapy develops numbness in both feet. Which drug is responsible and what prevents it?", ["Rifampicin — monitor LFTs", "Isoniazid — give pyridoxine", "Ethambutol — check colour vision", "Pyrazinamide — check urate", "Streptomycin — audiometry"], 1, "Isoniazid causes pyridoxine (B6) depletion and peripheral neuropathy; vitamin B6 supplementation prevents it.", ["Rifampicin causes hepatitis and CYP induction.", "Ethambutol causes optic neuritis.", "Pyrazinamide causes hyperuricaemia.", "Neuropathy is not the classic streptomycin toxicity (ototoxicity/nephrotoxicity)."], "USMLE / NEET PG / AMC", "Core", "Pharmacology"),
    ],
    cases: [
      c("Case: three weeks of cough", "A 29-year-old recent immigrant presents with 4 weeks of productive cough, drenching night sweats and 6 kg weight loss. CXR shows upper-lobe cavitation. Sputum Xpert MTB/RIF detects M. tuberculosis without rifampicin resistance.", ["Upper-lobe cavitary disease", "Constitutional symptoms", "Molecular confirmation of TB"], "Outline treatment and public health duties.", "Start 2 months of HRZE then 4 months of HR, add pyridoxine, monitor LFTs and visual symptoms, notify public health, start airborne isolation while infectious and screen close contacts.", "Drug-susceptible pulmonary TB is treated with a 6-month regimen. Directly observed therapy and adherence support reduce resistance; notification and contact tracing protect the community.", ["Baseline and periodic LFTs", "Check for drug interactions with rifampicin", "Test for HIV and other coinfections", "Latent TB treatment differs from active disease"]),
    ],
  },
  {
    match: ["hypothyroidism", "hyperthyroidism", "thyroid", "cushing", "adrenal", "hypercalcemia", "osteoporosis"],
    summary: "Endocrine diagnosis follows the hormone axis: measure the downstream hormone with the pituitary signal, then localise the lesion and treat the cause.",
    pearls: ["Primary hypothyroidism: high TSH, low free T4; most commonly Hashimoto thyroiditis in iodine-sufficient regions.", "Primary hyperthyroidism: low TSH, high free T4/T3; Graves disease has TSH-receptor antibodies, ophthalmopathy and diffuse uptake.", "Levothyroxine is taken on an empty stomach; absorption is impaired by calcium, iron and proton pump inhibitors.", "Myxoedema coma: severe hypothyroidism with hypothermia, bradycardia, altered mental state — treat with IV T4 ± T3 and hydrocortisone.", "Thyroid storm: beta blocker (propranolol), antithyroid drug, iodine after thionamide, steroids and supportive care.", "Cushing syndrome: 24-h urinary free cortisol, late-night salivary cortisol or dexamethasone suppression testing.", "Primary hyperparathyroidism: high calcium, high PTH, low phosphate; tertiary hyperplasia after prolonged CKD.", "Secondary hyperparathyroidism in CKD: high PTH with low/normal calcium and high phosphate."],
    sections: [
      { heading: "Axis physiology", paragraphs: ["The hypothalamic–pituitary–target gland axis uses negative feedback: low circulating hormone raises the trophic pituitary signal, and high hormone suppresses it.", "Interpreting a paired hormone and trophic hormone distinguishes primary (gland) from secondary (pituitary) or tertiary (hypothalamic) disease."] },
      { heading: "Thyroid assessment", paragraphs: ["Order TSH first, then free T4; T3 is useful in suspected thyrotoxicosis with suppressed TSH and normal T4. Antibodies, uptake scan and ultrasound refine the aetiology.", "Symptoms reflect metabolic rate: cold intolerance, weight gain, constipation and bradycardia in hypothyroidism; heat intolerance, weight loss, tremor and atrial fibrillation in hyperthyroidism."] },
      { heading: "Treatment principles", paragraphs: ["Replace deficient hormones gradually, especially in older patients and ischaemic heart disease where rapid thyroid hormone can precipitate angina.", "For hyperfunction, control symptoms with beta blockade, block synthesis or release, and consider definitive radioiodine or surgery; monitor for hypothyroidism afterwards."] },
    ],
    tables: [
      { title: "Thyroid function interpretation", columns: ["TSH", "Free T4", "Interpretation"], rows: [["High", "Low", "Primary hypothyroidism"], ["Low", "High", "Primary hyperthyroidism"], ["Low", "Low", "Central hypothyroidism / non-thyroidal illness"], ["High", "High", "TSHoma or thyroid hormone resistance (rare)"]] },
      { title: "Calcium and PTH patterns", columns: ["Condition", "Calcium", "PTH", "Phosphate"], rows: [["Primary hyperparathyroidism", "High", "High", "Low"], ["Secondary (CKD/vitamin D deficiency)", "Low/normal", "High", "High in CKD"], ["Malignancy (PTHrP)", "High", "Low", "Low/normal"], ["Hypoparathyroidism", "Low", "Low", "High"]] },
    ],
    flowcharts: [{ title: "Approach to a thyroid result", steps: ["Measure TSH", "TSH high → free T4 → primary vs subclinical hypothyroidism", "TSH low → free T4/T3 → thyrotoxicosis", "Check TPO / TSH-receptor antibodies", "Uptake scan or ultrasound if indicated", "Treat and titrate to clinical + biochemical euthyroidism"], tone: "blue" }],
    keyPoints: ["TSH is the best first-line screen", "Pair hormone with trophic hormone", "High TSH + low T4 = primary hypothyroidism", "Propranolol first in thyroid storm", "Calcium, PTH and phosphate must be interpreted together"],
    questions: [
      q("A 44-year-old woman has fatigue, weight gain and constipation. TSH 38 mIU/L, free T4 6 pmol/L (low), anti-TPO antibodies positive. What is the diagnosis and treatment?", ["Secondary hypothyroidism — hydrocortisone", "Primary hypothyroidism due to Hashimoto thyroiditis — levothyroxine", "Graves disease — methimazole", "Subclinical hypothyroidism — observe", "Thyroid storm — propranolol"], 1, "High TSH with low free T4 indicates primary hypothyroidism; positive anti-TPO antibodies support Hashimoto thyroiditis. Levothyroxine is titrated against TSH.", ["Central disease has low/inappropriately normal TSH.", "Graves disease causes low TSH and high T4.", "Subclinical disease has normal free T4.", "Thyroid storm is extreme thyrotoxicosis."], "USMLE / PLAB / NEET PG", "Core", "Diagnosis"),
    ],
    cases: [
      c("Case: cold intolerance and bradycardia", "A 58-year-old woman presents with 6 months of fatigue, cold intolerance, constipation and dry skin. HR 52/min, delayed ankle reflex relaxation, mild goitre. TSH 44 mIU/L, free T4 5.8 pmol/L.", ["High TSH with low free T4", "Delayed relaxation of deep tendon reflexes", "Bradycardia"], "What treatment and monitoring plan is appropriate?", "Start low-dose levothyroxine on an empty stomach (lower starting dose given age), recheck TSH at 6–8 weeks and titrate gradually to normal TSH with symptom improvement.", "This is overt primary hypothyroidism. Older patients start low and go slow to avoid cardiac ischaemia; TSH takes weeks to equilibrate, so early repeat testing is misleading.", ["Separate levothyroxine from calcium, iron and PPIs by ≥4 hours", "Recheck TSH 6–8 weeks after dose change", "Consider adrenal insufficiency before starting thyroid hormone in suspected polyglandular disease", "Myxoedema coma is the extreme emergency presentation"]),
    ],
  },
  {
    match: ["glomerular", "nephrotic", "nephritic", "acute kidney injury", "chronic kidney disease", "hyponatremia", "hyperkalemia", "acidosis", "glomerular filtration"],
    summary: "Kidney disease is organised around GFR, urine findings and electrolyte/acid–base patterns; the urine sediment distinguishes nephritic from nephrotic disease.",
    pearls: ["Nephritic: haematuria with dysmorphic RBCs and red-cell casts, mild proteinuria, hypertension and azotaemia.", "Nephrotic: proteinuria >3.5 g/day, hypoalbuminaemia, oedema and hyperlipidaemia.", "AKI criteria (KDIGO): creatinine rise ≥26.5 µmol/L in 48 h, ≥1.5× baseline in 7 days, or urine output <0.5 mL/kg/h for 6 h.", "Prerenal AKI: BUN:creatinine ratio >20:1, FENa <1%, bland sediment; intrinsic: FENa >2% and casts.", "Hyperkalaemia with ECG changes: IV calcium gluconate first, then insulin + glucose and beta-agonist, then definitive removal.", "Hyponatremia: assess volume status and serum/urine osmolality; correct slowly to avoid osmotic demyelination.", "Metabolic acidosis: calculate anion gap; high-gap causes include DKA, lactate, toxins, renal failure.", "ACE inhibitors/ARBs reduce intraglomerular pressure and proteinuria but may cause an initial creatinine rise."],
    sections: [
      { heading: "Renal physiology", paragraphs: ["GFR is determined by glomerular capillary hydrostatic pressure, oncotic pressure and Bowman's capsule pressure. Autoregulation via the myogenic response and tubuloglomerular feedback keeps GFR stable across a range of pressures.", "The juxtaglomerular apparatus releases renin in response to low perfusion, generating angiotensin II, which preferentially constricts the efferent arteriole."] },
      { heading: "AKI framework", paragraphs: ["Classify as prerenal (hypoperfusion), intrinsic (tubular, glomerular, interstitial, vascular) or postrenal (obstruction). Review medications, volume status, urine output and obstruction with ultrasound when indicated.", "Management is supportive: restore perfusion, stop nephrotoxins, adjust drug doses, treat obstruction and correct electrolytes; dialyse for refractory hyperkalaemia, acidosis, pulmonary oedema or uraemic complications."] },
      { heading: "Glomerular disease", paragraphs: ["Nephritic syndromes are inflammatory and often complement-mediated; nephrotic syndromes reflect podocyte injury with loss of charge/size selectivity.", "Diagnosis relies on urine microscopy, protein quantification, serology (ANA, ANCA, anti-GBM, complement, ASOT) and often kidney biopsy."] },
    ],
    tables: [
      { title: "Nephritic vs nephrotic syndrome", columns: ["Feature", "Nephritic", "Nephrotic"], rows: [["Haematuria", "Prominent, dysmorphic RBCs", "Usually absent"], ["Proteinuria", "<3.5 g/day", ">3.5 g/day"], ["Casts", "Red-cell casts", "Fatty casts / oval fat bodies"], ["Blood pressure", "Often hypertensive", "Variable"], ["Classic examples", "Post-streptococcal GN, IgA nephropathy, ANCA vasculitis", "Minimal change, FSGS, membranous nephropathy"]] },
      { title: "AKI categories", columns: ["Category", "FENa", "Urine osmolality", "Sediment"], rows: [["Prerenal", "<1%", ">500 mOsm/kg", "Bland, hyaline casts"], ["Acute tubular necrosis", ">2%", "<350 mOsm/kg", "Muddy brown granular casts"], ["Postrenal", "Variable", "Variable", "Often bland; crystals or RBCs"]] },
    ],
    flowcharts: [
      { title: "Approach to a raised creatinine", steps: ["Confirm AKI vs CKD with prior results", "Assess volume status and urine output", "Urinalysis + microscopy + FENa", "Renal ultrasound to exclude obstruction", "Treat cause and stop nephrotoxins", "Monitor electrolytes and consider dialysis indications"], tone: "blue" },
      { title: "Hyperkalaemia emergency", steps: ["ECG: peaked T waves / wide QRS?", "IV calcium gluconate (membrane stabilisation)", "Insulin + glucose + salbutamol (shift K⁺ intracellularly)", "Remove K⁺: dialysis, diuretics or resin", "Treat cause and monitor K⁺"], tone: "rose" },
    ],
    keyPoints: ["Red-cell casts = glomerulonephritis", "FENa separates prerenal from ATN", "Calcium first for hyperkalaemia with ECG changes", "Correct chronic hyponatraemia slowly", "Anion gap organises metabolic acidosis"],
    questions: [
      q("A patient with AKI has FENa 0.4%, urine osmolality 620 mOsm/kg and hyaline casts after vomiting and diarrhoea. What is the likely category and first treatment?", ["Acute tubular necrosis — dialysis", "Prerenal azotaemia — IV fluid resuscitation", "Postrenal obstruction — catheter", "Acute interstitial nephritis — steroids", "Glomerulonephritis — immunosuppression"], 1, "Low FENa, concentrated urine and bland sediment indicate a prerenal state from volume depletion; restoring perfusion is the priority.", ["ATN has FENa >2% and muddy brown casts.", "Obstruction would be suggested by hydronephrosis and a bladder scan.", "AIN suggests drug exposure, fever, rash and WBC casts.", "Nephritic disease has dysmorphic RBCs and red-cell casts."], "USMLE / MRCP / AMC", "Intermediate", "Clinical reasoning"),
    ],
    cases: [
      c("Case: tea-coloured urine", "A 17-year-old develops cola-coloured urine, periorbital oedema and BP 158/96 mmHg two weeks after a sore throat. Urinalysis: 3+ blood, 1+ protein, dysmorphic red cells and red-cell casts. C3 is low and ASOT elevated.", ["Nephritic syndrome", "Red-cell casts", "Low complement following streptococcal infection"], "What is the diagnosis and management focus?", "Post-streptococcal glomerulonephritis: supportive management of hypertension and oedema, salt restriction, diuretics, and monitoring of renal function and complement; treat any residual infection.", "A latent period after pharyngitis, low C3 and nephritic sediment are classic. Most children recover with supportive care; progressive disease or atypical features warrant biopsy.", ["Distinguish from IgA nephropathy (synpharyngitic, normal complement)", "Monitor for hypertensive emergencies", "Complement usually normalises in 8 weeks", "Red-cell casts localise bleeding to the nephron"]),
    ],
  },
  {
    match: ["brachial plexus", "circle of willis", "median nerve", "ulnar nerve", "radial nerve", "cranial nerve", "dermatome", "spinal cord"],
    summary: "Neuroanatomy questions reward a localisation-first approach: identify the lesioned structure from the pattern of motor, sensory and reflex loss.",
    pearls: ["Brachial plexus: roots C5–T1 → trunks → divisions → cords → branches.", "Erb palsy (C5–C6, upper trunk): 'waiter's tip' — arm adducted, internally rotated, forearm extended.", "Klumpke palsy (C8–T1, lower trunk): claw hand ± Horner syndrome.", "Median nerve (C6–T1): thenar muscles, thumb opposition, palmar sensation of lateral 3½ digits.", "Ulnar nerve (C8–T1): intrinsic hand muscles, little and ring finger sensation; lesion causes clawing.", "Radial nerve (C5–T1): extensor compartment; wrist drop after mid-shaft humeral fracture.", "Circle of Willis: anterior circulation (ICA) joins posterior (vertebrobasilar) via anterior and posterior communicating arteries.", "Upper motor neuron signs: spasticity, hyperreflexia, upgoing plantars; lower motor neuron: wasting, fasciculations, flaccidity."],
    sections: [
      { heading: "Structural organisation", paragraphs: ["Map the anatomical layout from proximal to distal and relate each level to a clinical test. For the brachial plexus, learn the roots, trunks, divisions, cords and terminal branches with a diagram alongside the myotomes.", "For the cerebral arterial circle, trace the internal carotid → middle/anterior cerebral arteries and the vertebral → basilar → posterior cerebral arteries, linked by communicating arteries."] },
      { heading: "Lesion localisation", paragraphs: ["Pattern recognition is faster than recall: a motor deficit plus a sensory distribution plus a reflex change identifies the nerve root or peripheral nerve. Determine whether the lesion is pre- or post-ganglionic and whether it is upper or lower motor neuron.", "Always consider compressive, traumatic, inflammatory, vascular and neoplastic causes."] },
      { heading: "Clinical and exam relevance", paragraphs: ["Anatomy is tested through clinical vignettes (fractures, dislocations, strokes, nerve entrapment, surgery). Trust the deficits and work back to the structure.", "Imaging and nerve conduction studies confirm the clinical localisation and guide management."] },
    ],
    tables: [
      { title: "Upper limb nerve lesions", columns: ["Nerve", "Roots", "Motor loss", "Classic sign"], rows: [["Radial", "C5–T1", "Wrist/finger extension", "Wrist drop"], ["Median", "C6–T1", "Thenar, opposition", "Ape hand / benediction"], ["Ulnar", "C8–T1", "Interossei, lumbricals 3–4", "Claw hand"], ["Axillary", "C5–C6", "Deltoid abduction", "Regimental badge sensory loss"], ["Musculocutaneous", "C5–C7", "Elbow flexion", "Lateral forearm sensory loss"]] },
      { title: "Brachial plexus sequence", columns: ["Level", "Structures"], rows: [["Roots", "C5, C6, C7, C8, T1"], ["Trunks", "Upper (C5–6), middle (C7), lower (C8–T1)"], ["Divisions", "Anterior (flexor), posterior (extensor)"], ["Cords", "Lateral, posterior, medial (named for relation to axillary artery)"], ["Branches", "Musculocutaneous, axillary, radial, median, ulnar"]] },
    ],
    flowcharts: [{ title: "Nerve lesion localisation", steps: ["Identify weak movements", "Map sensory loss", "Check reflexes and UMN/LMN signs", "Match to myotome/dermatome or named nerve", "Consider mechanism (trauma, compression, ischaemia)", "Confirm with imaging / electrodiagnostics"], tone: "violet" }],
    keyPoints: ["Localise the lesion before naming it", "Roots → trunks → divisions → cords → branches", "C5–C6 Erb palsy = waiter's tip", "Radial nerve injury = wrist drop", "UMN vs LMN signs are high yield"],
    questions: [
      q("After a mid-shaft humeral fracture, a patient cannot extend the wrist or fingers but has normal thenar function and grip. Which nerve is injured?", ["Median nerve", "Ulnar nerve", "Radial nerve", "Axillary nerve", "Musculocutaneous nerve"], 2, "The radial nerve runs in the spiral groove of the humerus and supplies wrist and finger extensors; injury causes wrist drop.", ["Median nerve injury affects thenar/opposition and lateral palmar sensation.", "Ulnar nerve lesions cause intrinsic hand weakness and clawing.", "Axillary nerve injury causes deltoid weakness after shoulder dislocation or surgical neck fracture.", "Musculocutaneous nerve injury weakens elbow flexion."], "USMLE Step 1 / NEET PG", "Core", "Anatomical localisation"),
    ],
    cases: [
      c("Case: wrist drop after fracture", "A 32-year-old falls and sustains a mid-shaft humeral fracture. After casting, he cannot extend his wrist or metacarpophalangeal joints. Sensation is reduced over the dorsal first web space; thumb abduction and little finger movements are intact.", ["Wrist drop", "Dorsal first web space sensory loss", "Fracture of the humeral shaft"], "Which structure is injured and what is the initial management?", "Radial nerve injury in the spiral groove: document the deficit, ensure the cast is not constrictive, arrange imaging/orthopaedic review and most cases are observed with physiotherapy and wrist splint; explore if deficit appears after manipulation or fails to recover.", "The radial nerve is closely applied to the humeral shaft. Extensor weakness with dorsal hand sensory change localises the lesion; most neurapraxias recover spontaneously.", ["Distinguish pre- vs post-reduction nerve palsy", "Electromyography/nerve conduction studies if no recovery", "Wrist splint prevents contracture", "Posterior interosseous nerve lesions have no sensory loss"]),
    ],
  },
  {
    match: ["preeclampsia", "eclampsia", "postpartum hemorrhage", "ectopic pregnancy", "gestational diabetes", "labour"],
    summary: "Obstetric emergencies demand simultaneous maternal stabilisation and fetal assessment; preeclampsia, haemorrhage and ectopic pregnancy are the highest-yield presentations.",
    pearls: ["Preeclampsia: new hypertension ≥140/90 mmHg after 20 weeks plus proteinuria or end-organ dysfunction.", "Severe features: BP ≥160/110, thrombocytopenia, transaminitis, renal impairment, pulmonary oedema, visual/cerebral symptoms, HELLP syndrome.", "Magnesium sulfate prevents and treats eclamptic seizures (monitor reflexes, respiratory rate and urine output).", "Definitive treatment of preeclampsia is delivery; antihypertensives (labetalol, nifedipine, hydralazine) control BP.", "Ectopic pregnancy: amenorrhoea, abdominal pain, vaginal bleeding and positive β-hCG with no intrauterine gestational sac on transvaginal ultrasound.", "Postpartum haemorrhage: >500 mL after vaginal birth or >1000 mL after caesarean; the 4 T's are Tone, Trauma, Tissue, Thrombin.", "Uterine atony is the commonest cause of PPH: fundal massage, oxytocin, ergometrine/carboprost and tranexamic acid.", "Rhesus-negative unsensitised mothers receive anti-D immunoglobulin after sensitising events."],
    sections: [
      { heading: "Pathophysiology", paragraphs: ["Abnormal placentation with incomplete spiral artery remodelling causes placental ischaemia and release of anti-angiogenic factors (sFlt-1, endoglin), producing maternal endothelial dysfunction, hypertension and multi-organ involvement.", "Haemorrhage in obstetrics is rapidly underestimated because pregnant physiology compensates until late decompensation."] },
      { heading: "Assessment", paragraphs: ["Measure BP correctly, quantify proteinuria (PCR or 24-hour collection), check FBC, LFTs, renal function, urate and coagulation, and assess fetal growth and wellbeing with ultrasound and CTG.", "Ectopic pregnancy: serial β-hCG, transvaginal ultrasound and haemodynamic status; ruptured ectopic pregnancy is a surgical emergency."] },
      { heading: "Management", paragraphs: ["Preeclampsia with severe features: stabilise BP, start magnesium sulfate and plan delivery after maternal stabilisation and corticosteroids for fetal lung maturity when preterm.", "PPH: call for help, resuscitate with fluids/blood, uterine massage and uterotonics, tranexamic acid, exclude genital tract trauma and retained products, then escalate to intrauterine balloon, uterine artery embolisation or surgery."] },
    ],
    tables: [
      { title: "The 4 T's of postpartum haemorrhage", columns: ["Cause", "Examples", "Frequency"], rows: [["Tone", "Uterine atony", "~70%"], ["Trauma", "Perineal/vaginal/cervical laceration, uterine rupture", "~20%"], ["Tissue", "Retained placenta or membranes", "~10%"], ["Thrombin", "Coagulopathy, DIC, anticoagulation", "<1%"]] },
      { title: "Preeclampsia severity", columns: ["Feature", "Without severe features", "With severe features"], rows: [["Blood pressure", "140–159/90–109", "≥160/110"], ["Platelets", "Normal", "<100 ×10⁹/L"], ["Liver", "Normal or mild rise", "Transaminitis >2× or severe persistent RUQ pain"], ["Neurological", "Absent", "Visual disturbance, headache, seizures"]] },
    ],
    flowcharts: [
      { title: "Preeclampsia with severe features", steps: ["ABC + call senior obstetric/anaesthetic team", "Antihypertensive for BP ≥160/110", "IV magnesium sulfate for seizure prophylaxis", "Maternal labs + fetal monitoring", "Antenatal corticosteroids if preterm", "Plan delivery — definitive treatment"], tone: "rose" },
      { title: "Postpartum haemorrhage response", steps: ["Recognise blood loss + call help", "Fundal massage + IV access + fluids", "Oxytocin ± ergometrine/carboprost/misoprostol", "Tranexamic acid 1 g", "Check 4 T's and repair trauma", "Balloon tamponade / embolisation / surgery"], tone: "teal" },
    ],
    keyPoints: ["≥20 weeks + new hypertension = preeclampsia", "Magnesium for seizures", "Delivery is definitive", "4 T's for PPH", "Ectopic until proven otherwise in early pregnancy pain"],
    questions: [
      q("At 34 weeks, a primigravida has BP 172/112 mmHg, 3+ proteinuria, headache and visual scotoma. Which drug specifically reduces her risk of eclampsia?", ["Labetalol", "Magnesium sulfate", "Nifedipine", "Low-dose aspirin", "Furosemide"], 1, "Magnesium sulfate is the evidence-based anticonvulsant for prevention and treatment of eclamptic seizures; antihypertensives lower BP but do not prevent seizures.", ["Labetalol and nifedipine control BP only.", "Aspirin is used for prevention earlier in pregnancy, not acute seizure prophylaxis.", "Diuretics are generally avoided because intravascular volume is already contracted."], "USMLE / PLAB / NEET PG", "Core", "Obstetric emergency"),
    ],
    cases: [
      c("Case: headache at 33 weeks", "A 29-year-old at 33 weeks' gestation reports a severe frontal headache and flashing lights. BP 174/114 mmHg, urine PCR 120 mg/mmol, platelets 92 ×10⁹/L, ALT 96 U/L, brisk reflexes. CTG is reassuring.", ["Hypertension with proteinuria after 20 weeks", "Severe features: visual symptoms, thrombocytopenia, transaminitis", "HELLP-spectrum laboratory changes"], "What is the immediate plan?", "Admit, monitor, give an antihypertensive (e.g. IV labetalol or oral nifedipine), start IV magnesium sulfate, administer antenatal corticosteroids, and plan delivery once the mother is stabilised.", "Preeclampsia with severe features carries seizure, stroke and placental abruption risk. Maternal stabilisation comes first, then delivery — the only definitive cure — with fetal benefit from steroids at this gestation.", ["Monitor magnesium toxicity: reflexes, respiration, urine output", "Definitive therapy = delivery, not prolonged expectant management", "Watch for HELLP and DIC", "Continue postpartum BP monitoring"]),
    ],
  },
  {
    match: ["appendicitis", "acute abdomen", "cholecystitis", "pancreatitis", "bowel obstruction", "peritonitis"],
    summary: "The acute abdomen is assessed with a structured history, examination, focused labs and imaging; recognise surgical emergencies and resuscitate before theatre.",
    pearls: ["Acute appendicitis classically migrates from periumbilical pain to the right iliac fossa with anorexia, nausea and low-grade fever.", "Rovsing, psoas and obturator signs support but do not confirm appendicitis.", "Alvarado score helps risk-stratify; CT (or ultrasound in children/pregnancy) confirms in equivocal cases.", "Acute cholecystitis: RUQ pain, fever, Murphy sign, wall thickening and gallstones on ultrasound.", "Acute pancreatitis: epigastric pain radiating to the back, lipase >3× upper limit, early goal-directed fluids and analgesia.", "Bowel obstruction: colicky pain, distension, vomiting and absolute constipation; dilated loops and air–fluid levels on imaging.", "Peritonitis: guarding, rebound tenderness and rigid abdomen — urgent surgical review.", "Do not give analgesia? False — early analgesia is safe and improves examination."],
    sections: [
      { heading: "Pathophysiology", paragraphs: ["Appendiceal lumen obstruction by lymphoid hyperplasia or faecolith increases intraluminal pressure, causing venous congestion, bacterial overgrowth, mucosal ischaemia and eventual perforation.", "Pain migrates as parietal peritoneum becomes involved (somatic, well-localised pain replacing vague visceral pain)."] },
      { heading: "Assessment", paragraphs: ["Characterise site, onset, migration, aggravating factors and associated vomiting or bowel changes. Examine for tenderness, guarding, masses, hernias and signs of shock.", "Investigations: FBC, CRP, electrolytes, renal and liver function, lipase, urinalysis, β-hCG in people of reproductive potential, and appropriate imaging."] },
      { heading: "Management", paragraphs: ["Resuscitate with IV fluids, analgesia, antiemetics and antibiotics when indicated; keep nil by mouth pending surgical review.", "Appendicitis: laparoscopic appendicectomy is standard; selected uncomplicated cases may be treated with antibiotics alone. Perforation with abscess may require drainage and interval management."] },
    ],
    tables: [
      { title: "Alvarado score (MANTRELS)", columns: ["Feature", "Points"], rows: [["Migration to RLQ", "1"], ["Anorexia", "1"], ["Nausea/vomiting", "1"], ["RLQ tenderness", "2"], ["Rebound tenderness", "1"], ["Temperature ≥37.3°C", "1"], ["Leucocytosis >10 ×10⁹/L", "2"], ["Neutrophil left shift", "1"]], note: "Score ≥7 suggests high probability of appendicitis." },
      { title: "Causes of acute abdominal pain by region", columns: ["Region", "Common causes"], rows: [["Epigastric", "Peptic ulcer, pancreatitis, MI"], ["Right upper quadrant", "Cholecystitis, biliary colic, hepatitis"], ["Right iliac fossa", "Appendicitis, ectopic pregnancy, ovarian torsion"], ["Left iliac fossa", "Diverticulitis, constipation"], ["Diffuse", "Peritonitis, obstruction, mesenteric ischaemia, DKA"]] },
    ],
    flowcharts: [{ title: "Acute abdominal pain pathway", steps: ["ABCDE + resuscitation + analgesia", "Focused history and abdominal examination", "Labs: FBC, CRP, lipase, β-hCG, urinalysis", "Risk score and targeted imaging", "Surgical review if peritonitis / obstruction / ischaemia", "Definitive treatment or safe discharge with safety-netting"], tone: "rose" }],
    keyPoints: ["Pain migration is classic for appendicitis", "Exclude ectopic pregnancy", "Lipase >3× ULN for pancreatitis", "Peritonitis = urgent surgery", "Early analgesia is safe"],
    questions: [
      q("A 21-year-old has 18 hours of pain that began around the umbilicus and moved to the right iliac fossa, with anorexia and temperature 37.8°C. WBC 14.2 ×10⁹/L with left shift. What is the most likely diagnosis?", ["Acute appendicitis", "Acute cholecystitis", "Diverticulitis", "Renal colic", "Gastroenteritis"], 0, "Migration of pain, anorexia, low-grade fever, RLQ tenderness and leucocytosis with left shift are classic for acute appendicitis (Alvarado 8).", ["Cholecystitis localises to the RUQ with a Murphy sign.", "Diverticulitis is usually left-sided and in older adults.", "Renal colic is loin-to-groin with haematuria.", "Gastroenteritis usually includes diarrhoea and less focal tenderness."], "USMLE / PLAB / NEET PG", "Core", "Diagnosis"),
    ],
    cases: [
      c("Case: migratory pain", "A 19-year-old student presents with 24 hours of abdominal pain that started centrally then settled in the right iliac fossa. He has no appetite, one episode of vomiting and mild fever. Examination shows localised RLQ guarding and a positive psoas sign; urine dipstick is normal.", ["Classic pain migration", "Anorexia and focal tenderness", "Alvarado score ≥7"], "What are the next steps?", "IV access, analgesia and fluids, bloods including CRP and β-hCG as appropriate, ultrasound or CT depending on local pathway, urgent surgical review and laparoscopic appendicectomy or agreed non-operative management.", "The vignette strongly suggests acute appendicitis. Imaging confirms in equivocal cases, and early surgical assessment reduces perforation risk.", ["Always consider ectopic pregnancy and ovarian torsion", "Retrocaecal appendix → positive psoas sign", "Perforation causes generalised peritonitis", "Antibiotics alone are an option in selected uncomplicated cases"]),
    ],
  },
];

/** Short subject-specific knowledge profiles used for every remaining topic. */
const PROFILES: Record<string, { focus: string; mechanism: string; diagnostics: string; management: string; pearl: string; table: [string, string][] }> = {
  anatomy: { focus: "structural relationships, neurovascular bundles and anatomical spaces", mechanism: "embryological development and fascial compartment organisation", diagnostics: "surface landmarks, imaging and clinical tests of the region", management: "anatomy-based procedural planning and avoiding iatrogenic injury", pearl: "Always relate structure to the clinical deficit or surgical approach.", table: [["Structure", "Key relation"], ["Artery", "Accompanying vein and nerve in a neurovascular bundle"], ["Nerve", "Motor and sensory territory"], ["Muscle", "Origin, insertion, action, innervation"]] },
  physiology: { focus: "normal function, feedback regulation and integrated system responses", mechanism: "gradients, receptors, transporters and homeostatic control loops", diagnostics: "provocative testing, measured variables and response curves", management: "restoring physiological set-points rather than suppressing symptoms", pearl: "Know the normal before learning the abnormal — pathology is physiology gone wrong.", table: [["Variable", "Regulator"], ["Flow", "Pressure gradient / resistance"], ["Secretion", "Neural, hormonal and local control"], ["Feedback", "Negative feedback maintains stability"]] },
  biochemistry: { focus: "pathways, rate-limiting enzymes, cofactors and metabolic regulation", mechanism: "enzyme kinetics, allosteric control and compartmentalisation", diagnostics: "substrate accumulation, deficient product and enzyme assays", management: "cofactor replacement, substrate restriction or enzyme replacement", pearl: "For every pathway learn: substrates, enzymes, cofactors, regulators and the deficiency syndrome.", table: [["Pathway", "Control point"], ["Catabolic", "Irreversible committed step"], ["Anabolic", "Reciprocal hormonal regulation"], ["Deficiency", "Accumulated substrate + missing product"]] },
  pharmacology: { focus: "mechanism of action, pharmacokinetics, adverse effects and interactions", mechanism: "receptor binding, enzyme inhibition and transmembrane transport", diagnostics: "therapeutic drug monitoring, organ function and ECG or lab surveillance", management: "dose individualisation, monitoring, deprescribing and antidotes where available", pearl: "Classify the drug, know its receptor, then learn the unique adverse effect examiners love.", table: [["Phase", "Question"], ["Absorption", "Bioavailability and first-pass metabolism"], ["Distribution", "Protein binding and volume of distribution"], ["Metabolism", "Phase I / Phase II and CYP interactions"], ["Excretion", "Renal clearance and half-life"]] },
  pathology: { focus: "morphological patterns and the mechanism of tissue injury", mechanism: "inflammation, repair, neoplasia and cell-death pathways", diagnostics: "histology, immunohistochemistry, gross morphology and biomarkers", management: "treating the underlying mechanism and preventing progression", pearl: "Gross + microscopic + clinical = the full pathology answer.", table: [["Pattern", "Hallmark"], ["Acute inflammation", "Neutrophils and exudate"], ["Chronic inflammation", "Macrophages, fibrosis, granulomas"], ["Neoplasia", "Clonal proliferation and invasion"]] },
  microbiology: { focus: "organism classification, virulence factors and transmission", mechanism: "host invasion, toxin production and immune evasion", diagnostics: "staining, culture, antigen detection, serology and nucleic-acid amplification", management: "pathogen-directed antimicrobials plus infection prevention and control", pearl: "Learn organisms in pairs: what the lab shows and what the patient shows.", table: [["Class", "Identifying feature"], ["Gram-positive", "Thick peptidoglycan, retains crystal violet"], ["Gram-negative", "Outer membrane with LPS endotoxin"], ["Virus", "Obligate intracellular, nucleic-acid type"], ["Fungus", "Eukaryotic cell wall and sterols"]] },
  immunology: { focus: "innate and adaptive immune mechanisms and their failure states", mechanism: "antigen presentation, cytokine signalling and lymphocyte activation", diagnostics: "antibody titres, flow cytometry, complement and skin testing", management: "immunomodulation, replacement therapy and vaccination", pearl: "Map each hypersensitivity type to its mediator and timing.", table: [["Type", "Mediator"], ["I", "IgE / mast cell — minutes"], ["II", "IgG against cell surface — hours"], ["III", "Immune complexes — hours"], ["IV", "T cells — 48–72 hours"]] },
  genetics: { focus: "inheritance patterns, genotype–phenotype links and recurrence risk", mechanism: "mutation type, gene dosage, imprinting and chromosomal segregation", diagnostics: "pedigree, karyotype, microarray and sequencing", management: "genetic counselling, surveillance and targeted therapy", pearl: "Draw the pedigree first; the inheritance pattern narrows the diagnosis dramatically.", table: [["Pattern", "Clue"], ["Autosomal dominant", "Vertical transmission, 50% risk"], ["Autosomal recessive", "Consanguinity, horizontal pattern"], ["X-linked recessive", "Males predominantly, no father-to-son"], ["Mitochondrial", "Maternal transmission, heteroplasmy"]] },
  histology: { focus: "tissue architecture visible under light and electron microscopy", mechanism: "cell differentiation, extracellular matrix and tissue organisation", diagnostics: "staining patterns, immunohistochemical markers and biopsy architecture", management: "correlating microscopic appearance with organ function and disease", pearl: "Identify the tissue layer, then the cell type, then the special stain.", table: [["Tissue", "Hallmark"], ["Epithelium", "Polarity, basement membrane, junctions"], ["Connective", "Collagen, elastin, ground substance"], ["Muscle", "Actin–myosin arrangement"], ["Neural", "Neurons plus supporting glia"]] },
  parasitology: { focus: "life cycles, intermediate hosts and diagnostic stages", mechanism: "host invasion, immune evasion and tissue migration", diagnostics: "microscopy of blood, stool or tissue plus antigen/serology", management: "antiparasitic therapy and interruption of transmission", pearl: "The diagnostic stage and the infective stage are usually different.", table: [["Stage", "Relevance"], ["Infective stage", "How humans acquire infection"], ["Diagnostic stage", "What is seen in the specimen"], ["Vector", "Transmission control target"]] },
  embryology: { focus: "timing of organogenesis and the congenital anomalies of each germ layer", mechanism: "induction, migration, folding and programmed cell death", diagnostics: "prenatal imaging, screening and postnatal dysmorphology assessment", management: "prevention (folate, teratogen avoidance), counselling and surgical correction", pearl: "Link each derivative to its pharyngeal arch, pouch or germ layer.", table: [["Week", "Event"], ["1–2", "Implantation and bilaminar disc"], ["3", "Gastrulation and neurulation"], ["4–8", "Organogenesis — peak teratogenic risk"], ["9–birth", "Growth and maturation"]] },
  cardiology: { focus: "haemodynamics, ECG localisation and evidence-based cardiovascular therapy", mechanism: "ischaemia, pressure/volume overload, electrical conduction and neurohormonal activation", diagnostics: "ECG, troponin, echocardiography, stress testing and angiography", management: "reperfusion, guideline-directed medical therapy and risk-factor modification", pearl: "Start with the ECG and the haemodynamic state; everything else follows.", table: [["Domain", "Core test"], ["Ischaemia", "ECG + troponin"], ["Structure", "Echocardiography"], ["Rhythm", "ECG / ambulatory monitor"], ["Function", "NYHA class and ejection fraction"]] },
  neurology: { focus: "anatomical localisation and time-course-based differential diagnosis", mechanism: "vascular, inflammatory, degenerative and channel-mediated dysfunction", diagnostics: "neurological examination, neuroimaging, CSF and electrophysiology", management: "time-critical reperfusion, disease-modifying therapy and rehabilitation", pearl: "Where is the lesion? Then: what is the tempo?", table: [["Tempo", "Likely mechanism"], ["Seconds–minutes", "Vascular or seizure"], ["Hours–days", "Inflammatory or infectious"], ["Months–years", "Degenerative or neoplastic"]] },
  pulmonology: { focus: "gas exchange, airway mechanics and interpretation of pulmonary function", mechanism: "ventilation–perfusion mismatch, inflammation and parenchymal remodelling", diagnostics: "spirometry, ABG, chest imaging and oxygen saturation", management: "oxygen targeting, inhaled therapy, ventilation and cause-directed treatment", pearl: "FEV₁/FVC distinguishes obstructive from restrictive physiology.", table: [["Pattern", "FEV₁/FVC"], ["Obstructive", "<0.7"], ["Restrictive", "Normal or high"], ["Mixed", "Low with reduced lung volumes"]] },
  gastroenterology: { focus: "luminal, hepatic and pancreatic presentations and their diagnostic algorithms", mechanism: "inflammation, obstruction, secretion and portal haemodynamics", diagnostics: "liver function tests, endoscopy, cross-sectional imaging and stool studies", management: "resuscitation, nutrition, endoscopy and disease-specific pharmacotherapy", pearl: "Separate obstructive, inflammatory and vascular patterns before ordering tests.", table: [["Pattern", "Clue"], ["Obstructive", "Colicky pain, distension, vomiting"], ["Inflammatory", "Fever, raised CRP, diarrhoea"], ["Vascular", "Severe pain out of proportion"], ["Hepatobiliary", "Jaundice, abnormal LFTs"]] },
  endocrinology: { focus: "hormone axes, feedback loops and biochemical confirmation", mechanism: "gland failure, autonomous secretion, receptor resistance and ectopic production", diagnostics: "paired hormone/trophic hormone measurement, stimulation and suppression tests", management: "hormone replacement, blockade of excess and definitive lesion treatment", pearl: "Never interpret a hormone without its trophic signal.", table: [["Axis", "Pairs"], ["Thyroid", "TSH + free T4"], ["Adrenal", "ACTH + cortisol"], ["Calcium", "PTH + calcium + phosphate"], ["Gonadal", "LH/FSH + sex steroid"]] },
  nephrology: { focus: "GFR, electrolytes, acid–base balance and urine sediment", mechanism: "haemodynamic, tubular, glomerular and obstructive injury", diagnostics: "creatinine trend, urinalysis, electrolytes and renal imaging", management: "perfusion, nephrotoxin avoidance, replacement and renal replacement therapy", pearl: "Urine microscopy is the cheapest and fastest renal biopsy substitute.", table: [["Finding", "Meaning"], ["Red-cell casts", "Glomerulonephritis"], ["Muddy brown casts", "Acute tubular necrosis"], ["Protein >3.5 g/day", "Nephrotic syndrome"], ["Eosinophils", "Interstitial nephritis"]] },
  hematology: { focus: "cell lineages, morphology and coagulation pathways", mechanism: "production failure, destruction, clonal proliferation or factor deficiency", diagnostics: "FBC, film, reticulocyte count, iron/B12/folate and coagulation screen", management: "replacement, transfusion, antithrombotic or disease-directed chemotherapy", pearl: "MCV and reticulocyte count divide anaemia into four neat boxes.", table: [["Test", "Reflects"], ["MCV", "Red-cell size"], ["Reticulocytes", "Marrow response"], ["PT", "Extrinsic pathway / warfarin"], ["APTT", "Intrinsic pathway / heparin"]] },
  "infectious-diseases": { focus: "syndromic presentation, exposures and antimicrobial selection", mechanism: "pathogen virulence, host immunity and resistance mechanisms", diagnostics: "cultures, molecular assays, serology and source imaging", management: "empiric then targeted antimicrobials, source control and prevention", pearl: "Always ask: where is the source, and what is the local resistance pattern?", table: [["Syndrome", "First test"], ["Sepsis", "Cultures + lactate"], ["Meningitis", "CT decision then LP + CSF"], ["Pneumonia", "CXR + sputum / urinary antigen"], ["UTI", "Urinalysis + culture"]] },
  "obstetrics-gynecology": { focus: "maternal and fetal risk assessment across pregnancy and gynaecologic disease", mechanism: "placental, hormonal, infectious and anatomical mechanisms", diagnostics: "β-hCG, ultrasound, CTG, labs and cervical screening", management: "maternal stabilisation, fetal monitoring and definitive obstetric intervention", pearl: "Two patients: stabilise the mother first — that also treats the fetus.", table: [["Trimester", "Key screening"], ["First", "Dating, viability, aneuploidy"], ["Second", "Anomaly scan, growth"], ["Third", "Growth, presentation, wellbeing"]] },
  pediatrics: { focus: "age-specific physiology, development and presentations", mechanism: "congenital, infectious, metabolic and developmental mechanisms", diagnostics: "growth charts, age-specific vitals, developmental screening and targeted labs", management: "weight-based therapy, family-centred care and safeguarding", pearl: "Normal vital signs and drug doses change with age — always check.", table: [["Age", "Milestone"], ["6 months", "Sits with support, babbles"], ["12 months", "Stands, first words"], ["2 years", "Runs, two-word phrases"], ["5 years", "Hops, fluent speech"]] },
  psychiatry: { focus: "diagnostic criteria, risk assessment and biopsychosocial formulation", mechanism: "neurotransmitter, circadian, trauma-related and learnt behavioural pathways", diagnostics: "structured clinical interview, validated scales, collateral history and medical exclusion", management: "psychotherapy, pharmacotherapy, social intervention and safety planning", pearl: "Rule out delirium, substances and medical causes before diagnosing a primary psychiatric disorder.", table: [["Domain", "Screen"], ["Mood", "PHQ-9 / clinical interview"], ["Anxiety", "GAD-7"], ["Psychosis", "Positive and negative symptoms"], ["Risk", "Suicidal ideation, plan, intent"]] },
  "emergency-medicine": { focus: "ABCDE resuscitation and recognition of time-critical disease", mechanism: "airway, breathing, circulation and neurological threats", diagnostics: "bedside assessment, point-of-care ultrasound, ECG and point-of-care labs", management: "simultaneous resuscitation and targeted definitive treatment", pearl: "Treat the physiology first; the diagnosis can follow in parallel.", table: [["Step", "Action"], ["A", "Airway patency and protection"], ["B", "Oxygenation and ventilation"], ["C", "Perfusion, access, fluids"], ["D", "Disability: GCS, glucose, pupils"], ["E", "Exposure and environmental control"]] },
  surgery: { focus: "perioperative risk, operative indications and postoperative complications", mechanism: "tissue injury, inflammation, ischaemia and healing", diagnostics: "clinical examination, labs and cross-sectional imaging", management: "resuscitation, source control, operative intervention and enhanced recovery", pearl: "Recognise the patient who needs an operation tonight versus tomorrow.", table: [["Phase", "Priority"], ["Pre-op", "Risk optimisation and consent"], ["Intra-op", "Anaesthesia, haemostasis, asepsis"], ["Post-op", "Pain, mobilisation, complication surveillance"]] },
  dermatology: { focus: "morphology, distribution and pattern recognition of skin lesions", mechanism: "immune, infectious, keratinocytic and melanocytic pathways", diagnostics: "dermoscopy, skin scraping, biopsy and patch testing", management: "topical therapy, systemic agents, lesion destruction and prevention", pearl: "Describe the primary lesion before naming the diagnosis.", table: [["Morphology", "Example"], ["Macule", "Flat, <1 cm"], ["Papule", "Raised, <1 cm"], ["Vesicle", "Fluid-filled, <1 cm"], ["Plaque", "Raised, >1 cm"]] },
  oncology: { focus: "staging, treatment intent and multimodality therapy", mechanism: "accumulated mutations, clonal evolution and microenvironment interactions", diagnostics: "biopsy, immunohistochemistry, molecular profiling and cross-sectional imaging", management: "surgery, systemic therapy, radiotherapy and palliative care integration", pearl: "Stage and performance status determine intent: curative versus palliative.", table: [["Modality", "Role"], ["Surgery", "Local disease"], ["Radiotherapy", "Local control"], ["Chemotherapy", "Systemic disease"], ["Immunotherapy", "Immune checkpoint modulation"]] },
  rheumatology: { focus: "pattern of joint involvement, autoantibodies and extra-articular disease", mechanism: "autoimmune, crystal deposition and degenerative pathways", diagnostics: "joint examination, inflammatory markers, autoantibodies, imaging and synovial fluid", management: "NSAIDs, DMARDs, biologics and multidisciplinary rehabilitation", pearl: "Symmetry, duration and joint distribution differentiate the arthropathies.", table: [["Pattern", "Clue"], ["Inflammatory", "Morning stiffness >1 hour, improves with use"], ["Mechanical", "Worse with use, brief stiffness"], ["Crystal", "Acute monoarthritis"], ["Autoimmune", "Multi-system features"]] },
  ophthalmology: { focus: "visual acuity, red-eye flags and retinal findings", mechanism: "inflammation, vascular occlusion, raised pressure and neurodegeneration", diagnostics: "visual acuity, slit lamp, fundoscopy, tonometry and OCT", management: "urgent referral for sight-threatening disease and targeted topical/systemic therapy", pearl: "Painful red eye with vision loss is an emergency until proven otherwise.", table: [["Finding", "Consider"], ["Painful red eye + reduced vision", "Angle closure, keratitis, uveitis"], ["Painless vision loss", "Retinal detachment, vascular occlusion, optic neuropathy"], ["RAPD", "Optic nerve or extensive retinal disease"]] },
  otolaryngology: { focus: "ear, nose and throat anatomy with hearing and airway assessment", mechanism: "infection, obstruction, inflammation and sensorineural loss", diagnostics: "otoscopy, audiometry, nasal endoscopy and imaging", management: "medical therapy, hearing support and surgical intervention", pearl: "Separate conductive from sensorineural hearing loss with Weber and Rinne.", table: [["Test", "Interpretation"], ["Weber lateralises to affected ear", "Conductive loss"], ["Weber lateralises to good ear", "Sensorineural loss"], ["Rinne BC > AC", "Conductive loss"]] },
  urology: { focus: "lower urinary tract symptoms, haematuria and urologic emergencies", mechanism: "obstruction, stone formation, infection and neoplasia", diagnostics: "urinalysis, renal function, ultrasound/CT and cystoscopy", management: "decompression, stone management, antibiotics and oncologic pathways", pearl: "Testicular pain in a young man is torsion until proven otherwise.", table: [["Symptom", "Priority"], ["Painless haematuria", "Exclude urothelial malignancy"], ["Renal colic", "Analgesia, imaging, rule out infection"], ["Acute retention", "Catheterisation"]] },
  orthopedics: { focus: "fracture patterns, joint examination and neurovascular status", mechanism: "trauma, degeneration, infection and mechanical overload", diagnostics: "plain radiographs in two views, CT/MRI when indicated, neurovascular exam", management: "reduction, immobilisation, fixation, rehabilitation and complication prevention", pearl: "Always document neurovascular status before and after any manipulation.", table: [["Emergency", "Why"], ["Compartment syndrome", "Pain out of proportion, pressure rise"], ["Open fracture", "Infection risk — IV antibiotics + debridement"], ["Septic joint", "Cartilage destruction within hours"]] },
  "anesthesiology-critical-care": { focus: "airway, ventilation, haemodynamic support and organ support", mechanism: "anaesthetic pharmacodynamics, gas exchange and shock physiology", diagnostics: "capnography, arterial blood gas, lactate and invasive monitoring", management: "protocolised sedation, lung-protective ventilation and vasoactive support", pearl: "Confirm intubation with waveform capnography, not just auscultation.", table: [["Parameter", "Target"], ["SpO₂", "Individualised; avoid hyperoxia"], ["Plateau pressure", "<30 cmH₂O"], ["Tidal volume", "6 mL/kg predicted body weight"], ["MAP", "≥65 mmHg"]] },
  radiology: { focus: "modality selection, image pattern recognition and safety", mechanism: "differential tissue attenuation, signal characteristics and tracer uptake", diagnostics: "structured systematic review of every imaging study", management: "image-guided intervention and result communication", pearl: "Compare with previous imaging and describe findings before interpreting.", table: [["Modality", "Best for"], ["X-ray", "Bone, chest, gas"], ["CT", "Acute bleeding, trauma, lung parenchyma"], ["MRI", "Soft tissue, CNS, marrow"], ["Ultrasound", "Gallbladder, obstetrics, vascular"]] },
  "public-health": { focus: "population-level prevention, systems and health equity", mechanism: "social determinants, behaviour, environment and health-service design", diagnostics: "surveillance data, screening metrics and burden-of-disease measures", management: "policy, vaccination, screening programmes and health promotion", pearl: "Distinguish individual clinical care from population-level prevention.", table: [["Measure", "Meaning"], ["Incidence", "New cases over time"], ["Prevalence", "Existing cases at a point"], ["NNT", "1 / absolute risk reduction"], ["Herd immunity threshold", "1 − 1/R₀"]] },
  geriatrics: { focus: "frailty, multimorbidity, function and goals of care", mechanism: "reduced physiological reserve and cumulative deficits", diagnostics: "comprehensive geriatric assessment, cognition, mobility and medication review", management: "deprescribing, rehabilitation, falls prevention and advance care planning", pearl: "Atypical presentations are typical in frail older adults.", table: [["Domain", "Screen"], ["Cognition", "MMSE / MoCA / 4AT for delirium"], ["Mobility", "Timed Up and Go"], ["Nutrition", "MUST / weight trend"], ["Medication", "Anticholinergic burden, STOPP/START"]] },
  "clinical-skills": { focus: "structured history, examination sequence and safe procedural technique", mechanism: "anatomical surface landmarks, communication frameworks and asepsis", diagnostics: "history, inspection, palpation, percussion, auscultation", management: "documented findings, handover and patient-centred consent", pearl: "Say what you are doing before you do it — examiners score communication.", table: [["Station", "Framework"], ["History", "PC, HPC, PMH, DH, FH, SH, ICE"], ["Examination", "Introduce, consent, expose, inspect → palpate → percuss → auscultate"], ["Procedure", "Consent, asepsis, steps, confirmation, disposal"], ["Handover", "SBAR"]] },
  "medical-ethics": { focus: "the four principles applied to real clinical conflict", mechanism: "autonomy, capacity, consent, confidentiality and justice", diagnostics: "structured ethical analysis: facts, stakeholders, options, law, guidance", management: "shared decision-making, documentation, escalation and second opinions", pearl: "Capacity is decision-specific and time-specific; a refusal is not incapacity.", table: [["Principle", "Question"], ["Autonomy", "Has the patient decided with adequate information?"], ["Beneficence", "What action benefits the patient?"], ["Non-maleficence", "What harm must be avoided?"], ["Justice", "Is the allocation fair?"]] },
  "behavioral-science": { focus: "human behaviour, communication and the doctor–patient relationship", mechanism: "learning theory, cognitive bias, stress responses and social context", diagnostics: "validated screening tools and structured interview", management: "motivational interviewing, shared decisions and safeguarding", pearl: "Elicit the patient's ideas, concerns and expectations (ICE).", table: [["Framework", "Use"], ["SPIKES", "Breaking bad news"], ["ICE", "Understanding the patient's perspective"], ["Motivational interviewing", "Behaviour change"]] },
  "epidemiology-biostatistics": { focus: "study design, measures of association and test interpretation", mechanism: "bias, confounding, chance and probability", diagnostics: "2×2 tables, confidence intervals and likelihood ratios", management: "evidence appraisal and applying results to the individual patient", pearl: "Sensitivity and specificity are test properties; PPV/NPV depend on prevalence.", table: [["Measure", "Formula"], ["Sensitivity", "TP / (TP + FN)"], ["Specificity", "TN / (TN + FP)"], ["PPV", "TP / (TP + FP)"], ["Relative risk", "Risk exposed / risk unexposed"]] },
};

const ALL_CONCEPTS: Concept[] = [...CONCEPTS, ...(EXTRA_CONCEPTS as unknown as Concept[])];

const DEFAULT_PROFILE = PROFILES["clinical-skills"];

const EXAMS = ["USMLE Step 1 / Step 2 CK", "PLAB 1 / MLA", "AMC MCQ", "NEET PG", "MRCP Part 1", "MBBS university exams"];

function referencesFor(title: string, subjectSlug: string): ReferenceLink[] {
  const term = encodeURIComponent(title);
  const base: ReferenceLink[] = [
    { title: `NCBI Bookshelf / StatPearls: ${title}`, source: "NCBI Bookshelf · StatPearls (NIH)", url: `https://www.ncbi.nlm.nih.gov/books/?term=${term}`, year: "2025" },
    { title: `Merck Manual Professional: ${title}`, source: "Merck Manual (MSD)", url: `https://www.merckmanuals.com/professional/search?query=${term}`, year: "2025" },
    { title: `MedlinePlus health topic: ${title}`, source: "U.S. National Library of Medicine", url: `https://medlineplus.gov/search/?query=${term}`, year: "2025" },
  ];
  if (["cardiology", "emergency-medicine", "endocrinology"].includes(subjectSlug)) {
    base.push({ title: "AHA / ACC clinical practice guidelines", source: "American Heart Association", url: "https://professional.heart.org/en/guidelines-and-statements", year: "2025" });
  }
  if (["public-health", "infectious-diseases", "microbiology", "pediatrics"].includes(subjectSlug)) {
    base.push({ title: "WHO guidelines and fact sheets", source: "World Health Organization", url: `https://www.who.int/search?query=${term}`, year: "2025" });
  }
  if (["clinical-skills", "medical-ethics", "psychiatry", "obstetrics-gynecology"].includes(subjectSlug)) {
    base.push({ title: "NICE guidance and clinical knowledge summaries", source: "NICE (UK)", url: `https://www.nice.org.uk/search?q=${term}`, year: "2025" });
  }
  if (["biochemistry", "genetics", "physiology", "immunology"].includes(subjectSlug)) {
    base.push({ title: "NCBI Gene / PubMed literature", source: "PubMed · NCBI", url: `https://pubmed.ncbi.nlm.nih.gov/?term=${term}`, year: "2025" });
  }
  base.push({ title: "Standard textbooks: Harrison's Principles of Internal Medicine, Robbins Pathologic Basis of Disease, Guyton & Hall Physiology, First Aid", source: "Curated reference texts used by the AI authoring pipeline", url: `https://www.ncbi.nlm.nih.gov/books/?term=${term}%20medical%20textbook`, year: "2025" });
  return base;
}

function conceptMapSvg(title: string, labels: string[]): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const short = (s: string) => (s.length > 23 ? `${s.slice(0, 21)}…` : s);
  const colors = ["#0ea5e9", "#14b8a6", "#8b5cf6", "#f43f5e"];
  const nodes = labels.slice(0, 4).map((label, i) => {
    const x = 22 + (i % 2) * 260;
    const y = 104 + Math.floor(i / 2) * 96;
    return `<rect x="${x}" y="${y}" width="236" height="62" rx="14" fill="${colors[i]}14" stroke="${colors[i]}" stroke-width="1.5"/><text x="${x + 16}" y="${y + 37}" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#0f172a">${esc(short(label))}</text>`;
  });
  return `<svg viewBox="0 0 540 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept map for ${esc(title)}"><rect width="540" height="300" rx="18" fill="#f8fafc"/><rect x="22" y="24" width="496" height="60" rx="14" fill="#0f172a"/><text x="38" y="61" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#ffffff">${esc(short(title).length > 40 ? `${title.slice(0, 40)}…` : title)}</text><path d="M270 84 L270 100 M130 100 L410 100 M130 100 L130 104 M410 100 L410 104" stroke="#94a3b8" stroke-width="2" fill="none"/>${nodes.join("")}<text x="22" y="288" font-family="Arial, sans-serif" font-size="11" fill="#64748b">MedAtlas AI concept map</text></svg>`;
}

function findConcept(title: string): Concept | undefined {
  const lower = title.toLowerCase();
  return ALL_CONCEPTS.find((concept) => concept.match.some((keyword) => lower.includes(keyword)));
}

const STOCK = {
  brain: "https://images.pexels.com/photos/15410078/pexels-photo-15410078.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  lab: "https://images.pexels.com/photos/7723391/pexels-photo-7723391.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  concept: "https://images.pexels.com/photos/9162030/pexels-photo-9162030.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};

/** Relevant imagery is attached where it genuinely supports the topic. */
function imageMedia(title: string, subjectSlug: string): MediaItem[] {
  const text = `${title} ${subjectSlug}`.toLowerCase();
  if (/heart|cardiac|coronary|valve|infarction|atrial|ventric|circulat|ecg|myocard|brachial|thorax/.test(text)) {
    return [{ kind: "image", url: "/images/heart-diagram.png", caption: "Illustrated heart anatomy — chambers, great vessels and coronary circulation (AI-generated educational diagram)." }];
  }
  if (/brain|neuron|cranial|stroke|seizure|cerebr|synap|mening|spinal|psychiatr|dementia|parkinson/.test(text)) {
    return [{ kind: "image", url: STOCK.brain, caption: "Anatomical brain model for neuroanatomical orientation (illustrative stock image, Pexels)." }];
  }
  if (/histolog|patholog|microbiol|laborator|genetic|cell|biops|culture|stain|immun|hemat|oncolog/.test(text)) {
    return [{ kind: "image", url: STOCK.lab, caption: "Laboratory and anatomical study materials (illustrative stock image, Pexels)." }];
  }
  if (/physiolog|biochem|metabol|enzym|glycol|atp|hormone|endocrin|nutrition|vitamin/.test(text)) {
    return [{ kind: "image", url: STOCK.concept, caption: "Conceptual illustration of integrated body systems (illustrative stock image, Pexels)." }];
  }
  if (["clinical-skills", "emergency-medicine", "public-health"].includes(subjectSlug)) {
    return [{ kind: "image", url: "/images/hero-study.png", caption: "Clinical study and examination setup (AI-generated educational illustration)." }];
  }
  return [];
}



/** Normalises every note so it renders with colour blocks, tones and highlights. */
const SECTION_TONES: NoteTone[] = ["blue", "teal", "green", "violet", "amber", "rose", "slate"];

function enrichSections(sections: NoteSection[]): NoteSection[] {
  return sections.map((section, index) => {
    const tone: NoteTone = section.tone ?? SECTION_TONES[index % SECTION_TONES.length];
    const paragraphs = (section.paragraphs ?? []).filter(Boolean);
    const next: NoteSection = { ...section, tone, paragraphs: [] };
    if (section.blocks?.length) {
      next.blocks = section.blocks;
    } else if (section.bullets?.length) {
      const intro = paragraphs.length ? paragraphs.pop() : undefined;
      next.blocks = [{ title: section.heading, intro, bullets: section.bullets }];
    } else if (paragraphs.length) {
      next.blocks = [{ title: section.heading, bullets: paragraphs }];
    }
    return next;
  });
}

type GenerateInput = {
  title: string;
  subjectSlug: string;
  subjectName: string;
  chapterTitle: string;
  examTags: string[];
  highYield: boolean;
};

function generateContentRaw(input: GenerateInput): GeneratedContent {
  const { title, subjectSlug } = input;
  const sourceBacked = makeSourceNotes(title);
  const lower = title.toLowerCase();

  // The reference example has a dedicated molecular dossier. Keep it limited
  // to sickle-cell topics; a broad keyword must never attach one disease's
  // note to a different diagnosis.
  if (lower.includes("sickle cell")) {
    const dossier = findDossier(title);
    if (dossier) {
      const references: ReferenceLink[] = [
        { title: "Sickle Cell Disease", source: "MedlinePlus · U.S. National Library of Medicine", url: "https://medlineplus.gov/sicklecelldisease.html" },
        { title: "Prevention and Treatment of SCD Complications", source: "Centers for Disease Control and Prevention", url: "https://www.cdc.gov/sickle-cell/about/prevention-and-treatment.html" },
        { title: "Voxelotor: withdrawal notice", source: "MedlinePlus · U.S. National Library of Medicine", url: "https://medlineplus.gov/druginfo/meds/a620011.html" },
        ...(sourceBacked?.references ?? []),
      ];
      return {
        summary: dossier.summary,
        shortNotes: dossier.shortNotes,
        detailedNotes: enrichSections(dossier.detailedNotes),
        tables: dossier.tables ?? [],
        flowcharts: dossier.flowcharts ?? [],
        keyPoints: dossier.keyPoints,
        references: references.filter((item, i, all) => all.findIndex((x) => x.url === item.url) === i),
        media: [],
        questions: sickleQuestions,
        cases: sickleCases,
      };
    }
  }

  const topicDraft = getClinicalDraft(title);
  if (topicDraft && sourceBacked) {
    return {
      ...sourceBacked,
      summary: topicDraft.summary,
      shortNotes: topicDraft.shortNotes,
      detailedNotes: topicDraft.detailedNotes,
      keyPoints: topicDraft.keyPoints,
      references: [...topicDraft.references, ...sourceBacked.references],
    };
  }

  // Source extracts are preferred to broad subject templates or keyword
  // matches. A handful of exact topic titles have genuinely relevant curated
  // practice; unrelated automatically generated questions are omitted.
  if (sourceBacked) {
    const practiceTitles = new Set([
      "myocardial infarction", "acute coronary syndrome overview", "atrial fibrillation",
      "diabetic ketoacidosis", "asthma", "sepsis and septic shock", "acute ischemic stroke",
      "iron deficiency anemia", "tuberculosis", "brachial plexus", "acute appendicitis",
      "preeclampsia and eclampsia",
    ]);
    const exactPractice = practiceTitles.has(lower) ? findConcept(title) : undefined;
    return {
      ...sourceBacked,
      tables: exactPractice?.tables ?? [],
      flowcharts: exactPractice?.flowcharts ?? [],
      questions: exactPractice?.questions ?? [],
      cases: exactPractice?.cases ?? [],
    };
  }

  // Do not manufacture general subject guidance for an unmatched future topic.
  return {
    summary: "A topic-specific source-backed note is not yet available.",
    shortNotes: [],
    detailedNotes: [],
    tables: [],
    flowcharts: [],
    keyPoints: [],
    references: referencesFor(title, subjectSlug),
    media: [],
    questions: [],
    cases: [],
  };
}

export function generateContent(input: GenerateInput): GeneratedContent {
  const completedNotes = completeStudyNotes(generateContentRaw(input), input.title);
  const completedPractice = completePractice(completedNotes, input.title);
  return cleanTextDeep(completedPractice);
}
