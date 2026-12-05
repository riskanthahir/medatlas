import Link from "next/link";
import { ArrowRight, BrainCircuit, Stethoscope, Users } from "lucide-react";
import CaseLibrary from "@/components/case-library";
import { getCaseLibrary, getLibraryStats } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function CasesPage() {
  const [cases, stats] = await Promise.all([getCaseLibrary(40), getLibraryStats()]);

  return (
    <div className="mint-bg">
      <section className="container-page pb-8 pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-blue-700"><Stethoscope size={13} /> Clinical cases</span>
          <h1 className="mt-4 text-[clamp(2.1rem,4.6vw,3.3rem)] font-extrabold leading-tight tracking-tight">Think like a <span className="text-gradient">clinician</span>, not a textbook</h1>
          <p className="mt-3 text-[15px] leading-7 text-slate-500">Work through {stats.cases.toLocaleString()} vignettes with structured findings, reveal the reasoning, then review the linked topic notes. Built for OSCEs, ward rounds and exam vignettes.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-[11.5px] font-bold text-slate-500">
            {[{ icon: Users, text: "Patient vignettes" }, { icon: BrainCircuit, text: "Step-by-step reasoning" }, { icon: ArrowRight, text: "Links to full notes" }].map((item) => {
              const Icon = item.icon;
              return <span key={item.text} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 ring-1 ring-slate-200"><Icon size={13} className="text-teal-500" />{item.text}</span>;
            })}
          </div>
        </div>
      </section>
      <section className="container-page pb-14">
        <CaseLibrary cases={cases} />
        <div className="mt-8 text-center">
          <Link href="/library" className="inline-flex items-center gap-2 rounded-full bg-[#0d1b2a] px-6 py-3 text-[13px] font-bold text-white">Explore the subject library <ArrowRight size={15} /></Link>
        </div>
      </section>
    </div>
  );
}
