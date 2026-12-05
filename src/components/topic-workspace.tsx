"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, ChevronRight, CircleCheck, Clock3, GraduationCap,
  ExternalLink, FileText, ImageIcon, Layers, Lightbulb, ListChecks, LockKeyhole,
  RotateCcw, Share2, Sparkles, Star, Stethoscope, Table2, Target, Trophy, Workflow, X,
} from "lucide-react";
import type { CaseSeed, QuestionSeed } from "@/lib/content";
import type { Flowchart, MediaItem, NoteSection, NoteTable, ReferenceLink, ShortNoteBlock } from "@/db/schema";
import { getLearnerId } from "@/lib/learner";
import { highlightImportantTerms } from "@/lib/highlight-terms";
import { useShuffledQuestions } from "@/lib/use-shuffled-questions";

export type WorkspaceTopic = {
  id: number; slug: string; title: string; system: string; highYield: boolean;
  examTags: string[]; difficulty: string; minutes: number;
};
export type WorkspaceNote = {
  summary: string;
  shortNotes: ShortNoteBlock[];
  detailedNotes: NoteSection[];
  tables: NoteTable[];
  flowcharts: Flowchart[];
  keyPoints: string[];
  references: ReferenceLink[];
  media: MediaItem[];
  generatedBy: string;
};
export type WorkspaceQuestion = QuestionSeed & { id: number };
export type WorkspaceCase = CaseSeed & { id: number };

type Props = {
  subjectSlug: string;
  subjectName: string;
  subjectIcon: string;
  subjectColor: string;
  topic: WorkspaceTopic;
  note: WorkspaceNote | null;
  questions: WorkspaceQuestion[];
  cases: WorkspaceCase[];
  siblings: { id: number; title: string; slug: string }[];
  previous?: { slug: string; title: string };
  next?: { slug: string; title: string };
};

const TABS = [
  { key: "short", label: "Short Notes", icon: FileText },
  { key: "detail", label: "Detailed Notes", icon: BookOpen },
  { key: "mcq", label: "Questions", icon: GraduationCap },
  { key: "case", label: "Cases", icon: Stethoscope },
  { key: "visual", label: "Tables", icon: Table2 },
  { key: "refs", label: "References", icon: ExternalLink },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const TONE_STYLES: Record<string, { bar: string; panel: string; border: string; chip: string; text: string }> = {
  blue: { bar: "from-[#2563eb] to-[#06b6d4]", panel: "bg-[#f2f8ff]", border: "border-[#cfe2fb]", chip: "bg-[#e2eefc] text-[#1d4f91]", text: "#1d4f91" },
  teal: { bar: "from-[#0d9488] to-[#10b981]", panel: "bg-[#f0fdfa]", border: "border-[#c7efe8]", chip: "bg-[#d9f5ef] text-[#0b6f63]", text: "#0b6f63" },
  green: { bar: "from-[#059669] to-[#22c55e]", panel: "bg-[#f2fdf5]", border: "border-[#ccefd8]", chip: "bg-[#ddf7e5] text-[#166638]", text: "#166638" },
  violet: { bar: "from-[#7c3aed] to-[#a855f7]", panel: "bg-[#f8f3ff]", border: "border-[#e6d6fb]", chip: "bg-[#efe1fe] text-[#5b21b6]", text: "#5b21b6" },
  amber: { bar: "from-[#f97316] to-[#fbbf24]", panel: "bg-[#fffaf0]", border: "border-[#f9e3b4]", chip: "bg-[#fdeec9] text-[#8a5a06]", text: "#8a5a06" },
  rose: { bar: "from-[#e11d48] to-[#ec4899]", panel: "bg-[#fff4f6]", border: "border-[#fbd0da]", chip: "bg-[#fde0e6] text-[#a3113a]", text: "#a3113a" },
  slate: { bar: "from-[#5b7285] to-[#3f5468]", panel: "bg-[#f6f9fb]", border: "border-[#dbe6ee]", chip: "bg-[#e7eef4] text-[#31495c]", text: "#31495c" },
};

const TAB_STYLES = {
  short: {
    active: "from-sky-500 to-cyan-400",
    soft: "border-sky-100 bg-sky-50 text-sky-700",
    dot: "bg-sky-400",
    glow: "shadow-sky-200/70",
  },
  detail: {
    active: "from-violet-600 to-fuchsia-500",
    soft: "border-violet-100 bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
    glow: "shadow-violet-200/70",
  },
  mcq: {
    active: "from-rose-500 to-pink-500",
    soft: "border-rose-100 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    glow: "shadow-rose-200/70",
  },
  case: {
    active: "from-blue-600 to-indigo-500",
    soft: "border-blue-100 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
    glow: "shadow-blue-200/70",
  },
  visual: {
    active: "from-emerald-500 to-teal-400",
    soft: "border-emerald-100 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    glow: "shadow-emerald-200/70",
  },
} as const;

/** Renders **bold** and ==highlight== markers and auto-highlights key medical terms. */
function renderTokens(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|==[^=]+==)/g).filter(Boolean);
  return parts.flatMap((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      const inner = highlightImportantTerms(part.slice(2, -2));
      return [<strong key={key} className="font-bold text-slate-900">{renderTokens(inner, `${key}b`)}</strong>];
    }
    if (part.startsWith("==") && part.endsWith("==")) {
      return [<mark key={key} className="rounded-md bg-gradient-to-r from-amber-200/90 to-yellow-100/80 px-1 py-0.5 font-bold text-slate-900 ring-1 ring-amber-300/60 shadow-[0_1px_0_rgba(180,120,20,.12)]">{part.slice(2, -2)}</mark>];
    }
    const highlighted = highlightImportantTerms(part);
    if (highlighted !== part) return [<span key={key}>{renderTokens(highlighted, `${key}h`)}</span>];
    return [<span key={key}>{part}</span>];
  });
}

