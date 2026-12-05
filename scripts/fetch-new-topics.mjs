// Fetch open-reference (Wikipedia, CC BY-SA) sections for newly added catalog
// topics and merge them into the local source corpus so the note pipeline can
// generate full notes for them. Run: node scripts/fetch-new-topics.mjs
import { readFileSync, writeFileSync } from "node:fs";

const CORPUS = "src/data/open-medical-corpus.json";
const UA = "Mozilla/5.0 (X11; Linux x86_64) MedAtlasResearch/1.0 (educational content pipeline; contact: support@medatlas.app)";

const MAP = {
  // Forensic Medicine & Toxicology
  "Medicolegal autopsy": "Autopsy",
  "Postmortem changes": "Putrefaction",
  "Time of death estimation": "Time of death",
  "Medicolegal death certificates": "Death certificate",
  "Fingerprint and DNA identification": "Forensic DNA profiling",
  "Death categories: homicide, suicide, accident": "Manner of death",
  "Abusive head trauma": "Abusive head trauma",
  "Forensic assessment of burns": "Burn",
  "Fractures and medicolegal findings": "Bone fracture",
  "Sexual assault: medicolegal examination": "Sexual assault",
  "Defensive wounds": "Defensive wound",
  "Wound age and scarring": "Scarring",
  "Alcohol toxicity and BAC interpretation": "Alcohol toxicity",
  "Opioid toxicity": "Opioid",
  "Organophosphate poisoning": "Organophosphate",
  "Carbon monoxide poisoning": "Carbon monoxide poisoning",
  "Drug of abuse screening": "Drug test",
  "Therapeutic drug monitoring": "Therapeutic drug monitoring",
  // Nutrition & Dietetics
  "Protein and amino acid requirements": "Dietary protein",
  "Carbohydrates and dietary fiber": "Dietary fiber",
  "Dietary fats and lipid intake": "Dietary fat",
  "Energy balance and basal metabolic rate": "Basal metabolic rate",
  "Iron and anemia prevention": "Iron deficiency",
  "Vitamin D and bone health": "Vitamin D",
  "Vitamin A and vision": "Vitamin A deficiency",
  "Zinc and immune function": "Zinc deficiency",
  "Calcium and phosphorus in diet": "Calcium",
  "Folate, B12 and one-carbon nutrition": "Vitamin B12 deficiency",
  "Malnutrition screening and scoring": "Malnutrition",
  "Tube feeding and enteral nutrition": "Enteral nutrition",
  "Parenteral nutrition": "Parenteral nutrition",
  "Clinical nutrition in critical illness": "Clinical nutrition",
  "Obesity and dietary weight management": "Obesity",
  "Nutrition in pregnancy and lactation": "Nutrition in pregnancy",
  "Pediatric nutrition": "Pediatric nutrition",
  // Palliative & Supportive Care
  "Palliative care principles": "Palliative care",
  "Pain assessment and management": "Pain management",
  "Opioid prescribing in palliative care": "Palliative use of opioids",
  "Breathlessness in palliative care": "Dyspnea",
  "Nausea and vomiting in palliative care": "Nausea and vomiting",
  "Constipation in palliative care": "Constipation",
  "Delirium at end of life": "Delirium",
  "Fatigue and anorexia in palliative care": "Cachexia",
  "End-of-life communication": "End-of-life care",
  "Advance directives and goals of care": "Advance directive",
  "Death and bereavement support": "Bereavement",
  // Anticancer Drugs (Pharmacology)
  "Antimetabolites": "Antimetabolite",
  "Alkylating agents": "Alkylating agent",
  "Antitumor antibiotics and taxanes": "Antitumor antibiotic",
  "Monoclonal antibodies and targeted therapy": "Monoclonal antibody",
  "Chemotherapy toxicity and management": "Chemotherapy",
  // Brain Tumors & Raised Intracranial Pressure (Neurology)
  "Raised intracranial pressure and herniation": "Intracranial hypertension",
  "Metastatic brain tumors": "Brain metastasis",
  "Gliomas and primary brain tumors": "Glioma",
  "Meningioma": "Meningioma",
  "Hydrocephalus": "Hydrocephalus",
  // Appended topics in existing subjects
  "Non-alcoholic fatty liver disease": "Non-alcoholic fatty liver disease",
  "Esophageal varices and portal hypertension bleeding": "Esophageal varices",
  "Functional dyspepsia": "Functional dyspepsia",
  "Drowning": "Drowning",
  "Electrical injury": "Electrical injury",
  "Hospital-acquired infections": "Hospital-acquired infection",
  "Molar pregnancy and trophoblastic disease": "Hydatidiform mole",
  "Leprosy": "Leprosy",
  "Neurodegenerative disease pathology": "Neurodegenerative disease",
  "Splenomegaly: clinical approach": "Splenomegaly",
  "Injury and road traffic accident control": "Injury control",
  "Obstetric anaesthesia": "Obstetric anesthesia",
};

