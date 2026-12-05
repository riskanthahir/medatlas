"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, ListFilter, Search, Sparkles } from "lucide-react";

type Chapter = { id: number; title: string; summary: string };
type Topic = { id: number; title: string; slug: string; chapterId: number; highYield: boolean; difficulty: string; minutes: number };

const COLORS = ["#f43f5e", "#8b5cf6", "#2563eb", "#0fb9a6", "#f59e0b", "#8b5cf6", "#10b981", "#3b82f6", "#ec4899", "#f97316", "#14b8a6"];

export default function SubjectExplorer({ subjectSlug, chapters, topics }: { subjectSlug: string; chapters: Chapter[]; topics: Topic[] }) {
  const [query, setQuery] = useState("");
  const [highYieldOnly, setHighYieldOnly] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return topics.filter((topic) => (!term || topic.title.toLowerCase().includes(term)) && (!highYieldOnly || topic.highYield));
  }, [topics, query, highYieldOnly]);

  return (
    <div>
      <div className="sticky top-[70px] z-20 -mx-4 mb-6 border-y border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 focus-within:border-teal-400 focus-within:bg-white">
            <Search size={16} className="text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search topics in this subject...`} className="w-full bg-transparent text-[13px] outline-none" />
          </div>
          <button onClick={() => setHighYieldOnly((value) => !value)} className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-[12px] font-bold transition ${highYieldOnly ? "border-amber-300 bg-amber-50 text-amber-700" : "border-slate-200 bg-white text-slate-600"}`}><ListFilter size={14} /> High yield</button>
          <span className="text-[12px] font-semibold text-slate-400">{filtered.length} topics</span>
        </div>
        <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto">
          {chapters.map((chapter, i) => (
            <a key={chapter.id} href={`#chapter-${chapter.id}`} className="shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-100" style={{ background: `${COLORS[i % COLORS.length]}0d` }}>
              <span className="mr-1.5 font-extrabold" style={{ color: COLORS[i % COLORS.length] }}>{i + 1}</span>{chapter.title}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-9">
        {chapters.map((chapter, index) => {
          const chapterTopics = filtered.filter((topic) => topic.chapterId === chapter.id);
          if (!chapterTopics.length) return null;
          const color = COLORS[index % COLORS.length];
          return (
            <section key={chapter.id} id={`chapter-${chapter.id}`} className="scroll-mt-36">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white shadow-sm" style={{ background: color }}>{index + 1}</span>
                <div>
                  <h2 className="text-[18px] font-extrabold tracking-tight">{chapter.title} <span className="ml-1 text-[12px] font-semibold text-slate-400">{chapterTopics.length} topics</span></h2>
                  <p className="text-[11.5px] text-slate-400">{chapter.summary}</p>
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {chapterTopics.map((topic) => (
                  <Link key={topic.id} href={`/library/${subjectSlug}/${topic.slug}`} className="group flex min-h-[54px] items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-[0_2px_8px_rgba(15,40,70,.035)] transition hover:-translate-y-0.5 hover:border-teal-200 hover:bg-[#f8fffd] hover:shadow-md">
                    <span className="text-[12.5px] font-semibold leading-5 text-slate-700 group-hover:text-teal-800">{topic.title}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {topic.highYield ? <Sparkles size={13} className="text-amber-500" /> : null}
                      <ChevronRight size={14} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-500" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-[13px] text-slate-500">No topics matched your filters. Try another term.</div>
      ) : null}
    </div>
  );
}
