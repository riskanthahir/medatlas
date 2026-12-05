import type { CaseSeed, QuestionSeed } from "@/lib/content";

export const sickleQuestions: QuestionSeed[] = [
  {
    stem: "A student is reviewing the molecular basis of sickle cell anaemia. Which change produces the haemoglobin S β-globin chain?",
    options: [
      "Glutamate is replaced by valine at position 6",
      "Valine is replaced by glutamate at position 6",
      "A lysine is deleted from the α-globin chain",
      "A premature stop codon prevents all β-globin synthesis",
      "The haem iron is permanently oxidised to Fe³⁺",
    ],
    correctIndex: 0,
    explanation: "The classic HBB missense variant changes the sixth amino acid of β-globin from negatively charged glutamate to hydrophobic valine. Deoxygenated HbS then forms abnormal intermolecular contacts and polymers.",
    whyWrong: [
      "The direction is glutamate to valine, not the reverse.",
      "Sickle haemoglobin is a β-globin variant, not an α-chain deletion.",
      "Absent or reduced β-chain synthesis is characteristic of β-thalassaemia, not the HbS substitution.",
      "Fe³⁺ is associated with methaemoglobin; it is not the primary sickle-cell defect.",
    ],
    exam: "USMLE Step 1 / NEET PG / MBBS",
    difficulty: "Core",
    blooms: "Molecular mechanism",
  },
  {
    stem: "Which factor most directly inhibits polymer formation by reducing intermolecular contacts between deoxygenated HbS molecules?",
    options: ["Fetal haemoglobin", "Red-cell dehydration", "Low oxygen tension", "Acidosis", "High intracellular HbS concentration"],
    correctIndex: 0,
    explanation: "Fetal haemoglobin (HbF, α₂γ₂) inhibits HbS polymerisation because its γ chains do not participate in the same polymer contacts. Higher HbF is generally associated with milder disease; hydroxyurea increases HbF.",
    whyWrong: [
      "Dehydration raises intracellular haemoglobin concentration and promotes polymerisation.",
      "Low oxygen tension increases the deoxygenated fraction of HbS.",
      "Acidosis favours oxygen unloading and can promote sickling.",
      "Higher intracellular HbS concentration increases the likelihood of nucleation.",
    ],
    exam: "USMLE Step 1 / NEET PG",
    difficulty: "Intermediate",
    blooms: "Mechanism",
  },
  {
    stem: "A child with HbSS presents with a sudden fall in haemoglobin after a viral illness. Reticulocytes are markedly reduced. Which complication best explains these findings?",
    options: ["Parvovirus B19-associated aplastic crisis", "An uncomplicated vaso-occlusive pain episode", "Iron overload from transfusion", "Acute pulmonary embolism", "Hereditary persistence of fetal haemoglobin"],
    correctIndex: 0,
    explanation: "Parvovirus B19 can transiently suppress erythroid precursors. Because red-cell survival is already shortened in HbSS, temporary marrow suppression causes a rapid fall in haemoglobin with reticulocytopenia.",
    whyWrong: [
      "An isolated pain crisis does not usually explain profound reticulocytopenia.",
      "Iron overload causes chronic organ injury and does not explain an abrupt marrow arrest.",
      "Pulmonary embolism does not account for an abrupt fall in reticulocyte production.",
      "Higher fetal haemoglobin is generally protective against sickling.",
    ],
    exam: "USMLE Step 2 / AMC / PLAB",
    difficulty: "Intermediate",
    blooms: "Clinical application",
  },
];

export const sickleCases: CaseSeed[] = [{
  title: "Case: acute anaemia after a viral illness",
  vignette: "A 9-year-old with haemoglobin SS disease is brought to clinic with fatigue and pallor after a febrile viral illness. Her haemoglobin has fallen substantially from her usual baseline and the reticulocyte count is very low. She has no new pulmonary infiltrate or evidence of acute bleeding.",
  findings: ["HbSS with shortened red-cell survival", "Abrupt fall from baseline haemoglobin", "Marked reticulocytopenia after a viral illness"],
  question: "What is the most likely complication, and what should be assessed next?",
  answer: "Suspect a transient aplastic crisis, often associated with parvovirus B19. Assess haemodynamic stability, confirm the blood count and reticulocyte count, and involve the haematology team; transfusion may be required depending on severity.",
  reasoning: "Haemolysis normally drives a compensatory reticulocytosis in sickle cell disease. A very low reticulocyte count during a sudden haemoglobin fall points instead to temporary suppression of red-cell production.",
  learningPoints: ["Compare the haemoglobin with the patient's own baseline.", "Reticulocytopenia helps distinguish marrow suppression from uncomplicated haemolysis.", "Parvovirus B19 targets erythroid progenitor cells.", "Escalate symptomatic or severe anaemia promptly."],
}];
