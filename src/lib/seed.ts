import { db } from "@/db";
import { chapters, clinicalCases, notes, questions, subjects, topics } from "@/db/schema";
import { SUBJECT_SEEDS, slugify, type SubjectSeed } from "@/lib/catalog";
import { generateContent } from "@/lib/content";
import { sourceMatchType } from "@/lib/source-notes";
import { inArray, sql } from "drizzle-orm";

const CONTENT_VERSION = "MedAtlas source notes v11 · 20 questions";
const EXAMS = ["USMLE Step 1", "USMLE Step 2 CK", "PLAB / MLA", "AMC MCQ", "NEET PG", "MRCP Part 1", "MBBS / Med School"];
const HIGH_YIELD_WORDS = ["myocardial", "sepsis", "stroke", "diabetes", "asthma", "shock", "anemia", "cancer", "tuberculosis", "pneumonia", "appendicitis", "preeclampsia", "meningitis", "hemorrhage", "cardiac arrest", "sickle", "glomerul", "acidosis", "hyperkalemia", "brachial", "circle of willis", "vitamin b12", "glycolysis", "iron deficiency", "pulmonary embolism", "hypothyroidism", "malaria"];

type TopicPlan = {
  subject: SubjectSeed;
  chapterTitle: string;
  title: string;
  slug: string;
  index: number;
};

function buildPlan(): TopicPlan[] {
  const plan: TopicPlan[] = [];
  for (const subject of SUBJECT_SEEDS) {
    const used = new Set<string>();
    for (const chapter of subject.chapters) {
      for (const title of chapter.topics) {
        const base = slugify(title) || "topic";
        let slug = base;
        let suffix = 2;
        while (used.has(slug)) slug = `${base}-${suffix++}`;
        used.add(slug);
        plan.push({ subject, chapterTitle: chapter.title, title, slug, index: plan.length });
      }
    }
  }
  return plan;
}

const PLAN = buildPlan();
const topicKey = (item: TopicPlan) => `${item.subject.slug}:${item.slug}`;

async function insertInBatches<T>(rows: T[], size: number, insert: (batch: T[]) => Promise<unknown>) {
  for (let i = 0; i < rows.length; i += size) await insert(rows.slice(i, i + size));
}

