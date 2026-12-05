import type { CaseSeed, GeneratedContent, QuestionSeed } from "@/lib/content";
import { SUBJECT_SEEDS } from "@/lib/catalog";
import { IMPORTANT_TERMS } from "@/lib/highlight-terms";
import { getSourcePassages } from "@/lib/source-notes";
import { stripDisclaimers } from "@/lib/text-clean";

const MIN_QUESTIONS = 20;
const MIN_CASES = 3;

function compact(text: string): string {
  return text.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

function plainText(text: string): string {
  return compact(stripDisclaimers(text.replace(/\*\*/g, "").replace(/==/g, "").replace(/^›\s*/, "")));
}

function truncate(text: string, max: number): string {
  const clean = plainText(text);
  if (clean.length <= max) return clean;
  const boundary = clean.lastIndexOf(" ", max);
  return `${clean.slice(0, boundary > max * 0.6 ? boundary : max).trimEnd()}…`;
}

function norm(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function dedupe(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = norm(value);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function hash(value: string): number {
  let result = 0;
  for (let i = 0; i < value.length; i += 1) result = (result * 31 + value.charCodeAt(i)) >>> 0;
  return result;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// High-quality Fisher–Yates so the correct answer lands uniformly at any of
// the four positions (not biased toward the first option).
function seededShuffle<T>(items: T[], seed: string): T[] {
  const result = [...items];
  const rand = mulberry32(hash(seed) || 1);
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function descriptiveHeading(heading: string): boolean {
  return heading.length > 3 && heading.length < 90 &&
    !/^(overview|introduction|summary|references|external links|further reading|see also|notes|history|etymology|society|research|gallery|additional images|popular culture|other animals|disclaimer|disclaimers)$/i.test(heading);
}

const ALL_TOPIC_TITLES = Array.from(new Set(
  SUBJECT_SEEDS.flatMap((subject) => subject.chapters.flatMap((chapter) => chapter.topics)),
));
const SAMPLE_TOPICS = ALL_TOPIC_TITLES.filter((_, index) => index % 7 === 0).slice(0, 170);

const CROSS_TOPIC_BANK = dedupe(
  SAMPLE_TOPICS.flatMap((topic) =>
    getSourcePassages(topic)
      .flatMap((passage) => passage.paragraphs)
      .slice(0, 3)
      .map((paragraph) => truncate(paragraph, 190))
      .filter((text) => text.length > 60),
  ),
).slice(0, 2400);

const CROSS_TOPIC_HEADINGS = dedupe(
  SAMPLE_TOPICS.flatMap((topic) => getSourcePassages(topic).map((passage) => passage.heading))
    .filter(descriptiveHeading),
).slice(0, 1100);

function topicStatements(title: string, content: GeneratedContent): string[] {
  const source = getSourcePassages(title)
    .flatMap((passage) => passage.paragraphs)
    .map((paragraph) => truncate(paragraph, 260))
    .filter((text) => text.length > 50);
  const existing = [
    ...content.shortNotes.flatMap((section) => section.bullets),
    ...content.detailedNotes.flatMap((section) => [
      ...section.paragraphs,
      ...(section.bullets ?? []),
      ...(section.blocks?.flatMap((block) => block.bullets) ?? []),
    ]),
  ].map((text) => truncate(text, 260)).filter((text) => text.length > 50);
  return dedupe([...source, ...existing]).slice(0, 48);
}

function topicHeadings(title: string, content: GeneratedContent): string[] {
  const source = getSourcePassages(title).map((passage) => passage.heading).filter(descriptiveHeading);
  const notes = [
    ...content.shortNotes.map((section) => section.heading),
    ...content.detailedNotes.map((section) => section.heading),
  ].filter(descriptiveHeading);
  return dedupe([...source, ...notes]).slice(0, 32);
}

function keyTerms(title: string, statements: string[]): { present: string[]; absent: string[] } {
  const termList = dedupe(IMPORTANT_TERMS.map((term) => term.trim()).filter(Boolean));
  const sourceText = statements.join(" ").toLowerCase();
  const present = termList.filter((term) => sourceText.includes(term.toLowerCase()));
  const titleWords = title.split(/[^A-Za-z0-9]+/).filter((word) => word.length > 4).map((word) => word[0].toUpperCase() + word.slice(1));
  const fallback = dedupe([...present, ...titleWords, title]);
  const absent = termList.filter((term) => !sourceText.includes(term.toLowerCase()) && !fallback.includes(term));
  return {
    present: fallback.length >= 3 ? fallback : [...fallback, "clinical assessment", "source-linked review"],
    absent,
  };
}

function unrelatedStatements(title: string, statements: string[], count: number, seed: string): string[] {
  const titleLower = title.toLowerCase();
  const used = new Set(statements.map(norm));
  const currentText = statements.join(" ").toLowerCase();
  const pool = CROSS_TOPIC_BANK.filter((statement) => {
    const lower = statement.toLowerCase();
    return !lower.includes(titleLower)
      && !used.has(norm(statement))
      && !currentText.includes(lower.slice(0, 80));
  });
  const chosen: string[] = [];
  for (const candidate of seededShuffle(pool, seed)) {
    if (!chosen.includes(candidate)) chosen.push(candidate);
    if (chosen.length >= count) break;
  }
  for (const candidate of CROSS_TOPIC_BANK) {
    if (chosen.length >= count) break;
    if (!chosen.includes(candidate) && !used.has(norm(candidate))) chosen.push(candidate);
  }
  return chosen.slice(0, count);
}

function unrelatedHeadings(current: string[], count: number, seed: string): string[] {
  const currentKeys = new Set(current.map(norm));
  const pool = CROSS_TOPIC_HEADINGS.filter((heading) => !currentKeys.has(norm(heading)));
  const chosen = seededShuffle(pool, seed).slice(0, count);
  for (const heading of CROSS_TOPIC_HEADINGS) {
    if (chosen.length >= count) break;
    if (!currentKeys.has(norm(heading)) && !chosen.includes(heading)) chosen.push(heading);
  }
  return chosen.slice(0, count);
}

function unrelatedTerms(absent: string[], count: number, seed: string): string[] {
  const chosen = seededShuffle(absent, seed).slice(0, count);
  for (const raw of IMPORTANT_TERMS) {
    if (chosen.length >= count) break;
    const term = raw.trim();
    if (term && !absent.includes(term) && !chosen.includes(term)) chosen.push(term);
  }
  return chosen.slice(0, count);
}

function buildOptions(correct: string, distractors: string[], seed: string): { options: string[]; wrong: string[] } {
  const candidates = dedupe([...distractors, ...CROSS_TOPIC_BANK, ...IMPORTANT_TERMS.map((term) => term.trim())])
    .filter((option) => option && option !== correct);
  const wrong: string[] = [];
  for (const option of candidates) {
    if (wrong.length >= 3) break;
    wrong.push(option);
  }
  while (wrong.length < 3) wrong.push(`Not supported by the source notes for ${correct.slice(0, 40)}`);
  const options = seededShuffle([correct, ...wrong], seed);
  return { options, wrong };
}

type QuestionSpec = {
  stem: string;
  correct: string;
  distractors: string[];
  explanation: string;
  whyWrong: string;
  difficulty: string;
  blooms: string;
};

function makeQuestion(spec: QuestionSpec, seed: string): QuestionSeed {
  const { options, wrong } = buildOptions(spec.correct, spec.distractors, seed);
  const correctIndex = Math.max(0, options.indexOf(spec.correct));
  return {
    stem: spec.stem,
    options,
    correctIndex,
    explanation: spec.explanation,
    whyWrong: wrong.map((option) => `${spec.whyWrong} “${truncate(option, 120)}”`),
    exam: "USMLE / PLAB / AMC / NEET PG",
    difficulty: spec.difficulty,
    blooms: spec.blooms,
  };
}

function questionSpecs(title: string, statements: string[], headings: string[], terms: string[], absent: string[]): QuestionSpec[] {
  const specs: QuestionSpec[] = [];
  const s = (index: number) => statements.length
    ? statements[index % statements.length]
    : `${title} is covered in the source notes.`;
  const h = (index: number) => headings.length ? headings[index % headings.length] : "Core concepts";
  const t = (index: number) => terms.length ? terms[index % terms.length] : title;
  const statementDistractors = (index: number) => unrelatedStatements(title, statements, 3, `${title}-statements-${index}`);
  const termDistractors = (index: number, count: number) => unrelatedTerms(absent, count, `${title}-terms-${index}`);
  const headingDistractors = (index: number) => unrelatedHeadings(headings, 3, `${title}-headings-${index}`);

  const add = (
    stem: string,
    correct: string,
    distractors: string[],
    explanation: string,
    whyWrong: string,
    difficulty: string,
    blooms: string,
  ) => {
    const number = specs.length + 1;
    specs.push({
      stem: `${stem} · review ${number}`,
      correct,
      distractors,
      explanation,
      whyWrong,
      difficulty,
      blooms,
    });
  };

  for (let i = 0; i < 8; i += 1) {
    add(
      `Which statement about ${title} is supported by the source notes?`,
      s(i),
      statementDistractors(i + 1),
      `This statement appears in the source-linked notes for ${title}. The other options belong to unrelated library topics.`,
      "This statement is not from the source notes for this topic:",
      i < 3 ? "Core" : i < 6 ? "Intermediate" : "Advanced",
      i % 2 === 0 ? "Recall" : "Source interpretation",
    );
  }

  for (let i = 0; i < 4; i += 1) {
    const correct = t(i);
    add(
      `Which high-yield term is most directly associated with ${title}?`,
      correct,
      termDistractors(i + 1, 3),
      `The source notes for ${title} explicitly include ${correct}. The other options are not key terms for this topic.`,
      "This term is not a key term in this topic's source notes:",
      i < 2 ? "Core" : "Intermediate",
      "Term recognition",
    );
  }

  for (let i = 0; i < 3; i += 1) {
    const correct = h(i);
    add(
      `Which focus area is covered in the source notes on ${title}?`,
      correct,
      headingDistractors(i + 1),
      `${correct} is one of the source sections used to build the ${title} notes. The other headings come from unrelated topics.`,
      "This heading is not a source section for this topic:",
      "Intermediate",
      "Source interpretation",
    );
  }

  for (let i = 0; i < 2; i += 1) {
    const a = t(i * 2);
    const b = t(i * 2 + 1);
    const c = t(i * 2 + 2);
    const d = t(i * 2 + 3);
    const td = termDistractors(i + 10, 4);
    add(
      `Which term pair is most relevant to ${title}?`,
      `${a} + ${b}`,
      [
        `${td[0] ?? "Incidence"} + ${td[1] ?? "Prevalence"}`,
        `${c} + ${td[2] ?? "Kaplan-Meier"}`,
        `${d} + ${td[3] ?? "Wilson criteria"}`,
      ],
      `Both ${a} and ${b} appear in or directly frame the source material for ${title}. The other pairs are unrelated to this topic.`,
      "This term pair is not supported by this topic's source notes:",
      "Advanced",
      "Applied recall",
    );
  }

  for (let i = 0; i < 3; i += 1) {
    add(
      `Which source-linked detail should be considered when revising ${title}?`,
      s(8 + i),
      statementDistractors(20 + i),
      `This point is drawn from the ${title} source passages and complements the short and detailed notes. The other options are from different topics.`,
      "This point is not supported by the source notes for this topic:",
      "Advanced",
      "Integration",
    );
  }

  return specs;
}

function caseBuckets(title: string, statements: string[]): Record<string, string[]> {
  const passages = getSourcePassages(title);
  const collect = (pattern: RegExp) => dedupe(
    passages
      .filter((passage) => pattern.test(passage.heading))
      .flatMap((passage) => passage.paragraphs)
      .map((paragraph) => truncate(paragraph, 260))
      .filter((text) => text.length > 50),
  );
  const clinical = collect(/clinical|presentation|symptom|sign|feature|manifest|association/i);
  const diagnosis = collect(/diagnos|investigat|test|imaging|laboratory|assessment|evaluation/i);
  const management = collect(/treat|management|therapy|prevention|prognosis|outcome|follow/i);
  const complications = collect(/complication|risk|adverse|sequel|prognosis/i);
  const rotate = (offset: number) => statements.length
    ? [...statements.slice(offset % statements.length), ...statements.slice(0, offset % statements.length)]
    : statements;
  return {
    presentation: clinical.length >= 3 ? clinical : diagnosis.length >= 3 ? diagnosis : rotate(0),
    management: management.length >= 3 ? management : rotate(2),
    complications: complications.length >= 3 ? complications : rotate(4),
  };
}

function makeCase(title: string, index: number, label: string, question: string, bullets: string[], terms: string[]): CaseSeed {
  const [a, b, c, d] = [
    bullets[0] ?? `${title} is described in the source notes.`,
    bullets[1] ?? `The notes outline key concepts associated with ${title}.`,
    bullets[2] ?? `The notes link ${terms[0] ?? title} to this topic.`,
    bullets[3] ?? `Review the short and detailed notes for additional context.`,
  ];
  return {
    title: `${label}: ${title}`,
    vignette: `A case-linked study scenario on ${title} highlights these source findings: “${truncate(a, 220)}” and “${truncate(b, 220)}”.`,
    findings: [truncate(a, 180), truncate(b, 180), truncate(c, 180)],
    question,
    answer: `The source-linked answer is: ${truncate(a, 260)}`,
    reasoning: `${truncate(c, 320)} ${truncate(d, 320)}`,
    learningPoints: [a, b, c, d].map((item) => truncate(item, 180)),
  };
}

function caseSpecs(title: string, statements: string[], terms: string[]): CaseSeed[] {
  const buckets = caseBuckets(title, statements);
  const primary = terms[0] ?? title;
  return [
    makeCase(
      title,
      1,
      "Presentation and assessment case",
      `Which concept best links the findings to ${title}?`,
      buckets.presentation,
      [primary, terms[1] ?? "clinical assessment"],
    ),
    makeCase(
      title,
      2,
      "Management and prevention case",
      `Which management or prevention detail is most consistent with ${title}?`,
      buckets.management,
      [primary, terms[2] ?? "management"],
    ),
    makeCase(
      title,
      3,
      "Complications and follow-up case",
      `Which associated factor or complication should be considered for ${title}?`,
      buckets.complications,
      [primary, terms[3] ?? "follow-up"],
    ),
  ];
}

/** Ensures every topic has substantial source-linked practice material. */
export function completePractice(content: GeneratedContent, title: string): GeneratedContent {
  const questions: QuestionSeed[] = [...content.questions];
  const cases: CaseSeed[] = [...content.cases];

  const statements = topicStatements(title, content);
  const headings = topicHeadings(title, content);
  const { present, absent } = keyTerms(title, statements);
  const specs = questionSpecs(title, statements, headings, present, absent);
  const caseSeeds = caseSpecs(title, statements, present);

  const existingStems = new Set(questions.map((question) => norm(question.stem)));
  let specIndex = 0;
  while (specIndex < specs.length) {
    const spec = specs[specIndex];
    specIndex += 1;
    if (existingStems.has(norm(spec.stem))) continue;
    existingStems.add(norm(spec.stem));
    questions.push(makeQuestion(spec, `${title}-question-${specIndex}`));
  }

  const existingCaseTitles = new Set(cases.map((item) => norm(item.title)));
  let caseIndex = 0;
  while (caseIndex < caseSeeds.length) {
    const item = caseSeeds[caseIndex];
    caseIndex += 1;
    if (existingCaseTitles.has(norm(item.title))) continue;
    existingCaseTitles.add(norm(item.title));
    cases.push(item);
  }

  // Curated items are preserved; every topic receives at least twenty
  // generated questions and all three generated case angles.
  return { ...content, questions, cases };
}
