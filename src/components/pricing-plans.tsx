"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, LockKeyhole, Sparkles, Tag, X, Zap } from "lucide-react";
import { PER_SUBJECT_PRICE, PLANS, type Plan } from "@/lib/plans";
import { getLearnerId, getLocalPlan, setLocalPlan } from "@/lib/learner";

export default function PricingPlans({ showHeader = false }: { showHeader?: boolean }) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [selected, setSelected] = useState<Plan | null>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [currentPlan, setCurrentPlan] = useState("free");
  const [offerInput, setOfferInput] = useState("");
  const [appliedOffer, setAppliedOffer] = useState<{ code: string; type: string; value: number; description: string } | null>(null);
  const [offerError, setOfferError] = useState<string | null>(null);
  const [applyingOffer, setApplyingOffer] = useState(false);

  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    setCurrentPlan(getLocalPlan());
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("checkout") === "cancelled") {
      setCancelled(true);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const basePrice = (plan: Plan) => (billing === "annual" ? plan.annual : plan.price);
  const discountFor = (plan: Plan) => {
    if (!appliedOffer) return 0;
    return appliedOffer.type === "percent"
      ? Math.round((basePrice(plan) * appliedOffer.value) / 100)
      : Math.min(appliedOffer.value, basePrice(plan));
  };
  const finalPrice = (plan: Plan) => Math.max(0, basePrice(plan) - discountFor(plan));

  async function applyOffer() {
    const code = offerInput.trim();
    if (!code) return;
    setApplyingOffer(true);
    setOfferError(null);
    try {
      const response = await fetch("/api/validate-offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      if (!data.valid) {
        setOfferError(data.reason ?? "This code is not valid.");
        return;
      }
      setAppliedOffer({ code: data.code, type: data.type, value: data.value, description: data.description ?? "" });
      setOfferInput("");
    } catch {
      setOfferError("Could not validate this code. Try again.");
    } finally {
      setApplyingOffer(false);
    }
  }

  async function subscribe() {
    if (!selected) return;
    setStatus("loading");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim() || "guest@medatlas.app",
          plan: selected.key,
          billing,
          learnerId: getLearnerId(),
          offerCode: appliedOffer?.code ?? "",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Checkout failed");
      if (data.stripe && typeof data.url === "string") {
        window.location.href = data.url;
        return;
      }
      setLocalPlan(selected.key);
      setCurrentPlan(selected.key);
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="py-10">
      {cancelled ? (
        <div className="mx-auto mb-5 flex max-w-2xl items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] font-semibold text-amber-800">
          <span>Checkout was cancelled — your plan was not activated.</span>
          <button onClick={() => setCancelled(false)} aria-label="Dismiss"><X size={14} /></button>
        </div>
      ) : null}
      {showHeader ? (
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-teal-700">Simple pricing</span>
          <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold tracking-tight">Choose the plan that fits you</h1>
          <p className="mt-3 text-slate-500">Basic access to try the platform. No hidden fees, cancel anytime.</p>
        </div>
      ) : null}

      <div className="mb-8 flex items-center justify-center gap-3">
        <button onClick={() => setBilling("monthly")} className={`rounded-full px-5 py-2 text-[13px] font-bold transition ${billing === "monthly" ? "bg-[#0d1b2a] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>Monthly</button>
        <button onClick={() => setBilling("annual")} className={`rounded-full px-5 py-2 text-[13px] font-bold transition ${billing === "annual" ? "bg-[#0d1b2a] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>Annual · save ~20%</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.key;
          return (
            <div key={plan.key} className={`relative flex flex-col rounded-[22px] border bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl ${plan.key === "standard" ? "border-blue-300 shadow-lg shadow-blue-100/60" : "border-slate-200"}`}>
              {plan.tag ? (
                <span className="absolute -top-3 left-6 rounded-full px-3 py-1 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-white" style={{ background: plan.color }}>
                  {plan.tag}
                </span>
              ) : null}
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl text-white" style={{ background: plan.color }}><Sparkles size={17} /></span>
                <h3 className="text-lg font-extrabold">{plan.name}</h3>
              </div>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-[38px] font-extrabold leading-none tracking-tight">${billing === "annual" ? Math.round(finalPrice(plan) / 12) : finalPrice(plan)}</span>
                <span className="pb-1 text-[13px] font-medium text-slate-400">/month</span>
                {plan.original > 0 ? <span className="mb-1 ml-auto text-[13px] font-semibold text-slate-400 line-through">${Math.round(plan.original / 12)}</span> : null}
              </div>
              <p className="mt-2 text-[11.5px] text-slate-400">
                {discountFor(plan) > 0
                  ? `With ${appliedOffer?.code}: $${billing === "annual" ? finalPrice(plan) : Math.round(finalPrice(plan) / 12)}${billing === "annual" ? " once a year" : "/month"}`
                  : billing === "annual"
                    ? `Billed $${Math.round(basePrice(plan) / 12) * 12} once a year`
                    : plan.key === "free" ? "Free forever, no card required" : "Billed monthly, cancel anytime"}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[12.5px] leading-5 text-slate-600">
                    <Check size={15} className="mt-0.5 shrink-0" style={{ color: plan.color }} /> {feature}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 py-3 text-center text-[13px] font-bold text-slate-500">Current Plan</div>
              ) : (
                <button onClick={() => { setSelected(plan); setEmail(""); setStatus("idle"); }} className="mt-7 w-full rounded-xl py-3 text-[13px] font-bold text-white transition hover:brightness-110" style={{ background: plan.color }}>
                  {plan.key === "free" ? "Get started free" : `Subscribe · $${billing === "annual" ? Math.round(finalPrice(plan) / 12) : finalPrice(plan)}/mo`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-[22px] border border-blue-100 bg-gradient-to-r from-[#f2fbff] to-[#f7fffd] p-6 md:flex md:items-center md:justify-between md:gap-8">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-blue-600 shadow-sm"><Zap size={20} /></span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] font-extrabold">Per-subject subscription</h3>
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700">Flexible option</span>
            </div>
            <p className="mt-1.5 max-w-xl text-[12.5px] leading-5 text-slate-500">Subscribe to individual subjects and unlock unlimited Short Notes, Detailed Notes, MCQs, tables and cases for each one. Cancel anytime · General support · 6-month &amp; annual savings.</p>
          </div>
        </div>
        <div className="mt-4 flex shrink-0 items-center gap-4 md:mt-0">
          <div className="text-right"><span className="text-2xl font-extrabold">${PER_SUBJECT_PRICE}</span><span className="block text-[11px] text-slate-400">per subject / month</span></div>
          <Link href="/library" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-3 text-[12.5px] font-bold text-white hover:bg-blue-700">Browse subjects <ArrowRight size={14} /></Link>
        </div>
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-slate-400"><LockKeyhole size={12} /> Secure checkout</p>

      {selected ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-[#08121f]/60 p-4 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-extrabold">{status === "done" ? "You're all set! 🎉" : `Activate ${selected.name}`}</h3>
                <p className="mt-1 text-[13px] text-slate-500">
                  {status === "done"
                    ? "Your study plan is now active on this device."
                    : `${billing === "annual" ? `$${finalPrice(selected)}/year` : `$${Math.round(finalPrice(selected) / 12)}/month`} · cancel anytime`}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200"><X size={16} /></button>
            </div>
            {status === "done" ? (
              <div className="mt-6">
                <div className="rounded-2xl bg-teal-50 p-4 text-[13px] leading-6 text-teal-900">
                  <p className="font-bold">Plan: {selected.name}</p>
                  <p>Your study plan is active. Track progress, save bookmarks and take quizzes from your dashboard.</p>
                </div>
                <Link href="/dashboard" className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0d1b2a] py-3 text-sm font-bold text-white hover:bg-[#16304a]">Go to dashboard <ArrowRight size={15} /></Link>
              </div>
            ) : (
              <div className="mt-6">
                <label className="mb-2 block text-[12px] font-bold text-slate-700">Email address</label>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@medschool.edu" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-400" />
                {appliedOffer ? (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-3 py-2.5">
                    <span className="flex items-center gap-2 text-[12px] font-bold text-teal-800"><Tag size={13} /> {appliedOffer.code} · {appliedOffer.type === "percent" ? `${appliedOffer.value}% off` : `$${appliedOffer.value} off`}</span>
                    <button type="button" onClick={() => setAppliedOffer(null)} aria-label="Remove offer code"><X size={14} className="text-teal-600 hover:text-teal-800" /></button>
                  </div>
                ) : (
                  <div className="mt-3">
                    <div className="flex gap-2">
                      <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-teal-400">
                        <Tag size={13} className="text-slate-400" />
                        <input value={offerInput} onChange={(event) => { setOfferInput(event.target.value.toUpperCase()); setOfferError(null); }} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applyOffer(); } }} placeholder="Promo code (optional)" className="w-full bg-transparent py-2.5 text-sm font-semibold tracking-wide outline-none" />
                      </div>
                      <button type="button" onClick={applyOffer} disabled={applyingOffer || !offerInput.trim()} className="rounded-xl border border-slate-200 px-4 text-[12px] font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50">{applyingOffer ? "..." : "Apply"}</button>
                    </div>
                    {offerError ? <p className="mt-2 text-[11.5px] font-semibold text-rose-600">{offerError}</p> : null}
                  </div>
                )}
                <p className="mt-3 text-[11px] leading-5 text-slate-400">We only use this to identify your study account. Payments are processed securely.</p>
                {status === "error" ? <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-700">Something went wrong. Please try again.</p> : null}
                <button onClick={subscribe} disabled={status === "loading"} className="mt-5 w-full rounded-xl py-3.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60" style={{ background: selected.color }}>
                  {status === "loading"
                    ? "Activating..."
                    : selected.key === "free"
                      ? "Start learning free"
                      : `${billing === "annual" ? `$${finalPrice(selected)}/year` : `$${Math.round(finalPrice(selected) / 12)}/month`} — activate ${selected.name}`}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
