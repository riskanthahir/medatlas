"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  Library,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Stethoscope,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { SUBJECT_SEEDS } from "@/lib/catalog";

type SidebarSubject = {
  slug: string;
  name: string;
  icon: string;
  color: string;
  category: string;
  chapterCount: number;
  topicCount: number;
};

type SidebarContextValue = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  toggle: () => void;
};

function buildSubjects(): SidebarSubject[] {
  return SUBJECT_SEEDS.map((subject) => ({
    slug: subject.slug,
    name: subject.name,
    icon: subject.icon,
    color: subject.color,
    category: subject.category,
    chapterCount: subject.chapters.length,
    topicCount: subject.chapters.reduce((sum, chapter) => sum + chapter.topics.length, 0),
  }));
}

const TREE = buildSubjects();
const TOTAL_SUBJECTS = TREE.length;
const TOTAL_TOPICS = TREE.reduce((sum, subject) => sum + subject.topicCount, 0);

const CATEGORY_GROUPS = [
  { id: "Preclinical", label: "Preclinical sciences", icon: FlaskConical, color: "#8b5cf6" },
  { id: "Clinical", label: "Clinical specialties", icon: Stethoscope, color: "#0fb9a6" },
  { id: "Exam & Skills", label: "Exam & clinical skills", icon: GraduationCap, color: "#2563eb" },
];

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const value = useContext(SidebarContext);
  if (!value) throw new Error("useSidebar must be used inside AppShell");
  return value;
}

