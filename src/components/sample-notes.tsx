"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, CircleCheck, FileText, ListChecks, Sparkles } from "lucide-react";

export type Sample = {
  title: string;
  subject: string;
  summary: string;
  bullets: string[];
  detail: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};

const TABS = [
  { key: "short", label: "Short Notes", icon: FileText },
  { key: "detail", label: "Detailed Notes", icon: ListChecks },
  { key: "mcq", label: "MCQs + Explanations", icon: CircleCheck },
] as const;

export default function SampleNotes({ samples }: { samples: Sample[] }) {
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("short");
  const [picked, setPicked] = useState<number | null>(null);
  const sample = samples[index % samples.length];

  const go = (delta: number) => {
    setIndex((current) => (current + delta + samples.length) % samples.length);
    setPicked(null);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.key} onClick={() => setTab(item.key)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12.5px] font-bold transition ${tab === item.key ? "bg-[#0d1b2a] text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}>
              <Icon size={14} /> {item.label}
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,40,70,.10)]">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-[#f2fdfb] to-[#f5f8ff] px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-[12px] font-bold text-teal-700"><Sparkles size={14} /> AI-authored sample</span>
          <div className="flex items-center gap-1.5">
            <button onClick={() => go(-1)} className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-teal-600"><ChevronLeft size={16} /></button>
            <span className="px-2 text-[11px] font-bold text-slate-400">{index + 1} / {samples.length}</span>
            <button onClick={() => go(1)} className="grid size-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-teal-600"><ChevronRight size={16} /></button>
          </div>
        </div>
        <div className="min-h-[325px] p-6 sm:p-9">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700">{sample.subject}</span>
            <span className="text-[11px] font-semibold text-slate-400">High-yield topic</span>
          </div>
          <h3 className="text-[22px] font-extrabold tracking-tight">{sample.title}</h3>
          <p className="mt-2 text-[13.5px] leading-6 text-slate-500">{sample.summary}</p>

          {tab === "short" ? (
            <div className="mt-6 rounded-2xl border border-teal-100 bg-[#f8fffd] p-5">
              <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-teal-600">Rapid revision bullets</p>
              <ul className="space-y-2.5">
                {sample.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-[13px] leading-6 text-slate-700"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-teal-500" />{bullet}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "detail" ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-[1.4fr_1fr]">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5">
                <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-blue-600">Pathophysiology & clinical correlation</p>
                <p className="text-[13px] leading-6 text-slate-600">{sample.detail}</p>
              </div>
              <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-5">
                <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-violet-600">In the full note</p>
                <ul className="space-y-2 text-[12.5px] text-slate-600">
                  <li>▦ Comparison tables on selected topics</li><li>⇢ Flowcharts &amp; decision trees</li><li>◈ Source-linked study sections</li><li>▤ Attributed reference links</li><li>✚ Available clinical cases</li>
                </ul>
              </div>
            </div>
          ) : null}

          {tab === "mcq" ? (
            <div className="mt-6 rounded-2xl border border-rose-100 bg-[#fffafb] p-5">
              <p className="text-[13.5px] font-bold leading-6 text-slate-800">{sample.question}</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {sample.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === sample.correct;
                  const isPicked = picked === optionIndex;
                  return (
                    <button key={option} onClick={() => setPicked(optionIndex)} className={`rounded-xl border px-3.5 py-2.5 text-left text-[12.5px] font-medium transition ${picked !== null && isCorrect ? "border-teal-400 bg-teal-50 text-teal-800" : isPicked ? "border-rose-300 bg-rose-50 text-rose-700" : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"}`}>
                      {String.fromCharCode(65 + optionIndex)}. {option}
                    </button>
                  );
                })}
              </div>
              {picked !== null ? <p className="mt-4 rounded-xl bg-white p-3.5 text-[12.5px] leading-6 text-slate-600 ring-1 ring-slate-100"><strong className="text-teal-700">Explanation:</strong> {sample.explanation}</p> : null}
            </div>
          ) : null}
        </div>
        <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 bg-slate-50/70 py-3">
          {samples.map((item, dotIndex) => (
            <button key={item.title} onClick={() => { setIndex(dotIndex); setPicked(null); }} className={`h-1.5 rounded-full transition-all ${dotIndex === index ? "w-7 bg-teal-500" : "w-1.5 bg-slate-300"}`} aria-label={`Show ${item.title}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
