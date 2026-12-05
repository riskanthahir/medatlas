import Link from "next/link";
import {
  ArrowRight, BookOpen, Camera, ChevronRight, GraduationCap, HeartPulse,
  Mail, Menu, Search, ShieldCheck, Sparkles, Stethoscope,
} from "lucide-react";
import type { ReactNode } from "react";
import { SidebarToggle } from "@/components/app-shell";

const NAV = [
  { href: "/library", label: "Library" },
  { href: "/questions", label: "Question Bank" },
  { href: "/cases", label: "Clinical Cases" },
  { href: "/pricing", label: "Pricing" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/account", label: "Account" },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#0fb9a6] to-[#2563eb] text-white shadow-md shadow-teal-500/25">
        <HeartPulse size={20} strokeWidth={2.3} />
      </span>
      <span className={`text-[19px] font-extrabold tracking-tight ${light ? "text-white" : "text-[#0d1b2a]"}`}>
        Med<span className="text-[#0fb9a6]">Atlas</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
      <div className="container-page flex h-[70px] items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <SidebarToggle />
          <Logo />
        </div>
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-[13.5px] font-semibold text-slate-600 transition hover:bg-teal-50 hover:text-teal-700">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <form action="/search" method="get" className="flex h-10 w-[210px] items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 text-slate-400 transition focus-within:border-teal-400 focus-within:bg-white xl:w-[260px]">
            <Search size={16} />
            <input name="q" placeholder="Search medical topics..." className="w-full bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-400" />
          </form>
        </div>
        <Link href="/pricing" className="hidden items-center gap-1.5 rounded-full bg-[#0d1b2a] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#16304a] sm:inline-flex">
          Start free <ArrowRight size={14} />
        </Link>
        <details className="relative lg:hidden">
          <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-xl border border-slate-200 text-slate-700 [&::-webkit-details-marker]:hidden">
            <Menu size={19} />
          </summary>
          <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-slate-100 bg-white p-3 shadow-2xl">
            <form action="/search" method="get" className="mb-2 flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 md:hidden">
              <Search size={15} className="text-slate-400" />
              <input name="q" placeholder="Search topics" className="w-full bg-transparent text-sm outline-none" />
            </form>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {item.label} <ChevronRight size={14} className="text-slate-400" />
              </Link>
            ))}
            <Link href="/pricing" className="mt-2 block rounded-xl bg-[#0d1b2a] px-3 py-2.5 text-center text-sm font-bold text-white">Start free</Link>
          </div>
        </details>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-0 bg-[#08121f] text-slate-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-[13px] leading-6 text-slate-400">
            A source-linked medical study library for USMLE, PLAB/MLA, AMC, NEET PG, MRCP and MBBS learners worldwide.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-300"><ShieldCheck size={13} /> Evidence-linked</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-300"><Sparkles size={13} /> AI authored</span>
          </div>
          <a href="mailto:support@medatlas.app" className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-[12px] font-semibold hover:bg-white/5">
            <Mail size={14} /> support@medatlas.app
          </a>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-400">Platform</h4>
          <ul className="space-y-2.5 text-[13px] text-slate-400">
            <li><Link className="hover:text-white" href="/">Home</Link></li>
            <li><Link className="hover:text-white" href="/library">Subject library</Link></li>
            <li><Link className="hover:text-white" href="/questions">Question bank</Link></li>
            <li><Link className="hover:text-white" href="/cases">Clinical cases</Link></li>
            <li><Link className="hover:text-white" href="/pricing">Pricing</Link></li>
            <li><Link className="hover:text-white" href="/dashboard">Dashboard</Link></li>
            <li><Link className="hover:text-white" href="/account">Account &amp; billing</Link></li>
            <li><Link className="hover:text-white" href="/admin">Admin</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-400">Exam tracks</h4>
          <ul className="space-y-2.5 text-[13px] text-slate-400">
            {["USMLE Step 1 & 2", "PLAB / UK MLA", "AMC MCQ", "NEET PG", "MRCP", "MBBS curriculum"].map((item) => (
              <li key={item}><Link className="hover:text-white" href="/library">{item}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-400">Learn</h4>
          <ul className="space-y-2.5 text-[13px] text-slate-400">
            <li><Link className="hover:text-white" href="/library/anatomy">Anatomy</Link></li>
            <li><Link className="hover:text-white" href="/library/biochemistry">Biochemistry</Link></li>
            <li><Link className="hover:text-white" href="/library/cardiology">Cardiology</Link></li>
            <li><Link className="hover:text-white" href="/library/epidemiology-biostatistics">Biostatistics</Link></li>
            <li><Link className="hover:text-white" href="/pricing">Plans & access</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-[11px] text-slate-500 md:flex-row">
          <p>© {new Date().getFullYear()} MedAtlas.</p>
          <p className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1"><GraduationCap size={13} /> Built for medical students worldwide</span>
            <Camera size={13} />
            <Stethoscope size={13} />
            <BookOpen size={13} />
          </p>
        </div>
      </div>
    </footer>
  );
}

export function SectionKicker({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "violet" | "blue" }) {
  const tones = {
    teal: "bg-teal-50 text-teal-700 border-teal-100",
    violet: "bg-violet-50 text-violet-700 border-violet-100",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] ${tones[tone]}`}>{children}</span>;
}

export function SectionHeading({ kicker, title, subtitle, center = true }: { kicker?: ReactNode; title: ReactNode; subtitle?: ReactNode; center?: boolean }) {
  return (
    <div className={`${center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}`}>
      {kicker ? <div className={center ? "flex justify-center" : ""}><SectionKicker>{kicker}</SectionKicker></div> : null}
      <h2 className="mt-4 text-[clamp(1.75rem,3.6vw,2.55rem)] font-extrabold leading-[1.15] tracking-tight text-[#0d1b2a]">{title}</h2>
      {subtitle ? <p className="mt-3 text-[15px] leading-7 text-slate-500">{subtitle}</p> : null}
    </div>
  );
}