export function SidebarToggle() {
  const { open, toggle } = useSidebar();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-controls="global-library-sidebar"
      aria-expanded={open}
      aria-label={open ? "Hide library sidebar" : "Show library sidebar"}
      title={open ? "Hide library sidebar" : "Browse all subjects"}
      className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 print:hidden"
    >
      {open ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
      <span className="hidden text-[12.5px] font-bold xl:inline">Browse</span>
    </button>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  // The library bar is visible at all times by default; the content column
  // automatically adjusts to fill the remaining width.
  const [open, setOpen] = useState(true);

  const toggle = useCallback(() => setOpen((value) => !value), []);
  const value = useMemo(() => ({ open, setOpen, toggle }), [open, toggle]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return (
    <SidebarContext.Provider value={value}>
      <div className={`app-shell ${open ? "app-shell--open" : "app-shell--closed"}`}>
        <GlobalLibrarySidebar />
        {open ? (
          <button
            type="button"
            aria-label="Close library sidebar"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[55] bg-slate-950/35 backdrop-blur-[1px] lg:hidden print:hidden"
          />
        ) : null}
        <div className="app-shell__main">{children}</div>
      </div>
    </SidebarContext.Provider>
  );
}

/** Global left navigation: subjects only. Chapters and topics live on the
 *  subject page, where students navigate them in context. */
function GlobalLibrarySidebar() {
  const { open, setOpen } = useSidebar();
  const pathname = usePathname() ?? "/";
  const [query, setQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const segments = pathname.split("/").filter(Boolean);
  const currentSubject = segments[0] === "library" ? segments[1] : undefined;
  const searching = query.trim().length > 0;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return TREE;
    return TREE.filter((subject) =>
      subject.name.toLowerCase().includes(term) || subject.category.toLowerCase().includes(term));
  }, [query]);

  useEffect(() => {
    setQuery("");
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      scrollRef.current?.querySelector('[data-active-subject="true"]')?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, pathname, query]);

  const closeOnMobile = () => {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) setOpen(false);
  };

  return (
    <aside
      id="global-library-sidebar"
      aria-label="Library subjects"
      aria-hidden={!open}
      inert={!open}
      className={`global-library-sidebar fixed inset-y-0 left-0 z-[60] flex w-[min(88vw,340px)] flex-col border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out lg:w-80 print:hidden ${open ? "translate-x-0" : "-translate-x-full pointer-events-none"}`}
    >
      <div className="flex h-[70px] shrink-0 items-center justify-between border-b border-slate-100 px-4">
        <Link href="/" onClick={closeOnMobile} className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0fb9a6] to-[#2563eb] text-white shadow-md">
            <Library size={18} />
          </span>
          <span className="truncate text-[18px] font-extrabold tracking-tight text-[#0d1b2a]">
            Med<span className="text-[#0fb9a6]">Atlas</span>
            <span className="ml-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Library</span>
          </span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} aria-label="Hide library sidebar" className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
          <X size={18} />
        </button>
      </div>

      <div className="shrink-0 border-b border-slate-100 px-3 py-3">
        <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-teal-400 focus-within:bg-white">
          <Search size={15} className="shrink-0 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${TOTAL_SUBJECTS} subjects...`}
            aria-label="Search subjects"
            autoComplete="off"
            className="w-full min-w-0 bg-transparent text-[12.5px] text-slate-800 outline-none placeholder:text-slate-400"
          />
          {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-slate-400 hover:text-slate-700"><X size={14} /></button> : null}
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
          <span className="text-[10.5px] font-semibold text-slate-500">
            {searching
              ? `${filtered.length} matching subject${filtered.length === 1 ? "" : "s"}`
              : `${TOTAL_SUBJECTS} subjects · ${TOTAL_TOPICS} topics`}
          </span>
          {searching ? (
            <button type="button" onClick={() => setQuery("")} className="rounded-md px-2 py-1 text-[10px] font-bold text-teal-700 hover:bg-teal-50">Clear</button>
          ) : null}
        </div>
      </div>

      <div ref={scrollRef} className="library-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
        <nav aria-label="All library subjects" className="space-y-5">
          {CATEGORY_GROUPS.map((group) => {
            const subjects = filtered.filter((subject) => subject.category === group.id);
            if (!subjects.length) return null;
            const Icon = group.icon;
            return (
              <section key={group.id}>
                <div className="mb-2 flex items-center gap-2 px-1">
                  <span className="grid size-6 place-items-center rounded-lg" style={{ background: `${group.color}16`, color: group.color }}><Icon size={13} /></span>
                  <h2 className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-slate-500">{group.label}</h2>
                  <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-bold text-slate-500">{subjects.length}</span>
                </div>
                <div className="space-y-1">
                  {subjects.map((subject) => {
                    const active = currentSubject === subject.slug;
                    return (
                      <Link
                        key={subject.slug}
                        href={`/library/${subject.slug}`}
                        onClick={closeOnMobile}
                        data-active-subject={active ? "true" : undefined}
                        aria-current={active ? "page" : undefined}
                        title={subject.name}
                        className={`group flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition ${active ? "border-teal-200 bg-teal-50/60" : "border-transparent hover:border-slate-100 hover:bg-slate-50"}`}
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg text-[16px] transition group-hover:scale-105" style={{ background: `${subject.color}16` }}>{subject.icon}</span>
                        <span className={`min-w-0 flex-1 truncate text-[12.5px] font-extrabold ${active ? "text-teal-800" : "text-slate-800"}`}>{subject.name}</span>
                        <ChevronRight size={15} className={`shrink-0 transition group-hover:translate-x-0.5 ${active ? "text-teal-500" : "text-slate-300"}`} />
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
          {!filtered.length ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
              <p className="text-[12px] font-bold text-slate-700">No matching subjects</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-400">Try a broader term, such as “cardio”, “micro” or “neuro”.</p>
            </div>
          ) : null}
        </nav>
      </div>

      <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 p-3">
        <Link href="/library" onClick={closeOnMobile} className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0d1b2a] px-3 py-2.5 text-[11.5px] font-bold text-white transition hover:bg-[#16304a]">
          Open full library <ArrowRight size={13} />
        </Link>
        <p className="mt-2 text-center text-[9.5px] font-medium text-slate-400">Ctrl/⌘ + K · Esc to hide</p>
      </div>
    </aside>
  );
}
