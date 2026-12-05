import Link from "next/link";
import { BookOpen, CircleCheck, GraduationCap, ListChecks, Sparkles, Target } from "lucide-react";
import QuizBank from "@/components/quiz-bank";
import { getLibrary, getLibraryStats, getQuestionBank } from "@/lib/data";

export const dynamic = "force-dynamic";

type Params = { searchParams: Promise<{ subject?: string }> };

export default async function QuestionsPage({ searchParams }: Params) {
  const { subject } = await searchParams;
  const [questions, subjects, stats] = await Promise.all([getQuestionBank({ subjectSlug: subject, limit: 10 }), getLibrary(), getLibraryStats()]);

  return (
    <div className="mint-bg">
      <section className="container-page pb-8 pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-100 bg-rose-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-rose-600"><ListChecks size={13} /> Question bank</span>
          <h1 className="mt-4 text-[clamp(2.1rem,4.6vw,3.3rem)] font-extrabold leading-tight tracking-tight">Practise the way <span className="text-gradient">exams ask</span></h1>
          <p className="mt-3 text-[15px] leading-7 text-slate-500">Case-based MCQs in USMLE, PLAB/MLA, AMC, NEET PG and MRCP style — with detailed explanations for every option. {stats.questions.toLocaleString()} questions across {stats.subjects} subjects.</p>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-4">
          {[
            { icon: BookOpen, label: `${stats.questions.toLocaleString()} MCQs`, color: "#2563eb" },
            { icon: Target, label: "Vignette-style", color: "#0fb9a6" },
            { icon: CircleCheck, label: "Option explanations", color: "#f43f5e" },
            { icon: GraduationCap, label: "6 exam tracks", color: "#8b5cf6" },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.label} className="soft-card flex items-center gap-2.5 px-4 py-3.5 text-[12.5px] font-bold"><Icon size={17} style={{ color: item.color }} />{item.label}</div>;
          })}
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
          <Link href="/questions" className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-bold ${!subject ? "bg-[#0d1b2a] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>All subjects · random 10</Link>
          {subjects.map((item) => (
            <Link key={item.slug} href={`/questions?subject=${item.slug}`} className={`shrink-0 rounded-full px-4 py-2 text-[12px] font-bold ${subject === item.slug ? "bg-[#0d1b2a] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}>{item.icon} {item.name}</Link>
          ))}
        </div>
        <QuizBank questions={questions} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/library" className="soft-card flex items-center gap-3 p-5 transition hover:border-teal-200"><span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-600"><BookOpen size={18} /></span><div><p className="text-[13px] font-extrabold">Study the underlying notes</p><p className="text-[11.5px] text-slate-500">Jump from any question to its short notes, detailed notes and diagrams.</p></div></Link>
          <Link href="/pricing" className="soft-card flex items-center gap-3 p-5 transition hover:border-violet-200"><span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-600"><Sparkles size={18} /></span><div><p className="text-[13px] font-extrabold">Unlock unlimited practice</p><p className="text-[11.5px] text-slate-500">Pro adds unlimited MCQs, analytics and an AI study planner.</p></div></Link>
        </div>
      </section>
    </div>
  );
}
