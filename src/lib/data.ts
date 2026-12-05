import { db } from "@/db";
import {
  bookmarks,
  chapters,
  clinicalCases,
  notes,
  questions,
  quizAttempts,
  studyEvents,
  subjects,
  subscriptions,
  topicProgress,
  topics,
} from "@/db/schema";
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export async function getLibrary() {
  await ensureSeeded();
  return db.select().from(subjects).orderBy(asc(subjects.sortOrder));
}

export async function getLibraryStats() {
  await ensureSeeded();
  const [topicCount] = await db.select({ value: sql<number>`count(*)::int` }).from(topics);
  const [questionCount] = await db.select({ value: sql<number>`count(*)::int` }).from(questions);
  const [noteCount] = await db.select({ value: sql<number>`count(*)::int` }).from(notes);
  const [caseCount] = await db.select({ value: sql<number>`count(*)::int` }).from(clinicalCases);
  return {
    subjects: (await db.select({ value: sql<number>`count(*)::int` }).from(subjects))[0].value,
    topics: topicCount.value,
    questions: questionCount.value,
    notes: noteCount.value,
    cases: caseCount.value,
  };
}

export async function getSubject(slug: string) {
  await ensureSeeded();
  const subjectRows = await db.select().from(subjects).where(eq(subjects.slug, slug)).limit(1);
  if (!subjectRows.length) return null;
  const subject = subjectRows[0];
  const chapterRows = await db.select().from(chapters).where(eq(chapters.subjectId, subject.id)).orderBy(asc(chapters.sortOrder));
  const topicRows = await db.select().from(topics).where(eq(topics.subjectId, subject.id)).orderBy(asc(topics.sortOrder));
  return { subject, chapters: chapterRows, topics: topicRows };
}

export async function getTopic(subjectSlug: string, topicSlug: string) {
  await ensureSeeded();
  const subjectRows = await db.select().from(subjects).where(eq(subjects.slug, subjectSlug)).limit(1);
  if (!subjectRows.length) return null;
  const subject = subjectRows[0];
  const topicRows = await db
    .select()
    .from(topics)
    .where(and(eq(topics.subjectId, subject.id), eq(topics.slug, topicSlug)))
    .limit(1);
  if (!topicRows.length) return null;
  const topic = topicRows[0];
  const [note] = await db.select().from(notes).where(eq(notes.topicId, topic.id)).limit(1);
  const chapterRows = await db.select().from(chapters).where(eq(chapters.id, topic.chapterId)).limit(1);
  const questionRows = await db.select().from(questions).where(eq(questions.topicId, topic.id)).orderBy(asc(questions.id));
  const caseRows = await db.select().from(clinicalCases).where(eq(clinicalCases.topicId, topic.id)).orderBy(asc(clinicalCases.id));
  const siblingRows = await db
    .select({ id: topics.id, title: topics.title, slug: topics.slug, chapterId: topics.chapterId })
    .from(topics)
    .where(eq(topics.chapterId, topic.chapterId))
    .orderBy(asc(topics.sortOrder));
  const previous = (await db.select({ slug: topics.slug, title: topics.title }).from(topics).where(and(eq(topics.subjectId, subject.id), sql`${topics.sortOrder} < ${topic.sortOrder}`)).orderBy(desc(topics.sortOrder)).limit(1))[0];
  const next = (await db.select({ slug: topics.slug, title: topics.title }).from(topics).where(and(eq(topics.subjectId, subject.id), sql`${topics.sortOrder} > ${topic.sortOrder}`)).orderBy(asc(topics.sortOrder)).limit(1))[0];
  return { subject, topic, chapter: chapterRows[0], note, questions: questionRows, cases: caseRows, siblings: siblingRows, previous, next };
}

export async function searchLibrary(query: string, limit = 60) {
  await ensureSeeded();
  const term = `%${query}%`;
  const rows = await db
    .select({
      id: topics.id,
      title: topics.title,
      slug: topics.slug,
      system: topics.system,
      highYield: topics.highYield,
      subjectName: subjects.name,
      subjectSlug: subjects.slug,
      subjectIcon: subjects.icon,
      subjectColor: subjects.color,
      summary: notes.summary,
    })
    .from(topics)
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .leftJoin(notes, eq(notes.topicId, topics.id))
    .where(or(ilike(topics.title, term), ilike(notes.summary, term), ilike(subjects.name, term), ilike(topics.system, term)))
    .orderBy(desc(topics.highYield), asc(topics.title))
    .limit(limit);
  return rows;
}

