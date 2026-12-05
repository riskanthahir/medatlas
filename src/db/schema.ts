import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export type ShortNoteBlock = {
  heading: string;
  bullets: string[];
  pearl?: string;
  tone?: NoteTone;
  sourceLabel?: string;
  sourceUrl?: string;
};

export type NoteTable = {
  title: string;
  columns: string[];
  rows: string[][];
  note?: string;
};

export type NoteTone = "blue" | "teal" | "green" | "violet" | "amber" | "rose" | "slate";

export type NoteBlock = {
  title: string;
  intro?: string;
  bullets: string[];
  note?: string;
};

export type NoteSection = {
  heading: string;
  tone?: NoteTone;
  paragraphs: string[];
  bullets?: string[];
  blocks?: NoteBlock[];
  sourceLabel?: string;
  sourceUrl?: string;
  callout?: { label: string; text: string; tone?: "info" | "warn" | "exam" };
};


export type Flowchart = {
  title: string;
  steps: string[];
  tone?: "teal" | "blue" | "violet" | "rose";
};

export type ReferenceLink = {
  title: string;
  source: string;
  url: string;
  year?: string;
};

export type MediaItem = {
  kind: "diagram" | "image" | "chart";
  caption: string;
  url?: string;
  svg?: string;
};

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  chapterCount: integer("chapter_count").notNull().default(0),
  topicCount: integer("topic_count").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const topics = pgTable(
  "topics",
  {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  chapterId: integer("chapter_id").notNull().references(() => chapters.id, { onDelete: "cascade" }),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  overview: text("overview").notNull(),
  system: text("system").notNull(),
  difficulty: text("difficulty").notNull().default("Core"),
  highYield: boolean("high_yield").notNull().default(false),
  examTags: jsonb("exam_tags").$type<string[]>().notNull(),
  minutes: integer("minutes").notNull().default(8),
  sortOrder: integer("sort_order").notNull(),
  },
  (table) => [uniqueIndex("topics_subject_slug_idx").on(table.subjectId, table.slug)],
);

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id").notNull().unique().references(() => topics.id, { onDelete: "cascade" }),
  summary: text("summary").notNull(),
  shortNotes: jsonb("short_notes").$type<ShortNoteBlock[]>().notNull(),
  detailedNotes: jsonb("detailed_notes").$type<NoteSection[]>().notNull(),
  tables: jsonb("tables").$type<NoteTable[]>().notNull(),
  flowcharts: jsonb("flowcharts").$type<Flowchart[]>().notNull(),
  keyPoints: jsonb("key_points").$type<string[]>().notNull(),
  references: jsonb("references").$type<ReferenceLink[]>().notNull(),
  media: jsonb("media").$type<MediaItem[]>().notNull(),
  generatedBy: text("generated_by").notNull().default("MedAtlas AI knowledge pipeline"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  key: text("key").notNull().unique(),
  stem: text("stem").notNull(),
  options: jsonb("options").$type<string[]>().notNull(),
  correctIndex: integer("correct_index").notNull(),
  explanation: text("explanation").notNull(),
  whyWrong: jsonb("why_wrong").$type<string[]>().notNull(),
  exam: text("exam").notNull(),
  difficulty: text("difficulty").notNull(),
  blooms: text("blooms").notNull(),
});

export const clinicalCases = pgTable("clinical_cases", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
  key: text("key").notNull().unique(),
  title: text("title").notNull(),
  vignette: text("vignette").notNull(),
  findings: jsonb("findings").$type<string[]>().notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  reasoning: text("reasoning").notNull(),
  learningPoints: jsonb("learning_points").$type<string[]>().notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  learnerId: text("learner_id").notNull(),
  plan: text("plan").notNull(),
  billing: text("billing").notNull(),
  amount: integer("amount").notNull(),
  offerCode: text("offer_code").notNull().default(""),
  discount: integer("discount").notNull().default(0),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  type: text("type").notNull(),
  value: integer("value").notNull(),
  maxUses: integer("max_uses").notNull().default(1000),
  used: integer("used").notNull().default(0),
  expiresAt: timestamp("expires_at"),
  active: boolean("active").notNull().default(true),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const bookmarks = pgTable(
  "bookmarks",
  {
    id: serial("id").primaryKey(),
    learnerId: text("learner_id").notNull(),
    topicId: integer("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("bookmarks_learner_topic_idx").on(table.learnerId, table.topicId)],
);

export const topicProgress = pgTable(
  "topic_progress",
  {
    id: serial("id").primaryKey(),
    learnerId: text("learner_id").notNull(),
    topicId: integer("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
    completed: boolean("completed").notNull().default(true),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [uniqueIndex("progress_learner_topic_idx").on(table.learnerId, table.topicId)],
);

export const quizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  learnerId: text("learner_id").notNull(),
  topicId: integer("topic_id").references(() => topics.id, { onDelete: "set null" }),
  scope: text("scope").notNull().default("topic"),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  answers: jsonb("answers").$type<number[]>().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const studyEvents = pgTable("study_events", {
  id: serial("id").primaryKey(),
  learnerId: text("learner_id").notNull(),
  kind: text("kind").notNull(),
  topicId: integer("topic_id").references(() => topics.id, { onDelete: "set null" }),
  minutes: integer("minutes").notNull().default(5),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