async function runSeed() {
  // Serialize bootstrap across Next.js workers; never reset learner tables.
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(719481232)`);
    await insertInBatches(
      SUBJECT_SEEDS.map((subject, index) => ({
        slug: subject.slug, name: subject.name, category: subject.category,
        description: subject.description, icon: subject.icon, color: subject.color,
        chapterCount: subject.chapters.length,
        topicCount: subject.chapters.reduce((sum, chapter) => sum + chapter.topics.length, 0),
        sortOrder: index,
      })),
      100,
      (batch) => tx.insert(subjects).values(batch).onConflictDoNothing(),
    );
    const subjectRows = await tx.select({ id: subjects.id, slug: subjects.slug }).from(subjects);
    const subjectIds = new Map(subjectRows.map((row) => [row.slug, row.id]));

    const chapterRows = SUBJECT_SEEDS.flatMap((subject) => subject.chapters.map((chapter, index) => ({
      subjectId: subjectIds.get(subject.slug)!, slug: `${subject.slug}-${slugify(chapter.title)}`,
      title: chapter.title, summary: chapter.summary, sortOrder: index,
    })));
    await insertInBatches(chapterRows, 100, (batch) => tx.insert(chapters).values(batch).onConflictDoNothing());
    const chapterIds = new Map((await tx.select({ id: chapters.id, slug: chapters.slug }).from(chapters)).map((row) => [row.slug, row.id]));

    const topicRows = PLAN.map((item) => ({
      subjectId: subjectIds.get(item.subject.slug)!,
      chapterId: chapterIds.get(`${item.subject.slug}-${slugify(item.chapterTitle)}`)!,
      slug: item.slug, title: item.title,
      overview: `${item.title} · ${item.subject.name}`,
      system: item.chapterTitle,
      difficulty: item.index % 7 === 0 ? "Advanced" : item.index % 3 === 0 ? "Intermediate" : "Core",
      highYield: HIGH_YIELD_WORDS.some((word) => item.title.toLowerCase().includes(word)),
      examTags: [EXAMS[item.index % EXAMS.length], EXAMS[(item.index + 3) % EXAMS.length], EXAMS[(item.index + 5) % EXAMS.length]],
      minutes: 6 + (item.index % 5) * 2, sortOrder: item.index,
    }));
    await insertInBatches(topicRows, 80, (batch) => tx.insert(topics).values(batch).onConflictDoNothing());
    const storedTopics = await tx.select({ id: topics.id, slug: topics.slug, subjectId: topics.subjectId }).from(topics);
    const subjectSlugById = new Map(subjectRows.map((row) => [row.id, row.slug]));
    const topicIds = new Map(storedTopics.map((row) => [`${subjectSlugById.get(row.subjectId)}:${row.slug}`, row.id]));
    const existingNotes = new Map((await tx.select({ topicId: notes.topicId, generatedBy: notes.generatedBy }).from(notes)).map((row) => [row.topicId, row.generatedBy]));

    const changed: { item: TopicPlan; id: number; content: ReturnType<typeof generateContent>; version: string }[] = [];
    for (const item of PLAN) {
      const id = topicIds.get(topicKey(item));
      if (!id) continue;
      const version = `${CONTENT_VERSION} · ${sourceMatchType(item.title)}`;
      const previous = existingNotes.get(id);
      // Preserve explicitly hand-edited data should an editor add it later.
      if (previous === version || previous?.startsWith("manual:")) continue;
      changed.push({ item, id, version, content: generateContent({
        title: item.title, subjectSlug: item.subject.slug, subjectName: item.subject.name,
        chapterTitle: item.chapterTitle, examTags: [EXAMS[item.index % EXAMS.length]], highYield: false,
      }) });
    }

    const noteRows = changed.map(({ id, version, content }) => ({
      topicId: id, summary: content.summary, shortNotes: content.shortNotes,
      detailedNotes: content.detailedNotes, tables: content.tables, flowcharts: content.flowcharts,
      keyPoints: content.keyPoints, references: content.references, media: content.media,
      generatedBy: version,
    }));
    await insertInBatches(noteRows, 35, (batch) => tx.insert(notes).values(batch).onConflictDoUpdate({
      target: notes.topicId,
      set: {
        summary: sql`excluded.summary`, shortNotes: sql`excluded.short_notes`,
        detailedNotes: sql`excluded.detailed_notes`, tables: sql`excluded.tables`,
        flowcharts: sql`excluded.flowcharts`, keyPoints: sql`excluded.key_points`,
        references: sql`excluded."references"`, media: sql`excluded.media`,
        generatedBy: sql`excluded.generated_by`, updatedAt: sql`now()`,
      },
    }));

    if (changed.length) {
      // Remove only earlier seed-generated questions/cases for changed topics.
      // Manually added questions and all learner attempts are left untouched.
      const prefixes = new Map(changed.map(({ item, id }) => [id, `${item.subject.slug}-${item.slug}`]));
      const changedIds = changed.map(({ id }) => id);
      const oldQuestions = await tx.select({ key: questions.key, topicId: questions.topicId }).from(questions).where(inArray(questions.topicId, changedIds));
      const oldCases = await tx.select({ key: clinicalCases.key, topicId: clinicalCases.topicId }).from(clinicalCases).where(inArray(clinicalCases.topicId, changedIds));
      const generated = (key: string, prefix: string | undefined, marker: string) => {
        if (!prefix || !key.startsWith(`${prefix}-${marker}`)) return false;
        return /^\d+$/.test(key.slice(`${prefix}-${marker}`.length));
      };
      const qKeys = oldQuestions.filter((row) => generated(row.key, prefixes.get(row.topicId), "q")).map((row) => row.key);
      const cKeys = oldCases.filter((row) => generated(row.key, prefixes.get(row.topicId), "c")).map((row) => row.key);
      await insertInBatches(qKeys, 200, (batch) => tx.delete(questions).where(inArray(questions.key, batch)));
      await insertInBatches(cKeys, 200, (batch) => tx.delete(clinicalCases).where(inArray(clinicalCases.key, batch)));

      const questionRows = changed.flatMap(({ item, id, content }) => content.questions.map((question, index) => ({
        topicId: id, key: `${item.subject.slug}-${item.slug}-q${index + 1}`,
        stem: question.stem, options: question.options, correctIndex: question.correctIndex,
        explanation: question.explanation, whyWrong: question.whyWrong,
        exam: question.exam, difficulty: question.difficulty, blooms: question.blooms,
      })));
      const caseRows = changed.flatMap(({ item, id, content }) => content.cases.map((entry, index) => ({
        topicId: id, key: `${item.subject.slug}-${item.slug}-c${index + 1}`,
        title: entry.title, vignette: entry.vignette, findings: entry.findings,
        question: entry.question, answer: entry.answer, reasoning: entry.reasoning,
        learningPoints: entry.learningPoints,
      })));
      await insertInBatches(questionRows, 80, (batch) => tx.insert(questions).values(batch).onConflictDoNothing());
      await insertInBatches(caseRows, 80, (batch) => tx.insert(clinicalCases).values(batch).onConflictDoNothing());
    }
  });
}

let seedPromise: Promise<void> | null = null;
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) seedPromise = runSeed().catch((error) => { seedPromise = null; throw error; });
  return seedPromise;
}