export async function getFeaturedTopics(limit = 8) {
  await ensureSeeded();
  const rows = await db
    .select({
      id: topics.id,
      title: topics.title,
      slug: topics.slug,
      system: topics.system,
      highYield: topics.highYield,
      subjectName: subjects.name,
      subjectSlug: subjects.slug,
      subjectIcon: subjects.icon,
      subjectColor: subjects.color,
      summary: notes.summary,
    })
    .from(topics)
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .innerJoin(notes, eq(notes.topicId, topics.id))
    .where(eq(topics.highYield, true))
    .orderBy(asc(topics.id))
    .limit(limit);
  return rows;
}

export async function getQuestionBank(options: { subjectSlug?: string; exam?: string; limit?: number } = {}) {
  await ensureSeeded();
  const limit = options.limit ?? 30;
  const conditions = [];
  if (options.subjectSlug) {
    const subject = (await db.select({ id: subjects.id }).from(subjects).where(eq(subjects.slug, options.subjectSlug)).limit(1))[0];
    if (!subject) return [];
    conditions.push(eq(topics.subjectId, subject.id));
  }
  return db
    .select({
      id: questions.id,
      stem: questions.stem,
      options: questions.options,
      correctIndex: questions.correctIndex,
      explanation: questions.explanation,
      whyWrong: questions.whyWrong,
      exam: questions.exam,
      difficulty: questions.difficulty,
      blooms: questions.blooms,
      topicTitle: topics.title,
      topicSlug: topics.slug,
      subjectName: subjects.name,
      subjectSlug: subjects.slug,
    })
    .from(questions)
    .innerJoin(topics, eq(questions.topicId, topics.id))
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(sql`random()`)
    .limit(limit);
}

export async function getCaseLibrary(limit = 24) {
  await ensureSeeded();
  return db
    .select({
      id: clinicalCases.id,
      title: clinicalCases.title,
      vignette: clinicalCases.vignette,
      findings: clinicalCases.findings,
      answer: clinicalCases.answer,
      learningPoints: clinicalCases.learningPoints,
      topicTitle: topics.title,
      topicSlug: topics.slug,
      subjectName: subjects.name,
      subjectSlug: subjects.slug,
    })
    .from(clinicalCases)
    .innerJoin(topics, eq(clinicalCases.topicId, topics.id))
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .orderBy(asc(clinicalCases.id))
    .limit(limit);
}

export async function getDashboard(learnerId: string) {
  await ensureSeeded();
  if (!learnerId) return { completed: 0, bookmarked: [], attempts: [], events: [], subscription: null, streak: 0 };
  const [completed] = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(topicProgress)
    .where(and(eq(topicProgress.learnerId, learnerId), eq(topicProgress.completed, true)));
  const bookmarked = await db
    .select({ topicId: bookmarks.topicId, topicTitle: topics.title, topicSlug: topics.slug, subjectSlug: subjects.slug, subjectName: subjects.name, createdAt: bookmarks.createdAt })
    .from(bookmarks)
    .innerJoin(topics, eq(bookmarks.topicId, topics.id))
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .where(eq(bookmarks.learnerId, learnerId))
    .orderBy(desc(bookmarks.createdAt))
    .limit(30);
  const attempts = await db.select().from(quizAttempts).where(eq(quizAttempts.learnerId, learnerId)).orderBy(desc(quizAttempts.createdAt)).limit(20);
  const events = await db.select().from(studyEvents).where(eq(studyEvents.learnerId, learnerId)).orderBy(desc(studyEvents.createdAt)).limit(60);
  const subscription = (await db.select().from(subscriptions).where(eq(subscriptions.learnerId, learnerId)).orderBy(desc(subscriptions.createdAt)).limit(1))[0] ?? null;
  const days = new Set(events.map((event) => event.createdAt.toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { completed: completed.value, bookmarked, attempts, events: events.slice(0, 14), subscription, streak };
}

export async function getTopicTitles(ids: number[]) {
  if (!ids.length) return [];
  await ensureSeeded();
  return db.select({ id: topics.id, title: topics.title, slug: topics.slug }).from(topics).where(inArray(topics.id, ids));
}
