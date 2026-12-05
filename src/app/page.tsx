import Link from "next/link";
import {
  Activity, ArrowRight, BookOpen, BrainCircuit, Check, ChevronRight, CircleCheck,
  Clock3, ExternalLink, FileText, FlaskConical, Globe, GraduationCap, ImageIcon,
  Layers, Lightbulb, ListChecks, Quote, ShieldCheck, Sparkles, Star,
  Stethoscope, Table2, Target, TrendingUp, Trophy, Users, Workflow, Zap,
} from "lucide-react";
import { SectionHeading } from "@/components/site-shell";
import PricingPlans from "@/components/pricing-plans";
import SampleNotes, { type Sample } from "@/components/sample-notes";
import { EXAM_BADGES } from "@/lib/plans";
import { EXAM_TRACKS, SUBJECT_SEEDS } from "@/lib/catalog";
import { getLibraryStats } from "@/lib/data";

export const dynamic = "force-dynamic";

const SAMPLES: Sample[] = [
  {
    title: "Myocardial Infarction", subject: "Cardiology · USMLE Step 2",
    summary: "Plaque rupture with acute thrombosis produces myocardial ischaemia; ECG classification determines reperfusion strategy.",
    bullets: ["STEMI: ST elevation in ≥2 contiguous leads — activate the cath lab immediately.", "Primary PCI within 90 min of first medical contact is preferred.", "Inferior MI (II, III, aVF) is usually RCA; avoid nitrates if RV involved.", "Troponin distinguishes NSTEMI from unstable angina."],
    detail: "Atherosclerotic plaque rupture exposes subendothelial collagen and tissue factor, triggering platelet-rich thrombus formation. Complete occlusion produces transmural injury with ST elevation; necrosis begins after ~20–30 minutes and progresses from subendocardium to epicardium. Management combines reperfusion, dual antiplatelet therapy, anticoagulation, statins and long-term secondary prevention.",
    question: "A 58-year-old has crushing chest pain with ST elevation in II, III and aVF. Which artery is most likely occluded?",
    options: ["Left anterior descending", "Right coronary artery", "Left circumflex", "Left main coronary"], correct: 1,
    explanation: "Inferior lead ST elevation localises to the RCA in ~80% of people (right-dominant circulation); reciprocal depression in I/aVL supports this.",
  },
  {
    title: "Diabetic Ketoacidosis", subject: "Biochemistry · NEET PG",
    summary: "Insulin deficiency with unopposed glucagon drives hyperglycaemia, ketogenesis and high anion gap metabolic acidosis.",
    bullets: ["DKA triad: hyperglycaemia, ketonaemia, metabolic acidosis.", "Order of treatment: fluids → potassium check → insulin → precipitant.", "Total body potassium is depleted even with a normal serum K⁺.", "Add dextrose when glucose <14 mmol/L but continue insulin to clear ketones."],
    detail: "Insulin normally drives GLUT4-mediated uptake and suppresses gluconeogenesis, glycogenolysis, lipolysis and ketogenesis. In absolute deficiency, free fatty acids are oxidised to acetyl-CoA and converted to acetoacetate and β-hydroxybutyrate. Kussmaul respiration compensates for the metabolic acidosis. Fixed-rate IV insulin, careful potassium replacement and treatment of the precipitant are the cornerstones of care.",
    question: "Which enzyme catalyses the committed rate-limiting step of glycolysis?",
    options: ["Hexokinase", "Phosphofructokinase-1", "Pyruvate kinase", "Glucose-6-phosphatase"], correct: 1,
    explanation: "PFK-1 is activated by AMP and fructose-2,6-bisphosphate and inhibited by ATP and citrate.",
  },
  {
    title: "Sepsis & Septic Shock", subject: "Emergency Medicine · PLAB / MLA",
    summary: "Life-threatening organ dysfunction from a dysregulated host response to infection — time-critical bundles save lives.",
    bullets: ["Hour-1 bundle: lactate, cultures, antibiotics, fluids, vasopressors as needed.", "Norepinephrine is first-line for MAP <65 after fluids.", "A normal PaCO₂ in severe exhaustion states is a warning sign.", "Source control is definitive therapy."],
    detail: "PAMPs activate Toll-like receptors and cytokine cascades, causing endothelial injury, capillary leak, vasoplegia and microthrombi. Maldistributed flow produces tissue hypoxia and multi-organ dysfunction. Balanced crystalloid resuscitation (30 mL/kg in hypoperfusion), early broad-spectrum antibiotics and serial lactate measurement form the first hour of care, followed by reassessment of fluid responsiveness and de-escalation.",
    question: "After 30 mL/kg crystalloid, a septic patient remains hypotensive. First-line vasopressor?",
    options: ["Dopamine", "Norepinephrine", "Dobutamine", "Furosemide"], correct: 1,
    explanation: "Norepinephrine is first-line in septic shock, targeting a mean arterial pressure ≥65 mmHg.",
  },
  {
    title: "Brachial Plexus & Nerve Lesions", subject: "Anatomy · MBBS / USMLE Step 1",
    summary: "Localisation-first anatomy: roots → trunks → divisions → cords → terminal branches.",
    bullets: ["C5–C6 upper trunk injury = Erb palsy, 'waiter's tip'.", "C8–T1 lower trunk injury = Klumpke palsy ± Horner syndrome.", "Radial nerve in the spiral groove: wrist drop after humeral shaft fracture.", "Median nerve: thenar wasting and loss of thumb opposition."],
    detail: "The brachial plexus is formed from the anterior rami of C5–T1. Upper trunk injury follows shoulder dystocia or traction, producing an adducted, internally rotated arm with extended forearm. Lower trunk injury affects intrinsic hand muscles and may include ipsilateral ptosis and miosis from sympathetic fibre involvement. Always document neurovascular status before and after fracture manipulation.",
    question: "Wrist drop after a mid-shaft humeral fracture — which nerve is injured?",
    options: ["Median nerve", "Ulnar nerve", "Radial nerve", "Axillary nerve"], correct: 2,
    explanation: "The radial nerve runs in the spiral groove and supplies wrist and finger extensors.",
  },
];

