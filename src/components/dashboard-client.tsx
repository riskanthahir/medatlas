"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowRight, Bookmark, BookOpen, BrainCircuit, CalendarDays,
  CircleCheck, Clock3, Flame, GraduationCap, Sparkles, Target, TrendingUp, Trophy,
} from "lucide-react";
import { getLearnerId, getLocalPlan } from "@/lib/learner";
import { PLANS } from "@/lib/plans";
import MedicalLoader from "@/components/medical-loader";

type Featured = { slug: string; title: string; subjectSlug: string; subjectName: string; subjectIcon: string; summary: string };
type Stats = { subjects: number; topics: number; notes: number; questions: number; cases: number };
type DashboardData = {
  completed: number;
  bookmarked: { topicId: number; topicTitle: string; topicSlug: string; subjectSlug: string; subjectName: string; createdAt: string }[];
  attempts: { id: number; scope: string; score: number; total: number; createdAt: string }[];
  events: { id: number; kind: string; minutes: number; createdAt: string }[];
  subscription: { plan: string; billing: string; amount: number; createdAt: string } | null;
  streak: number;
};

export default function DashboardClient({ featured, stats }: { featured: Featured[]; stats: Stats }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState("free");

  useEffect(() => {
    setPlan(getLocalPlan());
    const learnerId = getLearnerId();
    fetch(`/api/dashboard?learnerId=${encodeURIComponent(learnerId)}`)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const accuracy = useMemo(() => {
    if (!data?.attempts.length) return 0;
    const total = data.attempts.reduce((sum, item) => sum + item.total, 0);
    const correct = data.attempts.reduce((sum, item) => sum + item.score, 0);
    return Math.round((correct / Math.max(1, total)) * 100);
  }, [data]);

  const weekly = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const key = date.toISOString().slice(0, 10);
      const minutes = (data?.events ?? []).filter((event) => event.createdAt.slice(0, 10) === key).reduce((sum, event) => sum + event.minutes, 0);
      return { key, label: date.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 1), minutes };
    });
    return days;
  }, [data]);

  const currentPlan = PLANS.find((item) => item.key === plan) ?? PLANS[0];
  const maxMinutes = Math.max(20, ...weekly.map((day) => day.minutes));

  return (
    <div className="mint-bg min-h-screen">
      <section className="container-page pb-6 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-teal-700"><GraduationCap size={13} /> Your learning dashboard</span>
            <h1 className="mt-4 text-[clamp(2rem,4.2vw,3rem)] font-extrabold tracking-tight">Welcome back, future doctor 👋</h1>
            <p className="mt-2 text-[14px] text-slate-500">Your progress, saved notes, quiz analytics and personalised revision plan in one place.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-3 shadow-sm">
            <span className="grid size-10 place-items-center rounded-xl" style={{ background: `${currentPlan.color}18`, color: currentPlan.color }}><Sparkles size={19} /></span>
            <div><p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Current plan</p><p className="text-[14px] font-extrabold">{currentPlan.name} {plan !== "free" ? "· Active" : "· Free plan"}</p></div>
            <Link href="/pricing" className="ml-2 rounded-lg bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-600 hover:bg-slate-200">Manage</Link>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="container-page pb-6">
          <div className="soft-card flex items-center justify-center p-14"><MedicalLoader size={54} label="Loading your study data…" /></div>
        </section>
      ) : null}

      <section className="container-page pb-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: CircleCheck, label: "Topics completed", value: data?.completed ?? 0, color: "#0fb9a6", hint: `of ${stats.topics.toLocaleString()} topics` },
            { icon: Trophy, label: "Quizzes taken", value: data?.attempts.length ?? 0, color: "#2563eb", hint: "saved attempts" },
            { icon: Target, label: "Average accuracy", value: `${accuracy}%`, color: "#8b5cf6", hint: "across all attempts" },
            { icon: Flame, label: "Study streak", value: `${data?.streak ?? 0} days`, color: "#f59e0b", hint: "keep it going" },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.label} className="soft-card p-5"><div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl" style={{ background: `${item.color}16`, color: item.color }}><Icon size={19} /></span><TrendingUp size={15} className="text-slate-300" /></div><p className="mt-4 text-[26px] font-extrabold leading-none">{loading ? "—" : item.value}</p><p className="mt-1.5 text-[12px] font-bold text-slate-600">{item.label}</p><p className="mt-0.5 text-[10.5px] text-slate-400">{item.hint}</p></div>;
          })}
        </div>
      </section>

      <section className="container-page grid gap-5 pb-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="soft-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[15px] font-extrabold"><Activity size={17} className="text-teal-500" /> Study activity · last 7 days</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-500"><CalendarDays size={13} /> {weekly.reduce((sum, day) => sum + day.minutes, 0)} min studied</span>
          </div>
          <div className="mt-7 flex h-40 items-end justify-between gap-3 border-b border-slate-100 pb-2">
            {weekly.map((day) => (
              <div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-bold text-slate-400">{day.minutes || ""}</span>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-teal-400 to-blue-400 transition-all" style={{ height: `${Math.max(4, (day.minutes / maxMinutes) * 105)}px`, opacity: day.minutes ? 1 : 0.2 }} />
                <span className="text-[10px] font-bold text-slate-400">{day.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-400">Complete topics and finish quizzes to keep your streak alive.</p>
        </div>

        <div className="rounded-[22px] bg-gradient-to-br from-[#0d1b2a] to-[#183b5c] p-6 text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-teal-300"><BrainCircuit size={13} /> AI study planner</span>
          <h2 className="mt-4 text-[18px] font-extrabold leading-tight">Your suggested session</h2>
          <p className="mt-2 text-[12.5px] leading-6 text-slate-300">
            {accuracy && accuracy < 70
              ? "Your recent quiz accuracy suggests a knowledge gap. Start with short notes, then retake the topic quiz."
              : "You're building momentum. Try a high-yield topic, then test yourself with a mixed 10-question simulation."}
          </p>
          <ol className="mt-4 space-y-2 text-[12px]">
            {["Review 1 high-yield topic (8 min)", "Study the flowchart + table (5 min)", "Answer a topic quiz (5 min)", "Save one clinical case for tomorrow"].map((step, i) => (
              <li key={step} className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2"><span className="grid size-5 place-items-center rounded-full bg-teal-400 text-[10px] font-extrabold text-[#0d1b2a]">{i + 1}</span>{step}</li>
            ))}
          </ol>
          <Link href="/questions" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-[12px] font-extrabold text-[#0d1b2a] hover:bg-teal-300">Start session <ArrowRight size={14} /></Link>
        </div>
      </section>

      <section className="container-page grid gap-5 pb-8 lg:grid-cols-2">
        <div className="soft-card p-6">
          <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-[15px] font-extrabold"><Bookmark size={17} className="text-teal-500" /> Saved topics</h2><Link href="/library" className="text-[11.5px] font-bold text-blue-600">Browse more →</Link></div>
          <div className="mt-4 space-y-2">
            {data?.bookmarked.length ? data.bookmarked.slice(0, 6).map((item) => (
              <Link key={item.topicId} href={`/library/${item.subjectSlug}/${item.topicSlug}`} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 hover:border-teal-200">
                <span className="grid size-8 place-items-center rounded-lg bg-white text-teal-600"><BookOpen size={15} /></span>
                <div className="min-w-0"><p className="truncate text-[12.5px] font-bold">{item.topicTitle}</p><p className="text-[10.5px] text-slate-400">{item.subjectName}</p></div>
                <ArrowRight size={14} className="ml-auto shrink-0 text-slate-300" />
              </Link>
            )) : <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-[12px] text-slate-400">No bookmarks yet. Open any topic and click “Bookmark” to save it here.</p>}
          </div>
        </div>

        <div className="soft-card p-6">
          <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-[15px] font-extrabold"><Trophy size={17} className="text-amber-500" /> Recent quiz attempts</h2><Link href="/questions" className="text-[11.5px] font-bold text-blue-600">Take a quiz →</Link></div>
          <div className="mt-4 space-y-2">
            {data?.attempts.length ? data.attempts.slice(0, 6).map((attempt) => (
              <div key={attempt.id} className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5">
                <span className="grid size-8 place-items-center rounded-lg bg-amber-50 text-amber-600"><Target size={15} /></span>
                <div><p className="text-[12.5px] font-bold">{attempt.score} / {attempt.total} correct</p><p className="text-[10.5px] text-slate-400">{attempt.scope.replaceAll("_", " ")} · {new Date(attempt.createdAt).toLocaleDateString()}</p></div>
                <span className={`ml-auto rounded-full px-2.5 py-1 text-[10.5px] font-extrabold ${attempt.score / attempt.total >= 0.7 ? "bg-teal-50 text-teal-700" : "bg-rose-50 text-rose-600"}`}>{Math.round((attempt.score / attempt.total) * 100)}%</span>
              </div>
            )) : <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-[12px] text-slate-400">No attempts yet. Your quiz scores and weak areas will appear here.</p>}
          </div>
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold"><Sparkles size={18} className="text-amber-500" /> Recommended high-yield topics</h2>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-400"><Clock3 size={13} /> ~8 min each</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((item) => (
            <Link key={item.slug} href={`/library/${item.subjectSlug}/${item.slug}`} className="soft-card group p-4 transition hover:-translate-y-0.5 hover:border-teal-200">
              <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-wide text-slate-400">{item.subjectIcon} {item.subjectName}<span className="ml-auto text-amber-500">★ High yield</span></div>
              <h3 className="mt-2 text-[14px] font-extrabold group-hover:text-teal-700">{item.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-5 text-slate-500">{item.summary}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-600">Continue learning <ArrowRight size={12} /></span>
            </Link>
          ))}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { href: "/library", icon: BookOpen, label: "Subject library", text: `${stats.subjects} subjects · ${stats.topics.toLocaleString()} topics` },
            { href: "/cases", icon: BrainCircuit, label: "Clinical cases", text: `${stats.cases.toLocaleString()} vignettes with reasoning` },
            { href: "/pricing", icon: Sparkles, label: "Upgrade your plan", text: "Unlimited notes, MCQs and AI tools" },
          ].map((item) => {
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} className="soft-card flex items-center gap-3 p-4 hover:border-teal-200"><span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-600"><Icon size={18} /></span><div><p className="text-[12.5px] font-extrabold">{item.label}</p><p className="text-[10.5px] text-slate-400">{item.text}</p></div><ArrowRight size={14} className="ml-auto text-slate-300" /></Link>;
          })}
        </div>
      </section>
    </div>
  );
}