const SKIP_SECTIONS = /^(see also|references|further reading|notes|bibliography|external links|in other projects|citations|sources)$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(params) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&${params}`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${params.slice(0, 80)}`);
  return res.json();
}

async function extractFor(wikiTitle) {
  const data = await api(
    `prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&titles=${encodeURIComponent(wikiTitle)}`,
  );
  const page = Object.values(data?.query?.pages ?? {})[0];
  if (page?.extract) return { title: page.title, text: page.extract };
  // Fallback: search for the closest article.
  const search = await api(`list=search&srsearch=${encodeURIComponent(wikiTitle)}&srlimit=5`);
  const hit = (search?.query?.search ?? [])[0];
  if (!hit?.title) throw new Error(`no article found for "${wikiTitle}"`);
  const data2 = await api(
    `prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&titles=${encodeURIComponent(hit.title)}`,
  );
  const page2 = Object.values(data2?.query?.pages ?? {})[0];
  if (!page2?.extract) throw new Error(`empty extract for "${hit.title}"`);
  return { title: page2.title, text: page2.extract };
}

function parseSections(text) {
  const sections = [];
  let heading = "Overview";
  let paragraphs = [];
  const flush = () => {
    if (paragraphs.length) sections.push({ heading, paragraphs });
    paragraphs = [];
  };
  for (const rawLine of text.split("\n")) {
    const line = rawLine.replace(/\[\d+\]|\[citation[^\]]*\]|\[update\]|\[who\?\]/gi, "").trim();
    const headingMatch = line.match(/^(={1,6})\s*(.+?)\s*\1\s*$/);
    if (headingMatch) {
      flush();
      heading = headingMatch[2];
      if (SKIP_SECTIONS.test(heading)) heading = "__SKIP__";
      continue;
    }
    if (heading === "__SKIP__") continue;
    if (!line || line.length < 40) continue;
    if (/^(https?:\/\/|file:|category:)/i.test(line)) continue;
    if (/\|/.test(line) && line.includes("|--")) continue; // tables
    if (line.startsWith("*") || line.startsWith("#")) {
      const item = line.replace(/^[*#]\s+/, "").replace(/\{\{[^\}]*\}\}/g, "").trim();
      if (item.length >= 40) paragraphs.push(item.slice(0, 600));
      continue;
    }
    paragraphs.push(line.slice(0, 600));
    if (paragraphs.length >= 10) flush();
  }
  flush();
  return sections.filter((s) => s.heading !== "__SKIP__").slice(0, 14);
}

const corpus = JSON.parse(readFileSync(CORPUS, "utf8"));
corpus.records ??= {};

let ok = 0;
const failures = [];
for (const [topic, wikiTitle] of Object.entries(MAP)) {
  if (corpus.records[topic]?.sources?.length) {
    console.log(`skip (present) ${topic}`);
    ok += 1;
    continue;
  }
  try {
    const { title, text } = await extractFor(wikiTitle);
    const sections = parseSections(text);
    if (!sections.length) throw new Error("no usable sections");
    const encoded = title.replace(/ /g, "_");
    corpus.records[topic] = {
      matchType: "direct",
      sources: [
        {
          source: "Wikipedia contributors · open reference extract",
          title,
          url: `https://en.wikipedia.org/wiki/${encoded}`,
          license: "CC BY-SA 4.0",
          version: "retrieved 2026",
          kind: "wikipedia",
          sections,
        },
      ],
    };
    ok += 1;
    console.log(`ok (${sections.length} sections) ${topic} <- ${title}`);
  } catch (err) {
    failures.push(`${topic} <- ${wikiTitle}: ${err.message}`);
    console.log(`FAIL ${topic} <- ${wikiTitle}: ${err.message}`);
  }
  await sleep(300);
}

writeFileSync(CORPUS, JSON.stringify(corpus));
console.log(`\ndone: ${ok}/${Object.keys(MAP).length} topics have source records; failures: ${failures.length}`);
if (failures.length) console.log(failures.join("\n"));