const PRECLINICAL = SUBJECT_SEEDS.filter((s) => s.category === "Preclinical");
const CLINICAL = SUBJECT_SEEDS.filter((s) => s.category === "Clinical");

export default async function HomePage() {
  const stats = await getLibraryStats();

  const statCards = [
    { value: `${stats.subjects}`, label: "Subjects covered", icon: Layers, color: "#8b5cf6" },
    { value: `${stats.topics.toLocaleString()}+`, label: "Structured topics", icon: BookOpen, color: "#2563eb" },
    { value: `${stats.notes.toLocaleString()}+`, label: "Short notes", icon: Zap, color: "#0fb9a6" },
    { value: `${stats.notes.toLocaleString()}+`, label: "Detailed notes", icon: FileText, color: "#2563eb" },
    { value: `${stats.questions.toLocaleString()}+`, label: "MCQs + explanations", icon: ListChecks, color: "#f43f5e" },
    { value: "Free", label: "To get started", icon: Sparkles, color: "#f59e0b" },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#f0fdfa] via-[#f5fbff] to-white pb-10 pt-14 sm:pt-20">
        <div className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-40 size-80 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="container-page relative">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
              {EXAM_BADGES.map((badge) => (
                <span key={badge.label} className="rounded-full px-3.5 py-1.5 text-[11px] font-extrabold tracking-wide text-white shadow-sm" style={{ background: badge.color }}>{badge.label}</span>
              ))}
              <span className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-extrabold tracking-wide text-slate-600 ring-1 ring-slate-200">MRCP</span>
            </div>
            <h1 className="text-[clamp(2.4rem,6.2vw,4.6rem)] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#0d1b2a]">
              Pass Medical Exams with this<br /><span className="text-gradient">Powerful Study Tool</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-8 text-slate-600 sm:text-[18px]">
              All-in-one medical learning platform with <strong className="text-[#0d1b2a]">structured notes</strong>, <strong className="text-teal-600">high-yield summaries</strong>, <strong className="text-blue-600">exam-focused MCQs</strong>, <strong className="text-violet-600">clinical cases</strong> and visual diagrams — built for students, doctors and healthcare professionals worldwide.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/library" className="inline-flex items-center gap-2 rounded-full bg-[#0d1b2a] px-7 py-3.5 text-[14px] font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#16304a]">Start learning free <ArrowRight size={16} /></Link>
              <Link href="/questions" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-7 py-3.5 text-[14px] font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"><CircleCheck size={16} /> Try a quiz</Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-teal-500" /> No credit card</span>
              <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-teal-500" /> {stats.subjects} subjects</span>
              <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-teal-500" /> Source-linked study notes</span>
              <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-teal-500" /> Cancel anytime</span>
            </div>
          </div>

          {/* Product mock */}
          <div className="relative mx-auto mt-14 max-w-5xl">
            <div className="animate-floaty absolute -left-6 top-16 hidden w-40 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl lg:block">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Study streak</p>
              <p className="mt-1 text-2xl font-extrabold text-teal-600">12 days 🔥</p>
              <div className="mt-3 flex gap-1">{[1, 1, 1, 1, 1, 0.4, 0.4].map((v, i) => <span key={i} className="h-6 flex-1 rounded-sm bg-teal-400" style={{ opacity: v }} />)}</div>
            </div>
            <div className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-[0_30px_90px_rgba(15,40,70,.16)]">
              <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3">
                <span className="size-2.5 rounded-full bg-rose-400" /><span className="size-2.5 rounded-full bg-amber-400" /><span className="size-2.5 rounded-full bg-teal-400" />
                <span className="ml-3 rounded-md bg-white px-3 py-1 text-[10.5px] font-semibold text-slate-400 ring-1 ring-slate-200">medatlas.app/library/cardiology/myocardial-infarction</span>
              </div>
              <div className="grid gap-0 md:grid-cols-[190px_1fr_230px]">
                <aside className="hidden border-r border-slate-100 bg-[#f7fbfd] p-4 md:block">
                  <p className="mb-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Subjects</p>
                  {["Anatomy", "Physiology", "Biochemistry", "Cardiology", "Neurology", "Pathology", "Pharmacology"].map((item, i) => (
                    <div key={item} className={`mb-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11.5px] font-semibold ${i === 3 ? "bg-teal-100 text-teal-800" : "text-slate-500"}`}><span className={`size-2 rounded-full ${i === 3 ? "bg-teal-500" : "bg-slate-300"}`} />{item}</div>
                  ))}
                  <p className="mb-2 mt-5 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Exam track</p>
                  <div className="rounded-lg bg-blue-50 px-2.5 py-2 text-[11px] font-bold text-blue-700">USMLE Step 2 CK</div>
                </aside>
                <div className="p-5 sm:p-7">
                  <div className="flex flex-wrap gap-2">
                    {["Short Notes", "Detailed Notes", "MCQs", "Clinical Case", "References"].map((tab, i) => (
                      <span key={tab} className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${i === 0 ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-500"}`}>{tab}</span>
                    ))}
                  </div>
                  <h3 className="mt-5 text-[19px] font-extrabold tracking-tight">Myocardial Infarction</h3>
                  <p className="mt-2 text-[11.5px] leading-5 text-slate-500">Plaque rupture with acute thrombosis produces ischaemia; ECG classification determines reperfusion.</p>
                  <div className="mt-4 space-y-2">
                    {["Primary PCI within 90 min of first medical contact", "Troponin distinguishes NSTEMI from unstable angina", "Avoid nitrates in right ventricular infarction"].map((line) => (
                      <div key={line} className="flex items-start gap-2 rounded-lg bg-[#f4fdfb] px-3 py-2 text-[10.5px] leading-4 text-slate-600"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-teal-500" />{line}</div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {["Mechanism", "Diagnosis", "Management"].map((label, i) => (
                      <div key={label} className="rounded-xl border border-slate-100 p-2.5 text-center">
                        <span className="text-[15px]">{["⚙️", "🩻", "💊"][i]}</span>
                        <p className="mt-1 text-[9.5px] font-bold text-slate-500">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <aside className="hidden border-l border-slate-100 bg-[#fbfdff] p-4 lg:block">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Quick MCQ</p>
                  <p className="mt-3 text-[11px] font-bold leading-4 text-slate-700">ST elevation in II, III, aVF — culprit artery?</p>
                  {["LAD", "RCA ✓", "LCx"].map((option, i) => (
                    <div key={option} className={`mt-2 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold ${i === 1 ? "border-teal-400 bg-teal-50 text-teal-700" : "border-slate-200 text-slate-500"}`}>{option}</div>
                  ))}
                  <div className="mt-3 rounded-lg bg-amber-50 p-2 text-[9.5px] leading-4 text-amber-800">Inferior MI is usually RCA; check V4R for RV involvement.</div>
                </aside>
              </div>
            </div>
            <div className="absolute -right-4 -top-8 hidden rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xl sm:block">
              <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-violet-100 text-violet-600"><BrainCircuit size={16} /></span><div><p className="text-[10px] font-bold text-slate-700">AI notes ready</p><p className="text-[9px] text-slate-400">{stats.notes.toLocaleString()} topics authored</p></div></div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="soft-card flex items-center gap-3 p-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: `${card.color}18`, color: card.color }}><Icon size={19} /></span>
                  <div><p className="text-[19px] font-extrabold leading-none" style={{ color: card.color }}>{card.value}</p><p className="mt-1 text-[10.5px] font-semibold leading-4 text-slate-500">{card.label}</p></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="container-page py-16" id="pricing">
        <SectionHeading kicker="Choose your plan" title="Start free. Upgrade when you need more." subtitle="No hidden fees, cancel anytime." />
        <PricingPlans />
      </section>

      {/* SAMPLE NOTES */}
      <section className="border-y border-slate-100 bg-gradient-to-b from-[#f7fbff] to-white py-16">
        <div className="container-page">
          <SectionHeading kicker="Sample notes" title="Click any topic and see what you get" subtitle="Short Notes, Detailed Notes, MCQs with explanations, tables, flowcharts and clinical cases — available for free." />
          <div className="mt-10"><SampleNotes samples={SAMPLES} /></div>
        </div>
      </section>

      {/* PROBLEM / SOLUTION */}
      <section className="container-page py-16">
        <div className="rounded-[28px] border border-rose-100 bg-gradient-to-b from-[#fff7f8] to-[#f7fbff] p-6 text-center sm:p-10">
          <h2 className="mx-auto max-w-3xl text-[clamp(1.5rem,3.3vw,2.3rem)] font-extrabold leading-tight tracking-tight">
            Don&apos;t waste time on <span className="text-rose-500">endless textbooks, scattered notes, and confusing resources</span>
          </h2>
          <p className="mt-4 text-[13px] font-extrabold uppercase tracking-[0.12em] text-teal-600">MedAtlas brings you the solution</p>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-7 text-slate-600">A smarter way to study medical topics and grow into the doctor you want to be, boost retention, pass exams with confidence, and go into the doctor&apos;s room with confidence.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Study faster", icon: Zap, color: "#f43f5e" },
              { label: "Retain more", icon: BrainCircuit, color: "#8b5cf6" },
              { label: "Pass exams", icon: Trophy, color: "#2563eb" },
              { label: "Become a doctor", icon: Stethoscope, color: "#0fb9a6" },
            ].map((item) => {
              const Icon = item.icon;
              return <div key={item.label} className="flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-[13.5px] font-bold text-slate-700 shadow-sm ring-1 ring-slate-100"><Icon size={17} style={{ color: item.color }} /> {item.label}</div>;
            })}
          </div>
        </div>
      </section>

      {/* THREE WAYS */}
      <section className="container-page py-10">
        <SectionHeading kicker="Study system" title="Three ways to master medicine" subtitle="Plus cases, diagrams, tables and source-linked references — everything in one focused view." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { title: "Short Notes", tag: "Rapid review", icon: Zap, color: "#0ea5e9", bg: "bg-sky-50", border: "border-sky-100", text: "High-yield bullet-point summaries covering key facts, differentials, investigations and management — built for spaced repetition and ward rounds." },
            { title: "Detailed Notes", tag: "Deep understanding", icon: BookOpen, color: "#8b5cf6", bg: "bg-violet-50", border: "border-violet-100", text: "In-depth coverage of pathophysiology, mechanism, presentation, diagnosis, evidence-based management, complications and prevention, with tables and concept maps." },
            { title: "Clinical Questions", tag: "Exam simulation", icon: CircleCheck, color: "#f43f5e", bg: "bg-rose-50", border: "border-rose-100", text: "Case-based MCQs in USMLE, AMC, PLAB and NEET style, with detailed explanations for every option so you learn why a distractor is wrong." },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className={`rounded-[22px] border ${card.border} ${card.bg} p-6 transition hover:-translate-y-1 hover:shadow-lg`}>
                <span className="grid size-11 place-items-center rounded-xl bg-white shadow-sm" style={{ color: card.color }}><Icon size={21} /></span>
                <h3 className="mt-5 text-[17px] font-extrabold">{card.title}</h3>
                <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.12em]" style={{ color: card.color }}>{card.tag}</p>
                <p className="mt-3 text-[13px] leading-6 text-slate-600">{card.text}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Table2, label: "Comparison tables", color: "#2563eb" },
            { icon: Workflow, label: "Flowcharts & algorithms", color: "#8b5cf6" },
            { icon: ImageIcon, label: "Diagrams & concept maps", color: "#0fb9a6" },
            { icon: ShieldCheck, label: "Attributed references", color: "#f59e0b" },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.label} className="soft-card flex items-center gap-3 px-4 py-3.5 text-[12.5px] font-bold text-slate-700"><Icon size={17} style={{ color: item.color }} />{item.label}</div>;
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-page py-14">
        <SectionHeading kicker="How it works" title="From subject to mastery in three steps" />
        <div className="relative mt-10 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-slate-200 md:block" />
          {[
            { n: "01", title: "Choose a Subject", text: `Browse ${stats.subjects} preclinical subjects, clinical specialties and exam-skills modules from the library.`, icon: Layers },
            { n: "02", title: "Pick a Topic", text: `Each subject lists ${stats.topics.toLocaleString()} topics organised by chapter for easy navigation.`, icon: ListChecks },
            { n: "03", title: "Study & Practise", text: "Switch between Short Notes, Detailed Notes, MCQs and Clinical Cases in a single focused view.", icon: Target },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.n} className="relative text-center">
                <div className="mx-auto grid size-16 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-teal-50 to-blue-50 text-[17px] font-extrabold text-teal-600 shadow-md">{step.n}</div>
                <div className="mt-5 inline-flex items-center gap-2 text-[15px] font-extrabold"><Icon size={16} className="text-blue-500" /> {step.title}</div>
                <p className="mx-auto mt-2 max-w-xs text-[13px] leading-6 text-slate-500">{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Study benefits */}
      <section className="border-y border-slate-100 bg-[#fafcff] py-16">
        <div className="container-page">
          <SectionHeading kicker="Made for medical learners" title={<>A clearer way to <span className="text-gradient">connect the concepts</span></>} subtitle="Build understanding with structured source-linked reading and a growing set of practice materials." />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Structured by subject", text: "Move from preclinical foundations to clinical specialties through chapters and focused topics.", icon: Layers, color: "#2563eb" },
              { title: "Two ways to read", text: "Choose concise revision points or explore more detailed, colour-coded sections and source excerpts.", icon: BookOpen, color: "#0fb9a6" },
              { title: "Sources in context", text: "Follow attribution links to the original references for deeper reading.", icon: ShieldCheck, color: "#8b5cf6" },
            ].map((item) => { const Icon = item.icon; return <div key={item.title} className="soft-card p-6"><span className="grid size-10 place-items-center rounded-xl" style={{ background: `${item.color}16`, color: item.color }}><Icon size={19} /></span><h3 className="mt-4 text-[15px] font-extrabold">{item.title}</h3><p className="mt-2 text-[12.5px] leading-6 text-slate-500">{item.text}</p></div>; })}
          </div>
        </div>
      </section>

      {/* SUBJECT LIBRARY */}
      <section className="container-page py-16">
        <SectionHeading kicker="Preclinical subjects" title="Foundation sciences covered in depth" subtitle="From Anatomy to Histology — explore chapters and their related study topics." />
        <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PRECLINICAL.map((subject) => (
            <Link key={subject.slug} href={`/library/${subject.slug}`} className="soft-card group flex flex-col items-center gap-2 p-5 text-center transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg">
              <span className="grid size-11 place-items-center rounded-xl text-[20px]" style={{ background: `${subject.color}18` }}>{subject.icon}</span>
              <p className="text-[13px] font-extrabold">{subject.name}</p>
              <p className="text-[10.5px] text-slate-400">{subject.chapters.reduce((sum, ch) => sum + ch.topics.length, 0)} topics</p>
              <ChevronRight size={13} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-teal-500" />
            </Link>
          ))}
        </div>

        <div className="mt-14 text-center">
          <SectionHeading kicker="Clinical specialties" title="Select any specialty to start studying" subtitle="21 core specialties plus radiology, public health, geriatrics and clinical skills." />
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CLINICAL.map((subject) => (
            <Link key={subject.slug} href={`/library/${subject.slug}`} className="soft-card group flex flex-col items-center gap-2 p-4 text-center transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
              <span className="grid size-10 place-items-center rounded-xl text-[18px]" style={{ background: `${subject.color}18` }}>{subject.icon}</span>
              <p className="text-[11.5px] font-bold leading-4">{subject.name}</p>
              <p className="text-[10px] text-slate-400">{subject.chapters.reduce((sum, ch) => sum + ch.topics.length, 0)} topics</p>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center"><Link href="/library" className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-6 py-3 text-[13px] font-bold text-white hover:bg-teal-600">Explore the full library <ArrowRight size={15} /></Link></div>
      </section>

      {/* EXAM TRACKS */}
      <section className="border-y border-slate-100 bg-gradient-to-b from-[#f5fbff] to-white py-16">
        <div className="container-page">
          <SectionHeading kicker="Worldwide exam preparation" title="One library, every major medical exam" subtitle="Explore foundations and clinical topics useful across international medical curricula." />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXAM_TRACKS.map((track) => (
              <div key={track.id} className="soft-card overflow-hidden p-5 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="rounded-full px-3 py-1 text-[11px] font-extrabold text-white" style={{ background: track.color }}>{track.label}</span>
                  <Globe size={16} className="text-slate-300" />
                </div>
                <h3 className="mt-4 text-[15px] font-extrabold">{track.full}</h3>
                <p className="mt-1 text-[12px] text-slate-500">{track.region} · Explore related notes and available practice</p>
                <Link href="/library" className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold" style={{ color: track.color }}>Browse track <ArrowRight size={13} /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI AUTHORING */}
      <section className="container-page py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-violet-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-violet-700"><Sparkles size={13} /> Source-linked study notes</span>
            <h2 className="mt-5 text-[clamp(1.8rem,3.6vw,2.6rem)] font-extrabold leading-tight tracking-tight">A structured library ready when you are</h2>
            <p className="mt-4 text-[14.5px] leading-7 text-slate-600">Explore short and detailed notes built from attributed open medical sources, with direct links back to the original material. Selected topics include practice questions, cases, tables and flowcharts.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                { icon: BookOpen, text: "Structured modules, chapters, topics & subtopics" },
                { icon: Table2, text: "Tables for comparisons and classifications" },
                { icon: Workflow, text: "Flowcharts for diagnostic & treatment algorithms" },
                { icon: FlaskConical, text: "Clinical cases with step-by-step reasoning" },
                { icon: ShieldCheck, text: "StatPearls, Merck, WHO, NICE & PubMed links" },
                { icon: Lightbulb, text: "High-yield pearls flagged for revision" },
              ].map((item) => {
                const Icon = item.icon;
                return <div key={item.text} className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-[12.5px] font-semibold leading-5 text-slate-700"><Icon size={16} className="mt-0.5 shrink-0 text-teal-500" />{item.text}</div>;
              })}
            </div>
          </div>
          <div className="relative rounded-[26px] border border-slate-100 bg-gradient-to-br from-[#f0fdfa] to-[#eef4ff] p-6 shadow-inner">
            <div className="mb-4 overflow-hidden rounded-2xl border border-white bg-white shadow-lg">
              <img src="/images/hero-study.png" alt="Medical student studying with structured notes and anatomy models" className="h-52 w-full object-cover" />
              <p className="border-t border-slate-100 px-4 py-2.5 text-[11px] font-semibold text-slate-500">AI-illustrated study workflow · notes, cases and exam practice in one place</p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-lg">
              <div className="flex items-center justify-between"><p className="text-[12px] font-extrabold">Learning formats</p><span className="rounded-full bg-teal-50 px-2 py-1 text-[10px] font-bold text-teal-700">Available today</span></div>
              {[
                { label: "Short & detailed source-linked notes", value: `${stats.notes.toLocaleString()} topics`, color: "#0fb9a6" },
                { label: "Questions available", value: `${stats.questions.toLocaleString()} questions`, color: "#2563eb" },
                { label: "Clinical cases available", value: `${stats.cases.toLocaleString()} cases`, color: "#8b5cf6" },
              ].map((row) => (
                <div key={row.label} className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-3 text-[11px] font-semibold text-slate-600"><span>{row.label}</span><span style={{ color: row.color }}>{row.value}</span></div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[{ icon: Users, value: "6", label: "Exam tracks" }, { icon: Clock3, value: "24/7", label: "Instant access" }, { icon: TrendingUp, value: `${stats.cases}+`, label: "Cases" }].map((item) => {
                const Icon = item.icon;
                return <div key={item.label} className="rounded-xl bg-white/80 p-3 text-center"><Icon size={15} className="mx-auto text-teal-500" /><p className="mt-1 text-[15px] font-extrabold">{item.value}</p><p className="text-[10px] text-slate-400">{item.label}</p></div>;
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING AGAIN / CTA */}
      <section className="border-t border-slate-100 bg-gradient-to-b from-[#f7fcff] to-white py-14">
        <div className="container-page">
          <SectionHeading kicker="Simple pricing" title="Choose the plan that fits you" subtitle="Basic access to try the platform · upgrade or choose per-subject access anytime." />
          <PricingPlans />
          <div className="mt-8 text-center">
            <p className="text-[12px] font-semibold text-slate-500">No credit card required to get started</p>
            <Link href="/library" className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0fb9a6] to-[#2563eb] px-9 py-4 text-[15px] font-extrabold text-white shadow-lg transition hover:-translate-y-0.5"><GraduationCap size={18} /> Start learning today <ArrowRight size={16} /></Link>
            <p className="mt-4 flex items-center justify-center gap-2 text-[11.5px] text-slate-400"><Activity size={13} /> Trusted by medical students, doctors and healthcare professionals worldwide <ExternalLink size={11} /></p>
          </div>
        </div>
      </section>
    </div>
  );
}
