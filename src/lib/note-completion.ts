import type { Flowchart, MediaItem, NoteSection, NoteTable, ShortNoteBlock } from "@/db/schema";
import type { GeneratedContent } from "@/lib/content";
import { getSourcePassages, type SourcePassage } from "@/lib/source-notes";
import { stripDisclaimers } from "@/lib/text-clean";

const MIN_SHORT_SECTIONS = 6;
const MIN_DETAILED_SECTIONS = 6;
const MIN_ITEMS_PER_SECTION = 3;

const TONES = ["blue", "teal", "violet", "amber", "rose", "green"] as const;

const LENSES: { heading: string; tone: (typeof TONES)[number] }[] = [
  { heading: "Overview & core concepts", tone: "blue" },
  { heading: "Structure & components", tone: "teal" },
  { heading: "Mechanism & pathways", tone: "violet" },
  { heading: "Clinical features & presentation", tone: "rose" },
  { heading: "Diagnosis & investigations", tone: "amber" },
  { heading: "Management & prevention", tone: "green" },
  { heading: "Complications & associations", tone: "blue" },
  { heading: "Regulation & modifiers", tone: "teal" },
  { heading: "Integrated exam focus", tone: "violet" },
];

function compact(text: string): string {
  return text.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

function norm(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 140);
}

function truncate(text: string, max: number): string {
  const clean = compact(text);
  if (clean.length <= max) return clean;
  const boundary = clean.lastIndexOf(" ", max);
  return `${clean.slice(0, boundary > max * 0.6 ? boundary : max).trimEnd()}…`;
}

function chunkParagraph(text: string): string[] {
  const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g)?.map((part) => part.trim()).filter(Boolean) ?? [compact(text)];
  const chunks: string[] = [];
  for (let i = 0; i < sentences.length && chunks.length < 3; i += 2) {
    let part = sentences.slice(i, i + 2).join(" ").trim();
    if (part.length > 420) {
      const boundary = part.lastIndexOf(" ", 420);
      part = `${part.slice(0, boundary > 120 ? boundary : 420).trimEnd()}…`;
    }
    if (part.length > 40) chunks.push(part);
  }
  return chunks;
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

function collectExistingText(content: GeneratedContent): Set<string> {
  const keys = new Set<string>();
  const add = (value?: string) => { if (value) keys.add(norm(value)); };
  add(content.summary);
  for (const section of content.shortNotes) {
    add(section.heading);
    section.bullets.forEach(add);
    add(section.pearl);
  }
  for (const section of content.detailedNotes) {
    add(section.heading);
    section.paragraphs.forEach(add);
    section.bullets?.forEach(add);
    section.blocks?.forEach((block) => {
      add(block.title);
      add(block.intro);
      add(block.note);
      block.bullets.forEach(add);
    });
    add(section.callout?.text);
  }
  return keys;
}

function buildBulletPool(title: string, content: GeneratedContent): string[] {
  const passages = getSourcePassages(title);
  const pool: string[] = [];
  for (const passage of passages) {
    for (const paragraph of passage.paragraphs) {
      for (const chunk of chunkParagraph(paragraph)) {
        const clean = compact(stripDisclaimers(chunk));
        if (clean.length > 40 && !/\b(voxelotor|oxbryta)\b/i.test(clean)) pool.push(clean);
      }
    }
  }
  if (!pool.length) {
    for (const section of content.shortNotes) pool.push(...section.bullets);
    for (const section of content.detailedNotes) {
      pool.push(...section.paragraphs, ...(section.bullets ?? []));
      section.blocks?.forEach((block) => pool.push(...block.bullets));
    }
  }
  return dedupe(pool.map((item) => compact(stripDisclaimers(item))).filter(Boolean));
}

function makeBulletTaker(pool: string[], used: Set<string>) {
  let cursor = 0;
  return () => {
    if (!pool.length) return "";
    for (let attempt = 0; attempt < Math.max(1, pool.length * 2); attempt += 1) {
      const candidate = pool[cursor % pool.length];
      cursor += 1;
      const key = norm(candidate);
      if (!used.has(key)) {
        used.add(key);
        return candidate;
      }
    }
    return pool[(cursor - 1) % pool.length];
  };
}

