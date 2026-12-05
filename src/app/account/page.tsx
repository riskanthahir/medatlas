"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BadgeCheck, BookOpen, CalendarDays, Check, CircleCheck, CreditCard,
  Download, RefreshCcw, ShieldCheck, Sparkles, X,
} from "lucide-react";
import { getLearnerId, getLocalPlan, setLocalPlan } from "@/lib/learner";
import { PER_SUBJECT_PRICE, PLANS } from "@/lib/plans";
import MedicalLoader from "@/components/medical-loader";

type Row = { id: number; email: string; plan: string; billing: string; amount: number; status: string; createdAt: string };

export default function AccountPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [plan, setPlan] = useState("free");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [checkoutBanner, setCheckoutBanner] = useState<string | null>(null);

  const latest = rows[0] ?? null;
  const current = PLANS.find((item) => item.key === (latest?.plan ?? plan)) ?? PLANS[0];
  const active = latest?.status === "active";

  async function load() {
    const learnerId = getLearnerId();
    setPlan(getLocalPlan());
    try {
      const res = await fetch(`/api/subscription?learnerId=${encodeURIComponent(learnerId)}`);
      const data = await res.json();
      setRows(data.subscriptions ?? []);
      if (data.subscriptions?.[0]) setPlan(data.subscriptions[0].plan);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      const sessionId = params.get("session_id");
      setCheckoutBanner(sessionId ? "Verifying payment — activating your plan..." : "Subscription activated — your plan is now active.");
      if (sessionId) {
        fetch(`/api/checkout/complete?session_id=${encodeURIComponent(sessionId)}`)
          .then((res) => res.json())
          .catch(() => null)
          .finally(() => setCheckoutBanner("Payment successful — your plan is now active."));
      }
      window.history.replaceState({}, "", "/account");
    }
    void load();
  }, []);

  async function action(name: "cancel" | "reactivate" | "update", extra: Record<string, unknown> = {}) {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ learnerId: getLearnerId(), action: name, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      if (name === "cancel") { setLocalPlan("free"); setPlan("free"); setMessage("Subscription cancelled — you now have free access."); }
      if (name === "reactivate") setMessage("Subscription reactivated.");
      if (name === "update") setMessage("Billing preference updated.");
      await load();
    } catch {
      setMessage("Could not update your subscription. Try subscribing from the pricing page.");
    } finally {
      setBusy(false);
    }
  }

  const yearlySaving = useMemo(() => {
    if (!latest) return 0;
    return Math.round(latest.amount * 0.2);
  }, [latest]);

  return (
    <div className="mint-bg min-h-screen">
      <section className="container-page pb-8 pt-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-teal-700"><CreditCard size={13} /> Account &amp; billing</span>
        <h1 className="mt-4 text-[clamp(2rem,4.4vw,3rem)] font-extrabold tracking-tight">Your subscription</h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-7 text-slate-500">Manage your plan, billing cycle and per-subject access.</p>
      </section>

      {message ? <section className="container-page mb-4"><div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-[12.5px] font-semibold text-teal-800"><CircleCheck size={15} /> {message}</div></section> : null}

      {checkoutBanner ? (
        <section className="container-page">
          <div className="mb-4 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-[12.5px] font-semibold text-teal-800">
            <span>✓ {checkoutBanner}</span>
            <button onClick={() => setCheckoutBanner(null)} aria-label="Dismiss"><X size={14} /></button>
          </div>
        </section>
      ) : null}

      <section className="container-page grid gap-5 pb-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="soft-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-[#f2fdfb] to-[#f5f8ff] px-6 py-4">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Current plan</p>
              <h2 className="mt-1 flex items-center gap-2 text-[20px] font-extrabold">{current.name}
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${active ? "bg-teal-100 text-teal-700" : "bg-slate-100 text-slate-500"}`}>{latest ? (active ? "Active" : latest.status) : "Free plan"}</span>
              </h2>
            </div>
            <div className="text-right">
              <p className="text-[26px] font-extrabold leading-none">${latest?.amount ?? current.price}<span className="text-[12px] font-semibold text-slate-400">/{latest?.billing === "annual" ? "year" : "month"}</span></p>
              {latest ? <p className="mt-1 text-[11px] text-slate-400">Started {new Date(latest.createdAt).toLocaleDateString()}</p> : <p className="mt-1 text-[11px] text-slate-400">No billing details on file</p>}
            </div>
          </div>
          <div className="grid gap-2 p-5 sm:grid-cols-2">
            {current.features.map((feature) => <div key={feature} className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[12px] font-semibold leading-5 text-slate-600"><Check size={14} className="mt-0.5 shrink-0 text-teal-500" />{feature}</div>)}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-4">
            <Link href="/pricing" className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d1b2a] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#16304a]"><Sparkles size={14} /> {latest ? "Change plan" : "Choose a plan"}</Link>
            {latest && active ? (
              <button onClick={() => action("cancel")} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-[12px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"><X size={14} /> Cancel subscription</button>
            ) : null}
            {latest && !active ? (
              <button onClick={() => action("reactivate")} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-white px-4 py-2.5 text-[12px] font-bold text-teal-700 hover:bg-teal-50 disabled:opacity-50"><RefreshCcw size={14} /> Reactivate</button>
            ) : null}
            {latest ? (
              <button onClick={() => action("update", { billing: latest.billing === "annual" ? "monthly" : "annual", amount: latest.billing === "annual" ? Math.round(latest.amount / 12) : Math.round(latest.amount * 12 * 0.8) })} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[12px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"><CalendarDays size={14} /> Switch to {latest.billing === "annual" ? "monthly" : "annual"} · save {yearlySaving}%</button>
            ) : null}
          </div>
        </div>

        <div className="space-y-4">
          <div className="soft-card p-5">
            <p className="flex items-center gap-2 text-[13px] font-extrabold"><BookOpen size={15} className="text-blue-500" /> Per-subject access</p>
            <p className="mt-1.5 text-[11.5px] leading-5 text-slate-500">Unlock one subject at a time for unlimited short notes, detailed notes, MCQs, tables and cases.</p>
            <div className="mt-3 flex items-end justify-between rounded-xl bg-blue-50/60 px-3.5 py-3">
              <div><p className="text-[20px] font-extrabold leading-none text-blue-700">${PER_SUBJECT_PRICE}</p><p className="mt-1 text-[10.5px] font-semibold text-blue-600">per subject / month</p></div>
              <Link href="/library" className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-[11px] font-bold text-white">Browse <ArrowRight size={12} /></Link>
            </div>
            <p className="mt-3 text-[10.5px] text-slate-400">Cancel anytime · 6-month and annual savings available</p>
          </div>
          <div className="soft-card p-5">
            <p className="flex items-center gap-2 text-[13px] font-extrabold"><ShieldCheck size={15} className="text-teal-500" /> Billing details</p>
            <label className="mt-3 block text-[11px] font-bold text-slate-500">Receipt email</label>
            <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder={latest?.email ?? "you@medschool.edu"} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[12.5px] outline-none focus:border-teal-400" />
            <div className="mt-3 grid grid-cols-2 gap-2 text-[10.5px] font-semibold text-slate-500">
              <div className="rounded-lg bg-slate-50 px-2.5 py-2"><BadgeCheck size={12} className="text-teal-500" /><p className="mt-1">VAT invoices</p></div>
              <div className="rounded-lg bg-slate-50 px-2.5 py-2"><Download size={12} className="text-blue-500" /><p className="mt-1">PDF receipts</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="soft-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h2 className="text-[14px] font-extrabold">Billing history</h2>
            <span className="text-[11px] font-semibold text-slate-400">{rows.length} record{rows.length === 1 ? "" : "s"}</span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center px-5 py-12"><MedicalLoader size={46} label="Loading your subscription…" /></div>
          ) : rows.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-[12px]">
                <thead><tr className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400"><th className="px-5 py-3 font-extrabold">Date</th><th className="px-5 py-3 font-extrabold">Plan</th><th className="px-5 py-3 font-extrabold">Billing</th><th className="px-5 py-3 font-extrabold">Amount</th><th className="px-5 py-3 font-extrabold">Status</th></tr></thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-slate-50">
                      <td className="px-5 py-3 text-slate-600">{new Date(row.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3 font-bold capitalize">{row.plan}</td>
                      <td className="px-5 py-3 capitalize text-slate-600">{row.billing}</td>
                      <td className="px-5 py-3 font-semibold">${row.amount}</td>
                      <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-[10.5px] font-extrabold ${row.status === "active" ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500"}`}>{row.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-12 text-center">
              <p className="text-[13px] font-bold">No subscription yet</p>
              <p className="mt-1 text-[12px] text-slate-500">You are using the free plan. Choose a plan to unlock unlimited study.</p>
              <Link href="/pricing" className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-[12px] font-bold text-white">View plans <ArrowRight size={13} /></Link>
            </div>
          )}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { href: "/dashboard", label: "Go to dashboard", text: "Progress, streak and quiz analytics" },
            { href: "/library", label: "Study library", text: "39 subjects · 930+ topics" },
            { href: "/questions", label: "Question bank", text: "Practise available explained MCQs" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="soft-card flex items-center gap-3 p-4 hover:border-teal-200"><span className="grid size-9 place-items-center rounded-xl bg-teal-50 text-teal-600"><BookOpen size={16} /></span><div><p className="text-[12.5px] font-extrabold">{item.label}</p><p className="text-[10.5px] text-slate-400">{item.text}</p></div><ArrowRight size={14} className="ml-auto text-slate-300" /></Link>
          ))}
        </div>
      </section>
    </div>
  );
}
