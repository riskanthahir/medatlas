import Link from "next/link";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { EXAM_TRACKS } from "@/lib/catalog";
import { getLibrary, searchLibrary } from "@/lib/data";

export const dynamic = "force-dynamic";

type Params = { searchParams: Promise<{ q?: string }> };

const POPULAR = ["Myocardial infarction", "Diabetes mellitus", "Asthma", "Sepsis", "Brachial plexus", "Vitamin B12", "Preeclampsia", "Gluconeogenesis", "Stroke", "Tuberculosis", "Hypothyroidism", "Acute appendicitis"];

export default async function SearchPage({ searchParams }: Params) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const [results, subjects] = await Promise.all([query ? searchLibrary(query, 100) : Promise.resolve([]), getLibrary()]);
  const subjectMatches = query ? subjects.filter((subject) => `${subject.name} ${subject.description}`.toLowerCase().includes(query.toLowerCase())) : [];

  return (
    <div className="mint-bg min-h-screen">
      <section className="container-page pb-8 pt-12">
        <h1 className="text-center text-[clamp(2rem,4.4vw,3rem)] font-extrabold tracking-tight">Search the <span className="text-gradient">medical library</span></h1>
        <p className="mt-2 text-center text-[14px] text-slate-500">Topics, conditions, mechanisms, subjects and exam concepts.</p>
        <form action="/search" method="get" className="mx-auto mt-7 flex h-13 max-w-2xl items-center gap-3 rounded-full border border-slate-200 bg-white px-5 py-1.5 shadow-sm focus-within:border-teal-400">
          <Search size={18} className="text-slate-400" />
          <input name="q" defaultValue={query} autoFocus placeholder="e.g. diabetic ketoacidosis, circle of Willis, CURB-65..." className="w-full bg-transparent py-2 text-[14px] outline-none" />
          <button className="rounded-full bg-[#0d1b2a] px-5 py-2.5 text-[12px] font-bold text-white">Search</button>
        </form>
        {!query ? (
          <div className="mx-auto mt-7 max-w-3xl">
            <p className="mb-3 text-center text-[12px] font-bold uppercase tracking-wide text-slate-400">Popular searches</p>
            <div className="flex flex-wrap justify-center gap-2">
              {POPULAR.map((term) => <Link key={term} href={`/search?q=${encodeURIComponent(term)}`} className="rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:border-teal-300 hover:text-teal-700">{term}</Link>)}
            </div>
          </div>
        ) : null}
      </section>

      {query ? (
        <section className="container-page pb-16">
          <p className="mb-5 text-[13px] font-semibold text-slate-500">{results.length} topic results for <strong className="text-slate-800">&ldquo;{query}&rdquo;</strong></p>
          {subjectMatches.length ? (
            <div className="mb-7">
              <h2 className="mb-3 text-[15px] font-extrabold">Matching subjects</h2>
              <div className="flex flex-wrap gap-2">
                {subjectMatches.map((subject) => <Link key={subject.id} href={`/library/${subject.slug}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[12px] font-bold hover:border-teal-300"><span>{subject.icon}</span>{subject.name}<span className="text-slate-400">{subject.topicCount} topics</span></Link>)}
              </div>
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((result) => (
              <Link key={result.id} href={`/library/${result.subjectSlug}/${result.slug}`} className="soft-card group p-4 transition hover:-translate-y-0.5 hover:border-teal-200">
                <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-wide" style={{ color: result.subjectColor }}>{result.subjectIcon} {result.subjectName}{result.highYield ? <Sparkles size={12} className="ml-auto text-amber-500" /> : null}</div>
                <h3 className="mt-2 text-[14px] font-extrabold group-hover:text-teal-700">{result.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-5 text-slate-500">{result.summary}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600">Open notes <ArrowRight size={12} /></span>
              </Link>
            ))}
          </div>
          {!results.length && !subjectMatches.length ? (
            <div className="soft-card p-12 text-center">
              <p className="text-[15px] font-bold">No results found</p>
              <p className="mt-2 text-[12.5px] text-slate-500">Try a broader term, or browse the library by subject.</p>
              <Link href="/library" className="mt-5 inline-flex rounded-full bg-teal-500 px-5 py-2.5 text-[12.5px] font-bold text-white">Browse library</Link>
            </div>
          ) : null}
        </section>
      ) : (
        <section className="container-page pb-16">
          <h2 className="mb-4 text-center text-[18px] font-extrabold">Browse by exam track</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXAM_TRACKS.map((track) => (
              <Link key={track.id} href="/library" className="soft-card flex items-center justify-between p-4 hover:border-teal-200">
                <div><span className="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold text-white" style={{ background: track.color }}>{track.label}</span><p className="mt-2 text-[12.5px] font-bold">{track.full}</p></div>
                <ArrowRight size={16} className="text-slate-300" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