function RichText({ text }: { text: string }) {
  return <>{renderTokens(text, "rt")}</>;
}

function SectionShell({ section, index }: { section: NoteSection; index: number }) {
  const style = TONE_STYLES[section.tone ?? ["blue", "teal", "violet", "amber", "rose", "blue", "green"][index % 7]] ?? TONE_STYLES.blue;
  const renderBullets = (bullets: string[]) => (
    <ul className="space-y-2.5">
      {bullets.map((bullet, i) => {
        const nested = bullet.startsWith("• ");
        const text = nested ? bullet.slice(2) : bullet;
        return (
          <li key={`${i}-${text.slice(0, 30)}`} className={`flex items-start gap-2.5 ${nested ? "ml-6 text-[12px] leading-[1.7] text-[#64748b]" : "text-[13px] leading-[1.8] text-[#526377] sm:text-[13.5px]"}`}>
            <span className={`shrink-0 rounded-full ${nested ? "mt-[9px] size-1" : "mt-[10px] size-1.5"}`} style={{ background: nested ? "#94a3b8" : style.text }} />
            <span><RichText text={text} /></span>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className={`mb-5 overflow-hidden rounded-xl border ${style.border} shadow-[0_2px_8px_rgba(33,58,82,.035)]`}>
      <div className={`bg-gradient-to-r ${style.bar} px-5 py-3.5 text-white sm:px-6`}>
        <h3 className="text-[15px] font-extrabold tracking-[-.01em]">{section.heading}</h3>
      </div>
      <div className={`${style.panel} px-5 py-5 sm:px-6 sm:py-6`}>
        {section.paragraphs.map((paragraph, i) => (
          <p key={`${paragraph}-${i}`} className="mb-3 text-[13px] leading-7 text-slate-600 last:mb-0"><RichText text={paragraph} /></p>
        ))}
        {section.bullets?.length ? renderBullets(section.bullets) : null}
        {section.blocks?.length ? (
          <div className="space-y-3.5">
            {section.blocks.map((block, blockIndex) => (
              <div key={`${block.title}-${blockIndex}`} className={`overflow-hidden rounded-lg border ${style.border} bg-white/25`}>
                <div className={`bg-gradient-to-r ${style.bar} px-4 py-2.5 text-[12.5px] font-extrabold text-white`}>{block.title}</div>
                <div className="px-4 py-4 sm:px-5">
                  {block.intro ? <p className="mb-3 text-[13px] leading-6 text-slate-600"><RichText text={block.intro} /></p> : null}
                  {renderBullets(block.bullets)}
                  {block.note ? <p className={`mt-3 inline-block rounded-md px-2 py-1 text-[10.5px] font-semibold ${style.chip}`}><RichText text={block.note} /></p> : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {section.callout ? <Callout callout={section.callout} /> : null}
      </div>
    </section>
  );
}

function Callout({ callout }: { callout: NonNullable<NoteSection["callout"]> }) {
  const tone = callout.tone ?? "info";
  const styles = {
    info: "border-blue-200 bg-blue-50 text-blue-900",
    warn: "border-rose-200 bg-rose-50 text-rose-900",
    exam: "border-violet-200 bg-violet-50 text-violet-900",
  }[tone];
  return (
    <div className={`my-4 rounded-xl border px-4 py-3 text-[13px] leading-6 ${styles}`}>
      <strong className="mr-1.5 uppercase tracking-wide"><RichText text={callout.label} />:</strong><RichText text={callout.text} />
    </div>
  );
}

function TableView({ table }: { table: NoteTable }) {
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 text-[12.5px] font-extrabold text-slate-700"><Table2 size={15} className="text-teal-500" /> {table.title}</div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[12.5px]">
          <thead><tr className="bg-white">{table.columns.map((column) => <th key={column} className="border-b border-slate-100 px-4 py-2.5 font-extrabold text-slate-500">{column}</th>)}</tr></thead>
          <tbody>{table.rows.map((row, i) => (
            <tr key={i} className={i % 2 ? "bg-slate-50/50" : "bg-white"}>{row.map((cell, j) => <td key={j} className={`border-b border-slate-50 px-4 py-2.5 align-top leading-5 ${j === 0 ? "font-semibold text-slate-700" : "text-slate-600"}`}><RichText text={cell} /></td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      {table.note ? <p className="bg-amber-50/60 px-4 py-2.5 text-[11.5px] text-amber-800"><RichText text={table.note} /></p> : null}
    </div>
  );
}

function FlowView({ flow }: { flow: Flowchart }) {
  const tones = { teal: "#0fb9a6", blue: "#2563eb", violet: "#8b5cf6", rose: "#f43f5e" };
  const color = tones[flow.tone ?? "teal"];
  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-5">
      <div className="mb-4 flex items-center gap-2 text-[13px] font-extrabold"><Workflow size={16} style={{ color }} /> {flow.title}</div>
      <div className="flex flex-col items-stretch gap-1.5">
        {flow.steps.map((step, index) => (
          <div key={step} className="flex flex-col items-center">
            <div className="w-full rounded-xl border px-4 py-2.5 text-center text-[12.5px] font-semibold leading-5" style={{ borderColor: `${color}44`, background: `${color}0d`, color: "#24364b" }}>
              <span className="mr-2 inline-grid size-5 place-items-center rounded-full text-[10px] font-extrabold text-white" style={{ background: color }}>{index + 1}</span><RichText text={step} />
            </div>
            {index < flow.steps.length - 1 ? <span className="my-0.5 text-slate-300">↓</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TopicWorkspace(props: Props) {
  const { topic, note, questions, cases, subjectSlug, subjectName } = props;
  const [tab, setTab] = useState<TabKey>("short");
  const [bookmarked, setBookmarked] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [answerIndex, setAnswerIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [caseRevealed, setCaseRevealed] = useState<Record<number, boolean>>({});
  const [showUpgrade, setShowUpgrade] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  const quizRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const learnerId = getLearnerId();
    if (!learnerId) return;
    fetch(`/api/bookmarks?learnerId=${encodeURIComponent(learnerId)}`)
      .then((res) => res.json())
      .then((data) => setBookmarked((data.bookmarks ?? []).some((item: { topicId: number }) => item.topicId === topic.id)))
      .catch(() => {});
    fetch(`/api/progress?learnerId=${encodeURIComponent(learnerId)}`)
      .then((res) => res.json())
      .then((data) => setCompleted((data.completed ?? []).includes(topic.id)))
      .catch(() => {});
  }, [topic.id]);

  async function toggleBookmark() {
    const next = !bookmarked;
    setBookmarked(next);
    try {
      await fetch("/api/bookmarks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId: getLearnerId(), topicId: topic.id, remove: !next }) });
    } catch { setBookmarked(!next); }
  }

  async function toggleComplete() {
    const next = !completed;
    setCompleted(next);
    try {
      await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId: getLearnerId(), topicId: topic.id, completed: next, minutes: topic.minutes }) });
    } catch { setCompleted(!next); }
  }

  const shuffledQuestions = useShuffledQuestions(questions);
  const score = useMemo(() => answers.reduce((sum, answer, i) => sum + (answer === shuffledQuestions[i]?.correctIndex ? 1 : 0), 0), [answers, shuffledQuestions]);

  function chooseOption(index: number) {
    if (selectedOption !== null) return;
    setSelectedOption(index);
  }

  function nextQuestion() {
    const nextAnswers = [...answers, selectedOption ?? -1];
    setAnswers(nextAnswers);
    setSelectedOption(null);
    if (answerIndex + 1 >= questions.length) {
      setQuizFinished(true);
      const correct = nextAnswers.reduce((sum, answer, i) => sum + (answer === shuffledQuestions[i]?.correctIndex ? 1 : 0), 0);
      fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId: getLearnerId(), topicId: topic.id, scope: "topic", score: correct, total: questions.length, answers: nextAnswers }) }).catch(() => {});
    } else {
      setAnswerIndex(answerIndex + 1);
    }
    // Bring the viewer back to the start of the next question (or the result card).
    requestAnimationFrame(() => {
      const target = quizRef.current;
      if (target) scrollToTop(target);
    });
  }

  function restartQuiz() {
    setAnswers([]); setAnswerIndex(0); setSelectedOption(null); setQuizFinished(false);
  }

  function scrollOffset(): number {
    const header = document.querySelector("header");
    const headerHeight = header instanceof HTMLElement ? header.offsetHeight : 70;
    const dock = contentRef.current?.previousElementSibling as HTMLElement | null;
    return headerHeight + (dock?.offsetHeight ?? 0) + 12;
  }

  function scrollToTop(target: HTMLElement) {
    const top = target.getBoundingClientRect().top + window.scrollY - scrollOffset();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, top), behavior: reducedMotion ? "auto" : "smooth" });
  }

  function switchTab(next: TabKey) {
    setTab(next);
    if (typeof window === "undefined") return;
    requestAnimationFrame(() => {
      const panel = contentRef.current;
      if (panel) scrollToTop(panel);
    });
  }

  const currentQuestion = shuffledQuestions[answerIndex];
  const tabCounts = {
    short: note?.shortNotes.length ?? 0,
    detail: note?.detailedNotes.length ?? 0,
    mcq: questions.length,
    case: cases.length,
    visual: (note?.tables.length ?? 0) + (note?.flowcharts.length ?? 0) + (note?.media.length ?? 0),
  };
  const refsTab = TABS[5];

  return (
    <div className="mx-auto max-w-[960px]">
      <div className="min-w-0">
        {/* Action bar */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <button onClick={toggleBookmark} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold transition ${bookmarked ? "bg-teal-50 text-teal-700 ring-1 ring-teal-200" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>
            {bookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />} {bookmarked ? "Saved" : "Bookmark"}
          </button>
          <button onClick={toggleComplete} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold transition ${completed ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>
            <Check size={14} /> {completed ? "Completed" : "Mark complete"}
          </button>
          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-3.5 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-100"><Share2 size={14} /> {copied ? "Link copied" : "Share"}</button>
          <button onClick={() => window.print()} className="hidden items-center gap-1.5 rounded-full bg-slate-50 px-3.5 py-2 text-[12px] font-bold text-slate-600 hover:bg-slate-100 sm:inline-flex"><FileText size={14} /> Print / PDF</button>
          <div className="ml-auto flex items-center gap-2 text-[11px] font-semibold text-slate-400"><Clock3 size={13} /> {topic.minutes} min read · <span>{topic.difficulty}</span></div>
        </div>

        {/* Sticky creative study-format dock. */}
        <div className="sticky top-[70px] z-30 mb-5 overflow-hidden rounded-[22px] border border-slate-200/80 bg-white/85 p-2 shadow-[0_18px_45px_rgba(15,40,70,.12)] backdrop-blur-xl print:hidden">
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-teal-400/70 to-transparent" />
          <div className="flex items-center gap-2">
            <div className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-white xl:flex">
              <Sparkles size={13} className="text-teal-300" /> Study modes
            </div>
            <div role="tablist" aria-label="Study formats" className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-0.5">
              {TABS.slice(0, 5).map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                const style = TAB_STYLES[item.key as keyof typeof TAB_STYLES];
                const count = tabCounts[item.key as keyof typeof tabCounts];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${item.label} (${count})`}
                    onClick={() => switchTab(item.key)}
                    className={`group relative flex min-w-[112px] shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[11.5px] font-extrabold transition sm:min-w-[136px] ${active ? `border-transparent bg-gradient-to-r ${style.active} text-white shadow-lg ${style.glow}` : `bg-white/70 ${style.soft} hover:-translate-y-0.5 hover:shadow-md`}`}
                  >
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg transition ${active ? "bg-white/20 text-white" : "bg-white/90 text-current"}`}><Icon size={16} /></span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-extrabold ${active ? "bg-white/20 text-white" : "bg-white/80 text-current"}`}>{count}</span>
                    {active ? <span className="absolute -bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-white shadow" /> : null}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => switchTab(refsTab.key)}
              aria-label="References"
              title="References"
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2.5 text-[11px] font-bold transition ${tab === refsTab.key ? "border-teal-400 bg-teal-50 text-teal-700" : "border-slate-200 bg-white/70 text-slate-500 hover:border-teal-300 hover:text-teal-700"}`}
            >
              <refsTab.icon size={15} /><span className="hidden 2xl:inline">Sources</span>
            </button>
          </div>
          <div className="mt-2 flex gap-1 px-1">
            {TABS.slice(0, 5).map((item) => {
              const style = TAB_STYLES[item.key as keyof typeof TAB_STYLES];
              return <span key={item.key} className={`h-1 flex-1 rounded-full transition-all ${tab === item.key ? style.dot : "bg-slate-100"}`} />;
            })}
          </div>
        </div>

        <div
          id="study-notes-panel"
          ref={contentRef}
          className={`scroll-mt-[168px] ${tab === "short" || tab === "detail" ? "min-h-[300px]" : "soft-card min-h-[380px] p-5 sm:p-7"}`}
        >
          {!note ? <p className="rounded-xl bg-white p-6 text-sm text-slate-500">A topic-specific note is not available yet.</p> : null}

          {note && tab === "short" ? (
            <article>
              {note.shortNotes.length ? note.shortNotes.map((block, i) => (
                <SectionShell key={`${block.heading}-${i}`} index={i} section={{
                  heading: block.heading, tone: block.tone, paragraphs: [], bullets: block.bullets,
                  sourceLabel: block.sourceLabel, sourceUrl: block.sourceUrl,
                  callout: block.pearl ? { label: "High-yield pearl", text: block.pearl, tone: "exam" } : undefined,
                }} />
              )) : <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">A topic-specific short note is not yet available. See References for further reading.</div>}
            </article>
          ) : null}

          {note && tab === "detail" ? (
            <article>
              {note.detailedNotes.length ? note.detailedNotes.map((section, i) => <SectionShell key={`${section.heading}-${i}`} section={section} index={i} />)
                : <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">A detailed note is not yet available. See References for further reading.</div>}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/80 px-4 py-3.5">
                <div className="flex gap-2">
                  <button onClick={() => switchTab("mcq")} className="rounded-lg bg-[#0d1b2a] px-3.5 py-2 text-[11.5px] font-bold text-white">Test yourself</button>
                  <button onClick={() => switchTab("refs")} className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11.5px] font-bold text-slate-600">View sources</button>
                </div>
              </div>
            </article>
          ) : null}

          {note && tab === "visual" ? (
            <div>
              {!note.media.length && !note.tables.length && !note.flowcharts.length ? <p className="rounded-xl bg-slate-50 p-5 text-[13px] leading-6 text-slate-500">No topic-specific tables or diagrams have been added yet. The source links include further illustrations and reading.</p> : null}
              {note.media.length ? <h3 className="flex items-center gap-2 text-[16px] font-extrabold"><ImageIcon size={17} className="text-teal-500" /> Visual concept maps</h3> : null}
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {note.media.map((item, i) => (
                  <figure key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                    {item.svg ? <div className="[&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: item.svg }} /> : item.url ? <img src={item.url} alt={item.caption} className="w-full object-cover" /> : <div className="grid h-40 place-items-center text-slate-400"><Workflow size={28} /></div>}
                    <figcaption className="border-t border-slate-100 bg-white px-4 py-2.5 text-[11.5px] font-semibold text-slate-500"><RichText text={item.caption} /></figcaption>
                  </figure>
                ))}
              </div>
              {note.tables.length ? <h3 className="mt-8 flex items-center gap-2 text-[16px] font-extrabold"><Table2 size={17} className="text-blue-500" /> High-yield tables</h3> : null}
              {note.tables.map((table) => <TableView key={table.title} table={table} />)}
              {note.flowcharts.length ? <h3 className="mt-8 flex items-center gap-2 text-[16px] font-extrabold"><Workflow size={17} className="text-violet-500" /> Flowcharts &amp; decision pathways</h3> : null}
              <div className="grid gap-4 lg:grid-cols-2">{note.flowcharts.map((flow) => <FlowView key={flow.title} flow={flow} />)}</div>
            </div>
          ) : null}

          {tab === "mcq" ? (
            <div ref={quizRef}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-[16px] font-extrabold"><ListChecks size={18} className="text-rose-500" /> Exam-style questions</h3>
                <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-600">{questions.length} questions · {topic.examTags[0] ?? "Mixed exams"}</span>
              </div>
              {questions.length === 0 ? <p className="rounded-xl bg-slate-50 p-5 text-[13px] leading-6 text-slate-500">Topic-specific questions are not available yet. Read the notes and references while this question set is being prepared.</p> : null}
              {quizFinished ? (
                <div className="rounded-2xl border border-teal-100 bg-gradient-to-b from-teal-50 to-white p-7 text-center">
                  <Trophy size={38} className="mx-auto text-amber-500" />
                  <h4 className="mt-3 text-xl font-extrabold">Quiz complete!</h4>
                  <p className="mt-1 text-[14px] text-slate-600">You scored <strong className="text-teal-600">{score} / {questions.length}</strong> ({Math.round((score / questions.length) * 100)}%).</p>
                  <div className="mx-auto mt-4 h-2.5 max-w-xs rounded-full bg-white"><div className="h-2.5 rounded-full bg-teal-500" style={{ width: `${(score / questions.length) * 100}%` }} /></div>
                  <p className="mt-4 text-[12.5px] text-slate-500">Your attempt has been saved to your dashboard analytics.</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button onClick={restartQuiz} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d1b2a] px-5 py-2.5 text-[12.5px] font-bold text-white"><RotateCcw size={14} /> Try again</button>
                    <Link href="/questions" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-[12.5px] font-bold text-slate-700">More questions <ArrowRight size={14} /></Link>
                  </div>
                </div>
              ) : currentQuestion ? (
                <div>
                  <div className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-slate-400"><span>Question {answerIndex + 1} of {questions.length}</span><span className="h-1 flex-1 rounded-full bg-slate-100"><span className="block h-1 rounded-full bg-teal-500" style={{ width: `${(answerIndex / questions.length) * 100}%` }} /></span><span>{currentQuestion.difficulty}</span></div>
                  <p className="text-[14.5px] font-bold leading-7 text-slate-800">{currentQuestion.stem}</p>
                  <div className="mt-5 space-y-2.5">
                    {currentQuestion.options.map((option, index) => {
                      const isCorrect = index === currentQuestion.correctIndex;
                      const isSelected = selectedOption === index;
                      const revealed = selectedOption !== null;
                      return (
                        <button key={option} onClick={() => chooseOption(index)} className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[13px] font-medium leading-6 transition ${revealed && isCorrect ? "border-teal-400 bg-teal-50 text-teal-900" : isSelected ? "border-rose-300 bg-rose-50 text-rose-800" : revealed ? "border-slate-100 bg-white text-slate-400" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40"}`}>
                          <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${revealed && isCorrect ? "bg-teal-500 text-white" : "bg-slate-100 text-slate-500"}`}>{String.fromCharCode(65 + index)}</span>
                          <span>{option}</span>
                          {revealed && isCorrect ? <CircleCheck size={16} className="ml-auto shrink-0 text-teal-600" /> : null}
                          {isSelected && !isCorrect ? <X size={16} className="ml-auto shrink-0 text-rose-500" /> : null}
                        </button>
                      );
                    })}
                  </div>
                  {selectedOption !== null ? (
                    <div className="mt-5 rounded-2xl border border-teal-100 bg-[#f7fffd] p-4">
                      <p className="text-[12.5px] font-extrabold text-teal-700">Explanation</p>
                      <p className="mt-1.5 text-[13px] leading-6 text-slate-600">{currentQuestion.explanation}</p>
                      {currentQuestion.whyWrong.length ? (
                        <div className="mt-3 border-t border-teal-100 pt-3">
                          <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Why the other options are wrong</p>
                          <ul className="mt-2 space-y-1.5">{currentQuestion.whyWrong.map((reason) => <li key={reason} className="flex gap-2 text-[12px] leading-5 text-slate-500"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-slate-300" />{reason}</li>)}</ul>
                        </div>
                      ) : null}
                      <button onClick={nextQuestion} className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-teal-700">{answerIndex + 1 >= questions.length ? "Finish quiz" : "Next question"} <ArrowRight size={14} /></button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {showUpgrade ? (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
                  <p className="flex items-center gap-2 text-[12px] font-semibold text-violet-900"><LockKeyhole size={15} /> Pro unlocks unlimited MCQs, cases, AI planner and PDF exports.</p>
                  <div className="flex items-center gap-2"><Link href="/pricing" className="rounded-lg bg-violet-600 px-3.5 py-2 text-[11.5px] font-bold text-white">See plans</Link><button onClick={() => setShowUpgrade(false)} className="text-violet-400 hover:text-violet-700"><X size={14} /></button></div>
                </div>
              ) : null}
            </div>
          ) : null}

          {tab === "case" ? (
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h3 className="flex items-center gap-2 text-[16px] font-extrabold"><Stethoscope size={18} className="text-blue-500" /> Clinical case-based learning</h3>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10.5px] font-extrabold text-blue-700">{cases.length} cases</span>
              </div>
              {cases.length === 0 ? <p className="mt-4 rounded-xl bg-slate-50 p-5 text-[13px] leading-6 text-slate-500">A topic-specific clinical case is not available yet. See the references for further study.</p> : null}
              {cases.map((item, caseIndex) => (
                <div key={item.id} className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-teal-50 px-5 py-3.5">
                    <span className="text-[14px] font-extrabold">{item.title}</span>
                    <span className="rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-blue-700 ring-1 ring-blue-100">Case {caseIndex + 1}</span>
                  </div>
                  <div className="p-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Vignette</p>
                    <p className="mt-2 text-[13.5px] leading-7 text-slate-700">{item.vignette}</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">{item.findings.map((finding) => <div key={finding} className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[12.5px] leading-5 text-slate-600"><Check size={14} className="mt-0.5 shrink-0 text-teal-500" />{finding}</div>)}</div>
                    <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-[13.5px] font-bold leading-6 text-blue-900">{item.question}</div>
                    {!caseRevealed[item.id] ? (
                      <button onClick={() => setCaseRevealed((previous) => ({ ...previous, [item.id]: true }))} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0d1b2a] px-5 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#16304a]"><Target size={14} /> Reveal answer &amp; reasoning</button>
                    ) : (
                      <div className="mt-4 space-y-3">
                        <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4"><p className="text-[11px] font-extrabold uppercase tracking-wide text-teal-700">Answer</p><p className="mt-1.5 text-[13px] leading-6 text-slate-700">{item.answer}</p></div>
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Clinical reasoning</p><p className="mt-1.5 text-[13px] leading-6 text-slate-600">{item.reasoning}</p></div>
                        <div className="rounded-xl border border-violet-100 bg-violet-50/40 p-4"><p className="text-[11px] font-extrabold uppercase tracking-wide text-violet-700">Learning points</p><ul className="mt-2 space-y-1.5">{item.learningPoints.map((point) => <li key={point} className="flex gap-2 text-[12.5px] leading-5 text-slate-600"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet-400" />{point}</li>)}</ul></div>
                        <button onClick={() => setCaseRevealed((previous) => ({ ...previous, [item.id]: false }))} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11.5px] font-bold text-slate-600 hover:bg-slate-50"><RotateCcw size={13} /> Hide reasoning</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {note && tab === "refs" ? (
            <div>
              <h3 className="flex items-center gap-2 text-[16px] font-extrabold"><ShieldIcon /> Sources &amp; further reading</h3>
              <p className="mt-2 text-[13px] leading-6 text-slate-500">Browse the references used for this topic.</p>
              <div className="mt-5 space-y-2.5">
                {note.references.map((reference) => (
                  <a key={reference.title} href={reference.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-600"><ExternalLink size={15} /></span>
                    <div className="min-w-0"><p className="text-[13px] font-bold leading-5 text-slate-800">{reference.title}</p><p className="mt-0.5 text-[11.5px] text-slate-500">{reference.source} {reference.year ? `· ${reference.year}` : ""}</p></div>
                    <ChevronRight size={15} className="ml-auto mt-1 shrink-0 text-slate-300" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Prev / next */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          {props.previous ? <Link href={`/library/${subjectSlug}/${props.previous.slug}`} className="soft-card flex max-w-[47%] items-center gap-2 px-4 py-3 text-[12.5px] font-bold text-slate-600 hover:text-teal-700"><ChevronRight size={15} className="rotate-180" /><span className="truncate">{props.previous.title}</span></Link> : <span />}
          {props.next ? <Link href={`/library/${subjectSlug}/${props.next.slug}`} className="soft-card flex max-w-[47%] items-center gap-2 px-4 py-3 text-[12.5px] font-bold text-slate-600 hover:text-teal-700"><span className="truncate">{props.next.title}</span><ChevronRight size={15} /></Link> : <span />}
        </div>
      </div>

      <details className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white/80">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 text-[13px] font-extrabold text-slate-700 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2"><Layers size={16} className="text-teal-600" /> More in {topic.system}</span>
          <ChevronRight size={15} className="text-slate-400" />
        </summary>
        <div className="grid gap-2 border-t border-slate-100 p-3 sm:grid-cols-2">
          {props.siblings.map((item) => <Link key={item.id} href={`/library/${subjectSlug}/${item.slug}`} className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-[12px] font-semibold ${item.id === topic.id ? "bg-teal-50 text-teal-700" : "text-slate-600 hover:bg-slate-50"}`}><span>{item.title}</span><ChevronRight size={13} className="text-slate-300" /></Link>)}
        </div>
      </details>

    </div>
  );
}

function ShieldIcon() {
  return <span className="text-teal-500">◈</span>;
}
