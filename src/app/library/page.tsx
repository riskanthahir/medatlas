import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, GraduationCap, Layers, Search, Sparkles, Stethoscope } from "lucide-react";
import { SectionHeading } from "@/components/site-shell";
import { EXAM_TRACKS } from "@/lib/catalog";
import { getFeaturedTopics, getLibrary, getLibraryStats, searchLibrary } from "@/lib/data";

export const dynamic = "force-dynamic";

type Params = { searchParams: Promise<{ category?: string; q?: string }> };

const CATEGORIES = ["All", "Preclinical", "Clinical", "Exam & Skills"];

export default async function LibraryPage({ searchParams }: Params) {
  const params = await searchParams;
  const category = params.category && CATEGORIES.includes(params.category) ? params.category : "All";
  const query = (params.q ?? "").trim();
  const [allSubjects, stats, featured] = await Promise.all([getLibrary(), getLibraryStats(), getFeaturedTopics(9)]);
  const searchResults = query ? await searchLibrary(query, 60) : [];
  const subjects = category === "All" ? allSubjects : allSubjects.filter((subject) => subject.category === category);

  return (
    <div className="mint-bg">
      <section className="container-page pb-8 pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-teal-700"><BookOpen size={13} /> Subject library</span>
          <h1 className="mt-4 text-[clamp(2.1rem,4.6vw,3.4rem)] font-extrabold leading-tight tracking-tight">{stats.subjects} subjects. <span className="text-gradient">{stats.topics.toLocaleString()} topics.</span></h1>
          <p className="mt-3 text-[15px] leading-7 text-slate-500">Browse preclinical sciences, clinical specialties and exam-skills modules. Explore short and detailed source-linked notes; selected topics also include questions, cases and diagrams.</p>
          <form action="/library" method="get" className="mx-auto mt-7 flex h-12 max-w-xl items-center gap-2 rounded-full border border-slate-200 bg-white px-5 shadow-sm focus-within:border-teal-400">
            <Search size={18} className="text-slate-400" />
            <input name="q" defaultValue={query} placeholder="Search topics, conditions, mechanisms..." className="w-full bg-transparent text-[13.5px] outline-none" />
            <button className="rounded-full bg-[#0d1b2a] px-4 py-2 text-[12px] font-bold text-white">Search</button>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11.5px] font-semibold text-slate-500">
            <span>Popular:</span>
            {["Myocardial infarction", "Diabetic ketoacidosis", "Brachial plexus", "Sepsis", "Gluconeogenesis"].map((term) => (
              <Link key={term} href={`/search?q=${encodeURIComponent(term)}`} className="rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200 hover:text-teal-700">{term}</Link>
            ))}
          </div>
        </div>
      </section>

      {query ? (
        <section className="container-page pb-14">
          <h2 className="mb-4 text-xl font-extrabold">Search results for &ldquo;{query}&rdquo; <span className="text-[13px] font-semibold text-slate-400">({searchResults.length})</span></h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {searchResults.map((result) => (
              <Link key={result.id} href={`/library/${result.subjectSlug}/${result.slug}`} className="soft-card group p-4 transition hover:-translate-y-0.5 hover:border-teal-200">
                <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-wide text-teal-600"><span>{result.subjectIcon}</span>{result.subjectName}</div>
                <p className="mt-2 text-[14px] font-extrabold group-hover:text-teal-700">{result.title}</p>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-5 text-slate-500">{result.summary}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600">Open notes <ArrowRight size={12} /></span>
              </Link>
            ))}
          </div>
          {!searchResults.length ? <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-14 text-center text-sm text-slate-500">No matches. Try a broader term or <Link href="/library" className="font-bold text-teal-600">browse all subjects</Link>.</div> : null}
        </section>
      ) : (
        <>
          <section className="container-page pb-6">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((item) => (
                <Link key={item} href={`/library${item === "All" ? "" : `?category=${encodeURIComponent(item)}`}`} className={`rounded-full px-4 py-2 text-[12.5px] font-bold transition ${category === item ? "bg-[#0d1b2a] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}>{item}</Link>
              ))}
              <span className="ml-auto text-[12px] font-semibold text-slate-400">Showing {subjects.length} subjects</span>
            </div>
          </section>

          <section className="container-page pb-14">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((subject) => (
                <Link key={subject.id} href={`/library/${subject.slug}`} className="soft-card group relative overflow-hidden p-5 transition hover:-translate-y-1 hover:shadow-xl">
                  <div className="absolute right-0 top-0 h-24 w-24 rounded-full opacity-20 blur-2xl" style={{ background: subject.color }} />
                  <div className="flex items-start gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-[23px]" style={{ background: `${subject.color}18` }}>{subject.icon}</span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-extrabold uppercase tracking-[0.12em]" style={{ color: subject.color }}>{subject.category}</span>
                      <h3 className="mt-0.5 truncate text-[16px] font-extrabold">{subject.name}</h3>
                    </div>
                    <ChevronRight size={17} className="ml-auto shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-teal-500" />
                  </div>
                  <p className="mt-3 line-clamp-2 min-h-[38px] text-[12.5px] leading-5 text-slate-500">{subject.description}</p>
                  <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-bold text-slate-500">
                    <span className="inline-flex items-center gap-1"><Layers size={13} className="text-blue-500" /> {subject.chapterCount} chapters</span>
                    <span className="inline-flex items-center gap-1"><BookOpen size={13} className="text-teal-500" /> {subject.topicCount} topics</span>
                    <span className="ml-auto text-teal-600">Explore →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="border-y border-slate-100 bg-white/80 py-14">
            <div className="container-page">
              <SectionHeading kicker="Exam mapping" title="Prepare for the exam you are actually sitting" subtitle="Every topic is tagged with the curricula it serves. Study a subject, then switch tracks without losing progress." center={false} />
              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {EXAM_TRACKS.map((track) => (
                  <div key={track.id} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                    <span className="rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold text-white" style={{ background: track.color }}>{track.label}</span>
                    <div><p className="text-[12.5px] font-bold">{track.full}</p><p className="mt-0.5 text-[11px] text-slate-400">{track.region}</p></div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="container-page py-14">
            <SectionHeading kicker="High-yield picks" title="Start with the topics examiners love" subtitle="Frequently tested conditions with complete notes, visuals, MCQs and cases." center={false} />
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item) => (
                <Link key={item.id} href={`/library/${item.subjectSlug}/${item.slug}`} className="soft-card group p-4 transition hover:-translate-y-0.5 hover:border-amber-200">
                  <div className="flex items-center gap-2"><span className="text-[16px]">{item.subjectIcon}</span><span className="text-[10.5px] font-bold uppercase tracking-wide text-slate-400">{item.subjectName}</span><Sparkles size={13} className="ml-auto text-amber-500" /></div>
                  <h3 className="mt-2 text-[14px] font-extrabold group-hover:text-teal-700">{item.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-5 text-slate-500">{item.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600">Study topic <ArrowRight size={12} /></span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="container-page pb-14">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: GraduationCap, label: `${stats.subjects} subjects`, text: "Preclinical, clinical and exam-skills modules" },
            { icon: Stethoscope, label: `${stats.cases.toLocaleString()} clinical cases`, text: "Vignettes with structured clinical reasoning" },
            { icon: BookOpen, label: `${stats.questions.toLocaleString()} MCQs`, text: "Explanations for correct and incorrect options" },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.label} className="soft-card flex items-start gap-3 p-5"><span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-600"><Icon size={18} /></span><div><p className="text-[14px] font-extrabold">{item.label}</p><p className="mt-0.5 text-[11.5px] leading-5 text-slate-500">{item.text}</p></div></div>;
          })}
        </div>
      </section>
    </div>
  );
}
