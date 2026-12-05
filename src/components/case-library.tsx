"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Search, Stethoscope, Target } from "lucide-react";

export type LibraryCase = {
  id: number; title: string; vignette: string; findings: string[]; answer: string;
  learningPoints: string[]; topicTitle: string; topicSlug: string; subjectName: string; subjectSlug: string;
};

export default function CaseLibrary({ cases }: { cases: LibraryCase[] }) {
  const [query, setQuery] = useState("");
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const filtered = useMemo(() => {
    const term = query.toLowerCase().trim();
    if (!term) return cases;
    return cases.filter((item) => `${item.title} ${item.vignette} ${item.subjectName} ${item.topicTitle}`.toLowerCase().includes(term));
  }, [cases, query]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex h-11 min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 focus-within:border-teal-400">
          <Search size={16} className="text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search cases by condition, symptom or specialty..." className="w-full bg-transparent text-[13px] outline-none" />
        </div>
        <span className="text-[12px] font-bold text-slate-400">{filtered.length} cases</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((item) => (
          <article key={item.id} className="soft-card overflow-hidden">
            <div className="flex items-start gap-3 border-b border-slate-100 bg-gradient-to-r from-[#f4fbff] to-[#f5fffc] p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-blue-600 shadow-sm"><Stethoscope size={17} /></span>
              <div className="min-w-0"><h2 className="text-[14px] font-extrabold leading-5">{item.title}</h2><p className="mt-1 text-[10.5px] font-bold uppercase tracking-wide text-teal-600">{item.subjectName} · {item.topicTitle}</p></div>
              <Link href={`/library/${item.subjectSlug}/${item.topicSlug}`} className="ml-auto shrink-0 text-teal-600" title="Open full topic"><ChevronRight size={17} /></Link>
            </div>
            <div className="p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Vignette</p>
              <p className="mt-2 line-clamp-4 text-[12.5px] leading-6 text-slate-600">{item.vignette}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{item.findings.map((finding) => <span key={finding} className="rounded-full bg-slate-50 px-2.5 py-1 text-[10.5px] font-semibold text-slate-500 ring-1 ring-slate-100">{finding}</span>)}</div>
              {revealed[item.id] ? (
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-3.5"><p className="text-[10px] font-extrabold uppercase tracking-wide text-teal-700">Answer / plan</p><p className="mt-1.5 text-[12.5px] leading-6 text-slate-700">{item.answer}</p></div>
                  <div className="rounded-xl bg-slate-50 p-3.5"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">Learning points</p><ul className="mt-2 space-y-1">{item.learningPoints.map((point) => <li key={point} className="flex gap-2 text-[11.5px] leading-5 text-slate-600"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet-400" />{point}</li>)}</ul></div>
                  <Link href={`/library/${item.subjectSlug}/${item.topicSlug}`} className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-blue-600">Open full topic notes <ArrowRight size={13} /></Link>
                </div>
              ) : (
                <button onClick={() => setRevealed((state) => ({ ...state, [item.id]: true }))} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0d1b2a] px-4 py-2.5 text-[11.5px] font-bold text-white hover:bg-[#16304a]"><Target size={14} /> Reveal clinical reasoning</button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!filtered.length ? <div className="soft-card p-12 text-center text-sm text-slate-500">No cases matched your search.</div> : null}
    </div>
  );
}
