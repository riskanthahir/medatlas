// Fetch Wikipedia content for every catalog topic that does not already have
// sourced content in the corpus. Run:  npx tsx scripts/fetch-all-topics.ts
// Idempotent: skips topics that already have a corpus record.
import { readFileSync, writeFileSync } from "node:fs";
import { SUBJECT_SEEDS } from "@/lib/catalog";

const UA = "MedAtlasStudy/1.0 (educational open-source medical study library; contact: support@medatlas.app)";
const API = "https://en.wikipedia.org/w/api.php";
const CONCURRENCY = 3;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function queryVariants(title: string): string[] {
  const variants = [title];
  const stop = /\b(the|of|and|in|with|for|to|on|a|an|its|its)\b/gi;
  const stripped = title.replace(stop, " ").replace(/\s+/g, " ").trim();
  if (stripped && stripped !== title) variants.push(stripped);
  const noColon = title.split("::")[0].trim();
  if (noColon && noColon !== title) variants.push(noColon);
  return [...new Set(variants)];
}

function collectTopics(): { slug: string; title: string }[] {
  const out: { slug: string; title: string }[] = [];
  for (const s of SUBJECT_SEEDS) for (const c of s.chapters) for (const t of c.topics) out.push({ slug: `${s.slug}:${t}`, title: t });
  return out;
}

async function wikiExtract(title: string): Promise<{ title: string; paragraphs: string[] } | null> {
  const url = `${API}?action=query&format=json&formatversion=2&prop=extracts&explaintext=1&redirects=1&exsectionformat=plain&exintro=1&titles=${encodeURIComponent(title)}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { query?: { normalized?: { from: string; to: string }[]; pages?: Array<{ title: string; extract?: string }> } };
      const norm = data.query?.normalized?.[0]?.to ?? title;
      const page = data.query?.pages?.[0];
      const extract = page?.extract?.trim();
      if (!extract || extract.length < 80) return null;
      const paragraphs = extract
        .split(/\n+/)
        .map((p) => p.replace(/\s+/g, " ").trim())
        .filter((p) => p.length > 40);
      if (!paragraphs.length) return null;
      return { title: norm, paragraphs: paragraphs.slice(0, 10) };
    } catch (err) {
      if (attempt === 2) return null;
      await sleep(700 * (attempt + 1));
    }
  }
  return null;
}

async function searchThenFetch(title: string): Promise<{ title: string; paragraphs: string[] } | null> {
  for (const variant of queryVariants(title)) {
    const direct = await wikiExtract(variant);
    if (direct) return direct;
  }
  // Fallback: search for the closest article and fetch its intro.
  for (const variant of queryVariants(title)) {
    const surl = `${API}?action=query&format=json&formatversion=2&list=search&srsearch=${encodeURIComponent(variant)}&srlimit=3`;
    try {
      const res = await fetch(surl, { headers: { "User-Agent": UA } });
      if (res.ok) {
        const data = (await res.json()) as { query?: { search?: { title: string }[] } };
        const first = data.query?.search?.[0]?.title;
        if (first) {
          const found = await wikiExtract(first);
          if (found) return found;
        }
      }
    } catch { /* ignore */ }
    await sleep(250);
  }
  return null;
}

async function main() {
  // Load existing corpus to skip already-sourced topics.
  const corpusPath = "src/data/open-medical-corpus.json";
  const corpus = JSON.parse(readFileSync(corpusPath, "utf8")) as { records: Record<string, { sources?: unknown[] }> };
  const existing = new Set(Object.keys(corpus.records));
  const topics = collectTopics();
  const missing = topics.filter((t) => !existing.has(t.title));
  console.log(`total=${topics.length} existing=${existing.size} to-fetch=${missing.length}`);

  let fetched = 0;
  let failed = 0;
  for (let i = 0; i < missing.length; i += CONCURRENCY) {
    const batch = missing.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map((t) => searchThenFetch(t.title)));
    results.forEach((result, idx) => {
      const topic = batch[idx];
      if (result) {
        corpus.records[topic.title] = {
          sources: [
            {
              source: "Wikipedia contributors · open reference extract",
              title: result.title,
              url: `https://en.wikipedia.org/wiki/${encodeURIComponent(result.title.replace(/ /g, "_"))}`,
              license: "CC BY-SA 4.0",
              version: "retrieved 2026",
              kind: "wikipedia",
              sections: [{ heading: "Overview", paragraphs: result.paragraphs }],
            },
          ],
        };
        fetched++;
      } else {
        failed++;
      }
    });
    if ((i / CONCURRENCY) % 10 === 0) console.log(`progress ${Math.min(i + CONCURRENCY, missing.length)}/${missing.length} fetched=${fetched} failed=${failed}`);
    await sleep(500);
  }

  writeFileSync(corpusPath, JSON.stringify(corpus));
  console.log(`DONE fetched=${fetched} failed=${failed} total-records=${Object.keys(corpus.records).length}`);
}

main().catch((err) => { console.error(err); process.exit(1); });
