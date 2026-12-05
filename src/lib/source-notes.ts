import corpusJson from "@/data/open-medical-corpus.json";
import type { NoteSection, NoteTone, ReferenceLink, ShortNoteBlock } from "@/db/schema";
import type { GeneratedContent } from "@/lib/content";
import { stripDisclaimers } from "@/lib/text-clean";

type SourceSection = { heading: string; paragraphs: string[] };
type Source = {
  source: string;
  title: string;
  url: string;
  license: string;
  version: string;
  sections: SourceSection[];
  kind: "medlineplus" | "medquad" | "wikipedia";
};
type SourceRecord = { sources: Source[]; matchType?: "component" };
type Corpus = { generated: string; records: Record<string, SourceRecord> };
const corpus = corpusJson as unknown as Corpus;

const COLORS: NoteTone[] = ["blue", "teal", "violet", "amber", "rose", "blue", "green", "teal", "violet", "amber"];
const IGNORE_HEADINGS = /^(history|etymology|society|research|references|sources|external links|further reading|see also|notes|gallery|additional images|popular culture|other animals|disclaimer|disclaimers)$/i;
const KEY_HEADINGS = /overview|structure|anatomy|physiology|function|mechanism|pathophysiology|cause|clinical|sign|symptom|diagnos|investigat|treat|management|risk|preven|complication|genetic|regulat|biochem|classification|metaboli|cycle|pharmac|testing|inheritance/i;

/** Keep source sentences intact; do not synthesise clinical claims from fragments. */
function firstSentences(text: string, limit: number, maxLength = 650): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentences = clean.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) ?? [clean];
  let result = "";
  for (const sentence of sentences) {
    const part = sentence.trim();
    if (!part) continue;
    if (result && (`${result} ${part}`.length > maxLength || --limit < 0)) break;
    if (!result && part.length > maxLength) {
      const boundary = part.lastIndexOf(" ", maxLength);
      result = part.slice(0, boundary > 100 ? boundary : maxLength).trimEnd() + "…";
      break;
    }
    result = result ? `${result} ${part}` : part;
    if (limit === 1) break;
  }
  return result || clean.slice(0, maxLength);
}

function compact(text: string): string {
  return text.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

/** Highlight only the literal source title, never an inferred clinical assertion. */
function emphasize(text: string, sourceTitle: string): string {
  const name = sourceTitle.replace(/\s*\([^)]*\)/g, "").trim();
  if (name.length < 5 || name.length > 45 || name.includes("**")) return text;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try {
    return text.replace(new RegExp(`\\b(${escaped})\\b`, "i"), "**$1**");
  } catch {
    return text;
  }
}

function selectSections(source: Source, limit: number): SourceSection[] {
  const all = source.sections.filter((item) => item.paragraphs.some((p) => p.trim().length > 45 && !/\b(voxelotor|oxbryta)\b/i.test(p)) && !IGNORE_HEADINGS.test(item.heading));
  const overview = all.filter((s) => /overview|introduction|summary/i.test(s.heading));
  const core = all.filter((s) => !overview.includes(s) && KEY_HEADINGS.test(s.heading));
  const other = all.filter((s) => !overview.includes(s) && !core.includes(s));
  return [...overview, ...core, ...other].slice(0, limit);
}

function validUrl(url: string): boolean {
  try {
    const hostname = new URL(url).hostname;
    return hostname === "en.wikipedia.org" || hostname === "medlineplus.gov" || hostname.endsWith(".nih.gov") || hostname.endsWith(".cdc.gov") || hostname.endsWith(".cancer.gov");
  } catch { return false; }
}

function referencesFor(sources: Source[], topic: string): ReferenceLink[] {
  const refs: ReferenceLink[] = sources.filter((s) => validUrl(s.url)).map((s) => ({
    title: s.title,
    source: `${s.source} · ${s.license} · ${s.version}`,
    url: s.url,
  }));
  if (sources.some((s) => s.kind === "wikipedia")) {
    refs.push({
      title: "Creative Commons Attribution-ShareAlike 4.0",
      source: "Wikipedia contributors · licence for attributed source extracts",
      url: "https://creativecommons.org/licenses/by-sa/4.0/",
    });
  }
  if (sources.some((s) => s.kind === "medquad")) {
    refs.push({
      title: "A Question-Entailment Approach to Question Answering",
      source: "Ben Abacha & Demner-Fushman · MedQuAD dataset citation · CC BY 4.0",
      url: "https://doi.org/10.1186/s12859-019-3119-4",
      year: "2019",
    });
  }
  refs.push({
    title: `Search NCBI Bookshelf for ${topic}`,
    source: "National Library of Medicine · further reading",
    url: `https://www.ncbi.nlm.nih.gov/books/?term=${encodeURIComponent(topic)}`,
  });
  return refs;
}

export type SourcePassage = {
  heading: string;
  paragraphs: string[];
  sourceTitle: string;
  sourceLabel: string;
  sourceUrl: string;
  kind: Source["kind"];
};

