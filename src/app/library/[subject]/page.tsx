import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ChevronRight, GraduationCap, Layers, Sparkles } from "lucide-react";
import SubjectExplorer from "@/components/subject-explorer";
import { getSubject } from "@/lib/data";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ subject: string }> };

export default async function SubjectPage({ params }: Params) {
  const { subject: slug } = await params;
  const data = await getSubject(slug);
  if (!data) notFound();
  const { subject, chapters, topics } = data;
  const firstTopic = topics[0];
  const randomTopic = topics[(topics.length * 7) % Math.max(1, topics.length)];

  return (
    <div className="mint-bg min-h-screen">
      <section className="container-page pb-8 pt-10">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-semibold text-slate-400">
          <Link href="/" className="hover:text-teal-600">Home</Link><ChevronRight size={12} />
          <Link href="/library" className="hover:text-teal-600">Library</Link><ChevronRight size={12} />
          <span className="text-slate-600">{subject.name}</span>
        </nav>
        <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-teal-700"><GraduationCap size={13} /> {subject.category} subject</span>
              <span className="rounded-full bg-white px-3 py-1.5 text-[10.5px] font-bold text-slate-500 ring-1 ring-slate-200">{subject.chapterCount} chapters</span>
              <span className="rounded-full bg-white px-3 py-1.5 text-[10.5px] font-bold text-slate-500 ring-1 ring-slate-200">{subject.topicCount} topics</span>
            </div>
            <h1 className="mt-4 flex items-center gap-3 text-[clamp(2.2rem,5vw,3.6rem)] font-extrabold leading-none tracking-tight">
              <span className="grid size-14 place-items-center rounded-2xl text-[30px]" style={{ background: `${subject.color}18` }}>{subject.icon}</span>
              {subject.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-7 text-slate-500">{subject.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {firstTopic ? <Link href={`/library/${subject.slug}/${firstTopic.slug}`} className="inline-flex items-center gap-2 rounded-full bg-[#0d1b2a] px-5 py-3 text-[12.5px] font-bold text-white hover:bg-[#16304a]">Start chapter 1 <ArrowRight size={14} /></Link> : null}
            {randomTopic ? <Link href={`/library/${subject.slug}/${randomTopic.slug}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-[12.5px] font-bold text-slate-700 hover:border-teal-300"><Sparkles size={14} /> Surprise me</Link> : null}
          </div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {[
            { icon: Layers, value: `${chapters.length}`, label: "Chapters / modules", color: "#8b5cf6" },
            { icon: BookOpen, value: `${topics.length}`, label: "Structured topics", color: "#0fb9a6" },
            { icon: Sparkles, value: `${topics.filter((t) => t.highYield).length}`, label: "High-yield topics", color: "#f59e0b" },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.label} className="soft-card flex items-center gap-3 p-4"><span className="grid size-10 place-items-center rounded-xl" style={{ background: `${item.color}16`, color: item.color }}><Icon size={18} /></span><div><p className="text-[19px] font-extrabold leading-none">{item.value}</p><p className="mt-1 text-[11px] font-semibold text-slate-500">{item.label}</p></div></div>;
          })}
        </div>
      </section>

      <section className="container-page pb-16">
        <SubjectExplorer
          subjectSlug={subject.slug}
          chapters={chapters.map((chapter) => ({ id: chapter.id, title: chapter.title, summary: chapter.summary }))}
          topics={topics.map((topic) => ({ id: topic.id, title: topic.title, slug: topic.slug, chapterId: topic.chapterId, highYield: topic.highYield, difficulty: topic.difficulty, minutes: topic.minutes }))}
        />
      </section>
    </div>
  );
}
