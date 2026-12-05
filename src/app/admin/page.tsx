"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Activity, ArrowLeft, BadgeCheck, Check, CreditCard, Gift, LockKeyhole,
  RefreshCcw, Search, ShieldCheck, Tag, Trash2, TrendingUp, Users, X,
} from "lucide-react";

const TOKEN_KEY = "medatlas_admin_token";

type Sub = {
  id: number; email: string; plan: string; billing: string; amount: number;
  discount: number; offerCode: string; status: string; createdAt: string;
};
type Offer = {
  id: number; code: string; type: string; value: number; maxUses: number;
  used: number; expiresAt: string | null; active: boolean; description: string;
  createdAt: string;
};
type Stats = {
  activeSubscriptions: number; totalSubscriptions: number; mrr: number; arr: number;
  learners: number; topics: number; notes: number; questions: number; cases: number;
  offers: { total: number; active: number; used: number };
  recentSubscriptions: Sub[];
};

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"overview" | "subscriptions" | "offers">("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [subsQuery, setSubsQuery] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({ code: "", type: "percent", value: "20", maxUses: "1000", expiresAt: "", description: "" });

  const api = useCallback(async (path: string, options: RequestInit = {}) => {
    const token = getToken();
    const res = await fetch(path, { ...options, headers: { "Content-Type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...options.headers } });
    if (res.status === 401) {
      window.localStorage.removeItem(TOKEN_KEY);
      setAuthed(false);
      setTab("overview");
      throw new Error("Session expired. Please sign in again.");
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Request failed");
    return data;
  }, []);

  const loadAll = useCallback(async () => {
    const [statsData, subsData, offersData] = await Promise.all([
      api("/api/admin/stats"),
      api("/api/admin/subscriptions"),
      api("/api/admin/offers"),
    ]);
    setStats(statsData as Stats);
    setSubs((subsData as { subscriptions: Sub[] }).subscriptions);
    setOffers((offersData as { offers: Offer[] }).offers);
  }, [api]);

  useEffect(() => {
    if (getToken()) {
      setAuthed(true);
      loadAll().catch((err) => setError(err.message));
    }
  }, [loadAll]);

  useEffect(() => {
    if (!authed) return;
    const q = subsQuery.trim();
    if (!q) { loadAll().catch(() => {}); return; }
    api(`/api/admin/subscriptions?q=${encodeURIComponent(q)}`).then((data) => setSubs((data as { subscriptions: Sub[] }).subscriptions)).catch(() => {});
  }, [subsQuery, authed, api, loadAll]);

  async function login() {
    setBusy(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ passcode }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      window.localStorage.setItem(TOKEN_KEY, data.token);
      setAuthed(true);
      setPasscode("");
      loadAll().catch((err) => setError(err.message));
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function run(action: () => Promise<unknown>, success: string) {
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice(success);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    }
  }

  async function createOffer(e: React.FormEvent) {
    e.preventDefault();
    await run(async () => {
      const res = await fetch("/api/admin/offers", { method: "POST", headers: { "Content-Type": "application/json", authorization: `Bearer ${getToken()}` }, body: JSON.stringify({ ...form, type: form.type, value: Number(form.value), maxUses: Number(form.maxUses) }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create offer");
    }, `Offer ${form.code.toUpperCase()} created.`);
    setForm({ code: "", type: "percent", value: "20", maxUses: "1000", expiresAt: "", description: "" });
  }

  function offerLabel(offer: Offer) {
    return offer.type === "percent" ? `${offer.value}% off` : `$${offer.value} off`;
  }

  if (!authed) {
    return (
      <div className="mint-bg min-h-screen">
        <div className="container-page grid min-h-screen place-items-center py-16">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-[#0fb9a6] to-[#2563eb] text-white shadow-md"><ShieldCheck size={22} /></div>
            <h1 className="mt-4 text-center text-xl font-extrabold tracking-tight">Admin console</h1>
            <p className="mt-1 text-center text-[13px] text-slate-500">Sign in to manage subscriptions and offers.</p>
            <form onSubmit={login} className="mt-6">
              <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Admin passcode</label>
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-teal-400">
                <LockKeyhole size={15} className="text-slate-400" />
                <input type="password" value={passcode} onChange={(event) => setPasscode(event.target.value)} autoComplete="current-password" placeholder="Enter admin passcode" className="w-full bg-transparent py-3 text-sm outline-none" autoFocus />
              </div>
              {loginError ? <p className="mt-2 text-[12px] font-semibold text-rose-600">{loginError}</p> : null}
              <button type="submit" disabled={busy || !passcode} className="mt-4 w-full rounded-xl bg-[#0d1b2a] py-3 text-sm font-bold text-white transition hover:bg-[#16304a] disabled:opacity-50">
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
            <Link href="/" className="mt-4 flex items-center justify-center gap-1 text-[12px] font-semibold text-slate-400 hover:text-slate-600"><ArrowLeft size={12} /> Back to MedAtlas</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mint-bg min-h-screen">
      <div className="container-page py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal-600"><ShieldCheck size={14} /> Admin console</div>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Subscriptions &amp; offers</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[12.5px] font-bold text-slate-600 hover:bg-slate-50"><ArrowLeft size={13} className="mr-1 inline" /> Site</Link>
            <button onClick={() => { window.localStorage.removeItem(TOKEN_KEY); setAuthed(false); }} className="rounded-xl bg-[#0d1b2a] px-4 py-2.5 text-[12.5px] font-bold text-white hover:bg-[#16304a]">Sign out</button>
          </div>
        </div>

        {error ? <div className="mt-5 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-semibold text-rose-700"><span>{error}</span><button onClick={() => setError(null)}><X size={14} /></button></div> : null}
        {notice ? <div className="mt-5 flex items-center justify-between rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-[12.5px] font-semibold text-teal-700"><span className="flex items-center gap-2"><Check size={14} /> {notice}</span><button onClick={() => setNotice(null)}><X size={14} /></button></div> : null}

        <div className="mt-6 flex gap-2">
          {([["overview", "Overview"], ["subscriptions", "Subscriptions"], ["offers", "Offers"]] as const).map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className={`rounded-xl px-4 py-2.5 text-[12.5px] font-bold transition ${tab === key ? "bg-[#0d1b2a] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}>{label}</button>
          ))}
        </div>

        {tab === "overview" && stats ? (
          <div className="mt-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: TrendingUp, label: "Monthly revenue (MRR)", value: `$${stats.mrr.toLocaleString()}`, hint: `ARR $${stats.arr.toLocaleString()}` },
                { icon: CreditCard, label: "Active subscriptions", value: String(stats.activeSubscriptions), hint: `${stats.totalSubscriptions} total` },
                { icon: Users, label: "Learners", value: stats.learners.toLocaleString(), hint: "with activity" },
                { icon: Gift, label: "Offers", value: `${stats.offers.active} active`, hint: `${stats.offers.used} redemptions` },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="soft-card p-5">
                    <div className="flex items-start justify-between"><span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-600"><Icon size={18} /></span><Activity size={14} className="text-slate-300" /></div>
                    <p className="mt-3 text-2xl font-extrabold leading-none">{item.value}</p>
                    <p className="mt-1.5 text-[12px] font-bold text-slate-600">{item.label}</p>
                    <p className="mt-0.5 text-[10.5px] text-slate-400">{item.hint}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {[["Topics", stats.topics], ["Notes", stats.notes], ["Questions", stats.questions], ["Cases", stats.cases]].map(([label, value]) => (
                <div key={String(label)} className="soft-card flex items-center justify-between p-4 text-[13px] font-bold text-slate-600">{String(label)}<span className="text-lg font-extrabold text-[#0d1b2a]">{Number(value).toLocaleString()}</span></div>
              ))}
            </div>
            <div className="soft-card mt-6 overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-4 text-[13px] font-extrabold">Recent subscriptions</div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-[12px]">
                  <thead><tr className="bg-slate-50 text-[10.5px] uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Date</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Plan</th><th className="px-5 py-3">Billing</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Offer</th><th className="px-5 py-3">Status</th></tr></thead>
                  <tbody>
                    {stats.recentSubscriptions.map((item) => (
                      <tr key={item.id} className="border-b border-slate-50">
                        <td className="px-5 py-3 text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                        <td className="px-5 py-3 font-semibold text-slate-700">{item.email}</td>
                        <td className="px-5 py-3 capitalize">{item.plan}</td>
                        <td className="px-5 py-3 capitalize">{item.billing}</td>
                        <td className="px-5 py-3 font-bold">${item.amount}{item.discount > 0 ? <span className="ml-1 text-[10.5px] text-teal-600">(−${item.discount})</span> : null}</td>
                        <td className="px-5 py-3">{item.offerCode || "—"}</td>
                        <td className="px-5 py-3"><StatusPill status={item.status} /></td>
                      </tr>
                    ))}
                    {!stats.recentSubscriptions.length ? <tr><td colSpan={7} className="px-5 py-8 text-center text-slate-400">No subscriptions yet.</td></tr> : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "subscriptions" ? (
          <div className="soft-card mt-6 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="text-[13px] font-extrabold">All subscriptions</div>
              <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
                <Search size={14} className="text-slate-400" />
                <input value={subsQuery} onChange={(event) => setSubsQuery(event.target.value)} placeholder="Search email, plan, offer or status" className="w-64 bg-transparent text-[12.5px] outline-none" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-[12px]">
                <thead><tr className="bg-slate-50 text-[10.5px] uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Date</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Plan</th><th className="px-5 py-3">Billing</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Offer</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
                <tbody>
                  {subs.map((item) => (
                    <tr key={item.id} className="border-b border-slate-50">
                      <td className="px-5 py-3 text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</td>
                      <td className="px-5 py-3 font-semibold text-slate-700">{item.email}</td>
                      <td className="px-5 py-3 capitalize">{item.plan}</td>
                      <td className="px-5 py-3 capitalize">{item.billing}</td>
                      <td className="px-5 py-3 font-bold">${item.amount}{item.discount > 0 ? <span className="ml-1 text-[10.5px] text-teal-600">(−${item.discount} · {item.offerCode})</span> : null}</td>
                      <td className="px-5 py-3">{item.offerCode || "—"}</td>
                      <td className="px-5 py-3"><StatusPill status={item.status} /></td>
                      <td className="px-5 py-3 text-right">
                        {item.status === "active" ? (
                          <button onClick={() => run(() => api("/api/admin/subscriptions", { method: "POST", body: JSON.stringify({ id: item.id, action: "cancel" }) }), `Subscription #${item.id} cancelled.`)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50"><X size={12} /> Cancel</button>
                        ) : (
                          <button onClick={() => run(() => api("/api/admin/subscriptions", { method: "POST", body: JSON.stringify({ id: item.id, action: "reactivate" }) }), `Subscription #${item.id} reactivated.`)} className="inline-flex items-center gap-1 rounded-lg border border-teal-200 px-2.5 py-1.5 text-[11px] font-bold text-teal-700 hover:bg-teal-50"><RefreshCcw size={12} /> Reactivate</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {!subs.length ? <tr><td colSpan={8} className="px-5 py-8 text-center text-slate-400">No subscriptions found.</td></tr> : null}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {tab === "offers" ? (
          <div className="mt-6 grid gap-4 lg:grid-cols-[380px_1fr]">
            <form onSubmit={createOffer} className="soft-card h-fit p-5">
              <div className="flex items-center gap-2 text-[13px] font-extrabold"><Tag size={15} className="text-teal-600" /> Create offer</div>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Code</label>
                  <input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24) })} placeholder="SUMMER25" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold tracking-wide outline-none focus:border-teal-400" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Type</label>
                    <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-400">
                      <option value="percent">Percent off</option>
                      <option value="fixed">Fixed $ off</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Value</label>
                    <input type="number" min={1} value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Max uses</label>
                    <input type="number" min={1} value={form.maxUses} onChange={(event) => setForm({ ...form, maxUses: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400" />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Expiry (optional)</label>
                    <input type="date" value={form.expiresAt} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400" />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Description (optional)</label>
                  <input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value.slice(0, 140) })} placeholder="Summer promo for students" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-400" />
                </div>
                <button type="submit" disabled={!form.code || !Number(form.value)} className="w-full rounded-xl bg-[#0d1b2a] py-3 text-sm font-bold text-white transition hover:bg-[#16304a] disabled:opacity-50">Create offer</button>
              </div>
            </form>
            <div className="soft-card overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-4 text-[13px] font-extrabold">Active offer codes</div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[12px]">
                  <thead><tr className="bg-slate-50 text-[10.5px] uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Code</th><th className="px-5 py-3">Discount</th><th className="px-5 py-3">Usage</th><th className="px-5 py-3">Expires</th><th className="px-5 py-3">Status</th><th className="px-5 py-3 text-right">Actions</th></tr></thead>
                  <tbody>
                    {offers.map((offer) => (
                      <tr key={offer.id} className="border-b border-slate-50">
                        <td className="px-5 py-3"><span className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-[11px] font-extrabold tracking-wide text-slate-700">{offer.code}</span>{offer.description ? <p className="mt-1 text-[10.5px] text-slate-400">{offer.description}</p> : null}</td>
                        <td className="px-5 py-3 font-bold text-slate-700">{offerLabel(offer)}</td>
                        <td className="px-5 py-3 text-slate-600">{offer.used} / {offer.maxUses}</td>
                        <td className="px-5 py-3 text-slate-600">{offer.expiresAt ? new Date(offer.expiresAt).toLocaleDateString() : "No expiry"}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-extrabold ${offer.active ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500"}`}>
                            <BadgeCheck size={11} /> {offer.active ? "Live" : "Paused"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex gap-1.5">
                            <button onClick={() => run(() => api("/api/admin/offers", { method: "POST", body: JSON.stringify({ id: offer.id, action: "toggle" }) }), offer.active ? `Offer ${offer.code} paused.` : `Offer ${offer.code} is live.`)} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50">{offer.active ? "Pause" : "Activate"}</button>
                            <button onClick={() => run(() => api("/api/admin/offers", { method: "POST", body: JSON.stringify({ id: offer.id, action: "delete" }) }), `Offer ${offer.code} deleted.`)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50"><Trash2 size={12} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!offers.length ? <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-400">No offers yet. Create one to share a promo code.</td></tr> : null}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const active = status === "active";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-extrabold capitalize ${active ? "bg-teal-50 text-teal-700" : status === "pending" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>
      {active ? <Check size={11} /> : null} {status}
    </span>
  );
}