export function hasSourceRecord(title: string): boolean {
  return Boolean(corpus.records[title]);
}

/** Returns cleaned, topic-specific passages used to complete shallow notes. */
export function getSourcePassages(title: string): SourcePassage[] {
  const record = corpus.records[title];
  if (!record) return [];
  return record.sources
    .filter((source) => validUrl(source.url))
    .flatMap((source) => source.sections
      .filter((section) => !IGNORE_HEADINGS.test(section.heading))
      .map((section) => ({
        heading: section.heading,
        paragraphs: section.paragraphs
          .map(compact)
          .map(stripDisclaimers)
          .filter((text) => text.length > 45 && !/\b(voxelotor|oxbryta)\b/i.test(text)),
        sourceTitle: source.title,
        sourceLabel: `${source.source} · ${source.license}`,
        sourceUrl: source.url,
        kind: source.kind,
      }))
      .filter((section) => section.paragraphs.length > 0));
}

/** Extractive study view built from attributed open references. */
export function makeSourceNotes(title: string): GeneratedContent | null {
  const record = corpus.records[title];
  if (!record?.sources.length) return null;
  const sources = record.sources.filter((s) => validUrl(s.url) && s.sections.length > 0);
  if (!sources.length) return null;

  // Prefer a substantive background article, then supplement it with the more
  // recent NLM summary. Component articles retain their individual titles.
  const primary = sources.find((s) => s.kind === "wikipedia") ?? sources.find((s) => s.kind === "medlineplus") ?? sources[0];
  const overview = primary.sections.find((s) => /overview|summary|information/i.test(s.heading)) ?? primary.sections[0];
  const initial = overview?.paragraphs.find((p) => p.trim().length > 45) ?? "";
  const summary = firstSentences(compact(initial), 2, 420);

  const chosen: { source: Source; section: SourceSection }[] = [];
  const used = new Set<string>();
  const take = (source: Source, n: number) => {
    for (const section of selectSections(source, n)) {
      const key = `${source.url}|${section.heading}`;
      if (!used.has(key)) { chosen.push({ source, section }); used.add(key); }
    }
  };

  if (record.matchType === "component") {
    // Preserve at least one section per named component. These remain visibly
    // labelled as components rather than passing for a complete topic review.
    for (const source of sources) take(source, 3);
    // A single component source may have substantial additional detail.
    // Use it rather than truncating that topic to three brief sections.
    if (chosen.length < 7) {
      for (const source of sources) {
        take(source, 8);
        if (chosen.length >= 8) break;
      }
    }
  } else {
    take(primary, 8);
    const nlm = sources.find((s) => s.kind === "medlineplus" && s.url !== primary.url);
    if (nlm) take(nlm, 3);
    if (chosen.length < 5) {
      for (const source of sources) if (source.url !== primary.url) take(source, 3);
    }
  }

  const selected = chosen.slice(0, 11);
  const detailedNotes: NoteSection[] = selected.map(({ source, section }, i) => {
    const paragraphs = section.paragraphs.map(compact)
      // Historical extracts can predate withdrawal of Oxbryta in 2024.
      .filter((p) => p.length > 45 && !/\b(voxelotor|oxbryta)\b/i.test(p))
      .slice(0, 3)
      .map((p) => p.length >= 1790 && !/[.!?][\]"')]*$/.test(p) ? `${p.trimEnd()}…` : p);
    return {
      heading: section.heading,
      tone: COLORS[i % COLORS.length],
      paragraphs: [],
      blocks: [{
        title: source.title,
        bullets: paragraphs.map((p) => emphasize(p, source.title)),
      }],
      sourceLabel: `${source.source} · ${source.license}`,
      sourceUrl: source.url,
    };
  });

  const quickCandidates = selected.filter(({ section }) => section.paragraphs.some((p) => p.length > 65));
  const shortNotes: ShortNoteBlock[] = quickCandidates.slice(0, 7).map(({ source, section }, i) => {
    const bullets = section.paragraphs.slice(0, 3)
      .map((p) => emphasize(firstSentences(compact(p), 2, 420), source.title))
      .filter((p) => p.length > 40);
    return {
      heading: section.heading,
      tone: COLORS[i % COLORS.length],
      bullets,
      sourceLabel: `${source.source} · ${source.license}`,
      sourceUrl: source.url,
    };
  }).filter((section) => section.bullets.length > 0);

  const keyPoints = shortNotes.flatMap((section) => section.bullets.slice(0, 1)).slice(0, 5);
  return {
    summary,
    shortNotes,
    detailedNotes,
    tables: [],
    flowcharts: [],
    keyPoints,
    references: referencesFor(sources, title),
    media: [],
    questions: [],
    cases: [],
  };
}

export function sourceMatchType(title: string): "direct" | "component" | "missing" {
  const record = corpus.records[title];
  return !record ? "missing" : record.matchType === "component" ? "component" : "direct";
}
