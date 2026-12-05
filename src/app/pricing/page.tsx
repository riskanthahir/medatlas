import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import PricingPlans from "@/components/pricing-plans";
import { PLANS } from "@/lib/plans";
import { getLibraryStats } from "@/lib/data";

export const dynamic = "force-dynamic";

const FAQS = [
  { q: "What content is available?", a: "The library includes short and detailed source-linked study notes for its topics. Selected topics have questions, cases, tables and flowcharts." },
  { q: "Which exams are covered?", a: "USMLE Step 1 and Step 2 CK, PLAB / UK MLA, AMC MCQ, NEET PG, MRCP and standard MBBS curricula. Topics are tagged by exam and difficulty." },
  { q: "Can I subscribe to just one subject?", a: "Yes. The per-subject option unlocks unlimited short notes, detailed notes, MCQs, tables and cases for a single subject at $10/month, with 6-month and annual savings." },
  { q: "Where does the content come from?", a: "Notes combine attributed MedlinePlus and NIH MedQuAD material, Wikipedia background extracts, and selected AI-authored topic notes with links to source material." },
  { q: "Can I cancel or switch plans?", a: "Anytime. There are no hidden fees and no long-term commitment. Upgrade, downgrade or cancel from your dashboard." },
  { q: "Is there a free plan?", a: "Yes — the free plan lets you preview the whole library with monthly allowances of short notes, detailed notes and MCQs. No credit card required." },
];

export default async function PricingPage() {
  const stats = await getLibraryStats();

  return (
    <div className="mint-bg">
      <section className="container-page pt-12">
        <PricingPlans showHeader />
      </section>

      <section className="container-page py-14">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h2 className="text-[clamp(1.6rem,3.4vw,2.3rem)] font-extrabold tracking-tight">Compare every feature</h2>
          <p className="mt-2 text-[14px] text-slate-500">Everything you need to decide — no small print.</p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-5 py-4 font-extrabold">Feature</th>
                {PLANS.map((plan) => <th key={plan.key} className="px-5 py-4 text-center font-extrabold" style={{ color: plan.color }}>{plan.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {[
                ["Short notes", "short"], ["Detailed notes", "detailed"], ["MCQs + explanations", "mcq"], ["Clinical cases", "cases"],
              ].map(([label, key], rowIndex) => (
                <tr key={label} className={rowIndex % 2 ? "bg-slate-50/40" : ""}>
                  <td className="px-5 py-3.5 font-bold text-slate-700">{label}</td>
                  {PLANS.map((plan) => <td key={plan.key} className="px-5 py-3.5 text-center text-slate-600">{plan.limits[key as keyof typeof plan.limits]}</td>)}
                </tr>
              ))}
              {["Tables, flowcharts & diagrams", "Exam-track filters", "Bookmarks & progress", "Spaced repetition", "AI study planner", "Offline PDF export", "Weak-area analytics"].map((feature, i) => (
                <tr key={feature} className={i % 2 ? "" : "bg-slate-50/40"}>
                  <td className="px-5 py-3.5 font-bold text-slate-700">{feature}</td>
                  {PLANS.map((plan, planIndex) => {
                    const included = ["Tables, flowcharts & diagrams", "Exam-track filters", "Bookmarks & progress"].includes(feature)
                      ? planIndex >= 1
                      : ["Spaced repetition"].includes(feature) ? planIndex >= 2 : planIndex >= 3;
                    return <td key={plan.key} className="px-5 py-3.5 text-center">{included ? <Check size={16} className="mx-auto text-teal-500" /> : <span className="text-slate-300">—</span>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-400">The free plan lets you explore the entire {stats.topics.toLocaleString()}-topic library.</p>
      </section>

      <section className="border-y border-slate-100 bg-white py-14">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.25fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-teal-700"><ShieldCheck size={13} /> Fair &amp; transparent</span>
            <h2 className="mt-4 text-[clamp(1.6rem,3.3vw,2.2rem)] font-extrabold tracking-tight">Frequently asked questions</h2>
            <p className="mt-3 text-[14px] leading-7 text-slate-500">Built for students worldwide — with flexible, low-cost access and no paywall surprises.</p>
            <div className="mt-6 flex flex-wrap gap-3 text-[12px] font-bold text-slate-600">
              <span className="rounded-full bg-slate-50 px-3 py-2 ring-1 ring-slate-200">{stats.subjects} subjects</span>
              <span className="rounded-full bg-slate-50 px-3 py-2 ring-1 ring-slate-200">{stats.notes.toLocaleString()} notes</span>
              <span className="rounded-full bg-slate-50 px-3 py-2 ring-1 ring-slate-200">{stats.questions.toLocaleString()} MCQs</span>
              <span className="rounded-full bg-slate-50 px-3 py-2 ring-1 ring-slate-200">{stats.cases.toLocaleString()} cases</span>
            </div>
          </div>
          <div className="space-y-2.5">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-2xl border border-slate-200 bg-white p-4 open:border-teal-200 open:bg-teal-50/30">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13px] font-extrabold [&::-webkit-details-marker]:hidden">{faq.q}<span className="text-teal-500 transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-[12.5px] leading-6 text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14 text-center">
        <div className="rounded-[28px] bg-gradient-to-r from-[#0fb9a6] via-[#0ea5c4] to-[#2563eb] px-6 py-12 text-white">
          <Sparkles size={28} className="mx-auto" />
          <h2 className="mt-3 text-[clamp(1.7rem,3.5vw,2.4rem)] font-extrabold tracking-tight">Start learning today</h2>
          <p className="mx-auto mt-2 max-w-xl text-[14px] text-white/85">Explore source-linked study materials for medical exams and clinical learning.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/library" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-extrabold text-[#0d1b2a]">Explore the library <ArrowRight size={15} /></Link>
            <Link href="/questions" className="inline-flex items-center gap-2 rounded-full border border-white/60 px-6 py-3 text-[13px] font-extrabold text-white">Try a free quiz</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
