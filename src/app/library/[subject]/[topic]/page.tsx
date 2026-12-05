import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import TopicWorkspace from "@/components/topic-workspace";
import { getTopic } from "@/lib/data";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ subject: string; topic: string }> };

export default async function TopicPage({ params }: Params) {
  const { subject: subjectSlug, topic: topicSlug } = await params;
  const data = await getTopic(subjectSlug, topicSlug);
  if (!data) notFound();
  const { subject, topic, chapter, note, questions, cases, siblings, previous, next } = data;

  const workspaceNote = note ? {
    summary: note.summary,
    shortNotes: note.shortNotes,
    detailedNotes: note.detailedNotes,
    tables: note.tables,
    flowcharts: note.flowcharts,
    keyPoints: note.keyPoints,
    references: note.references,
    media: note.media,
    generatedBy: note.generatedBy,
  } : null;

  return (
    <div className="min-h-screen bg-[linear-gradient(160deg,#eef7fb_0%,#f6f9fc_45%,#f0faf7_100%)]">
      <div className="container-page max-w-[1040px] pb-16 pt-7 sm:pt-9">
        <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-400">
          <Link href="/library" className="hover:text-teal-700">Library</Link><ChevronRight size={12} />
          <Link href={`/library/${subject.slug}`} className="hover:text-teal-700">{subject.name}</Link><ChevronRight size={12} />
          <span className="text-slate-500">{chapter?.title}</span>
        </nav>
        <div className="mb-7 flex items-start gap-3 sm:gap-4">
          <Link href={`/library/${subject.slug}`} aria-label={`Back to ${subject.name}`} className="mt-1 grid size-10 shrink-0 place-items-center rounded-full bg-[#e3ecf2] text-slate-700 transition hover:bg-[#d5e6ed]">
            <ChevronLeft size={20} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.11em] text-[#1387ad]">{chapter?.title} <span className="px-1 text-slate-300">/</span> {subject.name}</p>
            <h1 className="mt-1.5 text-[clamp(1.65rem,3.4vw,2.45rem)] font-extrabold leading-[1.18] tracking-[-0.035em] text-[#101d2f]">{topic.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1"><Clock3 size={13} /> {topic.minutes} min read</span>
              <span className="text-slate-300">•</span>
              <span>{topic.difficulty}</span>
              {topic.highYield ? <><span className="text-slate-300">•</span><span className="text-amber-600">High yield</span></> : null}
            </div>
          </div>
          <Link href={`/library/${subject.slug}`} className="hidden shrink-0 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-[11px] font-bold text-slate-600 hover:border-teal-200 sm:block">All {subject.name} topics</Link>
        </div>

        <TopicWorkspace
          key={topic.id}
          subjectSlug={subject.slug}
          subjectName={subject.name}
          subjectIcon={subject.icon}
          subjectColor={subject.color}
          topic={{ id: topic.id, slug: topic.slug, title: topic.title, system: topic.system, highYield: topic.highYield, examTags: topic.examTags, difficulty: topic.difficulty, minutes: topic.minutes }}
          note={workspaceNote}
          questions={questions.map((item) => ({ id: item.id, stem: item.stem, options: item.options, correctIndex: item.correctIndex, explanation: item.explanation, whyWrong: item.whyWrong, exam: item.exam, difficulty: item.difficulty, blooms: item.blooms }))}
          cases={cases.map((item) => ({ id: item.id, title: item.title, vignette: item.vignette, findings: item.findings, question: item.question, answer: item.answer, reasoning: item.reasoning, learningPoints: item.learningPoints }))}
          siblings={siblings}
          previous={previous}
          next={next}
        />
      </div>
    </div>
  );
}