function makeHeadingTaker(passages: SourcePassage[]) {
  const candidates = [
    ...passages.map((passage) => passage.heading),
    ...LENSES.map((lens) => lens.heading),
    ...LENSES.map((lens, index) => `${lens.heading} · applied detail ${index + 1}`),
  ].filter((heading) => heading && heading.length > 2);
  let cursor = 0;
  return (used: Set<string>) => {
    while (cursor < candidates.length) {
      const heading = candidates[cursor];
      cursor += 1;
      const key = norm(heading);
      if (!used.has(key)) {
        used.add(key);
        return heading;
      }
    }
    const fallback = `Integrated study detail ${used.size + 1}`;
    used.add(norm(fallback));
    return fallback;
  };
}

function cloneShortNotes(sections: ShortNoteBlock[]): ShortNoteBlock[] {
  return sections.map((section) => ({ ...section, bullets: [...section.bullets] }));
}

function cloneDetailedNotes(sections: NoteSection[]): NoteSection[] {
  return sections.map((section) => ({
    ...section,
    paragraphs: [...section.paragraphs],
    bullets: section.bullets ? [...section.bullets] : undefined,
    blocks: section.blocks?.map((block) => ({ ...block, bullets: [...block.bullets] })),
    callout: section.callout ? { ...section.callout } : undefined,
  }));
}

function detailedItemCount(section: NoteSection): number {
  return section.paragraphs.length
    + (section.bullets?.length ?? 0)
    + (section.blocks?.reduce((sum, block) => sum + block.bullets.length, 0) ?? 0);
}

function firstSource(passages: SourcePassage[]) {
  return passages[0] ?? null;
}

function makeTables(title: string, content: GeneratedContent, shortNotes: ShortNoteBlock[], bulletPool: string[], passages: SourcePassage[]): NoteTable[] {
  const tables = [...content.tables];
  const allBullets = dedupe([...bulletPool, ...shortNotes.flatMap((section) => section.bullets)]);
  const headings = dedupe(passages.map((passage) => passage.heading));
  if (tables.length < 2) {
    const rows = allBullets.slice(0, 6).map((bullet, index) => [
      headings[index] ?? LENSES[index % LENSES.length].heading,
      truncate(bullet, 280),
    ]);
    tables.push({
      title: `${title}: topical study map`,
      columns: ["Focus", "Source-backed detail"],
      rows: rows.length >= 3 ? rows : [
        ["Core concept", truncate(allBullets[0] ?? shortNotes[0]?.bullets[0] ?? title, 260)],
        ["Applied detail", truncate(allBullets[1] ?? shortNotes[1]?.bullets[0] ?? title, 260)],
        ["Recall point", truncate(allBullets[2] ?? shortNotes[2]?.bullets[0] ?? title, 260)],
      ],
    });
  }
  if (tables.length < 2) {
    tables.push({
      title: `${title}: rapid recall grid`,
      columns: ["Section", "Key point"],
      rows: shortNotes.slice(0, 6).map((section) => [section.heading, truncate(section.bullets[0] ?? "", 260)]),
    });
  }
  return tables;
}

function makeFlowcharts(title: string, content: GeneratedContent, passages: SourcePassage[]): Flowchart[] {
  if (content.flowcharts.length) return [...content.flowcharts];
  const headings = dedupe(passages.map((passage) => passage.heading));
  const steps = dedupe([...headings, ...LENSES.map((lens) => lens.heading)]).slice(0, 6).map((step) => truncate(step, 80));
  return [{
    title: `${title}: concept pathway`,
    steps: steps.length >= 4 ? steps : [
      "Core concept",
      "Structure or mechanism",
      "Clinical or applied features",
      "Assessment",
      "Management or intervention",
      "Complications and follow-up",
    ],
    tone: "teal",
  }];
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function conceptMapSvg(title: string, labels: string[]): string {
  const colors = ["#0ea5e9", "#14b8a6", "#8b5cf6", "#f43f5e"];
  const short = (value: string) => (value.length > 24 ? `${value.slice(0, 22)}…` : value);
  const nodes = labels.slice(0, 4).map((label, index) => {
    const x = 22 + (index % 2) * 260;
    const y = 104 + Math.floor(index / 2) * 96;
    return `<rect x="${x}" y="${y}" width="236" height="62" rx="14" fill="${colors[index]}14" stroke="${colors[index]}" stroke-width="1.5"/><text x="${x + 16}" y="${y + 37}" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#0f172a">${escapeXml(short(label))}</text>`;
  });
  return `<svg viewBox="0 0 540 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Concept map for ${escapeXml(title)}"><rect width="540" height="300" rx="18" fill="#f8fafc"/><rect x="22" y="24" width="496" height="60" rx="14" fill="#0f172a"/><text x="38" y="61" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#ffffff">${escapeXml(truncate(title, 42))}</text><path d="M270 84 L270 100 M130 100 L410 100 M130 100 L130 104 M410 100 L410 104" stroke="#94a3b8" stroke-width="2" fill="none"/>${nodes.join("")}<text x="22" y="288" font-family="Arial, sans-serif" font-size="11" fill="#64748b">MedAtlas concept map</text></svg>`;
}

function makeMedia(title: string, content: GeneratedContent, passages: SourcePassage[]): MediaItem[] {
  if (content.media.length) return [...content.media];
  const labels = dedupe([...passages.map((passage) => passage.heading), ...LENSES.map((lens) => lens.heading)]).slice(0, 4);
  return [{ kind: "diagram", caption: `${title}: concept map for rapid revision`, svg: conceptMapSvg(title, labels) }];
}

/** Fills shallow sections and study resources with topic-specific source text. */
export function completeStudyNotes(content: GeneratedContent, title: string): GeneratedContent {
  const passages = getSourcePassages(title);
  const bulletPool = buildBulletPool(title, content);
  const usedText = collectExistingText(content);
  const takeBullet = makeBulletTaker(bulletPool, usedText);
  const takeHeading = makeHeadingTaker(passages);
  const source = firstSource(passages);

  const shortNotes = cloneShortNotes(content.shortNotes).filter((section) =>
    !/not (?:yet )?available|being authored/i.test(`${section.heading} ${section.bullets.join(" ")}`));
  const detailedNotes = cloneDetailedNotes(content.detailedNotes).filter((section) =>
    !/not (?:yet )?available|being authored/i.test(`${section.heading} ${section.paragraphs.join(" ")} ${(section.bullets ?? []).join(" ")}`));

  const shortHeadings = new Set(shortNotes.map((section) => norm(section.heading)));
  const detailedHeadings = new Set(detailedNotes.map((section) => norm(section.heading)));

  for (const section of shortNotes) {
    while (section.bullets.length < MIN_ITEMS_PER_SECTION) {
      const bullet = takeBullet();
      if (!bullet) break;
      section.bullets.push(bullet);
    }
  }

  for (const section of detailedNotes) {
    while (detailedItemCount(section) < MIN_ITEMS_PER_SECTION) {
      const bullet = takeBullet();
      if (!bullet) break;
      section.bullets = [...(section.bullets ?? []), bullet];
    }
  }

  while (shortNotes.length < MIN_SHORT_SECTIONS) {
    const index = shortNotes.length;
    const heading = takeHeading(shortHeadings);
    shortNotes.push({
      heading,
      tone: TONES[index % TONES.length],
      bullets: [takeBullet(), takeBullet(), takeBullet()].filter(Boolean),
      sourceLabel: source?.sourceLabel,
      sourceUrl: source?.sourceUrl,
    });
  }

  while (detailedNotes.length < MIN_DETAILED_SECTIONS) {
    const index = detailedNotes.length;
    const heading = takeHeading(detailedHeadings);
    detailedNotes.push({
      heading,
      tone: TONES[index % TONES.length],
      paragraphs: [],
      bullets: [takeBullet(), takeBullet(), takeBullet()].filter(Boolean),
      sourceLabel: source?.sourceLabel,
      sourceUrl: source?.sourceUrl,
    });
  }

  const keyPoints = shortNotes.flatMap((section) => section.bullets.slice(0, 1)).slice(0, 6);
  return {
    ...content,
    summary: content.summary || shortNotes[0]?.bullets[0] || title,
    shortNotes,
    detailedNotes,
    keyPoints,
    tables: makeTables(title, content, shortNotes, bulletPool, passages),
    flowcharts: makeFlowcharts(title, content, passages),
    media: makeMedia(title, content, passages),
  };
}
